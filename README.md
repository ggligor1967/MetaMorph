# MetaMorph

MetaMorph is a Next.js app that generates AI-assisted application blueprints through an Ollama-compatible endpoint.

## Local development

1. Ensure Ollama is running and the configured model is available.
2. Review `.env.example` and update `.env` if needed.
3. Run `npm run dev`.
4. Open the local URL printed by Next.js.

## Current runtime

- Frontend/runtime: Next.js App Router
- AI routing: Ollama-compatible endpoint configured via `OLLAMA_BASE_URL`
- Default model configuration: `OLLAMA_MODEL`
