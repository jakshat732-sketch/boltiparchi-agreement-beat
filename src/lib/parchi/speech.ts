// Speech services. Speech-to-text: browser mic recording sent to /api/sarvam-stt (Saaras v4).
// Text-to-speech: /api/sarvam-tts (Bulbul v4 Flash). Both fall back to the browser's Web Speech
// API, and finally to a clearly-labelled sample phrase, so Demo Mode works with no key.
import type { Lang } from "./types";

export const speechLocale = (l: Lang) => (l === "en" ? "en-IN" : "hi-IN");
export const MAX_RECORD_MS = 30_000;

export type VoiceSource = "sarvam" | "browser" | "sample";
export type VoiceError = "micDenied" | "unclear" | "tooLong" | "unsupported" | "service" | "network";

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
export const canRecord = () =>
  typeof window !== "undefined" && typeof MediaRecorder !== "undefined" && !!navigator.mediaDevices?.getUserMedia;

export interface ListenHandle { stop(): void }
export interface ListenCallbacks {
  onText: (t: string) => void;
  onProcessing?: () => void;
  onDone: (t: string, source: VoiceSource) => void;
  onError: (e: VoiceError) => void;
}

let sarvamUnavailable = false; // set once the server says no key is configured

const STT_ERRORS: Record<string, VoiceError> = { empty_audio: "unclear", unclear: "unclear", too_long: "tooLong", unsupported: "unsupported", network: "network" };

async function transcribe(blob: Blob): Promise<{ ok: true; text: string } | { ok: false; code: string }> {
  const fd = new FormData();
  fd.append("file", blob, blob.type.includes("wav") ? "speech.wav" : "speech.webm");
  try {
    const res = await fetch("/api/sarvam-stt", { method: "POST", body: fd });
    const j = (await res.json()) as { ok: boolean; transcript?: string; code?: string };
    return j.ok && j.transcript ? { ok: true, text: j.transcript } : { ok: false, code: j.code ?? "provider_error" };
  } catch { return { ok: false, code: "network" }; }
}

function simulate(demoPhrase: string, cb: ListenCallbacks): ListenHandle {
  const words = demoPhrase.split(" ");
  let i = 0;
  const iv = setInterval(() => {
    i++; cb.onText(words.slice(0, i).join(" "));
    if (i >= words.length) { clearInterval(iv); cb.onDone(demoPhrase, "sample"); }
  }, 180);
  return { stop: () => { clearInterval(iv); cb.onDone(words.slice(0, Math.max(i, 1)).join(" "), "sample"); } };
}

function browserListen(lang: Lang, demoPhrase: string, cb: ListenCallbacks): ListenHandle | null {
  const R = getRecognizer();
  if (!R) return null;
  try {
    const r = new R();
    r.lang = speechLocale(lang); r.interimResults = true; r.continuous = false;
    let text = "", failed = false;
    r.onresult = (e) => { text = Array.from(e.results).map((x) => x[0]?.transcript ?? "").join(" "); cb.onText(text); };
    r.onerror = () => { failed = true; };
    r.onend = () => (text ? cb.onDone(text, "browser") : failed ? cb.onError("unclear") : cb.onDone(demoPhrase, "sample"));
    r.start();
    return { stop: () => r.stop() };
  } catch { return null; }
}

/** Record with the mic and transcribe with Sarvam; fall back to browser recognition, then a sample phrase. */
export function listen(lang: Lang, demoPhrase: string, cb: ListenCallbacks): ListenHandle {
  if (sarvamUnavailable || !canRecord()) return browserListen(lang, demoPhrase, cb) ?? simulate(demoPhrase, cb);

  let stopped = false, rec: MediaRecorder | null = null, timer: ReturnType<typeof setTimeout> | undefined;
  const stop = () => { stopped = true; clearTimeout(timer); if (rec && rec.state !== "inactive") rec.stop(); };
  void (async () => {
    let stream: MediaStream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch { cb.onError("micDenied"); return; }
    if (stopped) { stream.getTracks().forEach((t) => t.stop()); cb.onError("unclear"); return; }
    const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((m) => MediaRecorder.isTypeSupported?.(m));
    rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    rec.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());
      const blob = new Blob(chunks, { type: (rec?.mimeType || "audio/webm").split(";")[0] ?? "audio/webm" });
      if (!blob.size) { cb.onError("unclear"); return; }
      cb.onProcessing?.();
      const r = await transcribe(blob);
      if (r.ok) { cb.onText(r.text); cb.onDone(r.text, "sarvam"); return; }
      if (r.code === "no_key") { sarvamUnavailable = true; cb.onDone(demoPhrase, "sample"); return; }
      cb.onError(STT_ERRORS[r.code] ?? "service");
    };
    rec.start();
    timer = setTimeout(stop, MAX_RECORD_MS);
  })();
  return { stop };
}

let audio: HTMLAudioElement | null = null;
let speakSeq = 0;

function browserSpeak(text: string, lang: Lang, onEnd?: () => void) {
  if (!("speechSynthesis" in window)) { onEnd?.(); return; }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = speechLocale(lang); u.rate = 0.95;
  u.onend = () => onEnd?.(); u.onerror = () => onEnd?.();
  window.speechSynthesis.speak(u);
}

/** Speak with Sarvam Bulbul; fall back to the browser voice when the service is unavailable. */
export function speak(text: string, lang: Lang, onEnd?: () => void) {
  if (typeof window === "undefined") { onEnd?.(); return; }
  stopSpeaking();
  const seq = ++speakSeq;
  if (sarvamUnavailable) { browserSpeak(text, lang, onEnd); return; }
  void (async () => {
    try {
      const res = await fetch("/api/sarvam-tts", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text, lang: speechLocale(lang) }) });
      const j = (await res.json()) as { ok: boolean; audio?: string; mime?: string; code?: string };
      if (seq !== speakSeq) return;
      if (!j.ok || !j.audio) { if (j.code === "no_key") sarvamUnavailable = true; browserSpeak(text, lang, onEnd); return; }
      const bytes = Uint8Array.from(atob(j.audio), (c) => c.charCodeAt(0));
      const url = URL.createObjectURL(new Blob([bytes], { type: j.mime ?? "audio/wav" }));
      audio = new Audio(url);
      const done = () => { URL.revokeObjectURL(url); onEnd?.(); };
      audio.onended = done; audio.onerror = done;
      await audio.play().catch(done);
    } catch { if (seq === speakSeq) browserSpeak(text, lang, onEnd); }
  })();
}
export const stopSpeaking = () => {
  if (typeof window === "undefined") return;
  speakSeq++;
  audio?.pause(); audio = null;
  window.speechSynthesis?.cancel();
};
