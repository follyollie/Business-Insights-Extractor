import { Link } from "wouter";
import { Globe, Search, Target, Key, CheckCircle } from "lucide-react";
import { ApiKeyModal } from "@/components/api-key-modal";
import { useApiKey } from "@/context/api-key-context";
import { useLocation } from "wouter";
import BusinessTicker from "@/components/business-ticker";

export default function Layout({ children }: { children: React.ReactNode }) {
  const { apiKey, serverHasKey, showModal, openModal, closeModal } = useApiKey();
  const [location] = useLocation();

  const hasKey = serverHasKey || !!apiKey;

  const navLink = (href: string, icon: React.ReactNode, label: string, testId: string) => {
    const active = location === href;
    return (
      <Link
        href={href}
        className={`flex items-center gap-1.5 text-sm transition-colors ${active ? "text-foreground font-medium" : "text-muted-foreground hover:text-foreground"}`}
        data-testid={testId}
      >
        {icon}
        {label}
      </Link>
    );
  };

  return (
    <div className="min-h-[100dvh] flex flex-col w-full">
      <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center gap-6">
          <Link href="/" className="flex items-center gap-2 shrink-0" data-testid="link-home">
            <Globe className="h-4.5 w-4.5 text-primary" style={{ width: 18, height: 18 }} />
            <span className="font-medium text-[15px] hidden sm:inline-block">Website Brief Generator</span>
          </Link>

          <nav className="flex items-center gap-5 flex-1">
            {navLink("/", <Search className="h-3.5 w-3.5" />, "Search", "link-nav-search")}
            {navLink("/leads", <Target className="h-3.5 w-3.5" />, "Lead Finder", "link-nav-leads")}
          </nav>

          <button
            onClick={openModal}
            className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-colors ${
              hasKey
                ? "text-emerald-500 bg-emerald-500/10 border-emerald-500/20 hover:bg-emerald-500/15"
                : "text-primary bg-primary/10 border-primary/20 hover:bg-primary/15"
            }`}
            data-testid="button-api-key-settings"
          >
            {hasKey
              ? <><CheckCircle className="h-3 w-3" /> API Connected</>
              : <><Key className="h-3 w-3" /> Set API Key</>
            }
          </button>
        </div>
      </header>

      <main className="flex-1 w-full bg-background px-4 sm:px-6 pb-20">
        {children}
      </main>

      <BusinessTicker />
      <ApiKeyModal open={showModal} onClose={closeModal} />
    </div>
  );
}
