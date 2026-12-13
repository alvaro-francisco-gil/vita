import { entries as all } from '../lib/timeline';
import { projects, profiles } from '../lib/site';

const entries = all.filter((e) => !e.draft);

export function GET() {
  return new Response(JSON.stringify({ person: 'Álvaro Francisco Gil (Varo Vita)', born: '2000-07', profiles, projects, entries }, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
