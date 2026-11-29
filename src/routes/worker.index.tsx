import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronRight, Plus } from "lucide-react";
import { Shell, StatusPill } from "@/components/parchi/Shell";
import { actions, jobSummary, useParchi } from "@/lib/parchi/store";
import { useT } from "@/lib/parchi/i18n";
import { rupees } from "@/lib/parchi/parse";
import { pageHead } from "@/lib/parchi/head";

export const Route = createFileRoute("/worker/")({
  head: pageHead("Worker jobs", "Create jobs and record service agreements by voice."),
  component: WorkerHome,
});

const TRADES = ["Electrician", "Plumber", "AC Technician", "Carpenter"];

function WorkerHome() {
  const { t } = useT();
  const { jobs } = useParchi();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ trade: "Electrician", workerName: "Suresh Kumar", customerName: "", customerPhone: "", address: "" });
  const field = (k: keyof typeof f, label: string) => (
    <label className="block">
      <span className="text-sm font-semibold text-muted-foreground">{label}</span>
      <input value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} className="mt-1 w-full rounded-xl border border-input bg-background p-3 outline-hidden focus:ring-3 focus:ring-ring/40" />
    </label>
  );
  return (
    <Shell mode="worker">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-extrabold text-ink">{t.myJobs}</h1>
        {!open && <button onClick={() => setOpen(true)} className="flex shrink-0 items-center gap-1 rounded-full bg-primary px-4 py-2.5 font-bold text-primary-foreground"><Plus className="h-5 w-5" />{t.newJob}</button>}
      </div>
      {open && (
        <form className="mt-4 space-y-3 rounded-3xl border border-border bg-card p-5" onSubmit={(e) => {
          e.preventDefault();
          const job = actions.createJob(f);
          navigate({ to: "/worker/$jobId", params: { jobId: job.id } });
        }}>
          <div className="flex flex-wrap gap-2">
            {TRADES.map((tr) => (
              <button type="button" key={tr} onClick={() => setF({ ...f, trade: tr })} aria-pressed={f.trade === tr}
                className={`rounded-full px-3 py-1.5 text-sm font-semibold ${f.trade === tr ? "bg-ink text-ink-foreground" : "bg-secondary"}`}>{tr}</button>
            ))}
          </div>
          {field("workerName", t.workerName)}
          {field("customerName", t.customerName)}
          {field("customerPhone", t.phone)}
          {field("address", t.address)}
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setOpen(false)} className="rounded-xl border border-border py-3 font-semibold">{t.back}</button>
            <button disabled={!f.customerName.trim()} className="rounded-xl bg-ink py-3 font-bold text-ink-foreground disabled:opacity-40">{t.create}</button>
          </div>
        </form>
      )}
      <ul className="mt-5 space-y-3">
        {jobs.map((j) => {
          const s = jobSummary(j);
          return (
            <li key={j.id}>
              <Link to="/worker/$jobId" params={{ jobId: j.id }} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-border bg-card p-4 hover:border-primary">
                <div className="min-w-0">
                  <p className="truncate font-bold">{j.customerName} · <span className="font-normal text-muted-foreground">{j.trade}</span></p>
                  <p className="truncate text-sm text-muted-foreground">{s.original?.description ?? "—"} · #{j.code}</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <p className="font-display text-lg font-bold">{rupees(s.total)}</p>
                    {s.pending ? <StatusPill status="pending" /> : s.original && <StatusPill status={s.original.status} />}
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
      <button onClick={() => actions.resetDemo()} className="mt-8 text-sm text-muted-foreground underline">{t.resetDemo}</button>
    </Shell>
  );
}
