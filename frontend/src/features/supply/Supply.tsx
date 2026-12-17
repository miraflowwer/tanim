import { Map, List, Sprout, ChevronDown } from "lucide-react";
import "./supply.css";
import { Profile, History, fmt } from "../../shared/History";
import { useState, useMemo, useRef, useEffect } from "react";
import { Props, useLoad, useNames } from "../../shared/shared";
import SupplyFilters from "./SupplyFilters";
type Polygon = number[][][];
type Geometry = {
  features: {
    properties: { geography_id: string };
    geometry:
      | { type: "Polygon"; coordinates: Polygon }
      | { type: "MultiPolygon"; coordinates: Polygon[] };
  }[];
};
// Interior label points on the simplified boundaries, in longitude and latitude.
const labelPoints: Record<string, [number, number]> = {
  region_0100000000: [120.725, 18.15],
  region_0200000000: [122, 17],
  region_0300000000: [120.875, 15.275],
  region_0400000000: [121.25, 13.95],
  region_0500000000: [123.55, 13.225],
  region_1300000000: [121.025, 14.65],
  region_1400000000: [121.075, 17.475],
  region_1700000000: [117.9, 9.025],
};
const projectPoint = (lon: number, lat: number) => [lon * 95, -lat * 100];

function project(g: Geometry) {
  let left = Infinity,
    top = Infinity,
    right = -Infinity,
    bottom = -Infinity;
  const paths = g.features.map(({ properties, geometry }) => {
    const polygons =
      geometry.type === "Polygon"
        ? [geometry.coordinates]
        : geometry.coordinates;
    const d = polygons
      .flat()
      .map(
        (ring) =>
          "M" +
          ring
            .map(([lon, lat]) => {
              const [x, y] = projectPoint(lon, lat);
              left = Math.min(x, left);
              right = Math.max(x, right);
              top = Math.min(y, top);
              bottom = Math.max(y, bottom);
              return x.toFixed(2) + "," + y.toFixed(2);
            })
            .join("L") +
          "Z",
      )
      .join("");
    return { id: properties.geography_id, d };
  });
  const width = right - left + 16;
  const height = bottom - top + 16;
  return {
    paths,
    box: [left - 8, top - 8, width, height].join(" "),
    anchor(id: string) {
      const [x, y] = projectPoint(...labelPoints[id]);
      // Match the SVG's centered "meet" scaling, including space for the legend.
      const scale = `min(100cqw / ${width}, (100cqh - 52px) / ${height})`;
      const offset = x - (left + right) / 2;
      const reverse = offset < -width / 4;
      return {
        top: `calc(50% - 16px + ${scale} * ${y - (top + bottom) / 2})`,
        width: `calc(50% + ${scale} * ${reverse ? -offset : offset})`,
        flexDirection: reverse ? "row-reverse" as const : "row" as const,
        right: reverse ? 0 : undefined,
        left: reverse ? undefined : 0,
      };
    },
  };
}

type Region = Profile & { local: number };
export default function Supply({
  route,
  start,
  catalog: c,
  plan,
  version,
}: Props) {
  const { t, region } = useNames(c);
  const [expanded, expand] = useState(false);
  const actions = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (expanded)
      actions.current?.scrollIntoView({
        block: "start",
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
  }, [expanded]);
  const [list, showList] = useState(false);
  const [hover, highlight] = useState("");
  const query = new URLSearchParams(route.split("?")[1]);
  const filters = {
    crop: c.crops.find((x) => x.id === query.get("crop"))?.id ?? plan.crop,
    quarter: c.quarters.find((x) => x === query.get("quarter")) ?? plan.quarter,
  };
  const active = query.get("region") ?? region(plan);
  function set(next: typeof filters, id = active) {
    location.hash = "map?" + new URLSearchParams({ ...next, region: id ?? "" });
  }
  function pick(id: string) {
    set(filters, id);
    highlight("");
  }
  const geo = useLoad<Geometry>(
    "map-geometry",
    t("Map outline", "Hugis ng mapa"),
  );
  const drawing = useMemo(() => geo.data && project(geo.data), [geo.data]);
  const { data, fallback } = useLoad<{ regions: Region[] }>(
    "supply-map?" + new URLSearchParams(filters),
    t("Regional records unavailable", "Hindi makuha ang tala ng rehiyon"),
    version,
  );
  const regions = data?.regions ?? [];
  const selected = regions.find((r) => r.id === active) ?? regions[0];
  const places = c.places.filter((x) => x.region === selected?.id);

  const [layer, change] = useState("production");
  const prices = [
    ...new Set(
      regions.flatMap((r) =>
        r.series.filter((s) => s.kind === "price").map((s) => s.name),
      ),
    ),
  ];
  const layers = [
    { id: "production", name: t("Production · t", "Produksyon · t") },
    {
      id: "area",
      name: t("Planted / harvested · ha", "Tinamnan / inani · ha"),
    },
    { id: "change", name: t("Production change · % YoY", "Pagbabago · % YoY") },
    { id: "local", name: t("Local plans · ha", "Lokal na plano · ha") },
    ...prices.map((name) => ({
      id: name,
      name: t("Price · ", "Presyo · ") + name + " · ₱/kg",
    })),
  ];
  const metric = layers.some((x) => x.id === layer) ? layer : "production";
  const get = (r: Region) =>
    r.series.find(
      (s) =>
        s.kind === (metric === "change" ? "production" : metric) ||
        (s.kind === "price" && s.name === metric),
    );
  const year = Math.max(
    0,
    ...regions.flatMap(
      (r) =>
        get(r)
          ?.history.filter((h) => h.value != null)
          .map((h) => h.year) ?? [],
    ),
  );
  function value(r: Region) {
    const h = get(r)?.history.find((h) => h.year === year);
    return metric === "local"
      ? r.local
      : metric === "change"
        ? h?.change
        : h?.value;
  }
  const max = Math.max(1, ...regions.map((r) => Math.abs(value(r) ?? 0)));
  function color(x?: number | null) {
    return x == null
      ? "#c5ccc8"
      : x === 0
        ? "#f4f2d9"
        : x < 0
          ? x < -max / 2
            ? "#9c4127"
            : "#eba85d"
          : x > max / 2
            ? "#11604c"
            : x > max / 5
              ? "#56a17b"
              : "#bbdfac";
  }
  const short = (r: Region) => r.name.match(/\(([^)]+)\)/)?.[1] ?? r.name;
  const unit =
    metric === "production"
      ? "t"
      : metric === "change"
        ? "%"
        : prices.includes(metric)
          ? "₱/kg"
          : "ha";
  const period =
    metric === "local"
      ? filters.quarter
      : year
        ? "PSA · " + filters.quarter.slice(0, 2) + " " + year
        : t("No data", "Walang datos");
  const preview = regions.find((r) => r.id === hover) ?? selected;
  const ranked = [...regions].sort(
    (a, b) => (value(b) ?? -Infinity) - (value(a) ?? -Infinity),
  );
  return (
    <section className="supply">
      <div className="supply-top">
        <h1>{t("Supply across Luzon", "Suplay sa Luzon")}</h1>
        <SupplyFilters catalog={c} value={filters} apply={set} />
        <label>
          <small>{t("Map layer", "Sukatan")}</small>
          <span aria-hidden="true">{layers.find((item) => item.id === metric)?.name}</span>
          <ChevronDown size={16} aria-hidden="true" />
          <select value={metric} onChange={(event) => change(event.target.value)}>
            {layers.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
      </div>
      {!data ? (
        fallback
      ) : (
        <>
          <div className="atlas" data-list={list}>
            <div className="atlas-tools">
              <strong>{period}</strong>
              <button aria-pressed={list} onClick={() => showList(!list)}>
                {list ? <Map size={17} /> : <List size={17} />}
                {list ? t("Map", "Mapa") : t("Regions", "Mga rehiyon")}
              </button>
            </div>
            <div className="atlas-water">
              {drawing ? (
                <svg
                  viewBox={drawing.box}
                  aria-hidden="true"
                  onMouseLeave={() => highlight("")}
                >
                  {drawing.paths.map(({ id, d }) => {
                    const r = regions.find((x) => x.id === id);
                    if (!r) return null;
                    return (
                      <path
                        key={id}
                        d={d}
                        fillRule="evenodd"
                        fill={color(value(r))}
                        className={
                          r === selected
                            ? "picked"
                            : r === preview
                              ? "preview"
                              : ""
                        }
                        onMouseEnter={() => highlight(id)}
                        onMouseLeave={() => highlight("")}
                        onClick={() => pick(id)}
                      />
                    );
                  })}
                </svg>
              ) : (
                geo.fallback
              )}
              {drawing && preview && labelPoints[preview.id] && (
                <div className="atlas-callout" aria-hidden="true" key={preview.id}
                  style={drawing.anchor(preview.id)}>
                  <div>
                    <strong>{short(preview)}</strong>
                    {value(preview) == null
                      ? t("No data", "Walang datos")
                      : fmt(value(preview)) + " " + unit}
                  </div>
                  <i />
                </div>
              )}
              <div className="atlas-scale">
                {metric === "change" && (
                  <>
                    <i style={{ background: "#eba85d" }} />
                    {t("Decline", "Bumaba")}
                  </>
                )}
                {t("Low", "Mababa")}
                <span>
                  {["#f4f2d9", "#bbdfac", "#56a17b", "#11604c"].map((fill) => (
                    <i key={fill} style={{ background: fill }} />
                  ))}
                </span>
                {t("High", "Mataas")}
                <i style={{ background: color(null) }} />
                {t("No data", "Walang datos")}
              </div>
            </div>
            <div className="map area-index">
              <div className="atlas-heading">
                <strong>{t("Region", "Rehiyon")}</strong>
                <span>
                  {period} · {unit}
                </span>
              </div>
              {ranked.map((r) => {
                const n = value(r);
                return (
                  <button
                    key={r.id}
                    title={r.name}
                    aria-pressed={r === selected}
                    data-preview={r === preview}
                    onMouseEnter={() => highlight(r.id)}
                    onMouseLeave={() => highlight("")}
                    onFocus={() => highlight(r.id)}
                    onBlur={() => highlight("")}
                    onClick={() => pick(r.id)}
                  >
                    <span>{short(r)}</span>
                    <span className="atlas-track" aria-hidden="true">
                      <i
                        style={{
                          background: color(n),
                          transform: "scaleX(" + Math.abs(n ?? 0) / max + ")",
                        }}
                      />
                    </span>
                    <b>{fmt(n)}</b>
                  </button>
                );
              })}
            </div>
          </div>
          {selected && (
            <>
              <div className="atlas-selection" ref={actions}>
                <div aria-live="polite">
                  <strong>{short(selected)}</strong> · {fmt(value(selected))}{" "}
                  {unit}
                  <small>
                    {t("Local plans", "Mga lokal na plano")} · {filters.quarter}{" "}
                    · {fmt(selected.local)} ha
                  </small>
                </div>
                <button
                  className="atlas-toggle"
                  aria-expanded={expanded}
                  aria-controls="region-history"
                  onClick={() => expand(!expanded)}
                >
                  {t("History & sources", "Kasaysayan at sanggunian")}{" "}
                  <ChevronDown size={17} />
                </button>
                {places.length > 0 && (
                  <button
                    className="primary"
                    onClick={() =>
                      start({ ...filters, place: places[0].id, area: 0 })
                    }
                  >
                    <Sprout size={18} />
                    {t("Plan in this region", "Magplano sa rehiyon")}
                  </button>
                )}
              </div>
              <div
                id="region-history"
                className="atlas-history"
                hidden={!expanded}
              >
                {expanded && (
                  <History
                    key={selected.id + metric}
                    data={selected}
                    initialPrice={metric}
                  />
                )}
              </div>
            </>
          )}
        </>
      )}
    </section>
  );
}
