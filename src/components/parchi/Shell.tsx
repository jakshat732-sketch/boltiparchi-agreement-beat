import { Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { canRecord, getRecognizer } from "@/lib/parchi/speech";
import { DEMO_MODE } from "@/lib/parchi/config";
import { actions } from "@/lib/parchi/store";
import { useT } from "@/lib/parchi/i18n";
import type { Lang } from "@/lib/parchi/types";

const LANGS: { id: Lang; label: string }[] = [
  { id: "hinglish", label: "Hinglish" }, { id: "hi", label: "हिंदी" }, { id: "en", label: "English" },
];

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground font-display text-lg font-extrabold">ब</span>
      <span className="font-display text-xl font-extrabold leading-none text-ink">Bolti<span className="text-primary">Parchi</span></span>
    </Link>
  );
}

export function Shell({ mode, children }: { mode?: "worker" | "customer"; children: ReactNode }) {
  const { t, lang } = useT();
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b border-border bg-background/90 backdrop-blur-sm">
        <div className="mx-auto grid max-w-2xl grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <Logo />
            {mode && (
              <span className={`hidden truncate rounded-full px-2.5 sm:inline py-0.5 text-xs font-semibold ${mode === "worker" ? "bg-ink text-ink-foreground" : "bg-accent text-accent-foreground"}`}>
                {mode === "worker" ? t.workerMode : t.customerMode}
              </span>
            )}
          </div>
          <div role="group" aria-label="Language" className="flex shrink-0 rounded-full bg-secondary p-0.5 text-xs">
            {LANGS.map((l) => (
              <button key={l.id} onClick={() => actions.setLang(l.id)} aria-pressed={lang === l.id}
                className={`rounded-full px-2.5 py-1 font-semibold transition-colors ${lang === l.id ? "bg-card text-foreground shadow-xs" : "text-muted-foreground"}`}>
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </header>
      {DEMO_MODE && <DemoBanner />}
      <main className="mx-auto max-w-2xl px-4 pb-16 pt-5">{children}</main>
    </div>
  );
}

export function StatusPill({ status }: { status: "pending" | "approved" | "rejected" }) {
  const { t } = useT();
  const cls = status === "approved" ? "bg-success/15 text-success" : status === "rejected" ? "bg-destructive/12 text-destructive" : "bg-accent text-accent-foreground";
  return <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${cls}`}>{t[status]}</span>;
}

function DemoBanner() {
  const { t } = useT();
  const [noVoice, setNoVoice] = useState(false);
  useEffect(() => { setNoVoice(!canRecord() && !getRecognizer()); }, []);
  return (
    <div role="status" className="border-b border-border bg-accent/40 px-4 py-2 text-center text-xs text-accent-foreground">
      {t.demoBanner}{noVoice && <> {t.voiceFallback}</>}
    </div>
  );
}
