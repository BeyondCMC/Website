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

// Forwarding pages for old Wix addresses, and thank-you pages: kept out of the sitemap.
const noSitemap = new Set([
  'subscribe',
  'notifyme',
  'members',
  'copy-of-home-1',
  'copy-of-home-2',
  'blank',
  'irl',
  'challenges',
  'challenge-page/f00bf13e-6a11-40c3-aaf1-5d26c3e5748a',
  'challenge-page/64798893-d227-4d8d-9025-53f39d39dfdd',
  'copy-of-cmc-essentials-training-course',
  'copy-of-cmc-essentials-training-course-1',
  'cetcm1',
  'cetcm1m2',
  'pricing-plans/plans-pricing',
  'copy-of-mini-course-module-3-the-st',
  'copy-of-intro-to-drug-development-and',
  'courses/introduction-to-drug-development-and-cmc',
  'courses',
  'dedicated-training',
  'm3-workshop',
  'accesibility-statement-הצהרת-נגישות',
  'webinar-registration',
  'tree-of-knowledge',
  'podcast',
  'blog/categories/daily-leaflets',
  'blog/categories/treeclub-webinars',
  'free-mini-course',
  'subscribe-page',
  'Live',
  'thank-you',
  'thank-you-daily',
  '404',
]);

export default defineConfig({
  site: process.env.SITE_URL || 'https://www.beyondcmc.com',
  base,
  // "file" keeps the Wix addresses exactly: /post/<slug>, /about, /blog
  build: { format: 'file' },
  trailingSlash: 'ignore',
  integrations: [sitemap({ filter: (page) => !noSitemap.has(decodeURI(new URL(page).pathname).replace(/^\/|\/$/g, '')) })],
  markdown: { rehypePlugins: [rehypeBasePath] },
});
