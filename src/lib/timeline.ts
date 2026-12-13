import timeline from '../../data/timeline.json';

export type Lang = 'en' | 'es';
export type Entry = (typeof timeline)[number] & { end?: string; ongoing?: boolean; uncertain?: boolean };

export const BIRTH_YEAR = 2000;
export const entries = timeline as Entry[];

export const SECTIONS: Record<string, Record<Lang, string>> = {
  life: { en: 'Life', es: 'Vida' },
  study: { en: 'Study', es: 'Estudios' },
  work: { en: 'Work', es: 'Trabajo' },
  research: { en: 'Research', es: 'Investigación' },
  talks: { en: 'Talks', es: 'Charlas' },
  art: { en: 'Art', es: 'Arte' },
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

export function byYear(list: Entry[]): [number, Entry[]][] {
  const years = new Map<number, Entry[]>();
  for (const e of list) {
    const y = Number(e.date.slice(0, 4));
    years.set(y, [...(years.get(y) ?? []), e]);
  }
  return [...years.entries()].sort((a, b) => b[0] - a[0]);
}
