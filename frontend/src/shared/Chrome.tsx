import { useId, useEffect, useRef, useState } from "react";
import { Sprout, Map, BookOpen, Users } from "lucide-react";
import { Language, useText } from "./shared";
export type Prompt = { title: string; body: string | React.ReactElement; confirm?: () => void };
export function Modal({
  prompt,
  close,
}: {
  prompt: Prompt;
  close: () => void;
}) {
  const structured = typeof prompt.body !== "string";
  const titleId = useId(),
    messageId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const { t } = useText();
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      aria-describedby={structured ? undefined : messageId}
      className={structured ? "info-dialog" : undefined}
      onClose={close}
    >
      <h2 id={titleId}>{prompt.title}</h2>
      {structured ? prompt.body : <p id={messageId}>{prompt.body}</p>}
      <button onClick={() => dialog.current?.close()}>
        {prompt.confirm ? t("Cancel", "Kanselahin") : t("Close", "Isara")}
      </button>
      {prompt.confirm && (
        <button
          className="danger"
          onClick={() => {
            dialog.current?.close();
            prompt.confirm?.();
          }}
        >
          {t("Confirm", "Kumpirmahin")}
        </button>
      )}
    </dialog>
  );
}
export function Chrome({
  pages,
  page,
  lang,
  toggle,
  about,

  resume,
}: {
  pages: Record<string, string>;
  page: string;
  lang: Language;
  toggle: () => void;
  about: () => void;

  resume?: number;
}) {
  const { t } = useText(),
    [open, set] = useState(false);
  const menu = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => {
      if (!menu.current?.contains(e.target as Node)) set(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        set(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  useEffect(() => set(false), [page]);
  function run(fn: () => void) {
    set(false);
    trigger.current?.focus();
    fn();
  }
  return (
    <>
      <a
        className="skip"
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          document.querySelector("main")?.focus();
        }}
      >
        {t("Skip to main content", "Pumunta sa nilalaman")}
      </a>
      <header className="farm-header">
        <svg
          aria-hidden="true"
          className="horizon"
          viewBox="0 0 420 80"
          preserveAspectRatio="none"
        >
          <circle cx="238" cy="57" r="38" fill="#ffce65" />
          <path fill="#80aa54" d="M0 80Q90 18 222 57T420 80Z" />
          <path fill="#327957" d="M70 80Q150 36 235 65Q340 14 420 80Z" />
          <path
            fill="none"
            stroke="#bcd96d"
            strokeWidth="3"
            d="M168 80Q298 28 388 80M215 80Q320 39 370 80M268 80Q315 58 351 80"
          />
        </svg>
        <div className="wrap row">
          <a href="#plan">
            <Sprout /> TANIM
          </a>
          <div role="group" aria-label={t("Language", "Wika")}>
            {(["en", "tl"] as const).map((l) => (
              <button
                key={l}
                aria-label={
                  l === "tl" ? "TL — Tagalog" : t("EN — English", "EN — Ingles")
                }
                aria-pressed={lang === l}
                onClick={() => lang !== l && toggle()}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
          <div ref={menu}>
            <button
              ref={trigger}
              aria-expanded={open}
              onClick={() => set(!open)}
            >
              Menu
            </button>
            {open && (
              <div className="menu">
                <button onClick={() => run(about)}>
                  {t("Data sources", "Mga sanggunian")}
                </button>
              </div>
            )}
          </div>
        </div>
      </header>
      <nav className="main-nav" aria-label={t("Main", "Pangunahin")}>
        <div className="wrap">
          {Object.entries(pages).map(([id, label], i) => {
            const Icon = [Sprout, Map, BookOpen, Users][i];
            return (
              <a
                key={id}
                href={"#" + (id === "plan" && resume ? "plan/" + resume : id)}
                aria-current={page === id ? "page" : undefined}
              >
                <Icon size={20} aria-hidden />
                <span>{label}</span>
                <small>
                  {
                    t(
                      "Plan|Map|Crops|Co-op",
                      "Plano|Mapa|Pananim|Kooperatiba",
                    ).split("|")[i]
                  }
                </small>
              </a>
            );
          })}
        </div>
      </nav>
    </>
  );
}
