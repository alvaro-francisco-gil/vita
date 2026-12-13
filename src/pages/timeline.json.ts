import { entries } from '../lib/timeline';
import { projects, profiles } from '../lib/site';

export function GET() {
  return new Response(JSON.stringify({ person: 'Álvaro Francisco Gil (Varo Vita)', born: '2000-07', profiles, projects, entries }, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
