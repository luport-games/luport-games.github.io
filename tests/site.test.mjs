import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createServer } from 'node:http';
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

const FIXTURE_FEED = `<?xml version="1.0"?><rss version="2.0"><channel><title>Fixture</title>
<item><title>Fixture post Größe &amp; more</title><link>https://games.luport.de/slow-giant/devlog/fixture-new/</link><pubDate>Tue, 01 Dec 2026 10:00:00 GMT</pubDate></item>
<item><title>Older fixture post</title><link>https://games.luport.de/slow-giant/devlog/fixture-old/</link><pubDate>Mon, 30 Nov 2026 10:00:00 GMT</pubDate></item>
<item><title><![CDATA[CDATA fixture post]]></title><link>https://games.luport.de/slow-giant/devlog/fixture-cdata/</link><pubDate>Sun, 29 Nov 2026 10:00:00 GMT</pubDate></item>
<item><title>Fourth fixture post</title><link>https://games.luport.de/slow-giant/devlog/fixture-4/</link><pubDate>Sat, 28 Nov 2026 10:00:00 GMT</pubDate></item>
</channel></rss>`;

const EVIL_FEED = `<?xml version="1.0"?><rss version="2.0"><channel><title>Evil</title>
<item><title>Script link post</title><link>javascript:alert(1)</link></item>
<item><title>&lt;b&gt;x&lt;/b&gt;</title><link>https://games.luport.de/curveball/devlog/html-title/</link></item>
</channel></rss>`;

const card = (html, id) => {
  const m = html.match(new RegExp(`<article[^>]*data-game="${id}"[\\s\\S]*?</article>`));
  assert.ok(m, `card ${id}`);
  return m[0];
};

let server;
let feedBase;
const UNREACHABLE = 'http://127.0.0.1:1/rss.xml';

before(async () => {
  server = createServer((req, res) => {
    if (req.url === '/hang.xml') return; // never answers
    if (req.url === '/broken.xml') {
      res.writeHead(200, { 'content-type': 'application/xml' });
      return res.end('<rss><channel><item><title>x');
    }
    if (req.url === '/evil.xml') {
      res.writeHead(200, { 'content-type': 'application/rss+xml' });
      return res.end(EVIL_FEED);
    }
    if (req.url === '/missing.xml') {
      res.writeHead(404);
      return res.end('nope');
    }
    res.writeHead(200, { 'content-type': 'application/rss+xml' });
    res.end(FIXTURE_FEED);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  feedBase = `http://127.0.0.1:${server.address().port}`;

  const overrides = {
    'slow-giant': { en: `${feedBase}/good.xml`, de: `${feedBase}/good.xml` },
    curveball: { en: UNREACHABLE, de: `${feedBase}/evil.xml` },
    'circuit-breaker': { en: `${feedBase}/missing.xml`, de: `${feedBase}/broken.xml` },
  };
  rmSync(join(root, '.astro'), { recursive: true, force: true });
  await run(process.execPath, [astroBin, 'build'], {
    cwd: root,
    env: { ...process.env, GAMES_FEED_OVERRIDES: JSON.stringify(overrides) },
  });
});

after(() => {
  server?.closeAllConnections?.();
  server?.close();
});

// ---------- fetchLatest ----------
test('fetchLatest parses items, limits to n, decodes entities and CDATA', async () => {
  const { fetchLatest } = await import('../src/lib/feeds.ts');
  const items = await fetchLatest(`${feedBase}/good.xml`, 3);
  assert.equal(items.length, 3);
  assert.equal(items[0].title, 'Fixture post Größe & more');
  assert.equal(items[0].link, 'https://games.luport.de/slow-giant/devlog/fixture-new/');
  assert.ok(items[0].pubDate instanceof Date || typeof items[0].pubDate === 'string');
  assert.equal(items[2].title, 'CDATA fixture post');
});

test('fetchLatest returns [] on unreachable, 404, broken xml and timeout; never throws', async () => {
  const { fetchLatest } = await import('../src/lib/feeds.ts');
  assert.deepEqual(await fetchLatest(UNREACHABLE, 3), []);
  assert.deepEqual(await fetchLatest(`${feedBase}/missing.xml`, 3), []);
  assert.deepEqual(await fetchLatest(`${feedBase}/broken.xml`, 3), []);
  assert.deepEqual(await fetchLatest('not a url', 3), []);
  const t0 = Date.now();
  assert.deepEqual(await fetchLatest(`${feedBase}/hang.xml`, 3, 300), []);
  assert.ok(Date.now() - t0 < 3000);
});

// ---------- pages ----------
test('fetchLatest drops non-http(s) links and keeps HTML in titles as plain text', async () => {
  const { fetchLatest } = await import('../src/lib/feeds.ts');
  const items = await fetchLatest(`${feedBase}/evil.xml`, 5);
  assert.equal(items.length, 1);
  assert.equal(items[0].title, '<b>x</b>');
  assert.ok(!items.some((i) => i.link.startsWith('javascript:')));
});

test('hostile feed content: no javascript: link, HTML title rendered escaped', () => {
  const html = read('de/index.html');
  assert.ok(!/javascript:/i.test(html));
  assert.ok(!/Script link post/.test(html));
  assert.ok(html.includes('&lt;b&gt;x&lt;/b&gt;'), 'title is escaped');
  assert.ok(!html.includes('<b>x</b>'), 'no raw HTML from the feed');
});

test('home links all five card targets in EN and DE', () => {
  for (const f of ['index.html', 'de/index.html']) {
    const html = read(f);
    const de = f.startsWith('de');
    for (const g of ['slow-giant', 'curveball', 'circuit-breaker']) {
      assert.ok(html.includes(`href="https://games.luport.de/${g}/${de ? 'de/' : ''}"`), `${f}: ${g}`);
    }
    for (const g of ['block-shots', 'bouncing-balls']) {
      assert.ok(html.includes(`href="https://games.luport.de/${g}/${de ? '?lang=de' : ''}"`), `${f}: ${g}`);
    }
    assert.equal((html.match(/<article\b[^>]*data-game=/g) ?? []).length, 5, `${f}: five cards`);
  }
});

test('card order: Slow Giant, Curve Ball, Circuit Breaker, Block Shots, Bouncing Balls', () => {
  const ids = [...read('index.html').matchAll(/data-game="([a-z-]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids, ['slow-giant', 'curveball', 'circuit-breaker', 'block-shots', 'bouncing-balls']);
});

test('brand links to luport.de; decorative layers are aria-hidden', () => {
  for (const f of ['index.html', 'de/index.html']) {
    const html = read(f);
    assert.ok(html.includes('href="https://luport.de/"'), f);
    assert.match(html, /<div class="bg" aria-hidden="true"/);
    assert.match(html, /<canvas id="synapse" aria-hidden="true"/);
  }
});

test('overview does not host the project pages; thumbs are local SVG files', () => {
  assert.ok(!exists('projekte'));
  assert.ok(exists('media/block-shots.svg'));
  assert.ok(exists('media/bouncing-balls.svg'));
});

test('no external sources in src=, <link href> or CSS url() on any built page', () => {
  const ext = /^(https?:)?\/\//i;
  for (const h of htmlFiles()) {
    const html = readFileSync(h, 'utf8');
    for (const m of html.matchAll(/\bsrc="([^"]*)"/g)) {
      assert.ok(!ext.test(m[1]) || m[1].startsWith('https://games.luport.de/'), `${h}: src ${m[1]}`);
    }
    for (const m of html.matchAll(/<link\b[^>]*\bhref="([^"]*)"/g)) {
      assert.ok(!ext.test(m[1]) || m[1].startsWith('https://games.luport.de/'), `${h}: link ${m[1]}`);
    }
    for (const m of html.matchAll(/url\(\s*['"]?([^'")]*)/g)) {
      assert.ok(!ext.test(m[1]) || m[1].startsWith('https://games.luport.de/'), `${h}: url() ${m[1]}`);
    }
    assert.ok(!/@import/.test(html), h);
  }
});

test('short texts: Slow Giant core sentence, Curve Ball, Circuit Breaker WIP', () => {
  const en = read('index.html');
  const de = read('de/index.html');
  assert.ok(en.includes('A wordless puzzle adventure about befriending a dying giant who carries the last city of the world on its back.'));
  assert.ok(de.includes('Ein wortloses Rätsel-Abenteuer über die Freundschaft zu einem sterbenden Riesen, auf dessen Rücken die letzte Stadt der Welt lebt.'));
  assert.ok(en.includes('3D paddle game in a tunnel. Bend the ball, read the rebound.'));
  assert.ok(de.includes('3D-Paddle-Spiel im Tunnel. Biege den Ball, lies den Rückprall.'));
  assert.ok(en.includes('Early prototype. Work in progress.'));
  assert.ok(de.includes('Früher Prototyp. In Arbeit.'));
  assert.match(text(en), /Work in progress/);
  assert.match(text(de), /In Arbeit/);
});

test('feed items appear for the reachable game, only the link for the others', () => {
  const en = text(read('index.html'));
  assert.match(en, /Fixture post Größe & more/);
  assert.ok(read('index.html').includes('href="https://games.luport.de/slow-giant/devlog/fixture-new/"'));
  assert.match(en, /CDATA fixture post/);
  assert.ok(!/Fourth fixture post/.test(en), 'only the latest 3');
  const html = read('index.html');
  // exactly one game section carries a list of posts
  assert.equal((html.match(/class="latest"/g) ?? []).length, 1);
  assert.ok(html.includes('href="https://games.luport.de/curveball/"'));
  assert.ok(html.includes('href="https://games.luport.de/circuit-breaker/"'));
});

test('images: Circuit Breaker none (letter placeholder), others with alt text', () => {
  for (const f of ['index.html', 'de/index.html']) {
    const html = read(f);
    const imgs = html.match(/<img\b[^>]*>/g) ?? [];
    assert.equal(imgs.length, 4);
    for (const i of imgs) assert.match(i, /alt="[^"]{5,}"/);
    assert.ok(!imgs.some((i) => /circuit/i.test(i)));
    assert.ok(!/<img\b/.test(card(html, 'circuit-breaker')));
    assert.ok(html.includes('src="/media/block-shots.svg"'));
    assert.ok(html.includes('src="/media/bouncing-balls.svg"'));
  }
});

test('Block Shots and Bouncing Balls cards carry their texts and tags', () => {
  const en = read('index.html');
  const de = read('de/index.html');
  assert.ok(en.includes('A PICO-8 block breaker: aim, fire a volley of balls and break numbered blocks before they reach the deadline.'));
  assert.ok(de.includes('Ein PICO-8 Block-Breaker: zielen, eine Salve Bälle abfeuern und nummerierte Blöcke brechen, bevor sie die Deadline erreichen.'));
  assert.ok(en.includes('A self-playing Python game whose code is 100% AI-generated'));
  assert.match(text(card(en, 'block-shots')), /PICO-8 Block Breaker Endless Highscore/);
});

test('every card has a clear call-to-action link; devlog links are not nested in it', () => {
  for (const f of ['index.html', 'de/index.html']) {
    const html = read(f);
    for (const m of html.matchAll(/<article[^>]*data-game="[a-z-]+"[\s\S]*?<\/article>/g)) {
      assert.equal((m[0].match(/class="cta"/g) ?? []).length, 1);
      assert.ok(!/<a\b[^>]*>(?:(?!<\/a>)[\s\S])*<a\b/.test(m[0]), 'no nested links');
    }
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

test('language switch maps legal pages to their counterpart', () => {
  assert.ok(read('impressum/index.html').includes('href="/de/impressum/"'));
  assert.ok(read('de/impressum/index.html').includes('href="/impressum/"'));
  assert.ok(read('privacy/index.html').includes('href="/de/datenschutz/"'));
  assert.ok(read('de/datenschutz/index.html').includes('href="/privacy/"'));
  assert.ok(read('index.html').includes('href="/de/"'));
  assert.ok(read('de/index.html').includes('href="/"'));
});

test('footer links the legal pages absolutely', () => {
  const en = read('index.html');
  const de = read('de/index.html');
  assert.ok(en.includes('href="https://games.luport.de/impressum/"'));
  assert.ok(en.includes('href="https://games.luport.de/privacy/"'));
  assert.ok(de.includes('href="https://games.luport.de/de/impressum/"'));
  assert.ok(de.includes('href="https://games.luport.de/de/datenschutz/"'));
});

test('no newsletter form (action null)', () => {
  for (const h of htmlFiles()) assert.ok(!/<form\b/i.test(readFileSync(h, 'utf8')), h);
});

test('no tracking, no external scripts or fonts; only the small inline background script', () => {
  for (const h of htmlFiles()) {
    const html = readFileSync(h, 'utf8');
    assert.ok(!/<script\b[^>]*\bsrc=/i.test(html), `external script in ${h}`);
    assert.ok((html.match(/<script\b/gi) ?? []).length <= 1, `scripts in ${h}`);
    assert.ok(!/<script\b/i.test(html) || /prefers-reduced-motion/.test(html), `script must respect reduced motion in ${h}`);
    assert.ok(!/fonts\.(googleapis|gstatic)|cdn\./i.test(html), h);
  }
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
