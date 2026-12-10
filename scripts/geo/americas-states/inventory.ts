/**
 * Step 0 (docs/91-americas-map-sources.md §1.1, §4): inventory of the Cliopatria
 * release against the Cliopatria keyframes of keyframes.json, and the extract
 * compose.ts reads.
 *
 *   pnpm tsx scripts/geo/americas-states/inventory.ts
 *
 * Input: raw/cliopatria/cliopatria.geojson, unzipped from cliopatria.geojson.zip
 * of release v0.2.2 (SHA-256 in SOURCES-GEO.md). README: data "for any year …
 * can be obtained finding the row … where the year of interest is between the
 * row's FromYear and ToYear, inclusive."
 *
 * Output:
 * - work/inventory.json and work/inventory-table.md (copied into INVENTORY.md):
 *   per frame and holder, the records matched (name, FromYear–ToYear, Area).
 * - raw/cliopatria-subset.geojson: one feature per matched record, tagged
 *   `{ frame, holder, src }` for compose.ts's `geojson` selector; geometry unchanged.
 * - raw/check-K#.geojson: the raw records of one frame (with `name`), drawn
 *   beside the product by check.ts.
 * Each feature is also tagged `step` (`<frame>/<holder index>`) and `role`
 * (`from`, or `minus` for a holder's `minusNames`); a holder's `year` /
 * `minusYear` reads the records of that year instead of the frame year.
 * A frame year outside every record of a name falls back to the nearest record
 * of that name within 50 years (the table says which); none within 50 years
 * fails the run.
 */
import { readFileSync, writeFileSync } from "node:fs";
import type { Feature, FeatureCollection } from "geojson";
import { writeJson } from "../lib/common";

const DIR = "scripts/geo/americas-states";
const RAW = `${DIR}/raw/cliopatria/cliopatria.geojson`;

interface Holder {
  holder: string;
  names?: string[];
  year?: number;
  minusNames?: string[];
  minusYear?: number;
}
interface Frame {
  id: string;
  t: string;
  holders?: Holder[];
}
const plan = JSON.parse(readFileSync(`${DIR}/keyframes.json`, "utf8")) as {
  release: string;
  frames: Frame[];
};

interface Props {
  Name: string;
  FromYear: number;
  ToYear: number;
  Area: number;
  MemberOf: string;
  Wikidata: string;
}
const all = JSON.parse(readFileSync(RAW, "utf8")) as FeatureCollection;
const recs = all.features.filter((f) => f.geometry) as Feature<
  NonNullable<Feature["geometry"]>,
  Props
>[];
const srcOf = (p: Props) =>
  `Cliopatria ${plan.release}: ${p.Name} ${p.FromYear}–${p.ToYear}`;

const subset: Feature[] = [];
const frames: unknown[] = [];
const table = [
  "| K | year | holder | Cliopatria record (FromYear–ToYear, km²) | covers the year? |",
  "|---|---|---|---|---|",
];
let missing = 0;
for (const f of plan.frames.filter((x) => x.holders?.length)) {
  const frameYear = Number(f.t.slice(0, f.t.startsWith("-") ? 5 : 4));
  const holders: unknown[] = [];
  for (const [index, h] of f.holders!.entries()) {
    const rows: unknown[] = [];
    const wanted: [string, number, "from" | "minus"][] = [
      ...(h.names ?? []).map((n): [string, number, "from"] => [
        n,
        h.year ?? frameYear,
        "from",
      ]),
      ...(h.minusNames ?? []).map((n): [string, number, "minus"] => [
        n,
        h.minusYear ?? h.year ?? frameYear,
        "minus",
      ]),
    ];
    for (const [name, y, role] of wanted) {
      const cands = recs.filter((r) => r.properties.Name === name);
      let hit = cands.filter(
        (r) => r.properties.FromYear <= y && y <= r.properties.ToYear,
      );
      let note = "record covers the year";
      if (!hit.length) {
        const near = cands
          .map((r) => ({
            r,
            d: Math.min(
              Math.abs(r.properties.FromYear - y),
              Math.abs(r.properties.ToYear - y),
            ),
          }))
          .filter((x) => x.d <= 50)
          .sort((a, b) => a.d - b.d);
        if (!near.length) {
          missing++;
          note = "NO RECORD within 50 years";
        } else {
          const best = near[0]!.r.properties;
          hit = cands.filter(
            (r) =>
              r.properties.FromYear === best.FromYear &&
              r.properties.ToYear === best.ToYear,
          );
          note = `no record covers ${y}; nearest within 50 years: ${best.FromYear}–${best.ToYear}`;
        }
      }
      for (const r of hit)
        subset.push({
          type: "Feature",
          geometry: r.geometry,
          properties: {
            frame: f.id,
            holder: h.holder,
            step: `${f.id}/${index}`,
            role,
            src: srcOf(r.properties),
            name: r.properties.Name,
          },
        });
      if (y !== frameYear)
        note = `${note} (holder reads ${y}${role === "minus" ? ", subtracted" : ""})`;
      else if (role === "minus") note = `${note} (subtracted)`;
      rows.push({
        name,
        role,
        note,
        records: hit.map((r) => ({
          from: r.properties.FromYear,
          to: r.properties.ToYear,
          areaKm2: Math.round(r.properties.Area),
          wikidata: r.properties.Wikidata || null,
        })),
      });
      const desc = hit
        .map(
          (r) =>
            `${r.properties.Name} ${r.properties.FromYear}–${r.properties.ToYear}, ${Math.round(r.properties.Area).toLocaleString("en")}`,
        )
        .join("; ");
      table.push(
        `| ${f.id} | ${frameYear} | \`${h.holder}\`${role === "minus" ? " −" : ""} | ${desc || name} | ${note} |`,
      );
    }
    holders.push({ holder: h.holder, rows });
  }
  frames.push({ id: f.id, t: f.t, holders });
}

writeJson(
  `${DIR}/work/inventory.json`,
  { release: plan.release, records: recs.length, frames },
  true,
);
writeFileSync(`${DIR}/work/inventory-table.md`, `${table.join("\n")}\n`);
writeJson(`${DIR}/raw/cliopatria-subset.geojson`, {
  type: "FeatureCollection",
  features: subset,
});
for (const f of plan.frames.filter((x) => x.holders?.length))
  writeJson(`${DIR}/raw/check-${f.id}.geojson`, {
    type: "FeatureCollection",
    features: subset.filter(
      (x) => x.properties?.frame === f.id && x.properties?.role === "from",
    ),
  });
console.log(
  `${recs.length} Cliopatria records; ${subset.length} frame features`,
);
console.log(table.join("\n"));
if (missing) {
  console.error(`${missing} name(s) without a record within 50 years`);
  process.exit(1);
}
