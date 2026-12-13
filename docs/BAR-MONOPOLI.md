# Bar di Monopoli: come avviarlo

## 1. Servizi da configurare (`.env`, vedi `.env.example`)

1. **Sanity**: crea un progetto su sanity.io, metti `NEXT_PUBLIC_SANITY_PROJECT_ID`,
   `NEXT_PUBLIC_SANITY_DATASET` e un `SANITY_API_TOKEN` con permessi di scrittura.
2. **Stripe** (in modalità test finché non lanci):
   - Crea due prodotti con **prezzo ricorrente**: "In evidenza" 19 €/mese e "Sponsor" 29 €/settimana.
     Metti gli ID dei prezzi (`price_...`) in `NEXT_PUBLIC_STRIPE_PRO_PRICE_ID` e `NEXT_PUBLIC_STRIPE_SPONSOR_PRICE_ID`.
   - `STRIPE_API_KEY` = la chiave segreta `sk_test_...` (solo nel `.env` o nelle variabili di Vercel, mai nel codice o in chat).
     La chiave pubblica `pk_...` non serve: il sito usa le pagine di pagamento di Stripe.
   - Webhook verso `https://<tuo-dominio>/api/webhook` con gli eventi `checkout.session.completed`,
     `invoice.paid`, `invoice.payment_failed`, `customer.subscription.updated`, `customer.subscription.deleted`;
     il segreto `whsec_...` va in `STRIPE_WEBHOOK_SECRET`. In locale: `stripe listen --forward-to localhost:3000/api/webhook`.
   - Attiva il **Customer portal** (Impostazioni → Billing → Customer portal): storico fatture,
     aggiornamento carta, disdetta a fine periodo e, se vuoi, cambio piano tra In evidenza e Sponsor.
   - **Pagamenti non riusciti**: in Billing → Revenue recovery attiva Smart Retries, le email
     automatiche per carte rifiutate e, a fine tentativi, "annulla l'abbonamento". Il sito tiene
     la scheda in evidenza finché l'abbonamento è `past_due` e la riporta al piano gratuito quando
     diventa `canceled` o `unpaid`.
   - **Stripe Tax**: aggiungi la registrazione IVA italiana nel Dashboard, poi `STRIPE_AUTOMATIC_TAX=true`.
     I prezzi sono IVA esclusa (`tax_behavior: exclusive`, categoria `txcd_20030000` servizi generici):
     Stripe aggiunge il 22% ai clienti italiani e applica il reverse charge ai clienti UE con partita IVA valida.
   - **Connect non serve**: i soldi li incassa solo il sito, nessun pagamento va ai bar.
     Servirebbe solo se un giorno i bar vendessero tramite il sito (prenotazioni, buoni) e tu prendessi una commissione.
   - Se cambi i prezzi su Stripe, aggiorna anche `src/config/price.ts`.
3. **Resend**: `RESEND_API_KEY`, `RESEND_EMAIL_FROM` e `RESEND_EMAIL_ADMIN`
   (qui arrivano le richieste "Rivendica la scheda").
4. **Auth**: `AUTH_SECRET` (+ Google se vuoi il login con Google).
5. In `src/config/site.ts` cambia l'email `info@example.com` e aggiungi logo e `og.png` in `public/`.

## 2. Caricare i bar

```bash
pnpm install
pnpm bar:import --dry-run   # controlla
pnpm bar:import             # crea gruppi, categorie, tag e 106 schede
```

Lo script si può rilanciare: aggiorna le schede senza toccare foto, piani a pagamento
e schede già rivendicate.

## 3. Come funziona la parte che fa guadagnare

| Cosa | Dove | Come si attiva |
|---|---|---|
| **Rivendica la scheda** (gratis) | bottone in ogni scheda → `/claim/<slug>` | Arriva una `Richiesta di rivendicazione` nello Studio + email. Chiami il numero pubblico del locale, poi imposti `Scheda rivendicata` sull'item e `Submitter` = l'utente del titolare. |
| **In evidenza** (Pro) | `/pricing`, dashboard del titolare | Pagamento Stripe → l'item diventa Pro, con badge e posizione in cima. |
| **Sponsor** | `/pricing` | Pagamento Stripe → card sponsor su quasi tutte le pagine (una alla volta). |
| Affiliazioni | campo `Affiliate Link` dell'item | Il bottone "Sito web" usa il link affiliato al posto del sito. |

Ordine consigliato: pubblica, porta traffico (SEO "bar Monopoli", "aperitivo Monopoli",
Instagram), poi contatta i bar con la loro scheda già online e proponi la rivendica gratis
e, dopo, il piano In evidenza.

## 4. Dati

Vedi `data/README.md` per fonti, licenze e cosa va ancora verificato.
