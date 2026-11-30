// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// While the site is previewed at beyondcmc.github.io/Website, the deploy
// workflow sets BASE_PATH=/Website. Once www.beyondcmc.com points here,
// BASE_PATH is removed and the site lives at the root again.
const base = process.env.BASE_PATH || '/';
const prefix = base.replace(/\/$/, '');

// Posts and pages refer to pictures as /images/...; during the preview those
// addresses need the /Website prefix. This adds it (and does nothing at the root).
function rehypeBasePath() {
  const fix = (v) => (typeof v === 'string' && v.startsWith('/') && !v.startsWith('//') && prefix && !v.startsWith(prefix + '/') ? prefix + v : v);
  const walk = (node) => {
    if (node.type === 'element' && node.properties) {
      for (const key of ['src', 'href', 'poster']) node.properties[key] = fix(node.properties[key]);
    }
    (node.children || []).forEach(walk);
  };
  return (tree) => walk(tree);
}

export default defineConfig({
  site: process.env.SITE_URL || 'https://www.beyondcmc.com',
  base,
  // "file" keeps the Wix addresses exactly: /post/<slug>, /about, /blog
  build: { format: 'file' },
  trailingSlash: 'ignore',
  integrations: [sitemap()],
  markdown: { rehypePlugins: [rehypeBasePath] },
});
