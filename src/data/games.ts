import type { Lang } from '@luport/site-kit/i18n';

export interface Game {
  id: string;
  name: string;
  /** one-line text per language */
  text: Record<Lang, string>;
  /** site URL per language */
  url: Record<Lang, string>;
  /** devlog RSS per language (overridable for tests via GAMES_FEED_OVERRIDES); none for the small projects */
  feed?: Record<Lang, string>;
  /** 'game' = own game site with devlog, 'project' = small standalone project page */
  kind: 'game' | 'project';
  /** short card tags; the first one is drawn filled (e.g. WIP, then genre) */
  tags: Record<Lang, string[]>;
  /** file below /media/, optional */
  image?: { src: string; alt: Record<Lang, string> };
  wip: boolean;
  /** card colours, so every game keeps its own look */
  color: string;
  color2: string;
}

const HUB = 'https://games.luport.de';
const site = (id: string): Pick<Game, 'url' | 'feed' | 'kind'> => ({
  url: { en: `${HUB}/${id}/`, de: `${HUB}/${id}/de/` },
  feed: { en: `${HUB}/${id}/devlog/rss.xml`, de: `${HUB}/${id}/de/devlog/rss.xml` },
  kind: 'game',
});

const baseGames: Game[] = [
  {
    id: 'slow-giant',
    name: 'The Slow Giant',
    text: {
      en: 'A wordless puzzle adventure about befriending a dying giant who carries the last city of the world on its back.',
      de: 'Ein wortloses Rätsel-Abenteuer über die Freundschaft zu einem sterbenden Riesen, auf dessen Rücken die letzte Stadt der Welt lebt.',
    },
    ...site('slow-giant'),
    image: {
      src: '/media/slow-giant.webp',
      alt: {
        en: 'Work-in-progress capture: the giant seen from far away',
        de: 'Aufnahme aus der Entwicklung: der Riese aus der Ferne',
      },
    },
    wip: true,
    tags: { en: ['WIP', 'Puzzle', 'Adventure'], de: ['WIP', 'Puzzle', 'Adventure'] },
    color: '#e8a24f',
    color2: '#f5c98a',
  },
  {
    id: 'curveball',
    name: 'Curve Ball',
    text: {
      en: '3D paddle game in a tunnel. Bend the ball, read the rebound.',
      de: '3D-Paddle-Spiel im Tunnel. Biege den Ball, lies den Rückprall.',
    },
    ...site('curveball'),
    image: {
      src: '/media/curveball.webp',
      alt: {
        en: 'Capture of the neon tunnel in Curve Ball',
        de: 'Aufnahme des Neon-Tunnels in Curve Ball',
      },
    },
    wip: false,
    tags: { en: ['3D', 'Paddle'], de: ['3D', 'Paddle'] },
    color: '#ff2fb9',
    color2: '#ff8fdc',
  },
  {
    // R4: no approved sentence yet, no image.
    id: 'circuit-breaker',
    name: 'Circuit Breaker - Overload',
    text: { en: 'Early prototype. Work in progress.', de: 'Früher Prototyp. In Arbeit.' },
    ...site('circuit-breaker'),
    wip: true,
    tags: { en: ['WIP', 'Roguelite', 'Shooter'], de: ['WIP', 'Roguelite', 'Shooter'] },
    color: '#19e6ff',
    color2: '#8af3ff',
  },
  {
    // Texts, tags and colours from the former luport.de project list. Static project site in its own repo.
    id: 'block-shots',
    name: 'Block Shots',
    text: {
      en: 'A PICO-8 block breaker: aim, fire a volley of balls and break numbered blocks before they reach the deadline.',
      de: 'Ein PICO-8 Block-Breaker: zielen, eine Salve Bälle abfeuern und nummerierte Blöcke brechen, bevor sie die Deadline erreichen.',
    },
    url: { en: `${HUB}/block-shots/`, de: `${HUB}/block-shots/?lang=de` },
    kind: 'project',
    image: {
      src: '/media/block-shots.svg',
      alt: { en: 'Block Shots, a PICO-8 block breaker', de: 'Block Shots, ein PICO-8 Block-Breaker' },
    },
    wip: false,
    tags: {
      en: ['PICO-8', 'Block Breaker', 'Endless', 'Highscore'],
      de: ['PICO-8', 'Block Breaker', 'Endless', 'Highscore'],
    },
    color: '#29adff',
    color2: '#83e8ff',
  },
  {
    id: 'bouncing-balls',
    name: 'Bouncing Balls',
    text: {
      en: 'A self-playing Python game whose code is 100% AI-generated \u2014 not a single line written by hand.',
      de: 'Ein selbstspielendes Python-Spiel, dessen Code zu 100\u00a0% von einer KI generiert wurde \u2014 keine Zeile von Hand geschrieben.',
    },
    url: { en: `${HUB}/bouncing-balls/`, de: `${HUB}/bouncing-balls/?lang=de` },
    kind: 'project',
    image: {
      src: '/media/bouncing-balls.svg',
      alt: { en: 'Bouncing Balls, a self-playing Python game', de: 'Bouncing Balls, ein selbstspielendes Python-Spiel' },
    },
    wip: false,
    tags: {
      en: ['AI-Generated', 'Python', 'Self-Playing', 'Open Source'],
      de: ['AI-Generated', 'Python', 'Self-Playing', 'Open Source'],
    },
    color: '#a96bff',
    color2: '#c9a3ff',
  },
];

function overrides(): Record<string, Partial<Record<Lang, string>>> {
  try {
    return JSON.parse(process.env.GAMES_FEED_OVERRIDES ?? '{}');
  } catch {
    return {};
  }
}

export function getGames(): Game[] {
  const o = overrides();
  return baseGames.map((g) => (g.feed ? { ...g, feed: { ...g.feed, ...(o[g.id] ?? {}) } } : g));
}
