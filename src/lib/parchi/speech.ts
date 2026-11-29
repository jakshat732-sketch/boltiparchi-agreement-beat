// Speech services. Browser Web Speech API today; replace these two functions to plug in
// a hosted speech-to-text / text-to-speech provider later without touching screens.
import type { Lang } from "./types";

export const speechLocale = (l: Lang) => (l === "en" ? "en-IN" : "hi-IN");

type Rec = {
  lang: string; interimResults: boolean; continuous: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null; onerror: (() => void) | null; start(): void; stop(): void;
};

export function getRecognizer(): (new () => Rec) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as Record<string, unknown>;
  return (w["SpeechRecognition"] ?? w["webkitSpeechRecognition"] ?? null) as (new () => Rec) | null;
}

export interface ListenHandle { stop(): void }

/** Streams partial text via onText, calls onDone with the final text. Falls back to a simulated demo phrase. */
export function listen(lang: Lang, demoPhrase: string, onText: (t: string) => void, onDone: (t: string) => void): ListenHandle {
  const R = getRecognizer();
  if (R) {
    try {
      const r = new R();
      r.lang = speechLocale(lang); r.interimResults = true; r.continuous = false;
      let text = "";
      r.onresult = (e) => {
        text = Array.from(e.results).map((x) => x[0]?.transcript ?? "").join(" ");
        onText(text);
      };
      r.onerror = () => { if (!text) { text = demoPhrase; onText(text); } };
      r.onend = () => onDone(text || demoPhrase);
      r.start();
      return { stop: () => r.stop() };
    } catch { /* fall through to simulation */ }
  }
  const words = demoPhrase.split(" ");
  let i = 0;
  const iv = setInterval(() => {
    i++; onText(words.slice(0, i).join(" "));
    if (i >= words.length) { clearInterval(iv); onDone(demoPhrase); }
  }, 180);
  return { stop: () => { clearInterval(iv); onDone(words.slice(0, Math.max(i, 1)).join(" ")); } };
}

export function speak(text: string, lang: Lang, onEnd?: () => void) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) { onEnd?.(); return; }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = speechLocale(lang); u.rate = 0.95;
  u.onend = () => onEnd?.(); u.onerror = () => onEnd?.();
  window.speechSynthesis.speak(u);
}
export const stopSpeaking = () => { if (typeof window !== "undefined") window.speechSynthesis?.cancel(); };
