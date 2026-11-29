#!/usr/bin/env node
// Niceplace local preview (PLAN-092 F7.T0). Serves a folder pulled with
// `pull_site` on http://localhost:2323 (the next free port when taken),
// reloads the browser when a file changes, fills <np-include> from the
// local `parts/` folder, and sends Niceplace's own addresses (/np/*,
// /api/public/v1/*) to the creator's site, so the SDK and the data tags show
// her real courses, offers and communities, as on Niceplace.
//
//   node np-dev.mjs [folder] [--site https://her-site.niceplace.app] [--port 2323]
//
// No dependencies: Node 18 or newer. Nothing is uploaded: when she says so,
// her agent sends the changes with push_site.
import { existsSync, readFileSync, statSync, watch } from "node:fs";
import { createServer, request as httpRequest } from "node:http";
import { request as httpsRequest } from "node:https";
import { extname, join, normalize, resolve, sep } from "node:path";

const args = process.argv.slice(2);
const option = (name) => {
	const index = args.indexOf(`--${name}`);
	return index >= 0 ? args[index + 1] : undefined;
};
const positional = args.filter(
	(value, index) =>
		!value.startsWith("--") && !args[index - 1]?.startsWith("--"),
);
const ROOT = resolve(positional[0] ?? ".");
const FIRST_PORT = Number(option("port") ?? 2323);

const readManifest = () => {
	const file = join(ROOT, "site.json");
	if (!existsSync(file)) return null;
	try {
		return JSON.parse(readFileSync(file, "utf8"));
	} catch {
		return null;
	}
};

const SITE = (option("site") ?? readManifest()?.site ?? "").replace(/\/+$/, "");
if (!SITE) {
	console.error(
		"np-dev: say which site to read data from: --site https://her-site, or keep the site.json that pull_site wrote in the folder.",
	);
	process.exit(1);
}

const TYPES = {
	".html": "text/html; charset=utf-8",
	".htm": "text/html; charset=utf-8",
	".css": "text/css; charset=utf-8",
	".js": "text/javascript; charset=utf-8",
	".mjs": "text/javascript; charset=utf-8",
	".json": "application/json; charset=utf-8",
	".svg": "image/svg+xml",
	".png": "image/png",
	".jpg": "image/jpeg",
	".jpeg": "image/jpeg",
	".gif": "image/gif",
	".webp": "image/webp",
	".avif": "image/avif",
	".ico": "image/x-icon",
	".woff": "font/woff",
	".woff2": "font/woff2",
	".ttf": "font/ttf",
	".otf": "font/otf",
	".mp4": "video/mp4",
	".webm": "video/webm",
	".mp3": "audio/mpeg",
	".pdf": "application/pdf",
	".txt": "text/plain; charset=utf-8",
};

// Niceplace's addresses that answer from her site
const PROXIED = ["/np/", "/api/public/v1/", "/embed/video/"];

/** A file inside the folder, never outside it. */
const fileAt = (relativePath) => {
	const full = normalize(join(ROOT, relativePath));
	if (full !== ROOT && !full.startsWith(ROOT + sep)) return null;
	try {
		return statSync(full).isFile() ? full : null;
	} catch {
		return null;
	}
};

/** The page file an address names: the manifest first, then the folder's own names. */
const pageFileFor = (pathname) => {
	const clean = decodeURIComponent(pathname).replace(/\/+$/, "") || "/";
	const manifest = readManifest();
	const listed = manifest?.pages?.find(
		(page) =>
			(page.path || "/").replace(/\/+$/, "") === clean.replace(/\/+$/, "") ||
			(clean === "/" && page.home),
	);
	if (listed?.file) return fileAt(listed.file);
	if (clean === "/") return fileAt("index.html");
	const name = clean.replace(/^\/(p\/)?/, "");
	return (
		fileAt(name) ?? fileAt(`${name}.html`) ?? fileAt(join(name, "index.html"))
	);
};

const INCLUDE =
	/<np-include\b[^>]*\bname\s*=\s*["']([^"']+)["'][^>]*>\s*<\/np-include>/gi;
const RELOAD = `<script>(()=>{const s=new EventSource("/__np-dev/reload");s.onmessage=()=>location.reload();})();</script>`;

const htmlOf = (file) => {
	let html = readFileSync(file, "utf8");
	// shared parts she keeps in parts/<name>.html; the others the SDK brings published
	html = html.replace(INCLUDE, (whole, name) => {
		const part = fileAt(join("parts", `${name}.html`));
		return part ? readFileSync(part, "utf8") : whole;
	});
	return /<\/body>/i.test(html)
		? html.replace(/<\/body>(?![\s\S]*<\/body>)/i, `${RELOAD}</body>`)
		: html + RELOAD;
};

const clients = new Set();
let pending = null;
try {
	watch(ROOT, { recursive: true }, () => {
		clearTimeout(pending);
		pending = setTimeout(() => {
			for (const client of clients) client.write("data: reload\n\n");
		}, 120);
	});
} catch {
	console.warn(
		"np-dev: this system cannot watch folders; reload the page by hand.",
	);
}

const proxy = (req, res) => {
	const target = new URL(req.url, SITE);
	const send = target.protocol === "https:" ? httpsRequest : httpRequest;
	const headers = { ...req.headers, host: target.host };
	// her data is public: no cookies, no session, ever
	delete headers.cookie;
	delete headers.origin;
	delete headers.referer;
	const upstream = send(target, { method: req.method, headers }, (answer) => {
		const out = { ...answer.headers };
		delete out["set-cookie"];
		res.writeHead(answer.statusCode ?? 502, out);
		answer.pipe(res);
	});
	upstream.on("error", () => {
		res.writeHead(502, { "content-type": "text/plain; charset=utf-8" });
		res.end(`np-dev: ${SITE} did not answer.`);
	});
	req.pipe(upstream);
};

// Only this computer's own names: a web page elsewhere cannot point its own
// domain at 127.0.0.1 (DNS rebinding) and read the folder through it.
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);
const isLocalHost = (host) =>
	// machine-format: an HTTP Host header's trailing port
	LOCAL_HOSTS.has(
		String(host ?? "")
			.toLowerCase()
			.replace(/:\d+$/, ""),
	);

const server = createServer((req, res) => {
	if (!isLocalHost(req.headers.host)) {
		res.writeHead(403, { "content-type": "text/plain; charset=utf-8" });
		res.end("np-dev: open it at http://localhost.");
		return;
	}
	const url = new URL(req.url ?? "/", "http://localhost");
	if (url.pathname === "/__np-dev/reload") {
		res.writeHead(200, {
			"content-type": "text/event-stream",
			"cache-control": "no-store",
			connection: "keep-alive",
		});
		res.write(": connected\n\n");
		clients.add(res);
		req.on("close", () => clients.delete(res));
		return;
	}
	if (PROXIED.some((prefix) => url.pathname.startsWith(prefix))) {
		proxy(req, res);
		return;
	}
	const asFile =
		extname(url.pathname) && !/\.html?$/i.test(url.pathname)
			? fileAt(decodeURIComponent(url.pathname).replace(/^\/+/, ""))
			: null;
	if (asFile) {
		res.writeHead(200, {
			"content-type":
				TYPES[extname(asFile).toLowerCase()] ?? "application/octet-stream",
			"cache-control": "no-store",
		});
		res.end(readFileSync(asFile));
		return;
	}
	const page = pageFileFor(url.pathname);
	const pageName = page
		?.slice(ROOT.length + 1)
		.split(sep)
		.join("/");
	if (page && pageName !== "index.html" && url.pathname !== `/${pageName}`) {
		// her pages sit at the folder's root, so their relative references
		// (css/site.css) resolve as on Niceplace: /p/about opens about.html
		res.writeHead(302, { location: `/${pageName}${url.search}` });
		res.end();
		return;
	}
	if (page) {
		res.writeHead(200, {
			"content-type": "text/html; charset=utf-8",
			"cache-control": "no-store",
		});
		res.end(htmlOf(page));
		return;
	}
	if (!extname(url.pathname)) {
		// a Niceplace address that is not a page of the folder (/campus, a course): the real site
		res.writeHead(302, { location: `${SITE}${url.pathname}${url.search}` });
		res.end();
		return;
	}
	res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
	res.end(`np-dev: ${url.pathname} is not in ${ROOT}`);
});

const listen = (port, triesLeft) => {
	server.once("error", (error) => {
		if (error.code === "EADDRINUSE" && triesLeft > 0) {
			listen(port + 1, triesLeft - 1);
			return;
		}
		console.error(`np-dev: ${error.message}`);
		process.exit(1);
	});
	server.listen(port, "127.0.0.1", () => {
		console.log(
			`np-dev: http://localhost:${port}/  (folder ${ROOT}, data from ${SITE})`,
		);
	});
};
listen(FIRST_PORT, 20);
