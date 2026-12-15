export interface FeedItem {
  title: string;
  link: string;
  pubDate: Date | null;
}

function decode(s: string): string {
  const cdata = s.match(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/);
  if (cdata) return cdata[1].trim();
  return s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&amp;/g, '&')
    .trim();
}

function tag(block: string, name: string): string | null {
  const m = block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`));
  return m ? decode(m[1]) : null;
}

/** Tiny RSS 2.0 item parser; only complete <item>...</item> blocks with title and link count. */
export function parseItems(xml: string, n: number): FeedItem[] {
  const items: FeedItem[] = [];
  for (const m of xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/g)) {
    const title = tag(m[1], 'title');
    const link = tag(m[1], 'link');
    if (!title || !link || !/^https?:\/\//.test(link)) continue;
    const d = tag(m[1], 'pubDate');
    const date = d ? new Date(d) : null;
    items.push({ title, link, pubDate: date && !isNaN(date.getTime()) ? date : null });
    if (items.length >= n) break;
  }
  return items;
}

/**
 * Build-time fetch of the latest devlog items of a game site.
 * Returns [] on ANY error (network, timeout, HTTP status, bad XML); never throws.
 */
export async function fetchLatest(feedUrl: string, n: number, timeoutMs = 5000): Promise<FeedItem[]> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(feedUrl, { signal: ctrl.signal, headers: { accept: 'application/rss+xml, application/xml, text/xml' } });
    if (!res.ok) return [];
    return parseItems(await res.text(), n);
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}
