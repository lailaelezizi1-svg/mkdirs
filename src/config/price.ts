import { PricePlans } from "@/lib/submission";
import type { PriceConfig } from "@/types";

/**
 * Piani per i bar di Monopoli.
 * - Free: scheda base (anche rivendicata gratis dal titolare)
 * - Pro: "In evidenza" (badge, in cima alle liste, foto e menu)
 * - Sponsor: spazio sponsor su quasi tutte le pagine
 *
 * Su Stripe creali come prezzi ricorrenti (mensile per Pro, settimanale per
 * Sponsor): il checkout usa mode "subscription".
 * I prezzi mostrati qui devono corrispondere ai prezzi creati su Stripe
 * (NEXT_PUBLIC_STRIPE_PRO_PRICE_ID / NEXT_PUBLIC_STRIPE_SPONSOR_PRICE_ID).
 */
export const priceConfig: PriceConfig = {
  plans: [
    {
      title: PricePlans.FREE,
      description: "Scheda base",
      benefits: [
        "Scheda con indirizzo, orari e telefono",
        "Indicazioni stradali su Google Maps",
        "Rivendica la scheda e aggiorna le informazioni",
      ],
      limitations: [
        "Nessuna foto in evidenza",
        "Posizione normale nelle liste",
      ],
      price: 0,
      priceSuffix: "",
      stripePriceId: null,
    },
    {
      title: PricePlans.PRO,
      description: "In evidenza",
      benefits: [
        'Badge "In evidenza" e posizione in cima alle liste',
        "Foto, menu e link a prenotazioni e social",
        "Presenza nella sezione in evidenza della home",
        "Segnalazione sui nostri social e nella newsletter",
        "Pubblicazione immediata",
      ],
      limitations: [],
      price: 19,
      priceSuffix: "/ mese + IVA",
      stripePriceId: process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID,
    },
    {
      title: PricePlans.SPONSOR,
      description: "Sponsor",
      benefits: [
        "Tutto quello che c'è in In evidenza",
        "Il tuo locale o marchio su quasi tutte le pagine",
        "Ideale per eventi, serate e marchi del beverage",
        "Un solo sponsor per periodo",
        "Scegli tu le settimane",
      ],
      limitations: [],
      price: 29,
      priceSuffix: "/ settimana + IVA",
      stripePriceId: process.env.NEXT_PUBLIC_STRIPE_SPONSOR_PRICE_ID,
    },
  ],
};
