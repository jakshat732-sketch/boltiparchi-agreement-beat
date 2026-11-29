import type { Job } from "@/lib/parchi/types";
import { rupees } from "@/lib/parchi/parse";
import { useT } from "@/lib/parchi/i18n";
import { StatusPill } from "./Shell";

const time = (n: number) => new Date(n).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export function History({ job }: { job: Job }) {
  const { t } = useT();
  if (!job.items.length) return null;
  return (
    <section className="mt-6">
      <h2 className="mb-2 font-display text-lg font-bold">{t.history}</h2>
      <ol className="space-y-2">
        {job.items.map((i) => (
          <li key={i.id} className="rounded-2xl border border-border bg-card p-4">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{i.kind === "original" ? t.original : t.extra}</p>
                <p className="font-semibold">{i.description}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="font-display text-lg font-bold">{rupees(i.amount)}</span>
                <StatusPill status={i.status} />
              </div>
            </div>
            <p className="mt-2 text-sm italic text-muted-foreground">“{i.transcript}”</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {time(i.createdAt)}{i.decidedAt ? ` → ${t[i.status]} ${i.decidedVia === "voice" ? t.byVoice : t.byButton}, ${time(i.decidedAt)}` : ""}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
