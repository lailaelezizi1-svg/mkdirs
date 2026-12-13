import type { MarketingConfig } from "@/types";

export const marketingConfig: MarketingConfig = {
  menus: [
    {
      title: "Cerca",
      href: "/search",
      icon: "search",
    },
    {
      title: "Raccolte",
      href: "/collection",
      icon: "collection",
    },
    {
      title: "Categorie",
      href: "/category",
      icon: "category",
    },
    {
      title: "Tag",
      href: "/tag",
      icon: "tag",
    },
    {
      title: "Blog",
      href: "/blog",
      icon: "blog",
    },
    {
      title: "Per i locali",
      href: "/pricing",
      icon: "pricing",
    },
    {
      title: "Aggiungi",
      href: "/submit",
      icon: "submit",
    },
    {
      title: "Studio",
      href: "/studio",
      icon: "studio",
      external: true,
    },
  ],
};
