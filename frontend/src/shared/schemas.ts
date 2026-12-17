const str = (v: unknown) => typeof v === "string" && !!v.trim();
const num = (v: unknown) =>
  typeof v === "number" && Number.isFinite(v) && v >= 0;
const list = (v: unknown, test: (x: any) => boolean) =>
  Array.isArray(v) && v.every((x) => x != null && test(x));
const named = (x: any) => str(x.id) && str(x.name);
const windowKey = (x: any) => str(x.place) && str(x.crop) && str(x.quarter);
const plan = (x: any) => windowKey(x) && num(x.area);
const nullable = (x: any) => x === null || num(x);
const delta = (x: any) => x === null || Number.isFinite(x);
const profile = (x: any) =>
  named(x) &&
  str(x.version) &&
  str(x.retrieved) &&
  Number.isInteger(x.q) &&
  x.q >= 1 &&
  x.q <= 4 &&
  list(
    x.series,
    (s) =>
      ["area", "production", "price"].includes(s.kind) &&
      str(s.name) &&
      str(s.source) &&
      nullable(s.share) &&
      ["available", "partial", "no_data"].includes(s.status) &&
      s.stats &&
      Object.values(s.stats).every(nullable) &&
      (s.latest === null ||
        (num(s.latest.year) &&
          num(s.latest.month) &&
          num(s.latest.value) &&
          delta(s.latest.change))) &&
      list(
        s.history,
        (h) =>
          num(h.year) &&
          nullable(h.value) &&
          delta(h.change) &&
          Array.isArray(h.cells) &&
          h.cells.every(nullable) &&
          h.cells.length === (s.kind === "price" ? 3 : 1),
      ),
  );
const polygon = (p: any) =>
  list(
    p,
    (r) =>
      list(
        r,
        (a) =>
          Array.isArray(a) &&
          Number.isFinite(a[0]) &&
          Number.isFinite(a[1]) &&
          Math.abs(a[0]) <= 180 &&
          Math.abs(a[1]) <= 90,
      ) && r.length >= 4,
  ) && p.length > 0;
export function accepts(path: string, d: any, method: string) {
  switch (path.split("?")[0]) {
    case "health":
      return d.status === "ok";
    case "geographies":
      return (
        list(d.places, (x) => named(x) && str(x.region)) &&
        d.places.length &&
        list(d.areas, named) &&
        d.places.every((x: any) => str(x.parent)) &&
        list(d.coverage, (x) => str(x.geo) && str(x.crop))
      );
    case "planning-options":
      return (
        list(d.quarters, str) &&
        d.quarters.length &&
        str(d.version) &&
        str(d.retrieved)
      );
    case "crops":
      return (
        list(
          d,
          (x) =>
            str(x.id) &&
            typeof x.indicators === "string" &&
            str(x.en) &&
            str(x.tl) &&
            typeof x.scientific === "string",
        ) && d.length
      );
    case "map-geometry":
      return (
        list(
          d.features,
          (f) =>
            str(f.properties.geography_id) &&
            (f.geometry.type === "Polygon"
              ? polygon(f.geometry.coordinates)
              : f.geometry.type === "MultiPolygon" &&
                list(f.geometry.coordinates, polygon) &&
                f.geometry.coordinates.length),
        ) && d.features.length
      );
    case "supply-map":
      return list(d.regions, (x) => profile(x) && num(x.local));
    case "analysis":
      return (
        profile(d) &&
        num(d.current) &&
        num(d.projected) &&
        list(
          d.comparisons,
          (x) =>
            str(x.crop) &&
            str(x.name) &&
            nullable(x.production) &&
            nullable(x.price) &&
            nullable(x.variation) &&
            num(x.area),
        )
      );
    case "plans":
      return method === "POST"
        ? Number.isSafeInteger(d.id) && d.id > 0
        : list(
            d.plans,
            (x) => plan(x) && Number.isSafeInteger(x.id) && str(x.member),
          );
    case "cooperative/summary":
      return (
        num(d.plans) &&
        num(d.area) &&
        list(d.groups, (x) => plan(x) && num(x.n))
      );
    default:
      if (path.startsWith("plans/")) return path === "plans/" + d.deleted;
      return path.startsWith("crops/") && profile(d);
  }
}
