import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { statSync } from 'node:fs';

// The cover picture goes into each item as an <enclosure>, so Zapier can post it
// ("Raw Enclosure Url"). RSS needs the file size, read from public/.
const TYPES = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif' };
function cover(path, site, base) {
  if (!path) return undefined;
  const clean = path.replace(/^\//, '');
  let length = 0;
  try { length = statSync(`public/${clean}`).size; } catch {}
  const ext = clean.split('.').pop().toLowerCase();
  return { url: new URL(`${base}/${clean}`, site).href, length, type: TYPES[ext] || 'image/jpeg' };
}

// The full post text goes into each item twice: as HTML in <content:encoded>
// (feed readers, Kit), and as plain text in <beyond:socialText> for Zapier to use
// as the LinkedIn / Facebook post text. Posts are plain Markdown paragraphs, so a
// small converter is enough and adds no dependency.
const strip = (md) => md
  .replace(/!\[[^\]]*\]\([^)]*\)/g, '')            // images
  .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)')   // links -> text (url)
  .replace(/^#{1,6}\s+/gm, '')                       // headings
  .replace(/(\*\*|__)(.+?)\1/g, '$2')                 // bold
  .replace(/(\*|_)(.+?)\1/g, '$2')                     // italics
  .replace(/^>\s?/gm, '')                            // quotes
  .replace(/\n{3,}/g, '\n\n')
  .trim();
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const toHtml = (md) => strip(md).split(/\n\s*\n/).map((para) => `<p>${esc(para).replace(/\n/g, '<br>')}</p>`).join('\n');

// Feeds Zapier (LinkedIn/Facebook sharing) and the Kit "Daily Leaflets" RSS email.
export async function GET(context) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const posts = (await getCollection('posts', ({ data }) => !data.draft))
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
  return rss({
    title: 'Beyond CMC · The [Daily] Leaflets',
    description: 'Reflections on Pharmaceutical Development, CMC and Beyond, by Raz Eliav.',
    site: context.site,
    xmlns: { beyond: 'https://www.beyondcmc.com/ns/rss' },
    trailingSlash: false,
    items: posts.map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.date,
      link: `${base}/post/${p.data.slug}`,
      author: p.data.author,
      categories: p.data.tags,
      enclosure: cover(p.data.cover, context.site, base),
      content: toHtml(p.body || ''),
      customData: `<beyond:socialText>${esc(strip(p.body || ''))}</beyond:socialText>`,
    })),
  });
}
