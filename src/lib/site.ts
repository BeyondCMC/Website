// Small helpers shared by the templates.

export const SITE_NAME = 'Beyond CMC';

// Kit (ConvertKit) form that delivers the free crash course.
// Fill in the numeric form id from Kit (Forms → the crash course form → the number in its address).
export const KIT_CRASH_COURSE_FORM_ID = '5214924';

// The Moodle student portal (replaces Teachable). Paste the address between the quotes.
export const STUDENT_PORTAL_URL = 'https://beyondcmc.moodlecloud.com/';

// Prefix a site path with the base path (needed while the preview lives at /Website).
export function url(path = '/'): string {
  if (/^(https?:|mailto:|tel:|#)/.test(path)) return path;
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${path.replace(/^\//, '')}`;
}

// Turn the little bit of Markdown allowed in text fields (**bold**, *italic*, [link](url)) into HTML.
export function inline(text = ''): string {
  const esc = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return esc
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\[(.+?)\]\((.+?)\)/g, (_m, t, u) => `<a href="${url(u)}">${t}</a>`);
}

export function formatDate(d: Date): string {
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}
