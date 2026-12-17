import { History, Profile } from "../../shared/History";
import { useState, useEffect } from "react";
import { Props, Select, useLoad, useNames } from "../../shared/shared";
import { Search, ChevronRight, ChevronLeft, BookOpen } from "lucide-react";
import CropArt from "./CropArt";
import "./library.css";
// Category membership from data/registry/crops.csv.
const categories: Record<string, string[]> = {
  root_crop: [
    "arrowroot",
    "cassava",
    "jicama",
    "pao_galiang",
    "purple_yam",
    "sweet_potato",
    "taro",
    "tugue",
    "white_potato",
  ],
  fruit: [
    "atis",
    "avocado",
    "banana",
    "calamansi",
    "camansi",
    "chico",
    "dragon_fruit",
    "duhat",
    "guava",
    "jackfruit",
    "kamias",
    "lanzones",
    "lemon",
    "lepote",
    "mandarin",
    "mango",
    "mangosteen",
    "melon",
    "orange",
    "papaya",
    "passion_fruit",
    "pili_nut",
    "pineapple",
    "pomelo",
    "rambutan",
    "santol",
    "sineguelas",
    "soursop",
    "star_apple",
    "strawberry",
    "tamarind",
    "watermelon",
  ],
  vegetable: [
    "bamboo_shoots",
    "banana_blossom",
    "bell_pepper",
    "bitter_gourd",
    "bottle_gourd",
    "broccoli",
    "cabbage",
    "camote_tops",
    "carrot",
    "cauliflower",
    "celery",
    "chayote",
    "chili_leaves",
    "chili_pepper",
    "chinese_cabbage",
    "cucumber",
    "eggplant",
    "garlic",
    "green_papaya",
    "habichuelas",
    "jackfruit_young",
    "kangkong",
    "lettuce",
    "malunggay_leaves",
    "mustard_greens",
    "okra",
    "onion",
    "paco",
    "patola",
    "pechay",
    "radish",
    "squash",
    "squash_tops",
    "string_bean",
    "taro_leaves",
    "tomato",
  ],
  herb: ["basil", "lemongrass", "oregano"],
  legume: [
    "cowpea",
    "kidney_bean",
    "lima_bean",
    "mung_bean",
    "peanut",
    "pigeon_pea",
    "sweet_peas",
    "winged_bean",
  ],
  spice: ["ginger", "turmeric"],
};
const pageSize = 9;

export default function Library({ route, catalog: c, plan, start }: Props) {
  const { lang, t } = useNames(c);
  const [q, search] = useState(""),
    [area, choose] = useState(
      c.places.find((x) => x.id === plan.place)?.parent,
    );
  const id = c.crops.find((x) => x.id === route.split("/")[1])?.id ?? "";
  const pick = (id: string) =>
    (location.hash = id ? "library/" + id : "library");
  const [only, restrict] = useState(false);
  const [category, group] = useState("");
  const [page, go] = useState(0);
  const labels: Record<string, string> = {
    root_crop: t("Root crops", "Lamang-ugat"),
    fruit: t("Fruits", "Prutas"),
    vegetable: t("Vegetables", "Gulay"),
    herb: t("Herbs", "Halamang-gamot"),
    legume: t("Legumes", "Mga legumbre"),
    spice: t("Spices", "Pampalasa"),
  };
  function reset() {
    group("");
    setMetric("");
    search("");
    restrict(false);
    go(0);
  }
  const references = new Set(c.coverage.map((x) => x.crop));
  const [season, setSeason] = useState(plan.quarter[1]);
  const [metric, setMetric] = useState("");
  const { data, fallback } = useLoad<Profile>(
    id
      ? "crops/" +
          encodeURIComponent(id) +
          "?geo=" +
          encodeURIComponent(area ?? "") +
          "&q=" +
          season
      : "",
    t("Crop profile", "Detalye ng pananim"),
  );
  const matches = c.crops
    .filter(
      (x) =>
        (!category || categories[category].includes(x.id)) &&
        (!metric || x.indicators.includes(metric)) &&
        (!only || references.has(x.id)) &&
        [x.en, x.tl, x.scientific]
          .join(" ")
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
    )
    .sort((a, b) =>
      a[lang].localeCompare(b[lang], lang === "tl" ? "fil" : "en"),
    );
  const current = Math.min(
    page,
    Math.max(0, Math.ceil(matches.length / pageSize) - 1),
  );
  const offset = current * pageSize;
  const item = c.crops.find((x) => x.id === id);

  useEffect(() => {
    document.querySelector("main")?.focus();
  }, [id]);
  if (!item)
    return (
      <section className="crop-library">
        <div className="library-top">
          <h1>{t("Find a crop", "Maghanap ng pananim")}</h1>
          <label className="library-search">
            <Search size={19} aria-hidden />
            <input
              type="search"
              aria-label={t(
                "English, Tagalog or scientific name",
                "Ingles, Tagalog o pang-agham na pangalan",
              )}
              placeholder={t(
                "Search by English, Tagalog or scientific name",
                "Hanapin sa Ingles, Tagalog o pang-agham na pangalan",
              )}
              value={q}
              onChange={(e) => {
                search(e.target.value);
                go(0);
              }}
            />
          </label>
        </div>
        <div className="library-tools">
          <div className="library-modes">
            <button
              aria-pressed={!only}
              onClick={() => {
                restrict(false);
                go(0);
              }}
            >
              {t("All crops", "Lahat")} ({c.crops.length})
            </button>
            <button
              aria-pressed={only}
              onClick={() => {
                restrict(true);
                go(0);
              }}
            >
              <BookOpen size={16} aria-hidden />
              {t("With official data", "Datos ng PSA")} ({references.size})
            </button>
            <Select
              label={t("Indicator", "Sukatan")}
              items={[
                { id: "", name: t("Any", "Lahat") },
                { id: "price", name: t("Price", "Presyo") },
                { id: "production", name: t("Production", "Produksyon") },
                { id: "area", name: t("Area", "Lawak") },
              ]}
              value={metric}
              change={(v) => {
                setMetric(v);
                go(0);
              }}
            />
          </div>
          <div
            className="library-groups"
            role="group"
            aria-label={t("Category", "Kategorya")}
          >
            {[
              "",
              "vegetable",
              "fruit",
              "root_crop",
              "legume",
              "herb",
              "spice",
            ].map((key) => (
              <button
                key={key}
                aria-pressed={category === key}
                onClick={() => {
                  group(key);
                  go(0);
                }}
              >
                {key ? labels[key] : t("All types", "Lahat ng uri")}
              </button>
            ))}
          </div>
        </div>
        <div className="library-pages">
          <span role="status">
            {matches.length ? offset + 1 : 0}–
            {Math.min(offset + pageSize, matches.length)} {t("of", "sa")}{" "}
            {matches.length} {t("crops", "pananim")}
          </span>
          {(q || category || only) && (
            <button onClick={reset}>{t("Reset", "I-reset")}</button>
          )}
          <button
            aria-label={t("Previous page", "Nakaraang pahina")}
            disabled={!current}
            onClick={() => go(current - 1)}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            aria-label={t("Next page", "Susunod na pahina")}
            disabled={offset + pageSize >= matches.length}
            onClick={() => go(current + 1)}
          >
            <ChevronRight size={18} />
          </button>
        </div>
        {!matches.length && (
          <p>
            {t(
              "No crops found. Try another name or reset the filters.",
              "Walang nahanap na pananim. Subukan ang ibang pangalan o i-reset ang mga filter.",
            )}
          </p>
        )}
        <div className="cards library-grid">
          {matches.slice(offset, offset + pageSize).map((x) => (
            <button key={x.id} onClick={() => pick(x.id)}>
              <CropArt id={x.id} />
              <span>
                <b>{x[lang]}</b>
                {x.en !== x.tl && <span>{x[lang === "en" ? "tl" : "en"]}</span>}
                <i>{x.scientific}</i>
                {references.has(x.id) && (
                  <small>
                    <BookOpen size={13} aria-hidden />
                    {t("PSA data", "Datos ng PSA")}
                  </small>
                )}
              </span>
              <ChevronRight size={17} aria-hidden />
            </button>
          ))}
        </div>
      </section>
    );
  return (
    <section>
      <button onClick={() => pick("")}>
        {t("Back to search", "Bumalik sa paghahanap")}
      </button>
      <h1 className="crop-title">
        <CropArt id={item.id} />
        {item[lang]}
      </h1>
      <i>{item.scientific}</i> · {item[lang === "en" ? "tl" : "en"]}
      <Select
        label={t("Region or province", "Rehiyon o lalawigan")}
        items={c.areas}
        value={area ?? ""}
        change={choose}
      />
      <Select
        label={t("Season", "Panahon")}
        items={["1", "2", "3", "4"].map((id) => ({ id, name: "Q" + id }))}
        value={season}
        change={setSeason}
      />
      {data ? <History data={data} /> : fallback}
      <button className="primary" onClick={() => start({ ...plan, crop: id })}>
        {t("Use this crop in my plan", "Gamitin sa plano ko")}
      </button>
    </section>
  );
}
