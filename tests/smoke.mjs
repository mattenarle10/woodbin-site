import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import sirv from "sirv";
import { published, complete } from "../release.js";
import { chromium } from "playwright-core";

function fixture(tag) {
  const assets = ["source", "aarch64-apple-darwin", "x86_64-apple-darwin", "x86_64-unknown-linux-gnu"]
    .flatMap(platform => ["", ".sha256"].map(suffix => ({
      name: `woodbin-${tag.slice(1)}-${platform}.tar.gz${suffix}`, state: "uploaded", size: 1,
    })));
  return { tag_name: tag, prerelease: true, draft: false, published_at: "2026-12-31", assets };
}

assert.equal(published([
  fixture("v0.2.9"), fixture("v0.2.10"), { ...fixture("v1.0.0"), draft: true },
  { ...fixture("v0.3.0"), assets: [] }, fixture("v0.4.0/invalid"),
]).find(complete).tag_name, "v0.2.10");

async function checkShareImage(page) {
  const meta = name => page.locator(`meta[property="${name}"], meta[name="${name}"]`).getAttribute("content");
  const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
  assert.equal(await meta("og:url"), canonical);
  const poster = await page.locator("video").getAttribute("poster");
  const image = new URL(poster, canonical);
  assert.equal(image.origin, new URL(canonical).origin);
  assert.equal(image.protocol, "https:");
  assert.equal(await meta("og:image"), image.href);
  assert.equal(await meta("twitter:image"), image.href);
  assert.ok((await meta("og:image:alt")).trim());
  assert.equal(await meta("twitter:image:alt"), await meta("og:image:alt"));

  const size = await page.evaluate(async () => {
    const img = new Image();
    img.src = document.querySelector("video").poster;
    await img.decode();
    return [img.naturalWidth, img.naturalHeight];
  });
  assert.deepEqual(size, [Number(await meta("og:image:width")), Number(await meta("og:image:height"))]);
}

const browser = await chromium.launch({ channel: "chrome" });
const server = createServer(sirv("../public", { dev: true })).listen(0, "127.0.0.1");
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
    const update = width === 320 ? null : { tag: "v1.2.3", preview: reduced };
    await page.route("**/api/release", route => update ? route.fulfill({ json: update }) : route.abort());
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    await checkShareImage(page);
    const preview = page.locator(".release a").first();
    if (update) await page.waitForFunction(tag => document.querySelector(".release a").textContent.startsWith(tag), update.tag);
    const version = (await preview.innerText()).split(" ")[0];
    if (update) assert.equal(await preview.innerText(), update.tag + (reduced ? " preview" : ""));
    assert.match(version, /^v\d+\.\d+\.\d+$/);
    const release = "https://github.com/mattenarle10/woodbin/releases/tag/" + version;
    assert.equal(await preview.getAttribute("href"), release);
    assert.equal(await page.locator("dialog a").getAttribute("href"), release);
    assert((await page.locator("#guide dt kbd").allTextContents()).includes("i"));
    assert(await page.locator("header .brand img").evaluate(img => img.naturalWidth > 0));
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if (reduced) assert.equal(await page.evaluate(() => document.getAnimations().length), 0);

    await page.goto(url + "/?ref=demo#install");
    await page.waitForSelector("dialog[open]");
    await page.keyboard.press("Escape");
    await page.waitForURL(url + "/?ref=demo");
    await page.reload();
    assert.equal(await page.locator("dialog").isVisible(), false);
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
    await page.click(".quick .snippet");
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), "brew install mattenarle10/tap/woodbin");
    await page.goto(url + "/#ignored");
    for (const [name, line, result] of [
      ["Status", "git status --short", ""],
      ["Folders", "git status --porcelain --ignored=matching", "!! cache/"],
      ["Files", "git ls-files --others --ignored --exclude-standard", "cache/note.txt"],
    ]) {
      await page.getByRole("button", { name, exact: true }).click();
      assert.equal(await page.locator(".example [aria-pressed=true]").innerText(), name);
      assert.equal(await page.locator("samp").textContent(), result);
      await page.click(".shell .snippet");
      await page.waitForSelector(".shell .copied");
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), line);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    await page.click('#guide a[href="#install"]');
    await page.waitForSelector("dialog[open]");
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
