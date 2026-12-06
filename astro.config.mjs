// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import cloudflare from "@astrojs/cloudflare";
import { normalizePath, PUBLIC_PAGES } from "./src/site-routes.mjs";

export default defineConfig({
	site: "https://trades-go-digital.co.uk",
	integrations: [sitemap({
		filter: (page) => PUBLIC_PAGES.includes(normalizePath(new URL(page).pathname)),
	})],
	adapter: cloudflare({ platformProxy: { enabled: true } }),
});
