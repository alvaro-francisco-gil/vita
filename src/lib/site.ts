import projectsData from '../../data/projects.json';
import profilesData from '../../data/profiles.json';
import { entries, type Entry, type Lang } from './timeline';

export type Project = { id: string; name: string; kind: string; what: Record<Lang, string>; doors: string[]; from?: string; to?: string; ongoing?: boolean; uncertain?: boolean; url?: string; image?: string; logo?: string; links?: { kind: string; url: string }[]; videos?: { title: string; youtube: string; date: string; image: string }[] };
export const projects = projectsData as unknown as Project[];

export const profiles = profilesData as { network: string; name: string; url: string; doors: string[] }[];

/** Each door is a room of the same house: its own colours (Layout.astro), one structure. */
export const ROOM: Partial<Record<DoorKey, string>> = { work: 'night', art: 'wine' };

export type DoorKey = 'work' | 'art' | 'life' | 'projects' | 'timeline';

/** The doors of the site. A door shows the projects tagged with any of `projectDoors`, then its sections. */
export const DOORS: Record<DoorKey, { title: Record<Lang, string>; blurb: Record<Lang, string>; sections: string[]; projectDoors: string[] }> = {
  work: {
    title: { en: 'Work & research', es: 'Trabajo e investigación' },
    blurb: { en: 'Research, talks, ventures and studies, signed Álvaro Francisco Gil.', es: 'Investigación, charlas, proyectos y estudios, firmados Álvaro Francisco Gil.' },
    sections: ['research', 'talks', 'videos', 'work', 'study', 'events'],
    projectDoors: ['work', 'research'],
  },
  art: {
    title: { en: 'Art', es: 'Arte' },
    blurb: { en: 'Songs, podcasts and channels, signed Varo Vita.', es: 'Canciones, pódcasts y canales, firmados Varo Vita.' },
    sections: ['art'],
    projectDoors: ['art'],
  },
  life: {
    title: { en: 'Life', es: 'Vida' },
    blurb: { en: 'The moments of a life, and every book read. Later: tattoos, and the days themselves.', es: 'Los momentos de una vida, y cada libro leído. Más adelante: los tatuajes, y los días mismos.' },
    sections: ['life', 'reading'],
    projectDoors: ['life'],
  },
  projects: {
    title: { en: 'Projects', es: 'Proyectos' },
    blurb: { en: 'Everything started, big or small, wherever it sits between art, work and research.', es: 'Todo lo empezado, grande o pequeño, esté donde esté entre el arte, el trabajo y la investigación.' },
    sections: [],
    projectDoors: ['work', 'research', 'art', 'life'],
  },
  timeline: {
    title: { en: 'Timeline', es: 'Línea de tiempo' },
    blurb: { en: 'Everything, mixed, on one line.', es: 'Todo, mezclado, en una sola línea.' },
    sections: [],
    projectDoors: [],
  },
};

export const SECTION_TITLES: Record<string, Record<Lang, string>> = {
  research: { en: 'Research', es: 'Investigación' },
  talks: { en: 'Talks', es: 'Charlas' },
  work: { en: 'Roles', es: 'Puestos' },
  study: { en: 'Studies', es: 'Estudios' },
  videos: { en: 'Videos', es: 'Vídeos' },
  events: { en: 'Events attended', es: 'Eventos' },
  posts: { en: 'Posts', es: 'Publicaciones' },
  art: { en: 'Moments', es: 'Momentos' },
  life: { en: 'Moments', es: 'Momentos' },
  reading: { en: 'Books read', es: 'Libros leídos' },
};

export const UI: Record<string, Record<Lang, string>> = {
  projects: { en: 'Projects', es: 'Proyectos' },
  now: { en: 'now', es: 'hoy' },
  with: { en: 'with', es: 'con' },
  approx: { en: 'approx.', es: 'aprox.' },
  upcoming: { en: 'upcoming', es: 'próximo' },
  undated: { en: 'date to come', es: 'fecha por llegar' },
  agents: { en: 'For agents', es: 'Para agentes' },
  elsewhere: { en: 'Elsewhere', es: 'En otros sitios' },
  intro: {
    en: 'Álvaro Francisco Gil, who makes art as Varo Vita. A life, dated, open to anyone who wants to walk through it, people and agents alike.',
    es: 'Álvaro Francisco Gil, que firma su arte como Varo Vita. Una vida, fechada, abierta a quien quiera recorrerla, personas y agentes.',
  },
};

export function href(lang: Lang, door?: DoorKey | ''): string {
  const base = lang === 'es' ? '/es' : '';
  return door ? `${base}/${door}/` : `${base}/`;
}

export function entriesFor(section: string): Entry[] {
  return entries.filter((e) => e.section === section).slice().reverse();
}

export function projectsFor(door: DoorKey): Project[] {
  const wanted = DOORS[door].projectDoors;
  return projects.filter((p) => p.doors.some((d) => wanted.includes(d)));
}

/** A project's own address as a link, with the icon of where it lives. */
export const homeLink = (url: string) => ({ kind: url.includes('open.spotify.com') ? 'spotify' : url.includes('youtube.com') ? 'youtube' : 'web', url });
