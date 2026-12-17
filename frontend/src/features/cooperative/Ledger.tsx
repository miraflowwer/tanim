import CropArt from "../crops/CropArt";
import {
  ArrowRight,
  CalendarDays,
  ChevronRight,
  MapPin,
  Sprout,
} from "lucide-react";
import "./ledger.css";
import { useState } from "react";
import { Plan, Props, Select, useLoad, useNames } from "../../shared/shared";
import type { Prompt } from "../../shared/Chrome";
const paths = ["cooperative", "cooperative/groups", "cooperative/members"];
type Member = Plan & { id: number; member: string };
type Group = Plan & { n: number };
type Summary = { area: number; plans: number; groups: Group[] };
export default function Ledger({
  route,
  ask,
  catalog: c,
  version,
  start,
  busy,
  remove,
  lookup,
  highlight,
}: Props & {
  ask: (prompt: Prompt) => void;
  remove: (id: number) => void;
  lookup?: Plan;
  highlight?: number;
}) {
  const { describe, t, crop, place, quarter } = useNames(c);
  const tab = Math.max(0, paths.indexOf(route));
  const select = (i: number) => (location.hash = paths[i]);
  const summary = useLoad<Summary>(
    "cooperative/summary",
    t("Harvest totals", "Kabuuang ani"),
    version,
  );
  const members = useLoad<{ plans: Member[] }>(
    "plans",
    t("Member records", "Tala ng kasapi"),
    version,
  );
  const s = summary.data;
  const [group, setGroup] = useState<{
    key: "crop" | "quarter" | "place";
    id: string;
  }>();
  const [search, setSearch] = useState("");
  const [match, filter] = useState(lookup);
  const [period, setPeriod] = useState("");
  const [page, go] = useState(0);
  const [order, sort] = useState("default");
  const items: (Member | Group)[] =
    tab === 2 ? (members.data?.plans ?? []) : (s?.groups ?? []);
  const visible = items.filter(
    (x) =>
      (!match || tab !== 2 || describe(x) === describe(match)) &&
      (!group || group.id === x[group.key]) &&
      (!period || x.quarter === period) &&
      describe(x).toLowerCase().includes(search.toLowerCase()),
  );
  if (order === "area") visible.sort((a, b) => b.area - a.area);
  const offset =
    Math.min(page, Math.max(0, Math.ceil(visible.length / 10) - 1)) * 10;
  const dimensions = ["crop", "quarter", "place"] as const;
  const names = { crop, quarter, place };
  const tabs = [
    t("Overview", "Buod"),
    t("Plans by harvest", "Plano ayon sa ani"),
    t("Member records", "Tala ng kasapi"),
  ];
  function resetFilters() {
    setGroup(undefined);
    filter(undefined);
    setSearch("");
    setPeriod("");
    go(0);
  }
  const empty = (
    <div className="ledger-empty">
      <div className="ledger-crops" aria-hidden="true">
        <CropArt id="cabbage" />
        <CropArt id="tomato" />
        <CropArt id="carrot" />
      </div>
      <h2>
        {
          [
            t("No local plans registered yet.", "Wala pang lokal na plano."),
            t("No harvests planned yet.", "Wala pang nakaplanong ani."),
            t("No member records yet.", "Wala pang tala ng kasapi."),
          ][tab]
        }
      </h2>
      <p>
        {
          [
            t(
              "Register a planting plan to compare area by crop, harvest and location.",
              "Magtala ng plano para maihambing ang lawak ayon sa pananim, ani at lugar.",
            ),
            t(
              "Plans with the same crop, harvest period and location will appear together here.",
              "Dito magkakasama ang mga plano na pareho ang pananim, panahon ng ani at lugar.",
            ),
            t(
              "Each registered plan appears here with its own record number.",
              "Bawat planong itinala ay may sariling numero rito.",
            ),
          ][tab]
        }
      </p>
      <a href="#plan">
        {t("Plan a planting", "Magplano ng pagtatanim")}{" "}
        <ArrowRight size={18} aria-hidden="true" />
      </a>
    </div>
  );
  return (
    <section className="ledger">
      <div className="ledger-head">
        <h1>{t("Cooperative", "Kooperatiba")}</h1>
        <div role="tablist" aria-label={t("Cooperative", "Kooperatiba")}>
          {tabs.map((name, i) => (
            <button
              key={i}
              id={"ledger-tab-" + i}
              role="tab"
              aria-controls="ledger-view"
              aria-selected={tab === i}
              tabIndex={tab === i ? 0 : -1}
              onKeyDown={(event) => {
                const target = new Map([
                  ["ArrowLeft", (i + 2) % 3],
                  ["ArrowRight", (i + 1) % 3],
                  ["Home", 0],
                  ["End", 2],
                ]).get(event.key);
                if (target === undefined) return;
                event.preventDefault();
                const button = document.getElementById("ledger-tab-" + target);
                button?.click();
                button?.focus();
              }}
              onClick={() => {
                go(0);
                select(i);
              }}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <div
        role="tabpanel"
        id="ledger-view"
        aria-labelledby={"ledger-tab-" + tab}
      >
        {tab === 2 && !members.data ? (
          members.fallback
        ) : tab !== 2 && !s ? (
          summary.fallback
        ) : !items.length ? (
          empty
        ) : tab === 0 && s ? (
          <>
            <p className="ledger-total">
              <strong>{s.plans}</strong>{" "}
              {t(
                s.plans === 1 ? "local plan" : "local plans",
                "lokal na plano",
              )}{" "}
              · <strong>{s.area.toFixed(1)} ha</strong>
            </p>
            <div className="ledger-summary">
              {dimensions.map((key, i) => {
                const totals = new Map<string, number>();
                for (const x of s.groups)
                  totals.set(x[key], (totals.get(x[key]) ?? 0) + x.area);
                const Icon = [Sprout, CalendarDays, MapPin][i];
                return (
                  <div key={key}>
                    <h2>
                      <Icon size={18} aria-hidden="true" />
                      {
                        [
                          t("Crop", "Pananim"),
                          t("Harvest", "Ani"),
                          t("Place", "Lugar"),
                        ][i]
                      }
                    </h2>
                    {[...totals]
                      .sort((a, b) => b[1] - a[1])
                      .map(([id, area]) => (
                        <button
                          key={id}
                          onClick={() => {
                            resetFilters();
                            setGroup({ key, id });
                            select(1);
                          }}
                        >
                          {key === "crop" && <CropArt id={id} />}
                          <span>{names[key](id)}</span>
                          <b>{area.toFixed(1)} ha</b>
                          <ChevronRight size={16} aria-hidden="true" />
                        </button>
                      ))}
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <div className="ledger-filters">
              <label>
                {t("Search records", "Hanapin ang tala")}
                <input
                  type="search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    go(0);
                  }}
                />
              </label>
              <Select
                label={t("Harvest", "Ani")}
                value={period}
                items={[
                  { id: "", name: t("All", "Lahat") },
                  ...[...new Set(items.map((x) => x.quarter))].map((id) => ({
                    id,
                    name: quarter(id),
                  })),
                ]}
                change={(id) => {
                  go(0);
                  setPeriod(id);
                }}
              />
              <Select
                label={t("Sort", "Ayos")}
                value={order}
                items={[
                  { id: "default", name: t("Default", "Karaniwan") },
                  { id: "area", name: t("Largest first", "Malaki muna") },
                ]}
                change={sort}
              />
            </div>
            <div className="ledger-count">
              <span role="status">
                {visible.length}{" "}
                {t(visible.length === 1 ? "record" : "records", "tala")}
              </span>
              {group && <strong>{names[group.key](group.id)}</strong>}
              {(group || search || period || (tab === 2 && match)) && (
                <button onClick={resetFilters}>
                  {tab === 2 && match
                    ? t("Clear match", "Alisin ang salaan")
                    : t("Clear filters", "Alisin ang mga salaan")}
                </button>
              )}
            </div>
            {!visible.length && (
              <p>
                {t("No records match these filters.", "Walang tugmang tala.")}
              </p>
            )}
            {visible.slice(offset, offset + 10).map((x, i) => (
              <div
                key={i}
                className={
                  "ledger-row" +
                  ("id" in x && highlight === x.id ? " highlight" : "")
                }
              >
                <CropArt id={x.crop} />
                <strong>{crop(x.crop)}</strong>
                <span>{place(x.place)}</span>
                <span>{quarter(x.quarter)}</span>
                <b>{x.area.toFixed(1)} ha</b>
                {"id" in x ? (
                  <>
                    <small>#{x.id}</small>
                    <button
                      disabled={busy}
                      onClick={() =>
                        ask({
                          title: t("Remove plan?", "Burahin ang plano?"),
                          body: describe(x),
                          confirm: () => remove(x.id),
                        })
                      }
                    >
                      {t("Remove", "Burahin")}
                    </button>
                  </>
                ) : (
                  <>
                    <small>
                      {x.n} {t(x.n === 1 ? "plan" : "plans", "plano")}
                    </small>
                    <button
                      onClick={() =>
                        start({
                          crop: x.crop,
                          place: x.place,
                          quarter: c.quarters.includes(x.quarter)
                            ? x.quarter
                            : c.quarters[0],
                          area: 0,
                        } as Plan)
                      }
                    >
                      {t("Plan", "Magplano")}
                    </button>
                  </>
                )}
              </div>
            ))}
            {offset > 0 && (
              <button onClick={() => go(offset / 10 - 1)}>
                {t("Previous", "Nakaraan")}
              </button>
            )}
            {offset + 10 < visible.length && (
              <button onClick={() => go(offset / 10 + 1)}>
                {t("Next", "Susunod")}
              </button>
            )}
          </>
        )}
      </div>
    </section>
  );
}
