import { useState } from "react";
import { useSearchLeads } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import Stars from "@/components/stars";
import { Link } from "wouter";
import { Search, MapPin, Phone, AlertCircle, Target, ChevronRight, ArrowUpDown, ArrowUp, ArrowDown, ExternalLink } from "lucide-react";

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
    const aHasWebsite = !!(a.website?.trim());
    const bHasWebsite = !!(b.website?.trim());
    // No-website businesses always sort first
    if (aHasWebsite !== bHasWebsite) return aHasWebsite ? 1 : -1;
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

  const SortIcon = ({ col }: { col: "reviewCount" | "rating" }) => {
    if (sortBy !== col) return <ArrowUpDown className="h-3.5 w-3.5 ml-1 text-muted-foreground/50" />;
    return sortDir === "desc"
      ? <ArrowDown className="h-3.5 w-3.5 ml-1" />
      : <ArrowUp className="h-3.5 w-3.5 ml-1" />;
  };

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-8 animate-in fade-in duration-300">
      <div>
        <div className="inline-flex items-center gap-1.5 rounded-md bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary mb-3">
          <Target className="h-3 w-3" /> Lead Finder
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight">Find Potential Clients</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl">
          Discover businesses with 20+ reviews — businesses without a website are listed first as the best candidates for your web design services.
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
            <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0 text-amber-500" />
            <span>Shows all businesses with 20+ reviews. Those without a website are listed first. <strong>Always verify on Google Maps</strong> before outreach — API data can occasionally lag behind real-world updates.</span>
          </div>
        </CardContent>
      </Card>

      {searchLeads.isPending && (
        <div className="border border-border rounded-lg overflow-hidden">
          <div className="bg-card/50 px-4 py-3 border-b border-border">
            <Skeleton className="h-5 w-40" />
          </div>
          <div className="divide-y divide-border">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-4 px-4 py-4">
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-8 w-28 ml-auto" />
              </div>
            ))}
          </div>
        </div>
      )}

      {searchLeads.isSuccess && (
        <>
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-muted-foreground" data-testid="text-leads-count">
              {sorted.length === 0
                ? "No businesses found"
                : (() => {
                    const noWebsite = sorted.filter(l => !l.website?.trim()).length;
                    const withWebsite = sorted.length - noWebsite;
                    return `${sorted.length} business${sorted.length === 1 ? "" : "es"} found — ${noWebsite} without a website, ${withWebsite} with`;
                  })()}
            </h2>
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
            <div className="rounded-lg border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-card/70 border-b border-border">
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Business</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Address</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden sm:table-cell">Phone</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground">
                      <button
                        className="inline-flex items-center hover:text-foreground transition-colors"
                        onClick={() => handleSortToggle("rating")}
                        data-testid="button-sort-rating"
                      >
                        Rating <SortIcon col="rating" />
                      </button>
                    </th>
                    <th className="px-4 py-3 font-medium text-muted-foreground">
                      <button
                        className="inline-flex items-center hover:text-foreground transition-colors"
                        onClick={() => handleSortToggle("reviewCount")}
                        data-testid="button-sort-reviews"
                      >
                        Reviews <SortIcon col="reviewCount" />
                      </button>
                    </th>
                    <th className="px-4 py-3 font-medium text-muted-foreground text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {sorted.map((lead, i) => (
                    <tr
                      key={lead.placeId}
                      className={`hover:bg-primary/5 transition-colors ${i % 2 === 0 ? "bg-background" : "bg-card/40"}`}
                      data-testid={`row-lead-${lead.placeId}`}
                    >
                      <td className="px-4 py-3">
                        <div className="font-medium" data-testid={`text-lead-name-${lead.placeId}`}>
                          {lead.name}
                        </div>
                        {lead.types.slice(0, 1).map((t) => (
                          <Badge key={t} variant="outline" className="text-xs capitalize mt-1 hidden sm:inline-flex">
                            {t.replace(/_/g, " ")}
                          </Badge>
                        ))}
                        {lead.website?.trim() ? (
                          <a
                            href={lead.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs border border-emerald-500/40 text-emerald-500 bg-emerald-500/10 rounded-full px-2 py-0.5 mt-1 ml-1 hover:bg-emerald-500/20 transition-colors"
                          >
                            <ExternalLink className="h-2.5 w-2.5" />
                            Has website
                          </a>
                        ) : (
                          <Badge variant="outline" className="text-xs border-destructive/50 text-destructive mt-1 ml-1">
                            No website
                          </Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">
                        <span className="flex items-start gap-1">
                          <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                          <span className="max-w-[200px] truncate">{lead.address}</span>
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">
                        {lead.phone ? (
                          <span className="flex items-center gap-1">
                            <Phone className="h-3.5 w-3.5 shrink-0" />
                            {lead.phone}
                          </span>
                        ) : <span className="text-muted-foreground/40">—</span>}
                      </td>
                      <td className="px-4 py-3">
                        {lead.rating != null ? (
                          <div className="flex items-center gap-1.5" data-testid={`text-lead-rating-${lead.placeId}`}>
                            <Stars rating={lead.rating} />
                            <span className="font-medium">{lead.rating}</span>
                          </div>
                        ) : <span className="text-muted-foreground/40">—</span>}
                      </td>
                      <td className="px-4 py-3 text-center font-medium" data-testid={`text-lead-reviews-${lead.placeId}`}>
                        {lead.reviewCount ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <a
                            href={`https://www.google.com/maps/place/?q=place_id:${lead.placeId}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Verify on Google Maps"
                            data-testid={`button-lead-verify-${lead.placeId}`}
                          >
                            <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-foreground">
                              <ExternalLink className="h-3.5 w-3.5" />
                              Verify
                            </Button>
                          </a>
                          <Link href={`/details/${lead.placeId}`} data-testid={`button-lead-brief-${lead.placeId}`}>
                            <Button variant="outline" size="sm" className="gap-1.5 whitespace-nowrap">
                              Generate Brief
                              <ChevronRight className="h-3.5 w-3.5" />
                            </Button>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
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
