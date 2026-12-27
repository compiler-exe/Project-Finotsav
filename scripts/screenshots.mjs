// Usage: start the site, then `npm run screenshots -- about gallery`
// With no names, every page is captured. Set BASE_URL or CHROMIUM to override.
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const CHROMIUM = process.env.CHROMIUM ?? "/usr/bin/chromium";
const OUT = new URL("../screenshots/", import.meta.url).pathname;

const PAGES = {
  home: "/",
  events: "/events",
  timeline: "/timeline",
  about: "/about",
  gallery: "/gallery",
  sponsors: "/sponsors",
  terms: "/terms",
  privacy: "/privacy",
};
const VIEWS = [
  { width: 1920, height: 1080, scale: 1, shots: ["first", "full"] },
  { width: 1440, height: 900, scale: 1, shots: ["full"] },
  { width: 390, height: 844, scale: 3, shots: ["full"] },
];

async function loadEverything(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    for (const img of document.images) img.loading = "eager";
    await Promise.all(
      [...document.images].map((img) => img.decode().catch(() => {})),
    );
  });
}

async function findProblems(page) {
  return page.evaluate(() => {
    const problems = [...document.images]
      .filter((img) => !img.naturalWidth)
      .map((img) => `broken image ${img.src}`);
    const { scrollWidth, clientWidth } = document.documentElement;
    if (scrollWidth > clientWidth) {
      problems.push(`sideways overflow: ${scrollWidth} > ${clientWidth}`);
    }
    return problems;
  });
}

async function capture(browser, name, { width, height, scale, shots }) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: scale,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const problems = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") {
      problems.push(`${message.text()} ${message.location().url}`);
    }
  });

  await page.goto(BASE_URL + PAGES[name], { waitUntil: "networkidle" });
  await loadEverything(page);
  for (const shot of shots) {
    const suffix = scale > 1 ? `@${scale}x` : "";
    await page.screenshot({
      path: `${OUT}${name}-${width}-${shot}${suffix}.png`,
      fullPage: shot === "full",
    });
  }
  problems.push(...(await findProblems(page)));
  await context.close();
  return problems.map((problem) => `${name} ${width}: ${problem}`);
}

const requested = process.argv.slice(2);
const names = requested.length ? requested : Object.keys(PAGES);
const unknown = names.filter((name) => !(name in PAGES));
if (unknown.length) throw new Error(`Unknown page: ${unknown.join(", ")}`);

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: CHROMIUM });
const problems = [];
for (const name of names) {
  const results = await Promise.all(
    VIEWS.map((view) => capture(browser, name, view)),
  );
  problems.push(...results.flat());
}
await browser.close();

console.log(problems.length ? problems.join("\n") : "No problems found");
process.exitCode = problems.length ? 1 : 0;
