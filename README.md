# beyondcmc.com

The Beyond CMC website: an [Astro](https://astro.build) site, published by GitHub Pages.
Every change saved to the `main` branch rebuilds and publishes the site within a few minutes.

## Where to edit the text

| What | File |
| --- | --- |
| Home page | `src/content/pages/home.md` |
| Text under every blog post (crash course box, author box) | `src/content/pages/post-footer.md` |
| Blog index heading | `src/content/pages/blog.md` |
| About, Services, the courses, Contact, Terms | `src/content/pages/<page>.md` (the page's address is the file name) |
| Blog posts | `src/content/posts/<slug>.md` (address: `/post/<slug>`) |
| Kit form id, Student Portal link | `src/lib/site.ts` |

In the text files, edit the words between the quotes and keep the names before the colons.
`**double stars**` make text bold. If a change has a typing mistake, the build stops, the current
site stays online, and GitHub sends an e-mail; fix the file and save again.

## A new blog post

Create `src/content/posts/<slug>.md`, starting with:

```yaml
---
title: "Title of the post"
slug: the-slug
date: 2026-12-01
author: "Raz Eliav"
description: "One sentence for search results and the blog index."
cover: images/blog/the-slug/cover.jpg
tags: []
project: Beyond CMC Blog
classification_status: draft
---
```

Put its pictures in `public/images/blog/<slug>/` and use them in the text as
`![](/images/blog/<slug>/picture.jpg)`. Add `draft: true` to keep a post off the site.

## How it is built

- Design: `src/styles/global.css`, `src/layouts/`, `src/components/`, `src/pages/`.
- `.github/workflows/deploy.yml` builds and publishes on every push.
- `.github/workflows/fetch-media.yml` copied the images and videos from Wix (listed in `scripts/wix-media.json`).
- Feeds: `/rss.xml` (Zapier, Kit), `/sitemap-index.xml`, `/llms.txt`.
