import { Router } from "express";
import { GenerateBriefBody } from "@workspace/api-zod";

const router = Router();

async function getOpenAIClient() {
  let mod: typeof import("@workspace/integrations-openai-ai-server");
  try {
    mod = await import("@workspace/integrations-openai-ai-server");
  } catch (err: any) {
    throw new Error("OpenAI AI integration is not configured. Please provision it in Replit.");
  }
  return mod.openai;
}

router.post("/brief/generate", async (req, res) => {
  try {
    const parsed = GenerateBriefBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid request body" });
    }

    const place = parsed.data;

    let openai: Awaited<ReturnType<typeof getOpenAIClient>>;
    try {
      openai = await getOpenAIClient();
    } catch (err: any) {
      return res.status(503).json({ error: err.message });
    }

    const priceLevelMap: Record<number, string> = {
      0: "Free",
      1: "Inexpensive ($)",
      2: "Moderate ($$)",
      3: "Expensive ($$$)",
      4: "Very Expensive ($$$$)",
    };
    const priceStr = place.priceLevel != null ? priceLevelMap[place.priceLevel] ?? "Unknown" : "Unknown";

    const topReviews = (place.reviews ?? [])
      .slice(0, 10)
      .map((r) => `[${r.rating}/5] ${r.author}: "${r.text}"`)
      .join("\n");

    const prompt = `You are an expert web designer and brand strategist. Analyze the following restaurant/business information and generate a comprehensive website brief.

Business: ${place.name}
Address: ${place.address}
Types: ${(place.types ?? []).join(", ")}
Rating: ${place.rating ?? "N/A"} (${place.reviewCount ?? 0} reviews)
Price Level: ${priceStr}
Hours: ${place.hours ?? "Not available"}
Phone: ${place.phone ?? "Not available"}
Existing Website: ${place.website ?? "None"}

Customer Reviews:
${topReviews || "No reviews available"}

Based on this information, generate a detailed website brief in valid JSON with exactly these fields:
{
  "vibeDescription": "2-3 sentence description of the overall vibe, atmosphere, and character of this place based on reviews",
  "targetAudience": "Who are the typical customers? Be specific based on reviews",
  "keySellingPoints": ["array", "of", "3-5", "specific", "selling", "points", "drawn", "from", "reviews"],
  "colorPaletteSuggestions": ["Warm Terracotta #C96B3A", "Deep Forest Green #2D5016", "Cream White #FAF7F0", "Charcoal #2C2C2C"],
  "sampleHeadline": "A punchy, specific headline for their website hero section",
  "sampleTagline": "A short memorable tagline (under 10 words)",
  "cuisineStyle": "Describe the food/service style in 1 sentence",
  "masterPrompt": "A comprehensive 300-400 word prompt that a web designer could paste into an AI tool to build this restaurant's full website. Include: vibe, color palette, typography feel, sections to include (hero, menu highlights, about, reviews, contact), content tone, and any specific details from the reviews that make this place unique."
}

Respond with ONLY the JSON object, no markdown, no explanation.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-5.1",
      max_completion_tokens: 2048,
      messages: [{ role: "user", content: prompt }],
    });

    const raw = completion.choices[0]?.message?.content ?? "{}";
    let brief: any;
    try {
      brief = JSON.parse(raw);
    } catch {
      const match = raw.match(/\{[\s\S]*\}/);
      if (match) {
        brief = JSON.parse(match[0]);
      } else {
        return res.status(500).json({ error: "AI returned invalid JSON" });
      }
    }

    return res.json({
      vibeDescription: brief.vibeDescription ?? "",
      targetAudience: brief.targetAudience ?? "",
      keySellingPoints: brief.keySellingPoints ?? [],
      colorPaletteSuggestions: brief.colorPaletteSuggestions ?? [],
      sampleHeadline: brief.sampleHeadline ?? "",
      sampleTagline: brief.sampleTagline ?? "",
      cuisineStyle: brief.cuisineStyle ?? "",
      masterPrompt: brief.masterPrompt ?? "",
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message ?? "Internal error" });
  }
});

export default router;
