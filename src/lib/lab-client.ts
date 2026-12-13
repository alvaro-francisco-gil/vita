// Browser helpers shared by the timeline prototypes in src/pages/lab/.

/** Filter chips: one kind at a time, or All (Álvaro, 2026-12-13). Returns whether a lane shows. */
export function chips(box: HTMLElement, lanes: { key: string; en: string; color: string }[], change: () => void) {
  let picked: string | null = null;
  const sync = () => box.querySelectorAll<HTMLElement>('.chip').forEach((c) => c.classList.toggle('on', (c.dataset.k ?? null) === picked));
  const make = (k: string | null, label: string, color?: string) => {
    const b = document.createElement('button'); b.className = 'chip' + (k ? '' : ' all'); if (k) b.dataset.k = k;
    if (color) b.style.setProperty('--c', color);
    b.innerHTML = (color ? '<i></i>' : '') + label;
    b.onclick = () => { if (picked === k) return; picked = k; sync(); (document as any).startViewTransition ? (document as any).startViewTransition(change) : change(); };
    box.appendChild(b);
  };
  make(null, 'All'); lanes.forEach((l) => make(l.key, l.en, l.color)); sync();
  return (lane: string) => picked === null || picked === lane;
}

/** A picture, or a YouTube thumbnail that becomes the player on click. */
export function media(i: any): string {
  if (i.youtube) return `<button class="yt" data-yt="${i.youtube}" aria-label="Play"><img src="${i.image}" loading="lazy" alt=""><span></span></button>`;
  return i.image ? `<img class="pic" src="${i.image}" loading="lazy" alt="">` : '';
}

export function playOnClick() {
  document.addEventListener('click', (ev) => {
    const b = (ev.target as HTMLElement).closest<HTMLButtonElement>('button.yt');
    if (b && !b.querySelector('iframe')) b.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="YouTube"></iframe>`;
  });
}

export const vtName = (id: string) => 'v' + id.replace(/[^a-z0-9]/gi, '');
export const link = (i: any): string | undefined => i.links?.[0]?.url ?? i.url;

/** The logo of the organisation or project an entry names, on a light tile. */
export const logo = (i: any, cls = ''): string => i.logo ? `<img class="logo ${cls}" src="${i.logo}" alt="${i.org ?? ''}" title="${i.org ?? ''}" loading="lazy">` : '';
