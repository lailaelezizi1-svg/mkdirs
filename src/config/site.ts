import type { SiteConfig } from "@/types";

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL;

export const siteConfig: SiteConfig = {
  name: "Bar di Monopoli",
  tagline: "Tutti i bar di Monopoli in un posto solo",
  description:
    "La guida completa ai bar di Monopoli (BA): caffetterie per la colazione, cocktail bar, wine bar, pub, gelaterie e beach bar sul mare. Indirizzi, orari, telefoni e indicazioni.",
  keywords: [
    "bar Monopoli",
    "cocktail bar Monopoli",
    "aperitivo Monopoli",
    "colazione Monopoli",
    "wine bar Monopoli",
    "pub Monopoli",
    "beach bar Monopoli",
    "lidi Monopoli",
    "Monopoli centro storico",
    "Puglia",
  ],
  author: "Bar di Monopoli",
  url: SITE_URL,
  logo: "/logo.png",
  // set the logoDark if you have put the logo-dark.png in the public folder
  // logoDark: "/logo-dark.png",
  // please increase the version number when you update the image
  image: `${SITE_URL}/og.png?v=1`,
  // TODO: replace with your own contact email
  mail: "info@example.com",
  utm: {
    source: "bardimonopoli",
    medium: "referral",
    campaign: "directory",
  },
  links: {
    // leave it blank if you don't want to show the link (don't delete)
    twitter: "",
    github: "",
    youtube: "",
  },
};
