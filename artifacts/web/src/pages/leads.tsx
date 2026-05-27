import { useState } from "react";
import { useSearchLeads } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import Stars from "@/components/stars";
import { Link } from "wouter";
import { Search, MapPin, Phone, Star, ChevronRight, Target, AlertCircle } from "lucide-react";

export default function Leads() {
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<"reviewCount" | "rating">("reviewCount");
  const [sortDir, setSortDir] = useState<"desc" | "asc">("desc");

  const searchLeads = useSearchLeads();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    searchLeads.mutate({ data: { query, minReviews: 20 } });
  };

  const leads = searchLeads.data ?? [];

  const sorted = [...leads].sort((a, b) => {
    const av = sortBy === "reviewCount" ? (a.reviewCount ?? 0) : (a.rating ?? 0);
    const bv = sortBy === "reviewCount" ? (b.reviewCount ?? 0) : (b.rating ?? 0);
    return sortDir === "desc" ? bv - av : av - bv;
  });

  const handleSortToggle = (col: "reviewCount" | "rating") => {
    if (sortBy === col) {
      setSortDir((d) => (d === "desc" ? "asc" : "desc"));
    } else {
      setSortBy(col);
      setSortDir("desc");
    }
  };

  const SortIndicator = ({ col }: { col: "reviewCount" | "rating" }) => {
    if (sortBy !== col) return <span className="text-muted-foreground/30 ml-1">↕</span>;
    return <span className="ml-1">{sortDir === "desc" ? "↓" : "↑"}</span>;
  };

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-8 animate-in fade-in duration-300">
      <div>
        <div className="inline-flex items-center gap-1.5 rounded-md bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary mb-3">
          <Target className="h-3 w-3" /> Lead Finder
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight">Find Potential Clients</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl">
          Discover businesses with 20+ reviews but no website — prime candidates for your web design services.
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="text"
                placeholder='e.g. "Mexican restaurants in Issaquah WA" or "hair salons Seattle"'
                className="pl-10 h-12"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                data-testid="input-leads-query"
              />
            </div>
            <Button
              type="submit"
              className="h-12 px-6 gap-2"
              disabled={searchLeads.isPending}
              data-testid="button-leads-search"
            >
              <Target className="h-4 w-4" />
              {searchLeads.isPending ? "Searching..." : "Find Leads"}
            </Button>
          </form>

          <div className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
            <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
            <span>Filters for businesses with 20+ Google reviews and no website listed. Results depend on Google Places data availability.</span>
          </div>
        </CardContent>
      </Card>

      {searchLeads.isPending && (
        <div className="flex flex-col gap-3">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex flex-col gap-2 flex-1">
                    <Skeleton className="h-5 w-1/3" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-4 w-1/4" />
                  </div>
                  <Skeleton className="h-9 w-28 shrink-0" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {searchLeads.isSuccess && (
        <>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold" data-testid="text-leads-count">
              {sorted.length === 0
                ? "No leads found"
                : `${sorted.length} lead${sorted.length === 1 ? "" : "s"} found`}
            </h2>
            {sorted.length > 0 && (
              <div className="flex items-center gap-2 text-sm">
                <span className="text-muted-foreground">Sort by:</span>
                <Button
                  variant={sortBy === "reviewCount" ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => handleSortToggle("reviewCount")}
                  data-testid="button-sort-reviews"
                >
                  Reviews <SortIndicator col="reviewCount" />
                </Button>
                <Button
                  variant={sortBy === "rating" ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => handleSortToggle("rating")}
                  data-testid="button-sort-rating"
                >
                  Rating <SortIndicator col="rating" />
                </Button>
              </div>
            )}
          </div>

          {sorted.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Target className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground font-medium">No leads found for this search.</p>
                <p className="text-sm text-muted-foreground/70 mt-1">
                  Try a different location or category. All businesses in this area may already have websites.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="flex flex-col gap-3">
              {sorted.map((lead, i) => (
                <Card
                  key={lead.placeId}
                  className={`hover:border-primary/50 transition-colors ${i % 2 === 0 ? "bg-card" : "bg-card/60"}`}
                  data-testid={`card-lead-${lead.placeId}`}
                >
                  <CardContent className="p-5">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <h3 className="font-semibold text-base" data-testid={`text-lead-name-${lead.placeId}`}>
                            {lead.name}
                          </h3>
                          {lead.types.slice(0, 2).map((t) => (
                            <Badge key={t} variant="outline" className="text-xs capitalize hidden sm:inline-flex">
                              {t.replace(/_/g, " ")}
                            </Badge>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate max-w-[260px]">{lead.address}</span>
                          </span>
                          {lead.phone && (
                            <span className="flex items-center gap-1">
                              <Phone className="h-3.5 w-3.5 shrink-0" />
                              {lead.phone}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-3 mt-2">
                          {lead.rating != null && (
                            <div className="flex items-center gap-1.5" data-testid={`text-lead-rating-${lead.placeId}`}>
                              <Stars rating={lead.rating} />
                              <span className="text-sm font-medium">{lead.rating}</span>
                            </div>
                          )}
                          {lead.reviewCount != null && (
                            <div className="flex items-center gap-1 text-sm text-muted-foreground" data-testid={`text-lead-reviews-${lead.placeId}`}>
                              <Star className="h-3.5 w-3.5" />
                              <span>{lead.reviewCount} reviews</span>
                            </div>
                          )}
                          <Badge variant="outline" className="text-xs border-destructive/50 text-destructive">
                            No website
                          </Badge>
                        </div>
                      </div>

                      <Link href={`/details/${lead.placeId}`} data-testid={`button-lead-brief-${lead.placeId}`}>
                        <Button variant="outline" size="sm" className="gap-2 shrink-0 whitespace-nowrap">
                          Generate Brief
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      {!searchLeads.isPending && !searchLeads.isSuccess && (
        <Card>
          <CardContent className="py-16 text-center">
            <Target className="h-12 w-12 text-muted-foreground/20 mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-1">Find your next client</h3>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto">
              Search for a business type and location above to find restaurants, cafes, shops, and more that could benefit from a new website.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
