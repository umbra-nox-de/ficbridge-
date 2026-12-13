# FicBridge architecture notes

## Canonical story representation

All importers normalize content into `Story`, `Chapter`, and `FormattedContent`. Exporters consume this canonical representation; they must not scrape source pages or own source-specific parsing logic.

## Formatting model

`FormattedNode` represents paragraphs, headings, emphasis, strong text, underlining, links, images, line breaks, blockquotes, separators, and intentional page breaks. Exporters may translate unsupported elements to safe fallbacks, but must not silently discard them.

## Persistence

Dexie stores records in IndexedDB. The schema is versioned and local to the user's browser. Export/import backup will be added before schema migrations become user-facing.

## Komga and Paperback

The intended Paperback route is a user-controlled Komga server with a compatible library layout. FicBridge will create CBZ volumes from chapter content. Komga is not hosted on GitHub Pages; it must run on the user's own server or another separately managed host. Paperback compatibility must be verified against current Komga/Paperback behavior before release.

## Trust boundaries

Imported HTML is untrusted. The future parser must sanitize HTML, remove scripts and event handlers, validate links, and store images as local assets only when permitted. Source adapters must not circumvent access controls or anti-bot protections.
