import type { APIRoute } from 'astro';
import { getGames } from '../../data/games.ts';

/**
 * Card data for the shared Luport start-page shell (public/js/app.js).
 * Single source: src/data/games.ts. Texts are passed through unchanged; `file` is the
 * same-origin path that opens in the big card (one page per language).
 */
const path = (url: string) => {
  const u = new URL(url);
  return u.pathname + u.search;
};

export const GET: APIRoute = () => {
  const projects = getGames().map((g) => ({
    id: g.id,
    name: g.name,
    accent: g.color,
    accent2: g.color2,
    tags: g.tags.en.map((en, i) => ({ en, de: g.tags.de[i] ?? en })),
    file: { en: path(g.url.en), de: path(g.url.de) },
    ...(g.image ? { thumb: g.image.src, alt: g.image.alt } : {}),
    desc: g.text,
  }));
  const body = `/* generated from src/data/games.ts */\nvar PROJECTS=${JSON.stringify(projects, null, 2)};\n`;
  return new Response(body, { headers: { 'content-type': 'text/javascript; charset=utf-8' } });
};
