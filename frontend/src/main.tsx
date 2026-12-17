import {
  Component,
  lazy,
  Suspense,
  ReactNode,
  useState,
  useEffect,
  useContext,
  useReducer,
  useRef,
} from "react";
import { createRoot } from "react-dom/client";

import {
  initial,
  api,
  Catalog,
  Locale,
  Language,
  Plan,
  Service,
  transient,
  useLoad,
  useReason,
  valid,
  useText,
  Failure,
} from "./shared/shared";
import { Welcome } from "./features/planting/Welcome";
const Simulator = lazy(() => import("./features/planting/Simulator"));
import { restore, reducer } from "./features/planting/draft";
import { Chrome, Modal, Prompt } from "./shared/Chrome";
const Supply = lazy(() => import("./features/supply/Supply"));
const Library = lazy(() => import("./features/crops/Library"));
const Ledger = lazy(() => import("./features/cooperative/Ledger"));
import "./style.css";

class Boundary extends Component<{
  children: ReactNode;
  retry: string;
  home: string;
}> {
  state = { failed: false, detail: "" };
  static getDerivedStateFromError(error: unknown) {
    return { failed: true, detail: String(error) };
  }
  render() {
    return this.state.failed ? (
      <section role="alert">
        {import.meta.env.DEV && (
          <details>
            <summary>Error</summary>
            {this.state.detail}
          </details>
        )}
        <button onClick={() => this.setState({ failed: false })}>
          {this.props.retry}
        </button>
        <button
          onClick={() => {
            location.hash = "plan";
            location.reload();
          }}
        >
          {this.props.home}
        </button>
      </section>
    ) : (
      this.props.children
    );
  }
}
function App() {
  const [lang, language] = useState<Language>(() => {
    try {
      const l = localStorage.getItem("tanim_lang");
      if (l === "en" || l === "tl") return l;
    } catch {}
    return /^(tl|fil)/i.test(navigator.language) ? "tl" : "en";
  });
  const [offline, setOffline] = useState(false),
    [epoch, refresh] = useState(0);
  const disconnected = useRef(false);
  const [probing, setProbing] = useState(false);
  const checking = useRef(false);
  async function probe() {
    if (checking.current) return;
    checking.current = true;
    setProbing(true);
    try {
      await api("health");
      setOffline(false);
      if (disconnected.current) refresh((n) => n + 1);
      disconnected.current = false;
    } catch {
      disconnected.current = true;
      setOffline(true);
    } finally {
      checking.current = false;
      setProbing(false);
    }
  }
  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem("tanim_lang", lang);
    } catch {}
  }, [lang]);
  return (
    <Locale.Provider value={lang}>
      <Service.Provider value={{ offline, epoch, probe }}>
        <Shell
          probing={probing}
          toggle={() => language(lang === "en" ? "tl" : "en")}
        />
      </Service.Provider>
    </Locale.Provider>
  );
}
const route = () => location.hash.slice(1) || "plan";
function Shell({ toggle, probing }: { probing: boolean; toggle: () => void }) {
  const { lang, t } = useText(),
    { offline, probe } = useContext(Service);
  const pages: Record<string, string> = {
    plan: t("Plan a planting", "Magplano ng tanim"),
    map: t("Supply map", "Mapa ng suplay"),
    library: t("Crop library", "Mga pananim"),
    cooperative: t("Cooperative", "Kooperatiba"),
  };
  const [view, show] = useState(route);
  const root = view.split(/[/?]/)[0];
  const page = Object.hasOwn(pages, root) ? root : "plan";
  const [prompt, ask] = useState<Prompt>();
  const about = () =>
    ask({
      title: t("About & sources", "Tungkol at sanggunian"),
      body: (
        <div className="about-copy">
          <h3>{t("Seasonal comparisons", "Paghahambing ng mga panahon")}</h3>
          <p>{t(
            "TANIM compares past harvests and farmgate prices using data from PSA OpenSTAT.",
            "Ginagamit ng TANIM ang datos ng PSA OpenSTAT para ihambing ang mga nakaraang ani at presyo sa bukid.",
          )}</p>
          <h3>{t("Local totals", "Lokal na kabuuan")}</h3>
          <p>{t(
            "Only plans registered here count toward local totals. Drafts are excluded.",
            "Mga planong nakarehistro rito lang ang kasama sa kabuuan. Hindi kasama ang mga draft.",
          )}</p>
          <h3>{t("Data sources", "Mga sanggunian")}</h3>
          <p>PSA OpenSTAT · PSGC · DA · geoBoundaries</p>
          <div className="about-credits">
            <strong>TANIM · Team QCUltivators</strong>
            Quezon City University<br />
            2026 UPLB NextGen Agri Hackathon Top 10 Finalist
            <ul className="about-team">
              {[
                ["Gabriel Ardee Laraño", "miraflowwer", t("Lead full-stack developer", "Pangunahing full-stack developer")],
                ["Jemuel A. Villaret", "jemuelvi", t("Supporting backend developer", "Katuwang na backend developer")],
                ["Kennz Christian M. Balite", "silentshiro-g1thub", t("Supporting frontend developer", "Katuwang na frontend developer")],
              ].map(([name, handle, role]) => (
                <li key={handle}>
                  <a href={`https://github.com/${handle}`} target="_blank" rel="noopener noreferrer">
                    {name} <span aria-hidden="true">↗</span>
                    <span className="about-profile">GitHub</span>
                  </a>
                  {role}
                </li>
              ))}
            </ul>
          </div>
        </div>
      ),
    });
  const [catalog, cache] = useState<Catalog>();
  const [ready, setReady] = useState(() => route() !== "plan");
  useEffect(() => {
    if (ready) return;
    // Start secondary requests after the cover paints. Hidden tabs and
    // browsers without paint timing still need a working catalog.
    let observer: PerformanceObserver | undefined;
    function loadCatalog() {
      observer?.disconnect();
      window.clearTimeout(fallback);
      setReady(true);
      for (const font of ["1rem Archivo", "700 1rem Bitter"])
        void document.fonts.load(font).catch(() => {
          /* CSS provides local fallbacks. */
        });
    }
    const fallback = window.setTimeout(loadCatalog, 500);
    if (window.PerformanceObserver?.supportedEntryTypes?.includes("paint")) {
      observer = new PerformanceObserver((list) => {
        if (list.getEntriesByName("first-contentful-paint").length)
          loadCatalog();
      });
      observer.observe({ type: "paint", buffered: true });
    } else loadCatalog();
    return () => {
      observer?.disconnect();
      window.clearTimeout(fallback);
    };
  }, [ready]);
  const a = useLoad<Pick<Catalog, "quarters" | "version" | "retrieved">>(
    ready ? "planning-options" : "",
    t("Harvest periods", "Panahon ng ani"),
  );
  const b = useLoad<Pick<Catalog, "places" | "coverage" | "areas">>(
    ready ? "geographies" : "",
    t("Locations", "Mga lugar"),
  );
  const c = useLoad<Catalog["crops"]>(
    ready ? "crops" : "",
    t("Crops", "Mga pananim"),
  );
  const catalogError = a.error || b.error || c.error;
  const incompatible = a.error === "validation" || catalogError === "invalid";
  const catalogNotice =
    !catalog &&
    !offline &&
    (catalogError ? (
      <div className="catalog-notice" role="alert">
        <strong>
          {t("Planning data couldn’t load", "Hindi makuha ang datos")}
        </strong>
        <span>
          {incompatible
            ? t(
                "The local API may be out of date. Restart pnpm dev, then retry.",
                "Maaaring luma ang lokal na API. I-restart ang pnpm dev at subukang muli.",
              )
            : t(
                "Check that TANIM is running, then retry.",
                "Tiyaking nakabukas ang TANIM at subukang muli.",
              )}
        </span>
        <button onClick={() => location.reload()}>
          {t("Retry", "Subukan muli")}
        </button>
      </div>
    ) : (
      <p role="status">
        {t(
          "Loading crops, places and harvest periods…",
          "Kinukuha ang mga pananim, lugar at panahon ng ani…",
        )}
      </p>
    ));
  const [draft, dispatch] = useReducer(reducer, null);
  const [saved, receipt] = useState<{ id: number; plan: Plan }>();
  useEffect(() => {
    const detail =
      page === "plan"
        ? saved
          ? t("Plan registered", "Naitala ang plano")
          : draft?.step
            ? t("Step", "Hakbang") + " " + draft.step
            : ""
        : view === "cooperative/members"
          ? t("Members", "Mga kasapi")
          : view === "cooperative/groups"
            ? t("Groups", "Mga pangkat")
            : page === "library"
              ? catalog?.crops.find((x) => x.id === view.split("/")[1])?.[lang]
              : "";
    document.title = [detail, pages[page], "TANIM"].filter(Boolean).join(" · ");
  }, [view, page, lang, draft?.step, saved, catalog]);
  const [version, update] = useState(0),
    [busy, lock] = useState(false);
  type Operation = "register" | "remove";
  const [notice, notify] = useState<{
    op: Operation;
    error?: Failure;
    submitted?: Plan;
  }>();
  const [lookup, setLookup] = useState<Plan>();
  useEffect(() => {
    if (page !== "cooperative") setLookup(undefined);
  }, [page]);
  const reason = useReason();
  useEffect(() => {
    if (a.data && b.data && c.data) {
      const next = { ...a.data, ...b.data, crops: c.data };
      if (!catalog) {
        const old = restore(next);
        if (old) dispatch({ type: "restore", draft: old });
        else if (/^plan\/[1-4]$/.test(route()))
          dispatch({ type: "begin", plan: initial(next) });
      }
      cache(next);
    }
  }, [a.data, b.data, c.data]);
  useEffect(() => {
    if (catalog)
      try {
        if (draft) sessionStorage.setItem("planting", JSON.stringify(draft));
        else sessionStorage.removeItem("planting");
      } catch {
        console.warn("Session storage unavailable");
      }
  }, [draft, catalog]);
  useEffect(() => {
    const change = () => {
      show(route());
      ask(undefined);
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    if (!catalog || busy || page !== "plan") return;
    const requested = /^plan\/[1-4]$/.test(view) ? Number(view.slice(-1)) : 0;
    if (!draft) {
      if (requested) history.replaceState(null, "", "#plan");
      return;
    }
    const step = valid(draft.plan.area) ? requested : Math.min(requested, 2);
    if (step !== requested) go("plan/" + step);
    if (step !== draft.step) dispatch({ type: "move", step });
  }, [view, catalog, busy, draft]);
  useEffect(() => {
    document.querySelector("main")?.focus();
    document.querySelector(".tab-content")?.scrollTo(0, 0);
  }, [page, page === "library" ? view : "", draft?.step, saved, !!catalog]);
  function go(to: string) {
    location.hash = to;
    show(to);
  }
  function start(plan: Plan, step = 1) {
    if (busy) return;
    const begin = () => {
      receipt(undefined);
      notify(undefined);
      dispatch({ type: "begin", plan });
      go("plan/" + step);
    };
    if (draft)
      ask({
        title: t("Replace unfinished plan?", "Palitan ang plano?"),
        body: t(
          "Your current draft will be discarded.",
          "Mawawala ang kasalukuyang plano.",
        ),
        confirm: begin,
      });
    else begin();
  }
  async function mutate(op: Operation, id?: number) {
    if (busy || offline) return;
    lock(true);
    notify(undefined);
    try {
      if (op === "register" && draft) {
        const plan = draft.plan;
        const result = await api<{ id: number }>("plans", "POST", plan);
        receipt({ plan, id: result.id });
      } else if (op === "remove") {
        await api("plans/" + id, "DELETE");
        if (saved?.id === id) receipt(undefined);
      } else return;
      if (op !== "remove") {
        dispatch({ type: "clear" });
        go("plan");
      }
      if (op !== "register") notify({ op });
      update((n) => n + 1);
    } catch (e) {
      const error = e as Failure;
      notify({
        op,
        error,
        submitted: op === "register" ? draft?.plan : undefined,
      });
      if (transient(error)) probe();
    } finally {
      lock(false);
    }
  }
  const props = catalog && {
    catalog,
    route: view,
    plan: draft?.plan ?? saved?.plan ?? initial(catalog),
    start,
    version,
    busy: busy || offline,
  };
  const showWelcome = page === "plan" && !saved && !draft?.step;
  const footer = (
    <footer>
      {t(
        "PSA OpenSTAT · Historical data and local plans",
        "PSA OpenSTAT · Nakaraang datos at lokal na plano",
      )}{" "}
      <button onClick={about}>
        {t("About & sources", "Tungkol at sanggunian")}
      </button>
    </footer>
  );
  return (
    <>
      <Chrome {...{ pages, page, lang, toggle, about }} resume={draft?.step} />
      {prompt && <Modal prompt={prompt} close={() => ask(undefined)} />}
      <main id="main-content" tabIndex={-1} className="wrap tab-window">
        <div className="planner-bar">
          <div aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <span>{pages[page]} — PSA OpenSTAT</span>
        </div>
        <div
          className="tab-content"
          key={page}
          tabIndex={0}
          role="region"
          aria-label={pages[page]}
        >
          <span className="sr" role="status">
            {pages[page]} {(page === "plan" && draft?.step) || ""}
          </span>
          {offline && (
            <aside role="alert">
              {t(
                "TANIM can’t reach the local service. Your draft is safe. Check that the launcher is running.",
                "Hindi makakonekta ang TANIM. Ligtas ang plano mo. Tiyaking bukas ang launcher.",
              )}{" "}
              <button disabled={probing} onClick={probe}>
                {probing ? "…" : t("Reconnect", "Kumonekta muli")}
              </button>
            </aside>
          )}
          {busy && <p role="status">{t("Saving…", "Itinatala…")}</p>}
          {notice && (
            <aside role="status">
              {notice.error ? (
                <>
                  {
                    {
                      register: t(
                        "Registration unconfirmed",
                        "Hindi nakumpirma ang pagtatala",
                      ),
                      remove: t(
                        "Removal unconfirmed",
                        "Hindi nakumpirma ang pagbura",
                      ),
                    }[notice.op]
                  }{" "}
                  · {reason(notice.error)}.{" "}
                  {t(
                    "Check cooperative records before trying again.",
                    "Suriin muna ang tala ng kooperatiba bago ulitin.",
                  )}{" "}
                  {notice.submitted && page === "plan" && (
                    <button
                      onClick={() => {
                        setLookup(notice.submitted);
                        go("cooperative/members");
                        notify(undefined);
                      }}
                    >
                      {t(
                        "Check cooperative records",
                        "Suriin ang tala ng kooperatiba",
                      )}
                    </button>
                  )}
                </>
              ) : notice.op === "remove" ? (
                t("Plan removed", "Nabura ang plano")
              ) : null}{" "}
              <button onClick={() => notify(undefined)}>
                {t("Dismiss", "Isara")}
              </button>
            </aside>
          )}
          {page !== "plan" && draft && (
            <a
              className="resume"
              href={"#plan/" + (draft.step || draft.resume || 1)}
            >
              {catalog?.crops.find((x) => x.id === draft.plan.crop)?.[lang]} ·{" "}
              {draft.plan.area} ha ·{" "}
              {t("Return to my plan", "Bumalik sa plano ko")}
            </a>
          )}
          <Boundary
            home={t("Return to start", "Bumalik sa simula")}
            key={page}
            retry={t(
              "This view failed. Try again",
              "Nagkaproblema. Subukan muli",
            )}
          >
            <Suspense
              fallback={
                <section className="skeleton" role="status">
                  {t("Loading…", "Kinukuha…")}
                </section>
              }
            >
              {showWelcome ? (
                <>
                  <Welcome
                    notice={catalogNotice}
                    footer={footer}
                    catalog={catalog}
                    draft={draft}
                    start={start}
                    move={(step) => go("plan/" + step)}
                    discard={() =>
                      ask({
                        title: t("Discard draft?", "Burahin ang plano?"),
                        body: t(
                          "Your unfinished plan will be lost.",
                          "Mawawala ang hindi pa tapos na plano.",
                        ),
                        confirm: () => dispatch({ type: "clear" }),
                      })
                    }
                  />
                </>
              ) : !props ? (
                <section className="catalog-state">{catalogNotice}</section>
              ) : page === "map" ? (
                <Supply {...props} />
              ) : page === "library" ? (
                <Library {...props} />
              ) : page === "cooperative" ? (
                <Ledger
                  ask={ask}
                  {...props}
                  lookup={lookup}
                  highlight={saved?.id}
                  remove={(id) => mutate("remove", id)}
                />
              ) : (
                <Simulator
                  {...props}
                  draft={draft}
                  saved={saved}
                  pending={busy}
                  move={(step) => {
                    dispatch({ type: "move", step });
                    go(step ? "plan/" + step : "plan");
                  }}
                  edit={(change) => dispatch({ type: "edit", change })}
                  swap={(crop) => dispatch({ type: "switch", crop })}
                  register={() => mutate("register")}
                  another={() => receipt(undefined)}
                />
              )}
            </Suspense>
          </Boundary>
          {!showWelcome && footer}
        </div>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
