// Network helpers for gather.mjs: public feeds and images only. Every download is cached
// in public/media/, so a second gather fetches only what is new.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { execFileSync } from 'node:child_process';

const UA = { 'User-Agent': 'vita-site/0.1 (personal website build)' };

export async function download(url, file) {
  if (existsSync(file)) return true;
  try {
    const res = await fetch(url, { headers: UA, redirect: 'follow' });
    if (!res.ok || !/^image\//.test(res.headers.get('content-type') ?? '')) return false;
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    return true;
  } catch {
    return false;
  }
}

/** A public YouTube channel's recent videos, from its Atom feed. */
export async function youtubeFeed(channelId) {
  const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`, { headers: UA });
  if (!res.ok) return [];
  const xml = await res.text();
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => ({
    id: (/<yt:videoId>([^<]+)/.exec(e) ?? [])[1],
    title: (/<title>([^<]+)/.exec(e) ?? [])[1]?.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'"),
    published: (/<published>([^<]+)/.exec(e) ?? [])[1]?.slice(0, 10),
    short: /href="https:\/\/www\.youtube\.com\/shorts\//.test(e),
  }));
}

/** A site's og:image URL, or null. */
export async function ogImage(url) {
  try {
    const res = await fetch(url, { headers: UA, redirect: 'follow' });
    const html = await res.text();
    const m = /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)/i.exec(html)
      ?? /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i.exec(html);
    return m ? new URL(m[1], url).href : null;
  } catch {
    return null;
  }
}

/** A screenshot of a public page with headless Chromium, when the site has no og:image. */
export function screenshot(url, file) {
  if (existsSync(file)) return true;
  for (const bin of ['chromium', 'google-chrome-stable']) {
    try {
      mkdirSync(dirname(file), { recursive: true });
      execFileSync(bin, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--window-size=1200,630', `--screenshot=${file}`, url], { stdio: 'ignore', timeout: 30000 });
      return existsSync(file);
    } catch { /* try the next browser */ }
  }
  return false;
}

/** The biggest icon a site declares (apple-touch-icon first), or its /favicon.ico. */
export async function siteIcon(url) {
  try {
    const html = await (await fetch(url, { headers: UA, redirect: 'follow' })).text();
    const links = [...html.matchAll(/<link[^>]+>/gi)].map(([tag]) => ({
      rel: (/rel=["']([^"']+)/i.exec(tag) ?? [])[1]?.toLowerCase() ?? '',
      href: (/href=["']([^"']+)/i.exec(tag) ?? [])[1],
      size: Number((/sizes=["'](\d+)/i.exec(tag) ?? [])[1] ?? 0),
    })).filter((l) => l.href && /icon/.test(l.rel));
    links.sort((a, b) => (b.rel.includes('apple') - a.rel.includes('apple')) || b.size - a.size);
    return new URL(links[0]?.href ?? '/favicon.ico', url).href;
  } catch {
    return null;
  }
}
