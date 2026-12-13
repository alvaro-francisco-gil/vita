import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseDate, clean, table, fromProfessionalHistory, fromVaroVitaHistory, fromLifeMoments, applyOverrides } from '../scripts/lib.mjs';

test('parseDate keeps only the precision that is written', () => {
  assert.deepEqual(parseDate('2023-08 [inferred]'), { date: '2023-08', precision: 'month' });
  assert.deepEqual(parseDate('2024'), { date: '2024', precision: 'year' });
  assert.deepEqual(parseDate('2026-01-26'), { date: '2026-01-26', precision: 'day' });
  assert.equal(parseDate('`[unknown: year]`'), null);
});

test('clean strips links, markers and emphasis', () => {
  assert.equal(clean('**Born** in [Madrid](x.md) `[inferred]`'), 'Born in Madrid');
});

test('table reads the first table under a heading and stops at the next', () => {
  const md = '## A\n\n| X | Y |\n|---|---|\n| 1 | 2 |\n\n## B\n| X |\n|---|\n| 9 |\n';
  assert.deepEqual(table(md, 'A'), [{ X: '1', Y: '2' }]);
});

const professional = `## Roles

| From | To | Role | Organisation | Where |
|---|---|---|---|---|
| 2023-08 | 2024-03 | Deep Learning Researcher | MIT | Cambridge |
| 2026-01 | present | Co-Founder | Cultuvilla | Spain |

## Business

| Date | Event |
|---|---|
| 2026-10-01 | Start, mandate (€6,500/month) |
`;

test('professional history: roles become work entries, Business is never read', () => {
  const out = fromProfessionalHistory(professional, 'p');
  assert.equal(out.length, 2);
  assert.equal(out[0].title.en, 'Deep Learning Researcher, MIT');
  assert.equal(out[0].end, '2024-03');
  assert.equal(out[1].ongoing, true);
  assert.ok(!JSON.stringify(out).includes('6,500'));
});

test('varo-vita history: dated bold bullets under Events', () => {
  const md = '## Eras\n\n- **Old era**\n\n## Events\n\n- **2023-12-20: Varo Vita set up on Spotify**, while at MIT.\n';
  const [e] = fromVaroVitaHistory(md, 'v');
  assert.equal(e.date, '2023-12-20');
  assert.equal(e.title.en, 'Varo Vita set up on Spotify');
});

test('life moments: only Public = yes, and undated rows are skipped', () => {
  const md = '## Moments\n\n| Date | To | Moment | Public |\n|---|---|---|---|\n| 2000-07 | | Born | yes |\n| `[unknown: year]` | | X | yes |\n| 2010 | | Private thing | no |\n';
  const out = fromLifeMoments(md, 'l');
  assert.deepEqual(out.map((e) => e.title.en), ['Born']);
});

test('overrides retitle, translate and hide', () => {
  const es = [
    { id: 'a', date: '2001', title: { en: 'A' } },
    { id: 'b', date: '2000', title: { en: 'B' } },
  ];
  const out = applyOverrides(es, { a: { en: 'A2', es: 'A es' }, b: { hide: true } });
  assert.deepEqual(out.map((e) => e.title), [{ en: 'A2', es: 'A es' }]);
});

import { fromProjects } from '../scripts/lib.mjs';

test('projects: public rows only, several doors, undated allowed', () => {
  const md = '# Projects\n\nintro\n\n| Project | What | Doors | From | To | Public | Evidence |\n|---|---|---|---|---|---|---|\n| Sobremesa | A magazine | art, work | `[unknown]` | present | yes | x |\n| Secret | Y | work | 2020 | 2021 | ask | y |\n';
  const [p, ...rest] = fromProjects(md, 's');
  assert.equal(rest.length, 0);
  assert.deepEqual(p.doors, ['art', 'work']);
  assert.equal(p.from, undefined);
  assert.equal(p.ongoing, true);
});

import { fromProfiles } from '../scripts/lib.mjs';

test('profiles: public rows with a real URL only', () => {
  const md = '# Profiles\n\n| Network | Name | URL | Doors | Public | Note |\n|---|---|---|---|---|---|\n| GitHub | x | https://github.com/x | work | yes | |\n| Strava | y | `[unknown: URL]` | life | yes | |\n| TikTok | z | https://tiktok.com/@z | art | ask | |\n';
  assert.deepEqual(fromProfiles(md).map((p) => p.network), ['GitHub']);
});

test('overrides can show an entry from another date or under another section', () => {
  const [e] = applyOverrides([{ id: 'a', date: '2026-01', section: 'work', title: { en: 'X' } }], { a: { date: '2025-05', section: 'life' } });
  assert.equal(e.date, '2025-05'); assert.equal(e.section, 'life');
});

import { foldByOrg } from '../scripts/lib.mjs';

test('roles at one organisation fold into one entry, with the gap between them kept', () => {
  const w = (id, en, date, rest) => ({ id, section: 'work', date, precision: 'month', title: { en, es: en }, source: 's', ...rest });
  const out = foldByOrg([
    w('a', 'Analyst, Acme', '2022-06', { end: '2023-06' }),
    w('b', 'Researcher at MIT, Boston', '2023-08', { end: '2024-03' }),
    w('c', 'Engineer, Acme', '2024-03', { ongoing: true }),
    w('d', 'Co-founds Mine', '2025-01', { ongoing: true }),
  ], (e) => [{ name: 'Acme', match: 'Acme' }, { name: 'MIT', match: '\\bMIT\\b' }].find((o) => new RegExp(o.match).test(e.title.en)));
  assert.deepEqual(out.map((e) => e.title.en), ['Acme', 'MIT', 'Co-founds Mine']);
  assert.deepEqual(out[0].roles.map((r) => [r.title.en, r.date, r.end]), [['Analyst', '2022-06', '2023-06'], ['Engineer', '2024-03', undefined]]);
  assert.equal(out[0].ongoing, true);
  assert.equal(out[1].roles[0].title.en, 'Researcher, Boston');
  assert.equal(out[1].end, '2024-03');
});

import { fromWork } from '../scripts/lib.mjs';

test('catalogue works: only public and finished ones, with their collaborators', () => {
  const md = (pub, status = '') => `# a song\n\n| | |\n|---|---|\n| Kind | Song |\n${status}| Released | 2023-12-13 |\n| Genre | Techno |\n| With | Someone Else |\n| Rights | secret terms |\n| Public | ${pub} |\n| Links | https://youtu.be/PsBJG0a9Kzs https://music.apple.com/es/album/x/1?i=2 |\n`;
  const e = fromWork(md('yes'), 's');
  assert.equal(e.kind, 'song'); assert.equal(e.date, '2023-12-13'); assert.equal(e.youtube, 'PsBJG0a9Kzs');
  assert.equal(e.with, 'Someone Else');
  assert.deepEqual(e.links.map((l) => l.kind), ['youtube', 'applemusic']);
  assert.ok(!JSON.stringify(e).includes('secret'));
  assert.equal(fromWork(md('no'), 's'), null);
  assert.equal(fromWork(md('yes', '| Status | Being written |\n'), 's'), null);
});
