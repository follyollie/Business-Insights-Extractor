import { getStoredApiKey } from "@/lib/api-key";

function apiKeyParam(): string {
  const key = getStoredApiKey();
  return key ? `&apikey=${encodeURIComponent(key)}` : "";
}

export function photoUrl(photoRef: string, maxwidth = 600): string {
  return `/api/places/photo?photoRef=${encodeURIComponent(photoRef)}&maxwidth=${maxwidth}${apiKeyParam()}`;
}

export function appendApiKey(url: string): string {
  const key = getStoredApiKey();
  if (!key) return url;
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}apikey=${encodeURIComponent(key)}`;
}

export async function downloadPackage(placeId: string): Promise<void> {
  const key = getStoredApiKey();
  const headers: Record<string, string> = {};
  if (key) headers["x-google-maps-api-key"] = key;

  const res = await fetch(`/api/places/${encodeURIComponent(placeId)}/download`, { headers });
  if (!res.ok) {
    const text = await res.text().catch(() => "Download failed");
    throw new Error(text);
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${placeId}-package.zip`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
