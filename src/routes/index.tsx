import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, HardHat, Mic, ShieldCheck, UserRound } from "lucide-react";
import { Shell } from "@/components/parchi/Shell";
import { useT } from "@/lib/parchi/i18n";
import { pageHead } from "@/lib/parchi/head";

export const Route = createFileRoute("/")({
  head: pageHead("Speak. Agree. Record.", "Voice-first service agreements for Indian electricians, plumbers and AC technicians and their customers."),
  component: Home,
});

function Home() {
  const { t } = useT();
  return (
    <Shell>
      <section className="pt-4 text-center">
        <p className="font-display text-sm font-bold uppercase tracking-[0.2em] text-primary">{t.tagline}</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold leading-tight text-ink sm:text-5xl">Bolo kaam, likho parchi.</h1>
        <p className="mx-auto mt-3 max-w-md text-lg text-muted-foreground">Electricians, plumbers and AC technicians agree on price with customers by voice — every extra rupee approved and recorded.</p>
      </section>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Link to="/worker" className="group rounded-3xl bg-ink p-6 text-ink-foreground shadow-lg">
          <HardHat className="h-10 w-10 text-primary" />
          <h2 className="mt-4 font-display text-2xl font-extrabold">{t.workerMode}</h2>
          <p className="mt-1 opacity-80">{t.workerIntro}</p>
          <span className="mt-5 inline-flex items-center gap-1 font-bold text-primary">{t.open} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
        </Link>
        <Link to="/customer" className="group rounded-3xl border-2 border-primary bg-card p-6 shadow-lg">
          <UserRound className="h-10 w-10 text-primary" />
          <h2 className="mt-4 font-display text-2xl font-extrabold text-ink">{t.customerMode}</h2>
          <p className="mt-1 text-muted-foreground">{t.customerIntro}</p>
          <span className="mt-5 inline-flex items-center gap-1 font-bold text-primary">{t.open} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
        </Link>
      </div>
      <ol className="mt-10 space-y-3">
        {[
          [Mic, "Karigar bolta hai", "“Fan repair karna hai, labour 350 rupees.” — kaam aur ₹350 apne aap nikal aata hai."],
          [UserRound, "Customer sunta hai aur haan bolta hai", "Big Approve / Reject buttons, or just say “Haan” or “Nahi”."],
          [ShieldCheck, "Har extra kaam alag se approve", "Final receipt shows original charge, approved changes and the total."],
        ].map(([Icon, title, body], n) => {
          const I = Icon as typeof Mic;
          return (
            <li key={n} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-2xl bg-card p-4">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-accent text-accent-foreground"><I className="h-5 w-5" /></span>
              <div className="min-w-0"><p className="font-bold">{title as string}</p><p className="text-sm text-muted-foreground">{body as string}</p></div>
            </li>
          );
        })}
      </ol>
    </Shell>
  );
}
