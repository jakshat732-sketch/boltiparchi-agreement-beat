import { createFileRoute } from "@tanstack/react-router";

// Sarvam Saaras v4 speech-to-text. The key stays on the server; the browser only sends audio.
const MAX_BYTES = 8 * 1024 * 1024; // ~30 s of compressed audio, well under this
const OK_TYPES = /^audio\/(webm|wav|x-wav|wave|ogg|mpeg|mp3|mp4|m4a|aac|x-m4a)/;

const fail = (status: number, code: string, message: string) => Response.json({ ok: false, code, message }, { status });

export const Route = createFileRoute("/api/sarvam-stt")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const key = process.env["SARVAM_API_KEY"];
        if (!key) return fail(503, "no_key", "Voice service is not configured.");
        let form: FormData;
        try { form = await request.formData(); } catch { return fail(400, "bad_request", "Expected audio upload."); }
        const file = form.get("file");
        if (!(file instanceof Blob) || file.size === 0) return fail(400, "empty_audio", "No audio was recorded.");
        if (file.size > MAX_BYTES) return fail(413, "too_long", "Recording is too long (max 30 seconds).");
        const type = (file.type || "audio/webm").split(";")[0]!;
        if (!OK_TYPES.test(type)) return fail(415, "unsupported", "Unsupported audio format.");
        const ext = type.includes("wav") ? "wav" : type.split("/")[1]!;

        const body = new FormData();
        body.append("file", new File([file], `speech.${ext}`, { type }));
        body.append("model", "saaras:v4");
        body.append("mode", "codemix");
        try {
          const res = await fetch("https://api.sarvam.ai/speech-to-text", { method: "POST", headers: { "api-subscription-key": key }, body });
          if (!res.ok) {
            console.error("sarvam-stt", res.status, await res.text());
            if (res.status === 401 || res.status === 403) return fail(502, "bad_key", "Voice service key was rejected.");
            if (res.status === 400 || res.status === 415 || res.status === 422) return fail(422, "unsupported", "Could not read this audio.");
            return fail(502, "provider_error", "Voice service failed.");
          }
          const j = (await res.json()) as { transcript?: string; language_code?: string | null };
          const transcript = (j.transcript ?? "").trim();
          if (!transcript) return fail(422, "unclear", "Speech was not clear.");
          return Response.json({ ok: true, transcript, language: j.language_code ?? null });
        } catch (e) {
          console.error("sarvam-stt network", e);
          return fail(502, "network", "Could not reach voice service.");
        }
      },
    },
  },
});
