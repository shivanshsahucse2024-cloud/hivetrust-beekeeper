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

## HiveTrust architecture
- All data access goes through src/services/* (one function per FastAPI endpoint); components never fetch directly. Why: single swap point for the backend.
- Mock data lives only in src/mocks/* and is used when VITE_USE_MOCK !== "false". Why: keeps demo data separate from real backend data.
- Gemini/LLM calls happen only in the FastAPI backend (POST /api/voice/turn); never put model keys in VITE_* vars. Why: keys must stay out of the browser.
- Voice uses the browser Web Speech API (src/components/voice/speech.ts) with a typed-text fallback. Why: no paid STT/TTS needed for the frontend.
- Demo confirmations use the browser-only versioned inspection store, separate from immutable demo fixtures; reads never seed storage. Why: refresh preserves confirmed records without duplicate fixtures or claiming database persistence.
- Dashboard inspection totals and History use the shared inspections query; save success awaits invalidation of inspections, dashboard, and hives. Why: counts reflect the same unfiltered records and synchronize after confirmation.
- Gate browser-persisted demo page content with ClientOnly while preserving real-mode SSR. Why: a server cannot know local inspection records and must not render a conflicting hydration snapshot.
