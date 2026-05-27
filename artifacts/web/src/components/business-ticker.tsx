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
  { name: "Mario's Trattoria", city: "Austin, TX", type: "Restaurant", icon: <Utensils className="h-4 w-4" />, color: "text-orange-400", bg: "bg-orange-500/15" },
  { name: "Sunrise Auto Repair", city: "Denver, CO", type: "Auto Shop", icon: <Car className="h-4 w-4" />, color: "text-blue-400", bg: "bg-blue-500/15" },
  { name: "Pete's Plumbing Co.", city: "Portland, OR", type: "Plumber", icon: <Wrench className="h-4 w-4" />, color: "text-cyan-400", bg: "bg-cyan-500/15" },
  { name: "Bella Hair Studio", city: "Miami, FL", type: "Hair Salon", icon: <Scissors className="h-4 w-4" />, color: "text-pink-400", bg: "bg-pink-500/15" },
  { name: "Greenfield Family Dental", city: "Nashville, TN", type: "Dentist", icon: <Smile className="h-4 w-4" />, color: "text-teal-400", bg: "bg-teal-500/15" },
  { name: "Golden Crust Bakery", city: "Chicago, IL", type: "Bakery", icon: <Cake className="h-4 w-4" />, color: "text-amber-400", bg: "bg-amber-500/15" },
  { name: "Iron Peak Fitness", city: "Seattle, WA", type: "Gym", icon: <Dumbbell className="h-4 w-4" />, color: "text-violet-400", bg: "bg-violet-500/15" },
  { name: "Bloom & Petal Florist", city: "Phoenix, AZ", type: "Florist", icon: <Flower2 className="h-4 w-4" />, color: "text-rose-400", bg: "bg-rose-500/15" },
  { name: "GreenThumb Landscaping", city: "Charlotte, NC", type: "Landscaper", icon: <Leaf className="h-4 w-4" />, color: "text-green-400", bg: "bg-green-500/15" },
  { name: "Harbor Law Office", city: "Boston, MA", type: "Law Firm", icon: <Scale className="h-4 w-4" />, color: "text-slate-400", bg: "bg-slate-500/15" },
  { name: "Mesa Verde Boutique", city: "Santa Fe, NM", type: "Boutique", icon: <Shirt className="h-4 w-4" />, color: "text-fuchsia-400", bg: "bg-fuchsia-500/15" },
  { name: "FastFix Electrical", city: "Columbus, OH", type: "Electrician", icon: <Zap className="h-4 w-4" />, color: "text-yellow-400", bg: "bg-yellow-500/15" },
];

function TickerCard({ b }: { b: typeof BUSINESSES[0] }) {
  return (
    <div className="flex items-center gap-3 bg-card/60 border border-border/40 rounded-xl px-4 py-2.5 shrink-0 w-[220px] mx-2">
      <div className={`w-9 h-9 rounded-lg ${b.bg} flex items-center justify-center shrink-0 ${b.color}`}>
        {b.icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-foreground truncate">{b.name}</p>
        <p className="text-[11px] text-muted-foreground truncate">{b.city}</p>
        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-destructive bg-destructive/10 border border-destructive/20 rounded-full px-1.5 py-0.5 mt-0.5">
          ✕ No Website
        </span>
      </div>
    </div>
  );
}

export default function BusinessTicker() {
  const doubled = [...BUSINESSES, ...BUSINESSES];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur border-t border-border/60 shadow-[0_-1px_3px_rgba(0,0,0,0.06)] py-2.5 overflow-hidden">
      <div className="flex items-center gap-0 ticker-track" style={{ width: "max-content" }}>
        {doubled.map((b, i) => (
          <TickerCard key={i} b={b} />
        ))}
      </div>
    </div>
  );
}
