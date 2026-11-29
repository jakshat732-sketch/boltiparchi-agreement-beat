// Local demo store (browser storage, synced across tabs). Replace these actions with
// database calls later; screens only use useParchi() and the exported actions.
import { useSyncExternalStore } from "react";
import type { AgreementItem, ItemKind, Job, Lang } from "./types";

interface State { jobs: Job[]; lang: Lang }
const KEY = "boltiparchi:v1";
const DAY = 86400000;
const BASE = Date.UTC(2026, 10, 28, 5, 30);

export function seedState(): State {
  return {
    lang: "hinglish",
    jobs: [
      {
        id: "job-ac-1042", code: "482913", trade: "AC Technician", workerName: "Imran Qureshi",
        customerName: "Sunita Verma", customerPhone: "98110 42271", address: "B-14, Lajpat Nagar II, Delhi", createdAt: BASE - DAY,
        items: [
          { id: "i1", kind: "original", description: "Split AC gas refill aur service", amount: 2200, transcript: "Split AC gas refill aur service karna hai, total 2200 rupees.", status: "approved", createdAt: BASE - DAY, decidedAt: BASE - DAY + 300000, decidedVia: "voice" },
          { id: "i2", kind: "change", description: "Capacitor replace", amount: 450, transcript: "Capacitor kharab hai, replace karna padega, 450 rupees.", status: "approved", createdAt: BASE - DAY + 2400000, decidedAt: BASE - DAY + 2500000, decidedVia: "button" },
          { id: "i3", kind: "change", description: "Outdoor unit stand", amount: 1800, transcript: "Outdoor unit ka naya stand lagana hai, 1800 rupees.", status: "rejected", createdAt: BASE - DAY + 2700000, decidedAt: BASE - DAY + 2760000, decidedVia: "voice" },
        ],
      },
      {
        id: "job-pl-2207", code: "730561", trade: "Plumber", workerName: "Ramesh Yadav",
        customerName: "Arjun Mehta", customerPhone: "99204 18830", address: "Flat 302, Sai Krupa CHS, Andheri East, Mumbai", createdAt: BASE,
        items: [
          { id: "p1", kind: "original", description: "Kitchen sink leakage repair", amount: 400, transcript: "Kitchen sink leakage repair karna hai, labour 400 rupees.", status: "pending", createdAt: BASE },
        ],
      },
    ],
  };
}

let state: State | null = null;
const listeners = new Set<() => void>();
const serverState = seedState();

function get(): State {
  if (state) return state;
  try {
    const raw = localStorage.getItem(KEY);
    state = raw ? (JSON.parse(raw) as State) : seedState();
  } catch { state = seedState(); }
  return state;
}
function set(next: State) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
  listeners.forEach((l) => l());
}
function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { state = null; l(); } };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(l); window.removeEventListener("storage", onStorage); };
}

export function useParchi(): State {
  return useSyncExternalStore(subscribe, get, () => serverState);
}

const uid = () => Math.random().toString(36).slice(2, 10);
function updateJob(jobId: string, fn: (j: Job) => Job) {
  const s = get();
  set({ ...s, jobs: s.jobs.map((j) => (j.id === jobId ? fn(j) : j)) });
}

export const actions = {
  setLang(lang: Lang) { set({ ...get(), lang }); },
  createJob(input: Pick<Job, "trade" | "workerName" | "customerName" | "customerPhone" | "address">): Job {
    const job: Job = { ...input, id: "job-" + uid(), code: String(100000 + Math.floor(Math.random() * 900000)), createdAt: Date.now(), items: [] };
    const s = get();
    set({ ...s, jobs: [job, ...s.jobs] });
    return job;
  },
  proposeItem(jobId: string, kind: ItemKind, description: string, amount: number, transcript: string) {
    const item: AgreementItem = { id: uid(), kind, description, amount, transcript, status: "pending", createdAt: Date.now() };
    updateJob(jobId, (j) => ({ ...j, items: [...j.items, item] }));
  },
  decide(jobId: string, itemId: string, approve: boolean, via: "voice" | "button") {
    updateJob(jobId, (j) => ({
      ...j,
      items: j.items.map((i) => i.id === itemId && i.status === "pending" ? { ...i, status: approve ? "approved" : "rejected", decidedAt: Date.now(), decidedVia: via } : i),
    }));
  },
  withdraw(jobId: string, itemId: string) {
    updateJob(jobId, (j) => ({ ...j, items: j.items.filter((i) => !(i.id === itemId && i.status === "pending")) }));
  },
  resetDemo() { set(seedState()); },
};

export function findJob(s: State, idOrCode: string) {
  const q = idOrCode.trim();
  return s.jobs.find((j) => j.id === q || j.code === q);
}

export function jobSummary(job: Job) {
  const original = job.items.find((i) => i.kind === "original");
  const changes = job.items.filter((i) => i.kind === "change");
  const pending = job.items.find((i) => i.status === "pending");
  const approved = job.items.filter((i) => i.status === "approved");
  const total = approved.reduce((a, i) => a + i.amount, 0);
  const stage = !original ? "draft" : original.status === "pending" ? "awaiting" : original.status === "rejected" ? "rejected" : "active";
  return { original, changes, pending, approved, total, stage } as const;
}
