# varovita.art: a vita you can walk through, with a body that ages

**Priority:** medium
**Gate:** none
**Next:** Álvaro: review everything on the local site (`pnpm review`), trim and confirm drafts, send the missing profile URLs

## What he wants (Álvaro, 2026-12-13)

The home decided in varo-vita's `docs/decisions/one-person-two-names.md`, thought
through further. A long-term project, designed with care rather than built fast; he will use
proper tools and is willing to pay a designer.

- **All his data there, consumable** by agents, by people, by anyone who wants to explore his
  life, his vita.
- **The timeline is the main thread.** Everything that happened and everything he made has a
  date, so anything can be compared to its date.
- **Sections:** writing, books, music he made, projects, research, work, and personal data
  (the story of each day, the music he listened to, his habits).
- **A 3D model of himself that grows old with him**, at the centre of the page.
- **Tattoos:** he has many. A section for them, and on the model each tattoo appears from the
  date he got it.

**One site, two doors** (Álvaro, 2026-12-13): the Álvaro Francisco Gil side (research, work,
the professional record) is a set of sections inside varovita.art, not a second site.
`alvaro.md` opens those sections inside Varo Vita. The professional side was first planned in
`professional` (`docs/plans/ideas/personal-website.md`), which now keeps only where that
section's sources are.

## Decided (Álvaro, 2026-12-13)

- **As public as possible about himself, never about others**: that openness is the value of
  the project. What goes public is still decided source by source, leaning open
  ([public-vita](../../decisions/public-vita.md)).
- **Tattoo records live in `personal-data/life/tattoos.md`**; the site reads them like any
  other source.
- **The timeline site comes first**, without the 3D figure; the figure follows when the
  designer and the first scan are ready.
- **This repo, `vita`, is the site** (named `vita`, not `varovita`, beside the existing
  `varo-vita`; Álvaro, 2026-12-13). It is public because every source repo (`varo-vita`,
  `professional`, `personal-data`) is private. It holds only the site and the public data
  generated for it; sources stay where they are, and the site is a rendering of them. The
  plan moved here from `varo-vita` the same day.
- **English and Spanish, both, from the start.** Works stay in their original language.
- **Family moments are public, without details about them** (Álvaro, 2026-12-13, about his
  parents' separation): the moment that it happened, nothing about the people.
- **Static now, a server when the product asks for one** (Álvaro: "we should adapt to the
  product"). Astro builds static pages today and can add server routes later (live data,
  search, an MCP endpoint) without a rewrite.
- **Commits go straight to `main`** until the site is live; the pull-request routine starts
  at launch.
- **The publish gate:** [publish-gate](../../decisions/publish-gate.md).
- **The figure's look is open.** A sculptural body (plaster or marble, tattoos as ink) is a
  starting point to explore with the designer, not a choice.

- **Photos with other people only with their consent**; otherwise photos of him alone or
  crops that leave them out. Links and images live with the sources; images in this repo,
  resized, until size calls for object storage; video stays on YouTube.
- **Sections first, the full timeline as one view** (Álvaro, 2026-12-13): the mixed
  timeline is good for checking everything and stays as a view, but people won't want
  everything, and the personal side should not share a page with work. Each category gets
  its own emphasis, with images, and links out to everywhere the work lives: YouTube,
  LinkedIn, Spotify, papers, "connect everything possible".

## Approach (proposed 2026-12-13; the parts under Decided are his)

- **One dated record behind everything.** Every item, from a song or a paper to a tattoo or a
  day, is `{date, kind, title, source}`, generated from the repos that own it (`catalogue/`,
  `professional` evidence, `writing`, `personal-data`). The site is a rendering of it, and the
  same record is served to agents (`llms.txt`, a JSON feed, later perhaps a read-only MCP).
- **Record ageing, don't simulate it.** A full-body 3D scan once a year, near his birthday
  (13 July), each one fitted to one shared base mesh so the site can morph between years.
  The years before the first scan are reconstructed from the photo library's `era/` tags and
  marked as reconstructions.
- **A tattoo is a dated texture layer.** The scan's skin is cleaned of tattoos once; each
  tattoo becomes its own layer with a date, and the page shows the layers dated on or before
  the moment the timeline is at. The tattoo section and the model read from the same records.
- **Keep a faithful master, render a style.** The archive keeps the full-detail scans; what
  the site shows is an art-directed look chosen with the designer, which can change over the
  decades without re-scanning.
- **Web:** Astro; three.js for the figure, glTF with compressed meshes and textures.
- **Phases:** the timeline site without 3D first (agents can build it); art direction with a
  designer; a tattoo inventory; the first scan and figure; then a scan every year.
- **Filling the past:** agents mine To Do (12.6k tasks since 2018), Notion, Goodreads, the
  photo library's eras and the history files, and draft candidate moments year by year with
  their sources; Álvaro confirms or corrects them in batches, and confirmed ones go into
  `personal-data/life/timeline.md`'s Moments table.

## Progress

- 2026-12-13: repo created; first timeline page in English and Spanish, built from
  `professional`'s roles, education, publications, talks and awards, `varo-vita`'s dated
  events and the life Moments table; `/timeline.json` and `/llms.txt` for agents. Not
  deployed yet: waits on the domain.
- 2026-12-13: the site split into doors (Álvaro's go): home, Work & research (alvaro.md's
  landing), Art, Life, Projects, Timeline. **Projects are their own thing**, recorded in
  `varo-vita/identity/projects.md` with the doors each belongs to, because a project often
  sits between art, work and research (Álvaro): it shows in every door it touches and in
  Projects. Next, in order: links (YouTube, Spotify, DOIs, LinkedIn), images, then candidate
  moments from To Do.
- 2026-12-13: **every profile linked** (Álvaro: "from YouTube to Goodreads to Strava to
  everything"): `varo-vita/identity/profiles.md` is the registry; the site links each
  public profile in the footer and on its door, and lists them for agents. Linking is the
  first step; a network whose activity should show on the site (Goodreads books, Strava
  runs) becomes a `personal-data` source and then a gathered section.
- 2026-12-13, "add everything, then I trim": DOI links for four papers (Crossref), talk
  recordings embedded (YouTube on click, Spotify links), the six "From Prompt to Product"
  clips, 20 LinkedIn posts with summaries, events attended, 151 books with covers, ratings
  and reviews, project preview images and store links, profile icons. The timeline became a
  scrolling spine, newest first, with a sticky year and age panel where the 3D figure will
  go, and each year's books on one shelf. 145 agent-drafted moments from his journal and
  lists wait in `personal-data/life/moments-candidates.md`, shown locally as drafts.

- 2026-12-13/14: **Work & research is a line down the middle** (Álvaro's go, 2026-12-14), chosen
  after nine prototypes (lanes, metro, spine, changelog and others, in git history up to
  `7d0617b`). Left, chapters: studies, organisations, projects. Right, moments: papers, talks,
  events. Each year opens with what was still running and until when. What he decided:
  - filters show one kind at a time, and only All shows everything;
  - YouTube Shorts and LinkedIn posts stay off;
  - one entry per organisation, its roles and their dates inside (`foldByOrg`);
  - a logo for every organisation (`data/orgs.json`); large pictures only when the picture is
    the work: talk videos, project sites, a figure from each open paper (`data/figures.json`);
  - projects with a public address get a full card, smaller ones one line;
  - La Anduela belongs to Life.
- 2026-12-14: **one house, different rooms** (Álvaro's go): every door gets the same centre line
  in its own colours. Work is night, **Art is wine** and built: the three released songs with
  covers, players and who he made them with, podcasts, PowerVaro with its videos, Sobremesa,
  Mártir, gathered from `varo-vita`. Books appear only when finished (Álvaro). Life is next,
  once he has reviewed the draft moments.

## Where to pick up (2026-12-15)

Waiting on Álvaro:
- which of the 145 draft moments (`personal-data/life/moments-candidates.md`) go public; offered
  as cards with `/decide`. The Life door is built after that (agent's idea: light and warm, like
  paper, beside the two dark rooms);
- profile URLs: Varo Vita on Spotify, Instagram, Goodreads, Strava, Google Scholar, ORCID; and
  whether TikTok and Threads go on;
- whether the Goodreads review of *The Cold Start Problem*, which names a start-up partner, stays:
  the consent he gave covers artistic collaborators only;
- whether to name the friends behind Ópalo and Podcar, and who they are;
- the tattoo inventory (`personal-data/life/tattoos.md`).

For an agent:
- deploy with `pnpm build`, never the `pnpm review` build, which holds the drafts;
- better NorthStar logo, a Zeitgeist Labs logo; the two YouTube icons in the footer look alike;
- the look of the Projects and Timeline doors;
- give entries an id that does not depend on the date, so correcting a date keeps its overrides;
- before any of his daily journal goes public, agree with him how: it names many people and
  holds intimate details.

## Open questions

- `[unknown: which aesthetic for the figure: photoreal, sculptural, line, something else]`
- `[unknown: which personal-data sources go public first (books read, habits, music), and whether any needs a delay]`
- `[unknown: hosting; Cloudflare Pages is the pick, since alvaro.md's DNS moves there anyway]`
- `[unknown: which designer or studio, and which scanning studio]`
- The address is varovita.art, registered at Netim on 2026-12-14, with Netim's default nameservers (it replaced varovita.md, never bought).
