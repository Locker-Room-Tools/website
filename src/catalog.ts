import { getCollection } from 'astro:content';

const icons = import.meta.glob<string>('./icons/*-app.svg', {
  eager: true,
  query: '?url&no-inline',
  import: 'default',
});

export async function getProducts() {
  const entries = await getCollection('products');
  return entries
    .map(({ id, data }) => ({
      ...data,
      id,
      icon: icons[`./icons/${id}-app.svg`] ?? `${import.meta.env.BASE_URL}favicon.png`,
      accent: `--spot: var(--lrt-${id}, var(--lrt-synapse))`,
    }))
    .sort(
      (a, b) =>
        (a.showcase?.district ?? Infinity) -
          (b.showcase?.district ?? Infinity) ||
        a.name.localeCompare(b.name, 'en'),
    );
}
