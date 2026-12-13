// Data for the timeline design prototypes in src/pages/lab/: the Work & research door as
// one flat list of spans (a role, a degree, a project) and points (a paper, a talk, a post).
import { entries, formatDate } from './timeline';
import { projects, DOORS } from './site';

export const LANES = [
  { key: 'study', en: 'Study', es: 'Estudios', color: '#3b6fb5' },
  { key: 'work', en: 'Roles', es: 'Puestos', color: '#4a7d55' },
  { key: 'projects', en: 'Projects', es: 'Proyectos', color: '#2a8c86' },
  { key: 'research', en: 'Research', es: 'Investigación', color: '#7a4fa3' },
  { key: 'talks', en: 'Talks', es: 'Charlas', color: '#b08a2e' },
  { key: 'videos', en: 'Videos', es: 'Vídeos', color: '#c0392b' },
  { key: 'events', en: 'Events', es: 'Eventos', color: '#d07a3a' },
];

export type Item = {
  id: string; lane: string; title: string; date: string; start: number; end?: number;
  ongoing?: boolean; body?: string; image?: string; youtube?: string; url?: string; logo?: string; org?: string;
  links: { kind: string; url: string }[];
  /** Several videos published within days of each other, shown as one series. */
  group?: { title: string; youtube: string; image?: string }[];
};

const NOW = 2026 + 11.4 / 12;

/** Decimal year of a date; `atEnd` puts a month or year at its last day. */
export function year(d: string, atEnd = false): number {
  const [y, m, day] = d.split('-').map(Number);
  if (!m) return y + (atEnd ? 1 : 0.5);
  if (!day) return y + (m - 1 + (atEnd ? 1 : 0.5)) / 12;
  return y + (m - 1 + day / 31) / 12;
}

export function labItems(): Item[] {
  const sections = DOORS.work.sections;
  const out: Item[] = entries
    .filter((e) => sections.includes(e.section) && !e.draft)
    .map((e) => ({
      id: e.id, lane: e.section, title: e.title.en, date: formatDate(e.date, 'en') + (e.end ? ' – ' + formatDate(e.end, 'en') : e.ongoing ? ' – now' : ''),
      start: e.end || e.ongoing ? year(e.date) - (e.date.length === 7 ? 0.5 / 12 : 0) : year(e.date),
      end: e.end ? year(e.end, true) : e.ongoing ? NOW : undefined,
      ongoing: e.ongoing, body: e.body?.en, image: e.image, youtube: e.youtube,
      url: e.links?.[0]?.url, links: e.links ?? [], logo: (e as any).logo, org: (e as any).org,
    }));
  // A venture listed as a role (Co-founds Órdago) moves to the projects lane.
  for (const i of out) if (i.lane === 'work' && projects.some((p) => i.title.includes(p.name))) i.lane = 'projects';
  for (const p of projects.filter((p) => p.doors.some((d) => DOORS.work.projectDoors.includes(d)))) {
    if (!p.from || out.some((i) => i.lane === 'projects' && i.title.includes(p.name))) continue;
    out.push({
      id: p.id, lane: 'projects', title: p.name, body: p.what.en, image: p.image, url: p.url, links: p.links ?? [], logo: (p as any).logo,
      date: formatDate(p.from, 'en') + (p.to ? ' – ' + formatDate(p.to, 'en') : ' – now'),
      start: year(p.from) - 0.5 / 12, end: p.to ? year(p.to, true) : NOW, ongoing: !p.to,
    });
  }
  // Attach the project's picture to the role that stands for it.
  for (const p of projects) {
    const role = out.find((i) => i.lane === 'projects' && i.id !== p.id && i.title.includes(p.name));
    if (role && !role.image) { role.image = p.image; role.url ??= p.url; role.body ??= p.what.en; role.links = [...role.links, ...(p.links ?? [])]; }
  }
  out.sort((a, b) => a.start - b.start);
  // Videos out within ten days of each other become one series.
  const merged: Item[] = [];
  for (const i of out) {
    const last = merged.findLast((m) => m.lane === 'videos');
    if (i.lane === 'videos' && i.youtube && last && i.start - ((last as any).last ?? last.start) < 10 / 365) {
      last.group ??= [{ title: last.title, youtube: last.youtube!, image: last.image }];
      last.group.push({ title: i.title, youtube: i.youtube, image: i.image });
      (last as any).last = i.start;
      last.title = `${last.group.length} short videos`; last.date = last.date.split(' – ')[0] + ' – ' + i.date;
      last.body = last.group.map((g) => g.title).join(' · ');
      continue;
    }
    merged.push(i);
  }
  return merged;
}

export const NOW_YEAR = NOW;

/** The lanes that have something in them. */
export const lanesIn = (items: Item[]) => LANES.filter((l) => items.some((i) => i.lane === l.key));
