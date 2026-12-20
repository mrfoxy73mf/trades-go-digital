import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { ASSISTANT_STATUSES, getAssistantFeatures } from "../src/lib/assistant-features.mjs";

// Run after npm run build: checks rendered content and the real generated access wrapper.
test("built Features copy separates live tools from upcoming assistants", async () => {
  const html = await readFile(new URL("../dist/features/index.html", import.meta.url), "utf8");
  const sections = [...html.matchAll(/<section[^>]*data-feature="([^"]+)"[\s\S]*?<\/section>/g)];
  assert.equal(sections.length, 10);
  for (const [, id] of sections) {
    const section = sections.find(s => s[1] === id)[0];
    assert.equal(section.includes('class="status"'), ["mate", "ai-receptionist"].includes(id), id);
    assert.match(section, /aria-hidden="true"[\s\S]*?<svg/);
  }
  assert.match(html, /5 free designs/);
  assert.ok(!html.includes('data-feature="premium-designs"'));
  assert.ok(!html.includes("£9.99") && !html.includes("£19.99"));
  assert.match(html, /Take payments through PayPal, Stripe, SumUp, Square or bank transfer/);
  assert.ok(!html.includes("Planned payment options"));
  assert.match(html, /Pay buttons appear once the job is signed off/);
  assert.match(html, /CP12, CP1, CP14, EIC, EICR and MEIWC/);
  assert.match(html, /manage company loans/);
  assert.ok(!html.includes('href="tel:'));
  assert.ok(html.includes('href="/contact/"'));
  assert.match(sections.find(s => s[1] === "mate")[0], /Coming soon[\s\S]*?You'll be able to[\s\S]*?ElevenLabs/);
  assert.match(sections.find(s => s[1] === "ai-receptionist")[0], /Planned[\s\S]*?We're working on a way/);
  assert.ok(html.indexOf('data-feature="mate"') < html.indexOf('data-feature="ai-receptionist"'));
  assert.equal([...html.matchAll(/href="\/features"/g)].length, 2, "Features in header and footer");
  const sitemap = await readFile(new URL("../dist/sitemap-0.xml", import.meta.url), "utf8");
  assert.ok(sitemap.includes("https://trades-go-digital.co.uk/features/"));
});

test("assistant switches select their own label and copy without changing the other feature", () => {
  for (const status of ASSISTANT_STATUSES) {
    const changedMate = getAssistantFeatures({ mate: status });
    assert.equal(changedMate.mate.status, status);
    assert.equal(changedMate.receptionist.status, "Planned");
    const changedReceptionist = getAssistantFeatures({ receptionist: status });
    assert.equal(changedReceptionist.receptionist.status, status);
    assert.equal(changedReceptionist.mate.status, "Coming soon");
    const mate = changedMate.mate;
    assert.match(mate.extra, /optional extra[\s\S]*?ElevenLabs/);
    assert.match(mate.approval, /until you say yes/);
    assert.ok(!/£|free trial|\b20\d\d\b/.test(JSON.stringify([mate, changedReceptionist.receptionist])));
    if (status === "Available now") {
      assert.match(mate.text, /^You can/);
      assert.match(mate.home, /^You can/);
      assert.match(changedReceptionist.receptionist.text, /^Let AI/);
    } else {
      assert.match(mate.text, /You'll be able to/);
      assert.match(mate.home, /you'll be able to|You'll be able to/);
      assert.ok(!mate.text.includes("You can"));
    }
  }
  assert.throws(() => getAssistantFeatures({ mate: "tomorrow" }), /Unknown assistant feature status/);
});

test("Features is public through the built worker; private and archived pages stay protected", async () => {
  const source = await readFile(new URL("../dist/locked-worker.js", import.meta.url), "utf8");
  const stubbed = source.replace('import astroWorker from "./_worker.js/index.js";', 'const astroWorker = {fetch: async request => new Response(new URL(request.url).pathname)};');
  assert.notEqual(stubbed, source, "Only the Astro renderer is stubbed, access rules run unchanged");
  const { default: worker } = await import('data:text/javascript;base64,' + Buffer.from(stubbed).toString('base64'));
  for (const path of ["/features", "/features/"]) {
    const response = await worker.fetch(new Request('https://trades-go-digital.co.uk' + path), {SITE_PASSWORD:'disposable-test'}, {});
    assert.equal(response.status, 200);
    assert.equal(await response.text(), path);
  }
  for (const path of ["/fulfilment/orders", "/api/support/admin/tickets"]) {
    const response = await worker.fetch(new Request('https://trades-go-digital.co.uk' + path), {SITE_PASSWORD:'disposable-test'}, {});
    assert.equal(response.status, 401, path);
  }
  const archived = await worker.fetch(new Request('https://trades-go-digital.co.uk/logo-maker'), {}, {});
  assert.equal(archived.status, 404);
});
