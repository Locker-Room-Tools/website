# Locker Room Tools

The studio website is a static Astro project. The home page pairs the city panorama with four in-use examples. The [directory](src/pages/products.astro) lists the full catalog. Product sites and documentation live at their own URLs.

## Run locally

Use Node.js 22.23.4 or newer and npm.

```sh
npm ci
npm run dev
```

Run `npm run check` for type checks and `npm test` to build the site and verify local links and catalog coverage. Use `npm run preview` to serve the resulting `dist/` directory. The site expects to be served from the root of a host.

## Add a product

Create one file in [src/content/products](src/content/products) with a stable lowercase slug, for example `my-library.yaml`.

```yaml
name: My Library
category: Library
description: Read and write project settings.
docs: https://example.com/docs/
```

- Use the same `category` spelling for related products. Filters and counts come from the entries.
- Supply at least one HTTPS link in `website`, `docs` or `github`. A featured experiment can link directly to its example instead. Set `experimental: true` for work in progress.
- Add an optional color mark at `src/icons/my-library-app.svg`. The LRT mark is the fallback.
- Only publish entries and URLs intended for the public site. Every YAML entry is visible.

## Change the home page

Follow [Synapse](src/content/products/synapse.yaml) for the optional `showcase` block. The illustration has four districts from left to right. Each takes one example and district 2 appears by default. Keep the artwork and its assignments together when changing a district. Links such as `/#synapse` select an example directly.

The [schema](src/content.config.ts) validates entries at build time. The city, locker illustrations, symbols and theme colors come from the LRT design guide. Inter and Unbounded are served locally with their licenses in [public/fonts](public/fonts).
