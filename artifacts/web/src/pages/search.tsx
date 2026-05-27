import { useState, useEffect } from "react";
import { useSearchPlaces, getSearchPlacesQueryKey } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Search as SearchIcon, MapPin, Star, Building2, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import Stars from "@/components/stars";
import { Skeleton } from "@/components/ui/skeleton";
import { appendApiKey } from "@/lib/places-url";

const INDUSTRIES = [
  "Restaurant", "Dentist", "Auto Shop", "Plumber", "Boutique",
  "Hair Salon", "Café", "Law Firm", "Gym", "Bakery",
  "Landscaper", "Accountant", "Florist", "Chiropractor", "Spa",
];

export default function Search() {
  const [query, setQuery] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [industryIndex, setIndustryIndex] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setIndustryIndex((i) => (i + 1) % INDUSTRIES.length);
        setFade(true);
      }, 300);
    }, 3800);
    return () => clearInterval(interval);
  }, []);

  const { data: places, isLoading, refetch, isFetching } = useSearchPlaces(
    { query: activeQuery },
    {
      query: {
        enabled: false,
        queryKey: getSearchPlacesQueryKey({ query: activeQuery }),
      },
    }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setActiveQuery(query);
    setTimeout(() => {
      refetch();
    }, 0);
  };

  const loading = isLoading || isFetching;

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-8 animate-in fade-in zoom-in duration-300">
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="inline-flex items-center justify-center rounded-lg bg-primary/10 px-3 py-1 text-sm font-medium text-primary mb-4">
          Professional Research Tool
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4">
          Generate{" "}
          <span
            className="text-primary inline-block transition-all duration-300"
            style={{ opacity: fade ? 1 : 0, transform: fade ? "translateY(0)" : "translateY(-8px)" }}
          >
            {INDUSTRIES[industryIndex]}
          </span>{" "}
          Briefs
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mb-8">
          Enter a business name or Google Maps URL. We'll pull the data, analyze reviews, and generate a comprehensive website brief in seconds.
        </p>

        <form onSubmit={handleSubmit} className="flex w-full max-w-2xl items-center space-x-2">
          <div className="relative flex-1">
            <SearchIcon className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by name, address, or paste a Google Maps URL..."
              className="pl-10 h-14 text-lg bg-card/50"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              data-testid="input-search"
            />
          </div>
          <Button type="submit" size="lg" className="h-14 px-8" disabled={loading} data-testid="button-search">
            {loading ? "Searching..." : "Search"}
          </Button>
        </form>
      </div>

      <div className="w-full">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <Skeleton className="h-20 w-20 rounded-md" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-6 w-1/3" />
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="h-4 w-1/4" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : places && places.length > 0 ? (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold mb-4">Results</h2>
            {places.map((place) => (
              <Link key={place.placeId} href={`/details/${place.placeId}`} data-testid={`link-place-${place.placeId}`}>
                <Card className="hover:bg-card/80 transition-colors cursor-pointer border-border/50 hover:border-primary/50 group">
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex flex-col sm:flex-row gap-4 sm:items-center justify-between">
                      <div className="flex gap-4 items-start">
                        {place.photoUrl ? (
                          <div className="h-20 w-20 shrink-0 overflow-hidden rounded-md bg-muted border border-border">
                            <img src={appendApiKey(place.photoUrl)} alt={place.name} className="h-full w-full object-cover" />
                          </div>
                        ) : (
                          <div className="h-20 w-20 shrink-0 rounded-md bg-muted flex items-center justify-center border border-border">
                            <Building2 className="h-8 w-8 text-muted-foreground/50" />
                          </div>
                        )}
                        <div className="flex flex-col gap-1.5">
                          <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">{place.name}</h3>
                          <div className="flex items-center text-sm text-muted-foreground gap-1">
                            <MapPin className="h-3.5 w-3.5" />
                            <span>{place.address}</span>
                          </div>
                          {place.rating != null && (
                            <div className="flex items-center gap-2 mt-1">
                              <Stars rating={place.rating} />
                              <span className="text-sm font-medium">{place.rating}</span>
                              <span className="text-sm text-muted-foreground">({place.reviewCount} reviews)</span>
                            </div>
                          )}
                        </div>
                      </div>
                      <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary shrink-0 self-end sm:self-auto mt-2 sm:mt-0" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : places?.length === 0 ? (
          <div className="text-center py-12 bg-card/30 rounded-lg border border-border/50 border-dashed">
            <p className="text-muted-foreground">No places found. Try a different search.</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
