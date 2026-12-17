export const LOCAL_PLANS_KEY = "tanim_local_plans_v1";

export type ObservationTuple = [
  kind: "area" | "production" | "price",
  commodity: string,
  source: string,
  year: number,
  period: number,
  value: number | null,
];

export type StaticBundle = {
  meta: {
    version: string;
    sha256?: string;
    retrieved: string;
    coverage?: Record<string, number>;
    sources?: Record<string, string>;
  };
  crops: {
    id: string;
    en: string;
    tl: string;
    scientific: string;
    indicators: string;
  }[];
  places: {
    id: string;
    name: string;
    region: string;
    parent: string;
  }[];
  areas: {
    id: string;
    name: string;
    level: "region" | "province";
  }[];
  coverage: { geo: string; crop: string }[];
  observations: Record<string, ObservationTuple[]>;
};

export type StoredPlan = {
  id: number;
  place: string;
  quarter: string;
  crop: string;
  units: number;
  member: string;
};

type PlanInput = {
  place: string;
  quarter: string;
  crop: string;
  area: number;
};

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function change(
  value: number | null,
  prev: number | null | undefined,
): number | null {
  if (value !== null && prev) {
    return round2((value / prev - 1) * 100);
  }
  return null;
}

function inclusiveQuartiles(sorted: number[]): [number, number, number] {
  const ld = sorted.length - 1;
  const at = (i: number) => {
    const pos = i * ld;
    const j = Math.floor(pos / 4);
    const delta = pos % 4;
    if (delta === 0) return sorted[j];
    return (sorted[j] * (4 - delta) + sorted[j + 1] * delta) / 4;
  };
  return [at(1), at(2), at(3)];
}

function median(nums: number[]): number {
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function quarters(now = new Date()): string[] {
  const start = now.getFullYear() * 4 + Math.floor(now.getMonth() / 3);
  return Array.from({ length: 8 }, (_, k) => {
    const i = start + k;
    return `Q${(i % 4) + 1} ${Math.floor(i / 4)}`;
  });
}

export function profile(
  bundle: StaticBundle,
  geo: string,
  crop: string,
  q: number,
) {
  const rows = bundle.observations[`${geo}|${crop}`] ?? [];
  const seriesMap = new Map<
    string,
    {
      kind: "area" | "production" | "price";
      name: string;
      source: string;
      points: Map<string, number | null>;
      entries: { year: number; period: number; value: number | null }[];
    }
  >();

  for (const [kind, commodity, source, year, period, value] of rows) {
    const key = `${kind}\0${commodity}\0${source}`;
    let group = seriesMap.get(key);
    if (!group) {
      group = {
        kind,
        name: commodity,
        source,
        points: new Map(),
        entries: [],
      };
      seriesMap.set(key, group);
    }
    group.points.set(`${year}:${period}`, value);
    group.entries.push({ year, period, value });
  }

  const output = [];
  for (const { kind, name, source, points, entries } of seriesMap.values()) {
    const price = kind === "price";
    const periods = price ? [q * 3 - 2, q * 3 - 1, q * 3] : [q];
    const yearSet = new Set<number>();
    for (const e of entries) {
      if (periods.includes(e.period) && (!price || e.year >= 2024)) {
        yearSet.add(e.year);
      }
    }
    const years = [...yearSet].sort((a, b) => a - b);

    const history: {
      year: number;
      value: number | null;
      cells: (number | null)[];
      change: number | null;
    }[] = [];
    const values = new Map<number, number | null>();
    const shares: number[] = [];

    for (const y of years) {
      const cells = periods.map((n) => points.get(`${y}:${n}`) ?? null);
      const complete = cells.every((x) => x !== null && (!price || x > 0));
      const value = complete
        ? round2(
            cells.reduce<number>((sum, x) => sum + (x as number), 0) /
              cells.length,
          )
        : null;
      values.set(y, value);

      const annual = [1, 2, 3, 4].map((i) => points.get(`${y}:${i}`) ?? null);
      if (kind === "production" && annual.every((x) => x !== null)) {
        const annualSum = (annual as number[]).reduce((sum, x) => sum + x, 0);
        if (annualSum > 0 && value !== null) {
          shares.push(round2((100 * value) / annualSum));
        }
      }

      history.push({
        year: y,
        value,
        cells,
        change: change(value, values.get(y - 1)),
      });
    }

    const usable = history.filter((h) => h.value !== null).slice(-5);
    const nums = usable.map((h) => h.value as number);
    let stats: Record<string, number | null> = {};
    if (nums.length >= 3) {
      const sorted = [...nums].sort((a, b) => a - b);
      const [lo, mid, hi] = inclusiveQuartiles(sorted);
      stats = {
        median: round2(mid),
        low: sorted[0],
        high: sorted[sorted.length - 1],
        variability: mid ? round2((100 * (hi - lo)) / mid) : null,
      };
    }

    let latest: {
      year: number;
      month: number;
      value: number;
      change: number | null;
    } | null = null;
    if (price) {
      const desc = [...entries].sort((a, b) =>
        b.year !== a.year ? b.year - a.year : b.period - a.period,
      );
      for (const { year: y, period: n, value: v } of desc) {
        if (y >= 2024 && v !== null && v > 0) {
          latest = {
            year: y,
            month: n,
            value: v,
            change: y > 2024 ? change(v, points.get(`${y - 1}:${n}`)) : null,
          };
          break;
        }
      }
    }

    const hasPartial = history.some((h) =>
      h.cells.some((x) => x !== null && (!price || x > 0)),
    );
    output.push({
      kind,
      name,
      source,
      history,
      stats,
      latest,
      share: shares.length >= 3 ? median(shares.slice(-5)) : null,
      status:
        Object.keys(stats).length > 0
          ? "available"
          : hasPartial
            ? "partial"
            : "no_data",
    });
  }

  return output;
}

export function history(
  bundle: StaticBundle,
  geo: string,
  crop: string,
  q: number,
) {
  const area = bundle.areas.find((a) => a.id === geo);
  if (!area) throw "validation";
  return {
    id: area.id,
    name: area.name,
    level: area.level,
    series: profile(bundle, geo, crop, q),
    q,
    version: bundle.meta.version,
    retrieved: bundle.meta.retrieved,
  };
}

function readPlans(): StoredPlan[] {
  try {
    const raw = localStorage.getItem(LOCAL_PLANS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (p): p is StoredPlan =>
        p != null &&
        Number.isSafeInteger(p.id) &&
        p.id > 0 &&
        typeof p.place === "string" &&
        typeof p.quarter === "string" &&
        typeof p.crop === "string" &&
        Number.isSafeInteger(p.units) &&
        p.units >= 1 &&
        p.units <= 500 &&
        typeof p.member === "string",
    );
  } catch {
    return [];
  }
}

function writePlans(plans: StoredPlan[]): void {
  try {
    localStorage.setItem(LOCAL_PLANS_KEY, JSON.stringify(plans));
  } catch {
    throw "unavailable";
  }
}

function validatePlan(
  bundle: StaticBundle,
  body: unknown,
  validQuarters: string[],
): PlanInput {
  if (!body || typeof body !== "object") throw "validation";
  const p = body as Record<string, unknown>;
  if (
    typeof p.place !== "string" ||
    typeof p.quarter !== "string" ||
    typeof p.crop !== "string" ||
    typeof p.area !== "number" ||
    !Number.isFinite(p.area)
  ) {
    throw "validation";
  }
  const units = Math.round(p.area * 10);
  if (
    units < 1 ||
    units > 500 ||
    Math.abs(p.area * 10 - units) > 1e-9 ||
    !bundle.crops.some((c) => c.id === p.crop) ||
    !bundle.places.some((pl) => pl.id === p.place) ||
    !validQuarters.includes(p.quarter)
  ) {
    throw "validation";
  }
  return {
    place: p.place,
    quarter: p.quarter,
    crop: p.crop,
    area: p.area,
  };
}

export function createStaticApi(
  loadBundle: () => Promise<StaticBundle>,
  loadGeometry: () => Promise<unknown>,
  now: () => Date = () => new Date(),
) {
  return async function handleStaticApi(
    path: string,
    method = "GET",
    body?: unknown,
  ): Promise<unknown> {
    const [route, query = ""] = path.split("?");
    const params = new URLSearchParams(query);

    if (route === "health") {
      return { status: "ok" };
    }
    if (route === "map-geometry") {
      return loadGeometry();
    }

    const bundle = await loadBundle();
    const validQuarters = quarters(now());

    if (route === "datasets") {
      return bundle.meta;
    }
    if (route === "planning-options") {
      return {
        quarters: validQuarters,
        version: bundle.meta.version,
        retrieved: bundle.meta.retrieved,
      };
    }
    if (route === "crops") {
      return bundle.crops;
    }
    if (route.startsWith("crops/")) {
      const cropId = decodeURIComponent(route.slice("crops/".length));
      if (!bundle.crops.some((c) => c.id === cropId)) {
        throw "validation";
      }
      const geo = params.get("geo") ?? "province_1401100000";
      const qRaw = params.get("q");
      const q = qRaw === null ? 1 : Number(qRaw);
      if (!Number.isInteger(q) || q < 1 || q > 4) {
        throw "validation";
      }
      return history(bundle, geo, cropId, q);
    }
    if (route === "geographies") {
      const q = (params.get("q") ?? "").toLowerCase();
      return {
        places: q
          ? bundle.places.filter((p) => p.name.toLowerCase().includes(q))
          : bundle.places,
        areas: bundle.areas.map(({ id, name }) => ({ id, name })),
        coverage: bundle.coverage,
      };
    }
    if (route === "supply-map") {
      const crop = params.get("crop") ?? "purple_yam";
      const quarter = params.get("quarter") || validQuarters[0];
      if (
        !bundle.crops.some((c) => c.id === crop) ||
        !validQuarters.includes(quarter)
      ) {
        throw "validation";
      }
      const q = Number(quarter[1]);
      const placeRegion = new Map(bundle.places.map((p) => [p.id, p.region]));
      const plans = readPlans();
      const regionUnits = new Map<string, number>();
      for (const plan of plans) {
        if (plan.crop !== crop || plan.quarter !== quarter) continue;
        const reg = placeRegion.get(plan.place);
        if (reg) {
          regionUnits.set(reg, (regionUnits.get(reg) ?? 0) + plan.units);
        }
      }
      const regions = bundle.areas
        .filter((a) => a.level === "region")
        .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
        .map((r) => ({
          ...history(bundle, r.id, crop, q),
          local: (regionUnits.get(r.id) ?? 0) / 10,
        }));
      return { regions };
    }
    if (route === "analysis" && method === "POST") {
      const plan = validatePlan(bundle, body, validQuarters);
      const placeObj = bundle.places.find((p) => p.id === plan.place);
      if (!placeObj) throw "validation";
      const geo = placeObj.parent;
      const q = Number(plan.quarter[1]);
      const totals = new Map<string, number>();
      for (const p of readPlans()) {
        if (p.place === plan.place && p.quarter === plan.quarter) {
          totals.set(p.crop, (totals.get(p.crop) ?? 0) + p.units);
        }
      }
      const currentUnits = totals.get(plan.crop) ?? 0;
      const prefix = `${geo}|`;
      const otherCrops = Object.keys(bundle.observations)
        .filter(
          (k) =>
            k.startsWith(prefix) &&
            bundle.observations[k].length > 0 &&
            k.slice(prefix.length) !== plan.crop,
        )
        .map((k) => k.slice(prefix.length))
        .sort();

      const comparisons: {
        crop: string;
        name: string;
        area: number;
        price: number | null;
        variation: number | null;
        production: number | null;
      }[] = [];

      for (const crop of otherCrops) {
        const data = profile(bundle, geo, crop, q);
        const production =
          data.find((x) => x.kind === "production")?.stats.median ?? null;
        for (const x of data) {
          if (x.kind === "price" && (production !== null || x.latest !== null)) {
            comparisons.push({
              crop,
              name: x.name,
              area: (totals.get(crop) ?? 0) / 10,
              price: x.stats.median ?? null,
              variation: x.stats.variability ?? null,
              production,
            });
          }
        }
      }

      return {
        ...history(bundle, geo, plan.crop, q),
        current: currentUnits / 10,
        projected: (currentUnits + Math.round(plan.area * 10)) / 10,
        comparisons,
      };
    }
    if (route === "plans") {
      if (method === "POST") {
        const plan = validatePlan(bundle, body, validQuarters);
        const plans = readPlans();
        const nextId = plans.reduce((max, p) => Math.max(max, p.id), 0) + 1;
        plans.push({
          id: nextId,
          place: plan.place,
          quarter: plan.quarter,
          crop: plan.crop,
          units: Math.round(plan.area * 10),
          member: "local",
        });
        writePlans(plans);
        return { data_kind: "local", id: nextId };
      }
      const plans = readPlans()
        .sort((a, b) => b.id - a.id)
        .map(({ id, place, quarter, crop, units, member }) => ({
          id,
          place,
          quarter,
          crop,
          area: units / 10,
          member,
        }));
      return { data_kind: "local", plans };
    }
    if (route.startsWith("plans/") && method === "DELETE") {
      const id = Number(route.slice("plans/".length));
      if (!Number.isSafeInteger(id) || id <= 0) throw "validation";
      const plans = readPlans();
      const next = plans.filter((p) => p.id !== id);
      if (next.length === plans.length) throw "validation";
      writePlans(next);
      return { data_kind: "local", deleted: id };
    }
    if (route === "cooperative/summary") {
      const grouped = new Map<
        string,
        { place: string; quarter: string; crop: string; units: number; n: number }
      >();
      for (const p of readPlans()) {
        const key = `${p.place}\0${p.quarter}\0${p.crop}`;
        const g = grouped.get(key);
        if (g) {
          g.units += p.units;
          g.n += 1;
        } else {
          grouped.set(key, {
            place: p.place,
            quarter: p.quarter,
            crop: p.crop,
            units: p.units,
            n: 1,
          });
        }
      }
      const groups = [...grouped.values()].map(
        ({ place, quarter, crop, units, n }) => ({
          place,
          quarter,
          crop,
          area: units / 10,
          n,
        }),
      );
      return {
        data_kind: "local",
        groups,
        plans: groups.reduce((sum, g) => sum + g.n, 0),
        area:
          Math.round(
            groups.reduce((sum, g) => sum + g.area, 0) * 10 + Number.EPSILON,
          ) / 10,
      };
    }

    throw "validation";
  };
}

let bundlePromise: Promise<StaticBundle> | null = null;

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw "network";
  return (await res.json()) as T;
}

const defaultStaticApi = createStaticApi(
  () => {
    if (!bundlePromise) {
      bundlePromise = fetchJson<StaticBundle>("./static-data/bundle.json").catch(
        (err) => {
          bundlePromise = null;
          throw err;
        },
      );
    }
    return bundlePromise;
  },
  () => fetchJson("./static-data/luzon-regions.display.geojson"),
);

export function staticApi(
  path: string,
  method = "GET",
  body?: unknown,
): Promise<unknown> {
  return defaultStaticApi(path, method, body);
}
