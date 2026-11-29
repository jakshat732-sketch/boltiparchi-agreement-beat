import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Copy, ExternalLink, Hourglass, Plus, ReceiptText } from "lucide-react";
import { Shell } from "@/components/parchi/Shell";
import { VoiceComposer } from "@/components/parchi/VoiceComposer";
import { History } from "@/components/parchi/History";
import { actions, findJob, jobSummary, useParchi } from "@/lib/parchi/store";
import { useT } from "@/lib/parchi/i18n";
import { rupees } from "@/lib/parchi/parse";
import { pageHead } from "@/lib/parchi/head";

export const Route = createFileRoute("/worker/$jobId")({
  head: pageHead("Job agreement", "Speak the work and price, then send it to the customer for approval."),
  component: WorkerJob,
});

const ORIGINAL_EX = ["Fan repair karna hai, labour 350 rupees.", "Geyser installation, charge 600 rupees", "Switch board badalna hai 250 rupaye"];
const CHANGE_EX = ["Fan capacitor bhi badalna padega, 180 rupees.", "Naya regulator lagana hai, 220 rupees", "Wiring change karni hai, 900 rupees"];

function WorkerJob() {
  const { jobId } = Route.useParams();
  const state = useParchi();
  const { t } = useT();
  const job = findJob(state, jobId);
  const [adding, setAdding] = useState(false);
  const [copied, setCopied] = useState(false);
  if (!job) return <Shell mode="worker"><p className="py-10 text-center">{t.notFound}</p><Link to="/worker" className="block text-center font-bold text-primary">{t.back}</Link></Shell>;
  const s = jobSummary(job);
  const needOriginal = !s.original || s.original.status === "rejected";

  return (
    <Shell mode="worker">
      <Link to="/worker" className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground"><ArrowLeft className="h-4 w-4" />{t.myJobs}</Link>
      <div className="mt-3 rounded-3xl bg-ink p-5 text-ink-foreground">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <div className="min-w-0">
            <p className="text-sm opacity-70">{job.trade} · {job.workerName}</p>
            <h1 className="truncate font-display text-2xl font-extrabold">{job.customerName}</h1>
            <p className="truncate text-sm opacity-70">{job.address}</p>
          </div>
          <div className="text-right"><p className="text-xs opacity-70">{t.total}</p><p className="font-display text-2xl font-extrabold text-primary">{rupees(s.total)}</p></div>
        </div>
        <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-2xl bg-ink-foreground/10 p-3">
          <div className="min-w-0"><p className="text-xs opacity-70">{t.shareCode}</p><p className="font-display text-2xl font-extrabold tracking-[0.3em]">{job.code}</p></div>
          <div className="flex gap-2">
            <button aria-label="Copy link" onClick={() => { void navigator.clipboard?.writeText(`${location.origin}/customer/${job.code}`); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className="rounded-xl bg-ink-foreground/15 p-2.5"><Copy className="h-5 w-5" /></button>
            <a href={`/customer/${job.code}`} target="_blank" rel="noreferrer" aria-label={t.openCustomer} className="rounded-xl bg-primary p-2.5 text-primary-foreground"><ExternalLink className="h-5 w-5" /></a>
          </div>
        </div>
        {copied && <p className="mt-2 text-xs">✓ Link copied</p>}
      </div>

      <div className="mt-5">
        {s.pending ? (
          <div className="rounded-3xl border-2 border-dashed border-primary bg-accent/50 p-5 text-center">
            <Hourglass className="mx-auto h-8 w-8 animate-pulse text-primary" />
            <p className="mt-2 font-display text-lg font-bold">{t.waitingCustomer}</p>
            <p className="mt-1">{s.pending.kind === "original" ? t.original : t.extra}: <b>{s.pending.description}</b> · <b>{rupees(s.pending.amount)}</b></p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Link to="/customer/$jobId" params={{ jobId: job.code }} className="rounded-xl bg-primary px-4 py-2.5 font-bold text-primary-foreground">{t.openCustomer}</Link>
              <button onClick={() => actions.withdraw(job.id, s.pending!.id)} className="rounded-xl border border-border bg-card px-4 py-2.5 font-semibold">{t.withdraw}</button>
            </div>
          </div>
        ) : needOriginal ? (
          <>
            {s.original?.status === "rejected" && <p className="mb-3 rounded-xl bg-destructive/10 p-3 text-sm font-semibold text-destructive">{t.rejectedOriginal}</p>}
            <h2 className="mb-2 font-display text-lg font-bold">{t.original}</h2>
            <VoiceComposer examples={ORIGINAL_EX} onConfirm={(d) => actions.proposeItem(job.id, "original", d.description, d.amount, d.transcript)} />
          </>
        ) : adding ? (
          <>
            <h2 className="mb-2 font-display text-lg font-bold">{t.proposeExtra}</h2>
            <VoiceComposer examples={CHANGE_EX} onConfirm={(d) => { actions.proposeItem(job.id, "change", d.description, d.amount, d.transcript); setAdding(false); }} />
            <button onClick={() => setAdding(false)} className="mt-2 w-full py-2 text-sm font-semibold text-muted-foreground">{t.back}</button>
          </>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <button onClick={() => setAdding(true)} className="flex items-center justify-center gap-2 rounded-2xl bg-primary py-4 text-lg font-bold text-primary-foreground"><Plus className="h-5 w-5" />{t.proposeExtra}</button>
            <Link to="/receipt/$jobId" params={{ jobId: job.id }} className="flex items-center justify-center gap-2 rounded-2xl bg-ink py-4 text-lg font-bold text-ink-foreground"><ReceiptText className="h-5 w-5" />{t.receipt}</Link>
          </div>
        )}
      </div>
      <History job={job} />
    </Shell>
  );
}
