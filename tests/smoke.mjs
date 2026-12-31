import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import sirv from "sirv";
import { chromium } from "playwright-core";

const browser = await chromium.launch({ channel: "chrome" });
const server = createServer(sirv("..", { dev: true })).listen(0, "127.0.0.1");
try {
  await once(server, "listening");
  const url = "http://127.0.0.1:" + server.address().port;
  const probe = await fetch(url + "/assets/woodbin.mp4", { headers: { Range: "bytes=0-511" } });
  assert.equal(probe.status, 206, "Video seeking needs range requests");
  await probe.arrayBuffer();

  for (const width of [320, 390, 1440]) {
    const reduced = width === 390;
    const page = await browser.newPage({
      viewport: { width, height: 820 },
      reducedMotion: reduced ? "reduce" : "no-preference",
      permissions: ["clipboard-read", "clipboard-write"],
    });
    page.setDefaultTimeout(7000);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("response", response => {
      if (response.status() >= 400) errors.push(response.url());
    });
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    assert(await page.locator(".brand img").evaluate(img => img.naturalWidth > 0));
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if (reduced) assert.equal(await page.evaluate(() => document.getAnimations().length), 0);

    await page.click("#open");
    for (const [tool, expected] of Object.entries({
      Homebrew: "brew install mattenarle10/tap/woodbin",
      npx: "npx github:mattenarle10/woodbin",
      Cargo: "cargo install --locked --git https://github.com/mattenarle10/woodbin.git woodbin",
      Skills: "wb skills install",
    })) {
      await page.getByRole("button", { name: tool, exact: true }).click();
      assert(await page.locator("dialog").evaluate(d => d.scrollWidth <= d.clientWidth));
      await page.click(".copy");
      await page.waitForSelector(".copied");
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), expected);
    }
    await page.keyboard.press("Escape");
    await page.click("#play");
    await page.waitForFunction(() => document.querySelector("video").currentTime > 0);
    await page.click('[data-time="8"]');
    await page.waitForSelector('[data-time="8"][aria-current="step"]');
    await page.locator("summary").first().click();
    await page.waitForSelector("details[open] p");
    assert.deepEqual(errors, []);
    console.log(width + "px passed", reduced ? "with reduced motion" : "");
    await page.close();
  }
} finally {
  server.close();
  await browser.close();
}
