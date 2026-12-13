// A door as a path: chapters (what lasts: studies, organisations, projects, books being
// written) and moments (what has one date: papers, talks, songs), year by year, newest first.
import { entries, type Entry, type Lang } from './timeline';
import { DOORS, homeLink, projects, type DoorKey, type Project } from './site';

type Text = Record<Lang, string>;
type Span = { date: string; end?: string; ongoing?: boolean };

export const KINDS: Record<string, Text> = {
  study: { en: 'Study', es: 'Estudios' },
  work: { en: 'Work', es: 'Trabajo' },
  projects: { en: 'Projects', es: 'Proyectos' },
  research: { en: 'Research', es: 'Investigación' },
  talks: { en: 'Talks', es: 'Charlas' },
  videos: { en: 'Videos', es: 'Vídeos' },
  events: { en: 'Events', es: 'Eventos' },
  songs: { en: 'Songs', es: 'Canciones' },
  books: { en: 'Books', es: 'Libros' },
  podcasts: { en: 'Podcasts', es: 'Pódcasts' },
  channels: { en: 'Channels', es: 'Canales' },
  magazines: { en: 'Magazines', es: 'Revistas' },
  music: { en: 'Alter ego', es: 'Álter ego' },
  art: { en: 'Moments', es: 'Momentos' },
};
/** Work files every project under Projects; Art files each by what it is. */
const projectKind = (p: Project, door: DoorKey) => (door === 'art' && p.kind !== 'music' ? `${p.kind}s` : door === 'art' ? p.kind : 'projects');
const entryKind = (e: Entry) => (e.kind ? `${e.kind}s` : e.section);

export type Chapter = Span & {
  id: string; kind: string; title: Text; body?: Text; logo?: string; image?: string;
  links: { kind: string; url: string }[]; uncertain?: boolean;
  /** The stretches actually spent there: one per role, or the whole span. */
  stints: (Span & { title?: Text; body?: Text })[];
  cofounder?: boolean;
  videos?: Project['videos'];
  /** A project with no public address: an idea or a small one, shown in one line. */
  small?: boolean;
};

const today = new Date();
export const thisYear = today.getFullYear();
/** Months since year 0, counting the month itself when it ends a span. */
const month = (d: string, atEnd = false) => {
  const [y, m] = d.split('-').map(Number);
  return y * 12 + (m ? m - 1 : atEnd ? 11 : 0) + (atEnd ? 1 : 0);
};
const nowMonth = thisYear * 12 + today.getMonth() + 1;
const startOf = (s: Span) => month(s.date);
const endOf = (s: Span) => (s.end ? month(s.end, true) : s.ongoing ? nowMonth : month(s.date, true));
export const yearOf = (d: string) => Number(d.slice(0, 4));

const newest = <T extends { date: string }>(a: T, b: T) => b.date.localeCompare(a.date);

/** How long he was there, and where each stint falls within the whole, in percent. */
export function length(c: Chapter) {
  const from = startOf(c), whole = endOf(c) - from;
  return {
    months: c.stints.reduce((sum, s) => sum + endOf(s) - startOf(s), 0),
    share: Math.min(100, (whole / 72) * 100),
    parts: c.stints.map((s) => ({ left: ((startOf(s) - from) / whole) * 100, width: ((endOf(s) - startOf(s)) / whole) * 100 })),
  };
}

/** A door's years, each with the chapters that began, the stints still running from before, and the moments. */
export function pathFor(door: DoorKey) {
  const inDoor = entries.filter((e) => DOORS[door].sections.includes(e.section) && !e.draft);
  const ventureRole = (name: string) => inDoor.find((e) => e.section === 'work' && !e.roles && e.title.en.includes(name));
  const all = projects.filter((p) => p.doors.some((d) => DOORS[door].projectDoors.includes(d)));
  const mine = all.filter((p) => p.from);
  const isVenture = (e: Entry) => e.section === 'work' && mine.some((p) => ventureRole(p.name) === e);

  const chapters: Chapter[] = [
    ...inDoor.filter((e) => (e.end || e.ongoing) && !isVenture(e)).map((e) => ({
      id: e.id, kind: entryKind(e), title: e.title, body: e.body as Text | undefined, logo: e.logo, image: e.image, links: e.links ?? [],
      date: e.date, end: e.end, ongoing: e.ongoing, uncertain: e.uncertain, stints: e.roles ?? [{ date: e.date, end: e.end, ongoing: e.ongoing }],
    })),
    ...mine.map((p) => {
      const span = { date: p.from!, end: p.to, ongoing: p.ongoing };
      return {
        id: p.id, kind: projectKind(p, door), title: { en: p.name, es: p.name }, body: p.what, logo: p.logo, image: p.image,
        links: [...(p.url ? [homeLink(p.url)] : []), ...(p.links ?? [])],
        ...span, uncertain: p.uncertain, stints: [span], cofounder: !!ventureRole(p.name), small: !p.url, videos: p.videos,
      };
    }),
  ];
  const moments = inDoor.filter((e) => !e.end && !e.ongoing).map((e) => ({ ...e, kind: entryKind(e) }));
  const starts = [...chapters, ...moments].map((x) => yearOf(x.date));
  const last = Math.max(...starts);
  const years = Array.from({ length: last - Math.min(...starts) + 1 }, (_, i) => last - i).map((year) => ({
    year,
    // Full chapters first, the one-line ones after them.
    chapters: chapters.filter((c) => yearOf(c.date) === year).sort((a, b) => Number(!!a.small) - Number(!!b.small) || newest(a, b)),
    running: chapters.filter((c) => yearOf(c.date) < year).sort(newest).flatMap((c) => c.stints
      .filter((s) => (s.end || s.ongoing) && startOf(s) < (year + 1) * 12 && endOf(s) > year * 12)
      .map((s) => ({ ...s, chapter: c }))),
    moments: moments.filter((m) => yearOf(m.date) === year).sort(newest),
  })).filter((y) => y.chapters.length || y.running.length || y.moments.length);
  /** Projects whose dates he has not given yet. */
  const undated = all.filter((p) => !p.from).map((p) => ({ ...p, kind: projectKind(p, door) }));
  const kinds = Object.keys(KINDS).filter((k) => chapters.some((c) => c.kind === k) || moments.some((m) => m.kind === k) || undated.some((p) => p.kind === k));
  return { years, undated, kinds };
}
