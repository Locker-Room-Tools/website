import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

const pages = new Map(
  ['/', '/products/', '/about/'].map(path => [
    path, readFileSync(`dist${path}index.html`, 'utf8'),
  ])
);

test('the directory includes every YAML product', () => {
  const count = readdirSync('src/content/products').filter(file => file.endsWith('.yaml')).length;
  assert.ok(count >= 4);
  assert.equal(pages.get('/products/').match(/data-category=/g)?.length, count);
});

test('local links, product fragments and assets resolve in the static build', () => {
  for (const [page, html] of pages) {
    for (const [, href] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (href.startsWith('https://')) continue;
      const [path, id] = href.split('#');
      const target = pages.get(path || page);
      assert.ok(target || existsSync(`dist${path}`), `${page} links to missing ${href}`);
      if (id) assert.ok(target?.includes(`id="${id}"`), `Missing product ${href}`);
    }
  }
});
