import { test, expect, vi } from "vitest";
import { reducer, restore, parseArea } from "../src/features/planting/draft";
import type { Catalog } from "../src/shared/shared";
import { accepts } from "../src/shared/schemas";
test("resume, swap and validate the planting draft", () => {
  const plan = { place: "city", crop: "tomato", quarter: "Q1 2027", area: 8 };
  const catalog = {
    places: [{ id: plan.place }],
    crops: [{ id: plan.crop }],
    quarters: [plan.quarter],
  } as Catalog;
  const d = reducer(reducer(null, { type: "begin", plan }), {
    type: "move",
    step: 3,
  });
  const getItem = vi.fn(() => JSON.stringify(d));
  vi.stubGlobal("sessionStorage", { getItem });
  const restored = reducer(null, { type: "restore", draft: restore(catalog)! });
  expect(restored?.resume).toBe(3);
  expect(
    reducer(reducer(restored, { type: "switch", crop: "okra" }), {
      type: "switch",
      crop: "tomato",
    })?.plan,
  ).toEqual(plan);
  getItem.mockReturnValue("{");
  expect(restore(catalog)).toBeNull();
  expect(
    ["0.1", "50", "50.1", "0", "1.25", "0.", "abc", ".5", "1.00"].map(
      parseArea,
    ),
  ).toEqual([0.1, 50, 0, 0, 0, 0, 0, 0.5, 0]);
  expect(accepts("analysis", { status: "available" }, "POST")).toBe(false);
});

import { names } from "../src/shared/shared";
test("indexed names preserve place, quarter, area and fallback IDs in both languages", () => {
  const crops = new Map([
    [
      "tomato",
      {
        id: "tomato",
        en: "Tomato",
        tl: "Kamatis",
        scientific: "Solanum lycopersicum",
      },
    ],
  ]);
  const places = new Map([
    ["city", { id: "city", name: "Cabanatuan", region: "III" }],
  ]);
  const plan = { crop: "tomato", place: "city", area: 8, quarter: "Q1 2027" };
  for (const lang of ["en", "tl"] as const) {
    const n = names(crops, places, lang, (en, tl) => (lang === "en" ? en : tl));
    expect(n.describe(plan)).toBe(
      lang === "en"
        ? "Tomato · 8 ha · Cabanatuan · January–March 2027"
        : "Kamatis · 8 ha · Cabanatuan · Enero–Marso 2027",
    );
    expect([n.region(plan), n.place("missing"), n.crop("other")]).toEqual([
      "III",
      "missing",
      "other",
    ]);
  }
});
test("summary requires a numeric area", () => {
  const check = (area: unknown) =>
    accepts("cooperative/summary", { plans: 0, groups: [], area }, "GET");
  expect(check(0)).toBeTruthy();
  for (const value of ["8", NaN, null, undefined])
    expect(check(value)).toBeFalsy();
});
test("geometry requires finite bounded points and nonempty rings", () => {
  const check = (coordinates: unknown, type = "Polygon") =>
    accepts(
      "map-geometry",
      {
        features: [
          {
            properties: { geography_id: "region" },
            geometry: { type, coordinates },
          },
        ],
      },
      "GET",
    );
  const ring = [
    [120, 15],
    [121, 15],
    [121, 16],
    [120, 15],
  ];
  expect(check([ring])).toBeTruthy();
  expect(check([[ring]], "MultiPolygon")).toBeTruthy();
  for (const invalid of [
    [],
    [ring.slice(1)],
    [[...ring, [181, 10]]],
    [[...ring, [NaN, 15]]],
    [[...ring, [120, 91]]],
  ])
    expect(check(invalid)).toBeFalsy();
});
