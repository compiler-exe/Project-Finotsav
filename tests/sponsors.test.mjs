/** The sponsor tiers: posters on the wall, and the board they lead to. */
import assert from "node:assert/strict";
import test from "node:test";
import { bringIntoView, eventually, LAPTOP, PHONE, visit } from "./helpers.mjs";

const TIERS = ["Title", "Associate", "Platinum", "Gold", "Silver", "Bronze"];

const poster = (page, name) => page.getByRole("main").getByRole("link", { name: new RegExp(`^${name}`) });
const PRICE = /₹[\d.]+[KL]/;

for (const [size, device] of Object.entries({ laptop: LAPTOP, phone: PHONE })) {
  test(`each poster leads to its tier, at the same price, on a ${size}`, visit({ at: "/sponsors", device }, async (page) => {
    for (const name of TIERS) {
      await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
      const price = (await poster(page, name).innerText()).match(PRICE)?.[0];
      assert.ok(price, `the ${name} poster shows a price`);
      // The posters sway all the time, so press where this one is now.
      await bringIntoView(poster(page, name));
      const box = await poster(page, name).boundingBox();
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);

      const heading = page.getByRole("heading", { level: 2, name, exact: true });
      await eventually(
        () =>
          heading.evaluate((element) => {
            const { top, bottom } = element.getBoundingClientRect();
            const isSeen = element.checkVisibility({ opacityProperty: true, visibilityProperty: true });
            return isSeen && top >= 0 && bottom <= innerHeight;
          }),
        `the ${name} tier did not come into view`,
      );
      const tier = page.getByRole("listitem").filter({ has: heading });
      assert.ok((await tier.innerText()).includes(price), `the ${name} tier also says ${price}`);
    }
  }));
}

test("the sponsorship contact can be called", visit({ at: "/sponsors" }, async (page) => {
  const phone = page.getByRole("main").getByRole("link", { name: /^\+91/ });
  await phone.click({ trial: true });
  const shown = (await phone.innerText()).replaceAll(/\s/g, "");
  assert.equal(await phone.getAttribute("href"), `tel:${shown}`);
}));
