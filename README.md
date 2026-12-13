# FicBridge

A local-first fanfiction library foundation. FicBridge preserves story metadata, chapter order, author notes, and supported rich formatting while preparing portable reading formats.

## Phase 1 status

The repository scaffold, shared story model, formatted-content model, import validation, IndexedDB persistence layer, and initial tests are being established. Import and export controls are not active yet.

## Architecture

- `apps/web`: React + Vite web application for GitHub Pages.
- `packages/core`: domain models, Zod validation, and Dexie/IndexedDB persistence.
- `packages/adapters`: source adapter contracts; integrations must use authorized access paths.
- `packages/exporters`: EPUB and CBZ exporter contracts.

GitHub Pages hosts static files only. The library will be stored in IndexedDB in the current browser profile and will not sync automatically. Komga must run on a server you control or a separately managed host.

The initial import workflow is intended for user-provided files and authorized exports. FicBridge will not bypass logins, paywalls, anti-bot controls, or source access restrictions.

## Development

Requires Node.js 22 and pnpm 10. Run `pnpm install`, `pnpm dev`, `pnpm test`, `pnpm typecheck`, or `pnpm build`.

## GitHub Pages

Set **Settings → Pages → Build and deployment → GitHub Actions**. The Vite base path is `/ficbridge-/`.

## Roadmap

1. Phase 1: foundation and validation.
2. Phase 2: EPUB/HTML/TXT/ZIP import.
3. Phase 3: EPUB 3 export.
4. Phase 4: CBZ rendering and Komga integration.
5. Phase 5: source-specific authorized integrations and library polish.
