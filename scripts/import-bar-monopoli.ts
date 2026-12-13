import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createClient } from "@sanity/client";
import dotenv from "dotenv";
dotenv.config();

/**
 * Importa i bar di Monopoli da data/bar-monopoli.json in Sanity.
 *
 *   pnpm bar:import            crea/aggiorna gruppi, categorie, tag e bar
 *   pnpm bar:import --dry-run  mostra cosa farebbe senza scrivere
 *
 * - Usa _id deterministici (bar-<slug>), quindi si può rilanciare senza duplicati.
 * - Pubblica solo i locali con stato "attivo" e "da_verificare"
 *   (questi ultimi con un avviso sulla scheda). "chiuso" e
 *   "temporaneamente_chiuso" vengono importati ma nascosti (forceHidden).
 * - Non tocca i campi gestiti dal titolare o dai pagamenti
 *   (featured, pricePlan, paid, sponsor, claimed, immagini).
 */

type Bar = {
  nome: string;
  slug: string;
  categoria: string;
  tags: string[];
  indirizzo: string;
  zona: string;
  lat: string;
  lng: string;
  telefono: string;
  sito: string;
  facebook: string;
  instagram: string;
  orari_osm: string;
  stato: "attivo" | "da_verificare" | "temporaneamente_chiuso" | "chiuso";
  descrizione: string;
  note: string;
  google_maps: string;
  fonti: string[];
};

const DRY_RUN = process.argv.includes("--dry-run");

const client = createClient({
  // biome-ignore lint/style/noNonNullAssertion: required env
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  // biome-ignore lint/style/noNonNullAssertion: required env
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET!,
  apiVersion: "2024-08-01",
  useCdn: false,
  token: process.env.SANITY_API_TOKEN,
});

const slugify = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/[^ -~]/g, "") // drop accents left by NFKD
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// Gruppi e categorie mostrati nella home e nei filtri
const GROUPS: { name: string; priority: number; categories: string[] }[] = [
  {
    name: "Giorno",
    priority: 30,
    categories: ["Caffetteria", "Bar", "Pasticceria", "Gelateria"],
  },
  {
    name: "Sera",
    priority: 20,
    categories: [
      "Cocktail bar",
      "Wine bar",
      "Pub e birreria",
      "Discoteca e club",
    ],
  },
  {
    name: "Mare",
    priority: 10,
    categories: ["Lido e beach bar"],
  },
];

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  Caffetteria: "Caffè, cornetti e colazione a Monopoli",
  Bar: "Bar classici per un caffè o una pausa",
  Pasticceria: "Bar pasticceria e dolci tipici",
  Gelateria: "Gelaterie e gelato artigianale",
  "Cocktail bar": "Cocktail bar e mixology per l'aperitivo e il dopocena",
  "Wine bar": "Enoteche e wine bar con vini pugliesi",
  "Pub e birreria": "Pub, birrerie e birre artigianali",
  "Discoteca e club": "Discoteche e locali notturni",
  "Lido e beach bar":
    "Lidi e bar sulla spiaggia, da Cala Porta Vecchia a Capitolo",
};

function introduction(bar: Bar): string {
  const lines: string[] = [];
  lines.push(
    bar.descrizione ||
      `${bar.nome} è ${bar.categoria === "Lido e beach bar" ? "un lido" : `un locale della categoria ${bar.categoria.toLowerCase()}`} a Monopoli${bar.zona ? `, zona ${bar.zona.toLowerCase()}` : ""}.`,
  );
  if (bar.indirizzo)
    lines.push(`\n**Indirizzo:** ${bar.indirizzo}, 70043 Monopoli (BA)`);
  if (bar.tags.length)
    lines.push(`\n**Ideale per:** ${bar.tags.join(", ").toLowerCase()}`);
  lines.push(
    "\n_Sei il titolare? Rivendica la scheda per aggiungere foto, menu e orari aggiornati._",
  );
  return lines.join("\n");
}

async function upsert(
  doc: Record<string, unknown> & { _id: string; _type: string },
  set: Record<string, unknown>,
) {
  if (DRY_RUN) return;
  await client.createIfNotExists(doc);
  const toSet = Object.fromEntries(
    Object.entries(set).filter(([, v]) => v !== null),
  );
  const toUnset = Object.keys(set).filter((k) => set[k] === null);
  await client.patch(doc._id).set(toSet).unset(toUnset).commit();
}

async function main() {
  const bars: Bar[] = JSON.parse(
    readFileSync(join(process.cwd(), "data", "bar-monopoli.json"), "utf8"),
  );
  console.log(`${bars.length} bar nel file${DRY_RUN ? " (dry run)" : ""}`);

  // groups + categories
  for (const group of GROUPS) {
    const groupId = `group-${slugify(group.name)}`;
    await upsert(
      {
        _id: groupId,
        _type: "group",
        name: group.name,
        slug: { _type: "slug", current: slugify(group.name) },
      },
      { priority: group.priority },
    );
    for (let index = 0; index < group.categories.length; index++) {
      const name = group.categories[index];
      await upsert(
        {
          _id: `category-${slugify(name)}`,
          _type: "category",
          name,
          slug: { _type: "slug", current: slugify(name) },
        },
        {
          description: CATEGORY_DESCRIPTIONS[name] ?? "",
          group: { _type: "reference", _ref: groupId },
          priority: group.categories.length - index,
        },
      );
    }
  }

  // tags (feature tags + zones)
  const tagNames = new Set<string>();
  for (const bar of bars) {
    for (const t of bar.tags) tagNames.add(t);
    if (bar.zona) tagNames.add(bar.zona);
  }
  for (const name of Array.from(tagNames)) {
    await upsert(
      {
        _id: `tag-${slugify(name)}`,
        _type: "tag",
        name,
        slug: { _type: "slug", current: slugify(name) },
      },
      {},
    );
  }
  console.log(`${tagNames.size} tag`);

  // items
  let published = 0;
  for (const bar of bars) {
    const hidden =
      bar.stato === "chiuso" || bar.stato === "temporaneamente_chiuso";
    const link = bar.sito || bar.instagram || bar.facebook || bar.google_maps;
    const tags = [...bar.tags, ...(bar.zona ? [bar.zona] : [])];
    const id = `bar-${bar.slug}`;
    await upsert(
      {
        _id: id,
        _type: "item",
        name: bar.nome,
        slug: { _type: "slug", current: bar.slug },
        pricePlan: "free",
        freePlanStatus: "approved",
        featured: false,
        claimed: false,
        publishDate: new Date().toISOString(),
      },
      {
        name: bar.nome,
        link,
        description:
          bar.descrizione ||
          `${bar.categoria} a Monopoli${bar.indirizzo ? ` in ${bar.indirizzo}` : ""}.`,
        introduction: introduction(bar),
        address: bar.indirizzo || null,
        zone: bar.zona || null,
        phone: bar.telefono || null,
        location:
          bar.lat && bar.lng
            ? { _type: "geopoint", lat: Number(bar.lat), lng: Number(bar.lng) }
            : null,
        openingHours: bar.orari_osm || null,
        instagram: bar.instagram || null,
        facebook: bar.facebook || null,
        googleMapsUrl: bar.google_maps,
        venueStatus: bar.stato,
        sources: bar.fonti,
        note: bar.note || "",
        forceHidden: hidden,
        categories: [
          {
            _type: "reference",
            _ref: `category-${slugify(bar.categoria)}`,
            _key: "c0",
          },
        ],
        tags: tags.map((t, i) => ({
          _type: "reference",
          _ref: `tag-${slugify(t)}`,
          _key: `t${i}`,
        })),
      },
    );
    if (!hidden) published++;
    console.log(`${hidden ? "  (nascosto)" : "✓"} ${bar.nome}`);
  }
  console.log(
    `Fatto: ${published} bar visibili, ${bars.length - published} nascosti.`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
