// Pure helpers for gather.mjs: read Markdown sources, return timeline entries.
// An entry: { id, date, end?, precision, section, title: {en, es?}, uncertain?, source }

const DATE = /(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?/;

export function parseDate(text) {
  const m = DATE.exec(text ?? '');
  if (!m) return null;
  const [, y, mo, d] = m;
  return { date: [y, mo, d].filter(Boolean).join('-'), precision: d ? 'day' : mo ? 'month' : 'year' };
}

export function clean(text) {
  return (text ?? '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') // links -> their text
    .replace(/`\[[^\]]*\]`/g, '') // `[inferred]`, `[unknown: …]` markers
    .replace(/\*\*|__|\*|`/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function slug(text) {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
}

/** The rows of the first Markdown table under a heading of any level, as objects keyed by header. */
export function table(markdown, heading) {
  const lines = markdown.split('\n');
  const start = lines.findIndex((l) => new RegExp(`^#{1,6} ${heading}$`).test(l.trim()));
  if (start < 0) return [];
  const rows = [];
  let header = null;
  for (const line of lines.slice(start + 1)) {
    if (/^#{1,6}\s/.test(line)) break;
    if (!line.trim().startsWith('|')) {
      if (header) break; // the table ended
      continue;
    }
    const cells = line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
    if (!header) header = cells;
    else if (!cells.every((c) => /^:?-+:?$/.test(c))) {
      rows.push(Object.fromEntries(header.map((h, i) => [h, cells[i] ?? ''])));
    }
  }
  return rows;
}

const LINK_KINDS = [
  ['youtube', /youtube\.com|youtu\.be/],
  ['spotify', /open\.spotify\.com/],
  ['applemusic', /music\.apple\.com/],
  ['doi', /doi\.org/],
  ['arxiv', /arxiv\.org/],
  ['linkedin', /linkedin\.com/],
  ['github', /github\.com/],
  ['appstore', /apps\.apple\.com/],
  ['googleplay', /play\.google\.com/],
  ['goodreads', /goodreads\.com/],
];

/** Every public http(s) URL in a piece of Markdown, classified by where it points. */
export function extractLinks(text) {
  const urls = [...new Set((text ?? '').match(/https?:\/\/[^\s<>()\[\]`"'|]+/g) ?? [])].map((u) => u.replace(/[.,;:]+$/, ''));
  return urls.map((url) => ({ kind: (LINK_KINDS.find(([, re]) => re.test(url)) ?? ['web'])[0], url }));
}

/** The video id of a YouTube URL, or null. */
export function youtubeId(url) {
  const m = /(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/)([A-Za-z0-9_-]{11})/.exec(url ?? '');
  return m ? m[1] : null;
}

export function entry({ section, dateText, endText, title, source, raw }) {
  const start = parseDate(dateText);
  if (!start || !title) return null;
  const e = {
    id: `${section}-${start.date}-${slug(title)}`,
    date: start.date,
    precision: start.precision,
    section,
    title: { en: title },
    source,
  };
  const end = endText && !/present/i.test(endText) ? parseDate(endText) : null;
  if (end) e.end = end.date;
  if (/present/i.test(endText ?? '')) e.ongoing = true;
  if (/inferred/.test(`${dateText} ${endText ?? ''}`)) e.uncertain = true;
  const links = extractLinks(raw).filter((l) => !/linkedin\.com\/in\//.test(l.url));
  if (links.length) e.links = links;
  const yt = links.map((l) => youtubeId(l.url)).find(Boolean);
  if (yt) e.youtube = yt;
  return e;
}

const rowText = (r) => Object.values(r).join(' | ');

/** professional/identity/history.md: roles, education, publications, talks, awards. Never Business. */
export function fromProfessionalHistory(md, source) {
  const out = [];
  for (const r of table(md, 'Roles')) {
    out.push(entry({ section: 'work', dateText: r.From, endText: r.To,
      title: `${clean(r.Role).split(/ — |\(/)[0].trim()}, ${clean(r.Organisation)}`, source }));
  }
  for (const r of table(md, 'Education')) {
    out.push(entry({ section: 'study', dateText: r.From, endText: r.To,
      title: `${clean(r.Qualification)}, ${clean(r.Institution)}`, source }));
  }
  for (const r of table(md, 'Publications')) {
    out.push(entry({ section: 'research', dateText: r.Date,
      title: clean(r.Title).split(' — ')[0], source, raw: r.Link }));
  }
  for (const r of table(md, 'Talks')) {
    out.push(entry({ section: 'talks', dateText: r.Date, title: clean(r.Event).split(' — ')[0], source, raw: rowText(r) }));
  }
  for (const r of table(md, 'Awards')) {
    const [from, to] = clean(r.Year).split('..');
    out.push(entry({ section: 'research', dateText: from, endText: to,
      title: clean(r.Award).split(' — ')[0], source }));
  }
  for (const r of table(md, 'Events attended')) {
    out.push(entry({ section: 'events', dateText: r.Date, title: clean(r.Event).split(/ — |, organised/)[0], source }));
  }
  return out.filter(Boolean);
}

/** varo-vita/identity/history.md: the "- **YYYY-MM-DD: text.**" lines under ## Events. */
export function fromVaroVitaHistory(md, source) {
  const events = md.split(/^## Events$/m)[1] ?? '';
  const out = [];
  for (const m of events.matchAll(/^- \*\*(\d{4}(?:-\d{2}){0,2}): ([^*]+?)\.?\*\*/gm)) {
    out.push(entry({ section: 'art', dateText: m[1], title: clean(m[2]), source }));
  }
  return out.filter(Boolean);
}

/**
 * varo-vita/catalogue/<kind>/<slug>.md: one released work or public book, from its `| Key | Value |`
 * table; only Public = yes and finished (Álvaro, 2026-12-14). `With` names the collaborators.
 */
export function fromWork(md, source) {
  const row = (key) => (new RegExp(`^\\| ${key} \\| (.*) \\|$`, 'm').exec(md) ?? [])[1] ?? '';
  if (!/^yes$/i.test(clean(row('Public'))) || /being written/i.test(row('Status'))) return null;
  const e = entry({ section: 'art', dateText: row('Released'),
    title: clean((/^# (.+)$/m.exec(md) ?? [])[1]), source, raw: row('Links') });
  if (!e) return null;
  e.kind = clean(row('Kind')).toLowerCase();
  const about = clean(row('What') || row('Genre'));
  if (about) e.body = { en: about };
  if (clean(row('With'))) e.with = clean(row('With'));
  const cover = clean(row('Cover'));
  if (/^https:/.test(cover)) e.cover = cover;
  return e;
}

/** personal-data/life/timeline.md: the ## Moments table; only rows with Public = yes. */
export function fromLifeMoments(md, source) {
  return table(md, 'Moments')
    .filter((r) => /^yes$/i.test(clean(r.Public)))
    .map((r) => entry({ section: 'life', dateText: r.Date, endText: r.To, title: clean(r.Moment), source }))
    .filter(Boolean);
}

/** Apply data/overrides.json: { id: { en?, es?, hide? } }. Hidden entries are dropped. */
export function applyOverrides(entries, overrides) {
  return entries
    .filter((e) => !overrides[e.id]?.hide)
    .map((e) => {
      const o = overrides[e.id] ?? {};
      const out = { ...e, title: { en: o.en ?? e.title.en, es: o.es ?? o.en ?? e.title.en } };
      if (o.body) out.body = o.body;
      else if (out.body) out.body = { en: out.body.en, es: out.body.es ?? out.body.en };
      if (o.youtube) out.youtube = o.youtube;
      // Presentation only: an entry shown from another date or under another section. The fact
      // itself is fixed at its source.
      if (o.date) out.date = o.date;
      if (o.section) out.section = o.section;
      if (o.links) out.links = [...(out.links ?? []), ...o.links];
      return out;
    })
    .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
}

/**
 * Roles at one organisation become one entry, named for the organisation, with each role and
 * its dates inside (Álvaro, 2026-12-14). `orgOf(entry)` returns { name, match, logo? } or
 * nothing; entries it returns nothing for stay as they are.
 */
export function foldByOrg(entries, orgOf) {
  const out = [];
  const byOrg = new Map();
  for (const e of entries) {
    const org = e.section === 'work' ? orgOf(e) : null;
    if (!org) { out.push(e); continue; }
    const bare = (t) => t.split(', ').filter((part, i) => i === 0 || !new RegExp(org.match).test(part)).join(', ')
      .replace(new RegExp(` (?:at|en|en el|en la) (?:${org.match})`), '');
    const role = { title: { en: bare(e.title.en), es: bare(e.title.es ?? e.title.en) }, date: e.date };
    for (const k of ['end', 'ongoing', 'uncertain', 'body']) if (e[k]) role[k] = e[k];
    const have = byOrg.get(org.name);
    if (have) { have.roles.push(role); continue; }
    const folded = { id: `work-${slug(org.name)}`, date: e.date, precision: e.precision, section: 'work', title: { en: org.name, es: org.name }, source: e.source, roles: [role] };
    byOrg.set(org.name, folded);
    out.push(folded);
  }
  for (const f of byOrg.values()) {
    f.roles.sort((a, b) => a.date.localeCompare(b.date));
    f.date = f.roles[0].date;
    if (f.roles.some((r) => r.ongoing)) f.ongoing = true;
    else { const ends = f.roles.map((r) => r.end).filter(Boolean).sort(); if (ends.length) f.end = ends.at(-1); }
  }
  return out.sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
}

/** varo-vita/identity/projects.md: one row per project; only Public = yes. Undated is fine. */
export function fromProjects(md, source) {
  return table(md, 'Projects')
    .filter((r) => /^yes$/i.test(clean(r.Public)))
    .map((r) => {
      const name = clean(r.Project);
      const from = parseDate(r.From);
      const p = {
        id: `project-${slug(name)}`,
        name,
        kind: clean(r.Kind),
        what: { en: clean(r.What) },
        doors: clean(r.Doors).split(/,\s*/).filter(Boolean),
        source,
      };
      if (from) p.from = from.date;
      if (/present/i.test(r.To)) p.ongoing = true;
      else if (parseDate(r.To)) p.to = parseDate(r.To).date;
      if (/inferred/.test(r.From)) p.uncertain = true;
      const url = /^https?:\/\//.test(clean(r.URL ?? '')) ? clean(r.URL) : null;
      if (url) p.url = url;
      const links = extractLinks(r.Links ?? '');
      if (links.length) p.links = links;
      return p;
    });
}

/** Overrides for projects: { "project-x": { en?, es?, hide? } } retitle the one-line `what`. */
export function applyProjectOverrides(projects, overrides) {
  return projects
    .filter((p) => !overrides[p.id]?.hide)
    .map((p) => {
      const o = overrides[p.id] ?? {};
      return { ...p, what: { en: o.en ?? p.what.en, es: o.es ?? o.en ?? p.what.en } };
    })
    .sort((a, b) => (b.from ?? '0').localeCompare(a.from ?? '0'));
}

/** varo-vita/identity/profiles.md: public profiles with a real URL. */
export function fromProfiles(md) {
  return table(md, 'Profiles')
    .filter((r) => /^yes$/i.test(clean(r.Public)) && /^https:\/\//.test(clean(r.URL)))
    .map((r) => ({
      network: clean(r.Network),
      name: clean(r.Name),
      url: clean(r.URL),
      doors: clean(r.Doors).split(/,\s*/).filter(Boolean),
    }));
}

/** professional/posts/linkedin/<date>-<slug>.md: his own LinkedIn posts, as dated entries with the link. */
export function fromLinkedInPost(md, source) {
  const title = clean((/^# (.+)$/m.exec(md) ?? [])[1]);
  const published = (/\*\*Published\*\* \| ([^|]+)\|/.exec(md) ?? [])[1];
  const kind = clean((/\*\*Kind\*\* \| ([^|]+)\|/.exec(md) ?? [])[1]);
  const url = (/\*\*URL\*\* \| <?([^|>\s]+)>? ?\|/.exec(md) ?? [])[1];
  const about = clean((/\*\*About\*\* \| ([^|]+)\|/.exec(md) ?? [])[1]);
  if (!/own post/i.test(kind)) return null;
  const e = entry({ section: 'posts', dateText: published, title, source, raw: url });
  if (e && about) e.body = { en: about };
  return e;
}

/** Goodreads rows from personal-data's store: the books he finished, with rating and review. */
export function fromBooks(rows, source) {
  return rows
    .filter((b) => b.read_day)
    .map((b) => {
      const e = entry({ section: 'reading', dateText: b.read_day, title: `${clean(b.title)} — ${clean(b.author)}`, source });
      if (!e) return null;
      e.id = `reading-${b.read_day}-${slug(b.title)}`;
      if (b.rating) e.rating = b.rating;
      if (b.review) e.body = { en: clean(b.review.replace(/<br\s*\/?>/gi, ' ')) };
      if (b.isbn) e.isbn = b.isbn;
      return e;
    })
    .filter(Boolean);
}

/** personal-data/life/moments-candidates.md: agent-drafted moments, one table per year, for local review only. */
export function fromCandidates(md, source) {
  const out = [];
  for (const [, year] of md.matchAll(/^## (.+)$/gm)) {
    for (const r of table(md, year.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))) {
      const e = entry({ section: clean(r.Section) || 'life', dateText: r.Date, title: clean(r.Moment), source });
      if (!e) continue;
      e.id = `draft-${e.id}`;
      e.draft = true;
      e.body = { en: `${clean(r.Evidence)} · ${clean(r.Confidence)}` };
      out.push(e);
    }
  }
  return out;
}
