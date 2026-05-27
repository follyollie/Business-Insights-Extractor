import { Star, StarHalf } from "lucide-react";

export default function Stars({ rating }: { rating: number }) {
  const stars = [];
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;

  for (let i = 0; i < 5; i++) {
    if (i < fullStars) {
      stars.push(<Star key={i} className="h-4 w-4 fill-primary text-primary" />);
    } else if (i === fullStars && hasHalfStar) {
      stars.push(<StarHalf key={i} className="h-4 w-4 fill-primary text-primary" />);
    } else {
      stars.push(<Star key={i} className="h-4 w-4 text-muted-foreground/30" />);
    }
  }

  return <div className="flex items-center gap-0.5">{stars}</div>;
}
