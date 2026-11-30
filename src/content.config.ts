import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const list = z.array(z.string()).default([]);

// Blog posts: one Markdown file per post in src/content/posts/<slug>.md
const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    author: z.string().default('Raz Eliav'),
    description: z.string().default(''),
    cover: z.string().optional(),
    original_url: z.string().optional(),
    read_time: z.string().optional(),
    video: z.string().optional(),
    tags: list,
    project: z.string().optional(),
    'material-type': list,
    dmcs: list,
    r1: list,
    r2: list,
    governance: list,
    classification_status: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

// Page text: one Markdown file per page in src/content/pages/<page>.md.
// home.md and post-footer.md hold structured text in their front matter.
const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z
    .object({
      title: z.string().optional(),
      description: z.string().optional(),
    })
    .passthrough(),
});

export const collections = { posts, pages };
