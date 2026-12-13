import * as si from 'simple-icons';

// LinkedIn left Simple Icons at the brand's request; this is a plain "in" mark in its colour.
const linkedin = {
  path: 'M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z',
  hex: '0A66C2',
};
const web = {
  path: 'M12 0a12 12 0 1 0 0 24 12 12 0 0 0 0-24zm7.93 7h-3.2a18 18 0 0 0-1.4-4.6A10 10 0 0 1 19.93 7zM12 2.04c.9 1.3 1.6 2.97 2.03 4.96H9.97C10.4 5 11.1 3.34 12 2.04zM2.26 14a10 10 0 0 1 0-4h3.4a20 20 0 0 0 0 4h-3.4zm.81 3h3.2c.33 1.65.8 3.2 1.4 4.6A10 10 0 0 1 3.07 17zm3.2-10h-3.2a10 10 0 0 1 4.6-4.6C6.98 3.8 6.6 5.35 6.27 7zM12 21.96c-.9-1.3-1.6-2.97-2.03-4.96h4.06c-.43 2-1.13 3.66-2.03 4.96zM14.34 15H9.66a18 18 0 0 1 0-6h4.68a18 18 0 0 1 0 6zm.99 6.6c.6-1.4 1.07-2.95 1.4-4.6h3.2a10 10 0 0 1-4.6 4.6zM18.34 14a20 20 0 0 0 0-4h3.4a10 10 0 0 1 0 4h-3.4z',
  hex: '8A847B',
};

const BY_KIND: Record<string, { path: string; hex: string }> = {
  youtube: si.siYoutube,
  spotify: si.siSpotify,
  applemusic: si.siApplemusic,
  github: si.siGithub,
  goodreads: si.siGoodreads,
  strava: si.siStrava,
  instagram: si.siInstagram,
  tiktok: si.siTiktok,
  orcid: si.siOrcid,
  scholar: si.siGooglescholar,
  threads: si.siThreads,
  doi: si.siDoi,
  arxiv: si.siArxiv,
  appstore: si.siAppstore,
  googleplay: si.siGoogleplay,
  linkedin,
  web,
};

/** The icon for a link kind or a network name ("YouTube (PowerVaro)" → youtube). */
export function icon(kindOrNetwork: string) {
  const k = kindOrNetwork.toLowerCase();
  const key = Object.keys(BY_KIND).find((name) => k === name || k.startsWith(name))
    ?? (k.includes('scholar') ? 'scholar' : k.includes('app store') ? 'appstore' : k.includes('google play') ? 'googleplay' : 'web');
  return BY_KIND[key];
}

export const LINK_LABEL: Record<string, string> = {
  youtube: 'YouTube', spotify: 'Spotify', applemusic: 'Apple Music', doi: 'DOI', arxiv: 'arXiv', linkedin: 'LinkedIn', github: 'GitHub',
  appstore: 'App Store', googleplay: 'Google Play', goodreads: 'Goodreads', web: 'Web',
};
