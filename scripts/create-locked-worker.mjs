import { writeFileSync } from "node:fs";
import { join } from "node:path";

import { ARCHIVED_PAGES, ARCHIVED_ROUTES, PUBLIC_ENDPOINTS, PUBLIC_PAGES } from "../src/site-routes.mjs";

const workerPath = join(process.cwd(), "dist", "locked-worker.js");

const worker = String.raw`import astroWorker from "./_worker.js/index.js";

const USERNAME = "president";
const REALM = "Trades Go Digital";
const SITE_HOSTS = new Set(["trades-go-digital.co.uk", "www.trades-go-digital.co.uk"]);
const HSTS_POLICY = "max-age=86400";
const PUBLIC_EXACT_PATHS = new Set(${JSON.stringify([...PUBLIC_PAGES, ...PUBLIC_ENDPOINTS])});
const ARCHIVED_PAGES = new Set(${JSON.stringify(ARCHIVED_PAGES)});
const ARCHIVED_ROUTES = ${JSON.stringify(ARCHIVED_ROUTES)};
const PUBLIC_PATH_PREFIXES = ["/_astro/", "/images/", "/fonts/", "/videos/"];
// Only these private areas ask for the site password. Any other unknown address
// (a typo, an old link) gets the friendly "page not found" page instead of a password box.
const PRIVATE_PATH_PREFIXES = ["/api/", "/fulfilment/", "/safework/"];
const isPrivatePath = (pathname) =>
	PRIVATE_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix) || pathname === prefix.slice(0, -1));

const preventCaching = (response) => {
	const result = new Response(response.body, response);
	result.headers.set("Cache-Control", "private, no-store");
	result.headers.set("CDN-Cache-Control", "no-store");
	result.headers.set("Cloudflare-CDN-Cache-Control", "no-store");
	return result;
};

const unauthorized = () =>
	new Response("Password required.", {
		status: 401,
		headers: {
			"WWW-Authenticate": ` + "`Basic realm=\"${REALM}\", charset=\"UTF-8\"`" + `,
			"Cache-Control": "no-store",
		},
	});

const getBasicCredentials = (header) => {
	if (!header?.startsWith("Basic ")) return null;

	try {
		const decoded = atob(header.slice("Basic ".length));
		const separator = decoded.indexOf(":");
		if (separator === -1) return null;

		return {
			username: decoded.slice(0, separator),
			password: decoded.slice(separator + 1),
		};
	} catch {
		return null;
	}
};

const isAuthorized = (request, env) => {
	const password = env.SITE_PASSWORD;

	if (password) {
		const credentials = getBasicCredentials(request.headers.get("Authorization"));
		if (credentials?.username === USERNAME && credentials.password === password) {
			return true;
		}
	}

	return false;
};

// Fetch the site's /404 page and send it with a real 404 status.
const renderNotFound = async (request, env, ctx) => {
	const notFoundUrl = new URL("/404", request.url);
	const page = await astroWorker.fetch(new Request(notFoundUrl, { method: "GET", headers: { Accept: "text/html" } }), env, ctx);
	return new Response(page.body, { status: 404, headers: { "Content-Type": "text/html; charset=utf-8" } });
};

const routeRequest = async (request, env, ctx, requestPath) => {
	const pathname = requestPath.endsWith("/") ? requestPath.slice(0, -1) || "/" : requestPath;
	if (ARCHIVED_PAGES.has(pathname) || ARCHIVED_ROUTES.some((route) => pathname === route || pathname.startsWith(route + "/"))) {
		return preventCaching(new Response("Page not found.", { status: 404 }));
	}

	const isPublicRoute =
		PUBLIC_EXACT_PATHS.has(pathname) ||
		PUBLIC_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix));

	if (isPublicRoute) {
		return astroWorker.fetch(request, env, ctx);
	}

	if (!isPrivatePath(pathname)) {
		return preventCaching(await renderNotFound(request, env, ctx));
	}

	if (!isAuthorized(request, env)) {
		return preventCaching(unauthorized());
	}

	return preventCaching(await astroWorker.fetch(request, env, ctx));
};

export default {
	async fetch(request, env, ctx) {
		const url = new URL(request.url);
		const isSiteHost = SITE_HOSTS.has(url.hostname);
		if (url.protocol === "http:" && isSiteHost) {
			url.protocol = "https:";
			return Response.redirect(url, 308);
		}

		const response = await routeRequest(request, env, ctx, url.pathname);
		if (!isSiteHost || url.protocol !== "https:" || response.status === 101) return response;

		const secured = new Response(response.body, response);
		secured.headers.set("Strict-Transport-Security", HSTS_POLICY);
		return secured;
	},
};
`;

writeFileSync(workerPath, worker);
