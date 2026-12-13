import type { FAQConfig } from "@/types";
import { siteConfig } from "./site";

export const faqConfig: FAQConfig = {
  items: [
    {
      id: "item-1",
      question: "Il mio bar è già nella guida: cosa devo fare?",
      answer:
        'Apri la scheda del tuo locale e clicca su "Rivendica la scheda". È gratis. Ti chiamiamo al numero del locale per verificare che sei il titolare e poi puoi aggiornare foto, orari e menu.',
    },
    {
      id: "item-2",
      question: "Il mio bar non c'è: come lo aggiungo?",
      answer:
        'Registrati e usa "Aggiungi" per inviare la scheda. La controlliamo e la pubblichiamo gratis.',
    },
    {
      id: "item-3",
      question: "Cosa include il piano In evidenza?",
      answer:
        "Il badge In evidenza, la posizione in cima alle liste e nella home, foto e menu, e la segnalazione sui nostri social e nella newsletter.",
    },
    {
      id: "item-4",
      question: "Ho trovato un'informazione sbagliata",
      answer: `Scrivici a <a href='mailto:${siteConfig.mail}' class='underline text-primary'>${siteConfig.mail}</a> e la correggiamo. I dati arrivano da fonti pubbliche e possono cambiare, soprattutto per i locali stagionali.`,
    },
  ],
};
