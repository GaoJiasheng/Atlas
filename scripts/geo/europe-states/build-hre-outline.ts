/**
 * The outer border of the Holy Roman Empire from the Peace of Westphalia to
 * its end (1806-08-06) as a dated line layer (docs/85 decision 9, §4.0
 * `hre-outline`): public/geo/europe-states-hre-outline.json, drawn dashed
 * (`certainty: approximate` on the topic.yaml layer) over the frames of 1648,
 * 1763 and 1789, where Cliopatria gives the Empire's largest states and one
 * "other states" holder but no outline of the Empire itself. Before 1648 the
 * Empire is one coloured holder (decision 9); after 1806 there is no line.
 *
 *   pnpm tsx scripts/geo/lib/ohm-export.ts --topic europe-states   # work/ohm-k7, ohm-hre1763, ohm-hre1789
 *   pnpm tsx scripts/geo/europe-states/build-hre-outline.ts
 *
 * Geometry: OpenHistoricalMap relations "Holy Roman Empire" (CC0, no
 * `license` or `source` tag), boundary as lines, simplified at 1.5 km (as the
 * control frames' focus box). The parts that run along the sea are removed
 * (within 5 km of the sea of the basemap land, Natural Earth 1:50m), so only
 * the land border is drawn and the coast stays the basemap's one line.
 */
import { readFileSync, statSync, writeFileSync } from "node:fs";
import type { Feature, FeatureCollection } from "geojson";
import { mapshaper, mapshaperApi } from "../lib/common";

const FILE = "europe-states-hre-outline";
const decimal = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number) as [number, number, number];
  const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const start = Date.UTC(y, 0, 1);
  return y + (Date.UTC(y, m - 1, d) - start) / ((leap ? 366 : 365) * 86400000);
};
/**
 * One OHM relation per control frame that draws the Empire's largest states
 * and an "other states" holder (K7 1648, K8 1763, K9 1789), each shown from
 * its frame date to the next frame or to the Empire's end (1806-08-06), so the
 * outline always matches the coloured frame on screen and disappears with the
 * Empire. Relation dates (OHM): r2831515 1648-10-24 – 1659-11-07,
 * r2815362 1742-07-28 – 1766-02-23, r2815272 1787 – 1797-10-17.
 */
const VERSIONS = [
  { rel: 2831515, set: "k7", from: "1648-10-24", to: "1763-02-10" },
  { rel: 2815362, set: "hre1763", from: "1763-02-10", to: "1789-07-14" },
  { rel: 2815272, set: "hre1789", from: "1789-07-14", to: "1806-08-06" },
];
const BOX = [-6, 36, 30, 60] as const;

const land = JSON.parse(
  readFileSync("public/geo/land-50m.json", "utf8"),
) as FeatureCollection;
const [w, s, e, n] = BOX;
const box: FeatureCollection = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: {},
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [w, s],
            [e, s],
            [e, n],
            [w, n],
            [w, s],
          ],
        ],
      },
    },
  ],
};
const landBox = await mapshaper(
  "-i a.json b.json combine-files -clip target=a b",
  { a: land, b: box },
);
const sea = await mapshaper(
  "-i a.json b.json combine-files -erase target=a b",
  { a: box, b: landBox },
);
const seaBuf = await mapshaper("-i a.json -buffer radius=5km", { a: sea });

const features: Feature[] = [];
for (const v of VERSIONS) {
  const ohm = JSON.parse(
    readFileSync(`scripts/geo/europe-states/work/ohm-${v.set}.geojson`, "utf8"),
  ) as FeatureCollection;
  const hre: FeatureCollection = {
    type: "FeatureCollection",
    features: ohm.features.filter((f) => f.properties?.ohm === v.rel),
  };
  if (!hre.features.length)
    throw new Error(
      `work/ohm-${v.set}.geojson has no relation ${v.rel}: run ohm-export.ts`,
    );
  const lines = await mapshaper(
    "-i a.json -simplify interval=1500 keep-shapes -lines",
    { a: hre },
  );
  const inland = await mapshaper(
    "-i a.json b.json combine-files -erase target=a b",
    { a: lines, b: seaBuf },
  );
  for (const f of inland.features.filter((x) => x.geometry))
    features.push({
      type: "Feature",
      properties: {
        f: Math.round(decimal(v.from) * 100) / 100,
        u: Math.round(decimal(v.to) * 100) / 100,
        src: "G5",
      },
      geometry: f.geometry,
    });
}
const out = await mapshaperApi().applyCommands(
  `-i lines.json name=${FILE} -o ${FILE}.json format=topojson quantization=100000`,
  { "lines.json": { type: "FeatureCollection", features } },
);
writeFileSync(`public/geo/${FILE}.json`, out[`${FILE}.json`]!.toString());
const kb = statSync(`public/geo/${FILE}.json`).size / 1024;
console.log(
  `public/geo/${FILE}.json: ${features.length} line feature(s), ${kb.toFixed(0)} KB, ${VERSIONS.map((v) => `r${v.rel} [${v.from}, ${v.to})`).join(", ")}`,
);
if (kb > 150) throw new Error(`${FILE} over 150 KB`);
