import { entries, formatDate } from '../lib/timeline';

export function GET() {
  const lines = entries.map(
    (e) => `- ${formatDate(e.date, 'en')}${e.end ? ` – ${formatDate(e.end, 'en')}` : e.ongoing ? ' – now' : ''} [${e.section}] ${e.title.en}`,
  );
  const body = `# Varo Vita

> The life of Álvaro Francisco Gil (Varo Vita), born 2000, as one dated timeline. Research is
> signed Álvaro Francisco Gil; songs, texts and books are signed Varo Vita. Same person.

The full record as JSON, with sections, date precision and Spanish titles: /timeline.json

## Timeline

${lines.join('\n')}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
