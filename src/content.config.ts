import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { CATEGORIES } from './lib/categories';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(), // set when a post is meaningfully revised; used for the sitemap's lastmod
    category: z.enum(CATEGORIES),
    image: z.string(),
    words: z.number().optional(),
    draft: z.boolean().optional(),
  }),
});

export const collections = { posts };
