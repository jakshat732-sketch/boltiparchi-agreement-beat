<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## BoltiParchi
- Agreement state lives in src/lib/parchi/store.ts (browser storage, cross-tab sync) behind `useParchi()` + `actions`; swap for a database there without touching screens.
- Speech goes only through src/lib/parchi/speech.ts: Sarvam (Saaras v4 STT, Bulbul v4 Flash TTS) via server routes src/routes/api/sarvam-stt.ts and sarvam-tts.ts so SARVAM_API_KEY never reaches the browser; falls back to Web Speech, then a labelled sample phrase, so Demo Mode works without a key.
- Material charges are extracted only when explicitly said next to an amount; prices are never guessed and nothing is saved before the worker confirms.
- Work/price extraction and voice approve/reject parsing live in src/lib/parchi/parse.ts, covered by src/test/parchi.test.ts.
- UI strings for en / hi / hinglish live in src/lib/parchi/i18n.ts; screens never hard-code translated copy outside it.
- Docker: build with `NITRO_PRESET=node-server bun run build` and run `.output/server/index.mjs` on port 3000; the default build targets Cloudflare and won't run under Node.
- Demo Mode flag is `VITE_DEMO_MODE` read in src/lib/parchi/config.ts (default on) so the app starts with no .env or keys.
