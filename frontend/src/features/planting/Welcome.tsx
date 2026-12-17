import { Check, ArrowRight } from "lucide-react";
import CropArt from "../crops/CropArt";
import "./entry.css";
import { initial, Props, useNames, useText } from "../../shared/shared";
import type { Draft } from "./draft";
export function Stages({
  step = 0,
  move,
  pending,
}: {
  step?: number;
  move?: (step: number) => void;
  pending?: boolean;
}) {
  const { t } = useText();
  return (
    <ol className="plan-stages" aria-label={t("Planning steps", "Mga hakbang")}>
      {[
        t("Place & time", "Lugar at oras"),
        t("Crop & area", "Pananim at sukat"),
        t("History", "Kasaysayan"),
        t("Review", "Suriin"),
      ].map((label, i) => (
        <li key={label} aria-current={step === i + 1 ? "step" : undefined}>
          <span aria-hidden="true">
            {i + 1 < step ? <Check size={17} /> : i + 1}
          </span>
          {move && i + 1 < step ? (
            <button disabled={pending} onClick={() => move(i + 1)}>
              {label}
            </button>
          ) : (
            label
          )}
        </li>
      ))}
    </ol>
  );
}
export function Landscape({ compact = false } = {}) {
  return (
    <svg
      className="plan-landscape"
      viewBox={compact ? "0 40 400 280" : "0 0 400 480"}
      preserveAspectRatio={compact ? "none" : "xMidYMid slice"}
      aria-hidden="true"
    >
      <path fill="#ffe4ab" d="M0 0H400V480H0Z" />
      <circle cx="257" cy="161" r="91" fill="#ff953f" />
      <path
        fill="#fff5d5"
        d="M-30 116q40-39 72-21c28-61 82-38 85 1q35-4 57 20Zm300 14q16-22 40-17c22-45 64-36 74-8l40 25Z"
      />
      <g
        className="swallows"
        fill="none"
        stroke="#173f35"
        strokeWidth="3"
        strokeLinecap="round"
      >
        <path d="M158 145q10 0 16 8 3-10 15-12m-4-16q6 0 10 5 4-7 10-7m-70 42q6 0 10 5 4-7 10-7" />
      </g>
      <path
        fill="#82a68a"
        d="M0 177L66 141 170 207 263 167 302 182 400 121V480H0Z"
      />
      <path fill="#427e69" d="M0 199Q83 166 187 220Q252 235 400 155V480H0Z" />
      <path fill="#b2ce55" d="M0 210Q90 188 280 235L400 198V480H0Z" />
      <path fill="#ffca54" d="M0 226Q178 251 400 217V480H0Z" />
      <path
        fill="#fff0bd"
        d="M168 230Q379 250 180 280T140 420H280Q88 334 235 293T168 230"
      />
      <g transform="translate(72 184)">
        <path fill="#613826" d="M0 24h83v31H0z" />
        <path fill="#fff1c2" d="M0 24l21-23 21 23v31H0z" />
        <path fill="#cf4b26" d="M-9 29L17 0h50l26 29H40L17 7 0 29Z" />
        <path fill="#203f31" d="M14 35h13v20H14zm38-1h19v12H52z" />
      </g>
      <path fill="#719831" d="M0 233Q93 215 224 261Q60 272 0 308Z" />
      <path
        fill="#186044"
        d="M400 215Q337 239 279 242Q366 253 184 301T0 405V480H400Z"
      />
      <g fill="none" stroke="#a7cf69">
        {Array.from({ length: 11 }, (_, i) => (
          <path
            key={i}
            strokeWidth={3 + i}
            d={`M-20 ${431 + i * 40} Q105 ${330 + i * 21} 430 ${249 + i * 8}`}
          />
        ))}
      </g>
      <g fill="#103f32">
        <path d="M356 293q-3-93-36-146 43 54 53 146Z" />
        {[-65, -28, 10, 48, 91, 145, 184].map((angle) => (
          <path
            key={angle}
            transform={`translate(322 150) rotate(${angle})`}
            d="M0 0Q50-55 91 8L62-6l5 9-22-12 4 8-19-8Z"
          />
        ))}
        <path d="M0 480V331q33 22 43 89-2-78 38-108-2 72-23 117 33-55 89-63-52 34-66 80 52-42 111-27-57 18-89 61Z" />
      </g>
    </svg>
  );
}
const empty = { places: [], crops: [] };
export function Welcome(w: {
  notice: React.ReactNode;
  footer: React.ReactNode;
  catalog?: Props["catalog"];
  draft: Draft | null;
  move: (step: number) => void;
  start: Props["start"];
  discard: () => void;
}) {
  const { catalog: c, draft, move, start } = w;
  const { t, crop } = useNames(c ?? empty);
  const season = c?.quarters.find((q) => q.startsWith("Q1 "));

  return (
    <section className="welcome planting-home">
      <Landscape />
      <div className="planting-copy">
        <h1>
          {t("What if everyone plants", "Paano kung pareho kayo ng")}{" "}
          <em>{t("the same crop?", "itatanim?")}</em>
        </h1>
        <p className="planting-lead">
          {t(
            "Explore past harvests and farmgate prices before buying seeds.",
            "Tingnan ang ani at presyo sa bukid bago bumili ng binhi.",
          )}
        </p>
        {w.notice}
        {draft && (
          <article className="draft-summary resume-plan compact">
            <button className="primary" onClick={() => move(draft.resume ?? 1)}>
              <svg
                width="82"
                height="38"
                viewBox="0 0 82 38"
                aria-hidden="true"
              >
                <path
                  stroke="#fcd476"
                  fill="none"
                  strokeWidth="2"
                  d="M8 27L30 11L52 27L74 11"
                />
                {[0, 1, 2, 3].map((n) => (
                  <circle
                    key={n}
                    cx={8 + n * 22}
                    cy={n % 2 ? 11 : 27}
                    r="6"
                    stroke="#ffd278"
                    strokeWidth="2"
                    fill={n < (draft.resume ?? 1) ? "#ffd278" : "#123e31"}
                  />
                ))}
              </svg>
              <strong>
                {t("Continue", "Ituloy")} {crop(draft.plan.crop)}
                <small>
                  {t("Step", "Hakbang")} {draft.resume ?? 1}/4
                </small>
              </strong>
            </button>
            <button className="discard-plan" onClick={w.discard}>
              <svg
                width="18"
                height="18"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path d="M2 5H18M7 5V2H13V5M4 5L5 18H15L16 5M8 8V15M12 8V15" />
              </svg>
              {t("Discard", "Burahin")}
            </button>
          </article>
        )}
        <button
          className="start-planting primary"
          disabled={!c}
          onClick={() => {
            if (!c) return;
            start(initial(c));
          }}
        >
          {t("Start a new plan", "Gumawa ng sariling plano")}
          <ArrowRight size={19} />
        </button>
        {c && season && (
          <button
            className="try-harvest"
            onClick={() =>
              start({ ...initial(c), quarter: season, area: 8 }, 3)
            }
          >
            <CropArt id="purple_yam" />
            <span>
              <strong>
                {t(
                  "Try the La Trinidad ube example",
                  "Subukan ang halimbawa ng ube sa La Trinidad",
                )}
              </strong>
              <small>
                {crop("purple_yam")} · 8 ha · {season}
              </small>
            </span>
            <svg
              aria-hidden="true"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M4 12h16m-7-7 7 7-7 7" />
            </svg>
          </button>
        )}
        {c && (
          <p className="entry-note">
            {t(
              "Explore real PSA history. The example stays a draft until you register it.",
              "Tingnan ang datos ng PSA. Burador lang ang halimbawa hanggang iparehistro mo ito.",
            )}
          </p>
        )}
      </div>
      {w.footer}
    </section>
  );
}
