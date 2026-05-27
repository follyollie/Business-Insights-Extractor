import { useState, useEffect } from "react";
import { useSearchPlaces, getSearchPlacesQueryKey } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Search as SearchIcon, MapPin, ChevronRight, Building2, Database, Brain, FileText, ArrowRight, Clock } from "lucide-react";
import { Link } from "wouter";
import Stars from "@/components/stars";
import { appendApiKey } from "@/lib/places-url";

const INDUSTRIES = [
  "Restaurant", "Dentist", "Auto Shop", "Plumber", "Boutique",
  "Hair Salon", "Café", "Law Firm", "Gym", "Bakery",
  "Landscaper", "Accountant", "Florist", "Chiropractor", "Spa",
];

const QUICK_SEARCHES = [
  "Pizza restaurants in Austin TX",
  "Hair salons Seattle WA",
  "Auto repair shops Denver CO",
  "Dental offices Miami FL",
];

const FEATURES = [
  {
    icon: <Database className="h-4 w-4 text-primary" />,
    title: "Pull live data",
    desc: "Automatically fetches reviews, ratings, and business info from Google Maps.",
  },
  {
    icon: <Brain className="h-4 w-4 text-primary" />,
    title: "AI analysis",
    desc: "Analyzes sentiment, highlights USPs, and identifies key themes from reviews.",
  },
  {
    icon: <FileText className="h-4 w-4 text-primary" />,
    title: "Ready-to-use brief",
    desc: "Receive a structured website brief you can hand straight to a designer.",
  },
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

  // Handle ticker card clicks when already on this page
  useEffect(() => {
    const handler = (e: Event) => {
      const q = (e as CustomEvent<{ query: string }>).detail.query;
      sessionStorage.removeItem("tickerSearch");
      setQuery(q);
      setActiveQuery(q);
      setTimeout(() => refetch(), 0);
    };
    window.addEventListener("ticker-search", handler);
    return () => window.removeEventListener("ticker-search", handler);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle ticker card clicks when navigating to this page from elsewhere
  useEffect(() => {
    const stored = sessionStorage.getItem("tickerSearch");
    if (stored) {
      sessionStorage.removeItem("tickerSearch");
      setQuery(stored);
      setActiveQuery(stored);
      setTimeout(() => refetch(), 0);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setActiveQuery(query);
    setTimeout(() => refetch(), 0);
  };

  const handleQuickSearch = (q: string) => {
    setQuery(q);
    setActiveQuery(q);
    setTimeout(() => refetch(), 0);
  };

  const loading = isLoading || isFetching;
  const hasResults = places !== undefined;

  return (
    <div className="animate-in fade-in duration-300 -mt-6 -mx-4 sm:-mx-6">

      {/* Hero section */}
      <div className="bg-gradient-to-b from-blue-50/80 via-blue-50/30 to-background border-b border-border/50 px-4 sm:px-6 pb-7 pt-7">
        <div className="max-w-2xl mx-auto flex flex-col items-center text-center">

          {/* Pill */}
          <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 border border-primary/20 px-3 py-1 text-xs font-semibold text-primary uppercase tracking-widest mb-3">
            <span className="text-[10px]">✦</span> Professional Research Tool
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight mb-2.5 leading-[1.2]">
            Generate{" "}
            <span
              className="text-primary inline-block transition-all duration-300"
              style={{ opacity: fade ? 1 : 0, transform: fade ? "translateY(0)" : "translateY(-8px)" }}
            >
              {INDUSTRIES[industryIndex]}
            </span>{" "}
            Briefs
          </h1>

          <p className="text-[15px] text-muted-foreground leading-relaxed max-w-md mb-5">
            Enter a business name or Google Maps URL. We'll pull live data, analyze reviews, and generate a ready-to-use website brief in seconds.
          </p>

          {/* Integrated search box */}
          <form onSubmit={handleSubmit} className="w-full">
            <div className="flex items-center gap-3 bg-card border border-border rounded-xl px-4 py-2 focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/10 transition-all shadow-sm">
              <SearchIcon className="h-4 w-4 text-muted-foreground shrink-0" />
              <input
                type="text"
                placeholder="Search by name, address, or paste a Google Maps URL..."
                className="flex-1 bg-transparent outline-none text-[15px] text-foreground placeholder:text-muted-foreground/50 py-1.5"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                data-testid="input-search"
              />
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-1.5 bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium shrink-0 hover:bg-primary/90 transition-colors disabled:opacity-60"
                data-testid="button-search"
              >
                <ArrowRight className="h-3.5 w-3.5" />
                {loading ? "Searching..." : "Search"}
              </button>
            </div>
          </form>

          {/* Quick search chips — only show when no results */}
          {!hasResults && (
            <div className="mt-4 flex flex-col items-center gap-2 w-full">
              <p className="text-[11px] font-medium text-muted-foreground/50 uppercase tracking-wider">Quick searches</p>
              <div className="flex flex-wrap gap-1.5 justify-center">
                {QUICK_SEARCHES.map((q) => (
                  <button
                    key={q}
                    onClick={() => handleQuickSearch(q)}
                    className="flex items-center gap-1.5 text-xs text-muted-foreground bg-card border border-border rounded-full px-3 py-1.5 hover:border-primary/40 hover:text-primary hover:bg-primary/5 transition-colors"
                  >
                    <Clock className="h-3 w-3" />
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Feature cards — only show when no results */}
        {!hasResults && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl mx-auto mt-5">
            {FEATURES.map((f) => (
              <div key={f.title} className="bg-card border border-border/70 rounded-xl p-4 text-left shadow-sm">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center mb-2.5">
                  {f.icon}
                </div>
                <h3 className="text-sm font-semibold text-foreground mb-1">{f.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Results */}
      <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-6 pb-10">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <Skeleton className="h-16 w-16 rounded-lg shrink-0" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-5 w-2/5" />
                      <Skeleton className="h-3.5 w-3/5" />
                      <Skeleton className="h-3.5 w-1/4" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : places && places.length > 0 ? (
          <div className="space-y-3">
            <p className="text-xs font-medium text-muted-foreground/60 uppercase tracking-wider mb-4">
              {places.length} result{places.length !== 1 ? "s" : ""} found
            </p>
            {places.map((place) => (
              <Link key={place.placeId} href={`/details/${place.placeId}`} data-testid={`link-place-${place.placeId}`}>
                <div className="group flex items-center gap-4 bg-background border border-border/60 hover:border-primary/40 rounded-xl p-4 cursor-pointer transition-all hover:shadow-sm">
                  {place.photoUrl ? (
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-muted border border-border">
                      <img src={appendApiKey(place.photoUrl)} alt={place.name} className="h-full w-full object-cover" />
                    </div>
                  ) : (
                    <div className="h-16 w-16 shrink-0 rounded-lg bg-muted flex items-center justify-center border border-border">
                      <Building2 className="h-6 w-6 text-muted-foreground/40" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-[15px] group-hover:text-primary transition-colors truncate">{place.name}</h3>
                    <div className="flex items-center text-xs text-muted-foreground gap-1 mt-0.5">
                      <MapPin className="h-3 w-3 shrink-0" />
                      <span className="truncate">{place.address}</span>
                    </div>
                    {place.rating != null && (
                      <div className="flex items-center gap-1.5 mt-1.5">
                        <Stars rating={place.rating} />
                        <span className="text-xs font-medium">{place.rating}</span>
                        <span className="text-xs text-muted-foreground">({place.reviewCount})</span>
                      </div>
                    )}
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-primary shrink-0 transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        ) : places?.length === 0 ? (
          <div className="text-center py-12 border border-border/50 border-dashed rounded-xl">
            <p className="text-sm text-muted-foreground">No places found. Try a different search.</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
