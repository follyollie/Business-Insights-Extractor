import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useGetPlaceDetails, useGenerateBrief } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import Stars from "@/components/stars";
import {
  MapPin, Phone, Globe, Clock, Download, Sparkles,
  ArrowLeft, Star, DollarSign, MessageSquare
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { photoUrl, downloadPackage } from "@/lib/places-url";

export default function Details() {
  const params = useParams<{ placeId: string }>();
  const placeId = params.placeId ?? "";
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadPackage(placeId);
    } catch (err: any) {
      toast({ title: "Download failed", description: err?.message ?? "Unknown error", variant: "destructive" });
    } finally {
      setDownloading(false);
    }
  };

  const { data: place, isLoading, error } = useGetPlaceDetails(placeId, {
    query: { enabled: !!placeId, queryKey: [`/api/places/${placeId}`] },
  });

  const generateBrief = useGenerateBrief();

  const handleGenerateBrief = () => {
    if (!place) return;
    generateBrief.mutate(
      {
        data: {
          placeId: place.placeId,
          name: place.name,
          address: place.address,
          types: place.types,
          rating: place.rating,
          reviewCount: place.reviewCount,
          priceLevel: place.priceLevel,
          reviews: place.reviews,
          hours: place.hours,
          phone: place.phone,
          website: place.website,
        },
      },
      {
        onSuccess: (brief) => {
          sessionStorage.setItem(`brief-${placeId}`, JSON.stringify(brief));
          setLocation(`/brief/${placeId}`);
        },
        onError: (err: any) => {
          toast({
            title: "Failed to generate brief",
            description: err?.data?.error ?? "Something went wrong. Please try again.",
            variant: "destructive",
          });
        },
      }
    );
  };

  const priceLevelLabel = (level: number | null) => {
    if (level == null) return null;
    return ["Free", "$", "$$", "$$$", "$$$$"][level] ?? null;
  };

  if (error) {
    return (
      <div className="max-w-4xl mx-auto py-12 text-center">
        <p className="text-destructive font-medium">Failed to load place details.</p>
        <Button variant="ghost" className="mt-4" onClick={() => setLocation("/")} data-testid="button-back-error">
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Search
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6 animate-in fade-in duration-300">
      <Button
        variant="ghost"
        className="self-start -ml-2 text-muted-foreground hover:text-foreground"
        onClick={() => setLocation("/")}
        data-testid="button-back"
      >
        <ArrowLeft className="h-4 w-4 mr-2" /> Back to Search
      </Button>

      {isLoading ? (
        <div className="flex flex-col gap-6">
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-5 w-1/3" />
          <div className="grid grid-cols-3 gap-3">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="aspect-square rounded-lg" />)}
          </div>
          <Skeleton className="h-40 w-full rounded-lg" />
        </div>
      ) : place ? (
        <>
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight" data-testid="text-place-name">{place.name}</h1>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                {place.types.slice(0, 3).map((t) => (
                  <Badge key={t} variant="secondary" className="capitalize text-xs">
                    {t.replace(/_/g, " ")}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="flex gap-3 shrink-0">
              <Button
                variant="outline"
                className="gap-2"
                onClick={handleDownload}
                disabled={downloading}
                data-testid="button-download"
              >
                <Download className="h-4 w-4" />
                {downloading ? "Downloading..." : "Download Package"}
              </Button>
              <Button
                onClick={handleGenerateBrief}
                disabled={generateBrief.isPending}
                className="gap-2"
                data-testid="button-generate-brief"
              >
                <Sparkles className="h-4 w-4" />
                {generateBrief.isPending ? "Generating..." : "Generate Brief"}
              </Button>
            </div>
          </div>

          {/* Info bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <Card className="bg-card/50">
              <CardContent className="p-4 flex items-center gap-3">
                <Star className="h-5 w-5 text-primary shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Rating</p>
                  <div className="flex items-center gap-1.5">
                    {place.rating != null ? (
                      <>
                        <span className="font-bold" data-testid="text-rating">{place.rating}</span>
                        <Stars rating={place.rating} />
                        <span className="text-xs text-muted-foreground">({place.reviewCount})</span>
                      </>
                    ) : <span className="text-muted-foreground text-sm">N/A</span>}
                  </div>
                </div>
              </CardContent>
            </Card>

            {priceLevelLabel(place.priceLevel) && (
              <Card className="bg-card/50">
                <CardContent className="p-4 flex items-center gap-3">
                  <DollarSign className="h-5 w-5 text-primary shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Price</p>
                    <p className="font-bold" data-testid="text-price">{priceLevelLabel(place.priceLevel)}</p>
                  </div>
                </CardContent>
              </Card>
            )}

            {place.phone && (
              <Card className="bg-card/50">
                <CardContent className="p-4 flex items-center gap-3">
                  <Phone className="h-5 w-5 text-primary shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Phone</p>
                    <a href={`tel:${place.phone}`} className="font-medium text-sm hover:text-primary" data-testid="link-phone">{place.phone}</a>
                  </div>
                </CardContent>
              </Card>
            )}

            {place.website && (
              <Card className="bg-card/50">
                <CardContent className="p-4 flex items-center gap-3">
                  <Globe className="h-5 w-5 text-primary shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Website</p>
                    <a href={place.website} target="_blank" rel="noopener noreferrer" className="font-medium text-sm hover:text-primary truncate max-w-[140px] block" data-testid="link-website">
                      {place.website.replace(/^https?:\/\//, "")}
                    </a>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Address & Hours */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4" /> Address
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm" data-testid="text-address">{place.address}</p>
                {place.mapsUrl && (
                  <a href={place.mapsUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline mt-1 block" data-testid="link-maps">
                    Open in Google Maps
                  </a>
                )}
              </CardContent>
            </Card>

            {place.hours && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                    <Clock className="h-4 w-4" /> Hours
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground leading-relaxed" data-testid="text-hours">
                    {place.hours.split(" | ").join("\n")}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Photos */}
          {place.photoRefs.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">Photos</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {place.photoRefs.map((ref, i) => (
                  <div key={i} className="aspect-square overflow-hidden rounded-lg bg-muted border border-border">
                    <img
                      src={photoUrl(ref, 600)}
                      alt={`${place.name} photo ${i + 1}`}
                      className="h-full w-full object-cover hover:scale-105 transition-transform duration-200"
                      loading="lazy"
                      data-testid={`img-photo-${i}`}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reviews */}
          {place.reviews.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-primary" />
                Customer Reviews
              </h2>
              <div className="flex flex-col gap-3">
                {place.reviews.slice(0, 5).map((review, i) => (
                  <Card key={i} className="bg-card/50" data-testid={`card-review-${i}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <span className="font-semibold text-sm">{review.author}</span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <Stars rating={review.rating} />
                          <span className="text-xs text-muted-foreground">
                            {new Date(review.time).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed line-clamp-4">{review.text}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Generate CTA */}
          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold text-lg">Ready to generate a website brief?</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  AI will analyze these reviews and create a custom prompt for building their website.
                </p>
              </div>
              <Button
                onClick={handleGenerateBrief}
                disabled={generateBrief.isPending}
                size="lg"
                className="gap-2 shrink-0"
                data-testid="button-generate-brief-bottom"
              >
                <Sparkles className="h-5 w-5" />
                {generateBrief.isPending ? "Generating..." : "Generate Website Brief"}
              </Button>
            </CardContent>
          </Card>
        </>
      ) : null}
    </div>
  );
}
