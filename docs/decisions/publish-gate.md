# The publish gate: a gather script, a reviewed diff, approval once per kind of data

**Summary:** data reaches the site only through scripts/gather.mjs into the committed data/timeline.json; a source or section goes public the first time Álvaro approves it, and after that flows
**Binds:** scripts/gather.mjs, scripts/lib.mjs, data/publish.json, data/overrides.json, data/timeline.json
**Recheck:** 2027-06-13

Date: 2026-12-13

## Context

This repo is public; the facts it shows live in private repos (`professional`, `varo-vita`,
`personal-data`). Álvaro wants to be as public as possible about himself
([public-vita](public-vita.md)), but the private repos also hold money, contracts and
candid notes that must never come out.

## Decision

1. **One way in.** `pnpm gather` reads named sections of the sibling repos and writes
   `data/timeline.json`. Nothing else in the site reads a private repo. Each reader in
   `scripts/lib.mjs` takes only what it names: from `professional/identity/history.md`,
   Roles, Education, Publications, Talks and Awards, never Business or the prose around them.
2. **Committing is publishing.** `data/timeline.json` is committed, so every new public fact
   shows as a diff before it goes live. Read the diff before committing it.
3. **Approval once per kind.** `data/publish.json` lists the sources and sections that may
   go public. Adding one needs Álvaro's word, recorded in the commit; after that, updates to
   it flow without asking. Approved 2026-12-13: work, study, research, talks, art (all
   already public on his CV, LinkedIn and Spotify) and the life Moments he marks
   `Public: yes`. The same day he asked to add as much as possible first and trim after
   ("when everything has been added, then I look into it and decide what to trim"), which
   approved his projects and profiles, events attended, his own LinkedIn posts (title, a
   curated summary and the link; never the full text), his YouTube videos and the books he
   finished on Goodreads with rating and review. 2026-12-14: the Varo Vita catalogue, only
   finished works marked `Public: yes`, with who he made them with.
4. **Titles are curated in `data/overrides.json`**, by entry id: an English and a Spanish
   title, or `hide`. A source's raw wording is the fallback.
6. **Agent-drafted moments never reach git here.** `pnpm review` shows them locally,
   marked draft, from `personal-data/life/moments-candidates.md`; one goes public only when
   Álvaro moves it into the Moments table with `Public: yes`.
5. **Private life moments are drafted privately** in `personal-data/life/timeline.md`, and
   only rows marked `Public: yes` are gathered.

## Rejected alternatives

- **Writing life moments straight into this repo.** Public at once, with no room to draft or
  fix a date first.
- **Reading the private repos at build time in CI.** It would need a token with access to
  every private repo in a public repo's CI, and hide what is published behind a build step.
