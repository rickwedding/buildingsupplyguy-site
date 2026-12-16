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
    category: "Pro Tips"   # or "Decks and Outdoor Living" / "Exterior Finishes"
    image: "/images/my-post.jpg"   # put the image in public/images/
    ---

Word count and read time are worked out automatically. The post appears on the
home page, the Resources page and the sitemap.

## Deploy to Cloudflare
Push this repo to GitHub, then in Cloudflare: Workers & Pages → Create → Import a
repository. Build command `npm run build`, deploy command `npx wrangler deploy`
(settings are in `wrangler.jsonc`).
