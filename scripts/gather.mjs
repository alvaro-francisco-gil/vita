// Gather the public timeline from Álvaro's private source repos, checked out beside this
// one under ~/githubs. Writes data/timeline.json; review its diff before committing,
// because committing it publishes it. Run: pnpm gather
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fromProfessionalHistory, fromVaroVitaHistory, fromLifeMoments, fromProjects, fromProfiles, applyOverrides, applyProjectOverrides } from './lib.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const githubs = resolve(root, '..');
const publish = JSON.parse(readFileSync(resolve(root, 'data/publish.json'), 'utf8'));
const overrides = JSON.parse(readFileSync(resolve(root, 'data/overrides.json'), 'utf8'));

const SOURCES = {
  'professional-history': ['professional', 'identity/history.md', fromProfessionalHistory],
  'varo-vita-history': ['varo-vita', 'identity/history.md', fromVaroVitaHistory],
  'life-moments': ['personal-data', 'life/timeline.md', fromLifeMoments],
};

const entries = [];
for (const [name, [repo, path, parse]] of Object.entries(SOURCES)) {
  if (!publish.sources[name]) continue;
  const file = resolve(githubs, repo, path);
  if (!existsSync(file)) throw new Error(`${name}: ${file} not found (is ${repo} cloned beside vita?)`);
  const found = parse(readFileSync(file, 'utf8'), `${repo}/${path}`);
  entries.push(...found.filter((e) => publish.sections.includes(e.section)));
}

const timeline = applyOverrides(entries, overrides);
writeFileSync(resolve(root, 'data/timeline.json'), JSON.stringify(timeline, null, 2) + '\n');
console.log(`data/timeline.json: ${timeline.length} entries`);

if (publish.sources.projects) {
  const file = resolve(githubs, 'varo-vita/identity/projects.md');
  const projects = applyProjectOverrides(fromProjects(readFileSync(file, 'utf8'), 'varo-vita/identity/projects.md'), overrides);
  writeFileSync(resolve(root, 'data/projects.json'), JSON.stringify(projects, null, 2) + '\n');
  console.log(`data/projects.json: ${projects.length} projects`);
}

if (publish.sources.profiles) {
  const profiles = fromProfiles(readFileSync(resolve(githubs, 'varo-vita/identity/profiles.md'), 'utf8'));
  writeFileSync(resolve(root, 'data/profiles.json'), JSON.stringify(profiles, null, 2) + '\n');
  console.log(`data/profiles.json: ${profiles.length} profiles`);
}
