import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { ARCHIVED_PAGES, ARCHIVED_ROUTES, normalizePath, PUBLIC_ENDPOINTS, PUBLIC_PAGES } from "../src/site-routes.mjs";

test("the sitemap and access rules show the current products and supporting pages", async () => {
  const [worker, config, robots] = await Promise.all([
    readFile(new URL("../scripts/create-locked-worker.mjs", import.meta.url), "utf8"),
    readFile(new URL("../astro.config.mjs", import.meta.url), "utf8"),
    readFile(new URL("../public/robots.txt", import.meta.url), "utf8"),
  ]);

  assert.deepEqual(PUBLIC_PAGES, [
    "/", "/tgd", "/trade-systems", "/features", "/pricing", "/contact", "/support-centre", "/terms-and-conditions",
  ]);
  assert.equal(normalizePath("/tgd/"), "/tgd");
  assert.match(config, /PUBLIC_PAGES\.includes\(normalizePath/);
  assert.match(worker, /JSON\.stringify\(\[\.\.\.PUBLIC_PAGES, \.\.\.PUBLIC_ENDPOINTS\]\)/);
  assert.match(worker, /ARCHIVED_PAGES\.has\(pathname\) \|\| ARCHIVED_ROUTES\.some/);
  assert.match(worker, /url\.protocol === "http:"[\s\S]*?url\.protocol = "https:";\s*return Response\.redirect\(url, 308\);/);
  for (const path of [...PUBLIC_PAGES, ...PUBLIC_ENDPOINTS]) {
    assert.ok(!ARCHIVED_PAGES.includes(path), path);
    assert.ok(!ARCHIVED_ROUTES.some((route) => path === route || path.startsWith(route + "/")), path);
  }
  assert.ok(!PUBLIC_PAGES.includes("/support"), "subscriber support stays out of the sitemap");
  assert.ok(!PUBLIC_ENDPOINTS.includes("/api/support/admin/tickets"), "admin support stays password-gated");
  assert.match(robots, /User-agent:\s*\*/i);
  assert.match(robots, /Allow:\s*\//i);
  assert.match(robots, /Sitemap:\s*https:\/\/trades-go-digital\.co\.uk\/sitemap-index\.xml/i);
});
