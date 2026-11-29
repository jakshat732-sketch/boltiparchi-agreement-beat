import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

// Sarvam Bulbul v4 Flash text-to-speech. Returns base64 WAV for the browser to play.
const Input = z.object({ text: z.string().trim().min(1).max(1500), lang: z.enum(["hi-IN", "en-IN"]).default("hi-IN") });
const fail = (status: number, code: string, message: string) => Response.json({ ok: false, code, message }, { status });

export const Route = createFileRoute("/api/sarvam-tts")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const key = process.env["SARVAM_API_KEY"];
        if (!key) return fail(503, "no_key", "Voice service is not configured.");
        const parsed = Input.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return fail(400, "bad_request", "Text is required.");
        try {
          const res = await fetch("https://api.sarvam.ai/text-to-speech", {
            method: "POST",
            headers: { "api-subscription-key": key, "content-type": "application/json" },
            body: JSON.stringify({
              text: parsed.data.text, target_language_code: parsed.data.lang, model: "bulbul:v4-flash",
              speaker: "simran_enhi_customer", pace: 1.0, output_audio_codec: "wav",
            }),
          });
          if (!res.ok) {
            console.error("sarvam-tts", res.status, await res.text());
            return fail(502, res.status === 401 || res.status === 403 ? "bad_key" : "provider_error", "Voice service failed.");
          }
          const j = (await res.json()) as { audios?: string[] };
          const audio = j.audios?.[0];
          if (!audio) return fail(502, "provider_error", "No audio returned.");
          return Response.json({ ok: true, audio, mime: "audio/wav" });
        } catch (e) {
          console.error("sarvam-tts network", e);
          return fail(502, "network", "Could not reach voice service.");
        }
      },
    },
  },
});
