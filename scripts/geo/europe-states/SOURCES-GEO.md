# Europe: How the Map Changed map data — source survey and per-keyframe provenance

Every edge in `src/content/topics/europe-states/data/control.json` and `public/geo/europe-states-hre-outline.json` comes from a dataset below; nothing is drawn by hand. Reference ids `[G#]` are the same as in the topic's `data/SOURCES.md`. Full survey of all candidate sources (P#, C#, rejected datasets): `docs/85-europe-map-sources.md`. Spec: `docs/85-europe-content-spec.md` §0 decisions 5–9, §4.

## 0. Rebuild

```bash
# raw/ (gitignored): cliopatria/cliopatria.geojson (unzipped release), cshapes-2.0.geojson (same file as scripts/geo/ww2/raw),
# cshapes-europe.geojson, ne_10m_admin_0_countries.geojson, ne_10m_admin_0_disputed_areas.geojson, and the check plates
# (cambridge-europe-1648.jpg, shepherd-central-europe-1648.jpg, roman-empire-125.png, poole-*.jpg, knopf-1000.jpg,
# shepherd-*.jpg, innes-1789.jpg, cambridge-1811.jpg, bacon-1923.jpg; URLs in sources.json `datasets`)
pnpm tsx scripts/geo/europe-states/inventory.ts           # Cliopatria records per frame -> raw/cliopatria-subset.geojson, INVENTORY table
pnpm tsx scripts/geo/europe-states/build-keyframes.ts     # sources.json (keyframes, OHM sets, check datasets), data/entities.json, overlap check
pnpm tsx scripts/geo/lib/ohm-export.ts --topic europe-states   # OHM sets k7, k10–k17, hre1763, hre1789
pnpm tsx scripts/geo/europe-states/build-keyframes.ts     # again, now with the OHM check views
pnpm tsx scripts/geo/lib/compose.ts --topic europe-states
pnpm tsx scripts/geo/lib/simplify.ts --topic europe-states    # all 19 frames: automatic search within pipeline.budgetMB
pnpm tsx scripts/geo/europe-states/finalize-control.ts    # certainty: approximate on K0–K10; ring check
pnpm tsx scripts/geo/lib/colour-holders.ts --topic europe-states --write
pnpm tsx scripts/geo/europe-states/build-hre-outline.ts   # public/geo/europe-states-hre-outline.json (1648–1806)
pnpm tsx scripts/geo/lib/check.ts --topic europe-states   # docs/screenshots/europe-states/geo-K#.png
```

The plan is `keyframes.json` (frames, holders, labels, paint order, overlap decisions, check plates); `sources.json` keyframes and `data/entities.json` are generated from it. Holder options in `keyframes.json`: `year` (records of another year), `partsAt` / `dropPartsAt` (keep / drop the single polygons of the records that contain these points), `minus` (box) and `minusNames` (records subtracted); frame options: `stepsBefore` (painted under everything), `cshapesEurope`, `cshapes`, `steps`, `ohm` (relation set = frame id).

**Size.** All 19 frames: **3,039 KB (2,897,031 bytes; 1,055,391 bytes gzip)**, 30,804 arcs, fine interval 1.5 km inside the focus box [-25, 27, 60, 72], 15 km outside, quantisation 400,000; `rings: 4631, zero-area 0, self-crossing 0`. The automatic search could not reach 2.5 MB: the size barely depends on the fine interval (1.5 km: 3,166 KB, 3.75 km: 3,099 KB, 2 km with coarse 30 km: 3,081 KB) because most of it is the coast cut (every frame follows the 1:50m coast, and every frame has its own holders along it) and the arc references of 19 frames with different coastal holders. The budget is therefore 3.0 MB (the agreed ceiling), with detached parts under 30 km² (focus) / 1,000 km² (elsewhere) dropped and the basemap coast thinned at 8 km outside the focus box; 3,039 KB fits at the finest interval. Deviation of the original focus-box vertices from the written boundary: p50 0.02 km, p95 8.5 km, p99 36.5 km, max 92.2 km (63,436 vertices; the large values are Cliopatria's own coasts, replaced by the basemap coast).

## 1. Survey (sources used)

| ref | source | licence (quoted from its page) | used for | limits for this topic |
|---|---|---|---|---|
| [G1] | **Cliopatria v0.2.2**, Seshat Global History Databank (release 2026-11-25, Zenodo 13363121, doi:10.1038/s41597-025-04516-9). `cliopatria.geojson.zip` 47,151,553 bytes, SHA-256 `20d8e38baf8ea958d149883bc9b8e10f72c703bfdc79cb655b4fe16534c2f003`, downloaded 2026-12-07 from tag v0.2.2 | LICENSE.md (read 2026-12-07): “This data is licensed under a Creative Commons Attribution 4.0 International License … as long as you give appropriate credit … and indicate if changes were made.” | K0, K7 control areas | polygons are built from today's administrative units (border precision ≈ one district, 10–40 km); README: “only one version of the territory held by past polities”; gaps (§2) |
| [G2] | **CShapes 2.0** (GW version), ETH Zürich ICR, `CShapes-2.0.geojson` (26,344,671 bytes; same file as ww1 / ww2) | page (read 2026-12-07): “CShapes by Schvitz, Rüegger, Girardin, Cederman, Weidmann, Gleditsch is licensed under a Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License.” | K18 state borders | ends 2019-12-31; no microstates, Faroes, Svalbard; Crimea in Russia from 2014-03-17 |
| [G3] | **Natural Earth 1:10m Admin 0 – Countries v5.1.2**, GeoJSON from github.com/nvkelso/natural-earth-vector tag v5.1.2 (13,287,234 bytes, SHA-256 `239eec57ac17f100a11e2536cffc56752c318b50ae765b0918ff7aab4ce8f255`) | terms of use (read 2026-12-07): “All versions of Natural Earth raster + vector map data found on this website are in the public domain.” | K18 microstates, Faroes, Svalbard; check view | de facto boundaries by default |
| [G4] | **Natural Earth 1:10m Admin 0 – Breakaway, Disputed Areas v5.1.2** (701,323 bytes, SHA-256 `9cafef8b7dfb6b164dc58f218f981f4ace9f716f6c03795d4c62d1ac9f3d50f5`) | as G3 | K18 lines of Northern Cyprus, Transnistria, Abkhazia, South Ossetia; check view | its Donetsk / Luhansk “People's Republic” polygons are the 2014–2022 lines and its Artsakh polygon predates 2023: not used |
| [G5] | **OpenHistoricalMap**, set k7: 20 country relations valid on 1648-10-24 (Overpass export 2026-12-07; r2750054 Kingdom of Hungary has no closed area and is skipped) | copyright page: data “dedicated to the public domain under a Creative Commons CC0 dedication”; `license=*` tags in the export: only r2860342 Spain `CC0-1.0` | `hre-outline` from r2831515 “Holy Roman Empire” (1648-10-24 – 1659-11-07, no `source` tag); K7 check view | most relations have no `source` tag: outline drawn approximate (dashed) |
| [G6] | **Cambridge Modern History Atlas** (1912), map 41 “Europe in 1648”, Commons `C1910s Continent of Europe in 1648 Coloured Map Print Cambridge Modern History.jpg` (6968×4976; 3840 px rendition used) | Commons: Public domain | K7 check view (not traced) | — |
| [G7] | **Shepherd, Historical Atlas** (1911), “Central Europe about 1648”, Commons `C. 1648 Central Europe.jpg` (1682×1303) | Commons: Public domain | K7 check view (not traced) | low resolution |
| [G8] | **Andrein, Roman Empire 125.svg** (2009), Commons (2380×1884; 3840 px PNG rendition) | Commons: Public domain | K0 check view (not traced) | drawn for 125, after Hadrian gave up Mesopotamia and Armenia |
| [G5] (further sets) | **OpenHistoricalMap** sets k10–k17 (relations valid on each frame date; 1–14 relations per set) and hre1763 / hre1789 (the Empire's outline), Overpass exports 2026-12-07 | as above; `license=*` tags present only as `CC0` / `CC0-1.0` (r2696931 Tuscany, r2745246 Hanover) | K10 Finland; K11 Norway, Hanover, Tuscany, Luxembourg, Congress Poland, Finland, Montenegro, full Russian and Ottoman extents; K12 Norway, Finland, Romania, Serbia, Montenegro, full Russian and Ottoman extents; K13 the ww1 K1 relations (leases, protectorates, Pacific colonies); K14 Fiume, Italy's Istria and Zara; K15 Saar, Trieste; K16 Saar; check views K11–K17; `hre-outline` 1648–1806 | most relations have no `source` tag (r2696931 and r2745246 cite 19th-century Commons maps, r2742910 Trieste a Wikipedia map) |
| [G9] | **CShapes-Europe**, ETH Zürich ICR, `CShapes-Europe.geojson` (4,574,391 bytes, SHA-256 `9831764d2ad17e37bc009031829265621534de097f7b3e8d6928d1a828436279`, downloaded 2026-12-07; 322 records, yearly `From`–`To`, 1806/1811/1816–2019) | same page and licence as G2 (CC BY-NC-SA 4.0); citation requested: Cederman, Girardin, Müller-Crepon, Pengl (2025), *Nationalism and the Transformation of the State*, CUP | K11 (records valid in 1816), K12 (valid in 1871) | yearly, starts 1816 (so K11 already has the second Peace of Paris, 20 Nov 1815); independent states only: Norway inside Sweden, Hanover inside the UK, Congress Poland and Finland inside Russia, Romania, Serbia, Montenegro inside the Ottoman Empire, no Tuscany; Russia and the Ottoman Empire stop at Europe |
| [G10] | Poole (ed.), *Historical Atlas of Modern Europe* (Clarendon, 1902), printed by W. & A. K. Johnston: “Europe c. 476” (Commons `C. 476 Europe.jpg`, 1173 px) | Commons: Public domain | K1 check | low resolution |
| [G11] | Poole 1902, “Europe and Asia Minor c. 814” (Commons, 4086 px; 3840 rendition) | Public domain | K2 check | Commons copy “digitally enhanced” |
| [G12] | “Europe about A.D. 1000”, F. A. Brockhaus for Alfred A. Knopf (Commons `Europe About A.D. 1000.jpg`, 1557 px) | Public domain | K3 check | |
| [G13] | Poole 1902, “Europe c. 1360” (Commons, 4045 px) | Public domain | K4 check | |
| [G14] | Poole 1902, “Europe c. 1519” (Commons, 4212 px) | Public domain | K5 check (Europe) | 19 years after the frame |
| [G15] | Shepherd, *Historical Atlas* (1911), “The Age of Discovery 1340–1600” (Commons `(Shepherd, 1911 Atlas) European colonial empires in the 16th century.jpg`, 4593 px, from PCL) | Public domain | K5, K6 check (world) | claims and routes, not only control |
| [G16] | Shepherd (1923 ed.), “Europe about 1560” (Commons, 2398 px) | Public domain | K6 check (Europe) | 40 years before the frame |
| [G17] | Poole 1902, “European colonies and dependencies c. 1763” (Commons, 3993 px) | Public domain | K8 check | colonial claims coloured in full |
| [G18] | A. D. Innes, *A General Sketch of Political History*, “Europe in 1789” (Commons, 1946 px) | Public domain | K9 check | |
| [G19] | *Cambridge Modern History Atlas* (1912), “French Empire and Central Europe in 1811” (Commons, 3250 px, from PCL) | Public domain | K10 check | Central Europe only |
| [G20] | Poole 1902, “Europe c. 1863, showing changes 1814–1863” (Commons, 4086 px) | Public domain | K11 check | Central and Eastern Europe |
| [G21] | Poole 1902, “Europe c. 1897, showing changes 1863–1897” (Commons, 4172 px) | Public domain | K12, K13 check | |
| [G22] | Shepherd (1923 ed.), “Europe 1871–1914” (Commons `Europe 1871 1914.jpg`, 1789 px, from PCL) | Public domain | K12, K13 check | low resolution |
| [G23] | *Bacon's Standard Map of Europe* (1923), Library of Congress g5700.ct001973 (Commons `Europe in 1923.jpg`, 7097 px) | Public domain | K14 check | |

Not used in geometry (survey §3, §5): every CC BY-SA Commons map; HistoGIS (OSM / MOSAIC provenance unclear); historical-basemaps (GPL); Euratlas, Centennia, GeaCron, Running Reality (commercial or no licence).

## 2. Keyframes

Common to all: compose.ts with `compose.lightM` 300 m; simplify.ts as in §0 (one topology for 19 frames). No frame is georeferenced from a map image: every frame is a dataset query, so there is no control-point residual. Check images: `docs/screenshots/europe-states/geo-K0.png` … `geo-K18.png` (left: product; right: a public-domain plate, the raw records, or an independent dataset). All 19 were looked at on 2026-12-07; differences are listed per frame. Frames K0–K10 are `certainty: approximate` (finalize-control.ts); K11–K18 are dataset borders (certain). Labels that state a status were checked against a source listed in `data/sources.json` (S904–S910) or against the record or plate named in the frame's notes.

### K0 · 0117 (Roman Empire at its largest)

- **Recipe**: Cliopatria records valid in 117 (FromYear ≤ 117 ≤ ToYear), one holder each, unchanged: Parthian Empire 117–126, Roman Empire 117–126 (5.26 million km², includes Trajan's provinces of Armenia and Mesopotamia; the label follows Eutropius 8.3 and 8.6 [S904]: Trajan's provinces of Armenia, Mesopotamia and Assyria, given up by Hadrian — no year range), Kingdom of Kush −630–346, Cimmerian Bosporus 78–370 (as `bosporan-kingdom`), Lazica 114–126, Caucasian Iberia −63–259, Caucasian Albania −63–259, Huns 106–370, Goths 60–153. Paint order: Parthia, Rome, then the client kingdoms (later wins).
- **Overlaps decided**: Lazica, Iberia and Albania lie wholly inside the Roman record and are records of their own: drawn as clients, labelled “Roman client”.
- **Not drawn**: Kushan Empire and Indo-Scythians (beyond the theatre). Peoples outside Rome without a Cliopatria record (Germanic, Sarmatian, Caledonian, Irish, Arabian) stay uncoloured: blank is not “empty” (reading note).
- **Certainty**: every feature `approximate`.
- **Check**: G8 (Rome 125) agrees on the frontier (Rhine–Danube, Dacia, Britain to the Antonine/Hadrian line area, Africa, Egypt to Syene); it shows 125, so Mesopotamia is already Parthian there. Cliopatria's Black Sea and Caspian shores are older coasts; the product uses today's.

### K1 · 0476 (end of the Western Roman Empire)

- **Recipe**: Cliopatria records valid in 476, 20 holders: Sasanian Empire, Lakhmids, Armenia, Eastern Roman Empire, Western Roman Empire (no record covers 476: the 469–475 record, only its Italy–Dalmatia part), Visigoths, Suebi, Vandals, Kingdom of Soissons (its Gaulish part; the record's Dalmatian part is dropped), Burgundians, Alamanni, Franks (Salian, Ripuarian, Kingdom of the Franks), Thuringians, Ostrogoths (Pannonia), Rugians, British kingdoms (Brythons), Anglo-Saxon kingdoms, Lazica, Iberia, Albania (Caucasus).
- **Overlaps decided**: Rugiland and the Suebian kingdom are painted over the Western Roman and Visigothic records (keyframes.json).
- **Gaps**: Cliopatria has no record of Odoacer's Italy, of Ireland, Scotland, Frisia, the Slav and Baltic lands or the Pontic steppe; Norse Scandinavia (a peoples' record) is not drawn.
- **Check** (G10 Poole c. 476, 1173 px): agrees on Visigoths (Spain and southern Gaul), Suebi, Vandals (Africa, Sardinia, Corsica, Balearics), Burgundians, Alamanni, Franks, Soissons (“Roman Empire under Syagrius”), Ostrogoths in Pannonia and the Eastern Empire. Poole labels Italy “Odoacer”; the product's label says Italy was ruled by Odoacer after 476.

### K2 · 0814 (death of Charlemagne)

- **Recipe**: Cliopatria 814 records, 25 holders: Abbasid Caliphate, Khazars, Eastern Roman Empire, Frankish (Carolingian) Empire, Gascony, Breton kingdoms, Papal States, Venice, Benevento, Emirate of Córdoba, Asturias, Anglo-Saxon kingdoms (Mercia, Northumbria, Wessex), British kingdoms, Dál Riata, Scandinavian kingdoms, Obotrites, Moravia and Nitra, Serbia, First Bulgarian Empire, Volga Bulgaria, Georgian kingdoms, Cyprus condominium, Aghlabids, Rustamids, Idrisids.
- **Overlaps decided**: the Abbasid outline reaches over Byzantine Anatolia (Byzantium painted later, frontier on the Taurus as in G11); Papal States and Venice over the Frankish outline.
- **Gaps**: Ireland, Pictland, the Slav lands between the Elbe and the Dnieper (Cliopatria has no records; G11 names peoples there, not states).
- **Check** (G11 Poole c. 814): Frankish Empire from the Ebro march to the Elbe and Pannonia, Benevento outside it, Asturias, Córdoba, Bulgaria and Byzantium agree; Poole colours the Khazar sphere wider than Cliopatria.

### K3 · 1000

- **Recipe**: Cliopatria records valid in 1000, 33 holders: Fatimids, Hamdanids, Buyids, Kyivan Rus', Volga Bulgaria, Byzantium, First Bulgarian Empire, Holy Roman Empire (one holder, decision 9), Bohemia, Kingdom of Burgundy (Arles), Papal States, Venice, Lombard principalities, Emirate of Sicily, Sardinian judicates, Kingdom of France (the king's domain and the duchies and counties grouped by Cliopatria under “(Kingdom of France)”), Caliphate of Córdoba, León, Castile, Catalan and Pyrenean counties, England, Alba, Welsh kingdoms and Strathclyde, Iceland, Norway, Denmark, Sweden, smaller Scandinavian kingdoms, Poland, Hungary, Croatia, Georgian kingdom, Armenian kingdoms.
- **Overlaps decided**: Arles and Venice over the Empire; Sweden and the smaller kingdoms over Cliopatria's very wide Norwegian record; Norway over Caithness and the northern isles.
- **Kyivan Rus'**: Cliopatria has a polity record (1.17 million km²), drawn as an approximate control area like the others (no `datedLayers` sphere needed).
- **Gaps**: Ireland; Pechenegs and the Pontic steppe; Pamplona (no separate record).
- **Check** (G12 Brockhaus 1000): agrees on the Empire with Italy, France's great fiefs, León, Córdoba, Poland, Hungary, Croatia, Bulgaria and Byzantium; G12 draws Burgundy and Bohemia inside the Empire's outline.

### K4 · 1360

- **Recipe**: Cliopatria 1352–1362 records (all cover 1360), 38 holders, about 32 in Europe: Golden Horde, Mamluks, Marinid Morocco, Novgorod and Pskov, Moscow (`russia`), other Rus' principalities, Lithuania, Poland, Teutonic Order, Holy Roman Empire (all records Cliopatria groups under “(Holy Roman Empire)” except the Teutonic Order, plus the County of Savoy), France with its great fiefs, England with its lands in France and Ireland, Scotland, Castile, Aragon, Portugal, Navarre, Granada, Sweden and Norway (one king: the Cliopatria “personal union” record), Denmark, Venice, Hungary, Bosnia, Serbian Empire, Second Bulgarian Empire, Wallachia, Byzantium, Trebizond, the Ottoman state, Anatolian beyliks, Cilician Armenia, Georgia, Cyprus, Genoa, Papal States, Naples, Sicily.
- **Overlaps decided** (keyframes.json): Georgia, Venetian Tana and Genoese Caffa over the Golden Horde; Navarre and Granada over Castile; Hungary over Venice in Dalmatia; Moscow over Novgorod's border lands. Sweden's Greenland part dropped (box).
- **Gaps / limits**: the English holdings in France are those of Cliopatria's 1352–1362 record (before the Treaty of Brétigny took effect), smaller than in G13; the Catalan Duchy of Athens and Livonia are uncoloured.
- **Check** (G13 Poole c. 1360): agrees on the Empire's extent, Poland, Lithuania, the Teutonic Order, Hungary, Serbia, Bulgaria, the Golden Horde and the Iberian kingdoms.

### K5 · 1500 (world)

- **Recipe**: Cliopatria 1497–1501 records (Kingdom of Portugal 1497–1501, Ayutthaya 1459–1506 etc. all cover 1500), 48 holders: in Europe and its rim about 30 (England, Scotland, France, Castile (with Granada, the Canaries and Hispaniola), Aragon, Portugal (with the Atlantic islands and West African forts), the Holy Roman Empire as one holder (Habsburg Austria and Netherlands, Bohemia, Brandenburg, Saxony, Bavaria, Trier, Savoy, Lorraine and the minor states), Switzerland, Milan, Venice, Genoa, Florence, Papal States, Naples, Kalmar Union, Poland and Lithuania (one Cliopatria record), Teutonic Order, Livonia, Hungary, Moscow, Pskov and Ryazan, Kazan, Golden Horde, Astrakhan, Nogai Horde, Crimean Khanate, Ottoman Empire, Moldavia, Wallachia, Georgian states, Aq Qoyunlu, Mamluks, Wattasid Morocco, Hafsids) and 14 non-European powers (Ming, Joseon, Japan, Đại Việt, Ayutthaya, Malacca, Vijayanagara, Delhi Sultanate, Timurids, Ethiopia, Songhai, Mali, Inca, Aztec Triple Alliance).
- **Overseas**: only what Cliopatria records as held (Canaries, Hispaniola, Atlantic islands, Portuguese forts); voyages and trading posts are events / movements.
- **Unions not split** (no data): the Kalmar Union and Poland–Lithuania are single Cliopatria records; labelled as unions.
- **Check** (G14 Poole c. 1519, G15 Shepherd Age of Discovery): European units agree with G14 allowing for 1500→1519 changes; G15 colours Spanish and Portuguese claims and routes, wider than Cliopatria's held areas.

### K6 · 1600 (world)

- **Recipe**: Cliopatria records valid in 1600, 36 holders: Ming, Joseon, Japan (Tokugawa + Warring States records), Ayutthaya, Toungoo, Mughal, Safavid, Ethiopia, Bornu, Ottoman Empire, Saadi Morocco, Russia, Nogai, Crimean Khanate, Don Cossacks, Moldavia (Cliopatria's 1600 record also covers Wallachia and Transylvania), Poland–Lithuania, Duchy of Prussia (fief of the Polish crown [S908]), Sweden with Finland, Denmark and Norway (split by parts), Habsburg Monarchy, Holy Roman Empire (other states), Switzerland, Dutch Republic, France, England with Ireland, Scotland, Spain, Portugal, Savoy, Genoa, Venice, Tuscany, Papal States, Ragusa.
- **Spain and Portugal** (decision 9: one king, two crowns): Cliopatria's 1600 “Spanish Empire” record holds both crowns' overseas lands and its “Iberian Union” record both kingdoms. Portugal = the Kingdom of Portugal record 1572–1581 (nearest; borders unchanged) painted over the Iberian Union, plus the single polygons of the Spanish Empire record that contain Brazil (Salvador), Luanda, Benguela, Mozambique, Sofala, Inhambane, Mombasa, Goa, Ceylon, Kochi, Malacca, Hormuz, Timor, Mazagan and Macau; the rest stays Spanish. G15 confirms the split.
- **Claims vs control** (decision 6): Cliopatria's Spanish record is its held-area estimate, already much smaller than the claims (Patagonia, the Amazon, the Great Plains are uncoloured); the label says the interior was largely held by Indigenous peoples.
- **Dropped**: the Georgian kingdoms (no 1600 record; Cliopatria's Ottoman record covers eastern Georgia).
- **Check** (G16 Shepherd 1560, G15): European units agree allowing for 1560→1600 (Dutch revolt, Livonian war); world holdings agree with G15's “Spanish” and “Portuguese” colours on the coasts.

### K7 · 1648-10-24 (Peace of Westphalia)

- **Recipe**: Cliopatria records valid in 1648 (INVENTORY.md), 34 holders: Russia, Safavid Iran, Ottoman Empire, Poland–Lithuania, Swedish Empire, Denmark and Norway (one Cliopatria record "Denmark-Norway", split by its single polygons: Norway with Iceland and the Faroes / Denmark with Scania and Gotland — decision 9, personal union in two colours), Spanish Monarchy, Portugal (Muscat removed: box [50, 10, 70, 32]), France (+ Duchy of Lorraine, see below), Scotland (nearest record 1595–1608: Cliopatria has none for 1609–1648; borders unchanged), England (Commonwealth of England + Kingdom of England records 1648–1652, labelled “Kingdom of England”, as it still was in October 1648), Confederate Ireland, Dutch Republic (West African forts removed: box [-30, -10, 2, 30]), other states of the Holy Roman Empire (Cliopatria “Holy Roman Empire Minor States”), Habsburg Monarchy, Brandenburg–Prussia, Bavaria, Saxony, Swiss Confederation, Venice, Papal States (+ Comtat Venaissin), Savoy, Tuscany, Genoa, Ragusa, Transylvania, Moldavia, Wallachia, Crimean Khanate, Nogai Horde, Kalmyk Khanate, Georgian kingdoms and principalities (Kartli, Imereti, Mingrelia, Guria, Abkhazia merged), Saadi Morocco, Andorra. The removal boxes cover the overseas parts whole, so no box edge is left on the map.
- **Holy Roman Empire** (decision 9): Cliopatria has no outline of the whole Empire in 1648 (its “(Holy Roman Empire)” group is only the minor states). The outer border is the dated line layer `hre-outline` (`public/geo/europe-states-hre-outline.json`, 16 KB): OHM r2831515, boundary as lines, DP 1.5 km, minus the parts within 5 km of the sea (only the land border is drawn), shown from 1648-10-24 until the next frame (1763-02-10), then the relations of 1763 and 1789 until 1806-08-06 (§ HRE outline). OHM and Cliopatria are independent, so the dashed outline does not follow the coloured borders exactly.
- **Deviation from Cliopatria's holder**: the Duchy of Lorraine record is given to `france` with the label “occupied by France, 1634–1661” ([S907]) (decision 7: colour = actual control). Catalonia (in revolt under French protection 1640–1652) stays in Spain's record: no dated geometry of the line exists in these sources; noted as a known gap.
- **Overlaps decided** (16, all in keyframes.json `overlapDecisions`): vassals and clients drawn inside a suzerain's outline win (Wallachia, Georgian states, Ragusa, Nogai, Ducal Prussia as part of Brandenburg–Prussia, Saxony inside the Habsburg record, papal enclaves in France, Andorra); Venetian Dalmatia and Candia win over the Ottoman record; England wins the Antrim piece of the old Scotland record; small border strips go to the later step.
- **Gaps** (uncoloured): the Pontic steppe between Poland–Lithuania, Russia and the Crimean Khanate (Wild Fields / Zaporozhian lands; the Khmelnytsky rising began in 1648); Malta (Knights Hospitaller, no Cliopatria record). Monaco and Nice have no usable record and go to the nearest holder in the coast step.
- **Label sources**: Swiss Confederation “independence from the Empire recognised 1648” — Treaty of Münster art. LXIII [S905]; Dutch Republic “independence recognised 1648” — Peace of Münster, 30 January 1648 [S906]; Brandenburg–Prussia “Ducal Prussia a fief of the Polish crown” — Treaty of Kraków 1525, sovereignty only from 1657/1660 [S908].
- **Certainty**: every feature `approximate`.
- **Check**: G6 Cambridge 1648 agrees on all major units (Spain with Italy and the Southern Netherlands, Swedish Pomerania, Bremen-Verden and Livonia, Ottoman Hungary, Polish Ukraine); it colours Crete Venetian, Cliopatria splits it (Candia Venetian). G7 Shepherd shows the Empire's internal fragmentation that the “other states” holder merges. G5 OHM relations (drawn as is) agree on the large states' extents; the `hre-outline` layer itself is checked in the TimeScene shots, not in geo-K7.png (check.ts draws control areas only).

### K8 · 1763-02-10 (Peace of Paris, world)

- **Recipe**: Cliopatria records valid in 1763, 43 holders: Qing, Japan, Joseon, Konbaung, Ayutthaya, Mughal, Maratha, Durrani, Zand Iran (`persia`), Ethiopia, Asante; Russian Empire with the Zaporozhian Sich and Sloboda Ukraine; Ottoman Empire with the regencies of Algiers, Tunis and Tripoli (labelled autonomous); Alawi Morocco; Crimean and Kalmyk khanates; Georgian kingdoms, Caucasus khanates; Moldavia, Wallachia; Poland–Lithuania with Courland; Sweden; Denmark and Norway (split); Habsburg Monarchy; other states of the Empire, Prussia, Saxony, Bavaria, Hanover; Switzerland; Dutch Republic (with Suriname) and the VOC; France, its colonies and Lorraine; Great Britain and Ireland, the British colonies and the East India Company; Spain, its overseas possessions and the Jesuit reductions; Portugal and its empire; Sardinia, Genoa, Corsica, Venice, Papal States, Naples, Ragusa.
- **Overlaps decided**: Joseon over the Qing outline, the Crimean Khanate over the Russian outline, Bavaria over the Habsburg outline, Prussia over the Polish outline (sovereign since 1657/1660 [S908]), vassals as in K7.
- **Claims vs control** (decision 6): Cliopatria's Portuguese record takes in most of the Brazilian interior (the 1750 treaty line) — drawn, with a label saying it was largely Indigenous-held; Spanish and British records are smaller than G17's claims (the Ohio country, the Great Plains, Patagonia, interior Guiana are uncoloured).
- **Check** (G17 Poole 1763): British North America and India, Spanish and Portuguese America, the Dutch and French posts agree with G17 where G17 marks actual possession.

### K9 · 1789-07-14

- **Recipe**: Cliopatria 1788–1790 records (most cover 1789), 30 holders: Russian Empire (Alaska dropped), Iran (Zand and Qajar records, one holder), Ottoman Empire and regencies, Morocco, Georgian states, Caucasus khanates, Moldavia, Wallachia, Poland–Lithuania (after 1772) with Courland, Sweden, Denmark, Norway, Habsburg Monarchy, other Empire states, Prussia, Saxony, Bavaria (with the Palatinate), Hanover, Switzerland, Dutch Republic (overseas dropped), France, Great Britain and Ireland, Spain, Portugal, Sardinia, Genoa, Venice, Papal States, Naples, Ragusa. `hre-outline` shows OHM r2815272 from this date.
- **Check** (G18 Innes 1789): agrees on Poland after the first partition, the Austrian Netherlands, Prussia's scattered lands and the Italian states.

### K10 · 1812-06-24 (Napoleon crosses the Niemen)

- **Recipe**: Cliopatria 1811–1813 records, 24 holders, with four corrections from the plates and OHM: (1) the record Cliopatria names “Confederation of the Rhine” 1809–1813 is Prussia (Berlin and Königsberg; Prussia was not a member) and is drawn as `brandenburg-prussia`; (2) the French Empire record's Lithuania–Belarus part (Napoleon's advance, after the frame date) is drawn as Russian, its Senegal and Gold Coast parts dropped; (3) the Naples record runs across the Strait of Messina, so Sicily is cut out with the island record of the Kingdom of Sicily (1305–1384) and drawn as the Bourbon Kingdom of Sicily; (4) Finland, missing in Cliopatria 1812, is OHM r2696816 (Grand Duchy of Finland 1809–1917), held by `russia`. Bessarabia (1812 record) to Russia.
- **Other holders**: Iran (Qajar), Ottoman Empire with the regencies and Egypt (Muhammad Ali), Morocco, Serbia (rebel principality), Wallachia, Austrian Empire, Duchy of Warsaw, Confederation of the Rhine (16 member records), Bavaria, Saxony, Switzerland, French Empire, Napoleonic Kingdom of Italy, Murat's Naples, Sardinia (island), Spain (front lines not drawn), Portugal, United Kingdom, Sweden, Denmark, Norway.
- **Check** (G19 Cambridge 1811): agrees on the French Empire to Lübeck and Illyria, Westphalia, Bavaria, Saxony, Warsaw and the Kingdom of Italy.

### K11 · 1815-06-09 (Final Act of the Congress of Vienna)

- **Recipe**: see `method` in sources.json: OHM full extents of the Russian (r2746527) and Ottoman (r2746683) empires first, then CShapes-Europe units valid in 1816 (Id → holder), then OHM relations valid on 1815-06-09 for Norway (r2889864), Hanover (r2745246), Tuscany (r2696931), Luxembourg (r2877391), Congress Poland (r2692576), Finland (r2696816, label only) and Montenegro (r2857706). 30 holders; the smaller German states are one holder, Parma, Modena, Lucca and Massa another (decision 9).
- **Date gap**: CShapes-Europe is yearly and starts in 1816, so the frame shows the borders after the second Peace of Paris (20 November 1815: Saarlouis, Landau, Philippeville, Mariembourg and the rest of Savoy taken from France) — a few thousand km² different from 9 June 1815.
- **Gaps**: Moldavia and Wallachia (Ottoman vassals) are inside the CShapes-Europe Ottoman unit, not drawn separately; North Africa beyond the Ottoman relation and Persia are not drawn (as K18).
- **Check** (G20 Poole 1814–1863; OHM k11): agrees on the German Confederation's states, Congress Poland, Lombardy–Venetia, the United Netherlands and Sweden–Norway.

### K12 · 1871-05-10 (Treaty of Frankfurt)

- **Recipe**: OHM full Russian (r2961276) and Ottoman (r2746688) extents, CShapes-Europe units valid in 1871 (Germany with Alsace-Lorraine, Italy with Rome), OHM Norway, Finland (label), United Romanian Principalities (r2746400), Serbia (r2952971) and Montenegro (r2857708). 23 holders. CShapes-Europe is yearly, so “valid in 1871” already includes the Frankfurt cession on the frame date.
- **Check** (G21 Poole 1863–1897, G22 Shepherd 1871–1914, OHM k12 incl. German Reich r2691465): agree.

### K13 · 1914-07-28 (world)

- **Recipe**: the ww1 topic's K1 recipe (scripts/geo/ww1/sources.json; checked there in `docs/screenshots/ww1/geo-K1.png`): CShapes 2.0 on 1914-07-28 with colonies mapped to their imperial holder and the 14 OHM relations of ww1 set k1; dominions and British India as `uk` with labels; added the independent states outside Europe that ww1 leaves out (Latin American republics as one holder with each country's label, Ethiopia, and Liberia, Afghanistan, Nepal, Bhutan, Oman and Tibet as “other independent states” with labels). 30 holders.
- **Check** (G22, G21 in Europe; ww1 geo-K1.png for the colonies): agree.

### K14 · 1923-07-24 (Treaty of Lausanne)

- **Recipe**: CShapes 2.0 on 1923-07-24 (Turkey on 1923-10-14, the Lausanne lines), plus OHM Italy (r2696325) ∩ CShapes Yugoslavia for Istria and Zara (CShapes keeps them in Yugoslavia for its whole 1920–1991 record), OHM Free State of Fiume (r2696321), Natural Earth microstates and Faroes. 35 holders.
- **Check** (G23 Bacon 1923, OHM k14): agree on the successor states, Danzig, Memel (in Lithuania since January 1923), Istria and Zara Italian, Fiume a free state.

### K15 · 1947-02-10 (Paris peace treaties)

- **Date decision**: moved from 1946-01-01 to 1947-02-10. CShapes keeps Hungary's 1938–1941 gains in its Hungary record until 1947-02-09 while also drawing post-war Czechoslovakia from 1945-05-08 (an overlap in the dataset); on 1947-02-10 both are on the treaty lines.
- **Recipe**: CShapes 2.0 on 1947-02-10; Germany as CShapes draws it from 1945-05-08 (western zones / Soviet zone, labelled as occupation zones; the two states date from 1949); the Baltic states labelled as annexed by the USSR (CShapes USSR ∩ the three states of 1940-05-31); OHM Saar (r2690512) and Free Territory of Trieste (r2742910); Natural Earth microstates, Faroes, Svalbard. 33 holders.
- **Check** (OHM k15 incl. the American and British zones, Poland, USSR): agree. No public-domain plate of this date was found (Commons search rate-limited).

### K16 · 1955-05-15 (Austrian State Treaty)

- **Recipe**: CShapes 2.0 on 1955-05-15 (FRG, GDR, Austria), Baltic annexation label as K15, OHM Saar Protectorate (r2690510), Natural Earth microstates, Faroes, Svalbard. 32 holders. NATO / Warsaw Pact are `datedLayers`, not geometry. West Berlin is inside CShapes' GDR (not separated).
- **Check** (OHM k16): agree.

### K17 · 1993-11-01 (Maastricht Treaty in force)

- **Recipe**: CShapes 2.0 on 1993-11-01 (51 holders incl. Kazakhstan, Türkiye and the South Caucasus, as K18) + Natural Earth G4 lines for Northern Cyprus, Transnistria, Abkhazia and South Ossetia (labels: recognition in 1993; Abkhazia and South Ossetia on today's lines, larger than what they held in 1993) + microstates, Faroes, Svalbard.
- **Not drawn**: the front lines in Croatia (Krajina), Bosnia and Herzegovina, Nagorno-Karabakh and Chechnya (no republishable dated dataset; labels say so for Croatia and Bosnia).
- **Check** (OHM k17, G3, G4): agree.

### K18 · 2025-12-31 (today)

- **Recipe**: CShapes 2.0 polygons valid on 2019-12-30 for 47 states (GW → holder in keyframes.json; European states, Türkiye, the South Caucasus, Kazakhstan and all of Russia), then: Crimea = the CShapes Russia part containing it, holder `russia`, label “Russian-controlled since 2014; internationally recognised as Ukraine”; Northern Cyprus, Transnistria, Abkhazia, South Ossetia = their CShapes state ∩ the Natural Earth G4 polygon, own holders, labels stating recognition (decision 7; Abkhazia / South Ossetia “recognised by Russia and a few other states” [S909], Transnistria “internationally recognised as part of Moldova” [S910]); Kosovo = CShapes GW 347, label “independence not recognised by Serbia and some other states”; Andorra, Liechtenstein, San Marino, Faroe Islands (Denmark) and Svalbard (Norway, NE polygons north of 74° N) from G3. 53 holders.
- **Date gap**: CShapes ends 2019-12-31; no European border changed by treaty from then to 2025-12-31 (North Macedonia's name is from 2019-02-12, already in CShapes). Cross-checked against G3 (NE 5.1.2).
- **Not drawn**: areas of Ukraine occupied by Russia since 2022 (no republishable dated dataset: ISW and DeepState maps are copyrighted; NE's Donetsk / Luhansk polygons are the 2014–2022 lines); the chapter text states this. Monaco and Vatican City (2 and 0.4 km², under the 5 km² sliver filter; their land goes to France / Italy at the coast step); Gibraltar, Ceuta and Melilla stay inside their CShapes polygons. North Africa and the Middle East are not drawn on this frame (decision 6: only Europe and its rim; the frame stops at the states with territory in Europe plus Türkiye, Cyprus, the Caucasus and Kazakhstan).
- **Certainty**: certain (no flag).
- **Check**: G3 matches every border at the check scales; G4 lines match the cut-outs (Cyprus buffer zone stays with Cyprus).

### HRE outline (`hre-outline`, 1648–1806)

`public/geo/europe-states-hre-outline.json` (25 KB): three OHM relations, one per frame that draws the Empire's largest states — r2831515 shown [1648-10-24, 1763-02-10), r2815362 [1763-02-10, 1789-07-14), r2815272 [1789-07-14, 1806-08-06) — land border only, DP 1.5 km. Before 1648 the Empire is a coloured holder (K3–K6); after 6 August 1806 there is no line.

## 3. Licences

- `control.json` is a derivative in the **CC BY-NC-SA 4.0** family (CShapes and CShapes-Europe, NC-SA), like ww1 / ww2. Cliopatria (CC BY 4.0), OHM (CC0) and Natural Earth (public domain) are compatible with it; no CC BY-SA source is in the geometry.
- Attribution: “Cliopatria v0.2.2, Seshat Global History Databank, CC BY 4.0; changes: records selected per frame, clipped to the coast, simplified, overseas parts removed”; CShapes: Schvitz et al. (2022), “Mapping the International System, 1886–2019: The CShapes 2.0 Dataset”, *Journal of Conflict Resolution* 66(1), CC BY-NC-SA 4.0; OpenHistoricalMap contributors (CC0, credited by custom); Natural Earth (public domain, credited by custom).
- `public/geo/europe-states-hre-outline.json`: OHM only (CC0).
- G6–G8 and G10–G23 are public-domain images used only in check views (gitignored raw/, not published).
- CShapes-Europe attribution: ETH Zürich ICR, CC BY-NC-SA 4.0; cite Cederman, Girardin, Müller-Crepon, Pengl (2025), *Nationalism and the Transformation of the State* (Cambridge University Press).
