import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    category: z.enum(['Decks and Outdoor Living', 'Exterior Finishes', 'Pro Tips']),
    image: z.string(),
    words: z.number().optional(),
    draft: z.boolean().optional(),
  }),
});

export const collections = { posts };
