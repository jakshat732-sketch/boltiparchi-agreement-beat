import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/parchi/Shell";
import { findJob, useParchi } from "@/lib/parchi/store";
import { useT } from "@/lib/parchi/i18n";
import { pageHead } from "@/lib/parchi/head";

export const Route = createFileRoute("/customer/")({
  head: pageHead("Open a job", "Enter the job code from your technician to review and approve the agreement."),
  component: CustomerHome,
});

function CustomerHome() {
  const { t } = useT();
  const state = useParchi();
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [err, setErr] = useState(false);
  const go = (c: string) => {
    const job = findJob(state, c);
    if (!job) { setErr(true); return; }
    navigate({ to: "/customer/$jobId", params: { jobId: job.code } });
  };
  return (
    <Shell mode="customer">
      <h1 className="pt-6 text-center font-display text-3xl font-extrabold text-ink">{t.enterCode}</h1>
      <form onSubmit={(e) => { e.preventDefault(); go(code); }} className="mx-auto mt-6 max-w-sm space-y-3">
        <input aria-label={t.enterCode} inputMode="numeric" maxLength={6} value={code} onChange={(e) => { setCode(e.target.value.replace(/\D/g, "")); setErr(false); }}
          className="w-full rounded-2xl border-2 border-input bg-card p-4 text-center font-display text-4xl font-extrabold tracking-[0.4em] outline-hidden focus:border-primary" placeholder="••••••" />
        {err && <p className="text-center font-semibold text-destructive">{t.notFound}</p>}
        <button disabled={code.length !== 6} className="w-full rounded-2xl bg-primary py-4 text-xl font-bold text-primary-foreground disabled:opacity-40">{t.open}</button>
      </form>
      <div className="mx-auto mt-10 max-w-sm">
        <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t.demoJobs}</p>
        {state.jobs.map((j) => (
          <button key={j.id} onClick={() => go(j.code)} className="mb-2 grid w-full grid-cols-[minmax(0,1fr)_auto] gap-2 rounded-xl bg-card p-3 text-left">
            <span className="truncate">{j.customerName} · {j.trade}</span><span className="font-bold tracking-widest">{j.code}</span>
          </button>
        ))}
      </div>
    </Shell>
  );
}
