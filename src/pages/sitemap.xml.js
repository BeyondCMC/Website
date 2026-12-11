// The old Wix sitemap address (/sitemap.xml), already known to Google: points to the new sitemap.
export function GET(context) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const loc = new URL(`${base}/sitemap-0.xml`, context.site).href;
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>${loc}</loc></sitemap></sitemapindex>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
}
