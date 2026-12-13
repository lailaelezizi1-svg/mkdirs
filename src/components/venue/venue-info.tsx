import { Button } from "@/components/ui/button";
import { formatOpeningHours, getDirectionsUrl } from "@/lib/venue";
import {
  BadgeCheckIcon,
  ClockIcon,
  FacebookIcon,
  InstagramIcon,
  MapPinIcon,
  NavigationIcon,
  PhoneIcon,
} from "lucide-react";
import Link from "next/link";

export type VenueFields = {
  _id: string;
  name: string;
  slug: { current?: string };
  address?: string | null;
  zone?: string | null;
  phone?: string | null;
  location?: { lat?: number; lng?: number } | null;
  openingHours?: string | null;
  instagram?: string | null;
  facebook?: string | null;
  googleMapsUrl?: string | null;
  venueStatus?: string | null;
  claimed?: boolean | null;
};

const STATUS_LABEL: Record<string, string> = {
  da_verificare: "Informazioni da verificare",
  temporaneamente_chiuso: "Temporaneamente chiuso",
  chiuso: "Chiuso definitivamente",
};

/**
 * Scheda informativa del bar: indirizzo, orari, telefono, social,
 * indicazioni stradali e invito al titolare a rivendicare la scheda.
 */
export function VenueInfo({ item }: { item: VenueFields }) {
  const hours = formatOpeningHours(item.openingHours);
  const directions = getDirectionsUrl(item);
  const status = item.venueStatus ? STATUS_LABEL[item.venueStatus] : null;

  return (
    <div className="bg-muted/50 rounded-lg p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Info utili</h2>
        {item.claimed && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
            <BadgeCheckIcon className="w-4 h-4" aria-hidden="true" />
            Verificato dal titolare
          </span>
        )}
      </div>

      {status && (
        <p className="text-sm rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-2">
          {status}
        </p>
      )}

      <ul className="space-y-3 text-sm">
        {item.address && (
          <li className="flex gap-3">
            <MapPinIcon
              className="w-4 h-4 mt-0.5 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <span>
              {item.address}, Monopoli
              {item.zone && (
                <span className="text-muted-foreground"> · {item.zone}</span>
              )}
            </span>
          </li>
        )}
        {item.phone && (
          <li className="flex gap-3">
            <PhoneIcon
              className="w-4 h-4 mt-0.5 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <a
              href={`tel:${item.phone.replace(/\s/g, "")}`}
              className="link-underline"
            >
              {item.phone}
            </a>
          </li>
        )}
        {hours.length > 0 && (
          <li className="flex gap-3">
            <ClockIcon
              className="w-4 h-4 mt-0.5 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <ul className="space-y-0.5">
              {hours.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </li>
        )}
        {item.instagram && (
          <li className="flex gap-3">
            <InstagramIcon
              className="w-4 h-4 mt-0.5 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <Link
              href={item.instagram}
              target="_blank"
              rel="nofollow noopener noreferrer"
              className="link-underline"
            >
              Instagram
            </Link>
          </li>
        )}
        {item.facebook && (
          <li className="flex gap-3">
            <FacebookIcon
              className="w-4 h-4 mt-0.5 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <Link
              href={item.facebook}
              target="_blank"
              rel="nofollow noopener noreferrer"
              className="link-underline"
            >
              Facebook
            </Link>
          </li>
        )}
      </ul>

      {directions && (
        <Button asChild variant="outline" className="w-full">
          <Link href={directions} target="_blank" rel="noopener noreferrer">
            <NavigationIcon className="w-4 h-4 mr-2" aria-hidden="true" />
            Indicazioni stradali
          </Link>
        </Button>
      )}

      {!item.claimed && (
        <div className="border-t pt-4 text-sm">
          <p className="font-medium">Sei il titolare di {item.name}?</p>
          <p className="text-muted-foreground mt-1">
            Rivendica la scheda gratis per aggiornare foto, orari e menu.
          </p>
          <Button asChild size="sm" className="mt-3">
            <Link href={`/claim/${item.slug.current ?? ""}`}>
              Rivendica la scheda
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}
