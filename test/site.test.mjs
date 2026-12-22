import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

const base = (process.env.SITE_BASE || '').replace(/\/$/, '');
const pages = new Map(
  ['/', '/products/', '/about/'].map(path => [
    path, readFileSync(`dist${path}index.html`, 'utf8'),
  ])
);

test('each page shares the Solo × Echo cover with its own metadata', () => {
  const site = `https://lockertools.org${base}`;
  const image = '/art/lrt-solo-echo.png';
  const png = readFileSync(`dist${image}`);
  for (const [path, html] of pages) {
    const meta = Object.fromEntries(html.matchAll(/<meta (?:name|property)="([^"]+)" content="([^"]*)"/g)
      .map(([, key, value]) => [key, value]));
    assert.equal(meta['og:url'], site + path);
    assert.ok(html.includes(`rel="canonical" href="${site}${path}"`));
    assert.equal(meta['og:title'], html.match(/<title>([^<]+)<\/title>/)[1]);
    assert.ok(meta.description && meta['og:image:alt']);
    assert.equal(meta['og:description'], meta.description);
    assert.equal(meta['og:image'], site + image);
    assert.equal(meta['og:image:width'], String(png.readUInt32BE(16)));
    assert.equal(meta['og:image:height'], String(png.readUInt32BE(20)));
    assert.equal(meta['twitter:card'], 'summary_large_image');
  }
});

test('the directory includes every YAML product', () => {
  const count = readdirSync('src/content/products').filter(file => file.endsWith('.yaml')).length;
  assert.ok(count >= 4);
  assert.equal(pages.get('/products/').match(/data-category=/g)?.length, count);
});

test('local links, product fragments and assets resolve in the static build', () => {
  for (const [page, html] of pages) {
    for (const [, href] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (href.startsWith('https://')) continue;
      const [url, id] = href.split('#');
      if (url) assert.ok(url.startsWith(`${base}/`), `${href} escapes the site base`);
      const path = url.slice(base.length);
      const target = pages.get(path || page);
      assert.ok(target || existsSync(`dist${path}`), `${page} links to missing ${href}`);
      if (id) assert.ok(target?.includes(`id="${id}"`), `Missing product ${href}`);
    }
  }
});

test('the published stylesheet resolves local fonts under the site base', () => {
  const css = readdirSync('dist/_astro').filter(file => file.endsWith('.css'))
    .map(file => readFileSync(`dist/_astro/${file}`, 'utf8')).join('\n');
  for (const font of ['inter', 'unbounded']) {
    const path = `/fonts/${font}.woff2`;
    assert.ok(css.includes(`${base}${path}`), `Missing font URL for ${font}`);
    assert.ok(existsSync(`dist${path}`));
  }
});

test('Skyline keeps product selection in the tabs and locker 300 in About', () => {
  const home = pages.get('/');
  assert.match(home, /class="horizon"/);
  assert.match(home, /class="initial"/);
  assert.doesNotMatch(home, /city-(light|dark)\.png|0\d \/ 04/);
  const catalog = pages.get('/products/');
  assert.doesNotMatch(catalog, />Website |Locker 300/);
  assert.match(pages.get('/about/'), /Locker 300/);
});
