import { Router } from "express";
import { SearchPlacesQueryParams, GetPlaceDetailsParams, DownloadPlacePackageParams, GetPlacePhotoQueryParams } from "@workspace/api-zod";
import { createRequire } from "node:module";
const _require = createRequire(import.meta.url);
const archiver = _require("archiver") as typeof import("archiver");

const router = Router();

function MAPS_KEY(req?: import("express").Request): string {
  const envKey = process.env.GOOGLE_MAPS_API_KEY;
  if (envKey) return envKey;
  const headerKey = req?.headers["x-google-maps-api-key"];
  if (typeof headerKey === "string" && headerKey.trim()) return headerKey.trim();
  const queryKey = typeof req?.query?.["apikey"] === "string" ? req.query["apikey"] : null;
  if (queryKey && queryKey.trim()) return queryKey.trim();
  throw new Error("Google Maps API key is not configured. Please set your API key in the app settings.");
}

function extractPlaceIdFromUrl(input: string): string | null {
  const match = input.match(/place_id=([^&]+)/);
  if (match) return match[1];
  const cid = input.match(/\/maps\/place\/[^/]+\/@[^/]+\/data=[^/]*!1s([^!]+)/);
  if (cid) return cid[1];
  return null;
}

async function fetchJson(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Google API error: ${res.status}`);
  return res.json() as Promise<any>;
}

function placeTypeLabel(types: string[]): string {
  const priority = ["restaurant", "food", "bar", "cafe", "bakery", "meal_takeaway", "meal_delivery"];
  for (const t of priority) {
    if (types.includes(t)) return t;
  }
  return types[0] ?? "business";
}

router.get("/places/search", async (req, res) => {
  try {
    const parsed = SearchPlacesQueryParams.safeParse(req.query);
    if (!parsed.success) {
      return res.status(400).json({ error: "query parameter is required" });
    }
    const { query } = parsed.data;

    let searchQuery = query;
    if (query.includes("google.com/maps")) {
      const pid = extractPlaceIdFromUrl(query);
      if (pid) {
        try {
          const detailUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${encodeURIComponent(pid)}&fields=place_id,name,formatted_address,rating,user_ratings_total,photos,types&key=${MAPS_KEY(req)}`;
          const detail = await fetchJson(detailUrl);
          if (detail.status === "OK") {
            const p = detail.result;
            const photoRef = p.photos?.[0]?.photo_reference ?? null;
            return res.json([{
              placeId: p.place_id,
              name: p.name,
              address: p.formatted_address ?? "",
              rating: p.rating ?? null,
              reviewCount: p.user_ratings_total ?? null,
              photoUrl: photoRef ? `/api/places/photo?photoRef=${encodeURIComponent(photoRef)}&maxwidth=400` : null,
              types: p.types ?? [],
            }]);
          }
        } catch (_) {}
      }
    }

    const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(searchQuery)}&key=${MAPS_KEY(req)}`;
    const data = await fetchJson(url);
    if (data.status !== "OK" && data.status !== "ZERO_RESULTS") {
      return res.status(400).json({ error: data.error_message ?? data.status });
    }

    const results = (data.results ?? []).slice(0, 5).map((p: any) => {
      const photoRef = p.photos?.[0]?.photo_reference ?? null;
      return {
        placeId: p.place_id,
        name: p.name,
        address: p.formatted_address ?? "",
        rating: p.rating ?? null,
        reviewCount: p.user_ratings_total ?? null,
        photoUrl: photoRef ? `/api/places/photo?photoRef=${encodeURIComponent(photoRef)}&maxwidth=400` : null,
        types: p.types ?? [],
      };
    });
    return res.json(results);
  } catch (err: any) {
    return res.status(500).json({ error: err.message ?? "Internal error" });
  }
});

router.get("/places/photo", async (req, res) => {
  try {
    const parsed = GetPlacePhotoQueryParams.safeParse(req.query);
    if (!parsed.success) {
      return res.status(400).json({ error: "photoRef is required" });
    }
    const { photoRef, maxwidth } = parsed.data;
    const w = maxwidth ?? 800;
    const url = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=${w}&photoreference=${encodeURIComponent(photoRef)}&key=${MAPS_KEY(req)}`;
    const photoRes = await fetch(url);
    if (!photoRes.ok) {
      return res.status(photoRes.status).json({ error: "Failed to fetch photo" });
    }
    const contentType = photoRes.headers.get("content-type") ?? "image/jpeg";
    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "public, max-age=86400");
    const buffer = await photoRes.arrayBuffer();
    return res.send(Buffer.from(buffer));
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.get("/places/:placeId", async (req, res) => {
  try {
    const parsed = GetPlaceDetailsParams.safeParse(req.params);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid placeId" });
    }
    const { placeId } = parsed.data;
    const fields = [
      "place_id", "name", "formatted_address", "formatted_phone_number",
      "website", "rating", "user_ratings_total", "price_level",
      "types", "opening_hours", "reviews", "photos", "url"
    ].join(",");
    const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${encodeURIComponent(placeId)}&fields=${fields}&key=${MAPS_KEY(req)}`;
    const data = await fetchJson(url);
    if (data.status !== "OK") {
      return res.status(404).json({ error: data.error_message ?? "Place not found" });
    }
    const p = data.result;
    const reviews = (p.reviews ?? []).map((r: any) => ({
      author: r.author_name ?? "Anonymous",
      rating: r.rating ?? 0,
      text: r.text ?? "",
      time: new Date(r.time * 1000).toISOString(),
    }));
    const photoRefs = (p.photos ?? []).slice(0, 10).map((ph: any) => ph.photo_reference);
    const hoursText = p.opening_hours?.weekday_text?.join(" | ") ?? null;
    return res.json({
      placeId: p.place_id,
      name: p.name,
      address: p.formatted_address ?? "",
      phone: p.formatted_phone_number ?? null,
      website: p.website ?? null,
      rating: p.rating ?? null,
      reviewCount: p.user_ratings_total ?? null,
      priceLevel: p.price_level ?? null,
      types: p.types ?? [],
      hours: hoursText,
      reviews,
      photoRefs,
      mapsUrl: p.url ?? null,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.get("/places/:placeId/download", async (req, res): Promise<void> => {
  try {
    const parsed = DownloadPlacePackageParams.safeParse(req.params);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid placeId" });
      return;
    }
    const { placeId } = parsed.data;

    const fields = [
      "place_id", "name", "formatted_address", "formatted_phone_number",
      "website", "rating", "user_ratings_total", "price_level",
      "types", "opening_hours", "reviews", "photos", "url"
    ].join(",");
    const detailUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${encodeURIComponent(placeId)}&fields=${fields}&key=${MAPS_KEY(req)}`;
    const data = await fetchJson(detailUrl);
    if (data.status !== "OK") {
      res.status(404).json({ error: "Place not found" });
      return;
    }
    const p = data.result;

    const businessInfo = {
      placeId: p.place_id,
      name: p.name,
      address: p.formatted_address,
      phone: p.formatted_phone_number ?? null,
      website: p.website ?? null,
      rating: p.rating ?? null,
      reviewCount: p.user_ratings_total ?? null,
      priceLevel: p.price_level ?? null,
      types: p.types ?? [],
      hours: p.opening_hours?.weekday_text ?? [],
      mapsUrl: p.url ?? null,
    };

    const reviews = (p.reviews ?? []).map((r: any) => ({
      author: r.author_name,
      rating: r.rating,
      text: r.text,
      time: new Date(r.time * 1000).toISOString(),
      profilePhotoUrl: r.profile_photo_url ?? null,
    }));

    const photoRefs: string[] = (p.photos ?? []).slice(0, 10).map((ph: any) => ph.photo_reference as string);

    const safeName = (p.name as string).replace(/[^a-zA-Z0-9_-]/g, "_").substring(0, 40);

    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", `attachment; filename="${safeName}_package.zip"`);

    const archive = archiver("zip", { zlib: { level: 6 } });
    archive.pipe(res);

    archive.append(JSON.stringify(businessInfo, null, 2), { name: "business_info.json" });
    archive.append(JSON.stringify(reviews, null, 2), { name: "reviews.json" });

    for (let i = 0; i < photoRefs.length; i++) {
      const ref = photoRefs[i];
      try {
        const photoUrl = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=1200&photoreference=${encodeURIComponent(ref)}&key=${MAPS_KEY(req)}`;
        const photoRes = await fetch(photoUrl);
        if (photoRes.ok) {
          const buf = await photoRes.arrayBuffer();
          const ct = photoRes.headers.get("content-type") ?? "image/jpeg";
          const ext = ct.includes("png") ? "png" : "jpg";
          archive.append(Buffer.from(buf), { name: `photos/photo_${i + 1}.${ext}` });
        }
      } catch {
        // skip failed photos
      }
    }

    await archive.finalize();
    return;
  } catch (err: any) {
    if (!res.headersSent) {
      res.status(500).json({ error: err.message });
    }
  }
});

export default router;
