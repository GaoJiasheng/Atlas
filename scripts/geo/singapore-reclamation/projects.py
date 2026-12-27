"""Writes projects.json (recorded reclamation projects) and matches.json (which piece of new land belongs to which
project). A match names the era in which the land first shows, a point inside the piece, and the project; pieces.py
refuses a match whose years or place do not fit. All hectares, years and places are from S10 (Lim Tin Seng, "Land From
Sand", BiblioAsia 13(1), 2017) unless `also` names another source. Run: .venv/bin/python projects.py
"""
import json
from pathlib import Path
P = Path(__file__).resolve().parent
LFS = 'https://biblioasia.nlb.gov.sg/vol-13/issue-1/apr-jun-2017/land-from-sand/'
ACRE = 0.40469


def p(id, en, zh, years, agency, ha, where, also=None):
    return {'id': id, 'name': {'en': en, 'zh': zh}, 'years': years, 'agency': agency, 'hectares': ha, 'where': where, 'sources': [LFS] + ([also] if also else [])}


PROJECTS = [
    p('boat-quay', 'South bank of the Singapore River (Boat Quay)', '新加坡河南岸（驳船码头）', [1822, 1823], 'East India Company settlement', None, 'south bank of the Singapore River; a hillock near Battery Road levelled'),
    p('beach-road-early', 'Beach Road, two early reclamations', '美芝路早期两次填海', [1840, 1899], 'colonial government', None, 'Beach Road (Raffles Reclamation Ground), 1840s and 1890s'),
    p('telok-ayer-1', 'First Telok Ayer reclamation', '直落亚逸第一次填海', [1879, 1897], 'Public Works Department', round(42 * ACRE), 'Telok Ayer Bay, seaward of Telok Ayer Street'),
    p('telok-ayer-basin', 'Second Telok Ayer reclamation and tidal basin', '直落亚逸第二次填海与内港', [1904, 1932], 'colonial government', round(88 * ACRE), "from Johnston's Pier to Tanjong Malang (Palmer Road)"),
    p('kallang-basin-1932', 'Kallang Basin, for the airport', '加冷盆地（建机场）', [1932, 1936], 'Public Works Department', round(339 * ACRE), 'Kallang Basin mangrove swamp'),
    p('beach-road-1932', 'Beach Road foreshore', '美芝路前滩', [1932, 1939], 'colonial government', round(47 * ACRE), 'from Stamford Road to the Rochor River'),
    p('east-coast-1-4', 'East Coast, phases I to IV', '东海岸第一至四期', [1966, 1975], 'HDB', 458 + 67 + 486, 'Tanjong Rhu and Queen Elizabeth Walk to Bedok and Tanah Merah Besar'),
    p('marina-5-7', 'East Coast phases V to VII (Marina Centre, Marina East, Marina South)', '东海岸第五至七期（滨海中心、滨海东、滨海南）', [1974, 1992], 'HDB', 660, 'Telok Ayer Basin, Tanjong Rhu, Marina Bay'),
    p('jurong-tuas-1970s', 'Jurong and Tuas industrial land', '裕廊与大士工业用地', [1963, 1979], 'JTC', 2046, 'Jurong Industrial Site and Tuas'),
    p('tuas-late-1980s', 'Tuas extension', '大士扩展', [1985, 1999], 'JTC', 650, 'Tuas'),
    p('tuas-later', 'Tuas, later stages', '大士后期工程', [2000, 2025], 'JTC and MPA', None, 'Tuas and the Tuas Port terminal', 'same as singapore-land-use event tuas-reclamation; MPA Tuas Port'),
    p('west-coast', 'West Coast, for Clementi New Town', '西海岸（金文泰新镇）', [1976, 1978], 'HDB', 89, 'west coast at Clementi'),
    p('pasir-panjang-1', 'Pasir Panjang wharves', '巴西班让码头', [1972, 1979], 'PSA', round(61 * ACRE), 'Pasir Panjang foreshore'),
    p('pasir-panjang-2', 'Pasir Panjang container terminal', '巴西班让集装箱码头', [1993, 2017], 'PSA', None, 'Pasir Panjang, phases one and two 1993-1999, final two phases to 2017'),
    p('changi-airport', 'Changi Airport', '樟宜机场', [1975, 1990], 'PSA', 745, 'Changi coast, fill from the adjoining seabed'),
    p('changi-east', 'Changi East', '樟宜东', [1990, 2004], 'PSA / MPA', 2000, 'Changi East: airport land, naval base, industry'),
    p('tekong-1', 'Pulau Tekong, first reclamation', '德光岛第一次填海', [1981, 1985], 'PSA', 540, 'foreshore of Pulau Tekong'),
    p('tekong-2', 'Pulau Tekong and Pulau Tekong Kechil', '德光岛与小德光岛', [2000, 2025], 'HDB', 3310, 'joining Pulau Tekong Kechil to Pulau Tekong; the polder of 2016-2025 is listed on its own'),
    p('tekong-polder', 'Polder at Pulau Tekong', '德光岛圩田', [2016, 2025], 'HDB / PUB', 800, 'north-western tip of Pulau Tekong; announced in 2016, main works complete in 2025', 'https://www.pub.gov.sg/-/media/PUB/Resources/Press-Releases/2025/08-Sep-2025/Media-Factsheet---Constructing-Singapores-first-Polder.pdf'),
    p('punggol', 'Punggol', '榜鹅', [1983, 1986], 'HDB', 277, 'swampland off Punggol'),
    p('north-east', 'North-east coast, Pasir Ris to Seletar', '东北海岸（白沙至实里达）', [1979, 2001], 'HDB', 44 + 685, 'foreshore and swamp from Pasir Ris to Seletar, with Coney Island and Punggol'),
    p('sudong', 'Pulau Sudong', '苏东岛', [1977, 1979], 'government', None, 'reef of Pulau Sudong', 'https://biblioasia.nlb.gov.sg/vol-13/issue-1/apr-jun-2017/through-time-and-tide/'),
    p('western-islands', 'Bukom, Busing and the islets off Jurong', '布康岛、布星岛与裕廊外海小岛', [1986, 1993], 'JTC', None, 'Pulau Bukom and Pulau Busing enlarged; Ayer Merbau, Seraya and Sakra merged with nearby islets'),
    p('jurong-island', 'Jurong Island', '裕廊岛', [1993, 2010], 'JTC', 3000, 'seven islands joined off Jurong; the main work ended in 2003'),
    p('semakau', 'Semakau Landfill', '实马高垃圾埋置场', [1995, 2025], 'Ministry of the Environment / NEA', None, 'sea between Pulau Semakau and Pulau Sakeng, inside a 7 km rock bund; filled with ash since 1999', 'https://www.nea.gov.sg/our-services/waste-management/waste-management-infrastructure/semakau-landfill'),
]

# era, [lon, lat] inside the piece, project; `open`: detach narrow necks (metres); `shown`: colour it only from this
# later coast, because cloud hid the place in the image and today's land was filled in; `clip`: URA planning area the project's place names lie in
MATCHES = [
    ['L1', [103.851, 1.284], 'boat-quay'],
    ['L2', [103.848, 1.279], 'telok-ayer-1'], ['L2', [103.864, 1.302], 'beach-road-early'], ['L2', [103.859, 1.299], 'beach-road-early'],
    ['L3', [103.850, 1.279], 'telok-ayer-basin'], ['L3', [103.856, 1.295], 'beach-road-early'],
    ['L4', [103.850, 1.274], 'telok-ayer-basin', {'clip': 'DOWNTOWN CORE'}],
    ['L4', [103.855, 1.291], 'beach-road-1932'], ['L4', [103.861, 1.298], 'beach-road-1932'],
    ['L4', [103.875, 1.303], 'kallang-basin-1932', {'open': 60}], ['L4', [103.867, 1.306], 'kallang-basin-1932'],
    ['L6', [103.876, 1.294], 'east-coast-1-4'], ['L6', [103.862, 1.295], 'east-coast-1-4'], ['L6', [103.908, 1.299], 'east-coast-1-4'],
    ['L6', [103.952, 1.311], 'east-coast-1-4'], ['L6', [103.960, 1.319], 'east-coast-1-4'], ['L6', [103.969, 1.326], 'east-coast-1-4'],
    ['L6', [103.734, 1.304], 'jurong-tuas-1970s'], ['L6', [103.686, 1.301], 'jurong-tuas-1970s'],
    ['L6', [103.651, 1.310], 'jurong-tuas-1970s'], ['L6', [103.653, 1.302], 'jurong-tuas-1970s'],
    ['L7', [103.989, 1.344], 'changi-airport'], ['L7', [103.859, 1.279], 'marina-5-7'], ['L7', [103.883, 1.289], 'marina-5-7'],
    ['L7', [103.718, 1.208], 'sudong'], ['L7', [103.634, 1.322], 'jurong-tuas-1970s'], ['L7', [103.679, 1.299], 'jurong-tuas-1970s'],
    ['L7', [103.759, 1.283], 'west-coast'], ['L7', [103.763, 1.291], 'west-coast'], ['L7', [103.780, 1.278], 'pasir-panjang-1'],
    ['L8', [103.630, 1.307], 'tuas-late-1980s'], ['L8', [104.053, 1.387], 'tekong-1'], ['L8', [104.077, 1.400], 'tekong-1'],
    ['L8', [103.881, 1.423], 'punggol'], ['L8', [103.899, 1.413], 'punggol'], ['L8', [103.929, 1.396], 'north-east'],
    ['L8', [104.001, 1.338], 'changi-airport'], ['L8', [104.004, 1.376], 'changi-airport'], ['L8', [103.983, 1.320], 'changi-airport'], ['L8', [103.993, 1.326], 'changi-airport'],
    ['L8', [103.875, 1.287], 'marina-5-7'], ['L8', [103.868, 1.278], 'marina-5-7'],
    ['L8', [103.709, 1.258], 'western-islands'], ['L8', [103.680, 1.277], 'western-islands'], ['L8', [103.693, 1.275], 'western-islands'],
    ['L8', [103.724, 1.274], 'western-islands'], ['L8', [103.746, 1.234], 'western-islands'], ['L8', [103.761, 1.228], 'western-islands'],
    ['L9', [104.015, 1.337], 'changi-east'], ['L9', [103.669, 1.266], 'jurong-island'], ['L9', [103.680, 1.239], 'jurong-island'],
    ['L9', [103.722, 1.285], 'jurong-island'], ['L9', [103.696, 1.253], 'jurong-island'],
    ['L9', [103.627, 1.275], 'tuas-later'], ['L9', [103.612, 1.239], 'tuas-later'], ['L9', [103.640, 1.300], 'tuas-later'],
    ['L9', [104.066, 1.384], 'tekong-2'], ['L9', [104.013, 1.421], 'tekong-2'], ['L9', [104.027, 1.420], 'tekong-2'],
    ['L9', [103.775, 1.199], 'semakau'], ['L9', [103.755, 1.281], 'pasir-panjang-2'], ['L9', [103.936, 1.398], 'north-east'],
    ['L10', [104.053, 1.373], 'tekong-2'], ['L10', [104.029, 1.431], 'tekong-polder', {'shown': 'L11'}], ['L10', [104.022, 1.394], 'tekong-2'], ['L10', [104.078, 1.378], 'tekong-2'],
    ['L10', [104.013, 1.413], 'tekong-2'], ['L10', [104.036, 1.396], 'tekong-2'], ['L10', [103.613, 1.269], 'tuas-later'], ['L10', [103.631, 1.214], 'tuas-later'], ['L10', [103.634, 1.266], 'tuas-later'],
    ['L10', [103.667, 1.244], 'jurong-island'], ['L10', [103.689, 1.241], 'jurong-island'], ['L10', [103.785, 1.265], 'pasir-panjang-2'], ['L10', [103.772, 1.195], 'semakau'],
    ['L11', [104.033, 1.390], 'tekong-2'], ['L11', [103.639, 1.218], 'tuas-later'], ['L11', [103.635, 1.234], 'tuas-later'],
    ['L11', [103.631, 1.249], 'tuas-later'], ['L11', [103.611, 1.230], 'tuas-later'], ['L11', [103.642, 1.265], 'tuas-later'], ['L11', [103.611, 1.262], 'tuas-later'], ['L11', [103.626, 1.324], 'tuas-later'], ['L11', [103.643, 1.305], 'tuas-later'],
    ['L11', [103.766, 1.196], 'semakau'], ['L11', [103.789, 1.262], 'pasir-panjang-2'],
]
(P / 'projects.json').write_text(json.dumps(PROJECTS, ensure_ascii=False, indent=2) + '\n')
(P / 'matches.json').write_text('[\n' + ',\n'.join('  ' + json.dumps({'era': m[0], 'at': m[1], 'project': m[2], **(m[3] if len(m) > 3 else {})}) for m in MATCHES) + '\n]\n')
print(len(PROJECTS), 'projects,', len(MATCHES), 'matches')
