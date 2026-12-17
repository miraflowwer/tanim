import CropArt from "../crops/CropArt";
import { Compare, History, Report, Sources } from "../../shared/History";
import { Stages, Landscape } from "./Welcome";
import { useMemo, useState } from "react";
import { Plan, Props, useLoad, useNames, valid } from "../../shared/shared";
import { Finder } from "./Finder";
import { parseArea } from "./draft";
type Workflow = Props & {
  draft: { step: number; previous?: string; resume?: number } | null;
  saved?: { plan: Plan; id: number };
  pending: boolean;
  move: (step: number) => void;
  edit: (p: Partial<Plan>) => void;
  swap: (crop: string) => void;
  register: () => void;

  another: () => void;
};
export default function Simulator(w: Workflow) {
  const { catalog: c, plan: p, draft, saved, move, edit, pending } = w;
  const { lang, t, describe, crop, place, quarter } = useNames(c);
  const step = draft?.step ?? 0;
  const [raw, setRaw] = useState<string>();
  function change(text: string) {
    setRaw(text);
    edit({ area: parseArea(text) });
  }
  const areaText =
    raw !== undefined && parseArea(raw) === p.area ? raw : String(p.area || "");

  const ok = valid(p.area);
  const load = useLoad<Report>(
    step >= 3 && ok ? "analysis" : "",
    t("Seasonal history", "Kasaysayan ng ani"),
    w.version,
    p,
  );
  const data = load.data;
  const parent = c.places.find((x) => x.id === p.place)?.parent;
  const covered = useMemo(
    () =>
      new Set(c.coverage.filter((x) => x.geo === parent).map((x) => x.crop)),
    [c.coverage, parent],
  );
  const places = useMemo(
    () =>
      c.places.map((x) => ({
        ...x,
        covered: c.coverage.some((y) => y.geo === x.parent),
      })),
    [c],
  );
  const crops = useMemo(
    () =>
      c.crops.map((x) => ({
        id: x.id,
        name: lang === "en" ? x.en + " / " + x.tl : x.tl + " / " + x.en,
        scientific: x.scientific,
        covered: covered.has(x.id),
      })),
    [c.crops, lang, covered],
  );
  const back = (
    <button
      disabled={pending}
      onClick={() => {
        move(step - 1);
        setRaw(undefined);
      }}
    >
      {t("Back", "Bumalik")}
    </button>
  );
  if (saved)
    return (
      <section className="receipt">
        <h1>{t("Planting plan registered", "Naitala ang plano")}</h1>
        <h2>{describe(saved.plan)}</h2>
        <p>
          {t(
            "Added to cooperative records",
            "Naidagdag sa tala ng kooperatiba",
          )}{" "}
          #{saved.id}
        </p>
        <a className="primary" href="#cooperative/members">
          {t("View cooperative records", "Tingnan ang tala ng kooperatiba")}
        </a>
        <a href="#map">
          {t("Explore the supply map", "Tingnan ang mapa ng suplay")}
        </a>
        <button onClick={w.another}>
          {t("Start another plan", "Magsimula ng ibang plano")}
        </button>
      </section>
    );
  return (
    <section
      className={step === 3 ? "planner result" : "planner form"}
      data-step={step}
    >
      <Stages step={step} move={move} pending={pending} />
      <div className="row stepbar">
        <b>
          {t("Step", "Hakbang")} {step} {t("of", "sa")} 4
        </b>
        <progress aria-label={t("Progress", "Pag-usad")} value={step} max={4} />
      </div>
      <div className="planning-body" key={step}>
        <div className="planning-title">
          {step === 1 ? (
            <>
              {" "}
              <h1>{t("Where and when?", "Saan at kailan?")}</h1>
              <p>
                {t(
                  "PSA history covers the province or region. Your local plans are grouped by municipality and harvest.",
                  "Panlalawigan o panrehiyon ang datos ng PSA. Ayon sa bayan at ani ang mga lokal na plano.",
                )}
              </p>
              <Landscape compact />
            </>
          ) : (
            <>
              <CropArt id={p.crop} />
              {step === 2 ? (
                <>
                  {" "}
                  <h1>{t("What are you planting?", "Ano ang itatanim mo?")}</h1>
                  <p>
                    {place(p.place)} · {quarter(p.quarter)}
                  </p>
                </>
              ) : step === 3 ? (
                <>
                  {" "}
                  <h1>{t("Harvest history", "Kasaysayan ng ani")}</h1>
                  <p>
                    {describe(p)} · {t("Local plan", "Lokal na plano")}
                  </p>
                </>
              ) : (
                <>
                  {" "}
                  {step === 4 && (
                    <h1>{t("Review your plan", "Suriin ang plano")}</h1>
                  )}
                  <p>
                    {t(
                      "Registration adds your plan to local cooperative records.",
                      "Madadagdag ang plano sa lokal na tala ng kooperatiba.",
                    )}
                  </p>
                </>
              )}
            </>
          )}
        </div>
        <div className="planning-fields">
          {step === 1 ? (
            <>
              {" "}
              <Finder
                label={t("Municipality or city", "Bayan o lungsod")}
                value={p.place}
                items={places}
                choose={(place) => edit({ place })}
              />
              <fieldset>
                <legend>{t("Expected harvest", "Inaasahang ani")}</legend>
                <div className="quarters">
                  {c.quarters.map((id) => (
                    <label key={id}>
                      <input
                        type="radio"
                        name="quarter"
                        checked={p.quarter === id}
                        onChange={() => edit({ quarter: id })}
                      />
                      {quarter(id)}
                    </label>
                  ))}
                </div>
              </fieldset>
              {!covered.size && (
                <p>
                  {t(
                    "No PSA history here. You can still register.",
                    "Walang datos ng PSA rito. Maaari pa ring magtala.",
                  )}
                </p>
              )}
            </>
          ) : step === 2 ? (
            <>
              {" "}
              <Finder
                label={t("Crop", "Pananim")}
                value={p.crop}
                items={crops}
                choose={(crop) => edit({ crop })}
              />
              {!covered.has(p.crop) && (
                <p role="status">
                  {t(
                    "No PSA history here for this crop. You can still register.",
                    "Walang datos ng PSA rito para sa pananim. Maaari pa ring magtala.",
                  )}
                </p>
              )}
              <label htmlFor="area">
                {t("Area in hectares", "Lawak sa ektarya")}
              </label>
              <div className="amount">
                <button
                  disabled={!ok || p.area <= 0.1}
                  onClick={() => change((p.area - 0.1).toFixed(1))}
                >
                  − 0.1
                </button>
                <input
                  id="area"
                  type="text"
                  inputMode="decimal"
                  value={areaText}
                  aria-invalid={!ok}
                  aria-describedby="hint"
                  onChange={(e) => change(e.target.value)}
                />
                <button
                  disabled={p.area >= 50}
                  onClick={() => change((p.area + 0.1).toFixed(1))}
                >
                  + 0.1
                </button>
              </div>
              <small id="hint" role="status">
                {!ok && areaText && t("Invalid area. ", "Di-wastong lawak. ")}
                {t(
                  "Enter 0.1 to 50 ha in steps of 0.1.",
                  "Maglagay ng 0.1 hanggang 50 ha, tig-0.1.",
                )}
              </small>
              <div className="chips">
                {[0.5, 1, 2, 5, 8, 15].map((n) => (
                  <button
                    key={n}
                    aria-pressed={p.area === n}
                    onClick={() => change(String(n))}
                  >
                    {n} ha
                  </button>
                ))}
              </div>
              <div className="amount">
                0.1 ha
                <input
                  type="range"
                  aria-label={t("Hectares", "Ektarya")}
                  min=".1"
                  max="50"
                  step=".1"
                  value={ok ? p.area : 0.1}
                  onChange={(e) => change(e.target.value)}
                />
                50 ha
              </div>
            </>
          ) : (
            <>
              {step === 4 && (
                <dl>
                  {[
                    [t("Location", "Lugar"), place(p.place)],
                    [t("Harvest", "Ani"), quarter(p.quarter)],
                    [t("Crop", "Pananim"), crop(p.crop)],
                    [t("Area", "Lawak"), p.area + " ha"],
                    [
                      t("Source", "Pinagmulan"),
                      t("Local plan", "Lokal na plano"),
                    ],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {(!data || load.stale) && load.fallback}
              {data && (
                <div aria-live="polite">
                  {load.stale && (
                    <b>{t("Previous result", "Lumang tantiya")}</b>
                  )}
                  {step === 3 && <History data={data} showSources={false} />}
                  <p>
                    <strong>{t("Local plans", "Lokal na plano")}</strong> ·{" "}
                    {data.current} ha + {p.area} ha = {data.projected} ha
                  </p>
                  {step === 3 && data.comparisons.length > 0 && (
                    <Compare
                      current={p.crop}
                      data={data}
                      crop={crop}
                      swap={w.swap}
                    />
                  )}
                  {draft?.previous && (
                    <button onClick={() => w.swap(draft.previous!)}>
                      {t("Return to", "Balikan")} {crop(draft.previous)}
                    </button>
                  )}
                  {step === 3 && <Sources data={data} />}
                </div>
              )}
            </>
          )}
        </div>
      </div>
      <div className="planner-controls">
        {back}
        {step === 1 ? (
          <button className="primary" onClick={() => move(2)}>
            {t("Continue", "Magpatuloy")}
          </button>
        ) : step === 2 ? (
          <button
            className="primary"
            disabled={!ok || w.busy}
            onClick={() => move(3)}
          >
            {t("See my result", "Tingnan ang resulta")}
          </button>
        ) : (
          data &&
          (step === 3 ? (
            <button
              className="primary"
              disabled={load.stale || w.busy}
              onClick={() => move(4)}
            >
              {t("Continue with this plan", "Ituloy ang planong ito")}
            </button>
          ) : (
            <button
              className="primary"
              disabled={w.busy || load.stale}
              onClick={w.register}
            >
              {t("Register planting plan", "Itala ang plano")}
            </button>
          ))
        )}
      </div>
    </section>
  );
}
