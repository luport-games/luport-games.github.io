import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import vm from 'node:vm';
import { existsSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { hasPlaceholders, legal } from '@luport/site-kit/legal-data';

const run = promisify(execFile);
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const astroBin = join(root, 'node_modules/astro/astro.js');
const read = (p) => readFileSync(join(root, 'dist', p), 'utf8');
const exists = (p) => existsSync(join(root, 'dist', p));

function walk(dir, out = []) {
  for (const n of readdirSync(dir)) {
    const f = join(dir, n);
    statSync(f).isDirectory() ? walk(f, out) : out.push(f);
  }
  return out;
}
const htmlFiles = () => walk(join(root, 'dist')).filter((f) => f.endsWith('.html'));
const text = (html) =>
  html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').replace(/&(#38|amp);/g, '&');

let projects;

before(async () => {
  rmSync(join(root, '.astro'), { recursive: true, force: true });
  await run(process.execPath, [astroBin, 'build'], { cwd: root });
  const ctx = {};
  vm.runInNewContext(read('data/projects.js') + ';this.PROJECTS=PROJECTS;', ctx);
  projects = JSON.parse(JSON.stringify(ctx.PROJECTS));
});

const IDS = ['slow-giant', 'curveball', 'circuit-breaker', 'tiefer', 'block-shots', 'bouncing-balls'];

// ---------- shared shell (same as luport.de / ai. / studio.) ----------
test('start page uses the shared Luport shell: games accent, brand "Luport", DE/EN switch, breadcrumb, viewer', () => {
  const html = read('index.html');
  assert.match(html, /<html lang="de" data-site="games"/);
  assert.match(html, /<a class="brand" href="https:\/\/luport\.de\/" target="_top"[^>]*>\s*<span class="dot"><\/span> Luport\s*<\/a>/);
  assert.ok(!/Luport Games<\/a>\s*<div class="right"/.test(html));
  assert.ok(html.includes("onclick=\"setLang('de')\"") && html.includes("onclick=\"setLang('en')\""));
  assert.match(html, /<nav class="crumb" id="crumb"/);
  assert.match(html, /id="crumb-area" href="\/">Luport Games<\/a>/);
  assert.match(html, /<iframe id="frame"/);
  assert.match(html, /<canvas id="synapse"/);
  assert.ok(html.includes('href="https://luport.de/impressum.html"') && html.includes('href="https://luport.de/datenschutz.html"'));
});

test('shared css and js are served from public/ (byte copies of the shell used on all four start pages)', () => {
  for (const f of ['css/style.css', 'js/app.js']) assert.ok(exists(f), f);
  assert.match(read('css/style.css'), /html\[data-site="games"\]\{--neon:#29adff;--neon-2:#83e8ff/);
  assert.ok(read('js/app.js').includes("localStorage.setItem('luport-lang'"));
  assert.ok(read('js/app.js').includes("location.hash"));
});

// ---------- cards ----------
test('cards: Slow Giant, Curve Ball, Circuit Breaker – Overload, Tiefer, Block Shots, Bouncing Balls, in this order', () => {
  assert.deepEqual(projects.map((p) => p.id), IDS);
  assert.deepEqual(projects.map((p) => p.name), ['The Slow Giant', 'Curve Ball', 'Circuit Breaker – Overload', 'Tiefer', 'Block Shots', 'Bouncing Balls']);
});

test('every card opens its page in the frame: same-origin path per language', () => {
  const f = Object.fromEntries(projects.map((p) => [p.id, p.file]));
  for (const g of ['slow-giant', 'curveball', 'circuit-breaker']) {
    assert.deepEqual({ ...f[g] }, { en: `/${g}/`, de: `/${g}/de/` });
  }
  for (const g of ['tiefer', 'block-shots', 'bouncing-balls']) assert.deepEqual({ ...f[g] }, { en: `/${g}/`, de: `/${g}/?lang=de` });
});

test('short texts: Slow Giant core sentence, Curve Ball, Circuit Breaker WIP (unchanged)', () => {
  const t = Object.fromEntries(projects.map((p) => [p.id, p.desc]));
  assert.equal(t['slow-giant'].en, 'A wordless puzzle adventure about befriending a dying giant who carries the last city of the world on its back.');
  assert.equal(t['slow-giant'].de, 'Ein wortloses Rätsel-Abenteuer über die Freundschaft zu einem sterbenden Riesen, auf dessen Rücken die letzte Stadt der Welt lebt.');
  assert.equal(t.curveball.en, 'First-person paddle duels in a tunnel. Put spin on the ball and outplay every rebound.');
  assert.equal(t.curveball.de, 'Paddle-Duelle aus der Ich-Perspektive im Tunnel. Gib dem Ball Effet und überliste jeden Rückprall.');
  assert.equal(t['circuit-breaker'].en, 'Early prototype. Work in progress.');
  assert.equal(t['circuit-breaker'].de, 'Früher Prototyp. In Arbeit.');
  assert.ok(t['block-shots'].en.startsWith('A PICO-8 block breaker: aim, fire a volley of balls and break numbered blocks before they reach the deadline.'));
  assert.ok(t['block-shots'].de.startsWith('Ein PICO-8 Block-Breaker: zielen, eine Salve Bälle abfeuern und nummerierte Blöcke brechen, bevor sie die Deadline erreichen.'));
  assert.ok(t['bouncing-balls'].en.startsWith('A self-playing Python game whose code is 100% AI-generated'));
});

test('tags: WIP games carry WIP first; Block Shots tags as before', () => {
  const tags = (id) => projects.find((p) => p.id === id).tags.map((t) => t.en);
  assert.deepEqual(tags('slow-giant'), ['WIP', 'Puzzle', 'Adventure']);
  assert.deepEqual(tags('circuit-breaker'), ['WIP', 'Roguelite', 'Shooter']);
  assert.deepEqual(tags('block-shots'), ['PICO-8', 'Block Breaker', 'Endless', 'Highscore']);
});

test('images: all local with alt text in both languages; Circuit Breaker uses the approved build still; Bouncing Balls uses its real screenshot', () => {
  for (const p of projects) {
    assert.ok(p.thumb.startsWith('/media/') && exists(p.thumb.slice(1)), p.id);
    assert.ok(p.alt.en.length > 5 && p.alt.de.length > 5, p.id);
    assert.ok(!/design-catalog/i.test(p.thumb));
  }
  assert.equal(projects.find((p) => p.id === 'circuit-breaker').thumb, '/media/circuit-breaker.webp');
  assert.equal(projects.find((p) => p.id === 'bouncing-balls').thumb, '/media/bouncing-balls.webp');
  assert.ok(!exists('media/bouncing-balls.svg'));
});

test('no devlog/feed logic on the start page and no build-time fetches', () => {
  assert.ok(!/devlog|rss/i.test(read('index.html') + read('data/projects.js')));
});

test('/de/ lands on the start page with German selected', () => {
  const html = read('de/index.html');
  assert.ok(html.includes("localStorage.setItem('luport-lang','de')") && html.includes("location.replace('/')"));
  assert.match(html, /<meta name="robots" content="noindex"/);
});

test('overview does not host the project pages', () => {
  assert.ok(!exists('projekte'));
  assert.ok(!exists('slow-giant'));
});

test('no external sources in src=, <link href> or CSS url() on any built page or asset', () => {
  const ext = /^(https?:)?\/\//i;
  for (const h of htmlFiles()) {
    const html = readFileSync(h, 'utf8');
    for (const m of html.matchAll(/\bsrc="([^"]*)"/g)) assert.ok(!ext.test(m[1]), `${h}: src ${m[1]}`);
    for (const m of html.matchAll(/<link\b[^>]*\bhref="([^"]*)"/g)) {
      assert.ok(!ext.test(m[1]) || m[1].startsWith('https://games.luport.de/'), `${h}: link ${m[1]}`);
    }
    for (const m of html.matchAll(/url\(\s*['"]?([^'")]*)/g)) assert.ok(!ext.test(m[1]), `${h}: url() ${m[1]}`);
    assert.ok(!/@import/.test(html), h);
  }
  assert.ok(!/@import|url\(\s*['"]?https?:/.test(read('css/style.css')));
  assert.ok(!/https?:\/\/(?!games\.luport\.de|luport\.de)/.test(read('js/app.js').replace(/http:\/\/www\.w3\.org\/\d+\/svg/g, '')));
});

test('no tracking: only local scripts', () => {
  for (const h of htmlFiles()) {
    const html = readFileSync(h, 'utf8');
    for (const m of html.matchAll(/<script\b[^>]*\bsrc="([^"]*)"/gi)) assert.ok(!/^(https?:)?\/\//.test(m[1]), `${h}: ${m[1]}`);
    assert.ok(!/fonts\.(googleapis|gstatic)|cdn\./i.test(html), h);
  }
});

test('legal pages exist at the footer URLs, EN and DE', () => {
  for (const p of ['impressum/index.html', 'privacy/index.html', 'de/impressum/index.html', 'de/datenschutz/index.html']) {
    assert.ok(exists(p), p);
  }
  assert.match(read('impressum/index.html'), /<html lang="en"/);
  assert.match(read('de/impressum/index.html'), /<html lang="de"/);
  assert.match(text(read('impressum/index.html')), /Legal notice|Imprint/i);
  assert.match(text(read('de/impressum/index.html')), /Impressum/);
});

test('workflow: pages/id-token write only on the deploy job', () => {
  const y = readFileSync(join(root, '.github/workflows/deploy.yml'), 'utf8');
  const [head, deployJob] = y.split(/^  deploy:/m);
  assert.ok(deployJob);
  assert.ok(!/pages: write|id-token: write/.test(head));
  assert.match(deployJob, /pages: write/);
  assert.match(deployJob, /id-token: write/);
});

test('privacy mentions GitHub Pages (EN and DE)', () => {
  assert.match(read('privacy/index.html'), /GitHub Pages/);
  assert.match(read('de/datenschutz/index.html'), /GitHub Pages/);
});

test('no newsletter form (action null)', () => {
  for (const h of htmlFiles()) assert.ok(!/<form\b/i.test(readFileSync(h, 'utf8')), h);
});

test('deploy gate: no imprint placeholders when CI is set (blocks the deploy workflow)', (t) => {
  const left = [];
  (function collect(v, path) {
    if (typeof v === 'string') { if (/\[[^\]]+\]/.test(v)) left.push(`${path}=${v}`); }
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) collect(x, `${path}.${k}`);
  })(legal, 'legal');
  assert.equal(hasPlaceholders, left.length > 0, 'hasPlaceholders must reflect the data');
  // the built legal pages must agree with the data
  const built = text(read('impressum/index.html')) + text(read('de/impressum/index.html'));
  assert.equal(/\[[^\]]+\]/.test(built), hasPlaceholders);
  if (process.env.CI) {
    assert.equal(hasPlaceholders, false, `imprint placeholders left (fill src/legal/data.ts in the kit): ${left.join(', ')}`);
  } else if (hasPlaceholders) {
    t.diagnostic(`WARNING: imprint placeholders left, CI/deploy will fail: ${left.join(', ')}`);
  }
});

test('404 page is noindex without canonical; CNAME', () => {
  assert.ok(exists('404.html'));
  assert.ok(!/rel="canonical"/.test(read('404.html')));
  assert.match(read('404.html'), /<meta name="robots" content="noindex"/);
  assert.equal(read('CNAME').trim(), 'games.luport.de');
});

test('media files are small (<= 400 KB)', () => {
  for (const f of walk(join(root, 'public/media'))) assert.ok(statSync(f).size <= 400 * 1024, f);
});

test('card colours: every game has its own accent colour (no two cards alike)', () => {
  const hue = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    if (!d) return 0;
    const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return (h * 60 + 360) % 360;
  };
  const cols = projects.map((p) => [p.id, p.accent]);
  for (let i = 0; i < cols.length; i++) for (let j = i + 1; j < cols.length; j++) {
    const d = Math.abs(hue(cols[i][1]) - hue(cols[j][1]));
    assert.ok(Math.min(d, 360 - d) >= 15, // 15° hue: cyan vs. blue still reads as two colours, two oranges (7°) do not
      `${cols[i][0]} ${cols[i][1]} and ${cols[j][0]} ${cols[j][1]} look alike`);
  }
});
