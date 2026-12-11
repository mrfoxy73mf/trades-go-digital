# Features page review

Website only: `mrfoxy73mf/trades-go-digital`, route `/features` (with or without a trailing slash).

Nine short sections use the existing navy-and-gold look, semantic headings, readable text and decorative SVG icons. Features is linked from the shared header and footer and included in the public-route allowlist and sitemap. Private and archived routes keep their existing access rules.

Availability confirmed by Mark for this brief:

- Five free quote/invoice designs are included.
- Premium trade designs are Coming soon: £9.99 each, or any three for £19.99.
- All five payment options are Coming soon: PayPal, Stripe, SumUp, Square and bank transfer. The planned sign-off requirement is written in future tense.
- Company loans are a live TGD Trades feature.
- Contact calls to action use the existing contact page; no personal phone numbers.

The shared menu switches to its compact layout at 1200px to fit the additional item. Header, skip-link and footer targets were checked for a 44px minimum. The page does not add tracking, dependencies, forms or provider connections.

## Local checks

- `npm run build`: passed (including the generated Cloudflare access wrapper).
- `node --test tests/*.test.mjs`: 77 passed, including two new rendered-copy/access-wrapper checks.
- `node node_modules/typescript/bin/tsc --noEmit`: passed.
- `FEATURES_BROWSER=<installed Chromium path> node scripts/check-features-browser.mjs`: passed at 1440, 1280, 1100, 768, 390 and 320px.
- Browser checks cover nine sections, exactly two Coming soon badges, active header link, footer link, no horizontal overflow, image loading, visible 44px targets, menu open/Escape close, and keyboard Skip to content focus. Feature text contrast is at least 10.43:1 against the card background.
- Screenshots below are captured from the actual built page. Phone-sized Chromium coverage is not a test on a physical phone.
- No app repository changes, provider settings, production data changes, deployment or CI polling.

## Desktop

![Features at 1440px](screenshots/features-desktop.png)

## Phone

![Features at 390px](screenshots/features-phone.png)

## Check after merge/deployment

1. Open `/features` signed out: no password prompt; verify the page is in the sitemap.
2. Follow Features from the desktop header and phone Menu, and from the footer.
3. Check payment options and premium designs say Coming soon; company loans stays listed as live.
4. Open Get in touch and Watch the walkthrough; confirm they use the existing contact and TGD video pages.
5. Read the page on a real phone, checking text size, spacing and the menu.
