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
| K1 | 476 | `sasanian-empire` | Sasanian Empire 451–489, 2,987,025 | record covers the year |
| K1 | 476 | `lakhmids` | Lakhmid Kingdom 402–509, 258,371 | record covers the year |
| K1 | 476 | `armenia` | Kingdom of Armenia 451–489, 143,622 | record covers the year |
| K1 | 476 | `eastern-roman-empire` | Eastern Roman Empire 469–479, 2,003,828 | record covers the year |
| K1 | 476 | `roman-empire` | Western Roman Empire 469–475, 615,848 | no record covers 476; nearest within 50 years: 469–475 |
| K1 | 476 | `visigoths` | Visigothic Kingdom 476–479, 669,591 | record covers the year |
| K1 | 476 | `suebi` | Kingdom of the Suebi 476–586, 91,779 | record covers the year |
| K1 | 476 | `vandals` | Vandal Kingdom 476–479, 270,667 | record covers the year |
| K1 | 476 | `kingdom-of-soissons` | Kingdom of Soissons 476–479, 158,370 | record covers the year |
| K1 | 476 | `burgundians` | Burgundian Kingdom 476–479, 119,725 | record covers the year |
| K1 | 476 | `alamanni` | Kingdom of Alamannia 476–489, 111,540 | record covers the year |
| K1 | 476 | `franks` | Salian Franks 462–489, 41,121 | record covers the year |
| K1 | 476 | `franks` | Ripuarian Franks 476–509, 44,118 | record covers the year |
| K1 | 476 | `franks` | Kingdom of the Franks 462–489, 28,611 | record covers the year |
| K1 | 476 | `thuringians` | Kingdom of Thuringia 476–509, 40,915 | record covers the year |
| K1 | 476 | `ostrogoths` | Ostrogoths 476–479, 138,553 | record covers the year |
| K1 | 476 | `rugians` | Rugiland 476–489, 14,346 | record covers the year |
| K1 | 476 | `british-kingdoms` | Brythons 469–479, 163,371 | record covers the year |
| K1 | 476 | `anglo-saxon-kingdoms` | Anglo-Saxon England 469–479, 43,235 | record covers the year |
| K1 | 476 | `lazica` | Lazica 402–533, 24,412 | record covers the year |
| K1 | 476 | `caucasian-iberia` | Caucasian Iberia 287–509, 35,702 | record covers the year |
| K1 | 476 | `caucasian-albania` | Caucasian Albania 451–489, 74,973 | record covers the year |
| K2 | 814 | `abbasid-caliphate` | Abbasid Caliphate 814–824, 7,866,902 | record covers the year |
| K2 | 814 | `khazars` | Khazaria 814–824, 749,301 | record covers the year |
| K2 | 814 | `eastern-roman-empire` | Byzantine Empire 814–829, 697,143 | record covers the year |
| K2 | 814 | `franks` | Kingdom of the Franks 814–824, 1,300,972 | record covers the year |
| K2 | 814 | `gascony` | Duchy of Gascony 806–824, 9,035 | record covers the year |
| K2 | 814 | `brittany` | Breton Kingdoms 602–824, 24,372 | record covers the year |
| K2 | 814 | `papal-states` | Papal States 793–824, 15,062 | record covers the year |
| K2 | 814 | `venice` | Republic of Venice 732–859, 2,502 | record covers the year |
| K2 | 814 | `benevento` | Duchy of Benevento 793–839, 42,891 | record covers the year |
| K2 | 814 | `al-andalus` | Emirate of Córdoba 814–824, 413,361 | record covers the year |
| K2 | 814 | `asturias` | Kingdom of Asturias 755–824, 79,046 | record covers the year |
| K2 | 814 | `anglo-saxon-kingdoms` | Kingdom of Mercia 806–824, 71,118 | record covers the year |
| K2 | 814 | `anglo-saxon-kingdoms` | Kingdom of Northumbria 750–865, 43,659 | record covers the year |
| K2 | 814 | `anglo-saxon-kingdoms` | Kingdom of Wessex 806–824, 25,932 | record covers the year |
| K2 | 814 | `british-kingdoms` | Brythons 644–859, 12,999 | record covers the year |
| K2 | 814 | `british-kingdoms` | Strathclyde 750–869, 9,448 | record covers the year |
| K2 | 814 | `british-kingdoms` | Kingdom of Gwynedd 705–859, 6,343 | record covers the year |
| K2 | 814 | `british-kingdoms` | Kingdom of Powys 705–859, 4,316 | record covers the year |
| K2 | 814 | `british-kingdoms` | Kingdom of Dumnonia 710–946, 4,583 | record covers the year |
| K2 | 814 | `british-kingdoms` | Kingdom of Brycheiniog 540–946, 1,962 | record covers the year |
| K2 | 814 | `british-kingdoms` | Kingdom of Morgannwg 540–946, 1,554 | record covers the year |
| K2 | 814 | `british-kingdoms` | Kingdom of Gwent 806–829, 1,355 | record covers the year |
| K2 | 814 | `dal-riata` | Dál Riata 750–824, 59,807 | record covers the year |
| K2 | 814 | `scandinavian-kingdoms` | Scandinavian minor kingdoms 814–824, 426,527 | record covers the year |
| K2 | 814 | `obotrites` | Obotrites 814–881, 15,567 | record covers the year |
| K2 | 814 | `great-moravia` | Great Moravia 814–824, 30,138 | record covers the year |
| K2 | 814 | `great-moravia` | Principality of Nitra 814–839, 26,712 | record covers the year |
| K2 | 814 | `serbia` | Principality of Serbia 768–849, 24,312 | record covers the year |
| K2 | 814 | `bulgaria` | First Bulgarian Empire 814–824, 324,495 | record covers the year |
| K2 | 814 | `volga-bulgaria` | Volga Bulgaria 682–1071, 43,985 | record covers the year |
| K2 | 814 | `georgian-states` | Georgia 814–824, 24,418 | record covers the year |
| K2 | 814 | `georgian-states` | Kingdom of the Iberians 814–824, 24,208 | record covers the year |
| K2 | 814 | `cyprus-condominium` | Cyprus Condominium 692–874, 11,438 | record covers the year |
| K2 | 814 | `aghlabids` | Aghlabid Dynasty 800–824, 246,685 | record covers the year |
| K2 | 814 | `rustamids` | Rustamid Dynasty 778–910, 472,498 | record covers the year |
| K2 | 814 | `idrisids` | Idrisids 793–910, 194,511 | record covers the year |
| K3 | 1000 | `fatimids` | Fatimid Caliphate 990–1014, 1,946,475 | record covers the year |
| K3 | 1000 | `hamdanids` | Hamdanid Emirates 990–1009, 399,745 | record covers the year |
| K3 | 1000 | `buyids` | Buyid Dynasty 990–1027, 1,133,644 | record covers the year |
| K3 | 1000 | `kyivan-rus` | Kievan Rus' 990–1017, 1,170,113 | record covers the year |
| K3 | 1000 | `volga-bulgaria` | Volga Bulgaria 682–1071, 43,985 | record covers the year |
| K3 | 1000 | `eastern-roman-empire` | Byzantine Empire 1000–1002, 865,545 | record covers the year |
| K3 | 1000 | `bulgaria` | First Bulgarian Empire 1000–1002, 280,783 | record covers the year |
| K3 | 1000 | `holy-roman-empire` | Holy Roman Empire 990–1002, 701,436 | record covers the year |
| K3 | 1000 | `bohemia` | Duchy of Bohemia 990–1002, 81,126 | record covers the year |
| K3 | 1000 | `arles` | Kingdom of Arles 990–1009, 116,942 | record covers the year |
| K3 | 1000 | `papal-states` | Papal States 990–1033, 15,874 | record covers the year |
| K3 | 1000 | `venice` | Republic of Venice 1000–1168, 6,986 | record covers the year |
| K3 | 1000 | `lombard-principalities` | Duchy of Benevento 990–1009, 12,930 | record covers the year |
| K3 | 1000 | `lombard-principalities` | Principality of Salerno 990–1045, 5,233 | record covers the year |
| K3 | 1000 | `emirate-of-sicily` | Emirate of Sicily 960–1065, 21,837 | record covers the year |
| K3 | 1000 | `sardinian-judicates` | Giudicato of Cagliari 911–1014, 10,287 | record covers the year |
| K3 | 1000 | `sardinian-judicates` | Giudicato of Logudoro 866–1014, 8,271 | record covers the year |
| K3 | 1000 | `sardinian-judicates` | Giudicato of Gallura 866–1014, 4,599 | record covers the year |
| K3 | 1000 | `sardinian-judicates` | Giudicato of Arborea 911–1014, 3,830 | record covers the year |
| K3 | 1000 | `france` | Kingdom of France 990–1002, 49,296 | record covers the year |
| K3 | 1000 | `france` | Duchy of Aquitaine 990–1002, 106,467 | record covers the year |
| K3 | 1000 | `france` | Duchy of Gascony 990–1017, 40,243 | record covers the year |
| K3 | 1000 | `france` | Duchy of Normandy 990–1045, 37,919 | record covers the year |
| K3 | 1000 | `france` | Duchy of Brittany 990–1055, 37,071 | record covers the year |
| K3 | 1000 | `france` | County of Toulouse 990–1027, 21,239 | record covers the year |
| K3 | 1000 | `france` | County of Blôis 990–1027, 10,899 | record covers the year |
| K3 | 1000 | `france` | County of Vexin 990–1084, 4,152 | record covers the year |
| K3 | 1000 | `france` | County of Flanders 990–1009, 19,151 | record covers the year |
| K3 | 1000 | `france` | County of Maine 990–1045, 13,643 | record covers the year |
| K3 | 1000 | `france` | County of Vermandois 990–1084, 17,405 | record covers the year |
| K3 | 1000 | `france` | County of Rouergue 990–1065, 27,792 | record covers the year |
| K3 | 1000 | `france` | County of Champagne 990–1002, 25,254 | record covers the year |
| K3 | 1000 | `france` | County of Anjou 990–1045, 9,829 | record covers the year |
| K3 | 1000 | `al-andalus` | Caliphate of Córdoba 990–1009, 564,513 | record covers the year |
| K3 | 1000 | `leon` | Kingdom of León 990–1009, 132,674 | record covers the year |
| K3 | 1000 | `castile` | Kingdom of Castile 961–1009, 40,044 | record covers the year |
| K3 | 1000 | `catalan-counties` | County of Barcelona 1000–1002, 6,188 | record covers the year |
| K3 | 1000 | `catalan-counties` | County of Pallars 1000–1014, 4,779 | record covers the year |
| K3 | 1000 | `catalan-counties` | County of Berga 1000–1002, 4,071 | record covers the year |
| K3 | 1000 | `catalan-counties` | County of Rosellón 1000–1002, 3,796 | record covers the year |
| K3 | 1000 | `catalan-counties` | County of Urgell 1000–1014, 3,236 | record covers the year |
| K3 | 1000 | `catalan-counties` | County of Osona 1000–1002, 2,266 | record covers the year |
| K3 | 1000 | `catalan-counties` | County of Ribagorza 990–1014, 25,668 | record covers the year |
| K3 | 1000 | `england` | Kingdom of England 980–1014, 132,951 | record covers the year |
| K3 | 1000 | `scotland` | Kingdom of Alba 980–1033, 48,519 | record covers the year |
| K3 | 1000 | `british-kingdoms` | Brythons 980–1039, 18,240 | record covers the year |
| K3 | 1000 | `british-kingdoms` | Strathclyde 980–1033, 9,426 | record covers the year |
| K3 | 1000 | `british-kingdoms` | Kingdom of Gwynedd 960–1039, 6,343 | record covers the year |
| K3 | 1000 | `british-kingdoms` | Kingdom of Powys 960–1039, 4,316 | record covers the year |
| K3 | 1000 | `british-kingdoms` | Kingdom of Brycheiniog 960–1055, 1,962 | record covers the year |
| K3 | 1000 | `british-kingdoms` | Kingdom of Morgannwg 960–1055, 1,554 | record covers the year |
| K3 | 1000 | `iceland` | Icelandic Commonwealth 936–1271, 112,098 | record covers the year |
| K3 | 1000 | `norway` | Old Kingdom of Norway 1000–1002, 294,922 | record covers the year |
| K3 | 1000 | `denmark` | Kingdom of Denmark 990–1014, 82,759 | record covers the year |
| K3 | 1000 | `sweden` | Kingdom of Sweden 1000–1002, 92,045 | record covers the year |
| K3 | 1000 | `scandinavian-kingdoms` | Scandinavian minor kingdoms 1000–1002, 53,969 | record covers the year |
| K3 | 1000 | `scandinavian-kingdoms` | Jaemtland 947–1002, 25,820 | record covers the year |
| K3 | 1000 | `poland` | Kingdom of Poland 990–1002, 248,224 | record covers the year |
| K3 | 1000 | `hungary` | Kingdom of Hungary 1000–1002, 272,285 | record covers the year |
| K3 | 1000 | `croatia` | Kingdom of Croatia 1000–1017, 90,400 | record covers the year |
| K3 | 1000 | `georgian-states` | Kingdom of the Iberians 1000–1009, 61,887 | record covers the year |
| K3 | 1000 | `armenia` | Bagratid Armenia 1000–1009, 52,915 | record covers the year |
| K3 | 1000 | `armenia` | Kingdom of Vaspurakan 990–1027, 40,952 | record covers the year |
| K4 | 1360 | `golden-horde` | Golden Horde 1352–1362, 4,890,804 | record covers the year |
| K4 | 1360 | `mamluks` | Mamluk Sultanate 1352–1362, 1,467,364 | record covers the year |
| K4 | 1360 | `morocco` | Marinid Sultanate 1352–1362, 738,109 | record covers the year |
| K4 | 1360 | `novgorod` | Novgorod Republic 1344–1374, 1,490,291 | record covers the year |
| K4 | 1360 | `novgorod` | Pskov Republic 1285–1421, 22,454 | record covers the year |
| K4 | 1360 | `russia` | Grand Principality of Moscow 1344–1362, 152,579 | record covers the year |
| K4 | 1360 | `rus-principalities` | Principality of Smolensk 1344–1362, 146,246 | record covers the year |
| K4 | 1360 | `rus-principalities` | Principality of Vladimir-Suzdal 1344–1374, 121,834 | record covers the year |
| K4 | 1360 | `rus-principalities` | Principality of Tver 1344–1414, 7,122 | record covers the year |
| K4 | 1360 | `rus-principalities` | Nizhny Novgorod 1294–1394, 5,458 | record covers the year |
| K4 | 1360 | `lithuania` | Grand Duchy of Lithuania 1352–1362, 292,716 | record covers the year |
| K4 | 1360 | `poland` | Kingdom of Poland 1352–1362, 240,521 | record covers the year |
| K4 | 1360 | `teutonic-order` | Teutonic Order 1352–1401, 144,296 | record covers the year |
| K4 | 1360 | `holy-roman-empire` | Holy Roman Empire Minor States 1352–1362, 491,983 | record covers the year |
| K4 | 1360 | `holy-roman-empire` | Kingdom of Bohemia 1352–1362, 128,257 | record covers the year |
| K4 | 1360 | `holy-roman-empire` | House of Habsburg 1352–1362, 78,813 | record covers the year |
| K4 | 1360 | `holy-roman-empire` | Duchy of Bavaria 1352–1362, 97,352 | record covers the year |
| K4 | 1360 | `holy-roman-empire` | House of Ascania 1344–1362, 28,920 | record covers the year |
| K4 | 1360 | `holy-roman-empire` | Electorate of Trier 1333–1421, 17,045 | record covers the year |
| K4 | 1360 | `holy-roman-empire` | County of Brabant 1305–1362, 13,097 | record covers the year |
| K4 | 1360 | `holy-roman-empire` | County of Holland 1305–1362, 11,781 | record covers the year |
| K4 | 1360 | `holy-roman-empire` | House of Luxembourg 1294–1362, 5,805 | record covers the year |
| K4 | 1360 | `holy-roman-empire` | Free County of Burgundy 1352–1362, 21,652 | record covers the year |
| K4 | 1360 | `holy-roman-empire` | Patriarchate of Aquileia 1344–1362, 8,286 | record covers the year |
| K4 | 1360 | `holy-roman-empire` | Republic of Florence 1279–1401, 10,178 | record covers the year |
| K4 | 1360 | `holy-roman-empire` | Swiss Confederation 1352–1362, 6,093 | record covers the year |
| K4 | 1360 | `holy-roman-empire` | Principality of Orange 1352–1458, 164 | record covers the year |
| K4 | 1360 | `france` | Kingdom of France 1352–1362, 278,605 | record covers the year |
| K4 | 1360 | `france` | County of Blôis 1333–1362, 3,705 | record covers the year |
| K4 | 1360 | `france` | County of Périgord 1333–1362, 8,593 | record covers the year |
| K4 | 1360 | `france` | Kingdom of Arles 1333–1374, 20,990 | record covers the year |
| K4 | 1360 | `france` | County of Foix 1344–1362, 8,884 | record covers the year |
| K4 | 1360 | `france` | Duchy of Brittany 1344–1362, 30,203 | record covers the year |
| K4 | 1360 | `france` | County of Armagnac 1344–1362, 6,937 | record covers the year |
| K4 | 1360 | `france` | Capetian House of Anjou 1352–1384, 26,470 | record covers the year |
| K4 | 1360 | `france` | House of Bourbon 1352–1362, 18,782 | record covers the year |
| K4 | 1360 | `france` | Duchy of Aquitaine 1352–1362, 9,582 | record covers the year |
| K4 | 1360 | `france` | County of Flanders 1352–1384, 25,073 | record covers the year |
| K4 | 1360 | `england` | Kingdom of England 1352–1362, 208,636 | record covers the year |
| K4 | 1360 | `england` | Earldom of Desmond 1352–1384, 12,759 | record covers the year |
| K4 | 1360 | `scotland` | Kingdom of Scotland 1344–1474, 85,103 | record covers the year |
| K4 | 1360 | `castile` | Crown of Castile 1352–1362, 356,620 | record covers the year |
| K4 | 1360 | `aragon` | Crown of Aragon 1344–1362, 129,004 | record covers the year |
| K4 | 1360 | `portugal` | Kingdom of Portugal 1250–1414, 91,840 | record covers the year |
| K4 | 1360 | `navarre` | Kingdom of Navarre 1333–1362, 9,792 | record covers the year |
| K4 | 1360 | `granada` | Emirate of Granada 1352–1362, 28,062 | record covers the year |
| K4 | 1360 | `sweden` | Kingdom of Sweden 1344–1362, 376,155 | record covers the year |
| K4 | 1360 | `norway` | Old Kingdom of Norway 1333–1394, 519,977 | record covers the year |
| K4 | 1360 | `denmark` | Kingdom of Denmark 1352–1362, 57,603 | record covers the year |
| K4 | 1360 | `venice` | Republic of Venice 1344–1362, 18,137 | record covers the year |
| K4 | 1360 | `hungary` | Kingdom of Hungary 1352–1362, 334,119 | record covers the year |
| K4 | 1360 | `bosnia` | Banate of Bosnia 1333–1362, 37,824 | record covers the year |
| K4 | 1360 | `serbia` | Serbian Empire 1352–1362, 186,901 | record covers the year |
| K4 | 1360 | `bulgaria` | Second Bulgarian Empire 1352–1362, 117,009 | record covers the year |
| K4 | 1360 | `wallachia` | Principality of Wallachia 1352–1362, 74,210 | record covers the year |
| K4 | 1360 | `eastern-roman-empire` | Byzantine Empire 1352–1362, 76,187 | record covers the year |
| K4 | 1360 | `trebizond` | Empire of Trebizond 1344–1374, 26,654 | record covers the year |
| K4 | 1360 | `ottoman-empire` | Ottoman Empire 1352–1362, 189,239 | record covers the year |
| K4 | 1360 | `anatolian-beyliks` | Germiyanids 1352–1362, 212,808 | record covers the year |
| K4 | 1360 | `anatolian-beyliks` | Beylik of Karaman 1352–1362, 91,425 | record covers the year |
| K4 | 1360 | `anatolian-beyliks` | Beylik of Isfendiyar 1344–1362, 48,913 | record covers the year |
| K4 | 1360 | `anatolian-beyliks` | Beylik of Teke 1326–1362, 30,476 | record covers the year |
| K4 | 1360 | `anatolian-beyliks` | Beylik of Dulkadir 1344–1384, 30,295 | record covers the year |
| K4 | 1360 | `anatolian-beyliks` | Beylik of Saruhan 1344–1414, 14,579 | record covers the year |
| K4 | 1360 | `anatolian-beyliks` | Beylik of Aydin 1326–1428, 7,835 | record covers the year |
| K4 | 1360 | `anatolian-beyliks` | Beylik of Menteshe 1305–1414, 5,984 | record covers the year |
| K4 | 1360 | `anatolian-beyliks` | Ahi Republic 1305–1362, 4,397 | record covers the year |
| K4 | 1360 | `cilician-armenia` | Armenian Kingdom of Cilicia 1344–1362, 36,525 | record covers the year |
| K4 | 1360 | `georgian-states` | Kingdom of Georgia 1344–1374, 175,333 | record covers the year |
| K4 | 1360 | `cyprus` | Kingdom of Cyprus 1192–1362, 11,438 | record covers the year |
| K4 | 1360 | `genoa` | Republic of Genoa 1352–1362, 20,237 | record covers the year |
| K4 | 1360 | `papal-states` | Papal States 1314–1449, 39,335 | record covers the year |
| K4 | 1360 | `naples` | Kingdom of Naples 1285–1449, 68,904 | record covers the year |
| K4 | 1360 | `sicily` | Kingdom of Sicily 1305–1384, 22,287 | record covers the year |
| K4 | 1360 | `holy-roman-empire` | County of Savoy 1260–1384, 14,871 | record covers the year |
| K5 | 1500 | `ming` | Ming Dynasty 1468–1515, 4,336,621 | record covers the year |
| K5 | 1500 | `joseon` | Joseon 1440–1515, 232,932 | record covers the year |
| K5 | 1500 | `japan` | Warring States Japan 1497–1506, 322,111 | record covers the year |
| K5 | 1500 | `dai-viet` | Lê Dynasty 1475–1528, 190,519 | record covers the year |
| K5 | 1500 | `siam` | Ayutthaya Kingdom 1459–1506, 393,418 | record covers the year |
| K5 | 1500 | `malacca` | Sultanate of Malacca 1459–1511, 267,742 | record covers the year |
| K5 | 1500 | `vijayanagara` | Vijayanagara Empire 1492–1501, 528,975 | record covers the year |
| K5 | 1500 | `delhi-sultanate` | Lodi Dynasty 1497–1518, 441,200 | record covers the year |
| K5 | 1500 | `timurids` | Timurid Empire 1497–1501, 1,947,056 | record covers the year |
| K5 | 1500 | `ethiopia` | Ethiopian Empire 1415–1501, 391,824 | record covers the year |
| K5 | 1500 | `songhai` | Songhai Empire 1497–1563, 629,654 | record covers the year |
| K5 | 1500 | `mali` | Mali Empire 1475–1563, 345,429 | record covers the year |
| K5 | 1500 | `inca` | Inca Empire 1497–1533, 2,094,664 | record covers the year |
| K5 | 1500 | `aztec` | Aztec Triple Alliance 1497–1501, 176,397 | record covers the year |
| K5 | 1500 | `aq-qoyunlu` | Aq Qoyunlu 1475–1501, 1,701,628 | record covers the year |
| K5 | 1500 | `mamluks` | Mamluk Sultanate 1468–1511, 1,480,212 | record covers the year |
| K5 | 1500 | `morocco` | Wattasid Dynasty 1497–1501, 384,183 | record covers the year |
| K5 | 1500 | `hafsids` | Hafsid Dynasty 1453–1511, 224,300 | record covers the year |
| K5 | 1500 | `georgian-states` | Kingdom of Kartli 1468–1506, 27,759 | record covers the year |
| K5 | 1500 | `georgian-states` | Kingdom of Kakheti 1468–1506, 23,633 | record covers the year |
| K5 | 1500 | `georgian-states` | Kingdom of Imereti 1468–1578, 11,513 | record covers the year |
| K5 | 1500 | `georgian-states` | Principality of Mingrelia 1468–1571, 13,274 | record covers the year |
| K5 | 1500 | `georgian-states` | Principality of Abkhazia 1468–1571, 6,090 | record covers the year |
| K5 | 1500 | `georgian-states` | Principality of Guria 1468–1506, 4,037 | record covers the year |
| K5 | 1500 | `georgian-states` | Samtskhe-Saatabago 1468–1501, 42,482 | record covers the year |
| K5 | 1500 | `russia` | Grand Principality of Moscow 1497–1501, 2,139,344 | record covers the year |
| K5 | 1500 | `rus-principalities` | Pskov Republic 1422–1511, 21,570 | record covers the year |
| K5 | 1500 | `rus-principalities` | Ryazan 1453–1501, 17,068 | record covers the year |
| K5 | 1500 | `kazan` | Khanate of Kazan 1492–1501, 170,235 | record covers the year |
| K5 | 1500 | `golden-horde` | Golden Horde 1475–1501, 550,549 | record covers the year |
| K5 | 1500 | `astrakhan` | Astrakhan Khanate 1475–1501, 161,543 | record covers the year |
| K5 | 1500 | `nogai-horde` | Nogai Horde 1450–1501, 704,575 | record covers the year |
| K5 | 1500 | `crimean-khanate` | Crimean Khanate 1487–1501, 136,082 | record covers the year |
| K5 | 1500 | `ottoman-empire` | Ottoman Empire 1492–1501, 930,615 | record covers the year |
| K5 | 1500 | `moldavia` | Principality of Moldavia 1487–1506, 82,069 | record covers the year |
| K5 | 1500 | `wallachia` | Principality of Wallachia 1422–1528, 74,280 | record covers the year |
| K5 | 1500 | `poland-lithuania` | House of Jagiellon 1497–1501, 1,021,545 | record covers the year |
| K5 | 1500 | `livonia` | Livonian Conference 1422–1511, 116,661 | record covers the year |
| K5 | 1500 | `teutonic-order` | Teutonic Order 1497–1525, 38,476 | record covers the year |
| K5 | 1500 | `hungary` | Kingdom of Hungary 1492–1520, 337,523 | record covers the year |
| K5 | 1500 | `holy-roman-empire` | Holy Roman Empire Minor States 1497–1501, 343,575 | record covers the year |
| K5 | 1500 | `holy-roman-empire` | House of Habsburg 1492–1501, 100,336 | record covers the year |
| K5 | 1500 | `holy-roman-empire` | Habsburg Monarchy 1497–1506, 70,617 | record covers the year |
| K5 | 1500 | `holy-roman-empire` | Electorate of Brandenburg 1463–1571, 42,292 | record covers the year |
| K5 | 1500 | `holy-roman-empire` | Electorate of Saxony 1492–1546, 34,556 | record covers the year |
| K5 | 1500 | `holy-roman-empire` | Duchy of Bavaria 1459–1506, 36,166 | record covers the year |
| K5 | 1500 | `holy-roman-empire` | Electorate of Trier 1459–1555, 17,066 | record covers the year |
| K5 | 1500 | `holy-roman-empire` | Duchy of Savoy 1497–1501, 35,802 | record covers the year |
| K5 | 1500 | `holy-roman-empire` | Duchy of Lorraine 1497–1518, 17,232 | record covers the year |
| K5 | 1500 | `holy-roman-empire` | Kingdom of Bohemia 1492–1528, 128,549 | record covers the year |
| K5 | 1500 | `swiss-confederation` | Swiss Confederation 1497–1501, 22,792 | record covers the year |
| K5 | 1500 | `france` | Kingdom of France 1497–1501, 366,191 | record covers the year |
| K5 | 1500 | `france` | County of Foix 1497–1501, 45,238 | record covers the year |
| K5 | 1500 | `france` | House of Bourbon 1497–1518, 43,380 | record covers the year |
| K5 | 1500 | `france` | County of Nevers 1492–1520, 12,444 | record covers the year |
| K5 | 1500 | `england` | Kingdom of England 1487–1539, 166,714 | record covers the year |
| K5 | 1500 | `scotland` | Kingdom of Scotland 1475–1551, 88,687 | record covers the year |
| K5 | 1500 | `kalmar-union` | Kalmar Union 1482–1501, 1,286,356 | record covers the year |
| K5 | 1500 | `castile` | Crown of Castile 1497–1501, 413,358 | record covers the year |
| K5 | 1500 | `aragon` | Crown of Aragon 1497–1501, 155,661 | record covers the year |
| K5 | 1500 | `portugal` | Kingdom of Portugal 1497–1501, 113,106 | record covers the year |
| K5 | 1500 | `milan` | Duchy of Milan 1497–1501, 33,695 | record covers the year |
| K5 | 1500 | `venice` | Republic of Venice 1492–1501, 64,231 | record covers the year |
| K5 | 1500 | `genoa` | Republic of Genoa 1492–1525, 12,284 | record covers the year |
| K5 | 1500 | `tuscany` | Republic of Florence 1459–1506, 12,112 | record covers the year |
| K5 | 1500 | `papal-states` | Papal States 1487–1506, 39,476 | record covers the year |
| K5 | 1500 | `naples` | Kingdom of Naples 1459–1501, 68,904 | record covers the year |
| K6 | 1600 | `ming` | Ming Dynasty 1600–1618, 3,846,159 | record covers the year |
| K6 | 1600 | `joseon` | Joseon 1600–1621, 235,621 | record covers the year |
| K6 | 1600 | `japan` | Tokugawa Shogunate 1600–1601, 164,559 | record covers the year |
| K6 | 1600 | `japan` | Warring States Japan 1600–1601, 164,673 | record covers the year |
| K6 | 1600 | `siam` | Ayutthaya Kingdom 1600–1618, 450,685 | record covers the year |
| K6 | 1600 | `toungoo` | Toungoo Dynasty 1600–1618, 400,270 | record covers the year |
| K6 | 1600 | `mughal` | Mughal Empire 1600–1611, 2,825,882 | record covers the year |
| K6 | 1600 | `safavid` | Safavid Dynasty 1600–1608, 2,166,852 | record covers the year |
| K6 | 1600 | `ethiopia` | Ethiopian Empire 1579–1635, 524,042 | record covers the year |
| K6 | 1600 | `bornu` | Bornu Empire 1579–1635, 338,811 | record covers the year |
| K6 | 1600 | `ottoman-empire` | Ottoman Empire 1600–1601, 4,255,665 | record covers the year |
| K6 | 1600 | `morocco` | Saadi Sultanate 1600–1608, 578,201 | record covers the year |
| K6 | 1600 | `russia` | Tsardom of Russia 1600–1601, 4,825,620 | record covers the year |
| K6 | 1600 | `nogai-horde` | Nogai Horde 1595–1635, 82,594 | record covers the year |
| K6 | 1600 | `crimean-khanate` | Crimean Khanate 1595–1647, 58,705 | record covers the year |
| K6 | 1600 | `don-cossacks` | Don Cossacks 1595–1635, 64,544 | record covers the year |
| K6 | 1600 | `moldavia` | Principality of Moldavia 1600–1601, 256,524 | record covers the year |
| K6 | 1600 | `poland-lithuania` | Polish-Lithuanian Commonwealth 1600–1601, 844,160 | record covers the year |
| K6 | 1600 | `ducal-prussia` | Duchy of Prussia 1526–1618, 38,498 | record covers the year |
| K6 | 1600 | `sweden` | Kingdom of Sweden 1595–1611, 716,683 | record covers the year |
| K6 | 1600 | `denmark` | Denmark-Norway 1595–1611, 620,892 | record covers the year |
| K6 | 1600 | `norway` | Denmark-Norway 1595–1611, 620,892 | record covers the year |
| K6 | 1600 | `habsburg-austria` | Habsburg Monarchy 1600–1618, 351,737 | record covers the year |
| K6 | 1600 | `holy-roman-empire` | Holy Roman Empire Minor States 1600–1608, 293,107 | record covers the year |
| K6 | 1600 | `holy-roman-empire` | Electorate of Brandenburg 1572–1618, 44,221 | record covers the year |
| K6 | 1600 | `holy-roman-empire` | Duchy of Bavaria 1507–1618, 34,777 | record covers the year |
| K6 | 1600 | `holy-roman-empire` | Electorate of Saxony 1588–1625, 25,945 | record covers the year |
| K6 | 1600 | `holy-roman-empire` | Electorate of Trier 1556–1618, 17,111 | record covers the year |
| K6 | 1600 | `holy-roman-empire` | Duchy of Lorraine 1556–1631, 17,209 | record covers the year |
| K6 | 1600 | `swiss-confederation` | Swiss Confederation 1572–1601, 43,747 | record covers the year |
| K6 | 1600 | `dutch-republic` | Dutch Republic 1600–1608, 35,772 | record covers the year |
| K6 | 1600 | `france` | Kingdom of France 1595–1601, 461,448 | record covers the year |
| K6 | 1600 | `england` | Kingdom of England 1600–1601, 215,673 | record covers the year |
| K6 | 1600 | `scotland` | Kingdom of Scotland 1595–1608, 92,184 | record covers the year |
| K6 | 1600 | `spain` | Spanish Empire 1600–1608, 6,382,932 | record covers the year |
| K6 | 1600 | `spain` | Iberian Union 1600–1601, 798,353 | record covers the year |
| K6 | 1600 | `portugal` | Spanish Empire 1600–1608, 6,382,932 | record covers the year |
| K6 | 1600 | `portugal` | Kingdom of Portugal 1572–1581, 101,856 | no record covers 1600; nearest within 50 years: 1572–1581 |
| K6 | 1600 | `savoy` | House of Savoy 1595–1601, 44,319 | record covers the year |
| K6 | 1600 | `genoa` | Republic of Genoa 1572–1631, 14,418 | record covers the year |
| K6 | 1600 | `venice` | Republic of Venice 1600–1644, 49,720 | record covers the year |
| K6 | 1600 | `tuscany` | Grand Duchy of Tuscany 1600–1737, 19,683 | record covers the year |
| K6 | 1600 | `papal-states` | Papal States 1600–1652, 41,695 | record covers the year |
| K6 | 1600 | `ragusa` | Republic of Ragusa 1429–1808, 1,397 | record covers the year |
| K7 | 1648 | `russia` | Tsardom of Russia 1648–1652, 10,077,052 | record covers the year |
| K7 | 1648 | `safavid` | Safavid Dynasty 1648–1705, 2,617,927 | record covers the year |
| K7 | 1648 | `ottoman-empire` | Ottoman Empire 1648–1661, 3,523,280 | record covers the year |
| K7 | 1648 | `poland-lithuania` | Polish-Lithuanian Commonwealth 1648–1652, 893,976 | record covers the year |
| K7 | 1648 | `sweden` | Swedish Empire 1648–1652, 895,504 | record covers the year |
| K7 | 1648 | `denmark` | Denmark-Norway 1645–1658, 551,218 | record covers the year |
| K7 | 1648 | `norway` | Denmark-Norway 1645–1658, 551,218 | record covers the year |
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
| K8 | 1763 | `qing` | Qing Dynasty 1763–1768, 11,374,055 | record covers the year |
| K8 | 1763 | `japan` | Tokugawa Shogunate 1609–1798, 328,759 | record covers the year |
| K8 | 1763 | `joseon` | Joseon 1640–1859, 232,087 | record covers the year |
| K8 | 1763 | `konbaung` | Konbaung Dynasty 1762–1768, 521,550 | record covers the year |
| K8 | 1763 | `siam` | Ayutthaya Kingdom 1763–1768, 395,276 | record covers the year |
| K8 | 1763 | `mughal` | Mughal Empire 1762–1771, 133,902 | record covers the year |
| K8 | 1763 | `maratha` | Maratha Empire 1762–1768, 1,171,072 | record covers the year |
| K8 | 1763 | `durrani` | Durrani Empire 1763–1768, 2,195,524 | record covers the year |
| K8 | 1763 | `persia` | Zand Dynasty 1763–1775, 1,586,560 | record covers the year |
| K8 | 1763 | `ethiopia` | Ethiopian Empire 1636–1768, 587,836 | record covers the year |
| K8 | 1763 | `ashanti` | Ashanti Empire 1762–1768, 186,714 | record covers the year |
| K8 | 1763 | `russia` | Russian Empire 1763–1768, 15,314,468 | record covers the year |
| K8 | 1763 | `russia` | Zaporozhian Cossacks 1752–1768, 98,816 | record covers the year |
| K8 | 1763 | `russia` | Sloboda Ukraine 1752–1768, 98,140 | record covers the year |
| K8 | 1763 | `ottoman-empire` | Ottoman Empire 1757–1768, 2,877,866 | record covers the year |
| K8 | 1763 | `ottoman-empire` | Regency of Algiers 1706–1791, 210,949 | record covers the year |
| K8 | 1763 | `ottoman-empire` | Beylik of Tunis 1706–1793, 79,306 | record covers the year |
| K8 | 1763 | `ottoman-empire` | Karamanli Dynasty 1713–1793, 86,074 | record covers the year |
| K8 | 1763 | `morocco` | Sharifian Empire 1741–1768, 385,919 | record covers the year |
| K8 | 1763 | `crimean-khanate` | Crimean Khanate 1738–1768, 245,600 | record covers the year |
| K8 | 1763 | `kalmyk-khanate` | Kalmyk Khanate 1738–1768, 175,340 | record covers the year |
| K8 | 1763 | `georgian-states` | Kingdom of Kartli-Kakheti 1763–1774, 55,372 | record covers the year |
| K8 | 1763 | `georgian-states` | Kingdom of Imereti 1721–1774, 11,372 | record covers the year |
| K8 | 1763 | `caucasus-khanates` | Khanates of the Caucasus 1763–1787, 88,020 | record covers the year |
| K8 | 1763 | `moldavia` | Principality of Moldavia 1713–1768, 81,704 | record covers the year |
| K8 | 1763 | `wallachia` | Principality of Wallachia 1741–1771, 74,280 | record covers the year |
| K8 | 1763 | `poland-lithuania` | Polish-Lithuanian Commonwealth 1763–1768, 730,139 | record covers the year |
| K8 | 1763 | `poland-lithuania` | Duchy of Courland 1734–1771, 28,345 | record covers the year |
| K8 | 1763 | `sweden` | Kingdom of Sweden 1763–1771, 789,983 | record covers the year |
| K8 | 1763 | `denmark` | Denmark-Norway 1744–1774, 528,943 | record covers the year |
| K8 | 1763 | `norway` | Denmark-Norway 1744–1774, 528,943 | record covers the year |
| K8 | 1763 | `habsburg-austria` | Habsburg Monarchy 1763–1768, 574,394 | record covers the year |
| K8 | 1763 | `other-hre-states` | Holy Roman Empire Minor States 1763–1768, 187,184 | record covers the year |
| K8 | 1763 | `brandenburg-prussia` | Kingdom of Prussia 1763–1771, 171,488 | record covers the year |
| K8 | 1763 | `saxony` | Electorate of Saxony 1763–1790, 33,352 | record covers the year |
| K8 | 1763 | `bavaria` | Duchy of Bavaria 1752–1777, 46,481 | record covers the year |
| K8 | 1763 | `hanover` | Electorate of Hanover 1763–1774, 31,852 | record covers the year |
| K8 | 1763 | `swiss-confederation` | Swiss Confederation 1748–1779, 43,791 | record covers the year |
| K8 | 1763 | `dutch-republic` | Dutch Republic 1763–1780, 80,999 | record covers the year |
| K8 | 1763 | `dutch-republic` | Dutch East India Company 1763–1768, 283,617 | record covers the year |
| K8 | 1763 | `france` | Kingdom of France 1763–1768, 519,180 | record covers the year |
| K8 | 1763 | `france` | First French colonial empire 1763–1768, 90,988 | record covers the year |
| K8 | 1763 | `france` | Duchy of Lorraine 1763–1768, 17,410 | record covers the year |
| K8 | 1763 | `uk` | Kingdom of Great Britain 1709–1793, 341,820 | record covers the year |
| K8 | 1763 | `uk` | British Colonial Empire 1763–1768, 1,676,620 | record covers the year |
| K8 | 1763 | `uk` | British East India Company 1763–1768, 393,270 | record covers the year |
| K8 | 1763 | `spain` | Spanish Empire 1763–1768, 9,554,770 | record covers the year |
| K8 | 1763 | `spain` | Jesuit Reducciones 1757–1768, 180,704 | record covers the year |
| K8 | 1763 | `spain` | Kingdom of Spain 1762–1777, 502,216 | record covers the year |
| K8 | 1763 | `portugal` | Portuguese Empire 1763–1768, 6,508,628 | record covers the year |
| K8 | 1763 | `portugal` | Kingdom of Portugal 1709–1808, 96,442 | record covers the year |
| K8 | 1763 | `savoy` | Kingdom of Sardinia 1748–1793, 77,762 | record covers the year |
| K8 | 1763 | `genoa` | Republic of Genoa 1757–1793, 3,160 | record covers the year |
| K8 | 1763 | `corsica` | Corsican Republic 1757–1768, 10,813 | record covers the year |
| K8 | 1763 | `venice` | Republic of Venice 1748–1795, 45,422 | record covers the year |
| K8 | 1763 | `papal-states` | Papal States 1721–1796, 41,695 | record covers the year |
| K8 | 1763 | `naples` | Kingdom of Naples 1762–1796, 91,882 | record covers the year |
| K8 | 1763 | `ragusa` | Republic of Ragusa 1429–1808, 1,397 | record covers the year |
| K9 | 1789 | `russia` | Russian Empire 1788–1790, 16,310,441 | record covers the year |
| K9 | 1789 | `persia` | Zand Dynasty 1788–1790, 899,898 | record covers the year |
| K9 | 1789 | `persia` | Qajar Dynasty 1788–1790, 579,809 | record covers the year |
| K9 | 1789 | `ottoman-empire` | Ottoman Empire 1788–1790, 2,872,660 | record covers the year |
| K9 | 1789 | `ottoman-empire` | Regency of Algiers 1706–1791, 210,949 | record covers the year |
| K9 | 1789 | `ottoman-empire` | Beylik of Tunis 1706–1793, 79,306 | record covers the year |
| K9 | 1789 | `ottoman-empire` | Karamanli Dynasty 1713–1793, 86,074 | record covers the year |
| K9 | 1789 | `morocco` | Sharifian Empire 1769–1841, 388,599 | record covers the year |
| K9 | 1789 | `georgian-states` | Kingdom of Kartli-Kakheti 1775–1795, 54,826 | record covers the year |
| K9 | 1789 | `georgian-states` | Kingdom of Imereti 1775–1802, 11,277 | record covers the year |
| K9 | 1789 | `georgian-states` | Principality of Abkhazia 1788–1810, 10,396 | record covers the year |
| K9 | 1789 | `caucasus-khanates` | Khanates of the Caucasus 1788–1790, 194,116 | record covers the year |
| K9 | 1789 | `moldavia` | Principality of Moldavia 1775–1790, 70,566 | record covers the year |
| K9 | 1789 | `wallachia` | Principality of Wallachia 1775–1790, 74,280 | record covers the year |
| K9 | 1789 | `poland-lithuania` | Polish-Lithuanian Commonwealth 1775–1790, 532,809 | record covers the year |
| K9 | 1789 | `poland-lithuania` | Duchy of Courland 1772–1793, 27,971 | record covers the year |
| K9 | 1789 | `sweden` | Kingdom of Sweden 1783–1805, 790,018 | record covers the year |
| K9 | 1789 | `denmark` | Denmark-Norway 1775–1805, 526,114 | record covers the year |
| K9 | 1789 | `norway` | Denmark-Norway 1775–1805, 526,114 | record covers the year |
| K9 | 1789 | `habsburg-austria` | Habsburg Monarchy 1788–1790, 667,232 | record covers the year |
| K9 | 1789 | `other-hre-states` | Holy Roman Empire Minor States 1780–1790, 177,985 | record covers the year |
| K9 | 1789 | `brandenburg-prussia` | Kingdom of Prussia 1780–1790, 205,493 | record covers the year |
| K9 | 1789 | `saxony` | Electorate of Saxony 1763–1790, 33,352 | record covers the year |
| K9 | 1789 | `bavaria` | Duchy of Bavaria 1780–1790, 55,770 | record covers the year |
| K9 | 1789 | `hanover` | Electorate of Hanover 1775–1802, 31,873 | record covers the year |
| K9 | 1789 | `swiss-confederation` | Swiss Confederation 1780–1791, 43,745 | record covers the year |
| K9 | 1789 | `dutch-republic` | Dutch Republic 1788–1793, 80,999 | record covers the year |
| K9 | 1789 | `france` | Kingdom of France 1780–1790, 533,083 | record covers the year |
| K9 | 1789 | `uk` | Kingdom of Great Britain 1709–1793, 341,820 | record covers the year |
| K9 | 1789 | `spain` | Kingdom of Spain 1781–1791, 504,687 | record covers the year |
| K9 | 1789 | `portugal` | Kingdom of Portugal 1709–1808, 96,442 | record covers the year |
| K9 | 1789 | `savoy` | Kingdom of Sardinia 1748–1793, 77,762 | record covers the year |
| K9 | 1789 | `genoa` | Republic of Genoa 1757–1793, 3,160 | record covers the year |
| K9 | 1789 | `venice` | Republic of Venice 1748–1795, 45,422 | record covers the year |
| K9 | 1789 | `papal-states` | Papal States 1721–1796, 41,695 | record covers the year |
| K9 | 1789 | `naples` | Kingdom of Naples 1762–1796, 91,882 | record covers the year |
| K9 | 1789 | `ragusa` | Republic of Ragusa 1429–1808, 1,397 | record covers the year |
| K10 | 1812 | `russia` | Russian Empire 1812–1813, 17,271,378 | record covers the year |
| K10 | 1812 | `russia` | First French Empire 1812–1813, 1,063,874 | record covers the year |
| K10 | 1812 | `russia` | Bessarabia 1812–1813, 42,009 | record covers the year |
| K10 | 1812 | `persia` | Qajar Dynasty 1811–1821, 1,673,758 | record covers the year |
| K10 | 1812 | `ottoman-empire` | Ottoman Empire 1812–1813, 1,918,939 | record covers the year |
| K10 | 1812 | `ottoman-empire` | Regency of Algiers 1792–1829, 212,050 | record covers the year |
| K10 | 1812 | `ottoman-empire` | Beylik of Tunis 1794–1884, 87,755 | record covers the year |
| K10 | 1812 | `ottoman-empire` | Karamanli Dynasty 1794–1835, 76,587 | record covers the year |
| K10 | 1812 | `ottoman-empire` | Muhammad Ali Dynasty 1811–1821, 604,764 | record covers the year |
| K10 | 1812 | `morocco` | Sharifian Empire 1769–1841, 388,599 | record covers the year |
| K10 | 1812 | `serbia` | Principality of Serbia 1805–1813, 42,883 | record covers the year |
| K10 | 1812 | `wallachia` | Principality of Wallachia 1812–1813, 74,373 | record covers the year |
| K10 | 1812 | `habsburg-austria` | Austrian Empire 1812–1813, 531,402 | record covers the year |
| K10 | 1812 | `brandenburg-prussia` | Confederation of the Rhine 1809–1813, 170,257 | record covers the year |
| K10 | 1812 | `duchy-of-warsaw` | Duchy of Warsaw 1812–1813, 147,037 | record covers the year |
| K10 | 1812 | `confederation-of-the-rhine` | Kingdom of Westphalia 1811–1813, 38,517 | record covers the year |
| K10 | 1812 | `confederation-of-the-rhine` | Kingdom of Württemberg 1811–1813, 16,915 | record covers the year |
| K10 | 1812 | `confederation-of-the-rhine` | Grand Duchy of Baden 1811–1813, 14,107 | record covers the year |
| K10 | 1812 | `confederation-of-the-rhine` | Duchy of Nassau 1811–1813, 11,749 | record covers the year |
| K10 | 1812 | `confederation-of-the-rhine` | Duchy of Mecklenburg 1812–1813, 11,190 | record covers the year |
| K10 | 1812 | `confederation-of-the-rhine` | Grand Duchy of Würzburg 1811–1814, 9,693 | record covers the year |
| K10 | 1812 | `confederation-of-the-rhine` | Grand Duchy of Hesse 1811–1813, 8,506 | record covers the year |
| K10 | 1812 | `confederation-of-the-rhine` | Grand Duchy of Berg 1811–1813, 6,449 | record covers the year |
| K10 | 1812 | `confederation-of-the-rhine` | Principality of Regensberg 1811–1813, 6,134 | record covers the year |
| K10 | 1812 | `confederation-of-the-rhine` | Saxe-Altenburg 1809–1813, 3,125 | record covers the year |
| K10 | 1812 | `confederation-of-the-rhine` | Grand Duchy of Saxe-Weimar-Eisenach 1811–1813, 2,311 | record covers the year |
| K10 | 1812 | `confederation-of-the-rhine` | Principality of Reuss-Gera 1811–1813, 1,987 | record covers the year |
| K10 | 1812 | `confederation-of-the-rhine` | Duchy of Anhalt 1809–1813, 1,705 | record covers the year |
| K10 | 1812 | `confederation-of-the-rhine` | Principality of Hohenzollern-Sigmaringen 1811–1852, 1,197 | record covers the year |
| K10 | 1812 | `confederation-of-the-rhine` | Principality of Waldeck and Pyrmont 1807–1813, 943 | record covers the year |
| K10 | 1812 | `confederation-of-the-rhine` | Principality of Lippe 1809–1813, 785 | record covers the year |
| K10 | 1812 | `bavaria` | Kingdom of Bavaria 1811–1813, 82,755 | record covers the year |
| K10 | 1812 | `saxony` | Kingdom of Saxony 1811–1813, 34,186 | record covers the year |
| K10 | 1812 | `swiss-confederation` | Helvetic Republic 1811–1813, 34,403 | record covers the year |
| K10 | 1812 | `france` | First French Empire 1812–1813, 1,063,874 | record covers the year |
| K10 | 1812 | `napoleonic-italy` | Kingdom of Italy (Napoleonic) 1811–1813, 84,835 | record covers the year |
| K10 | 1812 | `naples` | Kingdom of Naples (Napoleonic) 1811–1813, 90,836 | record covers the year |
| K10 | 1812 | `naples` − | Kingdom of Sicily 1305–1384, 22,287 | record covers the year (holder reads 1360, subtracted) |
| K10 | 1812 | `sicily` | Kingdom of Sicily 1305–1384, 22,287 | record covers the year (holder reads 1360) |
| K10 | 1812 | `savoy` | Kingdom of Sardinia 1803–1813, 27,056 | record covers the year |
| K10 | 1812 | `spain` | Kingdom of Spain 1812–1813, 378,505 | record covers the year |
| K10 | 1812 | `portugal` | Kingdom of Portugal 1812–1823, 96,442 | record covers the year |
| K10 | 1812 | `uk` | United Kingdom 1803–1852, 341,820 | record covers the year |
| K10 | 1812 | `sweden` | Kingdom of Sweden 1812–1813, 458,533 | record covers the year |
| K10 | 1812 | `denmark` | Denmark-Norway 1809–1813, 525,981 | record covers the year |
| K10 | 1812 | `norway` | Denmark-Norway 1809–1813, 525,981 | record covers the year |

## Records in the frame area not drawn

- K0 (117): Kushan Empire, Indo-Scythians (east of the theatre, beyond 60° E).
- K7 (1648): Kazakh Khanate, Khanate of Bukhara, Khanate of Khiva, Bani Khalid Emirate, Yarubid dynasty (outside Europe and the Mediterranean); Principality of Monaco (235 km² record; below what the frame can show, its land goes to the neighbouring holder in the coast step); the overseas records (Spanish, Portuguese, Dutch, French, English empires; decision 6: overseas holdings only on the world frames).
- K7 gaps in Cliopatria 1648: no Scotland record (1595–1608 used: Scotland's borders did not change); the Pontic steppe between Poland–Lithuania, Russia and the Crimean Khanate (the Wild Fields) is not covered and stays uncoloured; Knights Hospitaller Malta and the County of Nice have no record (Nice goes to the nearest holder in the coast step).
- K1 (476): Norse (402–499, Scandinavia; not a polity record of a state), Hephthalites (east of the theatre). Cliopatria has no record for Odoacer's Italy (476–493): Italy and Dalmatia come from the last Western Roman record (469–475, parts at Italy). The Kingdom of Soissons record of 476–479 also holds Dalmatia; only its Gaulish part is used. Ireland, Pictland, Frisia and the Slav and Baltic lands have no record and stay uncoloured.
- K2 (814): Kimek-Kipchak confederation, Oghuz Turks (east of the Caspian), Viking settlements (scattered points), Barghawata, Emirate of Nekor (small Moroccan polities), Principality of Gwent is in the British kingdoms holder. Ireland and Pictland have no record.
- K3 (1000): Ghaznavids, Kimek-Kipchak, Oghuz, Qarmatians, Shirvan (east of the theatre); Viking settlements (Greenland and Vinland points); Barghawata, Nekor. Ireland has no record.
- K4 (1360): Jalayirids, Kartids, Sarbadars, Muzaffarids, Chobanids, Injuids, Jarwanids, Shirvan (Iran and beyond); Catalan Company (Duchy of Athens) not drawn (Attica uncoloured). Livonia (Livonian Order) has no 1360 record.
- K5 (1500): Northern Yuan, Khanate of Sibir, Kazakh Khanate, Moghulistan, Shaybanids, Tibet, Bengal, Cambodia, Lan Xang, Shan states, Ava, Kashmir, Tahirids, Makuria, Bornu, Zayyanids, Qasim Khanate, Shirvan, Dulkadir, Ramadanids, Jabrids, Later Mayan city-states and smaller records outside Europe (decision 6: the main non-European powers only).
- K6 (1600): Georgian kingdoms (no 1600 record; Cliopatria's Ottoman record covers eastern Georgia, occupied 1578–1603); Northern Yuan, Kazakh Khanate, Tibet, Eastern Moghulistan, Funj, Tümed, Lan Xang, Cambodia, Bukhara, Khiva, Oirats, Bijapur, Johor, Jesuit reductions and smaller records outside Europe.
- K8 (1763): Kazakh Khanate, Tibet, Funj, Bornu, Darfur, Wadai, Khiva, Bukhara, Hyderabad, Johor, Vientiane, Luang Phrabang, Cambodia, Qasimids, Bani Khalid and smaller records outside Europe.
- K9 (1789): Kazakh Khanate, Durrani, Khiva, Emirate of Diriyah, Bani Khalid (outside the theatre).
- K10 (1812): Cliopatria's 1812 record of Prussia is named "Confederation of the Rhine" (drawn as Prussia); its French Empire record includes Lithuania and Belarus (drawn as Russian on 24 June 1812) and Senegal (dropped); its Kingdom of Naples record runs across the Strait of Messina (Sicily cut out with the 1305–1384 island record). No record for Finland (OHM r2696816 used) or for the rump of Moldavia west of the Prut.
