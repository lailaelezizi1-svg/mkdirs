/**
 * Helpers for local venues (bars) in the directory.
 */

const DAYS: Record<string, string> = {
  Mo: "Lun",
  Tu: "Mar",
  We: "Mer",
  Th: "Gio",
  Fr: "Ven",
  Sa: "Sab",
  Su: "Dom",
};

/**
 * Turns an OpenStreetMap opening_hours string
 * (e.g. "Mo-Sa 07:00-01:00; Su 08:00-13:00, 18:00-01:00")
 * into readable Italian lines. Unknown tokens are kept as they are.
 */
export function formatOpeningHours(value?: string | null): string[] {
  if (!value) return [];
  if (value.trim() === "24/7") return ["Aperto 24 ore su 24"];
  return value
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) =>
      part
        .replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su)\b/g, (d) => DAYS[d] ?? d)
        .replace(/\boff\b/g, "chiuso")
        .replace(/-(?=\d)/g, "–"),
    );
}

export function getDirectionsUrl(item: {
  name: string;
  address?: string | null;
  location?: { lat?: number; lng?: number } | null;
  googleMapsUrl?: string | null;
}): string | null {
  if (item.location?.lat && item.location?.lng) {
    return `https://www.google.com/maps/dir/?api=1&destination=${item.location.lat},${item.location.lng}`;
  }
  if (item.googleMapsUrl) return item.googleMapsUrl;
  if (item.address) {
    const q = encodeURIComponent(`${item.name} ${item.address} Monopoli`);
    return `https://www.google.com/maps/search/?api=1&query=${q}`;
  }
  return null;
}
