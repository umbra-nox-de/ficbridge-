# FicBridge

A local-first fanfiction library. Phase 2 adds browser-side importing for EPUB, HTML, XHTML, TXT, and ZIP files.

## Current capabilities

- Parse EPUB package metadata and reading-order chapters.
- Import HTML/XHTML documents with basic semantic formatting (paragraphs, headings, emphasis, underline, blockquotes, links, and separators).
- Import plain-text files, including basic `Title:`, `Author:`, and `Description:` headers and detected chapter headings.
- Import ZIP archives containing an EPUB or supported HTML/TXT files.
- Preview title, author, chapter count, chapter names, and import warnings before saving.
- Save stories and chapters to IndexedDB in the current browser profile.

Images and some advanced EPUB features (such as footnotes, embedded fonts, complex CSS layouts, and encrypted books) are not yet preserved. Image assets will be addressed in a later phase. Large files above 100 MB and ZIPs with more than 500 entries are rejected.

## Privacy and rights

Parsing occurs locally in the browser; imported file contents are not sent to FicBridge servers. Only import files you own or are authorized to keep. Website integrations must use source-authorized access paths; FicBridge will not bypass logins, paywalls, anti-bot controls, or access restrictions.

## Development

Requires Node.js 22 and pnpm 10. Run `pnpm install`, `pnpm dev`, `pnpm test`, `pnpm typecheck`, or `pnpm build`.

## GitHub Pages

Set **Settings → Pages → Build and deployment → GitHub Actions**. The deployment workflow builds `apps/web`; Vite uses `/ficbridge-/` as the project-site base path.

## Roadmap

1. Phase 1: foundation and validation.
2. Phase 2: local file import (EPUB/HTML/TXT/ZIP).
3. Phase 3: EPUB 3 export.
4. Phase 4: CBZ rendering and Komga integration.
5. Phase 5: source-specific authorized integrations and library polish.
