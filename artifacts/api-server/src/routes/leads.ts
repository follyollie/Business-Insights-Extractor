import { Router } from "express";
import { SearchLeadsBody } from "@workspace/api-zod";

const router = Router();

function MAPS_KEY(req?: import("express").Request): string {
  const envKey = process.env.GOOGLE_MAPS_API_KEY;
  if (envKey) return envKey;
  const headerKey = req?.headers["x-google-maps-api-key"];
  if (typeof headerKey === "string" && headerKey.trim()) return headerKey.trim();
  throw new Error("Google Maps API key is not configured. Please set your API key in the app settings.");
}

async function fetchJson(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Google API error: ${res.status}`);
  return res.json() as Promise<any>;
}

router.post("/leads/search", async (req, res) => {
  try {
    const parsed = SearchLeadsBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "query is required" });
    }

    const { query, minReviews = 20 } = parsed.data;

    const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(query)}&key=${MAPS_KEY(req)}`;
    const data = await fetchJson(url);

    if (data.status !== "OK" && data.status !== "ZERO_RESULTS") {
      return res.status(400).json({ error: data.error_message ?? data.status });
    }

    const places = (data.results ?? []) as any[];

    // Filter: must have >= minReviews and no website (we check via details)
    // To avoid too many detail calls, first filter by review count, then batch detail checks
    const candidates = places.filter(
      (p: any) => (p.user_ratings_total ?? 0) >= minReviews
    );

    // Fetch details for candidates to check website field (limit to 10)
    const leads: any[] = [];
    const toCheck = candidates.slice(0, 20);

    for (const candidate of toCheck) {
      try {
        const detailUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${encodeURIComponent(candidate.place_id)}&fields=place_id,name,formatted_address,rating,user_ratings_total,website,formatted_phone_number,types,url&key=${MAPS_KEY(req)}`;
        const detail = await fetchJson(detailUrl);
        if (detail.status !== "OK") continue;
        const p = detail.result;

        // Lead = has reviews >= min AND no website (trim to catch whitespace-only values)
        const hasWebsite = !!(p.website?.trim());
        if (!hasWebsite && (p.user_ratings_total ?? 0) >= minReviews) {
          leads.push({
            placeId: p.place_id,
            name: p.name,
            address: p.formatted_address ?? "",
            rating: p.rating ?? null,
            reviewCount: p.user_ratings_total ?? null,
            website: p.website ?? null,
            phone: p.formatted_phone_number ?? null,
            types: p.types ?? [],
          });
        }
      } catch {
        // skip failed detail fetches
      }
    }

    return res.json(leads);
  } catch (err: any) {
    return res.status(500).json({ error: err.message ?? "Internal error" });
  }
});

export default router;
