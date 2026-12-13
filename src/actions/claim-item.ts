"use server";

import { currentUser } from "@/lib/auth";
import { resend } from "@/lib/mail";
import { type ClaimFormData, ClaimSchema } from "@/lib/schemas";
import { sanityClient } from "@/sanity/lib/client";

export type ClaimActionResponse = {
  status: "success" | "error";
  message?: string;
};

/**
 * "Rivendica la tua scheda": il titolare di un bar chiede di gestire la propria scheda.
 * Crea un documento claimRequest in Sanity e avvisa l'admin via email.
 * La verifica (telefonata al numero pubblico del locale) e l'approvazione
 * si fanno dallo Studio; poi si può proporre al titolare un piano a pagamento.
 */
export async function claimItem(
  formData: ClaimFormData,
): Promise<ClaimActionResponse> {
  try {
    const parsed = ClaimSchema.safeParse(formData);
    if (!parsed.success) {
      return { status: "error", message: "Dati non validi" };
    }
    const data = parsed.data;
    const user = await currentUser();

    const item = await sanityClient.fetch<{ _id: string; name: string } | null>(
      `*[_type == "item" && _id == $id][0]{ _id, name }`,
      { id: data.itemId },
    );
    if (!item) {
      return { status: "error", message: "Locale non trovato" };
    }

    await sanityClient.create({
      _type: "claimRequest",
      item: { _type: "reference", _ref: item._id },
      ...(user?.id && { user: { _type: "reference", _ref: user.id } }),
      contactName: data.contactName,
      role: data.role,
      phone: data.phone,
      email: data.email,
      message: data.message,
      status: "pending",
    });

    if (process.env.RESEND_EMAIL_ADMIN) {
      await resend.emails.send({
        from: process.env.RESEND_EMAIL_FROM,
        to: process.env.RESEND_EMAIL_ADMIN,
        subject: `Nuova richiesta di rivendicazione: ${item.name}`,
        text: [
          `Locale: ${item.name}`,
          `Nome: ${data.contactName}`,
          `Ruolo: ${data.role ?? ""}`,
          `Telefono: ${data.phone}`,
          `Email: ${data.email}`,
          `Messaggio: ${data.message ?? ""}`,
        ].join("\n"),
      });
    }

    return {
      status: "success",
      message:
        "Richiesta inviata! Ti contatteremo per verificare che sei il titolare.",
    };
  } catch (error) {
    console.error("claimItem, error:", error);
    return { status: "error", message: "Qualcosa è andato storto, riprova." };
  }
}
