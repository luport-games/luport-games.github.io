# Luport Games – Übersicht (games.luport.de)

Astro-Seite für `https://games.luport.de/` (EN unter `/`, DE unter `/de/`), gebaut auf `@luport/site-kit`. Holt beim Bauen die neuesten Devlog-Einträge der Spiele-Seiten (schlägt ein Feed fehl, erscheint nur der Link).

- `npm install && npm test` baut die Seite gegen lokale Fixture-Feeds (kein Netzwerk nötig) und prüft das HTML.
- CI-Deploy (`.github/workflows/deploy.yml`): Push auf `main` testet, baut und veröffentlicht auf GitHub Pages. Voraussetzung: keine. Der Workflow checkt dieses Repo nach `site/` und `luport-games/luport-site-kit` (Tag in `KIT_REF`, aktuell `v5`) nach `luport-site-kit/` aus, sodass `file:../luport-site-kit` auch im CI gilt (npm 12 lädt keine git-Abhängigkeiten). Neue Kit-Version: Tag im Kit setzen und `KIT_REF` anpassen. Zusätzlich täglicher Neubau um 05:00 UTC (`schedule`), damit neue Beiträge erscheinen.

## Deploy gate (imprint placeholders)

`npm test` asserts that the imprint data in the kit (`src/legal/data.ts`, `hasPlaceholders`) contain no `[...]` placeholders when the `CI` environment variable is set. The deploy workflow therefore fails until real name and address are entered (the phone number is optional and does not count as a placeholder when left empty). Locally the test only prints a warning.

## Rechte / Rights

© Fabrizio La Verde / Luport. Alle Rechte vorbehalten. Der Code und die Inhalte dieses Repos sind öffentlich einsehbar, aber nicht frei lizenziert.

© Fabrizio La Verde / Luport. All rights reserved. The code and content of this repository are publicly viewable but not freely licensed.
