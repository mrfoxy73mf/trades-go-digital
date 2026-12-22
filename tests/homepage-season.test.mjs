import assert from "node:assert/strict";
import test from "node:test";
import { getHomepageSeason } from "../src/lib/homepage-season.mjs";

test("the Christmas theme has an exact start and lasts until the end of New Year's Eve in the UK", () => {
  const start = Date.parse("2026-12-22T00:00:00Z");
  const newYear = Date.parse("2027-01-01T00:00:00Z");
  assert.deepEqual(getHomepageSeason(start - 1), { theme: null, nextChange: start });
  assert.deepEqual(getHomepageSeason(start), { theme: "christmas", nextChange: newYear });
  assert.deepEqual(getHomepageSeason(newYear - 1), { theme: "christmas", nextChange: newYear });
});

test("midnight in the UK switches every time zone to New Year, which finishes after 7 January", () => {
  const midnight = Date.parse("2026-12-31T19:00:00-05:00");
  const end = Date.parse("2027-01-08T00:00:00Z");
  assert.deepEqual(getHomepageSeason(midnight), { theme: "new-year", nextChange: end });
  assert.deepEqual(getHomepageSeason(end - 1), { theme: "new-year", nextChange: end });
  assert.deepEqual(getHomepageSeason(end), { theme: null, nextChange: null });
});
