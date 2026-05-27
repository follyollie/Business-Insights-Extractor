import { useLocation } from "wouter";
import {
  Utensils, Car, Wrench, Scissors, Smile, Cake, Dumbbell,
  Flower2, Leaf, Scale, Shirt, Zap,
} from "lucide-react";

const BUSINESSES: {
  name: string;
  city: string;
  type: string;
  icon: React.ReactNode;
  color: string;
  bg: string;
}[] = [
  { name: "Mario's Trattoria", city: "Austin, TX", type: "Restaurant", icon: <Utensils className="h-6 w-6" />, color: "text-orange-500", bg: "bg-orange-500/12" },
  { name: "Sunrise Auto Repair", city: "Denver, CO", type: "Auto Shop", icon: <Car className="h-6 w-6" />, color: "text-blue-500", bg: "bg-blue-500/12" },
  { name: "Pete's Plumbing Co.", city: "Portland, OR", type: "Plumber", icon: <Wrench className="h-6 w-6" />, color: "text-cyan-500", bg: "bg-cyan-500/12" },
  { name: "Bella Hair Studio", city: "Miami, FL", type: "Hair Salon", icon: <Scissors className="h-6 w-6" />, color: "text-pink-500", bg: "bg-pink-500/12" },
  { name: "Greenfield Family Dental", city: "Nashville, TN", type: "Dentist", icon: <Smile className="h-6 w-6" />, color: "text-teal-500", bg: "bg-teal-500/12" },
  { name: "Golden Crust Bakery", city: "Chicago, IL", type: "Bakery", icon: <Cake className="h-6 w-6" />, color: "text-amber-500", bg: "bg-amber-500/12" },
  { name: "Iron Peak Fitness", city: "Seattle, WA", type: "Gym", icon: <Dumbbell className="h-6 w-6" />, color: "text-violet-500", bg: "bg-violet-500/12" },
  { name: "Bloom & Petal Florist", city: "Phoenix, AZ", type: "Florist", icon: <Flower2 className="h-6 w-6" />, color: "text-rose-500", bg: "bg-rose-500/12" },
  { name: "GreenThumb Landscaping", city: "Charlotte, NC", type: "Landscaper", icon: <Leaf className="h-6 w-6" />, color: "text-green-500", bg: "bg-green-500/12" },
  { name: "Harbor Law Office", city: "Boston, MA", type: "Law Firm", icon: <Scale className="h-6 w-6" />, color: "text-slate-500", bg: "bg-slate-500/12" },
  { name: "Mesa Verde Boutique", city: "Santa Fe, NM", type: "Boutique", icon: <Shirt className="h-6 w-6" />, color: "text-fuchsia-500", bg: "bg-fuchsia-500/12" },
  { name: "FastFix Electrical", city: "Columbus, OH", type: "Electrician", icon: <Zap className="h-6 w-6" />, color: "text-yellow-500", bg: "bg-yellow-500/12" },
];

type Business = typeof BUSINESSES[0];

function TickerCard({ b, onSelect }: { b: Business; onSelect: () => void }) {
  return (
    <div
      onClick={onSelect}
      className="flex items-center gap-3.5 bg-card border border-border/50 rounded-xl px-4 py-3 shrink-0 w-[270px] mx-2 cursor-pointer hover:border-primary/40 hover:bg-primary/5 hover:shadow-sm transition-all group select-none"
    >
      <div className={`w-12 h-12 rounded-xl ${b.bg} flex items-center justify-center shrink-0 ${b.color} group-hover:scale-105 transition-transform`}>
        {b.icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors leading-tight">{b.name}</p>
        <p className="text-xs text-muted-foreground truncate mt-0.5">{b.city} · {b.type}</p>
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-destructive bg-destructive/8 border border-destructive/20 rounded-full px-2 py-0.5 mt-1.5">
          ✕ No Website
        </span>
      </div>
    </div>
  );
}

export default function BusinessTicker() {
  const [, navigate] = useLocation();
  const doubled = [...BUSINESSES, ...BUSINESSES];

  const handleSelect = (b: Business) => {
    const query = `${b.name} ${b.city}`;
    sessionStorage.setItem("tickerSearch", query);
    window.dispatchEvent(new CustomEvent("ticker-search", { detail: { query } }));
    navigate("/");
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur border-t border-border/60 shadow-[0_-2px_8px_rgba(0,0,0,0.07)] py-3 overflow-hidden">
      <div className="flex items-center gap-0 ticker-track" style={{ width: "max-content" }}>
        {doubled.map((b, i) => (
          <TickerCard key={i} b={b} onSelect={() => handleSelect(b)} />
        ))}
      </div>
    </div>
  );
}
