import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';

// Feeds Zapier (LinkedIn/Facebook sharing) and the Kit "Daily Leaflets" RSS email.
export async function GET(context) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const posts = (await getCollection('posts', ({ data }) => !data.draft))
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
  return rss({
    title: 'Beyond CMC · The [Daily] Leaflets',
    description: 'Reflections on Pharmaceutical Development, CMC and Beyond, by Raz Eliav.',
    site: context.site,
    trailingSlash: false,
    items: posts.map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.date,
      link: `${base}/post/${p.data.slug}`,
      author: p.data.author,
      categories: p.data.tags,
    })),
  });
}
