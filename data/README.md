# Bar di Monopoli: dati

`bar-monopoli.csv` e `bar-monopoli.json` contengono **106 locali** di Monopoli (BA),
raccolti il 13 dicembre 2026. Rigenerali con `pnpm bar:data`, importali in Sanity con
`pnpm bar:import` (prova prima con `pnpm bar:import --dry-run`).

| Stato | Locali | Cosa succede all'import |
|---|---|---|
| `attivo` | 74 | pubblicato |
| `da_verificare` | 26 | pubblicato con l'avviso "Informazioni da verificare" |
| `temporaneamente_chiuso` | 2 | importato ma nascosto |
| `chiuso` | 4 | importato ma nascosto |

## Fonti

- **OpenStreetMap** (licenza ODbL): 54 locali con coordinate esatte, orari, telefono, sito.
  Export grezzo in `raw/osm-monopoli-2026-12-13.json`. Serve l'attribuzione
  "© OpenStreetMap contributors" sul sito.
- **Guide pubbliche sul web**: Wanderlog, Summer in Italy, Italia.it, Spiagge.it,
  Voloscontato. Ogni riga ha la sua fonte nella colonna `fonti`.
- **Coordinate** dei locali non presenti su OSM: geocodifica Nominatim sull'indirizzo
  (colonna `precisione_coordinate`: `numero civico` o `solo via`).

## Cosa NON c'è (di proposito)

- **Voti e recensioni di Google/TripAdvisor**: i termini di Google Maps vietano di copiarli e
  salvarli. Ogni scheda ha invece il link `google_maps` che apre il locale su Google Maps.
- **Foto**: non ci sono foto con licenza libera. Le aggiungono i titolari quando rivendicano
  la scheda (o le scatti tu). Senza foto la card mostra un segnaposto con nome e zona.
- Nessun dato inventato: i campi sconosciuti sono vuoti.

## Da verificare

- I 26 locali `da_verificare` vengono da un articolo del 2017 o da elenchi di lidi:
  vanno confermati (telefonata o Google Maps) prima di toglierli da quello stato.
- I lidi sono stagionali: controlla l'apertura ogni primavera.
- "Kambusa Greenstage40" e "Kambusa Rock Bar" potrebbero essere lo stesso locale.
