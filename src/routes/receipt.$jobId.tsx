import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Printer } from "lucide-react";
import { Shell, Logo } from "@/components/parchi/Shell";
import { findJob, jobSummary, useParchi } from "@/lib/parchi/store";
import { useT } from "@/lib/parchi/i18n";
import { rupees } from "@/lib/parchi/parse";
import { pageHead } from "@/lib/parchi/head";

export const Route = createFileRoute("/receipt/$jobId")({
  head: pageHead("Final receipt", "Original charges, approved changes and total amount."),
  component: Receipt,
});

function Receipt() {
  const { jobId } = Route.useParams();
  const state = useParchi();
  const { t } = useT();
  const job = findJob(state, jobId);
  if (!job) return <Shell><p className="py-10 text-center">{t.notFound}</p></Shell>;
  const s = jobSummary(job);
  const row = (label: string, desc: string, amt: number, struck = false, note?: string) => (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-2">
      <div className={`min-w-0 ${struck ? "text-muted-foreground line-through" : ""}`}><p className="text-xs uppercase tracking-wide text-muted-foreground">{label}{note ? ` · ${note}` : ""}</p><p className="font-semibold">{desc}</p></div>
      <p className={`font-mono font-bold ${struck ? "text-muted-foreground line-through" : ""}`}>{rupees(amt)}</p>
    </div>
  );
  return (
    <Shell>
      <Link to="/worker/$jobId" params={{ jobId: job.id }} className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground"><ArrowLeft className="h-4 w-4" />{t.back}</Link>
      <article className="mx-auto mt-4 max-w-md">
        <div className="rounded-t-2xl bg-paper p-6 shadow-lg">
          <div className="flex items-center justify-between"><Logo /><span className="font-mono text-sm">#{job.code}</span></div>
          <h1 className="mt-4 font-display text-2xl font-extrabold">{t.receipt}</h1>
          <p className="text-sm text-muted-foreground">{new Date(job.createdAt).toLocaleDateString("en-IN", { dateStyle: "long" })}</p>
          <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
            <div><p className="text-muted-foreground">{t.worker}</p><p className="font-semibold">{job.workerName}</p><p>{job.trade}</p></div>
            <div><p className="text-muted-foreground">{t.customer}</p><p className="font-semibold">{job.customerName}</p><p>{job.customerPhone}</p></div>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">{job.address}</p>
          <div className="mt-4 divide-y divide-dashed divide-border border-y border-dashed border-border">
            {s.original && row(t.original, s.original.description, s.original.amount, s.original.status !== "approved", s.original.status !== "approved" ? t[s.original.status] : undefined)}
            {s.changes.map((c) => <div key={c.id}>{row(t.extra, c.description, c.amount, c.status !== "approved", c.status === "approved" ? `${t.approved} ${c.decidedVia === "voice" ? t.byVoice : t.byButton}` : t[c.status])}</div>)}
          </div>
          <div className="mt-4 flex items-end justify-between"><span className="font-display text-xl font-bold">{t.total}</span><span className="font-display text-4xl font-extrabold text-primary">{rupees(s.total)}</span></div>
          <p className="mt-4 text-center text-xs text-muted-foreground">Every charge above was approved by the customer · BoltiParchi</p>
        </div>
        <div className="receipt-edge h-3" />
      </article>
      <button onClick={() => window.print()} className="mx-auto mt-6 flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-3 font-semibold"><Printer className="h-4 w-4" />Print / Save PDF</button>
    </Shell>
  );
}
