// ../../node_modules/.bun/openapi-fetch@0.17.0/node_modules/openapi-fetch/dist/index.mjs
var PATH_PARAM_RE = /\{[^{}]+\}/g;
var supportsRequestInitExt = () => {
	return typeof process === "object" && Number.parseInt(process?.versions?.node?.substring(0, 2)) >= 18 && process.versions.undici;
};
function randomID() {
	return Math.random().toString(36).slice(2, 11);
}
function createClient(clientOptions) {
	let { baseUrl = "", Request: CustomRequest = globalThis.Request, fetch: baseFetch = globalThis.fetch, querySerializer: globalQuerySerializer, bodySerializer: globalBodySerializer, pathSerializer: globalPathSerializer, headers: baseHeaders, requestInitExt = void 0, ...baseOptions } = { ...clientOptions };
	requestInitExt = supportsRequestInitExt() ? requestInitExt : void 0;
	baseUrl = removeTrailingSlash(baseUrl);
	const globalMiddlewares = [];
	async function coreFetch(schemaPath, fetchOptions) {
		const { baseUrl: localBaseUrl, fetch = baseFetch, Request = CustomRequest, headers, params = {}, parseAs = "json", querySerializer: requestQuerySerializer, bodySerializer = globalBodySerializer ?? defaultBodySerializer, pathSerializer: requestPathSerializer, body, middleware: requestMiddlewares = [], ...init } = fetchOptions || {};
		let finalBaseUrl = baseUrl;
		if (localBaseUrl) finalBaseUrl = removeTrailingSlash(localBaseUrl) ?? baseUrl;
		let querySerializer = typeof globalQuerySerializer === "function" ? globalQuerySerializer : createQuerySerializer(globalQuerySerializer);
		if (requestQuerySerializer) querySerializer = typeof requestQuerySerializer === "function" ? requestQuerySerializer : createQuerySerializer({
			...typeof globalQuerySerializer === "object" ? globalQuerySerializer : {},
			...requestQuerySerializer
		});
		const pathSerializer = requestPathSerializer || globalPathSerializer || defaultPathSerializer;
		const serializedBody = body === void 0 ? void 0 : bodySerializer(body, mergeHeaders(baseHeaders, headers, params.header));
		const finalHeaders = mergeHeaders(serializedBody === void 0 || serializedBody instanceof FormData ? {} : { "Content-Type": "application/json" }, baseHeaders, headers, params.header);
		const finalMiddlewares = [...globalMiddlewares, ...requestMiddlewares];
		const requestInit = {
			redirect: "follow",
			...baseOptions,
			...init,
			body: serializedBody,
			headers: finalHeaders
		};
		let id;
		let options;
		let request = new Request(createFinalURL(schemaPath, {
			baseUrl: finalBaseUrl,
			params,
			querySerializer,
			pathSerializer
		}), requestInit);
		let response;
		for (const key in init) if (!(key in request)) request[key] = init[key];
		if (finalMiddlewares.length) {
			id = randomID();
			options = Object.freeze({
				baseUrl: finalBaseUrl,
				fetch,
				parseAs,
				querySerializer,
				bodySerializer,
				pathSerializer
			});
			for (const m of finalMiddlewares) if (m && typeof m === "object" && typeof m.onRequest === "function") {
				const result = await m.onRequest({
					request,
					schemaPath,
					params,
					options,
					id
				});
				if (result) {
					if (result instanceof Request) request = result;
					else if (result instanceof Response) {
						response = result;
						break;
					} else throw new Error("onRequest: must return new Request() or Response() when modifying the request");
				}
			}
		}
		if (!response) {
			try {
				response = await fetch(request, requestInitExt);
			} catch (error2) {
				let errorAfterMiddleware = error2;
				if (finalMiddlewares.length) for (let i = finalMiddlewares.length - 1; i >= 0; i--) {
					const m = finalMiddlewares[i];
					if (m && typeof m === "object" && typeof m.onError === "function") {
						const result = await m.onError({
							request,
							error: errorAfterMiddleware,
							schemaPath,
							params,
							options,
							id
						});
						if (result) {
							if (result instanceof Response) {
								errorAfterMiddleware = void 0;
								response = result;
								break;
							}
							if (result instanceof Error) {
								errorAfterMiddleware = result;
								continue;
							}
							throw new Error("onError: must return new Response() or instance of Error");
						}
					}
				}
				if (errorAfterMiddleware) throw errorAfterMiddleware;
			}
			if (finalMiddlewares.length) for (let i = finalMiddlewares.length - 1; i >= 0; i--) {
				const m = finalMiddlewares[i];
				if (m && typeof m === "object" && typeof m.onResponse === "function") {
					const result = await m.onResponse({
						request,
						response,
						schemaPath,
						params,
						options,
						id
					});
					if (result) {
						if (!(result instanceof Response)) throw new Error("onResponse: must return new Response() when modifying the response");
						response = result;
					}
				}
			}
		}
		const contentLength = response.headers.get("Content-Length");
		if (response.status === 204 || request.method === "HEAD" || contentLength === "0" && !response.headers.get("Transfer-Encoding")?.includes("chunked")) return response.ok ? {
			data: void 0,
			response
		} : {
			error: void 0,
			response
		};
		if (response.ok) {
			const getResponseData = async () => {
				if (parseAs === "stream") return response.body;
				if (parseAs === "json" && !contentLength) {
					const raw = await response.text();
					return raw ? JSON.parse(raw) : void 0;
				}
				return await response[parseAs]();
			};
			return {
				data: await getResponseData(),
				response
			};
		}
		let error = await response.text();
		try {
			error = JSON.parse(error);
		} catch {}
		return {
			error,
			response
		};
	}
	return {
		request(method, url, init) {
			return coreFetch(url, {
				...init,
				method: method.toUpperCase()
			});
		},
		/** Call a GET endpoint */
		GET(url, init) {
			return coreFetch(url, {
				...init,
				method: "GET"
			});
		},
		/** Call a PUT endpoint */
		PUT(url, init) {
			return coreFetch(url, {
				...init,
				method: "PUT"
			});
		},
		/** Call a POST endpoint */
		POST(url, init) {
			return coreFetch(url, {
				...init,
				method: "POST"
			});
		},
		/** Call a DELETE endpoint */
		DELETE(url, init) {
			return coreFetch(url, {
				...init,
				method: "DELETE"
			});
		},
		/** Call a OPTIONS endpoint */
		OPTIONS(url, init) {
			return coreFetch(url, {
				...init,
				method: "OPTIONS"
			});
		},
		/** Call a HEAD endpoint */
		HEAD(url, init) {
			return coreFetch(url, {
				...init,
				method: "HEAD"
			});
		},
		/** Call a PATCH endpoint */
		PATCH(url, init) {
			return coreFetch(url, {
				...init,
				method: "PATCH"
			});
		},
		/** Call a TRACE endpoint */
		TRACE(url, init) {
			return coreFetch(url, {
				...init,
				method: "TRACE"
			});
		},
		/** Register middleware */
		use(...middleware) {
			for (const m of middleware) {
				if (!m) continue;
				if (typeof m !== "object" || !("onRequest" in m || "onResponse" in m || "onError" in m)) throw new Error("Middleware must be an object with one of `onRequest()`, `onResponse() or `onError()`");
				globalMiddlewares.push(m);
			}
		},
		/** Unregister middleware */
		eject(...middleware) {
			for (const m of middleware) {
				const i = globalMiddlewares.indexOf(m);
				if (i !== -1) globalMiddlewares.splice(i, 1);
			}
		}
	};
}
function serializePrimitiveParam(name, value, options) {
	if (value === void 0 || value === null) return "";
	if (typeof value === "object") throw new Error("Deeply-nested arrays/objects aren’t supported. Provide your own `querySerializer()` to handle these.");
	return `${name}=${options?.allowReserved === true ? value : encodeURIComponent(value)}`;
}
function serializeObjectParam(name, value, options) {
	if (!value || typeof value !== "object") return "";
	const values = [];
	const joiner = {
		simple: ",",
		label: ".",
		matrix: ";"
	}[options.style] || "&";
	if (options.style !== "deepObject" && options.explode === false) {
		for (const k in value) values.push(k, options.allowReserved === true ? value[k] : encodeURIComponent(value[k]));
		const final2 = values.join(",");
		switch (options.style) {
			case "form": return `${name}=${final2}`;
			case "label": return `.${final2}`;
			case "matrix": return `;${name}=${final2}`;
			default: return final2;
		}
	}
	for (const k in value) {
		const finalName = options.style === "deepObject" ? `${name}[${k}]` : k;
		values.push(serializePrimitiveParam(finalName, value[k], options));
	}
	const final = values.join(joiner);
	return options.style === "label" || options.style === "matrix" ? `${joiner}${final}` : final;
}
function serializeArrayParam(name, value, options) {
	if (!Array.isArray(value)) return "";
	if (options.explode === false) {
		const joiner2 = {
			form: ",",
			spaceDelimited: "%20",
			pipeDelimited: "|"
		}[options.style] || ",";
		const final = (options.allowReserved === true ? value : value.map((v) => encodeURIComponent(v))).join(joiner2);
		switch (options.style) {
			case "simple": return final;
			case "label": return `.${final}`;
			case "matrix": return `;${name}=${final}`;
			default: return `${name}=${final}`;
		}
	}
	const joiner = {
		simple: ",",
		label: ".",
		matrix: ";"
	}[options.style] || "&";
	const values = [];
	for (const v of value) if (options.style === "simple" || options.style === "label") values.push(options.allowReserved === true ? v : encodeURIComponent(v));
	else values.push(serializePrimitiveParam(name, v, options));
	return options.style === "label" || options.style === "matrix" ? `${joiner}${values.join(joiner)}` : values.join(joiner);
}
function createQuerySerializer(options) {
	return function querySerializer(queryParams) {
		const search = [];
		if (queryParams && typeof queryParams === "object") for (const name in queryParams) {
			const value = queryParams[name];
			if (value === void 0 || value === null) continue;
			if (Array.isArray(value)) {
				if (value.length === 0) continue;
				search.push(serializeArrayParam(name, value, {
					style: "form",
					explode: true,
					...options?.array,
					allowReserved: options?.allowReserved || false
				}));
				continue;
			}
			if (typeof value === "object") {
				search.push(serializeObjectParam(name, value, {
					style: "deepObject",
					explode: true,
					...options?.object,
					allowReserved: options?.allowReserved || false
				}));
				continue;
			}
			search.push(serializePrimitiveParam(name, value, options));
		}
		return search.join("&");
	};
}
function defaultPathSerializer(pathname, pathParams) {
	let nextURL = pathname;
	for (const match of pathname.match(PATH_PARAM_RE) ?? []) {
		let name = match.substring(1, match.length - 1);
		let explode = false;
		let style = "simple";
		if (name.endsWith("*")) {
			explode = true;
			name = name.substring(0, name.length - 1);
		}
		if (name.startsWith(".")) {
			style = "label";
			name = name.substring(1);
		} else if (name.startsWith(";")) {
			style = "matrix";
			name = name.substring(1);
		}
		if (!pathParams || pathParams[name] === void 0 || pathParams[name] === null) continue;
		const value = pathParams[name];
		if (Array.isArray(value)) {
			nextURL = nextURL.replace(match, serializeArrayParam(name, value, {
				style,
				explode
			}));
			continue;
		}
		if (typeof value === "object") {
			nextURL = nextURL.replace(match, serializeObjectParam(name, value, {
				style,
				explode
			}));
			continue;
		}
		if (style === "matrix") {
			nextURL = nextURL.replace(match, `;${serializePrimitiveParam(name, value)}`);
			continue;
		}
		nextURL = nextURL.replace(match, style === "label" ? `.${encodeURIComponent(value)}` : encodeURIComponent(value));
	}
	return nextURL;
}
function defaultBodySerializer(body, headers) {
	if (body instanceof FormData) return body;
	if (headers) {
		if ((headers.get instanceof Function ? headers.get("Content-Type") ?? headers.get("content-type") : headers["Content-Type"] ?? headers["content-type"]) === "application/x-www-form-urlencoded") return new URLSearchParams(body).toString();
	}
	return JSON.stringify(body);
}
function createFinalURL(pathname, options) {
	let finalURL = `${options.baseUrl}${pathname}`;
	if (options.params?.path) finalURL = options.pathSerializer(finalURL, options.params.path);
	let search = options.querySerializer(options.params.query ?? {});
	if (search.startsWith("?")) search = search.substring(1);
	if (search) finalURL += `?${search}`;
	return finalURL;
}
function mergeHeaders(...allHeaders) {
	const finalHeaders = new Headers();
	for (const h of allHeaders) {
		if (!h || typeof h !== "object") continue;
		const iterator = h instanceof Headers ? h.entries() : Object.entries(h);
		for (const [k, v] of iterator) if (v === null) finalHeaders.delete(k);
		else if (Array.isArray(v)) for (const v2 of v) finalHeaders.append(k, v2);
		else if (v !== void 0) finalHeaders.set(k, v);
	}
	return finalHeaders;
}
function removeTrailingSlash(url) {
	if (url.endsWith("/")) return url.substring(0, url.length - 1);
	return url;
}
// ../../node_modules/.bun/@commercengine+storefront-sdk@0.17.1/node_modules/@commercengine/storefront-sdk/dist/index.mjs
/** Serialize form arrays as comma-separated values, preserving named exploded filters. */
function serializeQuery(query, explodedArrays = []) {
	return Object.entries(query).map(([key, value]) => createQuerySerializer({ array: {
		style: "form",
		explode: explodedArrays.includes(key)
	} })({ [key]: value })).filter(Boolean).join("&");
}
/**
* Debug logging utilities
*/
var DebugLogger = class {
	logger;
	constructor(logger) {
		this.logger = logger || ((level, message, data) => {
			console.log(`[${level.toUpperCase()}]`, message);
			if (data) console.log(data);
		});
	}
	/**
	* Log debug information about API request
	*/
	logRequest(request, requestBody) {
		this.logger("info", "API Request Debug Info", {
			method: request.method,
			url: request.url,
			headers: Object.fromEntries(request.headers.entries()),
			body: requestBody,
			timestamp: (/* @__PURE__ */ new Date()).toISOString()
		});
	}
	/**
	* Log debug information about API response
	*/
	async logResponse(response, responseBody) {
		this.logger("info", "API Response Debug Info", {
			url: response.url,
			status: response.status,
			statusText: response.statusText,
			ok: response.ok,
			headers: Object.fromEntries(response.headers.entries()),
			redirected: response.redirected,
			type: response.type,
			timestamp: (/* @__PURE__ */ new Date()).toISOString()
		});
		if (responseBody) this.logger("info", "API Response Data", {
			data: responseBody,
			contentType: response.headers.get("content-type"),
			contentLength: response.headers.get("content-length")
		});
	}
	/**
	* Log error information
	*/
	logError(message, error) {
		this.logger("error", message, error);
	}
	/**
	* Compatibility shim retained for older internal callers.
	* Response bodies are no longer cached by the debug logger.
	*/
	getCachedResponseText(_url) {
		return null;
	}
	/**
	* Compatibility shim retained for older internal callers.
	* Response bodies are no longer cached by the debug logger.
	*/
	clearCache() {}
	info(message, data) {
		this.logger("info", message, data);
	}
	warn(message, data) {
		this.logger("warn", message, data);
	}
	error(message, data) {
		this.logger("error", message, data);
	}
};
/**
* Extract request body for logging
*/
async function extractRequestBody(request) {
	if (request.method === "GET" || request.method === "HEAD") return null;
	try {
		const clonedRequest = request.clone();
		const contentType = request.headers.get("content-type")?.toLowerCase();
		if (contentType?.startsWith("application/json")) return await clonedRequest.json();
		else if (contentType?.startsWith("multipart/form-data")) return "[FormData - cannot display]";
		else if (contentType?.startsWith("text/")) return await clonedRequest.text();
		return "[Request body - unknown format]";
	} catch (error) {
		return "[Request body unavailable]";
	}
}
/**
* Create debug middleware for openapi-fetch (internal use)
* Enhanced version that combines original functionality with duration tracking
*/
function createDebugMiddleware(logger) {
	const debugLogger = new DebugLogger(logger);
	return {
		async onRequest({ request }) {
			request.__debugStartTime = Date.now();
			const requestBody = await extractRequestBody(request);
			debugLogger.logRequest(request, requestBody);
			return request;
		},
		async onResponse({ request, response }) {
			const startTime = request.__debugStartTime;
			const duration = startTime ? Date.now() - startTime : 0;
			const cloned = response.clone();
			let responseBody = null;
			try {
				const contentType = response.headers.get("content-type")?.toLowerCase();
				if (contentType?.startsWith("application/json")) responseBody = await cloned.json();
				else if (contentType?.startsWith("text/")) responseBody = await cloned.text();
			} catch (error) {}
			await debugLogger.logResponse(response, responseBody);
			if (duration > 0) debugLogger.info(`Request completed in ${duration}ms`, {
				url: request.url,
				method: request.method
			});
			return response;
		},
		async onError({ error, request }) {
			debugLogger.logError("API Request Failed", {
				error: {
					name: error instanceof Error ? error.name : "Unknown",
					message: error instanceof Error ? error.message : String(error),
					stack: error instanceof Error ? error.stack : void 0
				},
				request: {
					method: request.method,
					url: request.url,
					headers: Object.fromEntries(request.headers.entries())
				},
				timestamp: (/* @__PURE__ */ new Date()).toISOString()
			});
			throw error;
		}
	};
}
/**
* Timeout middleware for Commerce Engine SDKs
*/
/**
* Create timeout middleware for openapi-fetch
* Adds configurable request timeout functionality
* 
* @param timeoutMs - Timeout duration in milliseconds
* @returns Middleware object with onRequest handler
*/
function createTimeoutMiddleware(timeoutMs) {
	const timeouts = /* @__PURE__ */ new WeakMap();
	const clearRequestTimeout = (signal) => {
		const timeoutId = timeouts.get(signal);
		if (timeoutId) {
			clearTimeout(timeoutId);
			timeouts.delete(signal);
		}
	};
	return {
		onRequest: async ({ request }) => {
			const controller = new AbortController();
			const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
			if (request.signal) request.signal.addEventListener("abort", () => controller.abort(), { once: true });
			const newRequest = new Request(request, { signal: controller.signal });
			timeouts.set(newRequest.signal, timeoutId);
			controller.signal.addEventListener("abort", () => clearRequestTimeout(newRequest.signal), { once: true });
			return newRequest;
		},
		onResponse: async ({ request, response }) => {
			clearRequestTimeout(request.signal);
			return response;
		},
		onError: async ({ request, error }) => {
			clearRequestTimeout(request.signal);
			throw error;
		}
	};
}
/**
* Transform headers using a transformation mapping
* Headers not in the transformation map are passed through unchanged
*
* @param headers - Headers object with original names
* @param transformations - Mapping of original names to transformed names
* @returns Headers object with transformed names
*/
function transformHeaders(headers, transformations) {
	const transformed = {};
	for (const [key, value] of Object.entries(headers)) if (value !== void 0) {
		const headerName = transformations[key] || key;
		transformed[headerName] = value;
	}
	return transformed;
}
/**
* Merge headers with transformation support
* Transforms default headers, then merges with method headers
*
* @param defaultHeaders - Default headers from SDK configuration
* @param methodHeaders - Headers passed to the specific method call
* @param transformations - Mapping for header name transformations
* @returns Merged headers object with transformations applied
*/
function mergeAndTransformHeaders(defaultHeaders, methodHeaders, transformations) {
	const merged = {};
	if (defaultHeaders && transformations) {
		const transformedDefaults = transformHeaders(defaultHeaders, transformations);
		Object.assign(merged, transformedDefaults);
	} else if (defaultHeaders) Object.assign(merged, defaultHeaders);
	if (methodHeaders) Object.assign(merged, methodHeaders);
	Object.keys(merged).forEach((key) => {
		if (merged[key] === void 0) delete merged[key];
	});
	return merged;
}
/**
* The response's top-level `events` array, or an empty one when it has none.
*/
function eventsOf(body) {
	const events = body?.events;
	return Array.isArray(events) ? events : [];
}
/**
* Execute a request and handle the response consistently
* This provides unified error handling and response processing across all SDKs
*
* Every result carries the response's top-level `events` array as `events`
* (empty on an error, or when the response has none). Its type is declared only
* for operations whose response returns one (`E`).
*
* @param apiCall - Function that executes the API request
* @returns Promise with the API response in standardized format
*/
async function executeRequest(apiCall) {
	try {
		const { data, error, response } = await apiCall();
		if (error) return {
			data: null,
			error,
			response,
			events: []
		};
		if (data && data.content !== void 0) return {
			data: data.content,
			error: null,
			response,
			events: eventsOf(data)
		};
		return {
			data,
			error: null,
			response,
			events: eventsOf(data)
		};
	} catch (err) {
		const mockResponse = new Response(null, {
			status: 503,
			statusText: "Service Unavailable"
		});
		return {
			data: null,
			error: {
				success: false,
				code: "NETWORK_ERROR",
				message: "Network error occurred",
				error: err
			},
			response: mockResponse,
			events: []
		};
	}
}
/**
* Base API client for Commerce Engine SDKs
* Provides common functionality without token management
*/
/**
* Generic base API client that all Commerce Engine SDKs can extend
* Handles common functionality like middleware setup, request execution, and header management
* Does NOT include token management - that's SDK-specific
* 
* @template TPaths - OpenAPI paths type
* @template THeaders - Supported default headers type
*/
var BaseAPIClient = class {
	client;
	config;
	baseUrl;
	headerTransformations;
	/**
	* Create a new BaseAPIClient
	*
	* @param config - Configuration for the API client
	* @param baseUrl - The base URL for the API (must be provided by subclass)
	* @param headerTransformations - Header name transformations for this SDK
	*/
	constructor(config, baseUrl, headerTransformations = {}) {
		this.config = { ...config };
		this.headerTransformations = headerTransformations;
		this.baseUrl = baseUrl;
		this.client = createClient({
			baseUrl: this.baseUrl,
			querySerializer: (query) => serializeQuery(query)
		});
		this.setupMiddleware();
	}
	/**
	* Set up all middleware for the client
	*/
	setupMiddleware() {
		if (this.config.timeout) {
			const timeoutMiddleware = createTimeoutMiddleware(this.config.timeout);
			this.client.use(timeoutMiddleware);
		}
		if (this.config.debug) {
			const debugMiddleware = createDebugMiddleware(this.config.logger);
			this.client.use(debugMiddleware);
		}
	}
	/**
	* Get the base URL of the API
	*
	* @returns The base URL of the API
	*/
	getBaseUrl() {
		return this.baseUrl;
	}
	/**
	* Execute a request and handle the response consistently
	* This provides unified error handling and response processing
	*
	* @param apiCall - Function that executes the API request
	* @returns Promise with the API response in standardized format, with the
	* response's `events` when its operation returns them
	*/
	async executeRequest(apiCall) {
		return executeRequest(apiCall);
	}
	/**
	* Merge default headers with method-level headers
	* Method-level headers take precedence over default headers
	* Automatically applies SDK-specific header transformations
	*
	* @param methodHeaders - Headers passed to the specific method call
	* @returns Merged headers object with proper HTTP header names
	*/
	mergeHeaders(methodHeaders) {
		return mergeAndTransformHeaders(this.config.defaultHeaders, methodHeaders, this.headerTransformations);
	}
	/**
	* Set default headers for the client
	*
	* @param headers - Default headers to set
	*/
	setDefaultHeaders(headers) {
		this.config.defaultHeaders = headers;
	}
	/**
	* Get current default headers
	*
	* @returns Current default headers
	*/
	getDefaultHeaders() {
		return this.config.defaultHeaders;
	}
};
/**
* Generic URL utility functions for any SDK
*/
/**
* Extract pathname from URL
* Useful for middleware that needs to inspect request paths
*/
function getPathnameFromUrl(url) {
	try {
		return new URL(url).pathname;
	} catch {
		return url.split("?")[0] || url;
	}
}
/**
* Build base URL for Storefront API
*/
function buildStorefrontURL(config) {
	if (config.baseUrl) return config.baseUrl;
	switch (config.environment || "production") {
		case "staging": return `https://staging.api.commercengine.io/api/v1/${config.storeId}/storefront`;
		default: return `https://prod.api.commercengine.io/api/v1/${config.storeId}/storefront`;
	}
}
/**
* Shared base class for Storefront API clients.
*
* This centralizes Storefront-specific URL construction, default header
* transformations, and shared API key state while leaving auth middleware
* decisions to the public and session-specific subclasses.
*/
var StorefrontAPIClientBase = class extends BaseAPIClient {
	apiKey;
	constructor(config) {
		const baseUrl = buildStorefrontURL({
			storeId: config.storeId,
			environment: config.environment,
			baseUrl: config.baseUrl
		});
		super({
			baseUrl,
			timeout: config.timeout,
			defaultHeaders: config.defaultHeaders,
			debug: config.debug,
			logger: config.logger
		}, baseUrl, {
			customer_group_id: "x-customer-group-id",
			debug_mode: "x-debug-mode"
		});
		this.apiKey = config.apiKey;
	}
	setApiKey(apiKey) {
		this.apiKey = apiKey;
	}
	clearApiKey() {
		this.apiKey = void 0;
	}
	useMiddleware(middleware) {
		this.client.use(middleware);
	}
};
function attachSessionAuth(client, sessionManager) {
	client.useMiddleware(sessionManager.createAuthMiddleware());
}
/**
* Storefront API client that extends the generic BaseAPIClient
* Adds Commerce Engine specific authentication and token management.
*
* Session-only domain clients can extend this directly. Shared public/session
* read clients may instead extend a shared base class and call
* `attachSessionAuth()` explicitly in their concrete session wrapper.
*/
var SessionStorefrontAPIClient = class extends StorefrontAPIClientBase {
	config;
	/**
	* Create a new SessionStorefrontAPIClient
	*
	* @param config - Configuration for the API client
	*/
	constructor(config) {
		super(config);
		this.config = { ...config };
		this.setupStorefrontAuth();
	}
	/**
	* Set up Storefront-specific authentication middleware
	*/
	setupStorefrontAuth() {
		attachSessionAuth(this, this.config.sessionManager);
	}
	/**
	* Get the authorization header value
	* without creating a new session.
	*
	* @returns The Authorization header value or empty string if no token is set
	*/
	async getAuthorizationHeader() {
		return this.config.sessionManager.getAuthorizationHeader();
	}
	/**
	* Set authentication tokens
	*
	* @param accessToken - The access token (required)
	* @param refreshToken - The refresh token (optional)
	*
	* Behavior:
	* - If tokenStorage is provided: Stores tokens for automatic management
	* - If tokenStorage is not provided: Only stores access token for manual management
	*/
	async setTokens(accessToken, refreshToken) {
		await this.config.sessionManager.setTokens(accessToken, refreshToken);
	}
	/**
	* Clear all authentication tokens
	*
	* Behavior:
	* - If tokenStorage is provided: Clears both access and refresh tokens from storage
	* - If tokenStorage is not provided: Clears the manual access token
	*/
	async clearTokens() {
		await this.config.sessionManager.clearTokens();
	}
	/**
	* Set the X-Api-Key header
	*
	* @param apiKey - The API key to set
	*/
	setApiKey(apiKey) {
		super.setApiKey(apiKey);
		this.config.apiKey = apiKey;
		this.config.sessionManager.setApiKey(apiKey);
	}
	/**
	* Clear the X-Api-Key header
	*/
	clearApiKey() {
		super.clearApiKey();
		this.config.apiKey = void 0;
		this.config.sessionManager.clearApiKey();
	}
	/**
	* Resolve the current user ID from explicit parameters or the active session.
	*
	* @param explicitUserId - Optional user ID supplied by the caller
	* @returns The resolved user ID
	* @throws When no user ID is available
	*/
	async resolveCurrentUserId(explicitUserId) {
		if (explicitUserId) return explicitUserId;
		return this.config.sessionManager.ensureUserId();
	}
	/**
	* Resolve path parameters that require `user_id`.
	*
	* @param pathParams - Path parameters with an optional `user_id`
	* @returns Path parameters with a guaranteed `user_id`
	*/
	async resolveUserPathParams(pathParams) {
		return {
			...pathParams,
			user_id: await this.resolveCurrentUserId(pathParams.user_id)
		};
	}
	/**
	* Resolve query parameters that require `user_id`.
	*
	* @param queryParams - Query parameters with an optional `user_id`
	* @returns Query parameters with a guaranteed `user_id`
	*/
	async resolveUserQueryParams(queryParams) {
		return {
			...queryParams,
			user_id: await this.resolveCurrentUserId(queryParams.user_id)
		};
	}
	/**
	* Resolve the current customer ID from explicit parameters or the active session.
	*
	* @param explicitCustomerId - Optional customer ID supplied by the caller
	* @returns The resolved customer ID
	* @throws When the user is anonymous or no session can be established
	*/
	async resolveCurrentCustomerId(explicitCustomerId) {
		if (explicitCustomerId) return explicitCustomerId;
		return this.config.sessionManager.ensureCustomerId();
	}
	/**
	* Resolve path parameters that require `customer_id`.
	*
	* @param pathParams - Path parameters with an optional `customer_id`
	* @returns Path parameters with a guaranteed `customer_id`
	* @throws When the user is anonymous or no session can be established
	*/
	async resolveCustomerPathParams(pathParams) {
		return {
			...pathParams,
			customer_id: await this.resolveCurrentCustomerId(pathParams.customer_id)
		};
	}
};
/**
* Client for interacting with catalog endpoints
*/
var BaseCatalogClient = class extends StorefrontAPIClientBase {
	/**
	* List all products
	*
	* @param options - Optional query parameters
	* @param headers - Optional header parameters (customer_group_id, etc.)
	* @returns Promise with products and pagination info
	*
	* @example
	* ```typescript
	* // Basic product listing
	* const { data, error } = await sdk.catalog.listProducts();
	*
	* if (error) {
	*   console.error("Failed to list products:", error);
	*   return;
	* }
	*
	* console.log("Products found:", data.products?.length || 0);
	* console.log("Pagination:", data.pagination);
	*
	* // With filtering and pagination
	* const { data: filteredData, error: filteredError } = await sdk.catalog.listProducts({
	*   page: 1,
	*   limit: 20,
	*   sort_by: JSON.stringify({ "created_at": "desc" }),
	*   category_slug: ["electronics", "smartphones"]
	* });
	*
	* // Override customer group ID for this specific request
	* const { data: overrideData, error: overrideError } = await sdk.catalog.listProducts(
	*   {
	*     page: 1,
	*     limit: 20,
	*     sort_by: JSON.stringify({ "created_at": "desc" }),
	*     category_slug: ["electronics", "smartphones"]
	*   },
	*   {
	*     "x-customer-group-id": "01H9XYZ12345USERID" // Override default SDK config
	*   }
	* );
	*
	* if (filteredError) {
	*   console.error("Failed to get filtered products:", filteredError);
	*   return;
	* }
	*
	* filteredData.products?.forEach(product => {
	*   console.log(`Product: ${product.name} - ${product.pricing?.selling_price}`);
	* });
	* ```
	*/
	async listProducts(options, headers) {
		const mergedHeaders = this.mergeHeaders(headers);
		return this.executeRequest(() => this.client.GET("/catalog/products", { params: {
			query: options,
			header: mergedHeaders
		} }));
	}
	/**
	* List all skus
	*
	* @param options - Optional query parameters
	* @param headers - Optional header parameters (customer_group_id, etc.)
	* @returns Promise with skus and pagination info
	*
	* @example
	* ```typescript
	* // Basic SKU listing
	* const { data, error } = await sdk.catalog.listSkus();
	*
	* if (error) {
	*   console.error("Failed to list SKUs:", error);
	*   return;
	* }
	*
	* console.log("SKUs found:", data.skus?.length || 0);
	* console.log("Pagination:", data.pagination);
	*
	* // With pagination
	* const { data: skuData, error: skuError } = await sdk.catalog.listSkus({
	*   page: 1,
	*   limit: 50
	* });
	*
	* // Override customer group ID for this specific request
	* const { data: overrideData, error: overrideError } = await sdk.catalog.listSkus(
	*   {
	*     page: 1,
	*     limit: 50
	*   },
	*   {
	*     "x-customer-group-id": "01H9XYZ12345USERID" // Override default SDK config
	*   }
	* );
	*
	* if (skuError) {
	*   console.error("Failed to get SKUs:", skuError);
	*   return;
	* }
	*
	* skuData.skus?.forEach(sku => {
	*   console.log(`SKU: ${sku.sku} - Price: ${sku.pricing?.selling_price}`);
	* });
	* ```
	*/
	async listSkus(options, headers) {
		const mergedHeaders = this.mergeHeaders(headers);
		return this.executeRequest(() => this.client.GET("/catalog/skus", {
			querySerializer: (query) => serializeQuery(query, [
				"category-id",
				"category-slug",
				"category_id",
				"category_slug"
			]),
			params: {
				query: options,
				header: mergedHeaders
			}
		}));
	}
	/**
	* Get details for a specific product
	*
	* @param pathParams - The path parameters. Accepts product ID or product slug.
	* @param headers - Optional header parameters (customer_group_id, etc.)
	* @returns Promise with product details
	*
	* @example
	* ```typescript
	* // Get product by ID
	* const { data, error } = await sdk.catalog.getProductDetail(
	*   { product_id: "prod_123" }
	* );
	*
	* if (error) {
	*   console.error("Failed to get product details:", error);
	*   return;
	* }
	*
	* console.log("Product:", data.product.name);
	* console.log("Price:", data.product.pricing?.selling_price);
	* console.log("Description:", data.product.short_description);
	*
	* // Get product by slug (also accepted in place of product_id)
	* const { data: slugData, error: slugError } = await sdk.catalog.getProductDetail({
	*   product_id: "detox-candy"
	* });
	*
	* // Override customer group ID for this specific request
	* const { data: overrideData, error: overrideError } = await sdk.catalog.getProductDetail(
	*   { product_id: "detox-candy" },
	*   undefined,
	*   {
	*     "x-customer-group-id": "premium_customers" // Override default SDK config
	*   }
	* );
	*
	* if (slugError) {
	*   console.error("Failed to get product by slug:", slugError);
	*   return;
	* }
	*
	* console.log("Product with custom pricing:", slugData.product.pricing?.selling_price);
	* ```
	*/
	async getProductDetail(pathParams, options, headers) {
		const mergedHeaders = this.mergeHeaders(headers);
		return this.executeRequest(() => this.client.GET("/catalog/products/{product_id}", { params: {
			path: pathParams,
			query: options,
			header: mergedHeaders
		} }));
	}
	/**
	* List all variants for a specific product
	*
	* @param pathParams - The path parameters. Accepts product ID or product slug.
	* @param headers - Optional header parameters (customer_group_id, etc.)
	* @returns Promise with product variants and pagination info
	*
	* @example
	* ```typescript
	* // By product ID
	* const { data, error } = await sdk.catalog.listProductVariants(
	*   { product_id: "prod_123" }
	* );
	*
	* if (error) {
	*   console.error("Failed to list product variants:", error);
	*   return;
	* }
	*
	* console.log("Variants found:", data.variants?.length || 0);
	*
	* data.variants?.forEach(variant => {
	*   console.log(`Variant: ${variant.name} - SKU: ${variant.sku} - Price: ${variant.pricing?.selling_price}`);
	* });
	*
	* // By product slug (also accepted in place of product_id)
	* const { data: slugData, error: slugError } = await sdk.catalog.listProductVariants(
	*   { product_id: "detox-candy" }
	* );
	*
	* // Override customer group ID for this specific request
	* const { data: overrideData, error: overrideError } = await sdk.catalog.listProductVariants(
	*   { product_id: "prod_123" },
	*   undefined,
	*   {
	*     "x-customer-group-id": "wholesale_customers" // Override default SDK config
	*   }
	* );
	* ```
	*/
	async listProductVariants(pathParams, options, headers) {
		const mergedHeaders = this.mergeHeaders(headers);
		return this.executeRequest(() => this.client.GET("/catalog/products/{product_id}/variants", { params: {
			path: pathParams,
			query: options,
			header: mergedHeaders
		} }));
	}
	/**
	* Get details for a specific product variant
	*
	* @param pathParams - The path parameters. Accepts product ID or slug for product_id, and variant ID or slug for variant_id.
	* @param headers - Optional header parameters (customer_group_id, etc.)
	* @returns Promise with variant details
	*
	* @example
	* ```typescript
	* // By product ID and variant ID
	* const { data, error } = await sdk.catalog.getVariantDetail(
	*   {
	*     product_id: "prod_123",
	*     variant_id: "var_456"
	*   }
	* );
	*
	* if (error) {
	*   console.error("Failed to get variant details:", error);
	*   return;
	* }
	*
	* console.log("Variant:", data.variant.name);
	* console.log("SKU:", data.variant.sku);
	* console.log("Price:", data.variant.pricing?.selling_price);
	* console.log("Stock available:", data.variant.stock_available);
	*
	* // By product slug and variant slug (also accepted in place of IDs)
	* const { data: slugData, error: slugError } = await sdk.catalog.getVariantDetail(
	*   {
	*     product_id: "detox-candy",
	*     variant_id: "detox-candy-100g"
	*   }
	* );
	* ```
	*/
	async getVariantDetail(pathParams, options, headers) {
		const mergedHeaders = this.mergeHeaders(headers);
		return this.executeRequest(() => this.client.GET("/catalog/products/{product_id}/variants/{variant_id}", { params: {
			path: pathParams,
			query: options,
			header: mergedHeaders
		} }));
	}
	/**
	* List all product categories
	*
	* @param options - Optional query parameters
	* @returns Promise with categories and pagination info
	*
	* @example
	* ```typescript
	* // Basic category listing
	* const { data, error } = await sdk.catalog.listCategories();
	*
	* if (error) {
	*   console.error("Failed to list categories:", error);
	*   return;
	* }
	*
	* console.log("Categories found:", data.categories?.length || 0);
	*
	* data.categories?.forEach(category => {
	*   console.log(`Category: ${category.name} - ${category.description}`);
	* });
	*
	* // With pagination
	* const { data: catData, error: catError } = await sdk.catalog.listCategories({
	*   page: 1,
	*   limit: 10
	* });
	* ```
	*/
	async listCategories(options) {
		return this.executeRequest(() => this.client.GET("/catalog/categories", { params: { query: options } }));
	}
	/**
	* List all reviews for a specific product
	*
	* @param pathParams - The path parameters (product ID)
	* @param queryParams - Optional query parameters
	* @returns Promise with product reviews and pagination info
	*
	* @example
	* ```typescript
	* const { data, error } = await sdk.catalog.listProductReviews(
	*   { product_id: "prod_123" }
	* );
	*
	* if (error) {
	*   console.error("Failed to list product reviews:", error);
	*   return;
	* }
	*
	* console.log("Reviews found:", data.reviews?.length || 0);
	*
	* data.reviews?.forEach(review => {
	*   console.log(`Review by ${review.name}: ${review.rating}/5`);
	*   console.log("Review text:", review.review_text);
	* });
	*
	* // With pagination
	* const { data: reviewData, error: reviewError } = await sdk.catalog.listProductReviews(
	*   { product_id: "prod_123" },
	*   {
	*     page: 1,
	*     limit: 5
	*   }
	* );
	* ```
	*/
	async listProductReviews(pathParams, queryParams) {
		return this.executeRequest(() => this.client.GET("/catalog/products/{product_id}/reviews", { params: {
			path: pathParams,
			query: queryParams
		} }));
	}
	/**
	* Search for products
	*
	* @param searchData - The search query, filters, sort, and pagination options
	* @param headers - Optional header parameters (customer_group_id, etc.)
	* @returns Promise with search results including SKUs, facet distribution, facet stats, and pagination
	*
	* @example
	* ```typescript
	* // Basic search
	* const { data, error } = await sdk.catalog.searchProducts({
	*   query: "smartphone",
	*   page: 1,
	*   limit: 20
	* });
	*
	* if (error) {
	*   console.error("Failed to search products:", error);
	*   return;
	* }
	*
	* console.log("Search results:", data.skus?.length || 0, "products found");
	* console.log("Facet distribution:", data.facet_distribution);
	* console.log("Facet stats:", data.facet_stats);
	* console.log("Pagination:", data.pagination);
	*
	* data.skus?.forEach(sku => {
	*   console.log(`Found: ${sku.product_name} - ${sku.pricing?.selling_price}`);
	* });
	*
	* // With filter (string expression — Meilisearch syntax)
	* const { data: filtered, error: filteredError } = await sdk.catalog.searchProducts({
	*   query: "laptop",
	*   filter: "pricing.selling_price 500 TO 2000 AND product_type = physical",
	*   sort: ["pricing.selling_price:asc"],
	*   facets: ["product_type", "categories.name", "tags"],
	*   page: 1,
	*   limit: 10
	* });
	*
	* // With filter (array of conditions — combined with AND)
	* const { data: arrayFiltered, error: arrayError } = await sdk.catalog.searchProducts({
	*   query: "shoes",
	*   filter: ["product_type = physical", "rating >= 4", "stock_available > 0"],
	*   sort: ["rating:desc"],
	*   facets: ["*"],
	*   page: 1,
	*   limit: 25
	* });
	*
	* // With filter (nested arrays — inner arrays use OR, outer uses AND)
	* const { data: nestedFiltered, error: nestedError } = await sdk.catalog.searchProducts({
	*   query: "headphones",
	*   filter: [
	*     "pricing.selling_price 50 TO 300",
	*     ["product_type = physical", "product_type = bundle"]
	*   ],
	*   page: 1,
	*   limit: 25
	* });
	*
	* // Override customer group ID for this specific request
	* const { data: overrideData, error: overrideError } = await sdk.catalog.searchProducts(
	*   {
	*     query: "laptop",
	*     filter: "categories.name = computers",
	*     page: 1,
	*     limit: 20
	*   },
	*   {
	*     "x-customer-group-id": "01H9XYZ12345USERID" // Override default SDK config
	*   }
	* );
	* ```
	*/
	async searchProducts(searchData, headers) {
		const mergedHeaders = this.mergeHeaders(headers);
		return this.executeRequest(() => this.client.POST("/catalog/products/search", {
			params: { header: mergedHeaders },
			body: searchData
		}));
	}
	/**
	* List cross-sell products
	*
	* @param options - Optional query parameters for filtering and pagination
	* @param headers - Optional header parameters (customer_group_id, etc.)
	* @returns Promise with cross-sell products
	* @example
	* ```typescript
	* // Basic usage - get cross-sell products for cart items
	* const { data, error } = await sdk.catalog.listCrossSellProducts({
	*   product_id: ["prod_01H9XYZ12345ABCDE", "prod_01H9ABC67890FGHIJ"]
	* });
	*
	* // Advanced usage with pagination
	* const { data, error } = await sdk.catalog.listCrossSellProducts({
	*   product_id: ["prod_01H9XYZ12345ABCDE"],
	*   page: 1,
	*   limit: 10
	* });
	*
	* // Override customer group ID for this specific request
	* const { data, error } = await sdk.catalog.listCrossSellProducts(
	*   {
	*     product_id: ["prod_01H9XYZ12345ABCDE"],
	*     page: 1,
	*     limit: 10
	*   },
	*   {
	*     "x-customer-group-id": "01H9XYZ12345USERID" // Override default SDK config
	*   }
	* );
	*
	* if (error) {
	*   console.error("Failed to get cross-sell products:", error.message);
	* } else {
	*   console.log("Cross-sell products found:", data.products.length);
	*   console.log("Pagination:", data.pagination);
	*
	*   data.products.forEach(product => {
	*     console.log(`Product: ${product.product_name} - ${product.pricing?.selling_price}`);
	*   });
	* }
	* ```
	*/
	async listCrossSellProducts(options, headers) {
		const mergedHeaders = this.mergeHeaders(headers);
		return this.executeRequest(() => this.client.GET("/catalog/products/cross-sell", { params: {
			query: options,
			header: mergedHeaders
		} }));
	}
	/**
	* List up-sell products
	*
	* @param options - Optional query parameters for filtering and pagination
	* @param headers - Optional header parameters (customer_group_id, etc.)
	* @returns Promise with up-sell products
	* @example
	* ```typescript
	* // Basic usage - get up-sell products for cart items
	* const { data, error } = await sdk.catalog.listUpSellProducts({
	*   product_id: ["prod_01H9XYZ12345ABCDE"]
	* });
	*
	* // Advanced usage with pagination
	* const { data, error } = await sdk.catalog.listUpSellProducts({
	*   product_id: ["prod_01H9XYZ12345ABCDE"],
	*   page: 1,
	*   limit: 15
	* });
	*
	* // Override customer group ID for this specific request
	* const { data, error } = await sdk.catalog.listUpSellProducts(
	*   {
	*     product_id: ["prod_01H9XYZ12345ABCDE"],
	*     page: 1,
	*     limit: 15
	*   },
	*   {
	*     "x-customer-group-id": "01H9XYZ12345USERID" // Override default SDK config
	*   }
	* );
	*
	* if (error) {
	*   console.error("Failed to get up-sell products:", error.message);
	* } else {
	*   console.log("Up-sell products found:", data.products.length);
	*   console.log("Pagination:", data.pagination);
	*
	*   data.products.forEach(product => {
	*     console.log(`Up-sell: ${product.product_name} - ${product.pricing?.selling_price}`);
	*   });
	* }
	* ```
	*/
	async listUpSellProducts(options, headers) {
		const mergedHeaders = this.mergeHeaders(headers);
		return this.executeRequest(() => this.client.GET("/catalog/products/up-sell", { params: {
			query: options,
			header: mergedHeaders
		} }));
	}
	/**
	* List similar products
	*
	* @param options - Optional query parameters for filtering and pagination
	* @param headers - Optional header parameters (customer_group_id, etc.)
	* @returns Promise with similar products
	* @example
	* ```typescript
	* // Basic usage - get similar products for a specific product
	* const { data, error } = await sdk.catalog.listSimilarProducts({
	*   product_id: ["prod_01H9XYZ12345ABCDE"]
	* });
	*
	* // Advanced usage with pagination and custom sorting
	* const { data, error } = await sdk.catalog.listSimilarProducts({
	*   product_id: ["prod_01H9XYZ12345ABCDE"],
	*   page: 1,
	*   limit: 20,
	*   sort_by: '{"relevance":"desc"}'
	* });
	*
	* // Override customer group ID for this specific request
	* const { data, error } = await sdk.catalog.listSimilarProducts(
	*   {
	*     product_id: ["prod_01H9XYZ12345ABCDE"],
	*     page: 1,
	*     limit: 20
	*   },
	*   {
	*     "x-customer-group-id": "01H9XYZ12345USERID" // Override default SDK config
	*   }
	* );
	*
	* if (error) {
	*   console.error("Failed to get similar products:", error.message);
	* } else {
	*   console.log("Similar products found:", data.products.length);
	*   console.log("Pagination:", data.pagination);
	*
	*   data.products.forEach(product => {
	*     console.log(`Similar: ${product.product_name} - ${product.pricing?.selling_price}`);
	*   });
	* }
	* ```
	*/
	async listSimilarProducts(options, headers) {
		const mergedHeaders = this.mergeHeaders(headers);
		return this.executeRequest(() => this.client.GET("/catalog/products/similar", { params: {
			query: options,
			header: mergedHeaders
		} }));
	}
};
function attachPublicAuth(client) {
	client.useMiddleware({ onRequest: async ({ request }) => {
		if (client.apiKey) request.headers.set("X-Api-Key", client.apiKey);
		return request;
	} });
}
/**
* Client for interacting with catalog endpoints
*/
var PublicCatalogClient = class extends BaseCatalogClient {
	constructor(config) {
		super(config);
		attachPublicAuth(this);
	}
};
/**
* Multipart form-data helpers for the Storefront SDK
*/
/**
* Serialize a request body object into a `FormData` instance.
*
* Binary fields are generated as `Blob | File` from OpenAPI `format: binary`. Array fields are appended once per entry under the same key,
* which is what the API expects for repeated uploads such as `images` and `videos`.
* Everything else is coerced with `String()`.
*
* @param body - Request body object to serialize
* @returns A `FormData` instance ready to be sent as `multipart/form-data`
*/
function toFormData(body) {
	const formData = new FormData();
	if (body === void 0 || body === null) return formData;
	for (const [key, value] of Object.entries(body)) {
		if (value === void 0 || value === null) continue;
		const entries = Array.isArray(value) ? value : [value];
		for (const entry of entries) {
			if (entry === void 0 || entry === null) continue;
			formData.append(key, entry instanceof Blob ? entry : String(entry));
		}
	}
	return formData;
}
/**
* Client for interacting with catalog endpoints
*/
var CatalogClient = class extends BaseCatalogClient {
	constructor(config) {
		super(config);
		attachSessionAuth(this, config.sessionManager);
	}
	/**
	* Create a product review
	*
	* @param pathParams - The path parameters (product ID)
	* @param formData - The review data including rating, comment, and optional images
	* @returns Promise with review creation response
	*
	* @example
	* ```typescript
	* const { data, error } = await sdk.catalog.createProductReview(
	*   { product_id: "prod_123" },
	*   {
	*     order_number: "ORD-001",
	*     rating: 5,
	*     review_text: "Excellent product! Highly recommended.",
	*     images: [
	*       new File(["image data"], "review1.jpg", { type: "image/jpeg" }),
	*       new File(["image data"], "review2.jpg", { type: "image/jpeg" })
	*     ]
	*   }
	* );
	*
	* if (error) {
	*   console.error("Failed to create review:", error);
	*   return;
	* }
	*
	* console.log("Review created successfully:", data.review);
	* ```
	*/
	async createProductReview(pathParams, formData) {
		return this.executeRequest(() => this.client.POST("/catalog/products/{product_id}/reviews", {
			params: { path: pathParams },
			body: formData,
			bodySerializer: (body) => toFormData(body)
		}));
	}
	/**
	* List all categories.
	* Returns a list of your product categories. The categories are returned sorted by creation date, with the most recently created categories appearing first.
	*
	* @param query - Filters and pagination
	* @returns Promise with the response content.
	* @example
	* ```typescript
	* const { data, error } = await sdk.catalog.listMarketplaceCategories({});
	* ```
	*/
	async listMarketplaceCategories(query) {
		return this.executeRequest(() => this.client.GET("/catalog/marketplace/categories", { params: { query } }));
	}
	/**
	* List all products.
	* Returns a list of your products. The products are returned sorted by creation date, with the most recently created products appearing first.
	*
	* @param query - Filters and pagination
	* @param headers - Request headers
	* @returns Promise with the response content.
	* @example
	* ```typescript
	* const { data, error } = await sdk.catalog.listMarketplaceProducts({ category_id: ["category-123"] });
	* ```
	*/
	async listMarketplaceProducts(query, headers) {
		return this.executeRequest(() => this.client.GET("/catalog/marketplace/products", { params: {
			query,
			header: this.mergeHeaders(headers)
		} }));
	}
	/**
	* Retrieve cross-sell products.
	* Retrieves the cross-sell items of the items in `item_id`. Returns only items the customer can add to the cart now: active, in stock, priced and on the customer's sales channel.
	*
	* @param query - Filters and pagination
	* @param headers - Request headers
	* @returns Promise with the response content.
	* @example
	* ```typescript
	* const { data, error } = await sdk.catalog.listMarketplaceCrossSellProducts({ item_id: ["item-123", "item-456"] });
	* ```
	*/
	async listMarketplaceCrossSellProducts(query, headers) {
		return this.executeRequest(() => this.client.GET("/catalog/marketplace/products/cross-sell", { params: {
			query,
			header: this.mergeHeaders(headers)
		} }));
	}
	/**
	* Search products.
	* Search for products matching a specific words or characters given. Search results omit `hsn_code`, `seo`, `metadata` and `shipping`. Marketplace-specific fields appear only for marketplace stores.
	*
	* @param body - Request fields
	* @param headers - Request headers
	* @returns Promise with the response content.
	* @example
	* ```typescript
	* const { data, error } = await sdk.catalog.searchMarketplaceProducts({"query": "cotton shirt"}, {});
	* ```
	*/
	async searchMarketplaceProducts(body, headers) {
		return this.executeRequest(() => this.client.POST("/catalog/marketplace/products/search", {
			params: { header: this.mergeHeaders(headers) },
			body
		}));
	}
	/**
	* Retrieve similar products.
	* Retrieves the up-sell and cross-sell items of the items in `item_id`. Returns only items the customer can add to the cart now: active, in stock, priced and on the customer's sales channel.
	*
	* @param query - Filters and pagination
	* @param headers - Request headers
	* @returns Promise with the response content.
	* @example
	* ```typescript
	* const { data, error } = await sdk.catalog.listMarketplaceSimilarProducts({ item_id: ["item-123", "item-456"] });
	* ```
	*/
	async listMarketplaceSimilarProducts(query, headers) {
		return this.executeRequest(() => this.client.GET("/catalog/marketplace/products/similar", { params: {
			query,
			header: this.mergeHeaders(headers)
		} }));
	}
	/**
	* Retrieve up-sell products.
	* Retrieves the up-sell items of the items in `item_id`. Returns only items the customer can add to the cart now: active, in stock, priced and on the customer's sales channel.
	*
	* @param query - Filters and pagination
	* @param headers - Request headers
	* @returns Promise with the response content.
	* @example
	* ```typescript
	* const { data, error } = await sdk.catalog.listMarketplaceUpSellProducts({ item_id: ["item-123", "item-456"] });
	* ```
	*/
	async listMarketplaceUpSellProducts(query, headers) {
		return this.executeRequest(() => this.client.GET("/catalog/marketplace/products/up-sell", { params: {
			query,
			header: this.mergeHeaders(headers)
		} }));
	}
	/**
	* Retrieve a product detail.
	* Retrieves the details of an existing marketplace product. Product slug is supported in place of product ID in the path. Commerce Engine returns the corresponding product information.
	*
	* @param pathParams - Resource identifiers
	* @param query - Filters and pagination
	* @param headers - Request headers
	* @returns Promise with the response content.
	* @example
	* ```typescript
	* const { data, error } = await sdk.catalog.getMarketplaceProductDetail({"product_id": "product-id-123"}, {}, {});
	* ```
	*/
	async getMarketplaceProductDetail(pathParams, query, headers) {
		return this.executeRequest(() => this.client.GET("/catalog/marketplace/products/{product_id}", { params: {
			path: pathParams,
			query,
			header: this.mergeHeaders(headers)
		} }));
	}
	/**
	* List all product reviews.
	* List of reviews for a specified product. The reviews are returned sorted by submission date, with the most recent reviews appearing first. You can filter the reviews by rating, reviewer, or date for more detailed analysis.
	*
	* @param pathParams - Resource identifiers
	* @param query - Filters and pagination
	* @returns Promise with the response content.
	* @example
	* ```typescript
	* const { data, error } = await sdk.catalog.listMarketplaceProductReviews({"product_id": "product-id-123"}, {});
	* ```
	*/
	async listMarketplaceProductReviews(pathParams, query) {
		return this.executeRequest(() => this.client.GET("/catalog/marketplace/products/{product_id}/reviews", { params: {
			path: pathParams,
			query
		} }));
	}
	/**
	* Create product review.
	* Create a product review
	*
	* @param pathParams - Resource identifiers
	* @param formData - Multipart fields and Blob or File uploads
	* @returns Promise with the response content.
	* @example
	* ```typescript
	* const { data, error } = await sdk.catalog.createMarketplaceProductReview({"product_id": "product-id-123"}, {"order_number": "ORD-001", "rating": 5, "review_text": "Excellent product"});
	* ```
	*/
	async createMarketplaceProductReview(pathParams, formData) {
		return this.executeRequest(() => this.client.POST("/catalog/marketplace/products/{product_id}/reviews", {
			params: { path: pathParams },
			body: formData,
			bodySerializer: (body) => toFormData(body)
		}));
	}
	/**
	* Retrieve product variants.
	* Retrieves the variants of an existing marketplace product. Product slug is supported in place of product ID in the path. Commerce Engine returns the corresponding product variants information.
	*
	* @param pathParams - Resource identifiers
	* @param query - Filters and pagination
	* @param headers - Request headers
	* @returns Promise with the response content.
	* @example
	* ```typescript
	* const { data, error } = await sdk.catalog.listMarketplaceProductVariants({"product_id": "product-id-123"}, {}, {});
	* ```
	*/
	async listMarketplaceProductVariants(pathParams, query, headers) {
		return this.executeRequest(() => this.client.GET("/catalog/marketplace/products/{product_id}/variants", { params: {
			path: pathParams,
			query,
			header: this.mergeHeaders(headers)
		} }));
	}
	/**
	* Retrieve variant detail.
	* Retrieves the details of a particular marketplace variant. Product slug is supported in place of product ID, and variant slug in place of variant ID, in the path.
	*
	* @param pathParams - Resource identifiers
	* @param query - Filters and pagination
	* @param headers - Request headers
	* @returns Promise with the response content.
	* @example
	* ```typescript
	* const { data, error } = await sdk.catalog.getMarketplaceVariantDetail({"product_id": "product-id-123", "variant_id": "variant-id-123"}, {}, {});
	* ```
	*/
	async getMarketplaceVariantDetail(pathParams, query, headers) {
		return this.executeRequest(() => this.client.GET("/catalog/marketplace/products/{product_id}/variants/{variant_id}", { params: {
			path: pathParams,
			query,
			header: this.mergeHeaders(headers)
		} }));
	}
	/**
	* List all SKUs.
	* Returns a list of SKUs. The SKUs are returned sorted by creation date, with the most recently created SKUs appearing first.
	*
	* @param query - Filters and pagination
	* @param headers - Request headers
	* @returns Promise with the response content.
	* @example
	* ```typescript
	* const { data, error } = await sdk.catalog.listMarketplaceSkus({ sku: ["SKU-123", "SKU-456"] });
	* ```
	*/
	async listMarketplaceSkus(query, headers) {
		return this.executeRequest(() => this.client.GET("/catalog/marketplace/skus", {
			params: {
				query,
				header: this.mergeHeaders(headers)
			},
			querySerializer: (query) => serializeQuery(query, ["category_id", "sku"])
		}));
	}
};
/**
* Client for interacting with cart endpoints
*/
var CartClient = class extends SessionStorefrontAPIClient {
	/**
	* Create a new cart
	*
	* @param payload - Object containing the items to add to the cart
	* @returns Promise with the created cart, and the `events` the request produced:
	* `Product Added` for each line it writes, and `Cart Created` only when it creates a cart
	* (none when it reuses the user's active cart)
	* @example
	* ```typescript
	* const { data, error, events } = await sdk.cart.createCart({
	*   items: [
	*     {
	*       product_id: "01H9XYZ12345ABCDE",
	*       variant_id: null,
	*       quantity: 2
	*     },
	*     {
	*       product_id: "01H9ABC67890FGHIJ",
	*       variant_id: "01H9XYZ67890KLMNO",
	*       quantity: 1
	*     }
	*   ],
	*   metadata: {
	*     "source": "web",
	*     "campaign": "summer_sale"
	*   }
	* });
	*
	* if (error) {
	*   console.error("Failed to create cart:", error.message);
	* } else {
	*   console.log("Cart created:", data.cart.id);
	*   // Forward `events` to `@commercengine/analytics` so the browser and
	*   // server copies dedupe on their server-issued `event_id`
	*   console.log("Events:", events.map((event) => event.event_id));
	* }
	* ```
	*/
	async createCart(payload) {
		return this.executeRequest(() => this.client.POST("/carts", { body: payload }));
	}
	/**
	* Get cart details - either by ID or using the stored cart ID
	*
	* @param cartId - The ID of the cart
	* @returns Promise with cart details
	* @example
	* ```typescript
	* const { data, error } = await sdk.cart.getCart({
	*   id: "01H9CART12345ABCDE"
	* });
	*
	* if (error) {
	*   console.error("Failed to get cart:", error.message);
	* } else {
	*   const cart = data.cart;
	*   console.log("Cart total:", cart.grand_total);
	*   console.log("Items count:", cart.cart_items.length);
	* }
	* ```
	*/
	async getCart(cartId) {
		return this.executeRequest(() => this.client.GET("/carts/{id}", { params: { path: cartId } }));
	}
	/**
	* Delete a cart - either by ID or using the stored cart ID
	*
	* @param cartId - The ID of the cart
	* @returns Promise that resolves when the cart is deleted, with the `events` the request produced
	* @example
	* ```typescript
	* const { data, error } = await sdk.cart.deleteCart({
	*   id: "01H9CART12345ABCDE"
	* });
	*
	* if (error) {
	*   console.error("Failed to delete cart:", error.message);
	* } else {
	*   console.log("Cart deleted:", data.message);
	* }
	* ```
	*/
	async deleteCart(cartId) {
		return this.executeRequest(() => this.client.DELETE("/carts/{id}", { params: { path: cartId } }));
	}
	/**
	* Update cart items (add, update quantity, remove)
	*
	* @param cartId - The cart id
	* @param body - The body of the request
	* @returns Promise with updated cart, and the `events` the request produced
	* (`Product Added` / `Product Removed`)
	* @example
	* ```typescript
	* // Add item to cart
	* const { data, error, events } = await sdk.cart.addDeleteCartItem(
	*   { id: "01H9CART12345ABCDE" },
	*   {
	*     product_id: "01H9XYZ12345ABCDE",
	*     variant_id: null,
	*     quantity: 3
	*   }
	* );
	*
	* if (error) {
	*   console.error("Failed to update cart:", error.message);
	* } else {
	*   console.log("Cart updated:", data.cart.cart_items.length);
	*   // Forward `events` to `@commercengine/analytics` so the browser and
	*   // server copies dedupe on their server-issued `event_id`
	*   for (const event of events) {
	*     console.log(event.event, event.event_id);
	*   }
	* }
	*
	* // Remove item from cart (set quantity to 0)
	* const { data: removeData, error: removeError } = await sdk.cart.addDeleteCartItem(
	*   { id: "01H9CART12345ABCDE" },
	*   {
	*     product_id: "01H9XYZ12345ABCDE",
	*     variant_id: null,
	*     quantity: 0
	*   }
	* );
	* ```
	*/
	async addDeleteCartItem(cartId, body) {
		return this.executeRequest(() => this.client.POST("/carts/{id}/items", {
			params: { path: cartId },
			body
		}));
	}
	async getUserCart(pathParams = {}) {
		const resolvedPathParams = await this.resolveUserPathParams(pathParams);
		return this.executeRequest(() => this.client.GET("/carts/users/{user_id}", { params: { path: resolvedPathParams } }));
	}
	async deleteUserCart(pathParams = {}) {
		const resolvedPathParams = await this.resolveUserPathParams(pathParams);
		return this.executeRequest(() => this.client.DELETE("/carts/users/{user_id}", {
			params: { path: resolvedPathParams },
			body: void 0
		}));
	}
	/**
	* Update cart addresses
	*
	* @param cartId - The ID of the cart
	* @param addressData - The address data
	* @returns Promise with updated cart, and the `events` the request produced
	* (`Checkout Started`, on every address update)
	* @example
	* ```typescript
	* // For registered users with saved addresses
	* const { data, error } = await sdk.cart.updateCartAddress(
	*   { id: "01H9CART12345ABCDE" },
	*   {
	*     billing_address_id: "01H9ADDR12345BILL",
	*     shipping_address_id: "01H9ADDR12345SHIP"
	*   }
	* );
	*
	* if (error) {
	*   console.error("Failed to update cart address:", error.message);
	* } else {
	*   console.log("Addresses updated:", data.cart);
	* }
	*
	* // For guest checkout with new addresses
	* const { data: guestData, error: guestError } = await sdk.cart.updateCartAddress(
	*   { id: "01H9CART12345ABCDE" },
	*   {
	*     billing_address: {
	*       first_name: "John",
	*       last_name: "Doe",
	*       email: "john@example.com",
	*       phone: "9876543210",
	*       country_code: "+91",
	*       address_line1: "123 Main Street",
	*       address_line2: "Apt 4B",
	*       city: "Mumbai",
	*       state: "Maharashtra",
	*       pincode: "400001",
	*       country: "India",
	*       landmark: "Near Station",
	*       tax_identification_number: null,
	*       business_name: null
	*     },
	*     shipping_address: {
	*       first_name: "John",
	*       last_name: "Doe",
	*       email: "john@example.com",
	*       phone: "9876543210",
	*       country_code: "+91",
	*       address_line1: "456 Oak Avenue",
	*       address_line2: null,
	*       city: "Pune",
	*       state: "Maharashtra",
	*       pincode: "411001",
	*       country: "India",
	*       landmark: "Near Mall",
	*       tax_identification_number: null,
	*       business_name: null
	*     }
	*   }
	* );
	* ```
	*/
	async updateCartAddress(cartId, addressData) {
		return this.executeRequest(() => this.client.POST("/carts/{id}/address", {
			params: { path: cartId },
			body: addressData
		}));
	}
	/**
	* Apply a coupon to the cart
	*
	* @param cartId - The ID of the cart
	* @param couponCode - The coupon code
	* @returns Promise with updated cart, and the `events` the request produced (`Coupon Applied`)
	* @example
	* ```typescript
	* const { data, error } = await sdk.cart.applyCoupon(
	*   { id: "01H9CART12345ABCDE" },
	*   { coupon_code: "FLAT100OFF" }
	* );
	*
	* if (error) {
	*   console.error("Failed to apply coupon:", error.message);
	* } else {
	*   console.log("Coupon applied, new total:", data.cart.grand_total);
	*   console.log("Discount amount:", data.cart.coupon_discount_amount);
	* }
	* ```
	*/
	async applyCoupon(cartId, couponCode) {
		return this.executeRequest(() => this.client.POST("/carts/{id}/coupon", {
			params: { path: cartId },
			body: couponCode
		}));
	}
	/**
	* Remove a coupon from the cart
	*
	* @param cartId - The ID of the cart
	* @returns Promise with updated cart, and the `events` the request produced (`Coupon Removed`)
	* @example
	* ```typescript
	* const { data, error } = await sdk.cart.removeCoupon({
	*   id: "01H9CART12345ABCDE"
	* });
	*
	* if (error) {
	*   console.error("Failed to remove coupon:", error.message);
	* } else {
	*   console.log("Coupon removed, new total:", data.cart.grand_total);
	* }
	* ```
	*/
	async removeCoupon(cartId) {
		return this.executeRequest(() => this.client.DELETE("/carts/{id}/coupon", {
			params: { path: cartId },
			body: void 0
		}));
	}
	/**
	* Get all available coupons
	*
	* @param headers - Optional header parameters (customer_group_id, etc.)
	* @returns Promise with all available coupons
	* @example
	* ```typescript
	* // Get all available coupons
	* const { data, error } = await sdk.cart.getAvailableCoupons();
	*
	* if (error) {
	*   console.error("Failed to get available coupons:", error.message);
	* } else {
	*   const coupons = data.coupons || [];
	*   console.log("Available coupons:", coupons.length);
	*   coupons.forEach(coupon => {
	*     console.log("Coupon:", coupon.coupon_code, "Name:", coupon.name);
	*   });
	* }
	*
	* // Override customer group ID for this specific request
	* const { data: overrideData, error: overrideError } = await sdk.cart.getAvailableCoupons({
	*   "x-customer-group-id": "01H9GROUP12345ABC" // Override default SDK config
	* });
	* ```
	*/
	async getAvailableCoupons(headers) {
		const mergedHeaders = this.mergeHeaders(headers);
		return this.executeRequest(() => this.client.GET("/carts/available-coupons", { params: { header: mergedHeaders } }));
	}
	/**
	* Get all available promotions
	*
	* @param headers - Optional header parameters (customer_group_id, etc.)
	* @returns Promise with all available promotions
	* @example
	* ```typescript
	* // Get all available promotions
	* const { data, error } = await sdk.cart.getAvailablePromotions();
	*
	* if (error) {
	*   console.error("Failed to get available promotions:", error.message);
	* } else {
	*   const promotions = data.promotions || [];
	*   console.log("Available promotions:", promotions.length);
	*   promotions.forEach(promotion => {
	*     console.log("Promotion:", promotion.name, "Type:", promotion.promotion_type);
	*   });
	* }
	*
	* // Override customer group ID for this specific request
	* const { data: overrideData, error: overrideError } = await sdk.cart.getAvailablePromotions({
	*   "x-customer-group-id": "01H9GROUP12345ABC" // Override default SDK config
	* });
	* ```
	*/
	async getAvailablePromotions(headers) {
		const mergedHeaders = this.mergeHeaders(headers);
		return this.executeRequest(() => this.client.GET("/carts/available-promotions", { params: { header: mergedHeaders } }));
	}
	/**
	* Evaluate promotions
	*
	* @param cartId - The ID of the cart
	* @returns Promise with evaluated promotions
	* @example
	* ```typescript
	* const { data, error } = await sdk.cart.evaluatePromotions({
	*   id: "01H9CART12345ABCDE"
	* });
	*
	* if (error) {
	*   console.error("Failed to evaluate promotions:", error.message);
	* } else {
	*   const applicable = data.applicable_promotions || [];
	*   const inapplicable = data.inapplicable_promotions || [];
	*
	*   console.log("Applicable promotions:", applicable.length);
	*   applicable.forEach(promo => {
	*     console.log(`- ${promo.name}: ${promo.savings_message}`);
	*   });
	*
	*   console.log("Inapplicable promotions:", inapplicable.length);
	*   inapplicable.forEach(promo => {
	*     console.log(`- ${promo.name}: ${promo.reason}`);
	*   });
	* }
	* ```
	*/
	async evaluatePromotions(cartId) {
		return this.executeRequest(() => this.client.GET("/carts/{id}/evaluate-promotions", { params: { path: cartId } }));
	}
	/**
	* Evaluate coupons
	*
	* @param cartId - The ID of the cart
	* @returns Promise with evaluated coupons
	* @example
	* ```typescript
	* const { data, error } = await sdk.cart.evaluateCoupons({
	*   id: "01H9CART12345ABCDE"
	* });
	*
	* if (error) {
	*   console.error("Failed to evaluate coupons:", error.message);
	* } else {
	*   const applicable = data.applicable_coupons || [];
	*   const inapplicable = data.inapplicable_coupons || [];
	*
	*   console.log("Applicable coupons:", applicable.length);
	*   applicable.forEach(coupon => {
	*     console.log(`- ${coupon.coupon_code?.join(", ")}: Save $${coupon.estimated_discount}`);
	*   });
	*
	*   console.log("Inapplicable coupons:", inapplicable.length);
	*   inapplicable.forEach(coupon => {
	*     console.log(`- ${coupon.coupon_code?.join(", ")}: ${coupon.reason}`);
	*   });
	* }
	* ```
	*/
	async evaluateCoupons(cartId) {
		return this.executeRequest(() => this.client.GET("/carts/{id}/evaluate-coupons", { params: { path: cartId } }));
	}
	/**
	* Redeem loyalty points
	*
	* @param cartId - The ID of the cart
	* @param points - The number of points to redeem
	* @returns Promise with updated cart
	* @example
	* ```typescript
	* const { data, error } = await sdk.cart.redeemLoyaltyPoints(
	*   { id: "01H9CART12345ABCDE" },
	*   { loyalty_point_redeemed: 500 }
	* );
	*
	* if (error) {
	*   console.error("Failed to redeem loyalty points:", error.message);
	* } else {
	*   console.log("Points redeemed, new total:", data.cart.grand_total);
	*   console.log("Points redeemed:", data.cart.loyalty_points_redeemed);
	* }
	* ```
	*/
	async redeemLoyaltyPoints(cartId, points) {
		return this.executeRequest(() => this.client.POST("/carts/{id}/loyalty-points", {
			params: { path: cartId },
			body: points
		}));
	}
	/**
	* Remove loyalty points
	*
	* @param cartId - The ID of the cart
	* @returns Promise with updated cart
	* @example
	* ```typescript
	* const { data, error } = await sdk.cart.removeLoyaltyPoints({
	*   id: "01H9CART12345ABCDE"
	* });
	*
	* if (error) {
	*   console.error("Failed to remove loyalty points:", error.message);
	* } else {
	*   console.log("Loyalty points removed, new total:", data.cart.grand_total);
	* }
	* ```
	*/
	async removeLoyaltyPoints(cartId) {
		return this.executeRequest(() => this.client.DELETE("/carts/{id}/loyalty-points", {
			params: { path: cartId },
			body: void 0
		}));
	}
	/**
	* Update fulfillment preference
	*
	* @param cartId - The ID of the cart
	* @param body - The body of the request
	* @returns Promise with updated cart
	* @example
	* ```typescript
	* // For delivery fulfillment with shipments
	* const { data, error } = await sdk.cart.updateFulfillmentPreference(
	*   { id: "01H9CART12345ABCDE" },
	*   {
	*     fulfillment_type: "delivery",
	*     shipments: [
	*       {
	*         id: "01H9SHIP12345ABCDE",
	*         shipping_provider_id: "01H9PROV12345FAST",
	*         courier_company_id: "01H9COY12345FAST" // Optional
	*       }
	*     ]
	*   }
	* );
	*
	* if (error) {
	*   console.error("Failed to update fulfillment preference:", error.message);
	* } else {
	*   console.log("Fulfillment preference updated:", data.cart.fulfillment_preference?.fulfillment_type);
	*   console.log("Shipping cost:", data.cart.shipping_amount);
	* }
	*
	* // For collect-in-store fulfillment
	* const { data: collectData, error: collectError } = await sdk.cart.updateFulfillmentPreference(
	*   { id: "01H9CART12345ABCDE" },
	*   {
	*     fulfillment_type: "collect-in-store",
	*     pickup_location_id: "01H9STORE12345ABC"
	*   }
	* );
	* ```
	*/
	async updateFulfillmentPreference(cartId, body) {
		return this.executeRequest(() => this.client.POST("/carts/{id}/fulfillment-preference", {
			params: { path: cartId },
			body
		}));
	}
	/**
	* Check fulfillment serviceability
	*
	* Checks if fulfillment (delivery or collect-in-store) is available to the specified pincode
	* based on shipping zones and inventories.
	*
	* @param body - Fulfillment check body (cart-based or items-based)
	* @returns Promise with fulfillment serviceability result
	* @example
	* ```typescript
	* // Cart-based fulfillment check
	* const { data, error } = await sdk.cart.checkPincodeDeliverability({
	*   cart_id: "cart_01H9XYZ12345ABCDE",
	*   delivery_pincode: "400001",
	*   fulfillment_type: "delivery" // or "collect-in-store"
	* });
	*
	* // Items-based fulfillment check
	* const { data, error } = await sdk.cart.checkPincodeDeliverability({
	*   delivery_pincode: "400001",
	*   items: [
	*     { product_id: "prod_123", variant_id: "var_456" },
	*     { product_id: "prod_789", variant_id: null }
	*   ],
	*   fulfillment_type: "delivery"
	* });
	*
	* if (error) {
	*   console.error("Failed to check fulfillment serviceability:", error.message);
	* } else {
	*   console.log("Serviceable:", data.is_serviceable);
	*
	*   if (!data.is_serviceable && data.unserviceable_items) {
	*     data.unserviceable_items.forEach(item => {
	*       console.log(`Unserviceable: ${item.product_name}, max available: ${item.max_available_quantity}`);
	*     });
	*   }
	* }
	* ```
	*/
	async checkPincodeDeliverability(body) {
		return this.executeRequest(() => this.client.POST("/fulfillment/serviceability", { body }));
	}
	/**
	* Get fulfillment options for an order
	*
	* @param body - Fulfillment options body containing cart_id and optional fulfillment_type
	* @returns Promise with fulfillment options including collect and delivery methods. The response contains:
	*   - `summary`: Object with `collect_available`, `deliver_available`, `recommended_fulfillment_type`, and optional `recommended_store`
	*   - `collect`: Optional array of `CollectInStore` objects for collect-in-store options
	*   - `deliver`: Optional `DeliveryOption` object with `is_serviceable` and `shipments` array. Each shipment contains `id`, `items`, and `shipping_methods` array. Shipping methods may have optional `courier_companies` for auto shipping types.
	* @example
	* ```typescript
	* const { data, error } = await sdk.cart.getFulfillmentOptions({
	*   cart_id: "cart_01H9XYZ12345ABCDE",
	*   fulfillment_type: "delivery" // optional: "delivery" | "collect-in-store"
	* });
	*
	* if (error) {
	*   console.error("Failed to get fulfillment options:", error.message);
	* } else {
	*   // Check summary information
	*   console.log("Collect available:", data.summary.collect_available);
	*   console.log("Deliver available:", data.summary.deliver_available);
	*   console.log("Recommended fulfillment type:", data.summary.recommended_fulfillment_type);
	*
	*   // Access collect options
	*   if (data.collect && data.collect.length > 0) {
	*     console.log("Available stores for collection:");
	*     data.collect.forEach(store => {
	*       console.log(`${store.name} - ${store.distance_km}km away, ETA: ${store.collect_eta_minutes} minutes`);
	*     });
	*   }
	*
	*   // Access delivery options (with shipments)
	*   if (data.deliver && data.deliver.is_serviceable) {
	*     console.log("Available shipments and shipping methods:");
	*     data.deliver.shipments.forEach(shipment => {
	*       console.log(`Shipment ${shipment.id}:`);
	*       console.log(`  Items: ${shipment.items.length}`);
	*       shipment.shipping_methods.forEach(method => {
	*         console.log(`  - ${method.name}: ${method.shipping_amount}, ${method.estimated_delivery_days} days`);
	*         // Access courier companies for auto shipping methods
	*         if (method.courier_companies) {
	*           method.courier_companies.forEach(courier => {
	*             console.log(`    Courier: ${courier.name} - ${courier.shipping_amount}, ${courier.estimated_delivery_days} days`);
	*           });
	*         }
	*       });
	*     });
	*   }
	* }
	* ```
	*/
	async getFulfillmentOptions(body) {
		return this.executeRequest(() => this.client.POST("/carts/fulfillment-options", { body }));
	}
	/**
	* Use credit balance
	*
	* @param cartId - The ID of the cart
	* @param body - The body of the request
	* @returns Promise with updated cart
	* @example
	* ```typescript
	* const { data, error } = await sdk.cart.redeemCreditBalance(
	*   { id: "01H9CART12345ABCDE" },
	*   { credit_balance_used: 250.00 }
	* );
	*
	* if (error) {
	*   console.error("Failed to redeem credit balance:", error.message);
	* } else {
	*   console.log("Credit applied, new total:", data.cart.grand_total);
	*   console.log("Credit used:", data.cart.credit_balance_used);
	* }
	* ```
	*/
	async redeemCreditBalance(cartId, body) {
		return this.executeRequest(() => this.client.POST("/carts/{id}/credit-balance", {
			params: { path: cartId },
			body
		}));
	}
	/**
	* Remove credit balance
	*
	* @param cartId - The ID of the cart
	* @returns Promise with updated cart
	* @example
	* ```typescript
	* const { data, error } = await sdk.cart.removeCreditBalance({
	*   id: "01H9CART12345ABCDE"
	* });
	*
	* if (error) {
	*   console.error("Failed to remove credit balance:", error.message);
	* } else {
	*   console.log("Credit balance removed, new total:", data.cart.grand_total);
	* }
	* ```
	*/
	async removeCreditBalance(cartId) {
		return this.executeRequest(() => this.client.DELETE("/carts/{id}/credit-balance", {
			params: { path: cartId },
			body: void 0
		}));
	}
	async getWishlist(pathParamsOrQuery, options) {
		const hasPathParams = options !== void 0 || !!pathParamsOrQuery && typeof pathParamsOrQuery === "object" && "user_id" in pathParamsOrQuery;
		const pathParams = hasPathParams ? pathParamsOrQuery : {};
		const queryParams = hasPathParams ? options : pathParamsOrQuery;
		const resolvedPathParams = await this.resolveUserPathParams(pathParams);
		return this.executeRequest(() => this.client.GET("/wishlist/{user_id}", { params: {
			path: resolvedPathParams,
			query: queryParams
		} }));
	}
	async addToWishlist(pathParamsOrBody, maybeBody) {
		const pathParams = maybeBody ? pathParamsOrBody : {};
		const body = maybeBody ?? pathParamsOrBody;
		const resolvedPathParams = await this.resolveUserPathParams(pathParams);
		return this.executeRequest(() => this.client.POST("/wishlist/{user_id}", {
			params: { path: resolvedPathParams },
			body
		}));
	}
	async removeFromWishlist(pathParamsOrBody, maybeBody) {
		const pathParams = maybeBody ? pathParamsOrBody : {};
		const body = maybeBody ?? pathParamsOrBody;
		const resolvedPathParams = await this.resolveUserPathParams(pathParams);
		return this.executeRequest(() => this.client.DELETE("/wishlist/{user_id}", {
			params: { path: resolvedPathParams },
			body
		}));
	}
};
/**
* Client for interacting with authentication endpoints
*/
var AuthClient = class extends SessionStorefrontAPIClient {
	/**
	* Get anonymous token for guest users
	*
	* @example
	* ```typescript
	* // Get token for guest browsing
	* const { data, error } = await sdk.auth.getAnonymousToken();
	*
	* if (error) {
	*   console.error("Failed to get anonymous token:", error.message);
	* } else {
	*   console.log("Anonymous token:", data.access_token);
	*   // Store token or proceed with guest operations
	* }
	* ```
	*/
	async getAnonymousToken() {
		return this.executeRequest(() => this.client.POST("/auth/anonymous"));
	}
	/**
	* Login with phone number
	*
	* @param body - Login request body containing phone number and options
	* @returns Promise with OTP token and action
	* @example
	* ```typescript
	* // Login with phone number
	* const { data, error } = await sdk.auth.loginWithPhone({
	*   phone: "9876543210",
	*   country_code: "+91",
	*   register_if_not_exists: true
	* });
	*
	* if (error) {
	*   console.error("Login failed:", error.message);
	* } else {
	*   console.log("OTP sent. Token:", data.otp_token);
	*   console.log("Action:", data.otp_action); // "login" or "register"
	*   // Redirect user to OTP verification screen
	* }
	* ```
	*/
	async loginWithPhone(body, headers) {
		const mergedHeaders = this.mergeHeaders(headers);
		return this.executeRequest(() => this.client.POST("/auth/login/phone", {
			body,
			params: { header: mergedHeaders }
		}));
	}
	/**
	* Login with WhatsApp
	*
	* @param body - Login request body containing phone number and options
	* @returns Promise with OTP token and action
	* @example
	* ```typescript
	* // Login with WhatsApp number
	* const { data, error } = await sdk.auth.loginWithWhatsApp({
	*   phone: "9876543210",
	*   country_code: "+91",
	*   register_if_not_exists: true
	* });
	*
	* if (error) {
	*   console.error("WhatsApp login failed:", error.message);
	* } else {
	*   console.log("OTP sent to WhatsApp. Token:", data.otp_token);
	*   console.log("Action:", data.otp_action); // "login" or "register"
	* }
	* ```
	*/
	async loginWithWhatsApp(body, headers) {
		const mergedHeaders = this.mergeHeaders(headers);
		return this.executeRequest(() => this.client.POST("/auth/login/whatsapp", {
			body,
			params: { header: mergedHeaders }
		}));
	}
	/**
	* Login with email
	*
	* @param body - Login request body containing email and options
	* @returns Promise with OTP token and action
	* @example
	* ```typescript
	* // Login with email address
	* const { data, error } = await sdk.auth.loginWithEmail({
	*   email: "customer@example.com",
	*   register_if_not_exists: true
	* });
	*
	* if (error) {
	*   console.error("Email login failed:", error.message);
	* } else {
	*   console.log("OTP sent to email. Token:", data.otp_token);
	*   console.log("Action:", data.otp_action); // "login" or "register"
	*   // Show OTP input form
	* }
	* ```
	*/
	async loginWithEmail(body, headers) {
		const mergedHeaders = this.mergeHeaders(headers);
		return this.executeRequest(() => this.client.POST("/auth/login/email", {
			body,
			params: { header: mergedHeaders }
		}));
	}
	/**
	* Login with password
	*
	* @param body - Login credentials containing email/phone and password
	* @returns Promise with user info and tokens
	* @example
	* ```typescript
	* // Login with email and password
	* const { data, error } = await sdk.auth.loginWithPassword({
	*   email: "customer@example.com",
	*   password: "securePassword123"
	* });
	*
	* if (error) {
	*   console.error("Password login failed:", error.message);
	* } else {
	*   console.log("Login successful:", data.user.email);
	*   console.log("Access token:", data.access_token);
	* }
	* ```
	*/
	async loginWithPassword(body) {
		return this.executeRequest(() => this.client.POST("/auth/login/password", { body }));
	}
	/**
	* Start forgot-password OTP flow
	*
	* @param body - Request body containing email or phone details
	* @param headers - Optional header parameters (for example `x-debug-mode`)
	* @returns Promise with OTP token and action for the reset flow
	* @example
	* ```typescript
	* // Send password reset OTP
	* const { data, error } = await sdk.auth.forgotPassword({
	*   email: "customer@example.com"
	* });
	*
	* if (error) {
	*   console.error("Password reset failed:", error.message);
	* } else {
	*   console.log("OTP token:", data.otp_token);
	*   console.log("Action:", data.otp_action);
	* }
	* ```
	*/
	async forgotPassword(body, headers) {
		const mergedHeaders = this.mergeHeaders(headers);
		return this.executeRequest(() => this.client.POST("/auth/forgot-password", {
			body,
			params: { header: mergedHeaders }
		}));
	}
	/**
	* Reset password
	*
	* @param body - Reset password request body containing new password, OTP and OTP token
	* @returns Promise with new access and refresh tokens
	* @example
	* ```typescript
	* // Reset password with the OTP and OTP token from the forgot password flow
	* const { data, error } = await sdk.auth.resetPassword({
	*   new_password: "newSecurePassword123",
	*   confirm_password: "newSecurePassword123",
	*   otp_token: "abc123otptoken",
	*   otp: "1234"
	* });
	*
	* if (error) {
	*   console.error("Password reset failed:", error.message);
	* } else {
	*   console.log("Password reset successful");
	*   console.log("New access token:", data.access_token);
	* }
	* ```
	*/
	async resetPassword(body) {
		return this.executeRequest(() => this.client.POST("/auth/reset-password", { body }));
	}
	/**
	* Send a sign-in code to a forgotten account
	*
	* @description Starts recovering an account by the customer's KYC document numbers: pass 1 to 5
	* `filters`, each a `linked` attribute (from `sdk.store.listCustomerAttributes({ kind: "linked" })`)
	* and the customer's document number for it. When exactly one customer matches, a one-time
	* password goes to the sign-in phone (or email) of one of its users. No match, several matches,
	* and a match with no reachable user all get the same response, which never reveals the account:
	* pass its `otp_token`, with the code the shopper received, to `verifyForgotUsernameOtp()`.
	* Each request makes the session's earlier codes from this method unusable. Requires an
	* anonymous access token (the SDK's session provides one).
	*
	* @param body - The KYC document numbers to look the account up by
	* @returns Promise with the OTP token and action (`forgot-username`)
	* @example
	* ```typescript
	* const { data, error } = await sdk.auth.forgotUsername({
	*   filters: [
	*     { attribute_id: "01H9ATTRGSTIN12345", value: "27AAPFU0939F1ZV" }
	*   ]
	* });
	*
	* if (error) {
	*   console.error("Account lookup failed:", error.message);
	* } else {
	*   // Same response whether or not an account matched
	*   console.log("OTP token:", data.otp_token);
	*   console.log("Action:", data.otp_action); // "forgot-username"
	* }
	* ```
	*/
	async forgotUsername(body) {
		return this.executeRequest(() => this.client.POST("/auth/forgot-username", { body }));
	}
	/**
	* Verify a forgotten account's sign-in code
	*
	* @description Verifies the one-time password `forgotUsername()` sent and signs the shopper in,
	* as `verifyOtp()` does for a login: it returns the `user` with `access_token` and
	* `refresh_token`, the session stores the tokens, and the visitor's data (cart, attribute
	* values) moves to the account. When the customer has several active users (a business
	* account), a call without `user_id` returns them in `users` instead, without signing in:
	* call again with the same `otp` and `otp_token` and the chosen user's `id` as `user_id`.
	* A wrong, expired or used-up code, and the token of a lookup that matched no account, all
	* get the same error; request a new code after one. Requires the access token the code was
	* requested with.
	*
	* @param body - The code, the `otp_token` from `forgotUsername()`, and optionally the `user_id` to sign in as
	* @returns Promise with the signed-in user and tokens, or the `users` to choose from
	* @example
	* ```typescript
	* const { data, error } = await sdk.auth.verifyForgotUsernameOtp({
	*   otp: "123456",
	*   otp_token: "otp_token_from_forgot_username"
	* });
	*
	* if (error) {
	*   console.error("OTP verification failed:", error.message);
	* } else if ("users" in data) {
	*   // Business account: let the shopper pick a user, then verify again
	*   const chosen = data.users[0];
	*   const { data: signedIn } = await sdk.auth.verifyForgotUsernameOtp({
	*     otp: "123456",
	*     otp_token: "otp_token_from_forgot_username",
	*     user_id: chosen.id
	*   });
	* } else {
	*   console.log("Signed in as:", data.user.id);
	* }
	* ```
	*/
	async verifyForgotUsernameOtp(body) {
		return this.executeRequest(() => this.client.POST("/auth/forgot-username/verify-otp", { body }));
	}
	/**
	* Change password
	*
	* @param body - Change password request body containing old and new passwords
	* @returns Promise with new access and refresh tokens
	* @example
	* ```typescript
	* // Change user's password
	* const { data, error } = await sdk.auth.changePassword({
	*   old_password: "currentPassword123",
	*   new_password: "newSecurePassword456",
	*   confirm_password: "newSecurePassword456"
	* });
	*
	* if (error) {
	*   console.error("Password change failed:", error.message);
	* } else {
	*   console.log("Password changed successfully");
	*   console.log("Password changed:", data.message);
	* }
	* ```
	*/
	async changePassword(body) {
		return this.executeRequest(() => this.client.POST("/auth/change-password", { body }));
	}
	/**
	* Verify OTP
	*
	* @param body - OTP verification data including code and tokens
	* @returns Promise with user info and tokens, or the next OTP step when one follows
	* @example
	* ```typescript
	* // Verify OTP after login attempt
	* const { data, error } = await sdk.auth.verifyOtp({
	*   otp: "1234",
	*   otp_token: "56895455",
	*   otp_action: "login" // or "register"
	* });
	*
	* if (error) {
	*   console.error("OTP verification failed:", error.message);
	*   // Show error message, allow retry
	* } else if ("user" in data) {
	*   console.log("Login successful:", data.user.email);
	*   console.log("User ID:", data.user.id);
	* } else {
	*   // Another verification step follows
	*   console.log("Next action:", data.otp_action);
	* }
	* ```
	*/
	async verifyOtp(body) {
		return this.executeRequest(() => this.client.POST("/auth/verify-otp", { body }));
	}
	/**
	* Register with phone
	*
	* @param body - Registration details including phone number and user information
	* @param headers - Optional header parameters (for example `x-debug-mode`)
	* @returns Promise with OTP token and action for completing registration
	* @example
	* ```typescript
	* // Register a new user with phone number
	* const { data, error } = await sdk.auth.registerWithPhone({
	*   phone: "9876543210",
	*   country_code: "+91",
	*   first_name: "John",
	*   last_name: "Doe"
	* });
	*
	* if (error) {
	*   console.error("Phone registration failed:", error.message);
	* } else {
	*   console.log("OTP token:", data.otp_token);
	*   console.log("Action:", data.otp_action);
	* }
	* ```
	*/
	async registerWithPhone(body, headers) {
		const mergedHeaders = this.mergeHeaders(headers);
		return this.executeRequest(() => this.client.POST("/auth/register/phone", {
			body,
			params: { header: mergedHeaders }
		}));
	}
	/**
	* Register with email
	*
	* @param body - Registration details including email and user information
	* @param headers - Optional header parameters (for example `x-debug-mode`)
	* @returns Promise with OTP token and action for completing registration
	* @example
	* ```typescript
	* // Register a new user with email address
	* const { data, error } = await sdk.auth.registerWithEmail({
	*   email: "jane.smith@example.com",
	*   first_name: "Jane",
	*   last_name: "Smith"
	* });
	*
	* if (error) {
	*   console.error("Email registration failed:", error.message);
	* } else {
	*   console.log("OTP token:", data.otp_token);
	*   console.log("Action:", data.otp_action);
	* }
	* ```
	*/
	async registerWithEmail(body, headers) {
		const mergedHeaders = this.mergeHeaders(headers);
		return this.executeRequest(() => this.client.POST("/auth/register/email", {
			body,
			params: { header: mergedHeaders }
		}));
	}
	/**
	* Register with WhatsApp
	*
	* @param body - Registration details including WhatsApp number and user information
	* @param headers - Optional header parameters (for example `x-debug-mode`)
	* @returns Promise with OTP token and action for completing registration
	* @example
	* ```typescript
	* // Register a new user with WhatsApp number
	* const { data, error } = await sdk.auth.registerWithWhatsapp({
	*   phone: "9876543210",
	*   country_code: "+91",
	*   first_name: "John",
	*   last_name: "Doe"
	* });
	*
	* if (error) {
	*   console.error("WhatsApp registration failed:", error.message);
	* } else {
	*   console.log("OTP token:", data.otp_token);
	*   console.log("Action:", data.otp_action);
	* }
	* ```
	*/
	async registerWithWhatsapp(body, headers) {
		const mergedHeaders = this.mergeHeaders(headers);
		return this.executeRequest(() => this.client.POST("/auth/register/whatsapp", {
			body,
			params: { header: mergedHeaders }
		}));
	}
	/**
	* Register with password
	*
	* @param body - Registration details including email or phone and password
	* @param headers - Optional header parameters (for example `x-debug-mode`)
	* @returns Promise with OTP token and action for completing registration
	* @example
	* ```typescript
	* const { data, error } = await sdk.auth.registerWithPassword({
	*   email: "jane.smith@example.com",
	*   password: "securePassword123",
	*   confirm_password: "securePassword123",
	* });
	*
	* if (error) {
	*   console.error("Password registration failed:", error.message);
	* } else {
	*   console.log("OTP token:", data.otp_token);
	*   console.log("Action:", data.otp_action);
	* }
	* ```
	*/
	async registerWithPassword(body, headers) {
		const mergedHeaders = this.mergeHeaders(headers);
		return this.executeRequest(() => this.client.POST("/auth/register/password", {
			body,
			params: { header: mergedHeaders }
		}));
	}
	/**
	* Refresh the access token using a refresh token
	* @param body - Request body containing the refresh token
	* @returns Promise with the new access token and refresh token
	* @example
	* ```typescript
	* // Refresh access token when it expires
	* const { data, error } = await sdk.auth.refreshToken({
	*   refresh_token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
	* });
	*
	* if (error) {
	*   console.error("Token refresh failed:", error.message);
	*   // Redirect to login
	* } else {
	*   console.log("Token refreshed successfully");
	*   console.log("New access token:", data.access_token);
	*   console.log("New refresh token:", data.refresh_token);
	* }
	* ```
	*/
	async refreshToken(body) {
		return this.executeRequest(() => this.client.POST("/auth/refresh-token", { body }));
	}
	/**
	* Logout
	*
	* @returns Promise that resolves when logout is complete
	* @example
	* ```typescript
	* // Logout current user
	* const { data, error } = await sdk.auth.logout();
	*
	* if (error) {
	*   console.error("Logout failed:", error.message);
	* } else {
	*   console.log("Logout successful");
	*   console.log("Session ended for user:", data.user.email);
	* }
	* ```
	*/
	async logout() {
		return this.executeRequest(() => this.client.POST("/auth/logout"));
	}
	/**
	* Get user details
	*
	* @param pathParams - Path parameters containing user ID
	* @returns Promise with user details
	* @example
	* ```typescript
	* // Get details for a specific user
	* const { data, error } = await sdk.auth.getUserDetails({
	*   id: "01H9XYZ12345USERID"
	* });
	*
	* if (error) {
	*   console.error("Failed to get user details:", error.message);
	* } else {
	*   console.log("User details:", data.user);
	*   console.log("Email:", data.user.email);
	*   console.log("Phone:", data.user.phone);
	*   console.log("Created:", data.user.created_at);
	* }
	* ```
	*/
	async getUserDetails(pathParams) {
		return this.executeRequest(() => this.client.GET("/auth/user/{id}", { params: { path: pathParams } }));
	}
	/**
	* Update user details
	*
	* @param pathParams - Path parameters containing user ID
	* @param body - Updated user information
	* @returns Promise with updated user details
	* @example
	* ```typescript
	* // Update user profile information
	* const { data, error } = await sdk.auth.updateUserDetails(
	*   { id: "01H9XYZ12345USERID" },
	*   {
	*     first_name: "John",
	*     last_name: "Doe",
	*     email: "john.doe@example.com",
	*     phone: "9876543210",
	*     country_code: "+91"
	*   }
	* );
	*
	* if (error) {
	*   console.error("Failed to update user:", error.message);
	* } else {
	*   console.log("User updated successfully:", data.user.first_name);
	* }
	* ```
	*/
	async updateUserDetails(pathParams, body) {
		return this.executeRequest(() => this.client.PUT("/auth/user/{id}", {
			params: { path: pathParams },
			body
		}));
	}
	/**
	* List a user's attribute values
	*
	* @description Retrieves every attribute of `sdk.store.listCustomerAttributes()` with the
	* customer's value, ordered by `name`; `value` is `null` where none is set. In a business
	* account every user of the customer sees the same values. With an anonymous token, pass its
	* user id to get the visitor's values. The id must be the token's own user (signed in) or its
	* visitor's id (anonymous token); any other id gets a 404.
	*
	* @param pathParams - Path parameters containing the user ID
	* @param queryParams - Optional pagination parameters
	* @returns Promise with the attribute values and pagination
	* @example
	* ```typescript
	* const { data, error } = await sdk.auth.listUserAttributes({
	*   id: "01H9XYZ12345USERID"
	* });
	*
	* if (error) {
	*   console.error("Failed to list user attributes:", error.message);
	* } else {
	*   data.attributes.forEach((attribute) => {
	*     console.log(`${attribute.slug}:`, attribute.value, attribute.updated_at);
	*   });
	*   console.log("Pagination:", data.pagination);
	* }
	* ```
	*/
	async listUserAttributes(pathParams, queryParams) {
		return this.executeRequest(() => this.client.GET("/auth/user/{id}/attributes", { params: {
			path: pathParams,
			query: queryParams
		} }));
	}
	/**
	* Set a user's attribute values
	*
	* @description Sets the customer's values for the given attributes (each by `attribute_id` or
	* `slug`) and returns them in request order. All items are applied or none: a 400 lists each
	* refused item's errors under `errors.attributes`, keyed by its position. Shoppers can set
	* visible, active `custom` attributes that aren't `is_readonly`. `null`, an empty string or
	* only spaces removes a value. In a business account every user of the customer sets the same
	* values. With an anonymous token the values are the visitor's: they move to the customer when
	* the visitor signs in or signs up, keeping the more recent of the two. The id must be the
	* token's own user (signed in) or its visitor's id (anonymous token); any other id gets a 404.
	*
	* @param pathParams - Path parameters containing the user ID
	* @param body - The attribute values to set
	* @returns Promise with the updated attribute values
	* @example
	* ```typescript
	* const { data, error } = await sdk.auth.updateUserAttributes(
	*   { id: "01H9XYZ12345USERID" },
	*   [
	*     { slug: "preferred_language", value: "en" },
	*     { attribute_id: "01H9ATTR12345ABCDE", value: true },
	*     { slug: "nickname", value: null } // removes the value
	*   ]
	* );
	*
	* if (error) {
	*   console.error("Failed to update user attributes:", error.message);
	* } else {
	*   console.log("Updated attributes:", data.attributes.length);
	* }
	* ```
	*/
	async updateUserAttributes(pathParams, body) {
		return this.executeRequest(() => this.client.PUT("/auth/user/{id}/attributes", {
			params: { path: pathParams },
			body
		}));
	}
	/**
	* Delete user account
	*
	* @description Deletes a user account. If the user is a primary user, deletes the associated
	* customer and all linked users. If the user is a normal user, deletes only that user without
	* affecting the customer or other users.
	*
	* @param pathParams - Path parameters containing user ID
	* @returns Promise with deletion confirmation
	* @example
	* ```typescript
	* // Delete a user account
	* const { data, error } = await sdk.auth.deleteUser({
	*   id: "01H9XYZ12345USERID"
	* });
	*
	* if (error) {
	*   console.error("Failed to delete user:", error.message);
	* } else {
	*   console.log("User deleted successfully");
	*   console.log("Success:", data.success);
	*   console.log("Message:", data.message);
	* }
	* ```
	*/
	async deleteUser(pathParams) {
		return this.executeRequest(() => this.client.DELETE("/auth/user/{id}", { params: { path: pathParams } }));
	}
	/**
	* Add profile image
	*
	* @param pathParams - Path parameters containing user ID
	* @param formData - Form data containing the image file
	* @returns Promise with profile image URL
	* @example
	* ```typescript
	* // Add profile image for a user
	* const input = document.querySelector<HTMLInputElement>("#file-input");
	* const imageFile = input?.files?.[0];
	* if (!imageFile) return;
	*
	* const { data, error } = await sdk.auth.addProfileImage(
	*   { id: "01H9XYZ12345USERID" },
	*   { image: imageFile }
	* );
	*
	* if (error) {
	*   console.error("Failed to add profile image:", error.message);
	* } else {
	*   console.log("Profile image added successfully");
	*   console.log("Image URL:", data.profile_image_url);
	* }
	* ```
	*/
	async addProfileImage(pathParams, formData) {
		return this.executeRequest(() => this.client.POST("/auth/user/{id}/profile-image", {
			params: { path: pathParams },
			body: formData,
			bodySerializer: (body) => toFormData(body)
		}));
	}
	/**
	* Update profile image
	*
	* @param pathParams - Path parameters containing user ID
	* @param formData - Form data containing the new image file
	* @returns Promise with updated profile image URL
	* @example
	* ```typescript
	* // Update existing profile image
	* const input = document.querySelector<HTMLInputElement>("#file-input");
	* const newImageFile = input?.files?.[0];
	* if (!newImageFile) return;
	*
	* const { data, error } = await sdk.auth.updateProfileImage(
	*   { id: "01H9XYZ12345USERID" },
	*   { image: newImageFile }
	* );
	*
	* if (error) {
	*   console.error("Failed to update profile image:", error.message);
	* } else {
	*   console.log("Profile image updated successfully");
	*   console.log("New image URL:", data.profile_image_url);
	* }
	* ```
	*/
	async updateProfileImage(pathParams, formData) {
		return this.executeRequest(() => this.client.PUT("/auth/user/{id}/profile-image", {
			params: { path: pathParams },
			body: formData,
			bodySerializer: (body) => toFormData(body)
		}));
	}
	/**
	* Delete profile image
	*
	* @param pathParams - Path parameters containing user ID
	* @returns Promise with deletion confirmation
	* @example
	* ```typescript
	* // Delete user's profile image
	* const { data, error } = await sdk.auth.deleteProfileImage({
	*   id: "01H9XYZ12345USERID"
	* });
	*
	* if (error) {
	*   console.error("Failed to delete profile image:", error.message);
	* } else {
	*   console.log("Profile image deleted successfully");
	*   console.log("Success:", data.success);
	* }
	* ```
	*/
	async deleteProfileImage(pathParams) {
		return this.executeRequest(() => this.client.DELETE("/auth/user/{id}/profile-image", { params: { path: pathParams } }));
	}
	/**
	* Get profile image
	*
	* @param pathParams - Path parameters containing user ID
	* @returns Promise with profile image URL
	* @example
	* ```typescript
	* // Get user's profile image URL
	* const { data, error } = await sdk.auth.getProfileImage({
	*   id: "01H9XYZ12345USERID"
	* });
	*
	* if (error) {
	*   console.error("Failed to get profile image:", error.message);
	* } else {
	*   console.log("Profile image URL:", data.profile_image_url);
	* }
	* ```
	*/
	async getProfileImage(pathParams) {
		return this.executeRequest(() => this.client.GET("/auth/user/{id}/profile-image", { params: { path: pathParams } }));
	}
	/**
	* Deactivate user account
	*
	* @param pathParams - Path parameters containing user ID
	* @returns Promise with deactivation confirmation
	* @example
	* ```typescript
	* // Deactivate a user account
	* const { data, error } = await sdk.auth.deactivateUserAccount({
	*   id: "01H9XYZ12345USERID"
	* });
	*
	* if (error) {
	*   console.error("Failed to deactivate account:", error.message);
	* } else {
	*   console.log("Account deactivated successfully");
	*   console.log("Success:", data.success);
	* }
	* ```
	*/
	async deactivateUserAccount(pathParams) {
		return this.executeRequest(() => this.client.PUT("/auth/user/{id}/deactivate", { params: { path: pathParams } }));
	}
	/**
	* Generate OTP
	*
	* @param body - OTP generation body (channel with phone or email)
	* @returns Promise with OTP token and action
	* @example
	* ```typescript
	* // Generate OTP for phone number
	* const { data, error } = await sdk.auth.generateOtp({
	*   channel: "sms",
	*   phone: "9876543210",
	*   country_code: "+91"
	* });
	*
	* if (error) {
	*   console.error("OTP generation failed:", error.message);
	* } else {
	*   console.log("OTP sent successfully");
	*   console.log("OTP token:", data.otp_token);
	*   console.log("Action:", data.otp_action);
	* }
	* ```
	*/
	async generateOtp(body, headers) {
		const mergedHeaders = this.mergeHeaders(headers);
		return this.executeRequest(() => this.client.POST("/auth/generate-otp", {
			body,
			params: { header: mergedHeaders }
		}));
	}
	/**
	* Check whether email or phone is already verified
	*
	* @param body - Request body containing phone numbers or email addresses to verify
	* @returns Promise with verification status for provided contacts
	* @example
	* ```typescript
	* // Check verification status for multiple contacts
	* const { data, error } = await sdk.auth.checkEmailOrPhoneIsVerified({
	*   phone: ["9876543210", "9123456789"],
	*   email: ["user1@example.com", "user2@example.com"]
	* });
	*
	* if (error) {
	*   console.error("Verification check failed:", error.message);
	* } else {
	*   console.log("Verified phones:", data.phone);
	*   console.log("Verified emails:", data.email);
	* }
	* ```
	*/
	async checkEmailOrPhoneIsVerified(body) {
		return this.executeRequest(() => this.client.POST("/auth/verified-email-phone", { body }));
	}
};
/**
* Client for interacting with order endpoints
*/
var OrderClient = class extends SessionStorefrontAPIClient {
	/**
	* Get order details
	*
	* @param orderNumber - Order number
	* @returns Promise with order details
	* @example
	* ```typescript
	* const { data, error } = await sdk.order.getOrderDetails({
	*   order_number: "ORD-2024-001"
	* });
	*
	* if (error) {
	*   console.error("Failed to get order details:", error.message);
	* } else {
	*   console.log("Order details:", data.order);
	*   console.log("Order status:", data.order.status);
	*   console.log("Total amount:", data.order.grand_total);
	* }
	* ```
	*/
	async getOrderDetails(pathParams) {
		return this.executeRequest(() => this.client.GET("/orders/{order_number}", { params: { path: pathParams } }));
	}
	/**
	* Create order
	*
	* @param body - Order creation request body
	* @returns Promise with order details, and the `events` the request produced (`Order Created`)
	* @example
	* ```typescript
	* // Juspay Hyper Checkout - Redirects to hosted payment page
	* const { data, error } = await sdk.order.createOrder({
	*   cart_id: "cart_01H9XYZ12345ABCDE",
	*   payment_method: {
	*     payment_provider_slug: "juspay",
	*     integration_type: "hyper-checkout",
	*     gateway_reference_id: "gateway_ref_123",
	*     return_url: "https://yourapp.com/payment/return",
	*     action: "paymentPage"
	*   }
	* });
	*
	* // Juspay Express Checkout - New Card
	* const { data, error } = await sdk.order.createOrder({
	*   cart_id: "cart_01H9XYZ12345ABCDE",
	*   payment_method: {
	*     payment_provider_slug: "juspay",
	*     integration_type: "express-checkout",
	*     gateway_reference_id: "gateway_ref_123",
	*     return_url: "https://yourapp.com/payment/return",
	*     payment_method_type: "CARD",
	*     payment_method: "VISA",
	*     auth_type: "OTP",
	*     save_to_locker: true,
	*     card_number: "4111111111111111",
	*     card_exp_month: "12",
	*     card_exp_year: "2025",
	*     name_on_card: "John Doe",
	*     card_security_code: "123"
	*   }
	* });
	*
	* // Juspay Express Checkout - Saved Card Token
	* const { data, error } = await sdk.order.createOrder({
	*   cart_id: "cart_01H9XYZ12345ABCDE",
	*   payment_method: {
	*     payment_provider_slug: "juspay",
	*     integration_type: "express-checkout",
	*     gateway_reference_id: "gateway_ref_123",
	*     return_url: "https://yourapp.com/payment/return",
	*     get_client_auth_token: true,
	*     payment_method_type: "CARD",
	*     payment_method: "VISA",
	*     auth_type: "OTP",
	*     save_to_locker: false,
	*     card_token: "token_abc123",
	*     card_security_code: "123"
	*   }
	* });
	*
	* // Juspay Express Checkout - UPI Collect
	* const { data, error } = await sdk.order.createOrder({
	*   cart_id: "cart_01H9XYZ12345ABCDE",
	*   payment_method: {
	*     payment_provider_slug: "juspay",
	*     integration_type: "express-checkout",
	*     gateway_reference_id: "gateway_ref_123",
	*     return_url: "https://yourapp.com/payment/return",
	*     payment_method_type: "UPI",
	*     payment_method: "UPI_COLLECT",
	*     upi_vpa: "user@upi"
	*   }
	* });
	*
	* // Juspay Express Checkout - Net Banking
	* const { data, error, events } = await sdk.order.createOrder({
	*   cart_id: "cart_01H9XYZ12345ABCDE",
	*   payment_method: {
	*     payment_provider_slug: "juspay",
	*     integration_type: "express-checkout",
	*     gateway_reference_id: "gateway_ref_123",
	*     return_url: "https://yourapp.com/payment/return",
	*     payment_method_type: "NB",
	*     payment_method: "NB_HDFC"
	*   }
	* });
	*
	* if (error) {
	*   console.error("Failed to create order:", error.message);
	* } else {
	*   console.log("Order created:", data.order.order_number);
	*   // `events` holds the `Order Created` event: forward it to
	*   // `@commercengine/analytics` so the browser and server copies dedupe
	*   console.log("Events:", events.map((event) => event.event_id));
	*   console.log("Payment required:", data.payment_required);
	*   console.log("Payment info:", data.payment_info);
	*
	*   // For hyper-checkout, redirect to payment page
	*   if (data.payment_info && "payment_links" in data.payment_info) {
	*     const url = data.payment_info.payment_links?.web;
	*     if (url) window.location.href = url;
	*   }
	*
	*   // For express-checkout with OTP authentication
	*   if (data.payment_info && "payment" in data.payment_info && data.payment_info.payment?.authentication?.params) {
	*     const { id: txn_id, challenge_id } = data.payment_info.payment.authentication.params;
	*     // Use txn_id and challenge_id with sdk.payments.authenticateDirectOtp()
	*   }
	* }
	* ```
	*/
	async createOrder(body) {
		return this.executeRequest(() => this.client.POST("/orders", { body }));
	}
	async listOrders(queryParams = {}) {
		const resolvedQueryParams = await this.resolveUserQueryParams(queryParams);
		return this.executeRequest(() => this.client.GET("/orders", { params: { query: resolvedQueryParams } }));
	}
	/**
	* List previously purchased items for the authenticated user
	*
	* @description Lists items previously purchased across paid orders (orders with a `payment_status`
	* of `pending` or `failed` are excluded). Results are deduplicated by `product_id`, returning the
	* most recent purchase for each product. Use this to power a "Buy it again" carousel.
	*
	* @param queryParams - Optional query parameters for pagination and seller filtering
	* @returns Promise with previously purchased items
	* @example
	* ```typescript
	* // Basic usage
	* const { data, error } = await sdk.order.listBuyItAgainItems();
	*
	* // With pagination and marketplace seller filtering
	* const { data, error } = await sdk.order.listBuyItAgainItems({
	*   page: 1,
	*   limit: 20,
	*   seller_id: "seller_a,seller_b"
	* });
	*
	* if (error) {
	*   console.error("Failed to list buy-it-again items:", error.message);
	* } else {
	*   console.log("Items found:", data.items.length);
	*   console.log("Pagination:", data.pagination);
	*
	*   data.items.forEach(item => {
	*     console.log(`${item.product_name} (${item.product_id})`);
	*     console.log("Variant:", item.variant_name);
	*     console.log("Selling price:", item.selling_price);
	*   });
	* }
	* ```
	*/
	async listBuyItAgainItems(queryParams) {
		return this.executeRequest(() => this.client.GET("/orders/buy-it-again", { params: { query: queryParams } }));
	}
	/**
	* Get payment status for an order
	*
	* @param orderNumber - Order number
	* @returns Promise with payment status
	* @example
	* ```typescript
	* const { data, error } = await sdk.order.getPaymentStatus("ORD-2024-001");
	*
	* if (error) {
	*   console.error("Failed to get payment status:", error.message);
	* } else {
	*   console.log("Payment status:", data.status);
	*   console.log("Amount paid:", data.amount_paid);
	*   console.log("Amount unpaid:", data.amount_unpaid);
	*   console.log("Retry available:", data.is_retry_available);
	* }
	* ```
	*/
	async getPaymentStatus(orderNumber) {
		return this.executeRequest(() => this.client.GET("/orders/{order_number}/payment-status", { params: { path: { order_number: orderNumber } } }));
	}
	/**
	* Get all shipments for an order
	*
	* @param pathParams - Order number path parameters
	* @returns Promise with shipments
	* @example
	* ```typescript
	* const { data, error } = await sdk.order.listOrderShipments({
	*   order_number: "ORD-2024-001"
	* });
	*
	* if (error) {
	*   console.error("Failed to get order shipments:", error.message);
	* } else {
	*   console.log("Shipments found:", data.shipments?.length || 0);
	*
	*   data.shipments?.forEach(shipment => {
	*     console.log(`Shipment ${shipment.reference_number}: ${shipment.status}`);
	*     console.log("AWB:", shipment.awb_no);
	*     console.log("Courier:", shipment.courier_company_name);
	*   });
	* }
	* ```
	*/
	async listOrderShipments(pathParams) {
		return this.executeRequest(() => this.client.GET("/orders/{order_number}/shipments", { params: { path: pathParams } }));
	}
	/**
	* List order payments
	*
	* @param pathParams - Order number path parameters
	* @returns Promise with payments
	* @example
	* ```typescript
	* const { data, error } = await sdk.order.listOrderPayments({
	*   order_number: "ORD-2024-001"
	* });
	*
	* if (error) {
	*   console.error("Failed to get order payments:", error.message);
	* } else {
	*   console.log("Payments found:", data.payments?.length || 0);
	*
	*   data.payments?.forEach(payment => {
	*     console.log(`Payment ${payment.request_number}: ${payment.payment_status}`);
	*     console.log("Amount:", payment.amount);
	*     console.log("Reference:", payment.payment_reference_number);
	*   });
	* }
	* ```
	*/
	async listOrderPayments(pathParams) {
		return this.executeRequest(() => this.client.GET("/orders/{order_number}/payments", { params: { path: pathParams } }));
	}
	/**
	* Request a payment toward what is left to pay on an order
	*
	* @description Use to pay after a failed or abandoned payment, or to split the payment across
	* payment methods. The total requested across payments cannot exceed the order's `to_be_paid`.
	* The payment method must be one the store offers on the token's sales channel
	* (`sdk.payments.listPaymentMethods()` lists them). A manual method the store marks as paid is
	* recorded as paid at once. E-collection, NACH and credit-line methods can't be added, and a
	* cancelled order takes no payment (the `order-cancelled` error code).
	*
	* @param pathParams - Order number path parameters
	* @param body - Amount to request and the payment method to use
	* @returns Promise with all payment records for the order, the remaining `pending_amount`, and
	*   the gateway initiation details (`payment_info`) when a gateway is used
	* @example
	* ```typescript
	* const { data, error } = await sdk.order.createOrderPaymentRequest(
	*   { order_number: "ORD-2024-001" },
	*   {
	*     amount: 500,
	*     payment_method: {
	*       payment_provider_slug: "juspay",
	*       integration_type: "hyper-checkout",
	*       return_url: "https://yourapp.com/payment/return",
	*       action: "paymentPage"
	*     }
	*   }
	* );
	*
	* if (error) {
	*   console.error("Failed to request payment:", error.message);
	* } else {
	*   console.log("Pending amount:", data.pending_amount);
	*   console.log("Payments:", data.payments.length);
	*
	*   // For hyper-checkout, redirect to payment page
	*   if (data.payment_info && "payment_links" in data.payment_info) {
	*     const url = data.payment_info.payment_links?.web;
	*     if (url) window.location.href = url;
	*   }
	* }
	* ```
	*/
	async createOrderPaymentRequest(pathParams, body) {
		return this.executeRequest(() => this.client.POST("/orders/{order_number}/payments", {
			params: { path: pathParams },
			body
		}));
	}
	/**
	* List order refunds
	*
	* @param pathParams - Order number path parameters
	* @returns Promise with refunds
	* @example
	* ```typescript
	* const { data, error } = await sdk.order.listOrderRefunds({
	*   order_number: "ORD-2024-001"
	* });
	*
	* if (error) {
	*   console.error("Failed to get order refunds:", error.message);
	* } else {
	*   console.log("Refunds found:", data.refunds?.length || 0);
	*
	*   data.refunds?.forEach(refund => {
	*     console.log(`Refund ${refund.request_number}: ${refund.status}`);
	*     console.log("Amount:", refund.refund_amount);
	*     console.log("Reason:", refund.refund_remarks);
	*     console.log("Processed at:", refund.refund_date);
	*   });
	* }
	* ```
	*/
	async listOrderRefunds(pathParams) {
		return this.executeRequest(() => this.client.GET("/orders/{order_number}/refunds", { params: { path: pathParams } }));
	}
	/**
	* Cancel an order
	*
	* @param pathParams - Order number path parameters
	* @param body - Cancellation request body
	* @returns Promise with order details, and the `events` the request produced (`Order Cancelled`)
	* @example
	* ```typescript
	* const { data, error } = await sdk.order.cancelOrder(
	*   { order_number: "ORD-2024-001" },
	*   {
	*     cancellation_reason: "Customer requested cancellation",
	*     refund_mode: "original-payment-mode",
	*     feedback: "Customer changed their mind about the purchase"
	*   }
	* );
	*
	* if (error) {
	*   console.error("Failed to cancel order:", error.message);
	* } else {
	*   console.log("Order cancelled successfully");
	*   console.log("Updated order status:", data.order?.status);
	*   console.log("Cancellation reason:", data.order?.cancellation_reason);
	* }
	* ```
	*/
	async cancelOrder(pathParams, body) {
		return this.executeRequest(() => this.client.POST("/orders/{order_number}/cancel", {
			params: { path: pathParams },
			body
		}));
	}
	/**
	* Cancel a payment request for an order
	*
	* @description Use when the express checkout payment flow is used and the user wants to switch
	* payment methods (e.g. started with UPI, then chose another). Without this call, the user must
	* wait until the payment-status API returns `status: failed` and `is_retry_available: true`
	* (typically ~3 minutes). Calling this endpoint cancels the existing payment request so the user
	* can retry payment immediately.
	*
	* @param pathParams - Path parameters containing the order number
	* @returns Promise with cancellation confirmation
	* @example
	* ```typescript
	* // Cancel an in-progress payment request to switch payment methods
	* const { data, error } = await sdk.order.cancelPaymentRequest({
	*   order_number: "ORD-2024-001"
	* });
	*
	* if (error) {
	*   console.error("Failed to cancel payment request:", error.message);
	* } else {
	*   console.log("Payment request cancelled:", data.success);
	*   console.log("Message:", data.message);
	* }
	* ```
	*/
	async cancelPaymentRequest(pathParams) {
		return this.executeRequest(() => this.client.POST("/orders/{order_number}/cancel-payment-request", { params: { path: pathParams } }));
	}
	/**
	* Retry payment for an order
	*
	* @param pathParams - Order number path parameters
	* @param body - Payment retry request body
	* @returns Promise with payment information
	* @example
	* ```typescript
	* // Juspay Hyper Checkout - Redirects to hosted payment page
	* const { data, error } = await sdk.order.retryOrderPayment(
	*   { order_number: "ORD-2024-001" },
	*   {
	*     payment_method: {
	*       payment_provider_slug: "juspay",
	*       integration_type: "hyper-checkout",
	*       gateway_reference_id: "gateway_ref_123",
	*       return_url: "https://yourapp.com/payment/return",
	*       action: "paymentPage"
	*     }
	*   }
	* );
	*
	* // Juspay Express Checkout - UPI Collect
	* const { data, error } = await sdk.order.retryOrderPayment(
	*   { order_number: "ORD-2024-001" },
	*   {
	*     payment_method: {
	*       payment_provider_slug: "juspay",
	*       integration_type: "express-checkout",
	*       gateway_reference_id: "gateway_ref_123",
	*       return_url: "https://yourapp.com/payment/return",
	*       payment_method_type: "UPI",
	*       payment_method: "UPI_COLLECT",
	*       upi_vpa: "user@upi"
	*     }
	*   }
	* );
	*
	* if (error) {
	*   console.error("Failed to retry payment:", error.message);
	* } else {
	*   console.log("Payment retry initiated");
	*   console.log("Payment info:", data.payment_info);
	*
	*   // For hyper-checkout, redirect to payment page
	*   if (data.payment_info && "payment_links" in data.payment_info) {
	*     const url = data.payment_info.payment_links?.web;
	*     if (url) window.location.href = url;
	*   }
	* }
	* ```
	*/
	async retryOrderPayment(pathParams, body) {
		return this.executeRequest(() => this.client.POST("/orders/{order_number}/retry-payment", {
			params: { path: pathParams },
			body
		}));
	}
	/**
	* List all return requests for an order
	*
	* @param pathParams - Order number path parameters
	* @returns Promise with return requests
	* @example
	* ```typescript
	* const { data, error } = await sdk.order.listOrderReturns({
	*   order_number: "ORD-2024-001"
	* });
	*
	* if (error) {
	*   console.error("Failed to list order returns:", error.message);
	* } else {
	*   console.log("Returns found:", data.returns?.length || 0);
	*
	*   data.returns?.forEach(orderReturn => {
	*     console.log(`Return ${orderReturn.request_number}: ${orderReturn.status}`);
	*     console.log("Created at:", orderReturn.created_at);
	*     console.log("Items:", orderReturn.items?.length || 0);
	*   });
	* }
	* ```
	*/
	async listOrderReturns(pathParams) {
		return this.executeRequest(() => this.client.GET("/orders/{order_number}/returns", { params: { path: pathParams } }));
	}
	/**
	* Create a return request for delivered items in an order
	*
	* @description Specify how the return should be settled via `requested_settlement` and list the
	* delivered line items to return. Each item is keyed by its shipment (`shipment_number`) and
	* product. Only shipments with `is_return_allowed` set to `true` can be returned.
	*
	* @param pathParams - Order number path parameters
	* @param body - Return request body
	* @returns Promise with the created return request
	* @example
	* ```typescript
	* const { data, error } = await sdk.order.createOrderReturn(
	*   { order_number: "ORD-2024-001" },
	*   {
	*     requested_settlement: "refund",
	*     items: [
	*       {
	*         shipment_number: "SHIP-2024-001",
	*         product_id: "prod_01H9XYZ12345",
	*         variant_id: "var_01H9XYZ12345",
	*         quantity: 1,
	*         return_reason: "Product arrived damaged"
	*       }
	*     ]
	*   }
	* );
	*
	* // Request a replacement instead of a refund
	* const { data: replacement } = await sdk.order.createOrderReturn(
	*   { order_number: "ORD-2024-001" },
	*   {
	*     requested_settlement: "replacement",
	*     items: [
	*       {
	*         shipment_number: "SHIP-2024-001",
	*         product_id: "prod_01H9XYZ12345",
	*         variant_id: null,
	*         quantity: 2,
	*         return_reason: "Wrong size delivered"
	*       }
	*     ]
	*   }
	* );
	*
	* if (error) {
	*   console.error("Failed to create return:", error.message);
	* } else {
	*   console.log("Return created:", data.order_return?.request_number);
	*   console.log("Return status:", data.order_return?.status);
	* }
	* ```
	*/
	async createOrderReturn(pathParams, body) {
		return this.executeRequest(() => this.client.POST("/orders/{order_number}/returns", {
			params: { path: pathParams },
			body
		}));
	}
	/**
	* Get the full detail of a return request
	*
	* @description Returns the return request along with its linked return order, replacement order,
	* refunds, and signed URLs for any uploaded attachments.
	*
	* @param pathParams - Order number and return number path parameters
	* @returns Promise with return request details
	* @example
	* ```typescript
	* const { data, error } = await sdk.order.getOrderReturnDetails({
	*   order_number: "ORD-2024-001",
	*   return_number: "RET-2024-001"
	* });
	*
	* if (error) {
	*   console.error("Failed to get return details:", error.message);
	* } else {
	*   const orderReturn = data.order_return;
	*   console.log("Return status:", orderReturn?.status);
	*   console.log("Return order:", orderReturn?.return_order?.order_number);
	*   console.log("Replacement order:", orderReturn?.replacement_order?.order_number);
	*   console.log("Refunds:", orderReturn?.refund?.length || 0);
	*   console.log("Attachment images:", orderReturn?.attachments?.images);
	* }
	* ```
	*/
	async getOrderReturnDetails(pathParams) {
		return this.executeRequest(() => this.client.GET("/orders/{order_number}/returns/{return_number}", { params: { path: pathParams } }));
	}
	/**
	* Upload supporting attachments for a return request
	*
	* @description Uploads images and videos that evidence the condition of the returned items.
	*
	* @param pathParams - Order number and return number path parameters
	* @param formData - Form data containing image and video files
	* @returns Promise with upload confirmation
	* @example
	* ```typescript
	* const input = document.querySelector<HTMLInputElement>("#image-input");
	* const imageFiles = Array.from(input?.files ?? []);
	*
	* const { data, error } = await sdk.order.uploadOrderReturnAttachments(
	*   { order_number: "ORD-2024-001", return_number: "RET-2024-001" },
	*   {
	*     images: imageFiles,
	*     videos: [new File(["video data"], "damage.mp4", { type: "video/mp4" })]
	*   }
	* );
	*
	* if (error) {
	*   console.error("Failed to upload attachments:", error.message);
	* } else {
	*   console.log("Attachments uploaded:", data.success);
	*   console.log("Message:", data.message);
	* }
	* ```
	*/
	async uploadOrderReturnAttachments(pathParams, formData) {
		return this.executeRequest(() => this.client.POST("/orders/{order_number}/returns/{return_number}/attachments", {
			params: { path: pathParams },
			body: formData,
			bodySerializer: (body) => toFormData(body)
		}));
	}
	/**
	* Cancel a return request
	*
	* @param pathParams - Order number and return number path parameters
	* @param body - Cancellation request body
	* @returns Promise with the updated return request
	* @example
	* ```typescript
	* const { data, error } = await sdk.order.cancelOrderReturn(
	*   { order_number: "ORD-2024-001", return_number: "RET-2024-001" },
	*   { reason: "Decided to keep the product" }
	* );
	*
	* if (error) {
	*   console.error("Failed to cancel return:", error.message);
	* } else {
	*   console.log("Return cancelled");
	*   console.log("Updated status:", data.order_return?.status);
	* }
	* ```
	*/
	async cancelOrderReturn(pathParams, body) {
		return this.executeRequest(() => this.client.POST("/orders/{order_number}/returns/{return_number}/cancel", {
			params: { path: pathParams },
			body
		}));
	}
	/**
	* List the invoices issued for an order
	*
	* Returns the Commerce Engine-issued invoices of the shopper's order. Seller
	* and external invoices aren't included. Reading never issues an invoice.
	*
	* @param pathParams - Order number path parameters
	* @returns Promise with the order's invoices
	* @example
	* ```typescript
	* const { data, error } = await sdk.order.listOrderInvoices({
	*   order_number: "ORD-2024-001"
	* });
	*
	* if (error) {
	*   console.error("Failed to list invoices:", error.message);
	* } else {
	*   data.invoices.forEach(invoice => {
	*     console.log(`${invoice.invoice_number}: ${invoice.grand_total}`);
	*   });
	* }
	* ```
	*/
	async listOrderInvoices(pathParams) {
		return this.executeRequest(() => this.client.GET("/orders/{order_number}/invoices", { params: { path: pathParams } }));
	}
	/**
	* Get an issued invoice
	*
	* Pass the invoice number exactly as issued, slashes included; the SDK
	* encodes it for the URL.
	*
	* @param pathParams - Invoice number path parameters
	* @returns Promise with the invoice
	* @example
	* ```typescript
	* const { data, error } = await sdk.order.getInvoice({
	*   invoice_number: "INV/2024-25/000123"
	* });
	*
	* if (error) {
	*   console.error("Failed to get invoice:", error.message);
	* } else {
	*   console.log("Invoice date:", data.invoice.invoice_date);
	*   console.log("Total:", data.invoice.grand_total);
	*   data.invoice.tax_summary?.forEach(row => {
	*     console.log(`${row.tax_rate}%: ${row.tax}`);
	*   });
	* }
	* ```
	*/
	async getInvoice(pathParams) {
		return this.executeRequest(() => this.client.GET("/orders/invoices/{invoice_number}", { params: { path: pathParams } }));
	}
	/**
	* Download an issued invoice as a PDF
	*
	* @param pathParams - Invoice number path parameters
	* @param query - Optional download options (`with_layout`)
	* @returns Promise with the invoice PDF as a Blob
	* @example
	* ```typescript
	* const { data, error } = await sdk.order.downloadInvoice({
	*   invoice_number: "INV/2024-25/000123"
	* });
	*
	* if (error) {
	*   console.error("Failed to download invoice:", error.message);
	* } else {
	*   const url = URL.createObjectURL(data);
	*   window.open(url);
	* }
	* ```
	*/
	async downloadInvoice(pathParams, query) {
		return this.executeRequest(async () => {
			const { data, ...result } = await this.client.GET("/orders/invoices/{invoice_number}/download", {
				params: {
					path: pathParams,
					query
				},
				parseAs: "blob"
			});
			return {
				...result,
				data: data === void 0 ? void 0 : { content: data }
			};
		});
	}
	/**
	* Get the invoice of a shipment
	*
	* @param pathParams - Shipment reference number path parameters
	* @returns Promise with the shipment's invoice
	* @example
	* ```typescript
	* const { data, error } = await sdk.order.getShipmentInvoice({
	*   reference_number: "SHP-2024-001"
	* });
	*
	* if (error) {
	*   console.error("Failed to get shipment invoice:", error.message);
	* } else {
	*   console.log("Invoice:", data.invoice.invoice_number);
	*   console.log("Items:", data.invoice.items.length);
	* }
	* ```
	*/
	async getShipmentInvoice(pathParams) {
		return this.executeRequest(() => this.client.GET("/shipping/shipments/{reference_number}/invoice", { params: { path: pathParams } }));
	}
	/**
	* Download the invoice of a shipment as a PDF
	*
	* @param pathParams - Shipment reference number path parameters
	* @param query - Optional download options (`invoice_source`, `with_layout`)
	* @returns Promise with the shipment invoice PDF as a Blob
	* @example
	* ```typescript
	* const { data, error } = await sdk.order.downloadShipmentInvoice(
	*   { reference_number: "SHP-2024-001" },
	*   { invoice_source: "seller" }
	* );
	*
	* if (error) {
	*   console.error("Failed to download shipment invoice:", error.message);
	* } else {
	*   const url = URL.createObjectURL(data);
	*   window.open(url);
	* }
	* ```
	*/
	async downloadShipmentInvoice(pathParams, query) {
		return this.executeRequest(async () => {
			const { data, ...result } = await this.client.GET("/shipping/shipments/{reference_number}/download-invoice", {
				params: {
					path: pathParams,
					query
				},
				parseAs: "blob"
			});
			return {
				...result,
				data: data === void 0 ? void 0 : { content: data }
			};
		});
	}
	/**
	* List the credit notes issued for an order
	*
	* Credit notes are issued when invoiced goods are returned or cancelled. A
	* payment refund alone doesn't create one. The list is empty when the order
	* has none.
	*
	* @param pathParams - Order number path parameters
	* @returns Promise with the order's credit notes
	* @example
	* ```typescript
	* const { data, error } = await sdk.order.listOrderCreditNotes({
	*   order_number: "ORD-2024-001"
	* });
	*
	* if (error) {
	*   console.error("Failed to list credit notes:", error.message);
	* } else {
	*   data.credit_notes.forEach(note => {
	*     console.log(`${note.number}: ${note.total} (${note.reason})`);
	*   });
	* }
	* ```
	*/
	async listOrderCreditNotes(pathParams) {
		return this.executeRequest(() => this.client.GET("/orders/{order_number}/credit-notes", { params: { path: pathParams } }));
	}
	/**
	* Download a credit note as a PDF
	*
	* Pass the credit-note number exactly as issued, slashes included; the SDK
	* encodes it for the URL.
	*
	* @param pathParams - Credit-note number path parameters
	* @returns Promise with the credit note PDF as a Blob
	* @example
	* ```typescript
	* const { data, error } = await sdk.order.downloadCreditNote({
	*   number: "CN/2024-25/000045"
	* });
	*
	* if (error) {
	*   console.error("Failed to download credit note:", error.message);
	* } else {
	*   const url = URL.createObjectURL(data);
	*   window.open(url);
	* }
	* ```
	*/
	async downloadCreditNote(pathParams) {
		return this.executeRequest(async () => {
			const { data, ...result } = await this.client.GET("/orders/credit-notes/{number}/download", {
				params: { path: pathParams },
				parseAs: "blob"
			});
			return {
				...result,
				data: data === void 0 ? void 0 : { content: data }
			};
		});
	}
};
/**
* Client for interacting with payment endpoints
*/
var PaymentsClient = class extends SessionStorefrontAPIClient {
	/**
	* List all available payment methods
	*
	* @param queryParams - Query parameters containing the payment method type and payment provider slug
	* @returns Promise with list of payment methods
	* @example
	* ```typescript
	* const { data, error } = await sdk.payments.listPaymentMethods({
	*   payment_method_type: "card",
	*   payment_provider_slug: "payu"
	* });
	*
	* if (error) {
	*   console.error("Failed to list payment methods:", error.message);
	* } else {
	*   console.log("Payment methods:", data.payment_methods);
	*
	*   data.payment_methods?.forEach(method => {
	*     console.log("Payment method:", method.name);
	*     console.log("Provider:", method.payment_provider_slug);
	*   });
	* }
	* ```
	*/
	async listPaymentMethods(queryParams) {
		return this.executeRequest(() => this.client.GET("/payments/payment-methods", { params: { query: queryParams } }));
	}
	/**
	* Verify a UPI Virtual Payment Address (VPA)
	*
	* @description The Virtual Payment Address or VPA is a unique ID given to an individual
	* using the Unified Payment Interface (UPI) service to send or receive money.
	* Validating the VPA helps reduce payment failure rates due to incorrect VPA.
	*
	* @param queryParams - Query parameters containing the VPA to verify
	* @returns Promise with VPA verification result
	* @example
	* ```typescript
	* const { data, error } = await sdk.payments.verifyVpa({
	*   vpa: "user@upi"
	* });
	*
	* if (error) {
	*   console.error("Failed to verify VPA:", error.message);
	* } else {
	*   console.log("VPA:", data.vpa);
	*   console.log("Status:", data.status);
	*
	*   if (data.status === "valid") {
	*     console.log("VPA is valid and can be used for UPI payments");
	*   } else {
	*     console.log("VPA is invalid, please check and try again");
	*   }
	* }
	* ```
	*/
	async verifyVpa(queryParams) {
		return this.executeRequest(() => this.client.GET("/payments/verify-vpa", { params: { query: queryParams } }));
	}
	/**
	* Get card information
	*
	* Retrieves card information based on the initial 9 digits (card BIN) of the card number.
	*
	* @param queryParams - Query parameters containing the card BIN
	* @returns Promise with card information
	* @example
	* ```typescript
	* const { data, error } = await sdk.payments.getCardInfo({
	*   cardbin: "411111111"
	* });
	*
	* if (error) {
	*   console.error("Failed to get card information:", error.message);
	* } else {
	*   console.log("Card information:", data.card_info);
	* }
	* ```
	*/
	async getCardInfo(queryParams) {
		return this.executeRequest(() => this.client.GET("/payments/card-info", { params: { query: queryParams } }));
	}
	/**
	* Authenticate a direct OTP for payment verification
	*
	* @description Used to authenticate OTP during payment flows that require 2FA verification.
	* The txn_id and challenge_id can be obtained from the create order API response
	* under the payment_info.authentication.params object.
	*
	* @param body - OTP authentication request body
	* @returns Promise with authentication result
	* @example
	* ```typescript
	* // After creating an order, if OTP authentication is required:
	* const { data, error } = await sdk.payments.authenticateDirectOtp({
	*   txn_id: "txn_01H9XYZ12345ABCDE",
	*   challenge_id: "challenge_01H9XYZ12345ABCDE",
	*   otp: "123456"
	* });
	*
	* if (error) {
	*   console.error("OTP authentication failed:", error.message);
	* } else {
	*   console.log("Authentication success:", data.success);
	*   console.log("Message:", data.message);
	* }
	* ```
	*/
	async authenticateDirectOtp(body) {
		return this.executeRequest(() => this.client.POST("/payments/authenticate-direct-otp", { body }));
	}
	/**
	* Resend a direct OTP for payment verification
	*
	* @description Used to resend OTP during payment flows that require 2FA verification.
	* The txn_id and challenge_id can be obtained from the create order API response
	* under the payment_info.authentication.params object.
	*
	* @param body - OTP resend request body
	* @returns Promise with new payment info containing updated OTP challenge
	* @example
	* ```typescript
	* // If user didn't receive OTP or it expired:
	* const { data, error } = await sdk.payments.resendDirectOtp({
	*   txn_id: "txn_01H9XYZ12345ABCDE",
	*   challenge_id: "challenge_01H9XYZ12345ABCDE"
	* });
	*
	* if (error) {
	*   console.error("Failed to resend OTP:", error.message);
	* } else {
	*   console.log("OTP resent successfully");
	*   console.log("New payment info:", data.payment_info);
	* }
	* ```
	*/
	async resendDirectOtp(body) {
		return this.executeRequest(() => this.client.POST("/payments/resend-direct-otp", { body }));
	}
	/**
	* Verify an IFSC code and resolve its bank branch details
	*
	* @description Resolves an 11-character Indian Financial System Code (IFSC) to bank,
	* branch, and supported payment rail details. Useful for validating user-entered IFSC
	* codes before creating bank accounts or mandates.
	*
	* @param pathParams - Path parameters containing the IFSC code
	* @returns Promise with IFSC details
	* @example
	* ```typescript
	* const { data, error } = await sdk.payments.verifyIfscCode({
	*   ifsc_code: "HDFC0001234"
	* });
	*
	* if (error) {
	*   console.error("Failed to verify IFSC:", error.message);
	* } else {
	*   console.log("Bank:", data.ifsc.bank);
	*   console.log("Branch:", data.ifsc.branch);
	*   console.log("Supports UPI:", data.ifsc.upi);
	* }
	* ```
	*/
	async verifyIfscCode(pathParams) {
		return this.executeRequest(() => this.client.GET("/payments/ifsc-lookup/{ifsc_code}", { params: { path: pathParams } }));
	}
	/**
	* Generate hash.
	* Generate PayU hash
	*
	* @param body - Request fields
	* @returns Promise with the response content.
	* @example
	* ```typescript
	* const { data, error } = await sdk.payments.generateHash({ payment_gateway: "payu", plain_text: "merchant-key|transaction-id|amount|product|name|email" });
	* ```
	*/
	async generateHash(body) {
		return this.executeRequest(() => this.client.POST("/payments/generate-hash", { body }));
	}
};
/**
* Client for interacting with helper endpoints
*/
var BaseHelpersClient = class extends StorefrontAPIClientBase {
	/**
	* Get a list of countries
	*
	* @returns Promise with countries
	*
	* @example
	* ```typescript
	* const { data, error } = await sdk.helpers.listCountries();
	*
	* if (error) {
	*   console.error("Failed to get countries:", error);
	*   return;
	* }
	*
	* console.log("Countries found:", data.countries?.length || 0);
	*
	* data.countries?.forEach(country => {
	*   console.log(`Country: ${country.country_name} (${country.country_iso_code})`);
	*   console.log("Currency:", country.currency_code);
	* });
	* ```
	*/
	async listCountries() {
		return this.executeRequest(() => this.client.GET("/common/countries", {}));
	}
	/**
	* Get a list of states for a country
	*
	* @param pathParams - Path parameters
	* @returns Promise with states
	*
	* @example
	* ```typescript
	* const { data, error } = await sdk.helpers.listCountryStates({
	*   country_iso_code: "IN"
	* });
	*
	* if (error) {
	*   console.error("Failed to get states:", error);
	*   return;
	* }
	*
	* console.log("States found:", data.states?.length || 0);
	*
	* data.states?.forEach(state => {
	*   console.log(`State: ${state.name} (${state.iso_code})`);
	* });
	*
	* // Get states for different country
	* const { data: usStates, error: usError } = await sdk.helpers.listCountryStates({
	*   country_iso_code: "US"
	* });
	*
	* if (usError) {
	*   console.error("Failed to get US states:", usError);
	*   return;
	* }
	*
	* console.log("US States:", usStates.states?.map(s => s.name).join(", "));
	* ```
	*/
	async listCountryStates(pathParams) {
		return this.executeRequest(() => this.client.GET("/common/countries/{country_iso_code}/states", { params: { path: pathParams } }));
	}
	/**
	* Get pincodes for a country
	*
	* @param pathParams - Path parameters
	* @returns Promise with pincodes
	*
	* @example
	* ```typescript
	* const { data, error } = await sdk.helpers.listCountryPincodes({
	*   country_iso_code: "IN"
	* });
	*
	* if (error) {
	*   console.error("Failed to get pincodes:", error);
	*   return;
	* }
	*
	* console.log("Pincodes found:", data.pincodes?.length || 0);
	*
	* data.pincodes?.forEach(pincode => {
	*   console.log(`Pincode: ${pincode.pincode} - ${pincode.city}, ${pincode.state_name}`);
	* });
	*
	* // Get pincodes for different country
	* const { data: usPincodes, error: usError } = await sdk.helpers.listCountryPincodes({
	*   country_iso_code: "US"
	* });
	*
	* if (usError) {
	*   console.error("Failed to get US pincodes:", usError);
	*   return;
	* }
	*
	* console.log("US Pincodes:", usPincodes.pincodes?.map(p => p.pincode).join(", "));
	* ```
	*/
	async listCountryPincodes(pathParams, queryParams) {
		return this.executeRequest(() => this.client.GET("/common/countries/{country_iso_code}/pincodes", { params: {
			path: pathParams,
			query: queryParams
		} }));
	}
};
/**
* Client for interacting with helper endpoints
*/
var PublicHelpersClient = class extends BaseHelpersClient {
	constructor(config) {
		super(config);
		attachPublicAuth(this);
	}
};
/**
* Client for interacting with helper endpoints
*/
var HelpersClient = class extends BaseHelpersClient {
	constructor(config) {
		super(config);
		attachSessionAuth(this, config.sessionManager);
	}
	/**
	* Subscribe to newsletter.
	*
	* @param body - Request fields
	* @returns Promise with the response.
	* @example
	* ```typescript
	* const { data, error } = await sdk.helpers.subscribeToNewsletter({ email: "jane@example.com" });
	* ```
	*/
	async subscribeToNewsletter(body) {
		return this.executeRequest(() => this.client.POST("/campaigns/newsletter-subscribe", { body }));
	}
};
/**
* Client for interacting with customer endpoints
*/
var CustomerClient = class extends SessionStorefrontAPIClient {
	async listAddresses(pathParamsOrQuery, queryParams) {
		const hasPathParams = queryParams !== void 0 || !!pathParamsOrQuery && typeof pathParamsOrQuery === "object" && "customer_id" in pathParamsOrQuery;
		const pathParams = hasPathParams ? pathParamsOrQuery : {};
		const resolvedPathParams = await this.resolveCustomerPathParams(pathParams);
		const resolvedQueryParams = hasPathParams ? queryParams : pathParamsOrQuery;
		return this.executeRequest(() => this.client.GET("/customers/{customer_id}/addresses", { params: {
			path: resolvedPathParams,
			query: resolvedQueryParams
		} }));
	}
	async createAddress(pathParamsOrBody, maybeBody) {
		const pathParams = maybeBody ? pathParamsOrBody : {};
		const body = maybeBody ?? pathParamsOrBody;
		const resolvedPathParams = await this.resolveCustomerPathParams(pathParams);
		return this.executeRequest(() => this.client.POST("/customers/{customer_id}/addresses", {
			params: { path: resolvedPathParams },
			body
		}));
	}
	async getAddress(pathParams) {
		const resolvedPathParams = await this.resolveCustomerPathParams(pathParams);
		return this.executeRequest(() => this.client.GET("/customers/{customer_id}/addresses/{address_id}", { params: { path: resolvedPathParams } }));
	}
	async updateAddress(pathParams, body) {
		const resolvedPathParams = await this.resolveCustomerPathParams(pathParams);
		return this.executeRequest(() => this.client.PUT("/customers/{customer_id}/addresses/{address_id}", {
			params: { path: resolvedPathParams },
			body
		}));
	}
	async deleteAddress(pathParams) {
		const resolvedPathParams = await this.resolveCustomerPathParams(pathParams);
		return this.executeRequest(() => this.client.DELETE("/customers/{customer_id}/addresses/{address_id}", { params: { path: resolvedPathParams } }));
	}
	/**
	* Get the store's loyalty program
	*
	* @description Retrieves the store's current loyalty program: the one that has started and
	* has status `active` or `expired`. Returns a 404 when the store has none.
	*
	* @returns Promise with the loyalty program
	*
	* @example
	* ```typescript
	* const { data, error } = await sdk.customer.getLoyaltyProgram();
	*
	* if (error) {
	*   console.error("Failed to get loyalty program:", error);
	*   return;
	* }
	*
	* const program = data?.loyalty_program;
	* console.log("Loyalty program:", program?.name);
	* console.log("Status:", program?.status);
	* console.log("Tiers:", program?.tiers.map((tier) => tier.name));
	* ```
	*/
	async getLoyaltyProgram() {
		return this.executeRequest(() => this.client.GET("/customers/loyalty-program"));
	}
	async getLoyaltyDetails(pathParams = {}) {
		const resolvedPathParams = await this.resolveCustomerPathParams(pathParams);
		return this.executeRequest(() => this.client.GET("/customers/{customer_id}/loyalty", { params: { path: resolvedPathParams } }));
	}
	async listLoyaltyPointsActivity(pathParamsOrQuery, queryParams) {
		const hasPathParams = queryParams !== void 0 || !!pathParamsOrQuery && typeof pathParamsOrQuery === "object" && "customer_id" in pathParamsOrQuery;
		const pathParams = hasPathParams ? pathParamsOrQuery : {};
		const resolvedPathParams = await this.resolveCustomerPathParams(pathParams);
		const resolvedQueryParams = hasPathParams ? queryParams : pathParamsOrQuery;
		return this.executeRequest(() => this.client.GET("/customers/{customer_id}/loyalty-points-activity", { params: {
			path: resolvedPathParams,
			query: resolvedQueryParams
		} }));
	}
	async listCustomerReviews(pathParams = {}) {
		const resolvedPathParams = await this.resolveCustomerPathParams(pathParams);
		return this.executeRequest(() => this.client.GET("/customers/{customer_id}/reviews", { params: { path: resolvedPathParams } }));
	}
	async listSavedPaymentMethods(pathParams = {}, queryParams) {
		const resolvedPathParams = await this.resolveCustomerPathParams(pathParams);
		return this.executeRequest(() => this.client.GET("/customers/{customer_id}/payment-methods", { params: {
			path: resolvedPathParams,
			query: queryParams
		} }));
	}
	async listCustomerCards(pathParams = {}) {
		const resolvedPathParams = await this.resolveCustomerPathParams(pathParams);
		return this.executeRequest(() => this.client.GET("/customers/{customer_id}/cards", { params: { path: resolvedPathParams } }));
	}
	async listBankAccounts(pathParamsOrQuery, queryParams) {
		const hasPathParams = queryParams !== void 0 || !!pathParamsOrQuery && typeof pathParamsOrQuery === "object" && "customer_id" in pathParamsOrQuery;
		const pathParams = hasPathParams ? pathParamsOrQuery : {};
		const resolvedPathParams = await this.resolveCustomerPathParams(pathParams);
		const resolvedQueryParams = hasPathParams ? queryParams : pathParamsOrQuery;
		return this.executeRequest(() => this.client.GET("/customers/{customer_id}/bank-accounts", { params: {
			path: resolvedPathParams,
			query: resolvedQueryParams
		} }));
	}
	async createBankAccount(pathParamsOrBody, maybeBody) {
		const pathParams = maybeBody ? pathParamsOrBody : {};
		const body = maybeBody ?? pathParamsOrBody;
		const resolvedPathParams = await this.resolveCustomerPathParams(pathParams);
		return this.executeRequest(() => this.client.POST("/customers/{customer_id}/bank-accounts", {
			params: { path: resolvedPathParams },
			body
		}));
	}
	async getBankAccount(pathParams) {
		const resolvedPathParams = await this.resolveCustomerPathParams(pathParams);
		return this.executeRequest(() => this.client.GET("/customers/{customer_id}/bank-accounts/{account_id}", { params: { path: resolvedPathParams } }));
	}
	async updateBankAccount(pathParams, body) {
		const resolvedPathParams = await this.resolveCustomerPathParams(pathParams);
		return this.executeRequest(() => this.client.PUT("/customers/{customer_id}/bank-accounts/{account_id}", {
			params: { path: resolvedPathParams },
			body
		}));
	}
	async deleteBankAccount(pathParams) {
		const resolvedPathParams = await this.resolveCustomerPathParams(pathParams);
		return this.executeRequest(() => this.client.DELETE("/customers/{customer_id}/bank-accounts/{account_id}", { params: { path: resolvedPathParams } }));
	}
	async verifyBankAccount(pathParams, body) {
		const resolvedPathParams = await this.resolveCustomerPathParams(pathParams);
		return this.executeRequest(() => this.client.POST("/customers/{customer_id}/bank-accounts/{account_id}/verify", {
			params: { path: resolvedPathParams },
			body
		}));
	}
	async getCreditBalance(pathParams = {}) {
		const resolvedPathParams = await this.resolveCustomerPathParams(pathParams);
		return this.executeRequest(() => this.client.GET("/customers/{customer_id}/credit-balance", { params: { path: resolvedPathParams } }));
	}
	async getCreditLineBalance(pathParams = {}) {
		const resolvedPathParams = await this.resolveCustomerPathParams(pathParams);
		return this.executeRequest(() => this.client.GET("/customers/{customer_id}/credit-line-balance", { params: { path: resolvedPathParams } }));
	}
	async listMandates(pathParams = {}) {
		const resolvedPathParams = await this.resolveCustomerPathParams(pathParams);
		return this.executeRequest(() => this.client.GET("/customers/{customer_id}/mandates", { params: { path: resolvedPathParams } }));
	}
	async createMandate(pathParamsOrBody, maybeBody) {
		const pathParams = maybeBody ? pathParamsOrBody : {};
		const body = maybeBody ?? pathParamsOrBody;
		const resolvedPathParams = await this.resolveCustomerPathParams(pathParams);
		return this.executeRequest(() => this.client.POST("/customers/{customer_id}/mandates", {
			params: { path: resolvedPathParams },
			body
		}));
	}
	async getMandate(pathParams, queryParams) {
		const resolvedPathParams = await this.resolveCustomerPathParams(pathParams);
		return this.executeRequest(() => this.client.GET("/customers/{customer_id}/mandates/{mandate_id}", { params: {
			path: resolvedPathParams,
			query: queryParams
		} }));
	}
	async pauseMandate(pathParams) {
		const resolvedPathParams = await this.resolveCustomerPathParams(pathParams);
		return this.executeRequest(() => this.client.POST("/customers/{customer_id}/mandates/{mandate_id}/pause", { params: { path: resolvedPathParams } }));
	}
	async resumeMandate(pathParams) {
		const resolvedPathParams = await this.resolveCustomerPathParams(pathParams);
		return this.executeRequest(() => this.client.POST("/customers/{customer_id}/mandates/{mandate_id}/resume", { params: { path: resolvedPathParams } }));
	}
	async revokeMandate(pathParams) {
		const resolvedPathParams = await this.resolveCustomerPathParams(pathParams);
		return this.executeRequest(() => this.client.POST("/customers/{customer_id}/mandates/{mandate_id}/revoke", { params: { path: resolvedPathParams } }));
	}
	async listMandateDebitSchedules(pathParamsOrQuery, queryParams) {
		const hasPathParams = queryParams !== void 0 || !!pathParamsOrQuery && typeof pathParamsOrQuery === "object" && "customer_id" in pathParamsOrQuery;
		const pathParams = hasPathParams ? pathParamsOrQuery : {};
		const resolvedPathParams = await this.resolveCustomerPathParams(pathParams);
		const resolvedQueryParams = hasPathParams ? queryParams : pathParamsOrQuery;
		return this.executeRequest(() => this.client.GET("/customers/{customer_id}/mandate-debit-schedules", { params: {
			path: resolvedPathParams,
			query: resolvedQueryParams
		} }));
	}
	async listAuthorizedSellers(pathParamsOrQuery, queryParams) {
		const hasPathParams = queryParams !== void 0 || !!pathParamsOrQuery && typeof pathParamsOrQuery === "object" && "id" in pathParamsOrQuery;
		const pathParams = hasPathParams ? pathParamsOrQuery : {};
		const resolvedPathParams = { id: await this.resolveCurrentCustomerId(pathParams.id) };
		const resolvedQueryParams = hasPathParams ? queryParams : pathParamsOrQuery;
		return this.executeRequest(() => this.client.GET("/customers/{id}/authorized-sellers", { params: {
			path: resolvedPathParams,
			query: resolvedQueryParams
		} }));
	}
	/**
	* List all documents.
	* List all documents added by a particular customer.
	*
	* @param pathParams - Resource identifiers; omitted customer_id resolves from the active session
	* @param query - Filters and pagination
	* @returns Promise with the response content.
	* @example
	* ```typescript
	* const { data, error } = await sdk.customer.listDocuments({}, { page: 1 });
	* ```
	*/
	async listDocuments(pathParams = {}, query) {
		const resolvedPathParams = await this.resolveCustomerPathParams(pathParams);
		return this.executeRequest(() => this.client.GET("/customers/{customer_id}/documents", { params: {
			path: resolvedPathParams,
			query
		} }));
	}
	async createDocument(pathParamsOrBody, providedBody) {
		const pathParams = providedBody === void 0 ? {} : pathParamsOrBody;
		const body = providedBody ?? pathParamsOrBody;
		const resolvedPathParams = await this.resolveCustomerPathParams(pathParams);
		return this.executeRequest(() => this.client.POST("/customers/{customer_id}/documents", {
			params: { path: resolvedPathParams },
			body,
			bodySerializer: (value) => "file" in value ? toFormData(value) : JSON.stringify(value)
		}));
	}
	async verifyDocument(pathParamsOrBody, providedBody) {
		const pathParams = providedBody === void 0 ? {} : pathParamsOrBody;
		const body = providedBody ?? pathParamsOrBody;
		const resolvedPathParams = await this.resolveCustomerPathParams(pathParams);
		return this.executeRequest(() => this.client.POST("/customers/{customer_id}/documents/verify", {
			params: { path: resolvedPathParams },
			body
		}));
	}
	/**
	* Retrieve document detail.
	*
	* @param pathParams - Resource identifiers; omitted customer_id resolves from the active session
	* @returns Promise with the response content.
	* @example
	* ```typescript
	* const { data, error } = await sdk.customer.getDocument({ customer_id: "customer-123", document_id: "document-123" });
	* ```
	*/
	async getDocument(pathParams) {
		const resolvedPathParams = await this.resolveCustomerPathParams(pathParams);
		return this.executeRequest(() => this.client.GET("/customers/{customer_id}/documents/{document_id}", { params: { path: resolvedPathParams } }));
	}
	/**
	* Update document detail.
	*
	* @param pathParams - Resource identifiers; omitted customer_id resolves from the active session
	* @param formData - Multipart fields and Blob or File uploads
	* @returns Promise with the response content.
	* @example
	* ```typescript
	* const { data, error } = await sdk.customer.updateDocument({ customer_id: "customer-123", document_id: "document-123" }, { modified_reason: "Renewed document" });
	* ```
	*/
	async updateDocument(pathParams, formData) {
		const resolvedPathParams = await this.resolveCustomerPathParams(pathParams);
		return this.executeRequest(() => this.client.PUT("/customers/{customer_id}/documents/{document_id}", {
			params: { path: resolvedPathParams },
			body: formData,
			bodySerializer: (body) => toFormData(body)
		}));
	}
	/**
	* Delete document.
	*
	* @param pathParams - Resource identifiers; omitted customer_id resolves from the active session
	* @returns Promise with the response.
	* @example
	* ```typescript
	* const { data, error } = await sdk.customer.deleteDocument({ customer_id: "customer-123", document_id: "document-123" });
	* ```
	*/
	async deleteDocument(pathParams) {
		const resolvedPathParams = await this.resolveCustomerPathParams(pathParams);
		return this.executeRequest(() => this.client.DELETE("/customers/{customer_id}/documents/{document_id}", { params: { path: resolvedPathParams } }));
	}
};
/**
* Client for interacting with store config endpoints
*/
var BaseStoreConfigClient = class extends StorefrontAPIClientBase {
	/**
	* Check store existence
	*
	* @description Checks whether a store with the configured store ID exists.
	* Returns `success: true` if the store exists, `false` otherwise.
	*
	* @returns Promise with store existence check result
	* @example
	* ```typescript
	* const { data, error } = await sdk.store.checkStore();
	*
	* if (error) {
	*   console.error("Failed to check store:", error.message);
	* } else {
	*   console.log("Store exists:", data.success);
	* }
	* ```
	*/
	async checkStore() {
		return this.executeRequest(() => this.client.GET("/store/check"));
	}
	/**
	* Get store config
	*
	* @returns Promise with store configuration data
	*
	* @example
	* ```typescript
	* const { data, error } = await sdk.store.getStoreConfig();
	*
	* if (error) {
	*   console.error('Failed to get store config:', error.message);
	*   return;
	* }
	*
	* // Access store configuration data
	* const storeConfig = data.store_config;
	* console.log('Store brand:', storeConfig.brand?.name);
	* console.log('Currency:', storeConfig.currency.code);
	* console.log('KYC enabled:', storeConfig.is_kyc_enabled);
	* console.log('Customer groups enabled:', storeConfig.is_customer_group_enabled);
	* ```
	*/
	async getStoreConfig() {
		return this.executeRequest(() => this.client.GET("/store/config"));
	}
	/**
	* List customer attributes
	*
	* @description Lists the store's customer attributes that shoppers see, ordered by `name`.
	* Use them to build profile forms: shoppers can set the `custom` attributes that aren't
	* `is_readonly` with `sdk.auth.updateUserAttributes()`. The `linked` ones are what
	* `sdk.auth.forgotUsername()` takes. Works with the store's API key alone or any access token.
	*
	* @param queryParams - Optional pagination and filters (`is_readonly`, `kind`)
	* @returns Promise with the attributes and pagination
	*
	* @example
	* ```typescript
	* const { data, error } = await sdk.store.listCustomerAttributes();
	*
	* if (error) {
	*   console.error("Failed to list customer attributes:", error.message);
	*   return;
	* }
	*
	* data.attributes.forEach((attribute) => {
	*   console.log(`${attribute.name} (${attribute.slug}):`, attribute.attribute_type);
	* });
	*
	* // Only the attributes shoppers can set
	* const { data: editable } = await sdk.store.listCustomerAttributes({
	*   kind: "custom",
	*   is_readonly: false,
	* });
	*
	* // The KYC document attributes forgot-username takes
	* const { data: linked } = await sdk.store.listCustomerAttributes({
	*   kind: "linked",
	* });
	* ```
	*/
	async listCustomerAttributes(queryParams) {
		return this.executeRequest(() => this.client.GET("/auth/attributes", { params: { query: queryParams } }));
	}
};
/**
* Client for interacting with store config endpoints
*/
var PublicStoreConfigClient = class extends BaseStoreConfigClient {
	constructor(config) {
		super(config);
		attachPublicAuth(this);
	}
};
/**
* Client for interacting with store config endpoints
*/
var StoreConfigClient = class extends BaseStoreConfigClient {
	constructor(config) {
		super(config);
		attachSessionAuth(this, config.sessionManager);
	}
	/**
	* List KYC documents.
	* Retrieves the list of KYC document types required for the store. Returns an array of `Kyc Document` objects defining document types, mandatory flags, and verification settings.
	*
	* @param query - Filters and pagination
	* @returns Promise with the response content.
	* @example
	* ```typescript
	* const { data, error } = await sdk.store.listKycDocument({});
	* ```
	*/
	async listKycDocument(query) {
		return this.executeRequest(() => this.client.GET("/store/kyc-document", { params: { query } }));
	}
	/**
	* List seller reviews.
	* List seller reviews by seller ID
	*
	* @param pathParams - Resource identifiers
	* @param query - Filters and pagination
	* @returns Promise with the response content.
	* @example
	* ```typescript
	* const { data, error } = await sdk.store.listSellerReviews({ id: "seller-123" }, { page: 1 });
	* ```
	*/
	async listSellerReviews(pathParams, query) {
		return this.executeRequest(() => this.client.GET("/store/sellers/{id}/reviews", { params: {
			path: pathParams,
			query
		} }));
	}
	/**
	* Retrieve seller detail.
	* Retrieve seller detail by ID
	*
	* @param pathParams - Resource identifiers
	* @returns Promise with the response content.
	* @example
	* ```typescript
	* const { data, error } = await sdk.store.getSellerDetail({ id: "seller-123" });
	* ```
	*/
	async getSellerDetail(pathParams) {
		return this.executeRequest(() => this.client.GET("/store/sellers/{id}", { params: { path: pathParams } }));
	}
};
/**
* Decode a JWT token payload without signature verification.
* This is a lightweight replacement for jose's decodeJwt.
*
* @param token - The JWT token to decode
* @returns The decoded payload
* @throws Error if the token is malformed
*/
function decodeJwt(token) {
	if (typeof token !== "string") throw new Error("Invalid token: must be a string");
	const parts = token.split(".");
	if (parts.length !== 3) throw new Error("Invalid token: must have 3 parts");
	const base64Url = parts[1];
	if (!base64Url) throw new Error("Invalid token: missing payload");
	let base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
	const padding = base64.length % 4;
	if (padding) base64 += "=".repeat(4 - padding);
	const binaryStr = atob(base64);
	const bytes = new Uint8Array(binaryStr.length);
	for (let i = 0; i < binaryStr.length; i++) bytes[i] = binaryStr.charCodeAt(i);
	const payload = JSON.parse(new TextDecoder().decode(bytes));
	if (typeof payload !== "object" || payload === null) throw new Error("Invalid token: payload must be an object");
	return payload;
}
/**
* Decode and extract user information from a JWT token
* 
* @param token - The JWT token to decode
* @returns User information or null if token is invalid
*/
function extractUserInfoFromToken(token) {
	try {
		const payload = decodeJwt(token);
		return {
			id: payload.ulid,
			email: payload.email,
			phone: payload.phone,
			countryCode: typeof payload.country_code === "string" ? payload.country_code.trim() || null : null,
			username: payload.username,
			firstName: payload.first_name,
			lastName: payload.last_name,
			storeId: payload.store_id,
			isLoggedIn: payload.is_logged_in,
			isAnonymous: payload.is_anonymous,
			customerId: payload.customer_id,
			customerGroupId: payload.customer_group_id,
			anonymousId: payload.anonymous_id,
			channel: payload.channel,
			tokenExpiry: /* @__PURE__ */ new Date(payload.exp * 1e3),
			tokenIssuedAt: /* @__PURE__ */ new Date(payload.iat * 1e3)
		};
	} catch (error) {
		console.warn("Failed to decode JWT token:", error);
		return null;
	}
}
/**
* Check if a JWT token is expired
* 
* @param token - The JWT token to check
* @param bufferSeconds - Buffer time in seconds (default: 30)
* @returns True if token is expired or will expire within buffer time
*/
function isTokenExpired(token, bufferSeconds = 30) {
	try {
		const payload = decodeJwt(token);
		if (!payload.exp) return true;
		return Math.floor(Date.now() / 1e3) >= payload.exp - bufferSeconds;
	} catch (error) {
		console.warn("Failed to decode JWT token:", error);
		return true;
	}
}
/**
* Get the user ID from a JWT token
* 
* @param token - The JWT token
* @returns User ID (ulid) or null if token is invalid
*/
function getUserIdFromToken(token) {
	return extractUserInfoFromToken(token)?.id || null;
}
/**
* Check if user is logged in based on JWT token
* 
* @param token - The JWT token
* @returns True if user is logged in, false otherwise
*/
function isUserLoggedIn(token) {
	return extractUserInfoFromToken(token)?.isLoggedIn || false;
}
/**
* Check if user is anonymous based on JWT token
* 
* @param token - The JWT token
* @returns True if user is anonymous, false otherwise
*/
function isUserAnonymous(token) {
	return extractUserInfoFromToken(token)?.isAnonymous ?? true;
}
var API_KEY_ONLY_OPERATIONS = [{
	method: "POST",
	path: "/auth/anonymous"
}];
var TOKEN_RETURNING_OPERATIONS = [
	{
		method: "POST",
		path: "/auth/login/password"
	},
	{
		method: "POST",
		path: "/auth/reset-password"
	},
	{
		method: "POST",
		path: "/auth/verify-otp"
	},
	{
		method: "POST",
		path: "/auth/forgot-username/verify-otp"
	},
	{
		method: "POST",
		path: "/auth/refresh-token"
	},
	{
		method: "POST",
		path: "/auth/logout"
	}
];
var ANONYMOUS_AUTH_OPERATION = {
	method: "POST",
	path: "/auth/anonymous"
};
function normalizeMethod(method) {
	return method.toUpperCase();
}
function normalizePathname(pathname) {
	let normalizedPathname = pathname;
	const storefrontMarkerIndex = normalizedPathname.indexOf("/storefront");
	if (storefrontMarkerIndex !== -1) normalizedPathname = normalizedPathname.slice(storefrontMarkerIndex + 11) || "/";
	if (normalizedPathname.length > 1 && normalizedPathname.endsWith("/")) return normalizedPathname.slice(0, -1);
	return normalizedPathname;
}
function matchesPathTemplate(pathTemplate, pathname) {
	const normalizedTemplate = normalizePathname(pathTemplate);
	const normalizedPathname = normalizePathname(pathname);
	const templateSegments = normalizedTemplate.split("/").filter(Boolean);
	const pathSegments = normalizedPathname.split("/").filter(Boolean);
	if (templateSegments.length !== pathSegments.length) return false;
	return templateSegments.every((templateSegment, index) => {
		if (templateSegment.startsWith("{") && templateSegment.endsWith("}")) return true;
		return templateSegment === pathSegments[index];
	});
}
function matchesOperation(method, pathname, operation) {
	return normalizeMethod(method) === operation.method && matchesPathTemplate(operation.path, pathname);
}
function matchesOperationList(method, pathname, operations) {
	return operations.some((operation) => matchesOperation(method, pathname, operation));
}
/**
* Check if a method+path pair is the anonymous auth operation.
*/
function isAnonymousAuthOperation(method, pathname) {
	return matchesOperation(method, pathname, ANONYMOUS_AUTH_OPERATION);
}
/**
* Check if a method+path pair requires API key only authentication.
*/
function isApiKeyOnlyOperation(method, pathname) {
	return matchesOperationList(method, pathname, API_KEY_ONLY_OPERATIONS);
}
/**
* Check if a method+path pair returns tokens in a successful response.
*/
function isTokenReturningOperation(method, pathname) {
	return matchesOperationList(method, pathname, TOKEN_RETURNING_OPERATIONS);
}
/** Definitive refresh refusal; transient failures keep the managed session. */
var StorefrontRefreshRejectedError = class extends Error {
	status;
	reason;
	constructor(status, reason = "rejected") {
		super(reason === "expired" ? "Refresh token expired" : `Token refresh rejected: ${status}`);
		this.name = "StorefrontRefreshRejectedError";
		this.status = status;
		this.reason = reason;
	}
};
function refreshEndsSession(error) {
	if (!error || typeof error !== "object") return false;
	const failure = error;
	return failure.name === "StorefrontRefreshRejectedError" && (failure.reason === "expired" || [
		400,
		401,
		403
	].includes(failure.status ?? 0));
}
/**
* Internal per-SDK session controller.
*
* A single instance is shared by all API clients created from the same
* `SessionStorefrontSDK`. This keeps refresh locks, token assessment, and session
* bootstrap logic coordinated in one place while preserving optional manual
* token management when `tokenStorage` is not provided.
*/
var StorefrontSessionManager = class {
	tokenStorage;
	onTokensUpdated;
	onTokensCleared;
	baseUrl;
	refreshTokenFn;
	apiKey;
	accessToken;
	refreshToken;
	initializationPromise = null;
	refreshRequestOwners = /* @__PURE__ */ new WeakMap();
	refreshPromise = null;
	bootstrapPromise = null;
	hasAssessedTokens = false;
	constructor(options) {
		this.tokenStorage = options.tokenStorage;
		this.baseUrl = options.baseUrl;
		this.apiKey = options.apiKey;
		this.onTokensUpdated = options.onTokensUpdated;
		this.onTokensCleared = options.onTokensCleared;
		this.accessToken = options.accessToken ?? null;
		this.refreshToken = options.refreshToken ?? null;
		this.refreshTokenFn = options.refreshTokenFn;
		if (this.tokenStorage && this.accessToken) this.initializationPromise = this.initializeManagedTokens(this.accessToken, this.refreshToken);
	}
	/**
	* Update the API key used by session bootstrap and refresh flows.
	*/
	setApiKey(apiKey) {
		this.apiKey = apiKey;
	}
	/**
	* Remove the API key used by session bootstrap and refresh flows.
	*/
	clearApiKey() {
		this.apiKey = void 0;
	}
	/**
	* Create the auth middleware used by each API client.
	*
	* The returned middleware shares the same session state and refresh locking
	* across all clients attached to a single `SessionStorefrontSDK` instance.
	*/
	createAuthMiddleware() {
		return {
			onRequest: async ({ request }) => this.handleRequest(request),
			onResponse: async ({ request, response }) => this.handleResponse(request, response)
		};
	}
	/**
	* Read the current authorization header without creating a new session.
	*
	* @returns A `Bearer` header value, or an empty string when no token exists
	*/
	async getAuthorizationHeader() {
		const token = await this.peekAccessToken();
		return token ? `Bearer ${token}` : "";
	}
	/**
	* Persist new session tokens.
	*
	* In managed mode, tokens are written to the configured token storage. In
	* manual mode, they are stored in memory for header injection and session
	* inspection.
	*/
	async setTokens(accessToken, refreshToken) {
		const previousTokens = await this.getCurrentTokenState();
		if (this.tokenStorage) {
			await this.awaitInitialization();
			await this.storeManagedTokens(accessToken, refreshToken ?? null);
		} else {
			this.accessToken = accessToken;
			if (refreshToken) {
				this.refreshToken = refreshToken;
				console.warn("Refresh token provided but automatic refresh is disabled because tokenStorage is not configured.");
			}
		}
		const nextTokens = await this.getCurrentTokenState();
		this.notifyTokensUpdatedIfChanged(previousTokens, nextTokens);
	}
	/**
	* Clear all session tokens managed by this controller.
	*/
	async clearTokens() {
		if (this.tokenStorage) {
			await this.awaitInitialization();
			await this.tokenStorage.clearTokens();
		} else {
			this.accessToken = null;
			this.refreshToken = null;
		}
		this.onTokensCleared?.();
	}
	/**
	* Clear all session tokens through the public session interface.
	*/
	async clear() {
		await this.clearTokens();
	}
	async peekAccessToken() {
		await this.awaitInitialization();
		if (this.tokenStorage) return this.tokenStorage.getAccessToken();
		return this.accessToken;
	}
	async peekRefreshToken() {
		await this.awaitInitialization();
		if (this.tokenStorage) return this.tokenStorage.getRefreshToken();
		return this.refreshToken;
	}
	async peekUserInfo() {
		const token = await this.peekAccessToken();
		if (!token) return null;
		return extractUserInfoFromToken(token);
	}
	async peekUserId() {
		const token = await this.peekAccessToken();
		if (!token) return null;
		return getUserIdFromToken(token);
	}
	async peekCustomerId() {
		return (await this.peekUserInfo())?.customerId ?? null;
	}
	async peekCustomerGroupId() {
		return (await this.peekUserInfo())?.customerGroupId ?? null;
	}
	async ensureAccessToken() {
		const token = await this.getOrCreateAccessToken();
		if (!token) throw new Error("No session available. Configure tokenStorage + apiKey for automatic session management, or call setTokens() to set tokens manually.");
		return token;
	}
	async ensureUserInfo() {
		const userInfo = extractUserInfoFromToken(await this.ensureAccessToken());
		if (!userInfo) throw new Error("Failed to extract user information from access token.");
		return userInfo;
	}
	async ensureUserId() {
		const userId = getUserIdFromToken(await this.ensureAccessToken());
		if (!userId) throw new Error("Failed to extract user ID from access token.");
		return userId;
	}
	async ensureCustomerId() {
		const userInfo = await this.ensureUserInfo();
		if (!userInfo.customerId) throw new Error("No customer_id available. User must be logged in (not anonymous) for this operation. Pass customer_id explicitly or log in first.");
		return userInfo.customerId;
	}
	async handleRequest(request) {
		const method = request.method;
		const pathname = getPathnameFromUrl(request.url);
		if (this.tokenStorage && method === "POST" && pathname.endsWith("/auth/refresh-token")) {
			await this.awaitInitialization();
			const tokens = await this.getCurrentTokenState();
			const body = await request.clone().json().catch(() => null);
			this.refreshRequestOwners.set(request, {
				...tokens,
				matches: !!tokens.refreshToken && body?.refresh_token === tokens.refreshToken
			});
			return request;
		}
		if (this.tokenStorage) await this.assessTokenStateOnce();
		if (isAnonymousAuthOperation(method, pathname)) return this.prepareAnonymousAuthRequest(request);
		if (isApiKeyOnlyOperation(method, pathname)) {
			this.applyApiKeyHeader(request);
			return request;
		}
		const accessToken = await this.getOrCreateAccessToken();
		if (accessToken) request.headers.set("Authorization", `Bearer ${accessToken}`);
		return request;
	}
	async handleResponse(request, response) {
		if (!this.tokenStorage) return response;
		const method = request.method;
		const pathname = getPathnameFromUrl(request.url);
		if (response.ok) {
			await this.captureTokensFromResponse(method, pathname, response);
			return response;
		}
		if (method === "POST" && pathname.endsWith("/auth/refresh-token")) {
			const owner = this.refreshRequestOwners.get(request);
			const current = await this.getCurrentTokenState();
			if ([
				400,
				401,
				403
			].includes(response.status) && owner?.matches && current.refreshToken === owner.refreshToken && current.accessToken === owner.accessToken) await this.clearTokens();
			return response;
		}
		if (response.status === 401 && !isAnonymousAuthOperation(method, pathname) && !isApiKeyOnlyOperation(method, pathname)) {
			const currentToken = await this.peekAccessToken();
			if (currentToken && isTokenExpired(currentToken, 0)) try {
				await this.refreshTokens();
				const refreshedToken = await this.peekAccessToken();
				if (refreshedToken) {
					const retryRequest = request.clone();
					retryRequest.headers.set("Authorization", `Bearer ${refreshedToken}`);
					return fetch(retryRequest);
				}
			} catch (error) {
				console.warn("Token refresh failed on 401 response:", error);
			}
		}
		return response;
	}
	async prepareAnonymousAuthRequest(request) {
		this.applyApiKeyHeader(request);
		const existingToken = await this.peekAccessToken();
		if (this.tokenStorage && existingToken && !isTokenExpired(existingToken) && isUserLoggedIn(existingToken)) return new Response(JSON.stringify({
			message: "Cannot create anonymous session while authenticated",
			success: false,
			code: "USER_ALREADY_AUTHENTICATED"
		}), {
			status: 400,
			headers: { "Content-Type": "application/json" }
		});
		if (existingToken) request.headers.set("Authorization", `Bearer ${existingToken}`);
		return request;
	}
	applyApiKeyHeader(request) {
		if (this.apiKey) request.headers.set("X-Api-Key", this.apiKey);
	}
	/**
	* Snapshot the effective token pair from storage (managed mode) or
	* in-memory fields (manual mode). Used before and after `setTokens()` to
	* detect whether the tokens actually changed.
	*/
	async getCurrentTokenState() {
		await this.awaitInitialization();
		if (this.tokenStorage) return {
			accessToken: await this.tokenStorage.getAccessToken(),
			refreshToken: await this.tokenStorage.getRefreshToken()
		};
		return {
			accessToken: this.accessToken,
			refreshToken: this.refreshToken
		};
	}
	/**
	* Fire `onTokensUpdated` only when the effective token pair differs from
	* the previous snapshot. This prevents duplicate notifications when
	* `setTokens()` is called with the same values already in storage.
	*/
	notifyTokensUpdatedIfChanged(previousTokens, nextTokens) {
		if (!this.onTokensUpdated || !nextTokens.accessToken) return;
		if (previousTokens.accessToken === nextTokens.accessToken && previousTokens.refreshToken === nextTokens.refreshToken) return;
		this.onTokensUpdated(nextTokens.accessToken, nextTokens.refreshToken ?? "");
	}
	/**
	* Internal token acquisition — returns null on failure instead of throwing.
	* Used by middleware so requests degrade gracefully.
	*/
	async getOrCreateAccessToken() {
		if (!this.tokenStorage) return this.peekAccessToken();
		await this.awaitInitialization();
		await this.assessTokenStateOnce();
		let accessToken = await this.tokenStorage.getAccessToken();
		if (!accessToken) accessToken = await this.bootstrapAnonymousSession();
		if (accessToken && isTokenExpired(accessToken)) try {
			await this.refreshTokens();
			accessToken = await this.tokenStorage.getAccessToken();
		} catch {
			accessToken = await this.tokenStorage.getAccessToken();
		}
		return accessToken;
	}
	async initializeManagedTokens(accessToken, refreshToken) {
		try {
			await this.storeManagedTokens(accessToken, refreshToken);
		} catch (error) {
			console.warn("Failed to initialize tokens in storage:", error);
		} finally {
			this.accessToken = null;
			this.refreshToken = null;
		}
	}
	async awaitInitialization() {
		if (this.initializationPromise) {
			await this.initializationPromise;
			this.initializationPromise = null;
		}
	}
	async assessTokenStateOnce() {
		if (!this.tokenStorage || this.hasAssessedTokens) return;
		this.hasAssessedTokens = true;
		try {
			const accessToken = await this.tokenStorage.getAccessToken();
			const refreshToken = await this.tokenStorage.getRefreshToken();
			if (!accessToken && refreshToken) {
				await this.tokenStorage.clearTokens();
				console.info("Cleaned up orphaned refresh token");
			}
		} catch (error) {
			console.warn("Token state assessment failed:", error);
		}
	}
	async bootstrapAnonymousSession() {
		if (!this.tokenStorage) return null;
		if (this.bootstrapPromise) return this.bootstrapPromise;
		this.bootstrapPromise = (async () => {
			try {
				const response = await fetch(`${this.baseUrl}/auth/anonymous`, {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						...this.apiKey && { "X-Api-Key": this.apiKey }
					}
				});
				if (!response.ok) return null;
				const tokens = (await response.json()).content;
				if (tokens?.access_token && tokens?.refresh_token) {
					await this.storeManagedTokens(tokens.access_token, tokens.refresh_token);
					this.onTokensUpdated?.(tokens.access_token, tokens.refresh_token);
					console.info("Automatically created anonymous session for first API request");
					return tokens.access_token;
				}
				return null;
			} catch (error) {
				console.warn("Failed to automatically create anonymous tokens:", error);
				return null;
			} finally {
				this.bootstrapPromise = null;
			}
		})();
		return this.bootstrapPromise;
	}
	async refreshTokens() {
		if (!this.tokenStorage) return;
		const tokenStorage = this.tokenStorage;
		if (this.refreshPromise) return this.refreshPromise;
		this.refreshPromise = (async () => {
			try {
				const refreshToken = await tokenStorage.getRefreshToken();
				let newTokens;
				if (refreshToken && !isTokenExpired(refreshToken)) {
					if (this.refreshTokenFn) newTokens = await this.refreshTokenFn(refreshToken);
					else {
						const response = await fetch(`${this.baseUrl}/auth/refresh-token`, {
							method: "POST",
							headers: { "Content-Type": "application/json" },
							body: JSON.stringify({ refresh_token: refreshToken })
						});
						if (!response.ok) throw new StorefrontRefreshRejectedError(response.status);
						newTokens = (await response.json()).content;
					}
				} else {
					const currentAccessToken = await tokenStorage.getAccessToken();
					if (!currentAccessToken) throw new Error("No tokens available for refresh");
					const response = await fetch(`${this.baseUrl}/auth/anonymous`, {
						method: "POST",
						headers: {
							"Content-Type": "application/json",
							...this.apiKey && { "X-Api-Key": this.apiKey },
							Authorization: `Bearer ${currentAccessToken}`
						}
					});
					if (!response.ok) throw new StorefrontRefreshRejectedError(response.status);
					newTokens = (await response.json()).content;
				}
				await this.storeManagedTokens(newTokens.access_token, newTokens.refresh_token);
				this.onTokensUpdated?.(newTokens.access_token, newTokens.refresh_token);
			} catch (error) {
				console.error("Token refresh failed:", error);
				if (refreshEndsSession(error)) await this.clearTokens();
				throw error;
			} finally {
				this.refreshPromise = null;
			}
		})();
		return this.refreshPromise;
	}
	async captureTokensFromResponse(method, pathname, response) {
		if (!this.tokenStorage || !(isTokenReturningOperation(method, pathname) || isAnonymousAuthOperation(method, pathname))) return;
		try {
			const content = (await response.clone().json()).content;
			if (content?.access_token && content?.refresh_token) {
				await this.storeManagedTokens(content.access_token, content.refresh_token);
				this.onTokensUpdated?.(content.access_token, content.refresh_token);
			}
		} catch (error) {
			console.warn("Failed to extract tokens from response:", error);
		}
	}
	async storeManagedTokens(accessToken, refreshToken) {
		if (!this.tokenStorage) return;
		await this.tokenStorage.setAccessToken(accessToken);
		if (refreshToken) await this.tokenStorage.setRefreshToken(refreshToken);
	}
};
/**
* Public SDK class for the Storefront API.
*
* This surface is intentionally limited to API-key-backed, public read
* operations so it can be used safely during build and prerender flows.
*/
var PublicStorefrontSDK = class {
	/**
	* Client for catalog-related read-only endpoints
	*/
	catalog;
	/**
	* Client for helper-related endpoints
	*/
	helpers;
	/**
	* Client for store config-related endpoints
	*/
	store;
	/**
	* Centrally stored default headers for consistency
	*/
	defaultHeaders;
	constructor(options) {
		this.defaultHeaders = options.defaultHeaders;
		const config = {
			storeId: options.storeId,
			environment: options.environment,
			baseUrl: options.baseUrl,
			apiKey: options.apiKey,
			timeout: options.timeout,
			defaultHeaders: options.defaultHeaders,
			debug: options.debug,
			logger: options.logger
		};
		this.catalog = new PublicCatalogClient(config);
		this.helpers = new PublicHelpersClient(config);
		this.store = new PublicStoreConfigClient(config);
	}
	/**
	* Set the API key for all public clients
	*
	* @param apiKey - The API key to set
	*/
	setApiKey(apiKey) {
		this.catalog.setApiKey(apiKey);
		this.helpers.setApiKey(apiKey);
		this.store.setApiKey(apiKey);
	}
	/**
	* Clear the API key from all public clients
	*/
	clearApiKey() {
		this.catalog.clearApiKey();
		this.helpers.clearApiKey();
		this.store.clearApiKey();
	}
	/**
	* Set default headers for all public clients
	*
	* @param headers - Default headers to set (only supported headers allowed)
	*/
	setDefaultHeaders(headers) {
		this.defaultHeaders = headers;
		this.catalog.setDefaultHeaders(headers);
		this.helpers.setDefaultHeaders(headers);
		this.store.setDefaultHeaders(headers);
	}
	/**
	* Get current default headers
	*
	* @returns Current default headers from central storage (always consistent)
	*/
	getDefaultHeaders() {
		return this.defaultHeaders;
	}
};
/**
* Main session-aware SDK class for the Storefront API
*/
var SessionStorefrontSDK = class {
	/**
	* Client for catalog-related endpoints (products, categories, etc.)
	*/
	catalog;
	/**
	* Client for cart-related endpoints
	*/
	cart;
	/**
	* Client for authentication-related endpoints
	*/
	auth;
	/**
	* Client for customer-related endpoints
	*/
	customer;
	/**
	* Client for helper-related endpoints
	*/
	helpers;
	/**
	* Client for order-related endpoints
	*/
	order;
	/**
	* Client for payment-related endpoints
	*/
	payments;
	/**
	* Client for store config-related endpoints
	*/
	store;
	/**
	* Centrally stored default headers for consistency
	*/
	defaultHeaders;
	/**
	* Shared session helper and coordinator for all API clients in this SDK instance.
	*/
	session;
	sessionManager;
	/**
	* Create a new SessionStorefrontSDK instance
	*
	* @param options - Configuration options for the SDK
	*/
	constructor(options) {
		this.defaultHeaders = options.defaultHeaders;
		const sessionManager = new StorefrontSessionManager({
			accessToken: options.accessToken,
			apiKey: options.apiKey,
			baseUrl: buildStorefrontURL({
				storeId: options.storeId,
				environment: options.environment,
				baseUrl: options.baseUrl
			}),
			onTokensCleared: options.onTokensCleared,
			onTokensUpdated: options.onTokensUpdated,
			refreshToken: options.refreshToken,
			refreshTokenFn: options.refreshTokenFn,
			tokenStorage: options.tokenStorage
		});
		this.sessionManager = sessionManager;
		this.session = sessionManager;
		const config = {
			storeId: options.storeId,
			environment: options.environment,
			baseUrl: options.baseUrl,
			accessToken: options.accessToken,
			refreshToken: options.refreshToken,
			apiKey: options.apiKey,
			timeout: options.timeout,
			tokenStorage: options.tokenStorage,
			onTokensUpdated: options.onTokensUpdated,
			onTokensCleared: options.onTokensCleared,
			defaultHeaders: options.defaultHeaders,
			debug: options.debug,
			logger: options.logger,
			sessionManager
		};
		this.catalog = new CatalogClient(config);
		this.cart = new CartClient(config);
		this.auth = new AuthClient(config);
		this.customer = new CustomerClient(config);
		this.helpers = new HelpersClient(config);
		this.order = new OrderClient(config);
		this.payments = new PaymentsClient(config);
		this.store = new StoreConfigClient(config);
	}
	/**
	* Set authentication tokens for all clients
	*
	* @param accessToken - The access token (required)
	* @param refreshToken - The refresh token (optional)
	*
	* Behavior:
	* - If tokenStorage is provided: Stores tokens for automatic management
	* - If tokenStorage is not provided: Only stores access token for manual management
	*/
	async setTokens(accessToken, refreshToken) {
		await this.sessionManager.setTokens(accessToken, refreshToken);
	}
	/**
	* Clear all authentication tokens from all clients
	*
	* Behavior:
	* - If tokenStorage is provided: Clears both access and refresh tokens from storage
	* - If tokenStorage is not provided: Clears the manual access token
	*/
	async clearTokens() {
		await this.sessionManager.clearTokens();
	}
	/**
	* Set the API key for all clients
	*
	* @param apiKey - The API key to set
	*/
	setApiKey(apiKey) {
		this.sessionManager.setApiKey(apiKey);
	}
	/**
	* Clear the API key from all clients
	*/
	clearApiKey() {
		this.sessionManager.clearApiKey();
	}
	/**
	* Get the current access token if using token storage
	*
	* This is a passive lookup. It will not create or refresh a session.
	*/
	async getAccessToken() {
		return this.session.peekAccessToken();
	}
	/**
	* Ensure an access token is available for the current session.
	*
	* This may create or refresh a managed session when automatic token
	* management is configured.
	*
	* @returns A usable access token
	*/
	async ensureAccessToken() {
		return this.session.ensureAccessToken();
	}
	/**
	* Get user information from the current access token
	*
	* This is a passive lookup. It will not create or refresh a session.
	*
	* @returns User information extracted from JWT token, or null if no token or invalid token
	*/
	async getUserInfo() {
		return this.session.peekUserInfo();
	}
	/**
	* Get the current user ID from the access token
	*
	* This is a passive lookup. It will not create or refresh a session.
	*
	* @returns User ID (ulid) or null if no token or invalid token
	*/
	async getUserId() {
		return this.session.peekUserId();
	}
	/**
	* Check if the current user is logged in (not anonymous)
	*
	* This is a passive lookup. It will not create or refresh a session.
	*
	* @returns True if user is logged in, false if anonymous or no token
	*/
	async isLoggedIn() {
		const token = await this.getAccessToken();
		if (!token) return false;
		return isUserLoggedIn(token);
	}
	/**
	* Check if the current user is anonymous
	*
	* This is a passive lookup. It will not create or refresh a session.
	*
	* @returns True if user is anonymous or no token, false if logged in
	*/
	async isAnonymous() {
		const token = await this.getAccessToken();
		if (!token) return true;
		return isUserAnonymous(token);
	}
	/**
	* Get the customer ID from the current access token
	*
	* This is a passive lookup. It will not create or refresh a session.
	*
	* @returns Customer ID or null if no token, invalid token, or user has no customer ID
	*/
	async getCustomerId() {
		return this.session.peekCustomerId();
	}
	/**
	* Get the customer group ID from the current access token
	*
	* This is a passive lookup. It will not create or refresh a session.
	*
	* @returns Customer group ID or null if no token, invalid token, or user has no customer group
	*/
	async getCustomerGroupId() {
		return this.session.peekCustomerGroupId();
	}
	/**
	* Set default headers for all clients
	*
	* @param headers - Default headers to set (only supported headers allowed)
	*/
	setDefaultHeaders(headers) {
		this.defaultHeaders = headers;
		this.catalog.setDefaultHeaders(headers);
		this.cart.setDefaultHeaders(headers);
		this.auth.setDefaultHeaders(headers);
		this.customer.setDefaultHeaders(headers);
		this.helpers.setDefaultHeaders(headers);
		this.order.setDefaultHeaders(headers);
		this.payments.setDefaultHeaders(headers);
		this.store.setDefaultHeaders(headers);
	}
	/**
	* Get current default headers
	*
	* @returns Current default headers from central storage (always consistent)
	*/
	getDefaultHeaders() {
		return this.defaultHeaders;
	}
};
// ../../node_modules/.bun/@commercengine+ssr-utils@0.3.1/node_modules/@commercengine/ssr-utils/dist/index.mjs
/**
* Default cookie options for token storage
*/
var DEFAULT_OPTIONS$1 = {
	prefix: "ce_",
	maxAge: 2592e3,
	path: "/",
	sameSite: "lax"
};
/**
* Server-side token storage that works with any SSR framework
*
* This class uses the CookieAdapter interface to abstract away
* framework-specific cookie APIs.
*
* @example Next.js App Router
* ```typescript
* import { cookies } from 'next/headers';
* import { ServerTokenStorage, createCookieAdapter } from '@commercengine/ssr-utils';
*
* const cookieStore = cookies();
* const storage = new ServerTokenStorage({
*   get: (name) => cookieStore.get(name)?.value ?? null,
*   set: (name, value, opts) => cookieStore.set(name, value, opts),
*   delete: (name) => cookieStore.delete(name),
* });
* ```
*
* @example SvelteKit
* ```typescript
* // In +page.server.ts or hooks.server.ts
* export async function load({ cookies }) {
*   const storage = new ServerTokenStorage({
*     get: (name) => cookies.get(name) ?? null,
*     set: (name, value, opts) => cookies.set(name, value, opts),
*     delete: (name) => cookies.delete(name),
*   });
* }
* ```
*
* @example Nuxt/h3
* ```typescript
* import { getCookie, setCookie, deleteCookie } from 'h3';
*
* export default defineEventHandler((event) => {
*   const storage = new ServerTokenStorage({
*     get: (name) => getCookie(event, name) ?? null,
*     set: (name, value, opts) => setCookie(event, name, value, opts),
*     delete: (name) => deleteCookie(event, name),
*   });
* });
* ```
*/
var ServerTokenStorage = class {
	accessTokenKey;
	refreshTokenKey;
	cookieOptions;
	adapter;
	constructor(adapter, options = {}) {
		const prefix = options.prefix ?? DEFAULT_OPTIONS$1.prefix;
		this.accessTokenKey = `${prefix}access_token`;
		this.refreshTokenKey = `${prefix}refresh_token`;
		this.adapter = adapter;
		this.cookieOptions = {
			maxAge: options.maxAge ?? DEFAULT_OPTIONS$1.maxAge,
			path: options.path ?? DEFAULT_OPTIONS$1.path,
			domain: options.domain,
			secure: options.secure ?? this.detectSecure(),
			sameSite: options.sameSite ?? DEFAULT_OPTIONS$1.sameSite,
			httpOnly: false
		};
	}
	async getAccessToken() {
		try {
			return this.adapter.get(this.accessTokenKey);
		} catch (error) {
			console.warn("[ssr-utils] Failed to get access token:", error);
			return null;
		}
	}
	async setAccessToken(token) {
		try {
			this.adapter.set(this.accessTokenKey, token, this.cookieOptions);
		} catch (error) {
			console.warn("[ssr-utils] Failed to set access token:", error);
		}
	}
	async getRefreshToken() {
		try {
			return this.adapter.get(this.refreshTokenKey);
		} catch (error) {
			console.warn("[ssr-utils] Failed to get refresh token:", error);
			return null;
		}
	}
	async setRefreshToken(token) {
		try {
			this.adapter.set(this.refreshTokenKey, token, this.cookieOptions);
		} catch (error) {
			console.warn("[ssr-utils] Failed to set refresh token:", error);
		}
	}
	async clearTokens() {
		try {
			this.adapter.delete(this.accessTokenKey);
			this.adapter.delete(this.refreshTokenKey);
		} catch (error) {
			console.warn("[ssr-utils] Failed to clear tokens:", error);
		}
	}
	/**
	* Auto-detect if we should use secure cookies
	*/
	detectSecure() {
		if (process.env.NODE_ENV === "production") return true;
		if (process.env.HTTPS === "true") return true;
		if (process.env.VERCEL === "1") return true;
		if (process.env.NETLIFY === "true") return true;
		if (process.env.CF_PAGES === "1") return true;
		return false;
	}
};
/**
* Default cookie options for client-side token storage.
* Matches the defaults used by {@link ServerTokenStorage} so cookies
* written on the server are readable on the client and vice versa.
*/
var DEFAULT_OPTIONS = {
	prefix: "ce_",
	maxAge: 2592e3,
	path: "/",
	sameSite: "lax"
};
/**
* Capitalized sameSite values required by `document.cookie`.
*/
var SAME_SITE_MAP = {
	strict: "Strict",
	lax: "Lax",
	none: "None"
};
/**
* Client-side (browser) token storage backed by `document.cookie`.
*
* Uses the same cookie key naming convention as {@link ServerTokenStorage}
* (`{prefix}access_token`, `{prefix}refresh_token`) so cookies set on the
* server are seamlessly available on the client after hydration.
*
* @example
* ```typescript
* import { ClientTokenStorage } from "@commercengine/ssr-utils";
*
* const storage = new ClientTokenStorage();
* // or with custom prefix
* const storage = new ClientTokenStorage({ prefix: "myapp_" });
* ```
*/
var ClientTokenStorage = class {
	accessTokenKey;
	refreshTokenKey;
	options;
	constructor(options = {}) {
		const prefix = options.prefix ?? DEFAULT_OPTIONS.prefix;
		this.accessTokenKey = `${prefix}access_token`;
		this.refreshTokenKey = `${prefix}refresh_token`;
		this.options = {
			maxAge: options.maxAge ?? DEFAULT_OPTIONS.maxAge,
			path: options.path ?? DEFAULT_OPTIONS.path,
			domain: options.domain,
			secure: options.secure ?? (typeof window !== "undefined" && window.location?.protocol === "https:"),
			sameSite: SAME_SITE_MAP[options.sameSite ?? DEFAULT_OPTIONS.sameSite] ?? "Lax"
		};
	}
	async getAccessToken() {
		return this.getCookie(this.accessTokenKey);
	}
	async setAccessToken(token) {
		this.setCookie(this.accessTokenKey, token);
	}
	async getRefreshToken() {
		return this.getCookie(this.refreshTokenKey);
	}
	async setRefreshToken(token) {
		this.setCookie(this.refreshTokenKey, token);
	}
	async clearTokens() {
		this.deleteCookie(this.accessTokenKey);
		this.deleteCookie(this.refreshTokenKey);
	}
	getCookie(name) {
		if (typeof document === "undefined") return null;
		const parts = `; ${document.cookie}`.split(`; ${name}=`);
		if (parts.length === 2) {
			const cookieValue = parts.pop()?.split(";").shift();
			return cookieValue ? decodeURIComponent(cookieValue) : null;
		}
		return null;
	}
	setCookie(name, value) {
		if (typeof document === "undefined") return;
		let cookieString = `${name}=${encodeURIComponent(value)}`;
		cookieString += `; Max-Age=${this.options.maxAge}`;
		cookieString += `; Path=${this.options.path}`;
		if (this.options.domain) cookieString += `; Domain=${this.options.domain}`;
		if (this.options.secure) cookieString += "; Secure";
		cookieString += `; SameSite=${this.options.sameSite}`;
		document.cookie = cookieString;
	}
	deleteCookie(name) {
		if (typeof document === "undefined") return;
		let cookieString = `${name}=; Max-Age=0`;
		cookieString += `; Path=${this.options.path}`;
		if (this.options.domain) cookieString += `; Domain=${this.options.domain}`;
		document.cookie = cookieString;
	}
};
/**
* Create a framework-agnostic SSR factory.
*
* This function absorbs the orchestration every SSR framework binding must
* otherwise reimplement: isomorphic token storage selection, singleton vs
* per-request scoping, and deduped bootstrap coordination.
*
* @example TanStack Start
* ```ts
* import { createSSRFactory } from "@commercengine/ssr-utils";
* import { createStorefront, Environment } from "@commercengine/storefront-sdk";
* import { getCookie, setCookie, deleteCookie, type H3Event } from "vinxi/http";
*
* const config = {
*   storeId: import.meta.env.VITE_STORE_ID,
*   apiKey: import.meta.env.VITE_API_KEY,
*   environment: Environment.Staging,
* };
*
* export const storefront = createSSRFactory<
*   PublicStorefrontSDK,
*   SessionStorefrontSDK,
*   H3Event
* >({
*   createPublicSDK: () => createStorefront(config).public(),
*   createClientSessionSDK: (tokenStorage) =>
*     createStorefront({ ...config, session: { tokenStorage } }).session(),
*   createServerSessionSDK: (_event, tokenStorage) =>
*     createStorefront({ ...config, session: { tokenStorage } }).session(),
*   createServerCookieAdapter: (event) => ({
*     get: (name) => getCookie(event, name) ?? null,
*     set: (name, value, opts) => setCookie(event, name, value, opts),
*     delete: (name) => deleteCookie(event, name),
*   }),
*   bootstrapSession: (sdk) => sdk.ensureAccessToken().then(() => {}),
* });
* ```
*
* @example SvelteKit
* ```ts
* import { createSSRFactory } from "@commercengine/ssr-utils";
* import { createStorefront, Environment } from "@commercengine/storefront-sdk";
*
* export const storefront = createSSRFactory<
*   PublicStorefrontSDK,
*   SessionStorefrontSDK,
*   import("@sveltejs/kit").Cookies
* >({
*   createPublicSDK: () => createStorefront(config).public(),
*   createClientSessionSDK: (tokenStorage) =>
*     createStorefront({ ...config, session: { tokenStorage } }).session(),
*   createServerSessionSDK: (_cookies, tokenStorage) =>
*     createStorefront({ ...config, session: { tokenStorage } }).session(),
*   createServerCookieAdapter: (cookies) => ({
*     get: (name) => cookies.get(name) ?? null,
*     set: (name, value, opts) => cookies.set(name, value, opts),
*     delete: (name) => cookies.delete(name),
*   }),
*   bootstrapSession: (sdk) => sdk.ensureAccessToken().then(() => {}),
* });
* ```
*/
function createSSRFactory(options) {
	const isServer = options.isServer ?? (() => typeof window === "undefined");
	let cachedPublicSDK = null;
	let cachedClientSessionSDK = null;
	let bootstrapPromise = null;
	function getPublicSDK() {
		if (!cachedPublicSDK) cachedPublicSDK = options.createPublicSDK();
		return cachedPublicSDK;
	}
	function getSessionSDK(context) {
		if (!isServer()) {
			if (!cachedClientSessionSDK) {
				const tokenStorage = new ClientTokenStorage(options.tokenStorageOptions);
				cachedClientSessionSDK = options.createClientSessionSDK(tokenStorage);
			}
			return cachedClientSessionSDK;
		}
		if (!context) throw new Error([
			"Server session access requires a request context.",
			"",
			"Pass your framework's cookie/request object to session():",
			"  storefront.session(cookies())     // Next.js",
			"  storefront.session(event.cookies)  // SvelteKit",
			"  storefront.session(event)          // Nuxt/h3",
			"",
			"For public reads that don't need a session, use:",
			"  storefront.public()"
		].join("\n"));
		const tokenStorage = new ServerTokenStorage(options.createServerCookieAdapter(context), options.tokenStorageOptions);
		return options.createServerSessionSDK(context, tokenStorage);
	}
	function bootstrap() {
		if (isServer()) return Promise.resolve();
		if (!options.bootstrapSession) return Promise.resolve();
		if (bootstrapPromise) return bootstrapPromise;
		const sdk = getSessionSDK();
		bootstrapPromise = Promise.resolve().then(() => options.bootstrapSession(sdk)).finally(() => {
			bootstrapPromise = null;
		});
		return bootstrapPromise;
	}
	return {
		public: getPublicSDK,
		session: getSessionSDK,
		bootstrap
	};
}
// ../../node_modules/.bun/@commercengine+storefront@0.3.1+318f9249fb96e148/node_modules/@commercengine/storefront/dist/astro/shared.mjs
function buildPublicConfig(config) {
	const publicConfig = {
		storeId: config.storeId,
		apiKey: config.apiKey,
		environment: config.environment
	};
	if (config.baseUrl) publicConfig.baseUrl = config.baseUrl;
	if (config.timeout) publicConfig.timeout = config.timeout;
	if (config.debug) publicConfig.debug = config.debug;
	if (config.logger) publicConfig.logger = config.logger;
	if (config.defaultHeaders) publicConfig.defaultHeaders = config.defaultHeaders;
	return publicConfig;
}
function buildSessionConfig(config) {
	const sessionConfig = {
		storeId: config.storeId,
		apiKey: config.apiKey,
		environment: config.environment
	};
	if (config.baseUrl) sessionConfig.baseUrl = config.baseUrl;
	if (config.timeout) sessionConfig.timeout = config.timeout;
	if (config.debug) sessionConfig.debug = config.debug;
	if (config.accessToken) sessionConfig.accessToken = config.accessToken;
	if (config.refreshToken) sessionConfig.refreshToken = config.refreshToken;
	if (config.defaultHeaders) sessionConfig.defaultHeaders = config.defaultHeaders;
	if (config.logger) sessionConfig.logger = config.logger;
	if (config.onTokensUpdated) sessionConfig.onTokensUpdated = config.onTokensUpdated;
	if (config.onTokensCleared) sessionConfig.onTokensCleared = config.onTokensCleared;
	return sessionConfig;
}
function buildDeleteOptions(options) {
	const deleteOptions = { path: options?.path ?? "/" };
	if (options?.domain) deleteOptions.domain = options.domain;
	if (options?.sameSite) deleteOptions.sameSite = options.sameSite;
	if (options?.secure !== void 0) deleteOptions.secure = options.secure;
	return deleteOptions;
}
function createAstroStorefrontFactory(config) {
	const sessionConfig = buildSessionConfig(config);
	const deleteOptions = buildDeleteOptions(config.tokenStorageOptions);
	const factory = createSSRFactory({
		createPublicSDK: () => new PublicStorefrontSDK(buildPublicConfig(config)),
		createClientSessionSDK: (tokenStorage) => new SessionStorefrontSDK({
			...sessionConfig,
			tokenStorage
		}),
		createServerSessionSDK: (_cookies, tokenStorage) => new SessionStorefrontSDK({
			...sessionConfig,
			tokenStorage
		}),
		createServerCookieAdapter: (cookies) => ({
			get: (name) => cookies.get(name)?.value ?? null,
			set: (name, value, options) => cookies.set(name, value, options),
			delete: (name) => cookies.delete(name, deleteOptions)
		}),
		bootstrapSession: (sdk) => sdk.ensureAccessToken().then(() => {}),
		tokenStorageOptions: config.tokenStorageOptions
	});
	function publicStorefront() {
		return factory.public();
	}
	function clientStorefront() {
		if (typeof window === "undefined") throw new Error("clientStorefront() can only be used in the browser. Use the /astro/server entry for request-bound Astro access.");
		return factory.session();
	}
	function createServerStorefront(cookies) {
		return factory.session(cookies);
	}
	return {
		publicStorefront,
		clientStorefront,
		createServerStorefront,
		bootstrap: () => factory.bootstrap()
	};
}
// src/lib/storefront-config.ts
throw new Error(`PUBLIC_CE_ENV must be "staging" or "production", got "Production"`);
export { createAstroStorefrontFactory as a, storefrontConfig as i, serverStorefront as n, checkoutEnvironment as r, publicSdk as t };
var storefrontConfig, checkoutEnvironment, serverStorefront, publicSdk;
