import { useState } from "react";
import { Check, Keyboard, RotateCcw, Volume2 } from "lucide-react";
import { extractAgreement, rupees } from "@/lib/parchi/parse";
import { speak } from "@/lib/parchi/speech";
import { useT } from "@/lib/parchi/i18n";
import { MicButton } from "./MicButton";
import { useVoice } from "./useVoice";

/** Worker: speak → editable transcript → extracted work + price → read back → confirm. */
export function VoiceComposer({ examples, onConfirm }: { examples: string[]; onConfirm: (d: { description: string; amount: number; transcript: string }) => void }) {
  const { t, lang } = useT();
  const [transcript, setTranscript] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [material, setMaterial] = useState("");
  const [demoIdx, setDemoIdx] = useState(0);

  const applyText = (text: string) => {
    setTranscript(text);
    const ex = extractAgreement(text);
    setDescription(ex.description);
    setAmount(ex.amount ? String(ex.amount) : "");
    setMaterial(ex.material ? String(ex.material) : "");
  };
  const voice = useVoice(lang, (text) => {
    applyText(text);
    const ex = extractAgreement(text);
    if (ex.amount) speak(t.workerRead(ex.description, ex.amount), lang);
  });
  const amt = Number(amount);
  const mat = Number(material) || 0;
  const valid = description.trim().length > 1 && amt > 0;

  if (transcript === null || voice.status !== "idle") {
    return (
      <div className="rounded-3xl border border-border bg-card p-6">
        <MicButton status={voice.status} onStart={() => { voice.start(examples[demoIdx % examples.length] ?? ""); setDemoIdx((i) => i + 1); }} onStop={voice.stop} />
        {voice.live && <p className="mx-auto mt-4 max-w-md rounded-xl bg-muted p-3 text-center text-lg">“{voice.live}”</p>}
        {voice.error && voice.status === "idle" && <p role="alert" className="mx-auto mt-4 max-w-md rounded-xl bg-destructive/10 p-3 text-center text-sm font-semibold text-destructive">{t.voiceErr[voice.error]}</p>}
        {voice.status === "idle" && (
          <button onClick={() => setTranscript("")} className="mx-auto mt-4 flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-sm font-semibold"><Keyboard className="h-4 w-4" />{t.typeInstead}</button>
        )}
        {voice.status === "idle" && (
          <div className="mt-6">
            <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t.examples}</p>
            <div className="flex flex-wrap justify-center gap-2">
              {examples.map((e) => (
                <button key={e} onClick={() => applyText(e)} className="rounded-full border border-border bg-background px-3 py-1.5 text-sm hover:bg-secondary">“{e}”</button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-3xl border border-border bg-card p-5">
      {voice.source === "sarvam" && <p className="text-sm font-semibold text-primary">✓ {t.heardBySarvam}</p>}
      {voice.source === "browser" && <p className="text-sm font-semibold text-muted-foreground">✓ {t.heardByBrowser}</p>}
      {voice.source === "sample" && <p className="rounded-xl bg-muted p-2 text-sm font-semibold">{t.sampleUsed}</p>}
      <label className="block">
        <span className="text-sm font-semibold text-muted-foreground">{t.transcript}</span>
        <textarea value={transcript} onChange={(e) => applyText(e.target.value)} rows={3}
          className="mt-1 w-full rounded-xl border border-input bg-background p-3 text-lg outline-hidden focus:ring-3 focus:ring-ring/40" />
      </label>
      <div className="grid grid-cols-[minmax(0,1fr)_8rem] gap-3">
        <label className="block min-w-0">
          <span className="text-sm font-semibold text-muted-foreground">{t.work}</span>
          <input value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 w-full rounded-xl border border-input bg-background p-3 text-lg font-semibold outline-hidden focus:ring-3 focus:ring-ring/40" />
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-muted-foreground">{t.price}</span>
          <input inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))} className="mt-1 w-full rounded-xl border border-input bg-background p-3 text-lg font-bold outline-hidden focus:ring-3 focus:ring-ring/40" />
        </label>
      </div>
      <label className="block w-40">
        <span className="text-sm font-semibold text-muted-foreground">{t.material}</span>
        <input inputMode="numeric" value={material} placeholder="0" onChange={(e) => setMaterial(e.target.value.replace(/\D/g, ""))} className="mt-1 w-full rounded-xl border border-input bg-background p-3 text-lg font-semibold outline-hidden focus:ring-3 focus:ring-ring/40" />
      </label>
      {!amt && <p className="text-sm font-semibold text-destructive">{t.amountMissing}</p>}
      {valid && (
        <div className="rounded-2xl bg-accent p-4 text-accent-foreground">
          <p className="text-sm">{t.workerRead(description, amt)}</p>
          <p className="mt-1 font-display text-3xl font-extrabold">{rupees(amt + mat)}</p>
          {mat > 0 && <p className="text-sm">{t.work} {rupees(amt)} + {t.material.replace(" (₹)", "")} {rupees(mat)}</p>}
        </div>
      )}
      <div className="grid grid-cols-2 gap-2">
        <button onClick={() => setTranscript(null)} className="flex items-center justify-center gap-2 rounded-xl border border-border bg-background py-3 font-semibold"><RotateCcw className="h-4 w-4" />{t.tryAgain}</button>
        <button disabled={!valid} onClick={() => speak(t.workerRead(description, amt), lang)} className="flex items-center justify-center gap-2 rounded-xl border border-border bg-background py-3 font-semibold disabled:opacity-50"><Volume2 className="h-4 w-4" />{t.readBack}</button>
      </div>
      <button disabled={!valid} onClick={() => { onConfirm({ description: mat ? `${description.trim()} + ${t.material.replace(" (₹)", "")} ${rupees(mat)}` : description.trim(), amount: amt + mat, transcript }); setTranscript(null); }}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-ink py-4 text-lg font-bold text-ink-foreground disabled:opacity-40">
        <Check className="h-5 w-5" />{t.confirmSend}
      </button>
    </div>
  );
}
