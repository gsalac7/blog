import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Every post is a Markdown (or MDX) file in src/content/posts.
const posts = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/posts' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      date: z.coerce.date(),
      category: z
        .enum(['career', 'learning', 'gamedev', 'games', 'watching', 'reading', 'photography', 'cooking', 'finds', 'life'])
        .default('life'),
      tags: z.array(z.string()).default([]),
      cover: image().optional(), // e.g. ./my-post/cover.jpg, relative to the post file
      draft: z.boolean().default(false),
    }),
});

// Standalone pages (currently just About). The text is edited from the Write page.
const pages = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
  }),
});

export const collections = { posts, pages };
