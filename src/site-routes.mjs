export const PUBLIC_PAGES = [
	"/",
	"/tgd",
	"/tad-the-business",
	"/pricing",
	"/contact",
	"/support-centre",
	"/terms-and-conditions",
];

export const PUBLIC_ENDPOINTS = [
	"/support",
	"/api/enquiry",
	"/api/support/chat",
	"/api/support/tickets",
	"/favicon.svg",
	"/robots.txt",
	"/sitemap-index.xml",
	"/sitemap-0.xml",
];

export const ARCHIVED_PAGES = ["/safework"];

export const ARCHIVED_ROUTES = [
	"/business-tools",
	"/logo-maker",
	"/pdf-maker",
	"/health-and-safety",
	"/traffic-management",
	"/tgd-lettingdesk",
	"/monthly-updates",
	"/projects",
	"/api/business-tools-feedback",
	"/api/logo-payment",
	"/api/pdf-payment",
	"/api/safework/checkout",
	"/api/traffic-map",
];

export const normalizePath = (pathname) => pathname.replace(/\/+$/, "") || "/";
