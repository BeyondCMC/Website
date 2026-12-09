import { getCollection } from 'astro:content';

// /llms.txt: a plain summary of the site for AI assistants and search tools.
export async function GET() {
  const site = 'https://www.beyondcmc.com';
  const posts = (await getCollection('posts', ({ data }) => !data.draft))
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
  const lines = [
    '# Beyond CMC',
    '',
    '> Training and knowledge on pharmaceutical development and CMC (Chemistry, Manufacturing and Controls) by Raz Eliav, a CMC and Regulatory Affairs consultant to drug-development start-ups.',
    '',
    '## Courses',
    `- [The Journey of Drug Development, free crash course (Module 1)](${site}/)`,
    `- [The Full Story of CMC, mini course (Module 2)](${site}/mini-course)`,
    `- [CMC Essentials Training Course](${site}/cmc-essentials-training-course)`,
    '',
    '## The CMC Rabbit Hole (free questions and answers, in course order)',
    `- [The CMC Rabbit Hole](${site}/rabbit-hole)`,
    ...[1, 2, 3].map((m) => `- [Module ${m}](${site}/rabbit-hole/module-${m})`),
    '',
    '## About',
    `- [About Raz Eliav](${site}/about)`,
    `- [Services](${site}/services)`,
    '',
    '## The [Daily] Leaflets',
    ...posts.map((p) => `- [${p.data.title}](${site}/post/${p.data.slug})${p.data.description ? `: ${p.data.description}` : ''}`),
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
