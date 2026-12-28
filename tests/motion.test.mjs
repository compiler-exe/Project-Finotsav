/** The button in the header that pauses the constant animations. */
import assert from "node:assert/strict";
import test from "node:test";
import { button, eventually, link, visit, waitUntilStill } from "./helpers.mjs";

const endlessAnimations = (page) =>
  page.evaluate(
    () =>
      document.getAnimations().filter(
        (animation) =>
          animation.playState === "running" &&
          animation.effect.getComputedTiming().iterations === Infinity &&
          animation.effect.target.checkVisibility(),
      ).length,
  );

for (const path of ["/", "/events", "/sponsors", "/about"]) {
  test(`the button stops and restarts the motion on ${path}`, visit({ at: path }, async (page) => {
    await eventually(async () => (await endlessAnimations(page)) > 0, "nothing moves to begin with");
    await button(page, "Pause motion").click();
    await button(page, "Play motion").waitFor();
    await eventually(async () => (await endlessAnimations(page)) === 0, "something still moves");
    await button(page, "Play motion").click();
    await button(page, "Pause motion").waitFor();
    await eventually(async () => (await endlessAnimations(page)) > 0, "the motion did not come back");
  }));
}

test("paused, the whole home page stands still", visit({ at: "/" }, async (page) => {
  await button(page, "Pause motion").click();
  // Away from the city, which leans towards the mouse.
  await page.mouse.move(0, 0);
  await waitUntilStill(page);
}));

test("the choice is remembered in this tab, but not in a new one", visit({ at: "/events" }, async (page, { context }) => {
  await button(page, "Pause motion").click();
  await link(page, "Sponsors").click();
  await page.waitForURL("**/sponsors");
  await button(page, "Play motion").waitFor();
  await page.reload();
  await button(page, "Play motion").waitFor();
  await eventually(async () => (await endlessAnimations(page)) === 0, "it moves again after a reload");

  await button(page, "Play motion").click();
  await page.reload();
  await eventually(async () => (await endlessAnimations(page)) > 0, "it stays paused after playing");
  assert.ok(await button(page, "Pause motion").isVisible());

  await button(page, "Pause motion").click();
  const secondTab = await context.newPage();
  await secondTab.goto("/events");
  await button(secondTab, "Pause motion").waitFor();
}));

test("with reduced motion nothing moves and no button is needed", visit({ at: "/events", reducedMotion: "reduce" }, async (page) => {
  await page.waitForLoadState("networkidle");
  assert.equal(await endlessAnimations(page), 0);
  assert.equal(await button(page, "Pause motion").count(), 0);
}));
