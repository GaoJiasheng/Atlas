# Cliopatria inventory (europe-states)

Written from `work/inventory-table.md` (`pnpm tsx scripts/geo/europe-states/inventory.ts`). Release v0.2.2 (`cliopatria.geojson.zip`, 47,151,553 bytes, SHA-256 `20d8e38baf8ea958d149883bc9b8e10f72c703bfdc79cb655b4fe16534c2f003`, downloaded 2026-12-07 from the tag v0.2.2; 13,246 records with geometry). A record is used when FromYear ≤ frame year ≤ ToYear; a name no record covers borrows its nearest record within 50 years. Overlap decisions (paint order, later wins): `keyframes.json` `overlapDecisions`, measured in `work/overlaps.json` by build-keyframes.ts.

| K | year | holder | Cliopatria record (FromYear–ToYear, km²) | covers the year? |
|---|---|---|---|---|
| K0 | 117 | `parthian-empire` | Parthian Empire 117–126, 2,354,162 | record covers the year |
| K0 | 117 | `roman-empire` | Roman Empire 117–126, 5,263,422 | record covers the year |
| K0 | 117 | `kingdom-of-kush` | Kingdom of Kush -630–346, 336,087 | record covers the year |
| K0 | 117 | `bosporan-kingdom` | Cimmerian Bosporus 78–370, 40,182 | record covers the year |
| K0 | 117 | `lazica` | Lazica 114–126, 17,881 | record covers the year |
| K0 | 117 | `caucasian-iberia` | Caucasian Iberia -63–259, 35,702 | record covers the year |
| K0 | 117 | `caucasian-albania` | Caucasian Albania -63–259, 50,255 | record covers the year |
| K0 | 117 | `huns` | Huns 106–370, 58,427 | record covers the year |
| K0 | 117 | `goths` | Goths 60–153, 20,535 | record covers the year |
| K7 | 1648 | `russia` | Tsardom of Russia 1648–1652, 10,077,052 | record covers the year |
| K7 | 1648 | `safavid` | Safavid Dynasty 1648–1705, 2,617,927 | record covers the year |
| K7 | 1648 | `ottoman-empire` | Ottoman Empire 1648–1661, 3,523,280 | record covers the year |
| K7 | 1648 | `poland-lithuania` | Polish-Lithuanian Commonwealth 1648–1652, 893,976 | record covers the year |
| K7 | 1648 | `sweden` | Swedish Empire 1648–1652, 895,504 | record covers the year |
| K7 | 1648 | `denmark-norway` | Denmark-Norway 1645–1658, 551,218 | record covers the year |
| K7 | 1648 | `spain` | Kingdom of Spain 1648–1652, 677,692 | record covers the year |
| K7 | 1648 | `portugal` | Kingdom of Portugal 1640–1652, 101,083 | record covers the year |
| K7 | 1648 | `france` | Kingdom of France 1648–1652, 488,950 | record covers the year |
| K7 | 1648 | `france` | Duchy of Lorraine 1648–1658, 17,432 | record covers the year |
| K7 | 1648 | `scotland` | Kingdom of Scotland 1595–1608, 92,184 | no record covers 1648; nearest within 50 years: 1595–1608 |
| K7 | 1648 | `england` | Commonwealth of England 1648–1652, 167,114 | record covers the year |
| K7 | 1648 | `england` | Kingdom of England 1648–1652, 20,001 | record covers the year |
| K7 | 1648 | `irish-confederation` | Irish Catholic Confederation 1648–1652, 56,602 | record covers the year |
| K7 | 1648 | `dutch-republic` | Dutch Republic 1648–1652, 43,818 | record covers the year |
| K7 | 1648 | `other-hre-states` | Holy Roman Empire Minor States 1648–1652, 252,413 | record covers the year |
| K7 | 1648 | `habsburg-austria` | Habsburg Monarchy 1648–1652, 329,553 | record covers the year |
| K7 | 1648 | `brandenburg-prussia` | Brandenburg-Prussia 1648–1658, 106,491 | record covers the year |
| K7 | 1648 | `bavaria` | Duchy of Bavaria 1636–1701, 46,481 | record covers the year |
| K7 | 1648 | `saxony` | Electorate of Saxony 1648–1682, 35,112 | record covers the year |
| K7 | 1648 | `swiss-confederation` | Swiss Confederation 1602–1672, 43,724 | record covers the year |
| K7 | 1648 | `venice` | Republic of Venice 1648–1669, 44,849 | record covers the year |
| K7 | 1648 | `papal-states` | Papal States 1600–1652, 41,695 | record covers the year |
| K7 | 1648 | `papal-states` | Comtat Venaissin 1579–1672, 2,273 | record covers the year |
| K7 | 1648 | `savoy` | House of Savoy 1645–1690, 41,478 | record covers the year |
| K7 | 1648 | `tuscany` | Grand Duchy of Tuscany 1600–1737, 19,683 | record covers the year |
| K7 | 1648 | `genoa` | Republic of Genoa 1645–1708, 14,042 | record covers the year |
| K7 | 1648 | `ragusa` | Republic of Ragusa 1429–1808, 1,397 | record covers the year |
| K7 | 1648 | `transylvania` | Principality of Transylvania 1622–1661, 111,513 | record covers the year |
| K7 | 1648 | `moldavia` | Principality of Moldavia 1602–1658, 82,069 | record covers the year |
| K7 | 1648 | `wallachia` | Principality of Wallachia 1602–1690, 74,327 | record covers the year |
| K7 | 1648 | `crimean-khanate` | Crimean Khanate 1648–1661, 58,431 | record covers the year |
| K7 | 1648 | `nogai-horde` | Nogai Horde 1648–1661, 208,215 | record covers the year |
| K7 | 1648 | `kalmyk-khanate` | Kalmyk Khanate 1636–1737, 163,107 | record covers the year |
| K7 | 1648 | `georgian-states` | Kingdom of Kartli 1612–1705, 14,932 | record covers the year |
| K7 | 1648 | `georgian-states` | Kingdom of Imereti 1612–1720, 11,561 | record covers the year |
| K7 | 1648 | `georgian-states` | Principality of Mingrelia 1612–1699, 13,322 | record covers the year |
| K7 | 1648 | `georgian-states` | Principality of Guria 1612–1726, 4,516 | record covers the year |
| K7 | 1648 | `georgian-states` | Principality of Abkhazia 1612–1699, 5,900 | record covers the year |
| K7 | 1648 | `morocco` | Saadi Sultanate 1640–1669, 385,219 | record covers the year |
| K7 | 1648 | `andorra` | Principality of Andorra 1556–1808, 309 | record covers the year |

## Records in the frame area not drawn

- K0 (117): Kushan Empire, Indo-Scythians (east of the theatre, beyond 60° E).
- K7 (1648): Kazakh Khanate, Khanate of Bukhara, Khanate of Khiva, Bani Khalid Emirate, Yarubid dynasty (outside Europe and the Mediterranean); Principality of Monaco (235 km² record; below what the frame can show, its land goes to the neighbouring holder in the coast step); the overseas records (Spanish, Portuguese, Dutch, French, English empires; decision 6: overseas holdings only on the world frames).
- K7 gaps in Cliopatria 1648: no Scotland record (1595–1608 used: Scotland's borders did not change); the Pontic steppe between Poland–Lithuania, Russia and the Crimean Khanate (the Wild Fields) is not covered and stays uncoloured; Knights Hospitaller Malta and the County of Nice have no record (Nice goes to the nearest holder in the coast step).
