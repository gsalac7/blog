# Gabe Salac — blog

A personal blog, built with [Astro](https://astro.build), Tailwind CSS 4 and Markdown. Two pages: the posts and an
About page. Every post is a file — no database, no admin panel.

## Run it

```bash
npm run dev      # local preview, at /blog on the address it prints
npm run build    # production build into dist/
```

## Write a post

Start the site locally with `npm run dev`, then click **Write** in the top menu (or open `/blog/write`).

- Type a title and your post, pick a category, and press **Save draft** (or ⌘S).
- Tick **Published** when it's ready to appear on the blog.
- Add photos with the **Image** button, or paste or drag them straight into the text.
- **Preview** shows how it will read. Your existing posts are listed underneath to reopen and edit.
- The **About** page is edited the same way: it's listed under "Pages" below your posts. While running locally,
  every post and the About page also show an "Edit" link at the top.

The Write page only exists on your own computer while `npm run dev` is running; it is not part of the published
site. Each post is saved as a Markdown file in `src/content/posts/` (images in `src/content/posts/images/`), so you
can also edit those files directly, or create one from the terminal with `npm run new -- "My post title"`.

Categories: career, learning, gamedev, games, watching, reading, photography, cooking, finds, life. To change the
list, edit `CATEGORIES` in `src/site.ts`, the `category` list in `src/content.config.ts`, and the colours in
`src/styles/global.css`.

## Make it yours

| What                              | Where                   |
| --------------------------------- | ----------------------- |
| Blog name, your name, intro       | `src/site.ts`           |
| About page                        | The Write page, under "Pages" |
| Colours and fonts                 | `src/styles/global.css` |

The "Start here" post in `src/content/posts/` is a sample. Delete it once you have your own.

## Publish

The blog is hosted on GitHub Pages at https://gsalac7.github.io/blog. Every push to `main` rebuilds and publishes
it automatically (see `.github/workflows/deploy.yml`), so publishing a post is:

```bash
git add -A && git commit -m "New post" && git push
```

The site lives in the `/blog` folder of that address. That is set by `site` and `base` in `astro.config.mjs`, and
internal links go through the `url()` helper in `src/site.ts` so they keep working if it ever moves.
