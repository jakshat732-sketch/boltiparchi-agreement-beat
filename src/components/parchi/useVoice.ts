import { useCallback, useEffect, useRef, useState } from "react";
import { listen, type ListenHandle, type VoiceError, type VoiceSource } from "@/lib/parchi/speech";
import type { Lang } from "@/lib/parchi/types";
import type { MicStatus } from "./MicButton";

export function useVoice(lang: Lang, onFinal: (text: string, source: VoiceSource) => void) {
  const [status, setStatus] = useState<MicStatus>("idle");
  const [live, setLive] = useState("");
  const [error, setError] = useState<VoiceError | null>(null);
  const [source, setSource] = useState<VoiceSource | null>(null);
  const handle = useRef<ListenHandle | null>(null);
  const cb = useRef(onFinal);
  cb.current = onFinal;
  useEffect(() => () => handle.current?.stop(), []);

  const start = useCallback((demoPhrase: string) => {
    setLive(""); setError(null); setSource(null); setStatus("listening");
    handle.current = listen(lang, demoPhrase, {
      onText: setLive,
      onProcessing: () => setStatus("processing"),
      onError: (e) => { handle.current = null; setError(e); setStatus("idle"); },
      onDone: (text, src) => {
        handle.current = null;
        setStatus("processing");
        setTimeout(() => { setStatus("idle"); setSource(src); cb.current(text, src); }, src === "sarvam" ? 0 : 500);
      },
    });
  }, [lang]);
  const stop = useCallback(() => handle.current?.stop(), []);
  return { status, live, error, source, start, stop };
}
