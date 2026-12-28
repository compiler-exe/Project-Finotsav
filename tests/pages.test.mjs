/** Every page opens properly, on a laptop and on a phone. */
import assert from "node:assert/strict";
import test from "node:test";
import { eventually, LAPTOP, link, mainHeading, MISSING_PAGE, PAGES, PHONE, visit } from "./helpers.mjs";

/** Scrolls to the bottom, as pictures further down only load when near. */
async function readWholePage(page) {
  await page.evaluate(async () => {
    const isAtEnd = () => scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    do {
      scrollBy({ top: innerHeight * 0.8, behavior: "instant" });
      await new Promise((resolve) => setTimeout(resolve, 60));
    } while (!isAtEnd());
  });
}

const brokenPictures = (page) =>
  page.evaluate(() =>
    [...document.images]
      .filter((image) => image.getClientRects().length && !(image.complete && image.naturalWidth))
      .map((image) => image.currentSrc || image.src),
  );

for (const [size, device] of Object.entries({ laptop: LAPTOP, phone: PHONE })) {
  for (const { path, heading, title } of PAGES) {
    test(`${path} opens on a ${size} with its heading and all its pictures`, visit({ device }, async (page) => {
      const response = await page.goto(path);
      assert.equal(response.status(), 200);
      assert.ok((await page.title()).startsWith(title), `tab title: ${await page.title()}`);
      await page.getByRole("heading", { level: 1, name: heading, exact: true }).waitFor();
      assert.equal(await mainHeading(page).count(), 1, "one main heading");

      await readWholePage(page);
      let broken;
      await eventually(async () => !(broken = await brokenPictures(page)).length, "pictures did not load").catch(
        () => assert.deepEqual(broken, [], "broken pictures"),
      );
    }));
  }
}

test("a wrong address shows a 404 page that leads home", visit({}, async (page) => {
  const response = await page.goto(MISSING_PAGE);
  assert.equal(response.status(), 404);
  await page.getByRole("heading", { level: 1, name: "404" }).waitFor();
  await page.getByText("Page not found").first().waitFor();
  await link(page, "Home page").click();
  await page.getByRole("heading", { level: 1, name: "FINOTSAV" }).waitFor();
  assert.equal(new URL(page.url()).pathname, "/");
}));

test("without JavaScript every page still shows its heading, words and links", visit({ javaScriptEnabled: false }, async (page) => {
  for (const { path, heading } of PAGES) {
    await page.goto(path);
    await page.getByRole("heading", { level: 1, name: heading, exact: true }).waitFor();
    await link(page, "Events").click({ trial: true });
    // Parts that slide in while scrolling must not stay hidden.
    let hidden;
    const findHidden = () => page.evaluate(() =>
      [...document.querySelectorAll("main :is(h2, h3, p, dd)")]
        .filter((element) => element.getClientRects().length)
        .filter((element) => !element.closest("[aria-hidden=true], [aria-hidden='']"))
        .filter((element) => !element.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
        .map((element) => element.textContent),
    );
    // Words may take a moment to arrive.
    await eventually(async () => !(hidden = await findHidden()).length, "hidden", 4_000).catch(() =>
      assert.deepEqual(hidden, [], `hidden words on ${path}`),
    );
  }
}));
