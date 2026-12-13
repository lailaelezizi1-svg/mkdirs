"""
Build data/bar-monopoli.json and data/bar-monopoli.csv.

Sources: OpenStreetMap export (raw/), plus venues found on public web guides
(Wanderlog, Summer in Italy, Italia.it, Spiagge.it, Voloscontato) typed in below
with their source URL. Run: python3 data/build_bar_monopoli.py
"""
import json, csv, re, unicodedata, urllib.parse, os
HERE = os.path.dirname(os.path.abspath(__file__))
osm = json.load(open(os.path.join(HERE, 'raw', 'osm-monopoli-2026-12-13.json')))
OSM_SRC = "OpenStreetMap (ODbL)"
WL = ("Wanderlog", "https://wanderlog.com/list/geoCategory/241157")
VS = ("Voloscontato (articolo 2017)", "https://www.voloscontato.it/italia/monopoli-locali-notturni.php")
SP = ("Spiagge.it", "https://www.spiagge.it/magazine/migliori-spiagge-monopoli/")
SII = ("Summer in Italy", "https://www.summerinitaly.com/guide/monopoli/bars")
IT = ("Italia.it", "https://www.italia.it/it/puglia/monopoli/dove-mangiare/lb-cocktail-e-lounge")

CAT_OSM = {"bar":"Bar","cafe":"Caffetteria","ice_cream":"Gelateria","nightclub":"Discoteca e club","shop:pastry":"Pasticceria","pub":"Pub e birreria"}
def slug(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii','ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+','-',s).strip('-')

def zona(lat, lng):
    if lat is None: return ""
    lat, lng = float(lat), float(lng)
    if 40.9485 <= lat <= 40.9545 and lng >= 17.3005: return "Centro storico"
    if 40.940 <= lat <= 40.962 and 17.283 <= lng <= 17.3105: return "Centro"
    if lng > 17.31 and lat < 40.945: return "Costa sud"
    return "Contrade e dintorni"

rows = {}
def add(**r):
    base = dict(nome="", categoria="", tags=[], indirizzo="", cap="70043", zona="", lat="", lng="",
                telefono="", sito="", facebook="", instagram="", orari_osm="", all_aperto="",
                stato="attivo", fonti=[], note="", descrizione="")
    base.update(r)
    rows[slug(base["nome"])] = base
    return base

# 1) OSM base
skip_names = {"", "Snack bar"}
for (oid, lat, lng, am, name, addr, phone, web, hours, fb, ig, outdoor, cuisine, cap, city) in osm:
    if name in skip_names: continue
    s = slug(name)
    if s in rows:  # duplicate node (Kubik)
        if hours and not rows[s]["orari_osm"]: rows[s]["orari_osm"] = hours
        continue
    if fb and not fb.startswith("http"): fb = "https://www.facebook.com/" + fb
    if ig and not ig.startswith("http"): ig = "https://www.instagram.com/" + ig + "/"
    tags = []
    if outdoor == "yes": tags.append("Tavoli all'aperto")
    if "breakfast" in cuisine: tags.append("Colazione")
    add(nome=name, categoria=CAT_OSM.get(am,"Bar"), tags=tags, indirizzo=addr,
        cap=(cap if cap in ("70043","") else "70043") or "70043",
        lat=lat, lng=lng, telefono=phone, sito=web, facebook=fb, instagram=ig,
        orari_osm=hours, all_aperto="sì" if outdoor=="yes" else "",
        fonti=[f"{OSM_SRC} https://www.openstreetmap.org/{ {'n':'node','w':'way','r':'relation'}[oid[0]] }/{oid[1:]}"])

def upd(name, src=None, **kw):
    r = rows[slug(name)]
    for k, v in kw.items():
        if k == "tags": r["tags"] = sorted(set(r["tags"]) | set(v))
        elif k == "nome": r["nome"] = v
        elif v and not r.get(k): r[k] = v
        elif k in ("categoria","note","descrizione","stato") and v: r[k] = v
    if src: r["fonti"].append(f"{src[0]} {src[1]}")

# 2) Corrections/enrichment from other sources (same venue)
upd("Tato's", WL, nome="Tato's Cocktail Bar Bistrot", indirizzo="Via Giuseppe Garibaldi 29", categoria="Cocktail bar",
    tags=["Aperitivo","Vini naturali"], descrizione="Cocktail bar e bistrot nel centro storico, con un'ampia selezione di vini naturali.")
upd("tuttoapposto", WL, nome="Tuttoapposto Winebar", categoria="Wine bar", tags=["Vista porto","Aperitivo"],
    descrizione="Wine bar sul porto vecchio con taglieri di salumi e formaggi.")
upd("Premiato Caffe Venezia", WL, sito="http://www.premiatocaffevenezia.it/", tags=["Aperitivo"],
    descrizione="Storico caffè sulla piazzetta di Largo Garibaldi, frequentato anche per l'aperitivo.")
upd("Blanco Cafè", WL, indirizzo="Via Dante Alighieri 1", sito="https://blancocafe.shop/")
upd("Dolce Amaro", WL, tags=["Colazione"], descrizione="Bar pasticceria in Via Magenta, anche cucina.")
upd("Q Caffè", WL, tags=["Colazione","Aperitivo"])
upd("Roma 2000", WL, nome="Caffè Roma 2000", telefono="+39 080 887 6792", tags=["Colazione"],
    descrizione="Caffetteria di quartiere con gelateria e pasticceria.")
upd("La Tana del Luppolo 16", WL, categoria="Pub e birreria", tags=["Birre artigianali"])
upd("Lido Porto Ghiacciolo", SP, categoria="Lido e beach bar", tags=["Sul mare"])
upd("Bylla Bong", VS, telefono="+39 328 7148791", indirizzo="Contrada Capitolo (Baia del Sole)", tags=["Musica","Sul mare"],
    descrizione="Discoteca all'interno del villaggio Baia del Sole, con sala house e area piscina.")
upd("Kambusa Greenstage40", note="Possibile collegamento con Kambusa Rock Bar: verificare.")
upd("Illuppolati", tags=["Birre artigianali"], categoria="Pub e birreria")
upd("Graden Pub", categoria="Pub e birreria")
upd("Zero Cocktail Bar", categoria="Cocktail bar", tags=["Aperitivo"])
upd("Cala Carasa", categoria="Lido e beach bar", tags=["Sul mare"])
upd("Caffè Roma", tags=["Aperto tardi"])
upd("Crema Caffè Centro", tags=["Aperto tardi","Colazione"])
upd("Palosanto", categoria="Cocktail bar")
upd("Jungle", categoria="Cocktail bar")
upd("Baldovino", categoria="Cocktail bar")
upd("Nero Matto", categoria="Cocktail bar")
upd("Titi-il Bar", tags=["Vista porto"])
for n in ("Klefil Cafè s.n.c.","Veneto Caffè dal 1963","Caffè dello Sport Bar","Elite - Caffè, Bar, Pasticceria","Bar Della Stazione","Caffè del Drago"):
    upd(n, tags=["Colazione"])

# 3) New venues from other web sources (no coordinates: geocode later)
def new(src, **kw):
    r = add(**kw); r["fonti"] = [f"{src[0]} {src[1]}"]; return r
new(WL, nome="Vini e Panini", categoria="Wine bar", indirizzo="Largo Giuseppe Garibaldi 34", tags=["Aperitivo","Tavoli all'aperto"],
    descrizione="Sulla piazza principale del centro storico, con pergolato, panini e spritz.")
new(WL, nome="The Black Pearl (Lido La Perla Nera)", categoria="Lido e beach bar", indirizzo="Via Procaccia", sito="https://www.laperlaneralido.com/", tags=["Sul mare","Aperitivo"],
    descrizione="Ristorante e bar fronte mare con terrazza e piscina.")
new(WL, nome="Cime di Tapas", categoria="Wine bar", indirizzo="Corso Umberto I 8-10", sito="https://www.leggimenu.it/menu/cimeditapasmonopoli", tags=["Aperitivo"],
    descrizione="Tapas bar con menu stagionale.")
new(WL, nome="Lido Cala Paradiso", categoria="Lido e beach bar", indirizzo="Via Procaccia 60/D", sito="http://lidocalaparadiso.it/", tags=["Sul mare"])
new(WL, nome="Alchemico Bar e Cose", categoria="Cocktail bar", indirizzo="Corso Pintor Mameli 1", facebook="https://m.facebook.com/alchemico.barecose/", tags=["Aperitivo","Mixology"],
    descrizione="Cocktail bar in stile speakeasy con drink creativi.")
new(WL, nome="Kambusa Rock Bar", categoria="Pub e birreria", indirizzo="Via Luigi Cadorna 1", facebook="https://www.facebook.com/Kambusa-ROCK-BAR-304811949576873/", tags=["Musica live"],
    descrizione="Bar a tema rock con musica dal vivo.")
new(WL, nome="Garibaldi Pub & Steakhouse", categoria="Pub e birreria", indirizzo="Via Giuseppe Garibaldi 70", sito="https://www.garibaldisteakhouse.it/", tags=["Cucina"])
new(WL, nome="Sottocoperta", categoria="Pub e birreria", indirizzo="Via Orazio Comes 6", telefono="+39 339 8769547", tags=["Vista porto","Tavoli all'aperto"],
    descrizione="Pub con terrazza coperta affacciata sul porto.")
new(WL, nome="N24 Bar à Vin", categoria="Wine bar", indirizzo="Vico Castello 12", sito="https://santamaria24.it/it/bar-a-vin/", tags=["Aperitivo"],
    descrizione="Wine bar con piccoli piatti in una corte vicino al castello.")
new(WL, nome="Room 21", categoria="Cocktail bar", indirizzo="Via Sant'Angelo 21", sito="http://www.roomventuno.com/", tags=["Musica","Cucina"])
new(WL, nome="Roses Cafe", categoria="Pub e birreria", indirizzo="Via Leonardo Cirullo 10")
new(WL, nome="Glevum Birreria", categoria="Pub e birreria", indirizzo="Via Lepanto 107", tags=["Birre artigianali"])
new(WL, nome="Caffè Letterario Monopoli", categoria="Caffetteria", indirizzo="Via Orazio Comes 35")
new(WL, nome="Rosso Granato", categoria="Wine bar", indirizzo="Via San Vincenzo 29/31", tags=["Cucina"])
new(WL, nome="The King Street Food", categoria="Pub e birreria", indirizzo="Via Orazio Comes 31", sito="https://www.thekingstreetfood.it/", tags=["Birre artigianali","Cucina"])
new(WL, nome="Tiffany Bar", categoria="Caffetteria", indirizzo="Via San Donato 103", telefono="+39 080 321 6901", tags=["Colazione"])
new(WL, nome="Porto Marzano Beach Bar", categoria="Lido e beach bar", indirizzo="Contrada Santo Stefano", telefono="+39 329 039 4512", facebook="https://www.facebook.com/porto.marzano/", tags=["Sul mare"])
new(WL, nome="Alchemicamente Chinè", categoria="Pub e birreria", indirizzo="Via Marina del Mondo 25", stato="temporaneamente_chiuso")
new(WL, nome="Apluvia Bistrò & Lounge", categoria="Cocktail bar", indirizzo="Via Orazio Comes 25", sito="https://apluviarestaurant.it/", stato="temporaneamente_chiuso")
new(WL, nome="L'ultima goccia", categoria="Wine bar", indirizzo="Via Luigi Indelli 2", stato="chiuso")
new(WL, nome="Avamposto11", categoria="Cocktail bar", indirizzo="Via Giuseppe Garibaldi 11", stato="chiuso")
new(WL, nome="Fix it Beach", categoria="Lido e beach bar", indirizzo="Cala Porto Rosso", stato="chiuso")
new(("Wanderlog","https://wanderlog.com/place/details/3090742/southside-cocktail-bar"), nome="Southside Cocktail Bar", categoria="Cocktail bar", indirizzo="Via Barbacana 78", stato="chiuso")
new(("Summer in Italy","https://www.summerinitaly.com/guide/vinarius-wine-bar"), nome="Vinarius Wine Bar", categoria="Wine bar", indirizzo="Via Cala Fontanella 14", telefono="+39 080 413 6388", tags=["Musica live","Aperitivo"],
    descrizione="Wine bar e ristorante in un ex deposito dei pescatori, con musica dal vivo.")
new(("Summer in Italy","https://www.summerinitaly.com/guide/caffe-del-mare"), nome="Caffè del Mare", categoria="Caffetteria", indirizzo="Via Tommaso Moro 3", telefono="+39 338 777 2755", tags=["Vista mare","Aperitivo","Colazione"],
    descrizione="Bar con vista sulle cale di Porto Bianco e Porto Rosso.")
new(IT, nome="LB Cocktail e Lounge", categoria="Cocktail bar", indirizzo="Via Procaccia 3", telefono="+39 080 512 7433", sito="https://ristorantelidobianco.com/lblounge/", tags=["Aperitivo"])
# 2017 article: still to verify
for n, cat, ind, tel, tg in [
    ("Belli Freschi", "Lido e beach bar", "Contrada Capitolo", "+39 338 7882709", ["Sul mare","Aperitivo","Musica"]),
    ("Lido PelleRossa", "Lido e beach bar", "Contrada Capitolo", "+39 329 7632548", ["Sul mare","Musica"]),
    ("Patio Cafè", "Cocktail bar", "Via Barbacana", "", ["Aperitivo"]),
    ("Elia Lounge Bar", "Cocktail bar", "Contrada Capitolo 5", "", ["Aperitivo"]),
    ("Street Cafè Food & Drink", "Bar", "Via Argento 27", "", ["Aperitivo"]),
    ("Il Trappeto", "Discoteca e club", "Contrada Cristo delle Zolle 207", "+39 080 690 9111", ["Musica"]),
    ("Victorian Pub", "Pub e birreria", "Contrada Vagone 345", "+39 080 690 1838", ["Musica live"]),
    ("El Barrio Latino", "Pub e birreria", "Viale Aldo Moro 67", "+39 080 937 2233", []),
    ("Boca Chica Caribbean House", "Pub e birreria", "Via Cone Sforza 1", "+39 080 410 7516", []),
]:
    new(VS, nome=n, categoria=cat, indirizzo=ind, telefono=tel, tags=tg, stato="da_verificare",
        note="Fonte del 2017: verificare che sia ancora aperto.")
for n in ["Lido Bambù","Lido Millennium","Lido Santo Stefano","Sabbiadoro Beach","Le Palme Beach Club","Lido Marina Grande",
          "Lido Torre Egnazia","Lido Pantano","Cala Diavolo","Lido Macramè","Lido Porto Pino","Cala Corvino","Malachite",
          "Alborada Beach","Kulto Beach Club","Torre Cafè","Nura Serendipity Garden"]:
    new(SP, nome=n, categoria="Lido e beach bar", tags=["Sul mare"], stato="da_verificare",
        note="Stabilimento balneare: verificare il servizio bar e l'apertura stagionale.")

geo = json.load(open(os.path.join(HERE, 'raw', 'geocoding-nominatim.json')))
out = []
for r in rows.values():
    if r["lat"]:
        r["precisione_coordinate"] = "esatta (OSM)"
    elif slug(r["nome"]) in geo:
        g = geo[slug(r["nome"])]
        r["lat"], r["lng"] = g[0], g[1]
        r["precisione_coordinate"] = "numero civico" if g[2] == "civico" else "solo via"
        r["fonti"].append("Geocodifica Nominatim (OpenStreetMap)")
    else:
        r["precisione_coordinate"] = ""
    r["slug"] = slug(r["nome"])
    r["zona"] = zona(r["lat"] or None, r["lng"] or None) if r["lat"] else ("Costa sud" if r["categoria"]=="Lido e beach bar" or "Capitolo" in r["indirizzo"] else ("Contrade e dintorni" if r["indirizzo"].startswith("Contrada") else ""))
    q = f'{r["nome"]} {r["indirizzo"]} Monopoli'.strip()
    r["google_maps"] = "https://www.google.com/maps/search/?api=1&query=" + urllib.parse.quote_plus(q)
    out.append(r)
out.sort(key=lambda r: (r["stato"]!="attivo", r["categoria"], r["nome"].lower()))
dest = HERE
json.dump(out, open(f"{dest}/bar-monopoli.json","w"), ensure_ascii=False, indent=2)
cols = ["nome","slug","categoria","tags","indirizzo","cap","zona","lat","lng","precisione_coordinate","telefono","sito","facebook","instagram","orari_osm","all_aperto","stato","descrizione","note","google_maps","fonti"]
with open(f"{dest}/bar-monopoli.csv","w",newline="") as f:
    w = csv.writer(f); w.writerow(cols)
    for r in out: w.writerow([("; ".join(r[c]) if isinstance(r[c],list) else r[c]) for c in cols])
from collections import Counter
print(len(out), Counter(r["stato"] for r in out), Counter(r["categoria"] for r in out))
