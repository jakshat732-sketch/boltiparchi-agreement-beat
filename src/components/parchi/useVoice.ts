import { useCallback, useEffect, useRef, useState } from "react";
import { listen, type ListenHandle } from "@/lib/parchi/speech";
import type { Lang } from "@/lib/parchi/types";
import type { MicStatus } from "./MicButton";

export function useVoice(lang: Lang, onFinal: (text: string) => void) {
  const [status, setStatus] = useState<MicStatus>("idle");
  const [live, setLive] = useState("");
  const handle = useRef<ListenHandle | null>(null);
  const cb = useRef(onFinal);
  cb.current = onFinal;
  useEffect(() => () => handle.current?.stop(), []);

  const start = useCallback((demoPhrase: string) => {
    setLive(""); setStatus("listening");
    handle.current = listen(lang, demoPhrase, setLive, (text) => {
      handle.current = null;
      setStatus("processing");
      setTimeout(() => { setStatus("idle"); cb.current(text); }, 700);
    });
  }, [lang]);
  const stop = useCallback(() => handle.current?.stop(), []);
  return { status, live, start, stop };
}
