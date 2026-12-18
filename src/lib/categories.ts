/** Guide categories, in the order they appear on the Guides page. */
export const CATEGORIES = [
  'Decks and Outdoor Living',
  'Outside the House',
  'Inside the House',
  'Heating, Cooling, Plumbing and Electrical',
  'Pro Tips',
] as const;

export type Category = (typeof CATEGORIES)[number];

/** Anchor id for a category's section on the Guides page, e.g. "outside-the-house". */
export const categoryId = (cat: string) =>
  cat.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
