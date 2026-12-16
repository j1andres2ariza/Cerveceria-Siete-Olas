globalThis.__nitro_main__ = import.meta.url;
import { t as HookableCore } from "./_libs/hookable.mjs";
import { a as FastResponse, n as HTTPError, r as defineLazyEventHandler, t as H3Core } from "./_libs/h3+rou3+srvx.mjs";
// #nitro-vite-setup
function lazyService(loader) {
	let promise, mod;
	return { fetch(req) {
		if (mod) return mod.fetch(req);
		if (!promise) promise = loader().then((_mod) => mod = _mod.default || _mod);
		return promise.then((mod) => mod.fetch(req));
	} };
}
var services = { ["ssr"]: lazyService(() => import("./_ssr/ssr.mjs")) };
globalThis.__nitro_vite_envs__ = services;
// #nitro/virtual/public-assets-data
var public_assets_data_default = {
	"/menu-siete-olas.pdf": {
		"type": "application/pdf",
		"etag": "\"668-ul0JDfxUO7jAMVM52wC0cUg3p6g\"",
		"mtime": "2026-07-17T15:59:38.147Z",
		"size": 1640,
		"path": "../public/menu-siete-olas.pdf"
	},
	"/robots.txt": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"17-ZZkCVrbr4BSdjt/K43J0tq8+Qq4\"",
		"mtime": "2026-07-17T15:59:42.526Z",
		"size": 23,
		"path": "../public/robots.txt"
	},
	"/assets/admin-C6CBqOuE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3809-rq9eF1F0CU8okMnBdNy4nmPB2EU\"",
		"mtime": "2026-12-16T22:32:18.033Z",
		"size": 14345,
		"path": "../public/assets/admin-C6CBqOuE.js"
	},
	"/favicon.ico": {
		"type": "image/vnd.microsoft.icon",
		"etag": "\"ee46-/eIJdtA954ZtcnojjeVjEI8Av5k\"",
		"mtime": "2026-07-27T15:20:43.185Z",
		"size": 60998,
		"path": "../public/favicon.ico"
	},
	"/assets/ArmaTuCaja-DwXmg6nL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"37c0-KvJGMLSBqK1HWV1Q5c2ckkusL3Q\"",
		"mtime": "2026-12-16T22:32:18.033Z",
		"size": 14272,
		"path": "../public/assets/ArmaTuCaja-DwXmg6nL.js"
	},
	"/assets/Arrecife-CCPk3b1u.jpg": {
		"type": "image/jpeg",
		"etag": "\"552d9-uhX3TqqM0dT+hIVJy9jfXJ9FpJk\"",
		"mtime": "2026-12-16T22:32:18.035Z",
		"size": 348889,
		"path": "../public/assets/Arrecife-CCPk3b1u.jpg"
	},
	"/assets/botella-chengue-3f9ZFLZ3.webp": {
		"type": "image/webp",
		"etag": "\"21f2e-kAZElyteayOrJd2HyuJ/DZtUny4\"",
		"mtime": "2026-12-16T22:32:18.037Z",
		"size": 139054,
		"path": "../public/assets/botella-chengue-3f9ZFLZ3.webp"
	},
	"/assets/botella-cinto-C0khdawZ.webp": {
		"type": "image/webp",
		"etag": "\"247ba-v5PIWuZHOJyH7/l5aK74AiTeQVQ\"",
		"mtime": "2026-12-16T22:32:18.038Z",
		"size": 149434,
		"path": "../public/assets/botella-cinto-C0khdawZ.webp"
	},
	"/assets/botella-granate-DwDssxby.webp": {
		"type": "image/webp",
		"etag": "\"2087c-NcRWf7vmR27r6wR1uuqbBkfWDiE\"",
		"mtime": "2026-12-16T22:32:18.039Z",
		"size": 133244,
		"path": "../public/assets/botella-granate-DwDssxby.webp"
	},
	"/assets/ambience-RW0J7wMl.jpg": {
		"type": "image/jpeg",
		"etag": "\"258d4-8QiXouA22z1hYyGQtGlHaqM5Hlg\"",
		"mtime": "2026-12-16T22:32:18.036Z",
		"size": 153812,
		"path": "../public/assets/ambience-RW0J7wMl.jpg"
	},
	"/assets/botella-gayraca-DnXf3veo.webp": {
		"type": "image/webp",
		"etag": "\"2106c-0CT21ew/qKuaCrlDPQIUo1phBXw\"",
		"mtime": "2026-12-16T22:32:18.038Z",
		"size": 135276,
		"path": "../public/assets/botella-gayraca-DnXf3veo.webp"
	},
	"/assets/botella-inca-BPK6KaIj.webp": {
		"type": "image/webp",
		"etag": "\"22a32-NiiO2vl/rS8MTEsusEtxQwlZSe4\"",
		"mtime": "2026-12-16T22:32:18.039Z",
		"size": 141874,
		"path": "../public/assets/botella-inca-BPK6KaIj.webp"
	},
	"/assets/botella-neguaje-CllUgd46.webp": {
		"type": "image/webp",
		"etag": "\"233b0-2TGRPaa0NUq9vPC2222NDnGYYv4\"",
		"mtime": "2026-12-16T22:32:18.040Z",
		"size": 144304,
		"path": "../public/assets/botella-neguaje-CllUgd46.webp"
	},
	"/assets/index-U2UZ90T_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"48c7c-BF432Qy7/0VIaPWlMZsZbReGYkg\"",
		"mtime": "2026-12-16T22:32:18.032Z",
		"size": 298108,
		"path": "../public/assets/index-U2UZ90T_.js"
	},
	"/assets/jsx-runtime-CBjpxWBT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a76b-2IKgxLWQQUuEm7Qz+zGtCxgf1Cw\"",
		"mtime": "2026-12-16T22:32:18.034Z",
		"size": 42859,
		"path": "../public/assets/jsx-runtime-CBjpxWBT.js"
	},
	"/assets/pago-B2eV7u9A.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e41-7lp5upBCwQqx4xDqoXflGkQVm7s\"",
		"mtime": "2026-12-16T22:32:18.034Z",
		"size": 3649,
		"path": "../public/assets/pago-B2eV7u9A.js"
	},
	"/assets/routes-CPMGr6ud.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b187-BUbVFVVKrRKKZuuJyEIFZS0oDBY\"",
		"mtime": "2026-12-16T22:32:18.034Z",
		"size": 45447,
		"path": "../public/assets/routes-CPMGr6ud.js"
	},
	"/assets/styles-CYq1Nxuh.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"1625d-+M7QcaHSDcYaP6n8PZ4vnA5Qvlo\"",
		"mtime": "2026-12-16T22:32:18.048Z",
		"size": 90717,
		"path": "../public/assets/styles-CYq1Nxuh.css"
	},
	"/assets/portada-siete-olas-BEgBHxsQ.webp": {
		"type": "image/webp",
		"etag": "\"7a22e-PR871cfqrT0jQmjWX/R8EWxaYdI\"",
		"mtime": "2026-12-16T22:32:18.047Z",
		"size": 500270,
		"path": "../public/assets/portada-siete-olas-BEgBHxsQ.webp"
	},
	"/assets/arroz-BSp7ZbBE.jpg": {
		"type": "image/jpeg",
		"etag": "\"114b30-HS2vyPTUlD2+sP14GzlCIBP/7Kg\"",
		"mtime": "2026-12-16T22:32:18.037Z",
		"size": 1133360,
		"path": "../public/assets/arroz-BSp7ZbBE.jpg"
	},
	"/assets/burger-DA0kyklo.jpg": {
		"type": "image/jpeg",
		"etag": "\"107180-NKDPlL8Hff2HkA5ND+GhILl0v2c\"",
		"mtime": "2026-12-16T22:32:18.040Z",
		"size": 1077632,
		"path": "../public/assets/burger-DA0kyklo.jpg"
	},
	"/assets/tienda-BG-tLa67.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"194d-VK0EMz4FkwyKkBawoxw29YTbmPo\"",
		"mtime": "2026-12-16T22:32:18.035Z",
		"size": 6477,
		"path": "../public/assets/tienda-BG-tLa67.js"
	},
	"/assets/waves-texture-CTffqUqT.jpg": {
		"type": "image/jpeg",
		"etag": "\"117d2-52JdqSt2rtAVPjReQRo0XqPqfhA\"",
		"mtime": "2026-12-16T22:32:18.048Z",
		"size": 71634,
		"path": "../public/assets/waves-texture-CTffqUqT.jpg"
	},
	"/assets/carnevip-_-fYlAFZ.jpg": {
		"type": "image/jpeg",
		"etag": "\"1b0270-1xi5ucseUA+vN+bzkUEijfGDfsM\"",
		"mtime": "2026-12-16T22:32:18.044Z",
		"size": 1770096,
		"path": "../public/assets/carnevip-_-fYlAFZ.jpg"
	},
	"/assets/logo-C6XGXCbe.png": {
		"type": "image/png",
		"etag": "\"1db859-ETxUkaA4eAF+xJq1CYC8AJqTwII\"",
		"mtime": "2026-12-16T22:32:18.045Z",
		"size": 1947737,
		"path": "../public/assets/logo-C6XGXCbe.png"
	},
	"/assets/camarones-CczbItg6.jpg": {
		"type": "image/jpeg",
		"etag": "\"1ac92d-EtqQCyUzFz0iMywzuprlIwqcf2Y\"",
		"mtime": "2026-12-16T22:32:18.043Z",
		"size": 1755437,
		"path": "../public/assets/camarones-CczbItg6.jpg"
	},
	"/assets/menu-8UL6FNTJ.jpg": {
		"type": "image/jpeg",
		"etag": "\"2c6fa8-O5w11km1Yu08yGxAsZqT1rC3YJI\"",
		"mtime": "2026-12-16T22:32:18.047Z",
		"size": 2912168,
		"path": "../public/assets/menu-8UL6FNTJ.jpg"
	}
};
// #nitro/virtual/public-assets
var publicAssetBases = {};
function isPublicAssetURL(id = "") {
	if (public_assets_data_default[id]) return true;
	for (const base in publicAssetBases) if (id.startsWith(base)) return true;
	return false;
}
// node_modules/nitro/dist/runtime/internal/route-rules.mjs
var headers = ((m) => function headersRouteRule(event) {
	for (const [key, value] of Object.entries(m.options || {})) event.res.headers.set(key, value);
});
// #nitro/virtual/routing
var findRouteRules = /* @__PURE__ */ (() => {
	const $0 = [{
		name: "headers",
		route: "/assets/**",
		handler: headers,
		options: { "cache-control": "public, max-age=31536000, immutable" }
	}];
	return (m, p) => {
		let r = [];
		if (p.charCodeAt(p.length - 1) === 47) p = p.slice(0, -1) || "/";
		let s = p.split("/");
		if (s.length > 1) {
			if (s[1] === "assets") r.unshift({
				data: $0,
				params: { "_": s.slice(2).join("/") }
			});
		}
		return r;
	};
})();
var _lazy_h0n_DA = defineLazyEventHandler(() => import("./_chunks/ssr-renderer.mjs"));
var findRoute = /* @__PURE__ */ (() => {
	const data = {
		route: "/**",
		handler: _lazy_h0n_DA
	};
	return ((_m, p) => {
		return {
			data,
			params: { "_": p.slice(1) }
		};
	});
})();
[].filter(Boolean);
// node_modules/nitro/dist/runtime/internal/error/prod.mjs
var errorHandler = (error, event) => {
	const res = defaultHandler(error, event);
	return new FastResponse(typeof res.body === "string" ? res.body : JSON.stringify(res.body, null, 2), res);
};
function defaultHandler(error, event) {
	const unhandled = error.unhandled ?? !HTTPError.isError(error);
	const { status = 500, statusText = "" } = unhandled ? {} : error;
	if (status === 404) {
		const url = event.url || new URL(event.req.url);
		const baseURL = "/";
		if (/^\/[^/]/.test(baseURL) && !url.pathname.startsWith(baseURL)) return {
			status: 302,
			headers: new Headers({ location: `${baseURL}${url.pathname.slice(1)}${url.search}` })
		};
	}
	const headers = new Headers(unhandled ? {} : error.headers);
	headers.set("content-type", "application/json; charset=utf-8");
	return {
		status,
		statusText,
		headers,
		body: {
			error: true,
			...unhandled ? {
				status,
				unhandled: true
			} : typeof error.toJSON === "function" ? error.toJSON() : {
				status,
				statusText,
				message: error.message
			}
		}
	};
}
// #nitro/virtual/error-handler
var errorHandlers = [errorHandler];
async function error_handler_default(error, event) {
	for (const handler of errorHandlers) try {
		const response = await handler(error, event, { defaultHandler });
		if (response) return response;
	} catch (error) {
		console.error(error);
	}
}
// #nitro/virtual/app
function createNitroApp() {
	const captureError = (error, errorCtx) => {
		if (errorCtx?.event) {
			const errors = errorCtx.event.req.context?.nitro?.errors;
			if (errors) errors.push({
				error,
				context: errorCtx
			});
		}
	};
	const h3App = createH3App({ onError(error, event) {
		return error_handler_default(error, event);
	} });
	let appHandler = (req) => {
		req.context ||= {};
		req.context.nitro = req.context.nitro || { errors: [] };
		return h3App.fetch(req);
	};
	return {
		fetch: appHandler,
		h3: h3App,
		hooks: void 0,
		captureError
	};
}
function createH3App(config) {
	const h3App = new H3Core(config);
	h3App["~findRoute"] = (event) => findRoute(event.req.method, event.url.pathname);
	h3App["~getMiddleware"] = (event, route) => {
		const pathname = event.url.pathname;
		const method = event.req.method;
		const middleware = [];
		const routeRules = getRouteRules(method, pathname);
		event.context.routeRules = routeRules?.routeRules;
		if (routeRules?.routeRuleMiddleware.length) middleware.push(...routeRules.routeRuleMiddleware);
		if (route?.data?.middleware?.length) middleware.push(...route.data.middleware);
		return middleware;
	};
	return h3App;
}
// node_modules/nitro/dist/runtime/internal/app.mjs
var APP_ID = "default";
function useNitroApp() {
	let instance = useNitroApp._instance;
	if (instance) return instance;
	instance = useNitroApp._instance = createNitroApp();
	globalThis.__nitro__ = globalThis.__nitro__ || {};
	globalThis.__nitro__[APP_ID] = instance;
	return instance;
}
function useNitroHooks() {
	const nitroApp = useNitroApp();
	const hooks = nitroApp.hooks;
	if (hooks) return hooks;
	return nitroApp.hooks = new HookableCore();
}
function getRouteRules(method, pathname) {
	const m = findRouteRules(method, pathname);
	if (!m?.length) return { routeRuleMiddleware: [] };
	const routeRules = {};
	for (const layer of m) for (const rule of layer.data) {
		const currentRule = routeRules[rule.name];
		if (currentRule) {
			if (rule.options === false) {
				delete routeRules[rule.name];
				continue;
			}
			if (typeof currentRule.options === "object" && typeof rule.options === "object") currentRule.options = {
				...currentRule.options,
				...rule.options
			};
			else currentRule.options = rule.options;
			currentRule.route = rule.route;
			currentRule.params = {
				...currentRule.params,
				...layer.params
			};
		} else if (rule.options !== false) routeRules[rule.name] = {
			...rule,
			params: layer.params
		};
	}
	const middleware = [];
	const orderedRules = Object.values(routeRules).sort((a, b) => (a.handler?.order || 0) - (b.handler?.order || 0));
	for (const rule of orderedRules) {
		if (rule.options === false || !rule.handler) continue;
		middleware.push(rule.handler(rule));
	}
	return {
		routeRules,
		routeRuleMiddleware: middleware
	};
}
// node_modules/nitro/dist/presets/cloudflare/runtime/_module-handler.mjs
function createHandler(hooks) {
	const nitroApp = useNitroApp();
	const nitroHooks = useNitroHooks();
	return {
		async fetch(request, env, context) {
			globalThis.__env__ = env;
			augmentReq(request, {
				env,
				context
			});
			const ctxExt = {};
			const url = new URL(request.url);
			if (hooks.fetch) {
				const res = await hooks.fetch(request, env, context, url, ctxExt);
				if (res) return res;
			}
			return await nitroApp.fetch(request);
		},
		scheduled(controller, env, context) {
			globalThis.__env__ = env;
			context.waitUntil(nitroHooks.callHook("cloudflare:scheduled", {
				controller,
				env,
				context
			}) || Promise.resolve());
		},
		email(message, env, context) {
			globalThis.__env__ = env;
			context.waitUntil(nitroHooks.callHook("cloudflare:email", {
				message,
				event: message,
				env,
				context
			}) || Promise.resolve());
		},
		queue(batch, env, context) {
			globalThis.__env__ = env;
			context.waitUntil(nitroHooks.callHook("cloudflare:queue", {
				batch,
				event: batch,
				env,
				context
			}) || Promise.resolve());
		},
		tail(traces, env, context) {
			globalThis.__env__ = env;
			context.waitUntil(nitroHooks.callHook("cloudflare:tail", {
				traces,
				env,
				context
			}) || Promise.resolve());
		},
		trace(traces, env, context) {
			globalThis.__env__ = env;
			context.waitUntil(nitroHooks.callHook("cloudflare:trace", {
				traces,
				env,
				context
			}) || Promise.resolve());
		}
	};
}
function augmentReq(cfReq, ctx) {
	const req = cfReq;
	req.ip = cfReq.headers.get("cf-connecting-ip") || void 0;
	req.runtime ??= { name: "cloudflare" };
	req.runtime.cloudflare = {
		...req.runtime.cloudflare,
		...ctx
	};
	req.waitUntil = ctx.context?.waitUntil.bind(ctx.context);
}
// node_modules/nitro/dist/presets/cloudflare/runtime/cloudflare-module.mjs
var cloudflare_module_default = createHandler({ fetch(cfRequest, env, context, url) {
	if (env.ASSETS && isPublicAssetURL(url.pathname)) return env.ASSETS.fetch(cfRequest);
} });
export { cloudflare_module_default as default };
