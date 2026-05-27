import { Link } from "wouter";
import { Briefcase, Search, Target } from "lucide-react";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[100dvh] flex flex-col w-full">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center">
          <Link href="/" className="flex items-center gap-2 mr-6" data-testid="link-home">
            <Briefcase className="h-5 w-5 text-primary" />
            <span className="font-bold hidden sm:inline-block">Restaurant Brief Generator</span>
          </Link>
          <nav className="flex items-center space-x-6 text-sm font-medium">
            <Link href="/" className="transition-colors hover:text-foreground/80 text-foreground/60 flex items-center gap-2" data-testid="link-nav-search">
              <Search className="h-4 w-4" />
              Search
            </Link>
            <Link href="/leads" className="transition-colors hover:text-foreground/80 text-foreground/60 flex items-center gap-2" data-testid="link-nav-leads">
              <Target className="h-4 w-4" />
              Lead Finder
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex-1 w-full bg-background container py-6">
        {children}
      </main>
    </div>
  );
}
