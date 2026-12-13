import type { FooterConfig } from "@/types";

export const footerConfig: FooterConfig = {
  links: [
    {
      title: "Guida",
      items: [
        { title: "Cerca", href: "/search" },
        { title: "Raccolte", href: "/collection" },
        { title: "Categorie", href: "/category" },
        { title: "Tag", href: "/tag" },
      ],
    },
    {
      title: "Per i locali",
      items: [
        { title: "Blog", href: "/blog" },
        { title: "Prezzi", href: "/pricing" },
        { title: "Aggiungi un bar", href: "/submit" },
        { title: "Studio", href: "/studio", external: true },
      ],
    },
    {
      title: "Pages",
      items: [
        { title: "Home 2", href: "/home2" },
        { title: "Home 3", href: "/home3" },
        { title: "Collection 1", href: "/collection/the-best-google-analytics-alternatives-in-2024" },
        { title: "Collection 2", href: "/collection/the-best-alternatives-to-semrush-in-2024" },
      ],
    },
    {
      title: "Company",
      items: [
        { title: "About Us", href: "/about" },
        { title: "Privacy Policy", href: "/privacy" },
        { title: "Terms of Service", href: "/terms" },
        { title: "Sitemap", href: "/sitemap.xml" },
      ],
    },
  ],
};
