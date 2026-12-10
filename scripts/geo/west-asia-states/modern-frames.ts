/** Modern recipes: dated CShapes units with audited CC0 OHM corrections.
 * No geometry is traced or drawn here. Every selection is clipped to the plate.
 * The caller registers cliopatria-full / ohm / ne-* datasets and finalises
 * approximate certainty on G2 selections, Artsakh and the Kurdistan region.
 */
import type { Box, GeomSpec, Keyframe, Step } from '../lib/manifest';

const box: Box = [21.75, 10.75, 64.25, 45.25];
type Label = { en: string; zh: string };
const label = (en: string, zh: string): Label => ({ en, zh });
const cs = (code: number, at?: string): GeomSpec => ({ cshapes: [code], ...(at ? { at } : {}) });
const ohm = (id: number): GeomSpec => ({ geojson: 'ohm', where: { ohm: id } });
const country = (...names: string[]): GeomSpec => ({ geojson: 'ne-countries', where: { ADMIN: names } });
const dispute = (...names: string[]): GeomSpec => ({ geojson: 'ne-disputed', where: { BRK_NAME: names } });
const union = (...parts: GeomSpec[]): GeomSpec => ({ union: parts });
const minus = (a: GeomSpec, b: GeomSpec): GeomSpec => ({ difference: [a, b] });
const overlap = (a: GeomSpec, b: GeomSpec): GeomSpec => ({ intersect: [a, b] });
const neutralBoth = union(ohm(2849400), ohm(2849421));
const neutralIraq = ohm(2849400);
const oldWestBank = cs(6631, '1967-06-08');
const oldGaza = cs(6511, '1967-06-08');
const eastJerusalem = dispute('East Jerusalem', "No Man's Land (Jerusalem)", 'Mount Scopus');
const westBank = minus(oldWestBank, eastJerusalem);
const kurdistan: GeomSpec = { geojson: 'ne-admin1', where: { admin: 'Iraq', region: 'Kurdistan' } };
const cyprusBases = country('Dhekelia Sovereign Base Area', 'Akrotiri Sovereign Base Area');

function step(holder: string, from: GeomSpec, src: string[], note: string, text?: Label, cut?: GeomSpec): Step {
  return { holder, from, src, note, clip: { bbox: box }, ...(text ? { label: text } : {}), ...(cut ? { minus: cut } : {}) };
}
function cstep(holder: string, code: number, at?: string, text?: Label, cut?: GeomSpec): Step {
  return step(holder, cs(code, at), ['G1'], `CShapes GW ${code}${at ? ` at ${at}` : ''}`, text, cut);
}
function ostep(holder: string, id: number, text?: Label, cut?: GeomSpec): Step {
  return step(holder, ohm(id), ['G3'], `OpenHistoricalMap relation ${id}`, text, cut);
}
function clio(holder: string, name: string, fromYear: number, text: Label): Step {
  return step(holder, { geojson: 'cliopatria-full', where: { Name: name, FromYear: fromYear } }, ['G2'], `Cliopatria ${name}, segment beginning ${fromYear}; approximate`, text);
}
function checks(id: string, extra = 'levant'): Keyframe['checks'] {
  return [
    { name: `${id}-whole`, center: [43, 28.5], zoom: 4.35 },
    { name: `${id}-${extra}`, center: extra === 'arabia' ? [46, 25] : extra === 'caucasus' ? [45.3, 40.8] : [35.3, 31.8], zoom: extra === 'arabia' ? 5.5 : extra === 'caucasus' ? 6.3 : 7.3 },
  ];
}

/** Deliberately omit the far fringes: no Pakistan/India or African interior holder. */
function common(at: string, soviet: boolean, unitedYemen: boolean): Step[] {
  return [
    cstep('greece', 350, at), cstep(soviet ? 'soviet-union' : 'russia', 365, at),
    cstep('turkey', 640, at), cstep('persia', 630, at), cstep('afghanistan', 700, at),
    cstep('iraq', 645, at, undefined, at < '1970-01-18' ? neutralBoth : at < '1982-07-30' ? neutralIraq : undefined), cstep('syria', 652, at), cstep('lebanon', 660, at),
    cstep('jordan', 663, at), cstep('egypt', 651, at), cstep('israel', 666, at),
    cstep('saudi-arabia', 670, at, undefined, at < '1970-01-18' ? neutralBoth : at < '1982-07-30' ? neutralIraq : undefined),
    cstep(unitedYemen ? 'yemen' : at < '1962-09-26' ? 'yemen-kingdom' : 'north-yemen', 678, at),
    cstep(at < '1970-08-09' ? 'muscat-oman' : 'oman', 698, at), cstep('cyprus', 352, at),
  ];
}
function gulfIndependent(at: string): Step[] {
  return [cstep('kuwait', 690, at), cstep('bahrain', 692, at), cstep('qatar', 694, at), cstep('uae', 696, at)];
}
function gulfProtected(cut?: GeomSpec): Step[] {
  return [
    ostep('kuwait', 2848364, label('Kuwait (British protection)', '科威特（英国保护）'), cut),
    ostep('bahrain', 2848318, label('Bahrain (British protection)', '巴林（英国保护）')),
    ostep('qatar', 2848319, label('Qatar (British protection)', '卡塔尔（英国保护）')),
    ostep('trucial-states', 2848320, label('Trucial States (British protection)', '休战诸国（英国保护）')),
  ];
}
function sovietRepublics(): Step[] {
  return [
    step('georgia', overlap(country('Georgia'), cs(365)), ['G1', 'G4'], 'Modern NE country outline as approximate Georgian SSR administrative boundary', label('Georgian SSR (USSR; approximate administrative boundary)', '格鲁吉亚苏维埃共和国（苏联；行政边界为近似）')),
    step('armenia', overlap(country('Armenia'), cs(365)), ['G1', 'G4'], 'Modern NE country outline as approximate Armenian SSR administrative boundary', label('Armenian SSR (USSR; approximate administrative boundary)', '亚美尼亚苏维埃共和国（苏联；行政边界为近似）')),
    step('azerbaijan', overlap(country('Azerbaijan'), cs(365)), ['G1', 'G4'], 'Modern NE country outline as approximate Azerbaijan SSR administrative boundary', label('Azerbaijan SSR (USSR; Nagorno-Karabakh autonomous within it; approximate boundary)', '阿塞拜疆苏维埃共和国（苏联；内设纳戈尔诺—卡拉巴赫自治州；边界为近似）')),
  ];
}
function northCyprus(): Step[] {
  return [
    step('northern-cyprus', overlap(cs(352), dispute('N. Cyprus')), ['G1', 'G4'], 'CShapes Cyprus cut along Natural Earth disputed-area line; same method as europe-states', label('Northern Cyprus (recognised only by Türkiye)', '北塞浦路斯（仅土耳其承认）')),
    step('british-empire', cyprusBases, ['G4'], 'Natural Earth sovereign base areas retained by Britain after Cyprus independence', label('Akrotiri and Dhekelia (British sovereign base areas)', '亚克罗提利与德凯利亚（英国主权基地区）')),
  ];
}
function occupied(after1981: boolean, afterOslo: boolean, after2005 = false, after2019 = false): Step[] {
  const result: Step[] = [
    step('palestinian-territory', westBank, ['G1', 'G4'], 'Pre-1967 CShapes West Bank, East Jerusalem removed using Natural Earth', afterOslo
      ? after2005
        ? label('West Bank (Israeli occupation since 1967; Palestinian Authority civil jurisdiction in Areas A/B, about 40%, since 1995; Israel fully controls Area C, about 60%)', '约旦河西岸（1967 年起被以色列占领；1995 年起巴勒斯坦权力机构民事管辖 A、B 区约四成土地，C 区约六成由以色列完全控制）')
        : label('West Bank (Israeli occupation; Palestinian self-rule in Jericho began in May 1994)', '约旦河西岸（以色列占领；1994 年 5 月杰里科开始巴勒斯坦自治）')
      : label('West Bank (Israeli military occupation since 1967)', '约旦河西岸（1967 年起由以色列军事占领）')),
    step('palestinian-territory', oldGaza, ['G1'], 'Pre-1967 CShapes Gaza kept separate from Israel', after2005
      ? label('Gaza (Israel withdrew settlements in 2005; Hamas has governed since 2007; Israeli and Egyptian blockade)', '加沙（2005 年以色列撤出定居点；2007 年起哈马斯管治；以色列与埃及封锁）')
      : afterOslo
        ? label('Gaza (Palestinian self-rule began in May 1994; Israel retained control of settlements and access)', '加沙（1994 年 5 月开始巴勒斯坦自治；以色列仍控制定居点与出入口）')
        : label('Gaza (Israeli military occupation since 1967)', '加沙（1967 年起由以色列军事占领）')),
    step('israel', eastJerusalem, ['G4'], 'Natural Earth East Jerusalem, Jerusalem no-mans-land and Mount Scopus', after1981
      ? label('East Jerusalem (annexed by Israel; UN Security Council Resolution 478 does not recognise the annexation)', '东耶路撒冷（以色列兼并；联合国安理会第 478 号决议不承认）')
      : label('East Jerusalem (Israel extended its administration in 1967; annexation is not internationally recognised)', '东耶路撒冷（1967 年以色列扩展管辖；兼并不获国际承认）')),
  ];
  if (after1981) {
    result.push(
      step('syria', minus(cs(652, '1967-06-08'), dispute('Golan Heights')), ['G1', 'G4'], 'Restore Syrian-controlled eastern Golan and UNDOF strip: pre-1967 Syria minus today Israeli-administered Golan', label('Syria', '叙利亚')),
      step('israel', dispute('Golan Heights'), ['G4'], 'Natural Earth Israeli-administered Golan; excludes UNDOF and Syrian-controlled territory', after2019
        ? label('Golan Heights (annexed by Israel in 1981; UNSC 497 rejects annexation; US recognised it in 2019)', '戈兰高地（以色列 1981 年兼并；安理会第 497 号决议不承认；美国 2019 年承认）')
        : label('Golan Heights (annexed by Israel in 1981; UN Security Council Resolution 497 does not recognise annexation)', '戈兰高地（以色列 1981 年兼并；联合国安理会第 497 号决议不承认）')),
    );
  } else {
    result.push(ostep('israel', 2734970, label('Golan Heights (Israeli occupation; Syrian territory)', '戈兰高地（以色列占领；叙利亚领土）')));
  }
  return result;
}
function independentCaucasus(at: string, contemporaryRecognition: boolean): Step[] {
  return [
    cstep('georgia', 372, at), cstep('armenia', 371, at), cstep('azerbaijan', 373, at), cstep('turkmenistan', 701, at),
    step('abkhazia', overlap(cs(372, at), dispute('Abkhazia')), ['G1', 'G4'], 'Natural Earth current line as approximate 1990s control; same method as europe-states', contemporaryRecognition
      ? label('Abkhazia (breakaway from Georgia; recognised by Russia and a few other states)', '阿布哈兹（脱离格鲁吉亚；仅俄罗斯等少数国家承认）')
      : label("Abkhazia (breakaway from Georgia, recognised by no state in 1994; today's line)", '阿布哈兹（脱离格鲁吉亚，1994 年无任何国家承认；按今天的界线）')),
    step('south-ossetia', overlap(cs(372, at), dispute('South Ossetia')), ['G1', 'G4'], 'Natural Earth current line, larger than actual control in 1994; same method as europe-states', contemporaryRecognition
      ? label('South Ossetia (breakaway from Georgia; recognised by Russia and a few other states)', '南奥塞梯（脱离格鲁吉亚；仅俄罗斯等少数国家承认）')
      : label("South Ossetia (breakaway from Georgia, recognised by no state in 1994; today's line, larger than the area held in 1994)", '南奥塞梯（脱离格鲁吉亚，1994 年无任何国家承认；按今天的界线，大于 1994 年实际控制范围）')),
  ];
}

export function modernFrames(): Keyframe[] {
  const k14: Keyframe = {
    id: 'K14', t: '1914-06-28',
    method: 'CShapes dated sovereign units, audited CC0 OHM protectorates/Asir/Aden/Cyprus, and CC BY Cliopatria Saudi/Shammar/Oman/Qatar supplements. Arabian interior selections are approximate. OHM Kuwait overrides Ottoman geometry. No georeferencing.',
    steps: [
      cstep('ottoman-empire', 640), cstep('qajar', 630), cstep('russian-empire', 365), cstep('greece', 350), cstep('afghanistan', 700),
      cstep('egypt', 651, undefined, label('Egypt (British occupation; nominal Ottoman sovereignty)', '埃及（英国占领；名义上属奥斯曼）')),
      cstep('muscat-oman', 698),
      clio('nejd', 'Third Saudi State', 1913, label('Third Saudi State (Nejd; approximate)', '第三沙特国（内志；范围为近似）')),
      clio('jabal-shammar', 'Emirate of Jabal Shammar', 1905, label('Emirate of Jabal Shammar (Rashidi; approximate)', '沙马尔酋长国（拉希德家族；范围为近似）')),
      clio('imamate-of-oman', 'Imamate of Oman', 1913, label('Imamate of Oman (approximate)', '阿曼伊玛目国（范围为近似）')),
      clio('muscat-oman', 'Sultanate of Muscat and Oman', 1913, label('Sultanate of Muscat and Oman (coastal possessions; approximate)', '马斯喀特与阿曼苏丹国（沿海领地；范围为近似）')),
      clio('qatar', 'Qatar', 1913, label('Qatar (Ottoman garrison; local sheikhdom, before British protection in 1916)', '卡塔尔（奥斯曼驻军与本地酋长统治；1916 年前尚非英国保护国）')),
      ostep('kuwait', 2848364, label('Kuwait (British protection since 1899)', '科威特（1899 年起受英国保护）')),
      ostep('bahrain', 2848318, label('Bahrain (British protection)', '巴林（英国保护）')),
      ostep('trucial-states', 2848320, label('Trucial States (British protection)', '休战诸国（英国保护）')),
      ostep('asir', 2979244), ostep('aden-protectorate', 2921507, label('Aden Protectorate (British protection)', '亚丁保护国（英国保护）')),
      ostep('aden', 2921514, label('Aden Settlement (British)', '亚丁居留地（英国）')),
      ostep('british-empire', 2848136, label('Cyprus (British-administered, Ottoman sovereignty)', '塞浦路斯（英国管治，奥斯曼主权）')),
    ], checks: checks('K14', 'arabia'),
  };
  const k15: Keyframe = {
    id: 'K15', t: '1923-07-24',
    method: 'CShapes units at Lausanne, with Turkey explicitly selected at 1923-10-14 for post-Lausanne borders. Audited CC0 OHM supplements: Transcaucasian SFSR, Arabian kingdoms/protectorates, French mandate states and Aden. Hatay removed from Turkey and assigned to French mandate Syria using OHM 1939 province geometry. Active joint neutral zones omitted from national fills and supplied as dated area layers. No georeferencing.',
    steps: [
      cstep('soviet-union', 365), cstep('greece', 350), cstep('persia', 630), cstep('afghanistan', 700),
      cstep('turkey', 640, '1923-10-14', label('Turkey after Lausanne (CShapes boundary dated 14 October 1923)', '洛桑后的土耳其（采用 CShapes 1923 年 10 月 14 日边界）')),
      cstep('egypt', 651), cstep('iraq', 645, undefined, label('Iraq (British mandate)', '伊拉克（英国委任统治）'), neutralBoth),
      cstep('mandatory-palestine', 665, undefined, label('Palestine (British mandate)', '巴勒斯坦（英国委任统治）')),
      cstep('transjordan', 663, undefined, label('Transjordan (British mandate)', '外约旦（英国委任统治）')),
      cstep('french-mandate', 652, undefined, label('Syria (French mandate)', '叙利亚（法国委任统治）')),
      cstep('french-mandate', 660, undefined, label('Greater Lebanon (French mandate)', '大黎巴嫩（法国委任统治）')),
      cstep('yemen-kingdom', 678), cstep('muscat-oman', 698),
      ostep('transcaucasian-sfsr', 2698094, label('Transcaucasian SFSR (USSR; Nagorno-Karabakh autonomous within Azerbaijan SSR)', '外高加索苏维埃联邦（苏联；纳戈尔诺—卡拉巴赫为阿塞拜疆苏维埃共和国内的自治州）')),
      ostep('hejaz', 2979245, undefined, neutralBoth), ostep('nejd', 2979246, undefined, neutralBoth), ostep('asir', 2979244),
      ...gulfProtected(neutralBoth), ostep('aden-protectorate', 2848485, label('Aden Protectorate (British protection)', '亚丁保护国（英国保护）')),
      ostep('aden', 2921514, label('Aden Settlement (British)', '亚丁居留地（英国）')),
      ostep('british-empire', 2848135, label('Cyprus (British-administered)', '塞浦路斯（英国管治）')),
      ostep('french-mandate', 2863992, label('Syrian Federation (French mandate)', '叙利亚联邦（法国委任统治）')),
      ostep('french-mandate', 2863993, label('State of Damascus (French mandate)', '大马士革国（法国委任统治）')),
      ostep('french-mandate', 2863999, label('State of Aleppo (French mandate)', '阿勒颇国（法国委任统治）')),
      ostep('french-mandate', 2863996, label('Alawite State (French mandate)', '阿拉维国（法国委任统治）')),
      ostep('french-mandate', 2831357, label('Greater Lebanon (French mandate)', '大黎巴嫩（法国委任统治）')),
      ostep('french-mandate', 2979634, label('Alexandretta district (French mandate Syria; transferred to Turkey in 1939)', '亚历山大勒塔区（法国委任统治叙利亚；1939 年归土耳其）')),
    ], checks: checks('K15', 'arabia'),
  };
  const k16: Keyframe = {
    id: 'K16', t: '1949-07-20',
    method: 'CShapes 1949 armistice units: Israel, West Bank under Jordan and Gaza under Egypt. OHM Gulf protectorates, Aden colony/protectorate; Soviet republics use approximate NE administrative outlines inside USSR. Neutral zones excluded from national fills. No georeferencing.',
    steps: [
      ...common('1949-07-20', true, false), ...sovietRepublics(),
      cstep('jordan', 6631, undefined, label('West Bank (Jordanian administration; annexed in 1950 with little international recognition)', '约旦河西岸（约旦管辖；1950 年兼并，只有少数国家承认）')),
      cstep('egypt', 6511, undefined, label('Gaza (Egyptian administration; nominal All-Palestine Government)', '加沙（埃及管辖；名义上的全巴勒斯坦政府）')),
      ...gulfProtected(neutralBoth), ostep('aden-protectorate', 2848485, label('Aden Protectorate (British protection)', '亚丁保护国（英国保护）')),
      ostep('aden', 2848223, label('Aden (British colony)', '亚丁（英国殖民地）')),
      ostep('british-empire', 2801349, label('Cyprus (British colony)', '塞浦路斯（英国殖民地）')),
    ], checks: checks('K16'),
  };
  const k17: Keyframe = {
    id: 'K17', t: '1967-06-11',
    method: 'CShapes post-Six-Day-War units corrected by pre-1967 West Bank/Gaza polygons, Natural Earth East Jerusalem, and audited OHM Golan/Sinai. Palestinian territory remains a separate holder; Sinai and Golan carry Israeli occupation labels. South Arabia is grouped as British federation/protectorate. Soviet republic boundaries are approximate NE administrative outlines. No georeferencing.',
    steps: [
      ...common('1967-06-11', true, false), ...sovietRepublics(),
      cstep('aden', 6801, undefined, label('South Arabia (British federation and protectorate)', '南阿拉伯（英国保护下的联邦与保护国）')),
      cstep('kuwait', 690, undefined, undefined, neutralBoth), ostep('bahrain', 2848318, label('Bahrain (British protection)', '巴林（英国保护）')),
      ostep('qatar', 2848319, label('Qatar (British protection)', '卡塔尔（英国保护）')), ostep('trucial-states', 2848320),
      ...occupied(false, false),
      ostep('israel', 2742225, label('Sinai (Israeli occupation; Egyptian territory)', '西奈（以色列占领；埃及领土）')),
      step('british-empire', cyprusBases, ['G4'], 'Natural Earth British sovereign base areas', label('Akrotiri and Dhekelia (British sovereign base areas)', '亚克罗提利与德凯利亚（英国主权基地区）')),
    ], checks: checks('K17'),
  };
  const k18: Keyframe = {
    id: 'K18', t: '1990-05-22',
    method: 'CShapes on Yemeni unification date; pre-1967 Palestinian polygons retained separately. Post-1974 Golan corrected by pre-1967 Syria minus NE Israeli-administered Golan. NE northern Cyprus; OHM Israeli-controlled South Lebanon (relation valid 1982–1994). Sinai is Egyptian again after final withdrawal in 1982. USSR constituent republic boundaries are approximate NE outlines. No georeferencing.',
    steps: [
      ...common('1990-05-22', true, true), ...gulfIndependent('1990-05-22'), ...sovietRepublics(), ...occupied(true, false), ...northCyprus(),
      ostep('israel', 2863761, label('Southern Lebanon (Israeli-controlled zone)', '南黎巴嫩（以色列控制的地带）')),
    ], checks: checks('K18'),
  };
  const k19: Keyframe = {
    id: 'K19', t: '1994-05-12',
    method: 'CShapes independent South Caucasus states; NE Abkhazia/South Ossetia current outlines used approximately for 1994. Audited OHM Artsakh 1994–2020, year precision with unspecified cartographic source; approximate. Kurdish control shown approximately by three NE Iraqi provinces. Palestinian self-rule labelled for May 1994 without importing unlicensed Oslo polygons. No georeferencing.',
    steps: [
      ...common('1994-05-12', false, true), ...gulfIndependent('1994-05-12'), ...independentCaucasus('1994-05-12', false), ...occupied(true, true), ...northCyprus(),
      ostep('israel', 2863761, label('Southern Lebanon (Israeli-controlled zone)', '南黎巴嫩（以色列控制的地带）')),
      ostep('artsakh', 2748556, label('Nagorno-Karabakh (Armenian authorities, self-styled Artsakh; no UN member recognises it; internationally recognised as Azerbaijan; approximate)', '纳戈尔诺—卡拉巴赫（亚美尼亚族当局控制，自称阿尔察赫；无联合国会员国承认，国际上承认属阿塞拜疆；范围为近似）')),
      step('kurdistan-region', overlap(cs(645), kurdistan), ['G1', 'G4'], 'NE Dihok, Arbil and As-Sulaymaniyah administrative provinces as approximate Kurdish control; actual front line differs', label('Kurdish-controlled northern Iraq (approximate: control lines differ from province boundaries)', '伊拉克北部库尔德控制区（边界为近似：实际控制线与省界不完全一致）')),
    ], checks: checks('K19', 'caucasus'),
  };
  const westBank1994=k19.steps.find(s=>s.holder==='palestinian-territory'&&s.note.startsWith('Pre-1967 CShapes West Bank'))!;
  westBank1994.label=label('West Bank (Israeli occupation; Gaza–Jericho self-rule agreement signed in May 1994)', '约旦河西岸（以色列占领；1994年5月签署加沙—杰里科自治协议）');
  return [k14, k15, k16, k17, k18, k19];
}
