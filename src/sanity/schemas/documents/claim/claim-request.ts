import { defineField, defineType } from "sanity";

/**
 * Richiesta di rivendicazione di una scheda da parte del titolare del locale.
 * L'admin la verifica (telefonata o email al locale) e poi imposta
 * `claimed = true` sull'item e lo collega al proprietario come submitter.
 */
export default defineType({
  name: "claimRequest",
  title: "Richiesta di rivendicazione",
  type: "document",
  fields: [
    defineField({
      name: "item",
      title: "Locale",
      type: "reference",
      to: [{ type: "item" }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "user",
      title: "Utente",
      type: "reference",
      to: [{ type: "user" }],
    }),
    defineField({
      name: "contactName",
      title: "Nome e cognome",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "role",
      title: "Ruolo nel locale",
      type: "string",
    }),
    defineField({
      name: "phone",
      title: "Telefono",
      type: "string",
    }),
    defineField({
      name: "email",
      title: "Email",
      type: "string",
    }),
    defineField({
      name: "message",
      title: "Messaggio",
      type: "text",
      rows: 4,
    }),
    defineField({
      name: "status",
      title: "Stato",
      type: "string",
      initialValue: "pending",
      options: {
        list: [
          { title: "Da verificare", value: "pending" },
          { title: "Approvata", value: "approved" },
          { title: "Rifiutata", value: "rejected" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
    }),
  ],
  preview: {
    select: {
      itemName: "item.name",
      contactName: "contactName",
      status: "status",
    },
    prepare({ itemName, contactName, status }) {
      const icon =
        status === "approved" ? "✅" : status === "rejected" ? "❌" : "⏳";
      return {
        title: `${icon} ${itemName ?? "Locale"}`,
        subtitle: contactName,
      };
    },
  },
});
