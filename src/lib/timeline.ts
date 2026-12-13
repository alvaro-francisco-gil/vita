import timeline from '../../data/timeline.json';

const draftFiles = import.meta.glob('../../data/drafts.json', { eager: true, import: 'default' });
// Drafts show only in a review build (VITA_DRAFTS=1 pnpm build), never in a deployable one.
const drafts = (process.env.VITA_DRAFTS === '1' ? Object.values(draftFiles)[0] ?? [] : []) as unknown[];

export type Lang = 'en' | 'es';
export type Entry = {
  id: string; date: string; precision: string; section: string; source: string;
  title: Record<Lang, string>; end?: string; ongoing?: boolean; uncertain?: boolean;
  links?: { kind: string; url: string }[]; youtube?: string; image?: string;
  body?: { en: string; es?: string }; rating?: number; draft?: boolean;
  /** Within art: what the work is (song, book); none for a moment. */
  kind?: string;
  /** Who he made it with. */
  with?: string;
  logo?: string; org?: string; credit?: Record<Lang, string>;
  /** Roles held at one organisation, oldest first. */
  roles?: { title: Record<Lang, string>; date: string; end?: string; ongoing?: boolean; uncertain?: boolean; body?: Record<Lang, string> }[];
};

export const BIRTH_YEAR = 2000;
export const entries = ([...timeline, ...drafts] as unknown as Entry[]).sort((a, b) => a.date.localeCompare(b.date));

export const SECTIONS: Record<string, Record<Lang, string>> = {
  life: { en: 'Life', es: 'Vida' },
  study: { en: 'Study', es: 'Estudios' },
  work: { en: 'Work', es: 'Trabajo' },
  research: { en: 'Research', es: 'Investigación' },
  talks: { en: 'Talks', es: 'Charlas' },
  events: { en: 'Events', es: 'Eventos' },
  posts: { en: 'Posts', es: 'Publicaciones' },
  videos: { en: 'Videos', es: 'Vídeos' },
  art: { en: 'Art', es: 'Arte' },
  reading: { en: 'Reading', es: 'Lecturas' },
};

const MONTHS: Record<Lang, string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
};

export function formatDate(date: string, lang: Lang): string {
  const [y, m, d] = date.split('-');
  if (!m) return y;
  return `${d ? Number(d) + ' ' : ''}${MONTHS[lang][Number(m) - 1]} ${y}`;
}

/** "Jun 2022 – Jun 2023", "Sep 2026 – now", or the one date. */
export function formatSpan(e: { date: string; end?: string; ongoing?: boolean }, lang: Lang): string {
  return formatDate(e.date, lang) + (e.end ? ` – ${formatDate(e.end, lang)}` : e.ongoing ? (lang === 'es' ? ' – hoy' : ' – now') : '');
}

export function byYear(list: Entry[]): [number, Entry[]][] {
  const years = new Map<number, Entry[]>();
  for (const e of list) {
    const y = Number(e.date.slice(0, 4));
    years.set(y, [...(years.get(y) ?? []), e]);
  }
  return [...years.entries()].sort((a, b) => b[0] - a[0]);
}
