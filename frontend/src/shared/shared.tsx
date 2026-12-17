import { accepts } from "./schemas";
import { staticApi } from "./staticApi";
import { useMemo, createContext, useContext, useEffect, useState } from "react";
export type Language = "en" | "tl";
export type Crop = {
  id: string;
  en: string;
  tl: string;
  scientific: string;
  indicators: string;
};
export type Plan = {
  place: string;
  crop: string;
  quarter: string;
  area: number;
};
export type Catalog = {
  places: { id: string; name: string; region: string; parent: string }[];
  coverage: { geo: string; crop: string }[];
  areas: { id: string; name: string }[];
  crops: Crop[];
  quarters: string[];
  version: string;
  retrieved: string;
};
export const initial = (c: Catalog): Plan => ({
  place: "mun_1401110000",
  crop: "purple_yam",
  quarter: c.quarters[0],
  area: 0,
});
export const Locale = createContext<Language>("en");
export function useText() {
  const lang = useContext(Locale);
  return { lang, t: (en: string, tl: string) => (lang === "en" ? en : tl) };
}
export function useNames(c: Pick<Catalog, "crops" | "places">) {
  const { lang, t } = useText();
  const crops = useMemo(
    () => new Map(c.crops.map((x) => [x.id, x])),
    [c.crops],
  );
  const places = useMemo(
    () => new Map(c.places.map((x) => [x.id, x])),
    [c.places],
  );
  return names(crops, places, lang, t);
}
export function names(
  crops: Map<string, Crop>,
  places: Map<string, Catalog["places"][number]>,
  lang: Language,
  t: (en: string, tl: string) => string,
) {
  const crop = (id: string) => crops.get(id)?.[lang] ?? id;
  const place = (id: string) => places.get(id)?.name ?? id;
  const quarter = (id: string) =>
    (t(
      "January–March|April–June|July–September|October–December",
      "Enero–Marso|Abril–Hunyo|Hulyo–Setyembre|Oktubre–Disyembre",
    ).split("|")[Number(id[1]) - 1] ?? id) +
    " " +
    id.slice(3);
  const describe = (p: Plan) =>
    [
      crop(p.crop),
      p.area ? p.area + " ha" : "",
      place(p.place),
      quarter(p.quarter),
    ]
      .filter(Boolean)
      .join(" · ");
  return {
    lang,
    t,
    crop,
    place,
    quarter,
    describe,
    region: (p: Plan) => places.get(p.place)?.region,
  };
}
export const valid = (n: number) =>
  n >= 0.1 && n <= 50 && Number.isInteger(n * 10);

export function Select({
  label,
  value,
  items,
  change,
}: {
  label: string;
  value: string;
  items: { id: string; name: string }[];
  change: (v: string) => void;
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => change(e.target.value)}>
        {items.map((x) => (
          <option key={x.id} value={x.id}>
            {x.name}
          </option>
        ))}
      </select>
    </label>
  );
}

// Treat all decoded JSON as untrusted until its route-specific checks pass.
export type Failure =
  "timeout" | "network" | "invalid" | "server" | "validation";
export function useReason() {
  const { t } = useText();
  return (error: Failure) =>
    ({
      timeout: t("Request timed out", "Lumampas sa oras"),
      network: t("Connection failed", "Nawala ang koneksyon"),
      server: t("Service error", "May problema sa serbisyo"),
      invalid: t("Unexpected response", "Di-wastong tugon"),
      validation: t("Check your selection", "Suriin ang pinili"),
    })[error];
}
let geometry: unknown;
export async function api<T>(
  path: string,
  method = "GET",
  body?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  if (path === "map-geometry" && geometry) return geometry as T;
  if (import.meta.env.VITE_STATIC_MODE === "true") {
    try {
      const data = await staticApi(path, method, body);
      if (!accepts(path, data, method)) throw "invalid";
      if (path === "map-geometry") geometry = data;
      return data as T;
    } catch (e) {
      if (!signal?.aborted) console.error(method, path, e);
      throw typeof e === "string" ? (e as Failure) : ("invalid" as Failure);
    }
  }
  const controller = new AbortController();
  const cancel = () => controller.abort();
  signal?.addEventListener("abort", cancel);
  const timer = setTimeout(
    cancel,
    path === "map-geometry" ? 30000 : path === "health" ? 3000 : 15000,
  );
  let failure: Failure = "network";
  try {
    const response = await fetch("/api/" + path, {
      method,
      cache: "no-cache",
      signal: controller.signal,
      headers: body ? { "Content-Type": "application/json" } : {},
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      failure = response.status >= 500 ? "server" : "validation";
      throw Error(String(response.status));
    }
    failure = "invalid";
    const data = await response.json();
    if (!accepts(path, data, method)) throw Error("Invalid response");
    if (path === "map-geometry") geometry = data;
    return data;
  } catch (e) {
    if (!signal?.aborted) console.error(method, path, e);
    throw controller.signal.aborted ? "timeout" : failure;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", cancel);
  }
}
export const transient = (e: Failure) =>
  ["network", "timeout", "server"].includes(e);
export const Service = createContext({
  offline: false,
  epoch: 0,
  probe: () => {},
});
type Status = "initial" | "loading" | "success" | "empty" | "no_data" | Failure;
export function useLoad<T>(
  path: string,
  label: string,
  version = 0,
  body?: unknown,
) {
  const { offline, epoch, probe } = useContext(Service);
  const [attempt, retry] = useState(0);
  const key = JSON.stringify([path, version, body]);
  const request = JSON.stringify([key, attempt, epoch]);
  const [state, set] = useState<{
    key: string;
    request: string;
    status: Status;
    data?: T;
    error?: Failure;
  }>();
  useEffect(() => {
    if (!path || offline) return;
    const controller = new AbortController();
    const read = () =>
      api<T>(path, body ? "POST" : "GET", body, controller.signal);
    read()
      .catch((e: Failure) => {
        if (!controller.signal.aborted && transient(e)) return read();
        throw e;
      })
      .then((data) => {
        if (controller.signal.aborted) return;
        const d = data as any;
        set({
          key,
          request,
          data,
          status:
            d.status === "no_data"
              ? "no_data"
              : (d.regions ?? d.groups ?? d.plans)?.length === 0
                ? "empty"
                : "success",
        });
      })
      .catch((error: Failure) => {
        if (controller.signal.aborted) return;
        set((old) => ({
          key,
          request,
          error,
          status: error,
          data: path === "analysis" && old?.key === key ? old.data : undefined,
        }));
        if (transient(error)) probe();
      });
    return () => controller.abort();
  }, [request, offline]);
  const { t } = useText(),
    reason = useReason();
  const current = state?.request === request ? state : undefined;
  const error = current?.error;
  const status: Status = !path ? "initial" : (current?.status ?? "loading");
  return {
    status,
    error,
    data: current?.data,
    stale: !!error || offline,
    fallback: !path ? null : error ? (
      <p role="alert">
        {label} · {reason(error)}{" "}
        {!offline && (
          <button onClick={() => retry(attempt + 1)}>
            {t("Retry", "Subukan muli")}
          </button>
        )}
      </p>
    ) : offline ? (
      <p>
        {label} · {t("Offline", "Walang koneksyon")}
      </p>
    ) : (
      <p role="status">
        {label} · {t("Loading…", "Kinukuha…")}
      </p>
    ),
  };
}
export type Props = {
  catalog: Catalog;
  plan: Plan;
  version: number;
  start: (p: Plan, step?: number) => void;
  busy: boolean;
  route: string;
};

export function useMediaQuery(query: string) {
  const [matches, set] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const media = matchMedia(query);
    const sync = () => set(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, [query]);
  return matches;
}
