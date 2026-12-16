import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;

export const CATEGORIES = ['Decks and Outdoor Living', 'Exterior Finishes', 'Pro Tips'] as const;

/** All published posts, newest first. */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** Word count: uses the `words` field if set, otherwise counts the post body. */
export function wordCount(post: Post): number {
  if (post.data.words) return post.data.words;
  const text = (post.body ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*_>`\[\]()!-]/g, ' ');
  return text.split(/\s+/).filter(Boolean).length;
}

export const readMinutes = (words: number) => Math.max(1, Math.ceil(words / 225));

/** Formats a date as MM/DD/YY, like the original site. */
export function shortDate(d: Date): string {
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const yy = String(d.getUTCFullYear()).slice(-2);
  return `${mm}/${dd}/${yy}`;
}
