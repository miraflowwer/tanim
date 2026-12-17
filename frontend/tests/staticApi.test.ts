import { beforeEach, describe, expect, test, vi } from "vitest";
import { accepts } from "../src/shared/schemas";
import {
  createStaticApi,
  LOCAL_PLANS_KEY,
  quarters,
  type StaticBundle,
} from "../src/shared/staticApi";

function makeMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
    clear: () => store.clear(),
  };
}

function makeBundle(): StaticBundle {
  return {
    meta: {
      version: "v-test",
      retrieved: "2026-12-18",
    },
    crops: [
      {
        id: "purple_yam",
        en: "Purple yam",
        tl: "Ube",
        scientific: "Dioscorea alata",
        indicators: "area,price,production",
      },
      {
        id: "tomato",
        en: "Tomato",
        tl: "Kamatis",
        scientific: "Solanum lycopersicum",
        indicators: "price,production",
      },
      {
        id: "garlic",
        en: "Garlic",
        tl: "Bawang",
        scientific: "Allium sativum",
        indicators: "price",
      },
    ],
    places: [
      {
        id: "mun_1401110000",
        name: "Atok, Benguet",
        region: "region_1400000000",
        parent: "province_1401100000",
      },
      {
        id: "mun_0304900000",
        name: "Cabanatuan, Nueva Ecija",
        region: "region_0300000000",
        parent: "province_0304900000",
      },
    ],
    areas: [
      {
        id: "region_0300000000",
        name: "Region III (Central Luzon)",
        level: "region",
      },
      {
        id: "region_1400000000",
        name: "Cordillera Administrative Region (CAR)",
        level: "region",
      },
      {
        id: "province_1401100000",
        name: "Benguet",
        level: "province",
      },
    ],
    coverage: [
      { geo: "province_1401100000", crop: "purple_yam" },
      { geo: "province_1401100000", crop: "tomato" },
    ],
    observations: {
      "province_1401100000|purple_yam": [
        // Production for Q1 across 4 years + annual quarters for share calculation
        ["production", "Ubi [Greater yam]", "PSA", 2022, 1, 100],
        ["production", "Ubi [Greater yam]", "PSA", 2022, 2, 100],
        ["production", "Ubi [Greater yam]", "PSA", 2022, 3, 100],
        ["production", "Ubi [Greater yam]", "PSA", 2022, 4, 100],
        ["production", "Ubi [Greater yam]", "PSA", 2023, 1, 120],
        ["production", "Ubi [Greater yam]", "PSA", 2023, 2, 80],
        ["production", "Ubi [Greater yam]", "PSA", 2023, 3, 100],
        ["production", "Ubi [Greater yam]", "PSA", 2023, 4, 100],
        ["production", "Ubi [Greater yam]", "PSA", 2024, 1, 140],
        ["production", "Ubi [Greater yam]", "PSA", 2024, 2, 60],
        ["production", "Ubi [Greater yam]", "PSA", 2024, 3, 100],
        ["production", "Ubi [Greater yam]", "PSA", 2024, 4, 100],
        ["production", "Ubi [Greater yam]", "PSA", 2025, 1, 160],
        ["production", "Ubi [Greater yam]", "PSA", 2025, 2, 40],
        ["production", "Ubi [Greater yam]", "PSA", 2025, 3, 100],
        ["production", "Ubi [Greater yam]", "PSA", 2025, 4, 100],
        // Price: pre-2024 rows must be ignored; 2024..2026 Q1 (months 1..3)
        ["price", "Ubi [Greater yam]", "PSA", 2023, 1, 40],
        ["price", "Ubi [Greater yam]", "PSA", 2024, 1, 60],
        ["price", "Ubi [Greater yam]", "PSA", 2024, 2, 60],
        ["price", "Ubi [Greater yam]", "PSA", 2024, 3, 60],
        ["price", "Ubi [Greater yam]", "PSA", 2025, 1, 70],
        ["price", "Ubi [Greater yam]", "PSA", 2025, 2, 70],
        ["price", "Ubi [Greater yam]", "PSA", 2025, 3, 70],
        ["price", "Ubi [Greater yam]", "PSA", 2026, 1, 80],
        ["price", "Ubi [Greater yam]", "PSA", 2026, 2, 80],
        ["price", "Ubi [Greater yam]", "PSA", 2026, 3, 80],
      ],
      "province_1401100000|tomato": [
        ["production", "Tomato", "PSA", 2023, 1, 50],
        ["production", "Tomato", "PSA", 2024, 1, 60],
        ["production", "Tomato", "PSA", 2025, 1, 70],
        ["price", "Tomato", "PSA", 2024, 1, 30],
        ["price", "Tomato", "PSA", 2024, 2, 30],
        ["price", "Tomato", "PSA", 2024, 3, 30],
        ["price", "Tomato", "PSA", 2025, 1, 40],
        ["price", "Tomato", "PSA", 2025, 2, 40],
        ["price", "Tomato", "PSA", 2025, 3, 40],
        ["price", "Tomato", "PSA", 2026, 1, 50],
        ["price", "Tomato", "PSA", 2026, 2, 50],
        ["price", "Tomato", "PSA", 2026, 3, 50],
      ],
      "province_1401100000|garlic": [
        // Partial price only (only 2 months in 2024, no 3-year stats)
        ["price", "Garlic, dried bulb", "PSA", 2024, 1, 120],
        ["price", "Garlic, dried bulb", "PSA", 2024, 2, null],
        ["price", "Garlic, dried bulb", "PSA", 2024, 3, 130],
      ],
      "region_1400000000|purple_yam": [
        ["production", "Ubi [Greater yam]", "PSA", 2023, 1, 200],
        ["production", "Ubi [Greater yam]", "PSA", 2024, 1, 220],
        ["production", "Ubi [Greater yam]", "PSA", 2025, 1, 240],
      ],
      "region_0300000000|purple_yam": [
        ["production", "Ubi [Greater yam]", "PSA", 2024, 1, null],
      ],
    },
  };
}

const sampleGeojson = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: { geography_id: "region_1400000000" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [120, 16],
            [121, 16],
            [121, 17],
            [120, 16],
          ],
        ],
      },
    },
  ],
};

describe("staticApi", () => {
  const fixedNow = new Date("2026-12-18T00:00:00Z");
  const api = createStaticApi(
    async () => makeBundle(),
    async () => sampleGeojson,
    () => fixedNow,
  );

  beforeEach(() => {
    vi.stubGlobal("localStorage", makeMemoryStorage());
  });

  test("quarters and catalog endpoints match schemas", async () => {
    expect(quarters(fixedNow)).toEqual([
      "Q4 2026",
      "Q1 2027",
      "Q2 2027",
      "Q3 2027",
      "Q4 2027",
      "Q1 2028",
      "Q2 2028",
      "Q3 2028",
    ]);

    const health = await api("health");
    expect(accepts("health", health, "GET")).toBe(true);

    const options = await api("planning-options");
    expect(accepts("planning-options", options, "GET")).toBeTruthy();

    const crops = await api("crops");
    expect(accepts("crops", crops, "GET")).toBeTruthy();

    const geos = (await api("geographies?q=atok")) as {
      places: { id: string }[];
      areas: { id: string }[];
    };
    expect(geos.places.map((p) => p.id)).toEqual(["mun_1401110000"]);
    expect(accepts("geographies", geos, "GET")).toBeTruthy();

    const geometry = await api("map-geometry");
    expect(accepts("map-geometry", geometry, "GET")).toBeTruthy();
  });

  test("seasonality profile computes inclusive quartiles, shares, and 2024+ price rules", async () => {
    const detail = (await api(
      "crops/purple_yam?geo=province_1401100000&q=1",
    )) as {
      series: {
        kind: string;
        history: { year: number; value: number | null; change: number | null }[];
        stats: {
          median?: number;
          low?: number;
          high?: number;
          variability?: number;
        };
        latest: {
          year: number;
          month: number;
          value: number;
          change: number | null;
        } | null;
        share: number | null;
        status: string;
      }[];
    };
    expect(accepts("crops/purple_yam", detail, "GET")).toBe(true);

    const prod = detail.series.find((s) => s.kind === "production")!;
    // nums = [100, 120, 140, 160] -> inclusive quartiles: lo=115, mid=130, hi=145
    // variability = round(100 * (145 - 115) / 130, 2) = 23.08
    expect(prod.stats).toEqual({
      median: 130,
      low: 100,
      high: 160,
      variability: 23.08,
    });
    // shares = [25, 30, 35, 40] -> median = 32.5
    expect(prod.share).toBe(32.5);
    expect(prod.status).toBe("available");
    expect(prod.history[1].change).toBe(20);

    const price = detail.series.find((s) => s.kind === "price")!;
    // 2023 price row must be excluded
    expect(price.history.map((h) => h.year)).toEqual([2024, 2025, 2026]);
    expect(price.stats).toEqual({
      median: 70,
      low: 60,
      high: 80,
      variability: 14.29,
    });
    expect(price.latest).toEqual({
      year: 2026,
      month: 3,
      value: 80,
      change: 14.29,
    });

    const garlic = (await api(
      "crops/garlic?geo=province_1401100000&q=1",
    )) as { series: { status: string; stats: Record<string, unknown> }[] };
    expect(garlic.series[0].status).toBe("partial");
    expect(garlic.series[0].stats).toEqual({});
  });

  test("localStorage plan CRUD, cooperative summary, analysis, and supply-map", async () => {
    const created = (await api("plans", "POST", {
      place: "mun_1401110000",
      quarter: "Q1 2027",
      crop: "purple_yam",
      area: 1.5,
    })) as { data_kind: string; id: number };
    expect(created).toEqual({ data_kind: "local", id: 1 });
    expect(accepts("plans", created, "POST")).toBe(true);

    const stored = JSON.parse(localStorage.getItem(LOCAL_PLANS_KEY)!);
    expect(stored).toEqual([
      {
        id: 1,
        place: "mun_1401110000",
        quarter: "Q1 2027",
        crop: "purple_yam",
        units: 15,
        member: "local",
      },
    ]);

    await api("plans", "POST", {
      place: "mun_1401110000",
      quarter: "Q1 2027",
      crop: "tomato",
      area: 2.0,
    });

    const listed = (await api("plans")) as {
      data_kind: string;
      plans: { id: number; area: number }[];
    };
    expect(listed.data_kind).toBe("local");
    expect(listed.plans.map((p) => p.id)).toEqual([2, 1]);
    expect(accepts("plans", listed, "GET")).toBe(true);

    const summary = (await api("cooperative/summary")) as {
      data_kind: string;
      plans: number;
      area: number;
      groups: { crop: string; area: number; n: number }[];
    };
    expect(summary.data_kind).toBe("local");
    expect(summary.plans).toBe(2);
    expect(summary.area).toBe(3.5);
    expect(accepts("cooperative/summary", summary, "GET")).toBe(true);

    const analysis = (await api("analysis", "POST", {
      place: "mun_1401110000",
      quarter: "Q1 2027",
      crop: "purple_yam",
      area: 0.5,
    })) as {
      current: number;
      projected: number;
      comparisons: {
        crop: string;
        area: number;
        price: number | null;
        production: number | null;
      }[];
    };
    expect(analysis.current).toBe(1.5);
    expect(analysis.projected).toBe(2.0);
    expect(analysis.comparisons).toEqual([
      {
        crop: "garlic",
        name: "Garlic, dried bulb",
        area: 0,
        price: null,
        variation: null,
        production: null,
      },
      {
        crop: "tomato",
        name: "Tomato",
        area: 2,
        price: 40,
        variation: 25,
        production: 60,
      },
    ]);
    expect(accepts("analysis", analysis, "POST")).toBe(true);

    const supply = (await api(
      "supply-map?crop=purple_yam&quarter=Q1%202027",
    )) as {
      regions: { id: string; local: number; series: { status: string }[] }[];
    };
    expect(accepts("supply-map", supply, "GET")).toBe(true);
    expect(supply.regions.map((r) => [r.id, r.local])).toEqual([
      ["region_0300000000", 0],
      ["region_1400000000", 1.5],
    ]);
    expect(supply.regions[0].series[0].status).toBe("no_data");
    expect(supply.regions[1].series[0].status).toBe("available");

    const deleted = await api("plans/1", "DELETE");
    expect(deleted).toEqual({ data_kind: "local", deleted: 1 });
    expect(accepts("plans/1", deleted, "DELETE")).toBe(true);
  });
});
