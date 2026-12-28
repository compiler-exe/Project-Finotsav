/**
 * Asks the live site once for every size of every picture. The host makes each
 * one when it is first wanted, which can take seconds, and then keeps it. Run
 * it after a deployment that adds pictures, so that no visitor has to wait:
 *
 *   npm run warm
 */
const SITE = process.env.SITE ?? "https://finotsav-nitr.vercel.app";
const PAGES = ["/", "/events", "/timeline", "/gallery", "/about", "/sponsors"];
const AT_ONCE = 4;
const SLOW_MS = 1000;
/** A request that hangs is dropped after this long and tried once more. */
const GIVE_UP_MS = 15_000;

const addresses = new Set();
for (const page of PAGES) {
  const response = await fetch(SITE + page);
  if (!response.ok) throw new Error(`${page} answered ${response.status}`);
  const html = (await response.text()).replaceAll("&amp;", "&");
  for (const [address] of html.matchAll(/\/_next\/image\?url=[^\s"\\]+/g)) {
    addresses.add(address);
  }
}

const queue = [...addresses];
let slow = 0;
let failed = 0;
const ask = async (address) => {
  const response = await fetch(SITE + address, {
    headers: { Accept: "image/avif,image/webp,*/*" },
    signal: AbortSignal.timeout(GIVE_UP_MS),
  });
  await response.arrayBuffer();
  return response.ok;
};
const work = async () => {
  for (let address = queue.pop(); address; address = queue.pop()) {
    const startedAt = performance.now();
    const isReady = await ask(address).catch(() => ask(address)).catch(() => false);
    if (!isReady) failed++;
    if (performance.now() - startedAt > SLOW_MS) slow++;
  }
};
await Promise.all(Array.from({ length: AT_ONCE }, work));
console.log(
  `${addresses.size - failed} of ${addresses.size} pictures ready. ${slow} took over a second, ${failed} failed.`,
);
if (failed) process.exitCode = 1;
