import { entries as all, formatSpan } from '../lib/timeline';
import { projects, profiles } from '../lib/site';

const entries = all.filter((e) => !e.draft);

export function GET() {
  const lines = entries.map(
    (e) => `- ${formatSpan(e, 'en')} [${e.section}] ${e.title.en}${e.with ? `, with ${e.with}` : ''}${e.roles ? `: ${e.roles.map((r) => `${r.title.en} (${formatSpan(r, 'en')})`).join('; ')}` : ''}`,
  );
  const body = `# Varo Vita

> The life of Álvaro Francisco Gil (Varo Vita), born 2000, as one dated timeline. Research is
> signed Álvaro Francisco Gil; songs, texts and books are signed Varo Vita. Same person.

The full record as JSON, with sections, date precision, projects and Spanish titles: /timeline.json

Pages: /work/ (research, talks, roles, studies; alvaro.md lands here), /art/, /life/,
/projects/, /timeline/. Spanish under /es/.

## Profiles elsewhere

${profiles.map((p) => `- ${p.network}: ${p.url}`).join('\n')}

## Projects

${projects.map((p) => `- ${p.name} (${p.doors.join(', ')}${p.from ? `, from ${p.from}` : ''}${p.ongoing ? ', ongoing' : ''}): ${p.what.en}`).join('\n')}

## Timeline

${lines.join('\n')}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
