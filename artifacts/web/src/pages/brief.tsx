import { useParams, useLocation } from "wouter";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Copy, Check, Users, Palette, Target, Quote, Zap, FileText } from "lucide-react";

interface BriefResult {
  vibeDescription: string;
  targetAudience: string;
  keySellingPoints: string[];
  colorPaletteSuggestions: string[];
  sampleHeadline: string;
  sampleTagline: string;
  cuisineStyle: string;
  masterPrompt: string;
}

export default function Brief() {
  const params = useParams<{ placeId: string }>();
  const placeId = params.placeId ?? "";
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [brief, setBrief] = useState<BriefResult | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem(`brief-${placeId}`);
    if (stored) {
      try {
        setBrief(JSON.parse(stored));
      } catch {
        // ignore
      }
    }
  }, [placeId]);

  const handleCopy = async () => {
    if (!brief) return;
    await navigator.clipboard.writeText(brief.masterPrompt);
    setCopied(true);
    toast({ title: "Copied!", description: "Master prompt copied to clipboard." });
    setTimeout(() => setCopied(false), 2000);
  };

  if (!brief) {
    return (
      <div className="max-w-4xl mx-auto py-16 text-center">
        <p className="text-muted-foreground mb-4">No brief found. Please generate one from the details page.</p>
        <Button variant="outline" onClick={() => setLocation("/")} data-testid="button-go-search">
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Search
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          className="-ml-2 text-muted-foreground hover:text-foreground"
          onClick={() => setLocation(`/details/${placeId}`)}
          data-testid="button-back"
        >
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Details
        </Button>
      </div>

      <div>
        <div className="inline-flex items-center gap-1.5 rounded-md bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary mb-2">
          <Zap className="h-3 w-3" /> AI-Generated Website Brief
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight" data-testid="text-brief-title">Website Brief</h1>
        <p className="text-muted-foreground mt-1">Use this to build a custom website for this business</p>
      </div>

      {/* Headline & Tagline */}
      <Card className="border-primary/30 bg-gradient-to-br from-primary/10 to-card">
        <CardContent className="p-6">
          <div className="flex items-start gap-3 mb-3">
            <Quote className="h-5 w-5 text-primary mt-0.5 shrink-0" />
            <div>
              <h2 className="text-2xl font-bold leading-tight" data-testid="text-headline">{brief.sampleHeadline}</h2>
              <p className="text-lg text-primary/80 mt-1 italic" data-testid="text-tagline">{brief.sampleTagline}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Vibe */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
              <Zap className="h-4 w-4 text-primary" /> Vibe & Atmosphere
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed" data-testid="text-vibe">{brief.vibeDescription}</p>
          </CardContent>
        </Card>

        {/* Target Audience */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
              <Users className="h-4 w-4 text-primary" /> Target Audience
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed" data-testid="text-audience">{brief.targetAudience}</p>
          </CardContent>
        </Card>

        {/* Cuisine Style */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
              <Target className="h-4 w-4 text-primary" /> Food & Service Style
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed" data-testid="text-cuisine">{brief.cuisineStyle}</p>
          </CardContent>
        </Card>

        {/* Color Palette */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
              <Palette className="h-4 w-4 text-primary" /> Color Palette
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-2">
              {brief.colorPaletteSuggestions.map((color, i) => {
                const hexMatch = color.match(/#[0-9A-Fa-f]{6}/);
                const hex = hexMatch ? hexMatch[0] : null;
                return (
                  <div key={i} className="flex items-center gap-2" data-testid={`color-swatch-${i}`}>
                    {hex && (
                      <div
                        className="h-5 w-5 rounded-full border border-border shrink-0"
                        style={{ backgroundColor: hex }}
                      />
                    )}
                    <span className="text-sm">{color}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Key Selling Points */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
            <Target className="h-4 w-4 text-primary" /> Key Selling Points
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {brief.keySellingPoints.map((point, i) => (
              <Badge key={i} variant="secondary" className="text-sm py-1 px-3" data-testid={`badge-selling-point-${i}`}>
                {point}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Master Prompt */}
      <Card className="border-primary/30">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" /> Master Prompt
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={handleCopy}
              data-testid="button-copy-prompt"
            >
              {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copied!" : "Copy Prompt"}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">Paste this into any AI tool to build their website</p>
        </CardHeader>
        <CardContent>
          <div
            className="bg-background/80 border border-border rounded-md p-4 text-sm font-mono leading-relaxed whitespace-pre-wrap max-h-[400px] overflow-y-auto text-foreground/90"
            data-testid="text-master-prompt"
          >
            {brief.masterPrompt}
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3 pb-6">
        <Button variant="outline" onClick={() => setLocation(`/details/${placeId}`)} data-testid="button-back-bottom">
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Details
        </Button>
        <Button onClick={handleCopy} className="gap-2" data-testid="button-copy-prompt-bottom">
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied!" : "Copy Master Prompt"}
        </Button>
      </div>
    </div>
  );
}
