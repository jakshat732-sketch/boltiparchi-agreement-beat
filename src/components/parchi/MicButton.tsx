import { Loader2, Mic, Square } from "lucide-react";
import { useT } from "@/lib/parchi/i18n";

export type MicStatus = "idle" | "listening" | "processing";

export function MicButton({ status, onStart, onStop, size = "lg", label }: { status: MicStatus; onStart: () => void; onStop: () => void; size?: "lg" | "md"; label?: string }) {
  const { t } = useT();
  const dim = size === "lg" ? "h-32 w-32" : "h-24 w-24";
  const icon = size === "lg" ? "h-12 w-12" : "h-9 w-9";
  const text = status === "listening" ? t.listening : status === "processing" ? t.processing : (label ?? t.tapToSpeak);
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative">
        {status === "listening" && <span className="absolute inset-0 rounded-full bg-primary animate-pulse-ring" />}
        <button
          type="button"
          aria-label={status === "listening" ? t.tapToStop : text}
          disabled={status === "processing"}
          onClick={status === "listening" ? onStop : onStart}
          className={`relative grid ${dim} place-items-center rounded-full shadow-lg transition-transform active:scale-95 disabled:opacity-80 ${status === "listening" ? "bg-destructive text-destructive-foreground" : "bg-primary text-primary-foreground"}`}
        >
          {status === "processing" ? <Loader2 className={`${icon} animate-spin`} /> : status === "listening" ? <Square className={icon} /> : <Mic className={icon} />}
        </button>
      </div>
      <p aria-live="polite" className="font-display text-lg font-bold text-foreground">{text}</p>
      {status === "listening" && <p className="text-sm text-muted-foreground">{t.tapToStop}</p>}
    </div>
  );
}
