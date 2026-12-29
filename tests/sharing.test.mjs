/** What other apps read: shared links, search engines and the tab icon. */
import assert from "node:assert/strict";
import test from "node:test";
import { BASE_URL, MISSING_PAGE, PAGES } from "./helpers.mjs";

const SITE = "https://finotsav-nitr.vercel.app";
const read = async (path) => (await fetch(BASE_URL + path)).text();

/** The value of one tag in the head, whichever way round it is written. */
const tag = (html, pattern, value) => {
  const found = html.match(new RegExp(`<(?:meta|link)[^>]*${pattern}[^>]*>`))?.[0];
  return found?.match(new RegExp(`${value}="([^"]*)"`))?.[1];
};
const meta = (html, name) => tag(html, `(?:property|name)="${name}"`, "content");
/** Files are named with the live address. This asks the build under test. */
const here = (address) => BASE_URL + address.replace(SITE, "");

for (const { path, title } of PAGES) {
  test(`${path} can be shared with its own title and the picture`, async () => {
    const html = await read(path);
    const address = path === "/" ? SITE : SITE + path;
    assert.equal(tag(html, 'rel="canonical"', "href"), address);
    assert.equal(meta(html, "og:url"), address);
    assert.ok(meta(html, "og:title").startsWith(title), meta(html, "og:title"));
    assert.ok(meta(html, "og:description"), "has a description");
    assert.equal(meta(html, "twitter:card"), "summary_large_image");
    assert.equal(meta(html, "og:image:width"), "1200");
    assert.equal(meta(html, "og:image:height"), "630");

    const picture = await fetch(here(meta(html, "og:image")));
    assert.equal(picture.status, 200);
    assert.equal(picture.headers.get("content-type"), "image/jpeg");
    // WhatsApp leaves out pictures that are much larger than this.
    assert.ok((await picture.arrayBuffer()).byteLength < 300_000, "small enough for WhatsApp");
  });
}

test("every icon loads", async () => {
  const icons = [...(await read("/")).matchAll(/<link rel="(?:icon|apple-touch-icon)" href="([^"]+)"/g)];
  assert.equal(icons.length, 3);
  for (const [, href] of icons) {
    const response = await fetch(BASE_URL + href);
    assert.equal(response.status, 200, href);
    assert.match(response.headers.get("content-type"), /^image\//);
  }
});

test("the site map lists every page, and robots.txt leads to it", async () => {
  const listed = [...(await read("/sitemap.xml")).matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  assert.deepEqual(listed, PAGES.map(({ path }) => SITE + path));
  const robots = await read("/robots.txt");
  assert.match(robots, /Allow: \//);
  assert.doesNotMatch(robots, /Disallow/);
  assert.ok(robots.includes(`Sitemap: ${SITE}/sitemap.xml`));
});

test("search engines can read when and where the fest is", async () => {
  const code = (await read("/")).match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1];
  const fest = JSON.parse(code);
  assert.equal(fest["@type"], "Event");
  assert.equal(fest.startDate, "2027-01-30");
  assert.equal(fest.endDate, "2027-01-31");
  assert.equal(fest.location.name, "NIT Rourkela");
  assert.equal((await fetch(here(fest.image))).status, 200, "the picture exists");
});

test("search engines skip a page that does not exist", async () => {
  assert.equal(meta(await read(MISSING_PAGE), "robots"), "noindex");
});
