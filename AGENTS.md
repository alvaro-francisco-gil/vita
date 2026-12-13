# AGENTS.md

## What this repo is

The website at **varovita.art** (`alvaro.md` opens its Álvaro Francisco Gil sections): the
life of Álvaro Francisco Gil, Varo Vita, as one dated timeline, in English and Spanish,
for people and for agents. **This repo is public.** It holds the site and the public data
gathered for it, nothing else. The plan, with the 3D figure that ages and the tattoos still
ahead: `docs/plans/ongoing/varovita-site.md`.

## Commands

- `pnpm gather`: rebuild `data/*.json` and `public/media/` from the sibling repos (needs
  `professional`, `varo-vita` and `personal-data` cloned beside this one under `~/githubs`,
  and the personal-data store at `PERSONAL_DATA_DIR`, default `~/data/personal-data`) and
  from public feeds (YouTube, Open Library covers, project sites' preview images)
- `pnpm review`: gather plus the agent-drafted moments, and a local build that shows them
  marked "draft". Never deploy that build; `pnpm build` leaves drafts out
- `pnpm dev`, `pnpm build`, `pnpm preview`: the Astro site
- `pnpm test`: the gather parsers, on synthetic fixtures

## Setup

    mise install
    pnpm install --frozen-lockfile
    pnpm test
    pnpm build

## Layout

- `scripts/gather.mjs`, `scripts/lib.mjs`: the only code that reads the private repos.
- `data/publish.json`: which sources and sections may go public.
- `data/overrides.json`: curated English and Spanish titles per entry id, or `hide`.
- `data/orgs.json`: organisations, how a title names them, and where their logo comes from; roles
  at one organisation fold into one entry. `data/figures.json`: the figure shown for each open
  paper, with its licence credit; never one reproduced by permission, nor one showing a person.
- `data/timeline.json`, `data/projects.json`, `data/profiles.json`, `public/media/`:
  generated and committed; **committing them publishes them**. `data/drafts.json` is
  git-ignored and only ever local.
- `scripts/media.mjs`: public feeds and images, cached in `public/media/`.
- `src/components/`: `Path` (the centre line of Work & research and Art; its data in
  `src/lib/path.ts`),
  `Timeline` (the scrolling spine), `Door`, `Card`, `Media` (YouTube loads
  only on click, from youtube-nocookie), `Icon` (Simple Icons; LinkedIn drawn locally).
- `src/`: the Astro site. `src/lib/site.ts` defines the doors (work & research, art, life,
  projects, timeline), their rooms (`ROOM`, colours in `Layout.astro`): which sections and which projects each shows. `src/pages/[...path].astro`
  builds every door in both languages. `src/pages/llms.txt.ts` and `src/pages/timeline.json.ts` serve agents.

## Rules

- **The publish gate** ([publish-gate](docs/decisions/publish-gate.md)): data enters only
  through `pnpm gather`; a new source or section needs Álvaro's word once; read the
  `data/timeline.json` diff before committing it.
- **As public as possible about him, never about others**
  ([public-vita](docs/decisions/public-vita.md)): no one else is named or described without
  their consent, which his artistic collaborators have given; family moments say only that they happened. Never money, contracts,
  credentials, or where to find him in person.
- **A wrong fact is fixed in its source repo, then gathered again.** Never edit
  `data/timeline.json` by hand.
- **Never invent precision in a date**: an unknown day or month stays unwritten.
- **Both languages always.** A new title gets English and Spanish in `data/overrides.json`;
  papers and works keep their original title.
- **Branches:** commit straight to `main` until the site is live; then pull requests.

## Sibling repos

Family `personal`, under `~/githubs`. Read them for facts; edit one only under its own
`AGENTS.md`, in its own commit.

- `../varo-vita`: the Varo Vita artist record; songs, texts, books, its dated history, and
  `identity/projects.md`, every project with the doors it belongs to.
- `../professional`: the Álvaro Francisco Gil record; roles, studies, papers, talks. Private
  and candid: only the sections the publish gate names come out.
- `../personal-data`: what apps recorded about him (To Do, Notion, Goodreads, Loop, Spotify),
  and `life/` with his life's Moments and tattoos.
- `../writing`: the workshop for his texts.
- `../belongings`: the physical things he owns.
- `../agent-mail`, `../agent-telegram`: his mail and Telegram, read and draft only.
- `../homelab`: his machines and this workstation's setup.

## Long-term repo health

<!-- base:health -->
Every change must leave the repo **cheaper to navigate and modify next time**. This goal outranks every other rule below. If anything here conflicts with repo cleanliness, flag it.

In practice: delete rather than deprecate, consolidate duplicates when you spot them, fix stale docs the moment you see them, and leave every file you touch a little better.
<!-- /base:health -->

## Don't

<!-- base:dont -->
- Don't bypass hooks (`--no-verify`) or amend commits unless asked.
- Don't leave half-finished states. If a change can't land cleanly in this session, revert it — a repo in a transitional shape confuses every future agent.
<!-- /base:dont -->
<!-- base:dont-code -->
- Don't add comments that restate what the code does. No "added for X" / "used by Y" notes.
- Don't keep dead code "just in case" or mark it `// TODO unused`. Delete it; git remembers.
<!-- /base:dont-code -->

## Be proactive

<!-- base:proactive -->
You're expected to **propose improvements, not just execute tasks**. End your response with a one-line suggestion (or inline diff if the change is under ~10 lines) when you notice:

- **Repeated manual ops (2+ times)** → a script or task-runner target.
- **Encodable workflow** (a release, a debug recipe, a verification loop) → skill under `.agents/skills/<name>/SKILL.md`.
- **Convention used in 3+ places but undocumented** → addition to the `AGENTS.md` for that tree, or a new deeper one so agents working there don't load the whole root file.
- **Single source of truth violated** (a duplicated constant, path, id or enum) → consolidate in the same PR if small, propose a follow-up if not.
- **Docs contradicting code** → fix or delete the doc; don't work around it.
- **Shipped plan still in `docs/plans/ongoing/`** → retire it as the `managing-plans-lifecycle` skill says: delete by default, keep only rationale nobody could re-derive.
- **Code touched without tests** → propose adding the missing coverage.
- **Friction with tooling** (slow command, repeated permission prompts, missing alias) → propose the fix.
- **The same correction a second time** → propose the script, lint or check that makes the mistake impossible, before another written rule. Nothing fails when an agent skips a sentence.

Soft proposals are the default — the user accepts or declines. Don't pre-implement large refactors uninvited; surface, then wait.
<!-- /base:proactive -->

## Shared agent setup

<!-- base:setup -->
`AGENTS.md` is the shared instruction entry point. Project skills live in
`.agents/skills/`; `.claude/skills` points to that directory. See
[`.agents/README.md`](.agents/README.md) for discovery requirements and dependencies.

Text between `<!-- base:… -->` markers in this file is a copy of a section of
[agent-skills `base/`](https://github.com/ghostaff-ai/agent-skills/tree/main/base).
Change it there, never here: the next sync overwrites a local edit.
<!-- /base:setup -->
