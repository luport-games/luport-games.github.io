import type { Lang } from '@luport/site-kit/i18n';

export interface Game {
  id: string;
  name: string;
  /** one-line text per language */
  text: Record<Lang, string>;
  /** site URL per language */
  url: Record<Lang, string>;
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
const site = (id: string): Pick<Game, 'url' | 'kind'> => ({
  url: { en: `${HUB}/${id}/`, de: `${HUB}/${id}/de/` },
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
      en: 'First-person paddle duels in a tunnel. Put spin on the ball and outplay every rebound.',
      de: 'Paddle-Duelle aus der Ich-Perspektive im Tunnel. Gib dem Ball Effet und überliste jeden Rückprall.',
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
    // Card text stays WIP; image = approved still from the current build (same as on the game site).
    id: 'circuit-breaker',
    name: 'Circuit Breaker – Overload',
    text: { en: 'Early prototype. Work in progress.', de: 'Früher Prototyp. In Arbeit.' },
    ...site('circuit-breaker'),
    image: {
      src: '/media/circuit-breaker.webp',
      alt: {
        en: 'Capture from the current build: top-down view of a neon arena; the player drone fires an orange beam at an enemy drone.',
        de: 'Aufnahme aus dem aktuellen Build: Draufsicht auf eine Neon-Arena; die Drohne des Spielers feuert einen orangen Strahl auf eine Gegnerdrohne.',
      },
    },
    wip: true,
    tags: { en: ['WIP', 'Roguelite', 'Shooter'], de: ['WIP', 'Roguelite', 'Shooter'] },
    color: '#19e6ff',
    color2: '#8af3ff',
  },
  {
    // Browser game, playable on its own static project site (repo luport-games/tiefer).
    id: 'tiefer',
    name: 'Tiefer',
    text: {
      en: 'A small fish, a very deep sea: dive through five ocean zones and dodge jellyfish, sharks, mines and submarines. Playable right in the browser.',
      de: 'Ein kleiner Fisch, ein sehr tiefes Meer: tauch durch fünf Meereszonen und weich Quallen, Haien, Minen und U-Booten aus. Direkt im Browser spielbar.',
    },
    url: { en: `${HUB}/tiefer/`, de: `${HUB}/tiefer/?lang=de` },
    kind: 'project',
    image: {
      src: '/media/tiefer.webp',
      alt: {
        en: 'Start menu of Tiefer: the title above the sea, three fish to choose from and the dive button',
        de: 'Startmenü von Tiefer: der Titel über dem Meer, drei Fische zur Wahl und der Abtauchen-Knopf',
      },
    },
    wip: false,
    tags: {
      en: ['Browser', 'Endless', 'Dodge', 'Touch'],
      de: ['Browser', 'Endless', 'Ausweichen', 'Touch'],
    },
    color: '#3fe0a0',
    color2: '#9ff5cf',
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
      src: '/media/bouncing-balls.webp',
      alt: {
        en: 'Screenshot of Bouncing Balls: coloured balls bounce between grey hexagons',
        de: 'Screenshot aus Bouncing Balls: bunte Bälle prallen zwischen grauen Sechsecken ab',
      },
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

export function getGames(): Game[] {
  return baseGames;
}
