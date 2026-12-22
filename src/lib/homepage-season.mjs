// The UK is on GMT at all three changeovers in this campaign.
const CHRISTMAS_START = Date.parse("2026-12-22T00:00:00Z");
const NEW_YEAR_START = Date.parse("2027-01-01T00:00:00Z");
const NEW_YEAR_END = Date.parse("2027-01-08T00:00:00Z");

export function getHomepageSeason(now = Date.now()) {
  if (now < CHRISTMAS_START) return { theme: null, nextChange: CHRISTMAS_START };
  if (now < NEW_YEAR_START) return { theme: "christmas", nextChange: NEW_YEAR_START };
  if (now < NEW_YEAR_END) return { theme: "new-year", nextChange: NEW_YEAR_END };
  return { theme: null, nextChange: null };
}
