/** Guide categories, in the order they appear on the Guides page. */
export const CATEGORIES = [
  'Decks',
  'Railings',
  'Fencing',
  'Concrete and Patios',
  'Pavers and Hardscape',
  'Outdoor Kitchens',
  'Pergolas',
  'Landscaping',
] as const;

export type Category = (typeof CATEGORIES)[number];

/** Anchor id for a category's section on the Guides page, e.g. "concrete-and-patios". */
export const categoryId = (cat: string) =>
  cat.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
