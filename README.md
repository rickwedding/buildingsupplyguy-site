# buildingsupplyguy.com (Astro)

Astro rebuild of buildingsupplyguy.com, deployed on Cloudflare.

## Run locally
    npm install
    npm run dev        # http://localhost:4321

## Add a blog post
Add a Markdown file to `src/content/posts/` (the file name becomes the URL).
Front matter:

    ---
    title: "Post title"
    description: "Excerpt shown on the home page"
    date: 2026-12-20
    category: "Pro Tips"   # see the list below
    image: "/post-my-post.png"   # put the image in public/
    ---

Categories (exact spelling):
- Decks and Outdoor Living: decks, railing, fencing, patios, pavers, outdoor kitchens
- Outside the House: roofing, siding, gutters, windows, exterior doors, paint
- Inside the House: kitchens, bathrooms, basements, flooring, interior doors and trim
- Heating, Cooling, Plumbing and Electrical: furnaces, AC, water heaters, plumbing, electrical
- Pro Tips: short advice that applies to any project, and gift guides

A category only shows on the Guides page once it has a post.

Word count and read time are worked out automatically. The post appears on the
home page, the Guides page and the sitemap.

## Deploy to Cloudflare
Push this repo to GitHub, then in Cloudflare: Workers & Pages → Create → Import a
repository. Build command `npm run build`, deploy command `npx wrangler deploy`
(settings are in `wrangler.jsonc`).
