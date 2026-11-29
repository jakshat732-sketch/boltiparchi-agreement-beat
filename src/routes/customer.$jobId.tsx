import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check, ReceiptText, Volume2, X } from "lucide-react";
import { Shell } from "@/components/parchi/Shell";
import { MicButton } from "@/components/parchi/MicButton";
import { useVoice } from "@/components/parchi/useVoice";
import { History } from "@/components/parchi/History";
import { actions, findJob, jobSummary, useParchi } from "@/lib/parchi/store";
import { useT } from "@/lib/parchi/i18n";
import { parseDecision, rupees } from "@/lib/parchi/parse";
import { speak } from "@/lib/parchi/speech";
import { pageHead } from "@/lib/parchi/head";

export const Route = createFileRoute("/customer/$jobId")({
  head: pageHead("Review agreement", "Listen to the work and price, then approve or reject."),
  component: CustomerJob,
});

function CustomerJob() {
  const { jobId } = Route.useParams();
  const state = useParchi();
  const { t, lang } = useT();
  const job = findJob(state, jobId);
  const pending = job ? jobSummary(job).pending : undefined;
  const [heard, setHeard] = useState<string | null>(null);
  const voice = useVoice(lang, (text) => {
    setHeard(text);
    const d = parseDecision(text);
    if (d && job && pending) actions.decide(job.id, pending.id, d === "approve", "voice");
  });
  const readText = pending ? (pending.kind === "original" ? t.readOriginal : t.readChange)(pending.description, pending.amount) : "";
  useEffect(() => { setHeard(null); }, [pending?.id]);

  if (!job) return <Shell mode="customer"><p className="py-10 text-center">{t.notFound}</p><Link to="/customer" className="block text-center font-bold text-primary">{t.back}</Link></Shell>;
  const s = jobSummary(job);

  return (
    <Shell mode="customer">
      <div className="text-center">
        <p className="text-sm text-muted-foreground">{job.trade} · {job.workerName} · #{job.code}</p>
        <h1 className="font-display text-2xl font-extrabold text-ink">Namaste, {job.customerName}</h1>
      </div>
      {pending ? (
        <section className="mt-5 rounded-3xl border-2 border-primary bg-card p-6 text-center shadow-lg">
          <p className="text-sm font-bold uppercase tracking-wide text-primary">{pending.kind === "original" ? t.original : t.extra}</p>
          <p className="mt-2 text-2xl font-bold">{pending.description}</p>
          <p className="mt-1 font-display text-5xl font-extrabold text-ink">{pending.kind === "change" ? "+ " : ""}{rupees(pending.amount)}</p>
          {pending.kind === "change" && <p className="mt-1 text-sm text-muted-foreground">{t.total}: {rupees(s.total)} → <b>{rupees(s.total + pending.amount)}</b></p>}
          <button onClick={() => speak(readText, lang)} className="mx-auto mt-4 flex items-center gap-2 rounded-full bg-secondary px-5 py-2.5 font-bold"><Volume2 className="h-5 w-5" />{t.listen}</button>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button onClick={() => actions.decide(job.id, pending.id, false, "button")} className="flex flex-col items-center gap-1 rounded-2xl bg-destructive py-5 text-xl font-extrabold text-destructive-foreground"><X className="h-8 w-8" />{t.reject}</button>
            <button onClick={() => actions.decide(job.id, pending.id, true, "button")} className="flex flex-col items-center gap-1 rounded-2xl bg-success py-5 text-xl font-extrabold text-success-foreground"><Check className="h-8 w-8" />{t.approve}</button>
          </div>
          <div className="mt-6 border-t border-border pt-5">
            <p className="mb-3 text-sm text-muted-foreground">{t.sayHaan}</p>
            <MicButton size="md" status={voice.status} onStart={() => voice.start(lang === "en" ? "Yes, approved" : "Haan theek hai")} onStop={voice.stop} label={t.sayHaan} />
            {voice.error && voice.status === "idle" && <p role="alert" className="mt-2 text-sm font-semibold text-destructive">{t.voiceErr[voice.error]}</p>}
            {voice.live && voice.status !== "idle" && <p className="mt-2 text-lg">“{voice.live}”</p>}
            {heard && voice.status === "idle" && <p className="mt-2 text-sm font-semibold text-destructive">“{heard}” — {t.sayHaan}</p>}
          </div>
        </section>
      ) : (
        <section className="mt-5 rounded-3xl bg-card p-6 text-center">
          <p className="text-lg font-semibold">{s.original ? t.noPending : t.customerWaiting}</p>
          <p className="mt-2 font-display text-3xl font-extrabold text-ink">{t.grandTotal(s.total)}</p>
          {s.original?.status === "approved" && (
            <Link to="/receipt/$jobId" params={{ jobId: job.id }} className="mx-auto mt-4 inline-flex items-center gap-2 rounded-2xl bg-ink px-5 py-3 font-bold text-ink-foreground"><ReceiptText className="h-5 w-5" />{t.receipt}</Link>
          )}
        </section>
      )}
      <History job={job} />
    </Shell>
  );
}
