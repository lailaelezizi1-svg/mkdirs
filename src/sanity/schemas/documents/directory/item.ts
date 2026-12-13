import { PricePlans } from "@/lib/submission";
import { format, parseISO } from "date-fns";
import type { SanityImageAssetDocument } from "next-sanity";
import { defineField, defineType } from "sanity";

export default defineType({
  name: "item",
  title: "Item",
  type: "document",
  groups: [
    {
      name: "status",
      title: "Status",
    },
    {
      name: "sponsor",
      title: "Sponsor",
    },
    {
      name: "venue",
      title: "Locale",
    },
  ],
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: {
        source: "name",
        maxLength: 96,
        isUnique: (value, context) => context.defaultIsUnique(value, context),
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "featured",
      title: "Mark as Featured",
      type: "boolean",
      initialValue: false,
      description:
        "If the item is featured, it will be displayed in the featured section",
    }),
    defineField({
      name: "link",
      title: "Link",
      type: "string",
      description: "The link shown on the website",
    }),
    defineField({
      name: "affiliateLink",
      title: "Affiliate Link",
      type: "string",
      description: "The affiliate link, not shown on the website, leave it blank if you don't have one",
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 3,
    }),
    defineField({
      name: "collections",
      title: "Collections",
      description: "The collections of the item, may have multiple collections",
      type: "array",
      of: [
        {
          type: "reference",
          to: [{ type: "collection" }],
        },
      ],
    }),
    defineField({
      name: "categories",
      title: "Categories",
      description: "The categories of the item, may have multiple categories",
      type: "array",
      of: [
        {
          type: "reference",
          to: [{ type: "category" }],
        },
      ],
    }),
    defineField({
      name: "tags",
      title: "Tags",
      description: "The tags of the item, may have multiple tags",
      type: "array",
      of: [
        {
          type: "reference",
          to: [{ type: "tag" }],
        },
      ],
    }),
    defineField({
      name: "submitter",
      title: "Submitter",
      type: "reference",
      to: [{ type: "user" }],
      // do not require submitter, because the item maybe submitted by admin
      // validation: (rule) => rule.required(),
    }),
    defineField({
      name: "introduction",
      title: "Introduction",
      description: "The introduction of the item, in markdown format",
      type: "markdown",
      // https://github.com/sanity-io/sanity-plugin-markdown?tab=readme-ov-file#custom-image-urls
      // The function will be invoked whenever an image is pasted
      // or dragged into the markdown editor, after upload completes.
      options: {
        imageUrl: (imageAsset: SanityImageAssetDocument) => {
          return `${imageAsset.url}?w=400&h=400`;
        },
      },
    }),
    defineField({
      name: "icon",
      title: "Icon",
      type: "image",
      fields: [
        {
          name: "alt",
          type: "string",
          title: "Alternative Text",
          description: "Important for SEO and accessiblity",
          initialValue: (_, parent) => {
            return `Icon for ${parent?.name || "item"}`;
          },
        },
      ],
    }),
    defineField({
      name: "image",
      title: "Image",
      type: "image",
      options: {
        hotspot: true,
      },
      fields: [
        {
          name: "alt",
          type: "string",
          title: "Alternative Text",
          description: "Important for SEO and accessiblity",
          initialValue: (_, parent) => {
            return `Image for ${parent?.name || "item"}`;
          },
        },
      ],
    }),
    // local venue fields (bar directory)
    defineField({
      name: "address",
      title: "Indirizzo",
      type: "string",
      group: "venue",
    }),
    defineField({
      name: "zone",
      title: "Zona",
      type: "string",
      group: "venue",
      options: {
        list: ["Centro storico", "Centro", "Costa sud", "Costa nord", "Contrade e dintorni"],
      },
    }),
    defineField({
      name: "phone",
      title: "Telefono",
      type: "string",
      group: "venue",
    }),
    defineField({
      name: "location",
      title: "Posizione",
      description: "Latitudine e longitudine del locale",
      type: "geopoint",
      group: "venue",
    }),
    defineField({
      name: "openingHours",
      title: "Orari",
      description: "Formato OpenStreetMap, es. Mo-Su 06:00-23:00",
      type: "string",
      group: "venue",
    }),
    defineField({
      name: "instagram",
      title: "Instagram",
      type: "url",
      group: "venue",
    }),
    defineField({
      name: "facebook",
      title: "Facebook",
      type: "url",
      group: "venue",
    }),
    defineField({
      name: "googleMapsUrl",
      title: "Link Google Maps",
      type: "url",
      group: "venue",
    }),
    defineField({
      name: "venueStatus",
      title: "Stato del locale",
      type: "string",
      group: "venue",
      initialValue: "attivo",
      options: {
        list: [
          { title: "Attivo", value: "attivo" },
          { title: "Da verificare", value: "da_verificare" },
          { title: "Temporaneamente chiuso", value: "temporaneamente_chiuso" },
          { title: "Chiuso", value: "chiuso" },
        ],
        layout: "radio",
      },
    }),
    defineField({
      name: "claimed",
      title: "Scheda rivendicata",
      description: "Il titolare ha verificato la scheda",
      type: "boolean",
      group: "venue",
      initialValue: false,
    }),
    defineField({
      name: "sources",
      title: "Fonti dei dati",
      description: "Da dove arrivano i dati (non mostrato al pubblico)",
      type: "array",
      of: [{ type: "string" }],
      group: "venue",
    }),
    // publish related fields
    defineField({
      name: "publishDate",
      title: "Publish Date",
      description: "*Required if you want to show the item in the directory",
      type: "datetime",
      group: "status",
      // hidden: ({ parent }) => !parent.published,
    }),
    // price plan related fields
    defineField({
      name: "pricePlan",
      title: "Price Plan",
      description: "The price plan of the item, chosen by the submitter",
      type: "string",
      group: "status",
      initialValue: "free",
      options: {
        list: ["free", "pro", "sponsor"],
        layout: "radio",
        direction: "horizontal",
      },
      readOnly: true,
    }),
    defineField({
      name: "freePlanStatus",
      title: "Free Plan Status",
      description: "The status of the item when the item is in free plan",
      type: "string",
      group: "status",
      initialValue: "submitting",
      options: {
        list: [
          { title: "Submitting", value: "submitting" },
          { title: "Pending (Waiting for review)", value: "pending" },
          { title: "Approved", value: "approved" },
          { title: "Rejected", value: "rejected" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
      hidden: ({ parent }) => parent.pricePlan !== "free",
    }),
    defineField({
      name: "proPlanStatus",
      title: "Pro Plan Status",
      description: "The status of the item when the item is in pro plan",
      type: "string",
      group: "status",
      initialValue: "submitting",
      options: {
        list: [
          { title: "Submitting", value: "submitting" },
          { title: "Pending (Waiting for payment)", value: "pending" },
          { title: "Success", value: "success" },
          { title: "Failed", value: "failed" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
      hidden: ({ parent }) => parent.pricePlan !== "pro",
    }),
    defineField({
      name: "rejectionReason",
      title: "Rejection Reason",
      description: "The reason for rejecting the item",
      type: "string",
      group: "status",
      hidden: ({ parent }) => parent.freePlanStatus !== "rejected",
      initialValue: "Other reasons",
      options: {
        list: [
          "The item is not good fit for our directory",
          "The image of the item is not in good quality",
          "The icon of the item is not in good quality",
          "The information of the item is not clear",
          "The backlink to our site is not provided",
          "Other reasons",
        ],
        layout: "dropdown",
      },
    }),
    // sponsor related fields
    defineField({
      name: "sponsorPlanStatus",
      title: "Sponsor Plan Status",
      description: "The status of the item when the item is in sponsor plan",
      type: "string",
      group: ["status", "sponsor"],
      initialValue: "submitting",
      options: {
        list: [
          { title: "Submitting", value: "submitting" },
          { title: "Pending (Waiting for payment)", value: "pending" },
          { title: "Success", value: "success" },
          { title: "Failed", value: "failed" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
      hidden: ({ parent }) => parent.pricePlan !== "sponsor",
    }),
    // payment related fields
    defineField({
      name: "paid",
      title: "Paid",
      description: "If the item is paid, it means the payment is successful",
      type: "boolean",
      group: "status",
      initialValue: false,
      readOnly: true,
    }),
    defineField({
      name: "order",
      title: "Order",
      description: "The successful payment order of the submission",
      type: "reference",
      group: "status",
      to: [{ type: "order" }],
      hidden: ({ parent }) => !parent.paid,
      // readOnly: true,
    }),
    defineField({
      name: "stripeSubscriptionId",
      title: "Stripe Subscription ID",
      description: "Abbonamento Stripe del piano In evidenza o Sponsor",
      type: "string",
      group: "status",
      readOnly: true,
    }),
    defineField({
      name: "forceHidden",
      title: "Force Hidden",
      description: "If the item is force hidden, it will not be displayed regardless of the status. It's helpful when you want to hide an item temporarily.",
      type: "boolean",
      group: "status",
      initialValue: false,
    }),
    // sponsor related fields
    defineField({
      name: "sponsor",
      title: "Sponsor",
      description: "(Deprecated) Website owner can mark the item as sponsor",
      type: "boolean",
      group: "sponsor",
      initialValue: false,
    }),
    defineField({
      name: "sponsorStartDate",
      title: "Sponsor Start Date",
      description: "The start date of the sponsor",
      type: "datetime",
      group: "sponsor",
      hidden: ({ parent }) => !parent.sponsor,
    }),
    defineField({
      name: "sponsorEndDate",
      title: "Sponsor End Date",
      description: "The end date of the sponsor",
      type: "datetime",
      group: "sponsor",
      hidden: ({ parent }) => !parent.sponsor,
    }),
    defineField({
      name: "note",
      title: "Note",
      description: "Take a note for the item, not visible to the public",
      type: "string",
      group: "sponsor",
    }),
  ],
  // https://www.sanity.io/docs/previews-list-views
  // Configure and customize how documents are displayed
  // within Sanity Studio's document lists.
  preview: {
    select: {
      name: "name",
      icon: "icon",
      image: "image",
      featured: "featured",
      date: "publishDate",
      pricePlan: "pricePlan",
      freePlanStatus: "freePlanStatus",
      proPlanStatus: "proPlanStatus",
      sponsorPlanStatus: "sponsorPlanStatus",
    },
    prepare({
      name,
      icon,
      image,
      featured,
      date,
      pricePlan,
      freePlanStatus,
      proPlanStatus,
      sponsorPlanStatus,
    }) {
      const error = freePlanStatus === "rejected" || proPlanStatus === "failed" || sponsorPlanStatus === "failed";
      const title = date ? `✅ ${name}` : error ? `❌ ${name}` : `⏳ ${name}`;
      const feature = featured ? "⭐" : "";
      const status = pricePlan.toUpperCase() === PricePlans.FREE.toUpperCase() ? freePlanStatus : pricePlan.toUpperCase() === PricePlans.PRO.toUpperCase() ? proPlanStatus : sponsorPlanStatus;
      const time = date
        ? `date: ${format(parseISO(date), "yyyy/MM/dd")}`
        : "not published";
      const subtitle = `${feature}${pricePlan.toUpperCase()}: ${status}, ${time}`;
      const media = icon ?? image;
      return {
        title,
        media,
        subtitle,
      };
    },
  },
  orderings: [
    {
      title: "Publish Date (Newest)",
      name: "dateDesc",
      by: [{ field: "publishDate", direction: "desc" }],
    },
    {
      title: "Publish Date (Oldest)",
      name: "dateAsc",
      by: [{ field: "publishDate", direction: "asc" }],
    },
    {
      title: "Name (A-Z)",
      name: "name",
      by: [{ field: "name", direction: "asc" }],
    },
  ],
});
