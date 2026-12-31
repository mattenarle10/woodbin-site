import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import release from "../release.js";

const site = "https://woodbin-site.vercel.app";
const [published] = release.published(await release.releases());
const tag = published.tag_name;
assert.ok(release.complete(published), tag + " is missing release assets");
const tap = await fetch("https://raw.githubusercontent.com/mattenarle10/homebrew-tap/main/Formula/woodbin.rb");
assert.equal(tap.status, 200);
assert.ok((await tap.text()).includes(`url "https://github.com/mattenarle10/woodbin/archive/refs/tags/${tag}.tar.gz"`), "Homebrew does not point to " + tag);

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  const metadata = page.waitForResponse(site + "/api/release", { timeout: 15000 });
  await page.goto(site + "/#install", { waitUntil: "domcontentloaded" });
  assert.deepEqual(await (await metadata).json(), { tag, preview: published.prerelease });
  const url = "https://github.com/mattenarle10/woodbin/releases/tag/" + tag;
  await page.locator(`dialog[open] a[href="${url}"]`).waitFor({ timeout: 5000 });
  const link = page.locator('.release a[href*="/releases/tag/"]');
  assert.equal(await link.getAttribute("href"), url);
  assert.equal(await link.textContent(), tag + (published.prerelease ? " preview" : ""));
  console.log(tag, "verified on GitHub, the live site and Homebrew");
} finally {
  await browser.close();
}
