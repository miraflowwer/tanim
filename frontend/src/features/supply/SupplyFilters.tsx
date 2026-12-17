import { useLayoutEffect, useRef, useState } from "react";
import {
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
  Sprout,
  X,
} from "lucide-react";
import { Catalog, Plan, useNames } from "../../shared/shared";
import "./picker.css";

type Selection = Pick<Plan, "crop" | "quarter">;
type Field = keyof Selection;
type Props = {
  catalog: Catalog;
  value: Selection;
  apply: (value: Selection) => void;
};
const fields = ["crop", "quarter"] as const;
const pageSize = 6;

export default function SupplyFilters(props: Props) {
  const [open, setOpen] = useState<Field>();
  const { t, crop, quarter } = useNames(props.catalog);
  return (
    <div className="fields supply-filters">
      {fields.map((field) => (
        <button
          key={field}
          type="button"
          aria-haspopup="dialog"
          onClick={() => setOpen(field)}
        >
          <small>
            {field === "crop" ? t("Crop", "Pananim") : t("Harvest", "Ani")}
          </small>
          <span>
            {field === "crop"
              ? crop(props.value.crop)
              : quarter(props.value.quarter)}
          </span>
          <ChevronDown size={17} aria-hidden />
        </button>
      ))}
      {open && (
        <Picker {...props} initial={open} close={() => setOpen(undefined)} />
      )}
    </div>
  );
}

function Picker({
  catalog: c,
  value,
  apply,
  initial,
  close,
}: Props & { initial: Field; close: () => void }) {
  const { t, lang, crop, quarter } = useNames(c);
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, select] = useState(value);
  const [field, switchTo] = useState(initial);
  const [query, search] = useState("");
  const [group, filter] = useState("");
  const [page, go] = useState(0);
  async function dismiss(save = false) {
    const node = dialog.current;
    if (!node || node.dataset.closing) return;
    node.dataset.closing = "true";
    const exit = node
      .getAnimations()
      .find(
        (motion) =>
          motion instanceof CSSAnimation &&
          motion.animationName === "picker-out",
      );
    if (exit) await exit.finished.catch(() => {});
    if (!node.isConnected) return;
    node.close();
    close();
    if (save) apply(draft);
  }
  useLayoutEffect(() => {
    dialog.current?.showModal();
    dialog.current?.querySelector("input")?.focus();
  }, []);
  const crops = field === "crop";
  const labels = { crop: t("Crop", "Pananim"), quarter: t("Harvest", "Ani") };
  const groups = crops
    ? ["A–F", "G–L", "M–R", "S–Z"]
    : [...new Set(c.quarters.map((id) => id.slice(3)))].sort();
  const items = crops
    ? c.crops
        .map((x) => ({
          id: x.id,
          title: x[lang],
          detail: x[lang === "en" ? "tl" : "en"],
          keywords: x.scientific,
          group:
            groups[
              ["F", "L", "R", "Z"].findIndex(
                (end) => x[lang][0].toUpperCase() <= end,
              )
            ],
        }))
        .sort((a, b) =>
          a.title.localeCompare(b.title, lang === "tl" ? "fil" : "en"),
        )
    : c.quarters
        .map((id) => {
          const months = Array.from({ length: 3 }, (_, i) =>
            new Date(2024, (Number(id[1]) - 1) * 3 + i, 1).toLocaleString(
              lang === "tl" ? "fil" : "en",
              { month: "long" },
            ),
          );
          return {
            id,
            title: quarter(id),
            detail: id.slice(0, 2),
            keywords: id + " " + months.join(" "),
            group: id.slice(3),
          };
        })
        .sort(
          (a, b) => a.group.localeCompare(b.group) || a.id.localeCompare(b.id),
        );
  const terms = query.trim().toLowerCase().split(/\s+/);
  const matches = items.filter(
    (x) =>
      (!group || x.group === group) &&
      terms.every((term) =>
        [x.title, x.detail, x.keywords].join(" ").toLowerCase().includes(term),
      ),
  );
  const pages = Math.ceil(matches.length / pageSize);
  function reset() {
    search("");
    filter("");
    go(0);
  }
  function tab(key: Field) {
    switchTo(key);
    reset();
  }
  const hint = crops
    ? t("Search crops by name", "Hanapin ang pananim")
    : t("Search month, quarter or year", "Hanapin ang buwan, quarter o taon");
  return (
    <dialog
      className="supply-picker"
      ref={dialog}
      aria-labelledby="supply-title"
      onCancel={(event) => {
        event.preventDefault();
        void dismiss();
      }}
    >
      <div className="picker-head">
        <h2 id="supply-title">{t("Map filters", "Mga filter ng mapa")}</h2>
        <button aria-label={t("Close", "Isara")} onClick={() => dismiss()}>
          <X size={20} />
        </button>
      </div>
      <div role="tablist" aria-label={t("Filters", "Mga filter")}>
        {fields.map((key) => {
          const Icon = key === "crop" ? Sprout : CalendarDays;
          return (
            <button
              key={key}
              role="tab"
              id={"filter-" + key}
              aria-controls="filter-options"
              aria-selected={key === field}
              tabIndex={key === field ? 0 : -1}
              onClick={() => tab(key)}
              onKeyDown={(e) => {
                if (
                  ["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)
                ) {
                  e.preventDefault();
                  const next =
                    e.key === "Home"
                      ? "crop"
                      : e.key === "End"
                        ? "quarter"
                        : crops
                          ? "quarter"
                          : "crop";
                  tab(next);
                  document.getElementById("filter-" + next)?.focus();
                }
              }}
            >
              <small>
                <Icon size={16} aria-hidden />
                {labels[key]}
              </small>
              {key === "crop" ? crop(draft.crop) : quarter(draft.quarter)}
            </button>
          );
        })}
      </div>
      <div
        role="tabpanel"
        id="filter-options"
        aria-labelledby={"filter-" + field}
      >
        <div className="picker-search">
          <Search size={18} aria-hidden />
          <input
            type="search"
            placeholder={hint}
            aria-label={hint}
            value={query}
            onChange={(e) => {
              search(e.target.value);
              go(0);
            }}
          />
        </div>
        <div className="picker-groups">
          {["", ...groups].map((g) => (
            <button
              key={g}
              aria-pressed={group === g}
              onClick={() => {
                filter(g);
                go(0);
              }}
            >
              {g || t("All", "Lahat")}
            </button>
          ))}
        </div>
        <div className="picker-grid" key={JSON.stringify([field, group, page])}>
          {matches.slice(page * pageSize, (page + 1) * pageSize).map((x) => (
            <button
              key={x.id}
              aria-pressed={draft[field] === x.id}
              onClick={() => select({ ...draft, [field]: x.id })}
            >
              <span>
                {x.title}
                {x.detail !== x.title && <small>{x.detail}</small>}
              </span>
              {draft[field] === x.id && <Check aria-hidden size={18} />}
            </button>
          ))}
          {!matches.length && (
            <div role="status">
              {t("No matches.", "Walang resulta.")}{" "}
              <button onClick={reset}>
                {t("Clear filters", "Alisin ang mga filter")}
              </button>
            </div>
          )}
        </div>
        <div className="picker-pages">
          <small role="status">
            {matches.length ? page * pageSize + 1 : 0}–
            {Math.min(matches.length, (page + 1) * pageSize)} {t("of", "sa")}{" "}
            {matches.length}
          </small>
          {pages > 1 && (
            <>
              <button
                disabled={!page}
                aria-label={t("Previous", "Nakaraan")}
                onClick={() => go(page - 1)}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                disabled={page + 1 >= pages}
                aria-label={t("Next", "Susunod")}
                onClick={() => go(page + 1)}
              >
                <ChevronRight size={18} />
              </button>
            </>
          )}
        </div>
      </div>
      <div className="picker-actions">
        <button onClick={() => dismiss()}>{t("Cancel", "Kanselahin")}</button>
        <button
          className="primary"
          onClick={() => {
            void dismiss(true);
          }}
        >
          {t("Apply filters", "Ilapat ang mga filter")}
        </button>
      </div>
    </dialog>
  );
}
