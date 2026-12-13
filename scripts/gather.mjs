// Gather the public record from Álvaro's private source repos, checked out beside this one
// under ~/githubs, plus public feeds and images. Writes data/*.json and public/media/.
// Review the diff before committing: committing publishes it. Run: pnpm gather
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';
import {
  fromProfessionalHistory, fromVaroVitaHistory, fromWork, fromLifeMoments, fromProjects, fromProfiles,
  fromLinkedInPost, fromBooks, fromCandidates, applyOverrides, applyProjectOverrides, foldByOrg, slug,
} from './lib.mjs';
import { download, youtubeFeed, ogImage, screenshot, siteIcon } from './media.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const githubs = resolve(root, '..');
const media = resolve(root, 'public/media');
const publish = JSON.parse(readFileSync(resolve(root, 'data/publish.json'), 'utf8'));
const overrides = JSON.parse(readFileSync(resolve(root, 'data/overrides.json'), 'utf8'));
const on = (name) => publish.sources[name] === true;
const read = (repo, path) => readFileSync(resolve(githubs, repo, path), 'utf8');
const write = (name, data) => {
  writeFileSync(resolve(root, `data/${name}.json`), JSON.stringify(data, null, 2) + '\n');
  console.log(`data/${name}.json: ${data.length}`);
};

let entries = [];
if (on('professional-history')) entries.push(...fromProfessionalHistory(read('professional', 'identity/history.md'), 'professional/identity/history.md'));
if (on('varo-vita-history')) entries.push(...fromVaroVitaHistory(read('varo-vita', 'identity/history.md'), 'varo-vita/identity/history.md'));
if (on('varo-vita-catalogue')) {
  const dir = resolve(githubs, 'varo-vita/catalogue');
  for (const f of readdirSync(dir, { recursive: true }).filter((f) => f.endsWith('.md')).sort()) {
    const e = fromWork(readFileSync(resolve(dir, f), 'utf8'), `varo-vita/catalogue/${f}`);
    if (e) entries.push(e);
  }
}
if (on('life-moments')) entries.push(...fromLifeMoments(read('personal-data', 'life/timeline.md'), 'personal-data/life/timeline.md'));
if (on('linkedin-posts')) {
  const dir = resolve(githubs, 'professional/posts/linkedin');
  for (const f of readdirSync(dir).filter((f) => /^\d{4}-\d{2}-\d{2}-.+\.md$/.test(f))) {
    const e = fromLinkedInPost(readFileSync(resolve(dir, f), 'utf8'), `professional/posts/linkedin/${f}`);
    if (e) entries.push(e);
  }
}
if (on('goodreads')) {
  const { DatabaseSync } = await import('node:sqlite');
  const dbFile = resolve(process.env.PERSONAL_DATA_DIR ?? resolve(homedir(), 'data/personal-data'), 'store.db');
  if (existsSync(dbFile)) {
    const db = new DatabaseSync(dbFile, { readOnly: true });
    const rows = db.prepare("SELECT title, author, read_day, rating, review, isbn FROM goodreads_books WHERE shelf = 'read'").all();
    entries.push(...fromBooks(rows, 'personal-data goodreads'));
  } else console.warn(`goodreads: ${dbFile} not found, skipped`);
}

// YouTube: attach each video to the entry that already links it, the rest become entries.
if (on('youtube')) {
  for (const channel of publish.youtube ?? []) {
    for (const v of await youtubeFeed(channel)) {
      if (!v.id) continue;
      // Shorts are clips of a talk already on the timeline (Álvaro, 2026-12-13): the talk is enough.
      if (!v.short && !entries.some((e) => e.youtube === v.id)) {
        entries.push({ id: `videos-${v.published}-${slug(v.title)}`, date: v.published, precision: 'day', section: 'videos',
          title: { en: v.title }, youtube: v.id, links: [{ kind: 'youtube', url: `https://youtu.be/${v.id}` }], source: `youtube:${channel}` });
      }
    }
  }
}

entries = entries.filter((e) => publish.sections.includes(e.section));
let timeline = applyOverrides(entries, overrides);

// Images: song covers, YouTube thumbnails and book covers, cached under public/media.
for (const e of timeline) {
  if (e.cover) {
    const file = resolve(media, `covers/${slug(e.title.en)}.jpg`);
    if (await download(e.cover, file)) e.image = `/media/covers/${slug(e.title.en)}.jpg`;
    delete e.cover;
  } else if (e.youtube && await download(`https://i.ytimg.com/vi/${e.youtube}/hqdefault.jpg`, resolve(media, `yt/${e.youtube}.jpg`))) e.image = `/media/yt/${e.youtube}.jpg`;
  if (e.isbn) {
    const file = resolve(media, `books/${e.isbn}.jpg`);
    if (await download(`https://covers.openlibrary.org/b/isbn/${e.isbn}-M.jpg?default=false`, file)) e.image = `/media/books/${e.isbn}.jpg`;
    delete e.isbn;
  }
}
// Logos: each organisation named in a title (data/orgs.json), cached under public/media/logos.
const orgs = JSON.parse(readFileSync(resolve(root, 'data/orgs.json'), 'utf8')).orgs;
for (const o of orgs) {
  if (!o.commons && !o.site) continue; // named, but has no logo to fetch
  const base = resolve(media, `logos/${slug(o.name)}`);
  const have = ['png', 'jpg', 'svg', 'ico', 'webp'].find((x) => existsSync(`${base}.${x}`));
  if (have) { o.logo = `/media/logos/${slug(o.name)}.${have}`; continue; }
  const url = o.commons ? `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(o.commons)}?width=256` : await siteIcon(o.site);
  const ext = o.commons ? (/\.jpe?g$/i.test(o.commons) ? 'jpg' : 'png') : (/\.(png|jpg|svg|ico|webp)(\?|$)/i.exec(url ?? '')?.[1] ?? 'png');
  if (url && await download(url, `${base}.${ext}`)) o.logo = `/media/logos/${slug(o.name)}.${ext}`;
  else console.warn(`no logo for ${o.name}`);
}
/** The organisation named first in a text. */
function orgIn(text) {
  const hits = orgs.map((o) => ({ o, at: text.search(new RegExp(o.match)) })).filter((h) => h.at >= 0);
  return hits.sort((a, b) => a.at - b.at)[0]?.o;
}
const projects = on('projects')
  ? applyProjectOverrides(fromProjects(read('varo-vita', 'identity/projects.md'), 'varo-vita/identity/projects.md'), overrides) : [];
// A venture of his own is a project with its own entry, not an employer to fold roles under.
timeline = foldByOrg(timeline, (e) => (projects.some((p) => e.title.en.includes(p.name)) ? null : orgIn(e.title.en)));
const figures = JSON.parse(readFileSync(resolve(root, 'data/figures.json'), 'utf8'));
for (const e of timeline) {
  const o = orgIn(e.title.en);
  if (o) { e.org = o.name; if (o.logo) e.logo = o.logo; }
  const f = figures[e.id];
  if (f) { e.image = f.image; e.credit = { en: `${f.credit.en}, ${f.license}`, es: `${f.credit.es}, ${f.license}` }; }
}
write('timeline', timeline);

if (on('projects')) {
  for (const p of projects) {
    if (!p.url) continue;
    // A channel's own videos stand for it, instead of a page preview.
    const channel = /youtube\.com\/channel\/([\w-]+)/.exec(p.url)?.[1];
    if (channel) {
      p.videos = [];
      for (const v of await youtubeFeed(channel)) {
        if (await download(`https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`, resolve(media, `yt/${v.id}.jpg`))) p.videos.push({ title: v.title, youtube: v.id, date: v.published, image: `/media/yt/${v.id}.jpg` });
      }
      continue;
    }
    const file = resolve(media, `projects/${p.id}.jpg`);
    const og = existsSync(file) ? null : await ogImage(p.url);
    const ok = og ? await download(og, file) : existsSync(file);
    const png = resolve(media, `projects/${p.id}.png`);
    if (ok) p.image = `/media/projects/${p.id}.jpg`;
    else if (screenshot(p.url, png)) p.image = `/media/projects/${p.id}.png`;
  }
  for (const p of projects) { const o = orgIn(p.name); if (o?.logo) p.logo = o.logo; }
  write('projects', projects);
}

if (on('profiles')) write('profiles', fromProfiles(read('varo-vita', 'identity/profiles.md')));

// Drafts: agent-drafted moments, written to the git-ignored data/drafts.json for review on
// this machine only. Never committed, never deployed. Run: pnpm gather --drafts
if (process.argv.includes('--drafts')) {
  const drafts = applyOverrides(fromCandidates(read('personal-data', 'life/moments-candidates.md'), 'personal-data/life/moments-candidates.md'), {});
  write('drafts', drafts);
} else if (existsSync(resolve(root, 'data/drafts.json'))) {
  writeFileSync(resolve(root, 'data/drafts.json'), '[]\n');
}
