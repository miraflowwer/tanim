import CropArt from "../features/crops/CropArt";
import { useState } from "react";
import { useText, Select } from "./shared";
import "./styles/history.css";

type Value = number | null;
export type Series = {
  kind: "price" | "area" | "production";
  name: string;
  source: string;
  status: string;
  share: Value;
  latest: { year: number; month: number; value: number; change: Value } | null;
  history: { year: number; value: Value; change: Value; cells: Value[] }[];
  stats: { median?: number; low?: number; high?: number; variability?: Value };
};
export type Profile = {
  id: string;
  name: string;
  level: string;
  q: number;
  series: Series[];
  version: string;
  retrieved: string;
};
export type Report = Profile & {
  current: number;
  projected: number;
  comparisons: {
    crop: string;
    name: string;
    price: Value;
    variation: Value;
    production: Value;
    area: number;
  }[];
};
export const fmt = (x?: Value) =>
  x == null ? "—" : x.toLocaleString("en-PH", { maximumFractionDigits: 2 });
export function Sources({ data: d }: { data: Profile }) {
  const { t } = useText();
  const names = {
    production: t("Crop production", "Produksyon ng pananim"),
    area: t("Planted and harvested area", "Lawak ng tinamnan at inani"),
    price: t("Monthly farmgate prices", "Buwanang presyo sa bukid"),
  };
  const sources = new Map(d.series.map((x) => [x.source, names[x.kind]]));
  const notes = [
    [
      t("Seasonal comparisons", "Paghahambing ng mga panahon"),
      t(
        "TANIM compares the same quarter year over year. Seasonal medians use three to five observations from matching quarters.",
        "Inihahambing ng TANIM ang parehong quarter bawat taon. Ang medyan ay mula sa tatlo hanggang limang tala para sa parehong quarter.",
      ),
    ],
    [
      t("Price and variability", "Presyo at pag-iiba"),
      t(
        "The PSA survey starts in 2024 for these prices. A quarterly average needs three monthly prices above zero. Variability is the interquartile range divided by the median.",
        "Mula 2024 ang survey ng PSA para sa mga presyong ito. Kailangan ang tatlong buwanang presyong higit sa sero para sa average ng quarter. Ang pag-iiba ay ang interquartile range na hinati sa medyan.",
      ),
    ],
    [
      t("Reading the figures", "Pagbasa ng datos"),
      t(
        "A dash (—) means data is unavailable. Zero is a reported value. Local totals count only plans registered on this device.",
        "Ang gitling (—) ay tanda ng walang datos. Ang sero ay iniulat na halaga. Mga planong nakarehistro lang sa device na ito ang kasama sa lokal na kabuuan.",
      ),
    ],
  ];
  return (
    <details className="methods">
      <summary>
        {t("Data sources and methodology", "Sanggunian at pamamaraan")}
      </summary>
      <div className="method-body">
        <dl>
          {notes.map(([title, body]) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>{body}</dd>
            </div>
          ))}
        </dl>
        <div className="method-links">
          <strong>PSA OpenSTAT</strong>
          <small>
            {t("Retrieved", "Kinuha")}{" "}
            <time dateTime={d.retrieved}>{d.retrieved}</time> · {d.version}
            {Date.now() - Date.parse(d.retrieved) > 1000 * 86400 * 100 &&
              t(" · Check for updates", " · Tingnan ang bagong datos")}
          </small>
          {[...sources].map(([id, label]) => (
            <a
              key={id}
              href={
                "https://openstat.psa.gov.ph/PXWeb/pxweb/en/DB/DB__" +
                id.replace("/", "__") +
                ".px/"
              }
            >
              <span>
                {label}
                <small>PSA · {id.split("/").pop()}</small>
              </span>
              <span aria-hidden="true">↗</span>
            </a>
          ))}
          <a href="https://nshp.bswm.da.gov.ph/fertmap/">
            BSWM FertMap <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </details>
  );
}
export function History({
  data: d,
  initialPrice = "",
  showSources = true,
}: {
  data: Profile;
  initialPrice?: string;
  showSources?: boolean;
}) {
  const { t } = useText(),
    [chosen, set] = useState(initialPrice);
  const prices = d.series.filter((x) => x.kind === "price");
  const selected = prices.find((s) => s.name === chosen) ?? prices[0];
  return (
    <div className="history">
      <h2>
        {d.name} · Q{d.q}
      </h2>
      <p>
        {t(
          "Historical observations · No forecast",
          "Mga nakaraang tala · Walang pagtataya",
        )}{" "}
        ·{" "}
        {t(
          "Latest release may be preliminary",
          "Maaaring pansamantala ang pinakahuling datos",
        )}
      </p>
      {!d.series.length && (
        <p>
          {t(
            "No official observations here. Try the region in the crop library.",
            "Walang opisyal na tala rito. Tingnan ang rehiyon sa mga pananim.",
          )}
        </p>
      )}
      {prices.length > 1 && (
        <Select
          label={t("Price variety", "Uri para sa presyo")}
          value={selected.name}
          items={prices.map((x) => ({ id: x.name, name: x.name }))}
          change={set}
        />
      )}
      <div className="observations">
        {d.series
          .filter((x) => x.kind !== "price" || x === selected)
          .sort((a, b) => b.kind.localeCompare(a.kind))
          .map((s) => {
            const price = s.kind === "price",
              max = Math.max(1, ...s.history.map((h) => h.value ?? 0)),
              m = s.latest;
            const observed = s.history.filter(
              (h) => h.value != null || h.cells.some((cell) => cell != null),
            );
            const unit = price ? "₱/kg" : s.kind === "area" ? "ha" : "t";
            const title = price
              ? t("Farmgate price", "Presyo sa bukid")
              : s.kind === "area"
                ? t("Planted / harvested", "Tinamnan / inani")
                : t("Production", "Produksyon");
            return (
              <article key={s.kind}>
                <h3>
                  {title} · {unit}
                </h3>
                <small>PSA · {s.name}</small>
                {m && (
                  <p>
                    {t("Latest positive price", "Huling positibong presyo")} ·{" "}
                    {m.year}-{String(m.month).padStart(2, "0")} · ₱
                    {fmt(m.value)}{" "}
                    {m.change != null && "(" + fmt(m.change) + "% YoY)"}
                  </p>
                )}
                {price && (
                  <p>
                    {t(
                      "Monthly prices and quarter mean",
                      "Buwanang presyo at average",
                    )}{" "}
                    ·{" "}
                    {Array.from({ length: 3 }, (_, i) =>
                      new Date(2024, (d.q - 1) * 3 + i, 1).toLocaleString(
                        "en",
                        { month: "short" },
                      ),
                    ).join(" / ")}
                  </p>
                )}
                {observed.map((h) => (
                  <div className="observation" key={h.year}>
                    <span>
                      {h.year}
                      {h.year === 2026 && d.q === 3 ? "*" : ""}
                    </span>
                    <b>{fmt(h.value)}</b>
                    <small>
                      {h.change != null ? fmt(h.change) + "% YoY" : ""}
                    </small>
                    <span
                      className="trend"
                      style={{ width: (100 * (h.value ?? 0)) / max + "%" }}
                    />
                    {price && <small>{h.cells.map(fmt).join(" / ")}</small>}
                  </div>
                ))}
                {observed.length > 0 && observed.length < s.history.length && (
                  <p>
                    {t("No data for", "Walang datos para sa")}{" "}
                    {s.history
                      .filter((h) => !observed.includes(h))
                      .map((h) => h.year)
                      .join(", ")}
                  </p>
                )}
                {s.stats.median != null ? (
                  <>
                    <p>
                      TANIM · {t("Median", "Medyan")}{" "}
                      <b>
                        {fmt(s.stats.median)} {unit}
                      </b>
                      <br />
                      {fmt(s.stats.low)} – {fmt(s.stats.high)} {unit}
                    </p>
                    {s.share != null && (
                      <p>
                        {t(
                          "Median share of annual output",
                          "Medyan ng bahagi sa taunang produksyon",
                        )}{" "}
                        · {fmt(s.share)}%
                      </p>
                    )}
                    {price && s.stats.variability != null && (
                      <p>
                        {t("Variability", "Pag-iiba")} ·{" "}
                        {fmt(s.stats.variability)}%
                      </p>
                    )}
                  </>
                ) : (
                  <p>
                    {s.status === "no_data"
                      ? t("No observations", "Walang tala")
                      : t(
                          "Insufficient history for median",
                          "Kulang ang tala para sa medyan",
                        )}
                  </p>
                )}
              </article>
            );
          })}
      </div>
      <small>
        *{" "}
        {t(
          "Preliminary · YoY compares the same period last year",
          "Pansamantala · YoY ay paghahambing sa nakaraang taon",
        )}
      </small>
      {showSources && <Sources data={d} />}
    </div>
  );
}
export function Compare({
  current,
  data,
  crop,
  swap,
}: {
  current: string;
  data: Report;
  crop: (id: string) => string;
  swap: (id: string) => void;
}) {
  const { t } = useText();
  const labels = {
    production: t("Median output (t)", "Medyan ng ani (t)"),
    price: t("Median price (₱/kg)", "Medyan ng presyo (₱/kg)"),
    variation: t("Variability (%)", "Pag-iiba (%)"),
    area: t("Local plans (ha)", "Lokal na plano (ha)"),
  };
  const [sort, set] = useState<keyof typeof labels>("production");
  const keys = Object.keys(labels) as (keyof typeof labels)[];
  return (
    <details className="crop-compare">
      <summary>{t("Compare crops", "Ihambing ang pananim")}</summary>
      <div className="compare-tools">
        <div>
          {t(
            "Switch crops without changing your area or harvest. Prices vary by variety.",
            "Magpalit ng pananim nang hindi binabago ang lawak o panahon ng ani. Iba-iba ang presyo bawat uri.",
          )}
          <small>— {t("No data", "Walang datos")}</small>
        </div>
        <Select
          label={t("Highest first", "Pinakamataas muna")}
          items={keys.map((id) => ({ id, name: labels[id] }))}
          value={sort}
          change={(v) => set(v as typeof sort)}
        />
      </div>
      <div className="compare-grid compare-head" aria-hidden="true">
        <span>{t("Crop and variety", "Pananim at uri")}</span>
        {keys.map((k) => (
          <span key={k}>
            {sort === k && "↓ "}
            {labels[k]}
          </span>
        ))}
      </div>
      {[...data.comparisons]
        .sort((a, b) => (b[sort] ?? -1) - (a[sort] ?? -1))
        .map((x) => {
          const active = x.crop === current;
          const name = crop(x.crop);
          const variety = x.name.startsWith(name + ", ")
            ? x.name.slice(name.length + 2)
            : x.name;
          return (
            <div
              key={x.crop + "-" + x.name}
              className="compare-grid compare-row"
              data-current={active}
            >
              <span className="compare-name">
                <CropArt id={x.crop} />
                <span>
                  <strong>{name}</strong>
                  {variety !== name && <small>{variety}</small>}
                </span>
              </span>
              {keys.map((k) => (
                <span key={k} data-sorted={k === sort}>
                  <small>{labels[k]}</small>
                  {fmt(x[k])}
                </span>
              ))}
              {active ? (
                <strong className="compare-action">
                  {t("In plan", "Sa plano")}
                </strong>
              ) : (
                <button
                  type="button"
                  className="compare-action"
                  aria-label={
                    t("Use crop", "Gamitin") +
                    " · " +
                    name +
                    (name === variety ? "" : " · " + variety)
                  }
                  onClick={() => swap(x.crop)}
                >
                  {t("Use crop", "Gamitin")}
                </button>
              )}
            </div>
          );
        })}
    </details>
  );
}
