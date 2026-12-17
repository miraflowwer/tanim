import { useMemo, useId, useState, useEffect } from "react";
import { useText } from "../../shared/shared";
export function Finder({
  label,
  items,
  value,
  choose,
}: {
  label: string;
  items: { id: string; name: string; covered: boolean; scientific?: string }[];
  value: string;
  choose: (id: string) => void;
}) {
  const { t } = useText(),
    id = useId();
  const [query, set] = useState<string | null>(null),
    [index, active] = useState(0);
  const open = query !== null;
  const { matches, total } = useMemo(() => {
    if (query === null) return { matches: [], total: 0 };
    const q = query.trim().toLowerCase();
    const ranked = items
      .flatMap((item) => {
        const names = [
          item.name,
          ...(item.scientific ? [item.scientific] : []),
        ].map((name) => name.toLowerCase());
        if (!names.some((name) => name.includes(q))) return [];
        const rank =
          (names.some((name) => name.startsWith(q)) ? 0 : 2) +
          (item.covered ? 0 : 1);
        return [{ item, rank }];
      })
      .sort((a, b) => a.rank - b.rank);
    return {
      matches: ranked.slice(0, 40).map((x) => x.item),
      total: ranked.length,
    };
  }, [items, query]);
  const option = id + index;
  useEffect(() => {
    if (open)
      document.getElementById(option)?.scrollIntoView({ block: "nearest" });
  }, [option, open]);
  function update(q: string | null) {
    set(q);
    active(0);
  }
  function pick(i: number) {
    if (matches[i]) {
      choose(matches[i].id);
      update(null);
    }
  }
  return (
    <div>
      <label>
        {label}
        <input
          role="combobox"
          autoComplete="off"
          aria-expanded={open}
          aria-controls={id}
          aria-autocomplete="list"
          aria-activedescendant={open && matches[index] ? option : undefined}
          value={query ?? items.find((x) => x.id === value)?.name ?? ""}
          placeholder={t("Search", "Maghanap")}
          onFocus={() => update("")}
          onClick={() => {
            if (!open) update("");
          }}
          onBlur={() => update(null)}
          onChange={(e) => update(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") update(null);
            if (e.key === "Enter" && open) {
              e.preventDefault();
              pick(index);
            }
            if (["ArrowDown", "ArrowUp"].includes(e.key)) {
              e.preventDefault();
              if (!open) update("");
              else
                active(
                  Math.max(
                    0,
                    Math.min(
                      matches.length - 1,
                      index + (e.key === "ArrowDown" ? 1 : -1),
                    ),
                  ),
                );
            }
          }}
        />
      </label>
      <div
        hidden={!open}
        className="choices"
        id={id}
        role="listbox"
        aria-label={label}
      >
        {open &&
          matches.map((x, i) => (
            <div
              key={x.id}
              id={id + i}
              role="option"
              aria-selected={index === i}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pick(i)}
            >
              {x.name}{" "}
              {x.covered && <small>{t("PSA data", "Datos ng PSA")}</small>}
            </div>
          ))}
      </div>
      {total > matches.length && (
        <p role="status">
          {t(
            `Showing 40 of ${total} matches — type to narrow`,
            `40 sa ${total} tugma — mag-type para salain`,
          )}
        </p>
      )}
      {open && !matches.length && (
        <p role="status">{t("No matches", "Walang tugma")}</p>
      )}
    </div>
  );
}
