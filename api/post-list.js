// ⚠ 자동 생성물 — 직접 편집하지 마라. 편집해도 다음 빌드가 덮어쓰고, 그 전에 빌드가 실패한다.
// 소스: server/handlers/PostList/PostList.ts
// 재생성: npm run api:bundle


// shared/lib/og/metaHtml.ts
var escapeHtmlAttribute = (value) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
var replaceMetaContent = (html, attribute, key, value) => {
  const pattern = new RegExp(`(<meta[^>]*\\s${attribute}="${key}"[^>]*\\scontent=")[^"]*(")`, "i");
  return html.replace(pattern, `$1${escapeHtmlAttribute(value)}$2`);
};
var escapeHtmlText = (value) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
var replaceTitleTag = (html, value) => html.replace(/(<title>)[^<]*(<\/title>)/i, `$1${escapeHtmlText(value)}$2`);
var replaceLinkHref = (html, rel, value) => {
  const pattern = new RegExp(`(<link[^>]*\\srel="${rel}"[^>]*\\shref=")[^"]*(")`, "i");
  return html.replace(pattern, `$1${escapeHtmlAttribute(value)}$2`);
};

// shared/constants/routes/index.ts
var MARKET_HOLIDAY_GUIDE_YEARS = [2026, 2027, 2028];
var marketHolidayGuidePath = (year) => `/market/us-holidays/${year}`;
var MARKET_FOMC_GUIDE_PATH = "/market/fomc";
var MARKET_WEEK_GUIDE_PATH = "/market/this-week";
var DIVIDEND_EX_DATES_PATH = "/dividend/ex-dates";
var DIVIDEND_MONTHLY_PAY_PATH = "/dividend/monthly";
var featuredHolidayGuideYear = (today = /* @__PURE__ */ new Date()) => {
  const years = MARKET_HOLIDAY_GUIDE_YEARS;
  const current = today.getFullYear();
  const preferred = today.getMonth() === 11 ? current + 1 : current;
  return years.includes(preferred) ? preferred : years.includes(current) ? current : years[0];
};

// shared/lib/og/crawlerSiteNav.ts
var HOLIDAY_GUIDE_YEAR = featuredHolidayGuideYear();
var CRAWLER_SITE_NAV = [
  {
    label: "\uB0B4 \uC790\uC0B0\uACC4\uD68D",
    items: [
      { to: "/simulator", label: "\uC2DC\uBBAC\uB808\uC774\uD130" },
      { to: "/dividend/how-much", label: "\uC6D4 \uBC30\uB2F9 \uD544\uC694 \uAE08\uC561" },
      { to: "/dividend/tax", label: "\uBC30\uB2F9 \uC138\uAE08\xB7\uAC74\uBCF4\uB8CC \uACC4\uC0B0" },
      { to: "/retirement/income", label: "\uC740\uD1F4 \uD6C4 \uC6D4 \uC18C\uB4DD" },
      { to: "/dividend/portfolio", label: "\uB098\uC758 \uBC30\uB2F9 \uD3EC\uD2B8\uD3F4\uB9AC\uC624" },
      { to: "/ticker/overlap", label: "ETF \uC870\uD569 \uC9DC\uAE30" }
    ]
  },
  {
    label: "\uC678\uBD80 \uD3EC\uD2B8\uD3F4\uB9AC\uC624",
    items: [
      { to: "/portfolio/investors", label: "\uB300\uAC00\uB4E4\uC758 \uD3EC\uD2B8\uD3F4\uB9AC\uC624" },
      { to: "/portfolio/nps", label: "\uAD6D\uBBFC\uC5F0\uAE08 (\uBBF8\uAD6D \uC8FC\uC2DD)" },
      { to: "/portfolio/congress", label: "\uBBF8\uAD6D \uC758\uC6D0 \uC8FC\uC2DD \uAC70\uB798" },
      { to: "/portfolio/korea-assembly", label: "\uD55C\uAD6D \uC758\uC6D0 \uC8FC\uC2DD \uBCF4\uC720" }
    ]
  },
  {
    label: "\uBC30\uB2F9 \uC885\uBAA9",
    items: [
      { to: "/dividend/lists", label: "\uBAA9\uB85D \uBE44\uAD50" },
      { to: "/dividend/kings", label: "\uBC30\uB2F9\uD0B9" },
      { to: "/dividend/aristocrats", label: "\uBC30\uB2F9\uADC0\uC871" },
      { to: "/dividend/champions", label: "\uBC30\uB2F9\uCC54\uD53C\uC5B8" },
      { to: "/dividend/hidden-stars", label: "\uBC30\uB2F9 \uD788\uB4E0\uC2A4\uD0C0" }
    ]
  },
  {
    label: "\uC2DC\uC7A5 \uC77D\uAE30",
    items: [
      { to: "/market/pulse", label: "\uC2DC\uC7A5 \uC628\uB3C4" },
      { to: "/market/stats", label: "\uD788\uD3EC \uD1B5\uACC4" },
      { to: "/community/board?cat=news", label: "\uC2DC\uC7A5 \uAE30\uC0AC" }
    ]
  },
  {
    label: "\uC885\uBAA9 \uD0D0\uC0C9",
    items: [
      { to: "/ticker/all", label: "ETF \uC18C\uAC1C" },
      { to: "/ticker/compare", label: "\uC885\uBAA9 \uBE44\uAD50" }
    ]
  },
  {
    label: "\uCE98\uB9B0\uB354",
    items: [
      { to: "/dividend/calendar", label: "\uBC30\uB2F9 \uCE98\uB9B0\uB354" },
      { to: DIVIDEND_EX_DATES_PATH, label: "\uC774\uBC88 \uB2EC \uBC30\uB2F9\uB77D\uC77C" },
      { to: DIVIDEND_MONTHLY_PAY_PATH, label: "\uC6D4\uBC30\uB2F9 ETF \uC9C0\uAE09\uC77C" },
      { to: "/market/us-calendar", label: "\uBBF8\uAD6D \uC99D\uC2DC \uCE98\uB9B0\uB354" },
      // 미국 증시 안내 지면(2026-11-11) — 헤더 내비(CALENDAR_GROUP_ITEMS)와 같은 순서·이름·경로.
      { to: MARKET_WEEK_GUIDE_PATH, label: "\uC774\uBC88 \uC8FC \uBBF8\uAD6D \uC99D\uC2DC \uC77C\uC815" },
      { to: MARKET_FOMC_GUIDE_PATH, label: "FOMC \uD68C\uC758 \uC77C\uC815" },
      { to: marketHolidayGuidePath(HOLIDAY_GUIDE_YEAR), label: "\uBBF8\uAD6D \uC99D\uC2DC \uD734\uC7A5\uC77C" }
    ]
  },
  {
    label: "\uCEE4\uBBA4\uB2C8\uD2F0",
    items: [
      { to: "/community/portfolio", label: "\uBC30\uB2F9\uACC4\uC0B0 \uAC24\uB7EC\uB9AC" },
      { to: "/community/board", label: "\uAC8C\uC2DC\uD310" },
      { to: "/community/firenow", label: "\uD30C\uC774\uC5B4\uC871\uB4E4" }
    ]
  }
];
var CRAWLER_SITE_NAV_LABEL = "\uC0AC\uC774\uD2B8 \uC804\uCCB4 \uBA54\uB274";
var buildCrawlerSiteNavHtml = () => `<nav aria-label="${CRAWLER_SITE_NAV_LABEL}" class="crawler-site-nav">` + CRAWLER_SITE_NAV.map(
  (group) => `<p>${escapeHtmlText(group.label)}</p><ul>` + group.items.map((item) => `<li><a href="${escapeHtmlAttribute(item.to)}">${escapeHtmlText(item.label)}</a></li>`).join("") + "</ul>"
).join("") + "</nav>";

// shared/lib/og/shellBody.ts
var SHELL_FALLBACK_CLASS_NAME = "app-shell-fallback";
var LANDING_FAQ_SCRIPT_ID = "faq-structured-data";
var DIV_TAG_PATTERN = /<\/?div\b[^>]*>/gi;
var findMatchingDivEnd = (html, openTagEnd) => {
  const pattern = new RegExp(DIV_TAG_PATTERN.source, DIV_TAG_PATTERN.flags);
  pattern.lastIndex = openTagEnd;
  let depth = 1;
  let match = pattern.exec(html);
  while (match !== null) {
    if (match[0].startsWith("</")) {
      depth -= 1;
      if (depth === 0) return match.index + match[0].length;
    } else if (!match[0].endsWith("/>")) {
      depth += 1;
    }
    match = pattern.exec(html);
  }
  return null;
};
var removeDivByClassName = (html, className) => {
  const openTag = html.match(
    new RegExp(`<div[^>]*\\sclass="(?:[^"]*\\s)?${className}(?:\\s[^"]*)?"[^>]*>`, "i")
  );
  if (!openTag || openTag.index === void 0) return html;
  const end = findMatchingDivEnd(html, openTag.index + openTag[0].length);
  if (end === null) return html;
  return html.slice(0, openTag.index) + html.slice(end);
};
var removeScriptById = (html, id) => {
  const openTag = html.match(new RegExp(`<script[^>]*\\sid="${id}"[^>]*>`, "i"));
  if (!openTag || openTag.index === void 0) return html;
  const closeIndex = html.indexOf("</script>", openTag.index + openTag[0].length);
  if (closeIndex === -1) return html;
  return html.slice(0, openTag.index) + html.slice(closeIndex + "</script>".length);
};
var stripLandingShellBody = (html) => removeScriptById(removeDivByClassName(html, SHELL_FALLBACK_CLASS_NAME), LANDING_FAQ_SCRIPT_ID);
var injectIntoRoot = (shell, body) => {
  const stripped = stripLandingShellBody(shell);
  const rootOpenTag = stripped.match(/<div\s+id="root"[^>]*>/i);
  if (!rootOpenTag || rootOpenTag.index === void 0) return stripped;
  const insertAt = rootOpenTag.index + rootOpenTag[0].length;
  return stripped.slice(0, insertAt) + body + buildCrawlerSiteNavHtml() + stripped.slice(insertAt);
};

// shared/lib/og/sharedSnapshotRest.ts
var readServerEnv = (name) => {
  const value = process.env[name];
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : void 0;
};
var readSupabaseRestConfig = () => {
  const url = readServerEnv("SUPABASE_URL") ?? readServerEnv("VITE_SUPABASE_URL");
  const anonKey = readServerEnv("SUPABASE_ANON_KEY") ?? readServerEnv("VITE_SUPABASE_PUBLISHABLE_KEY") ?? readServerEnv("VITE_SUPABASE_ANON_KEY");
  if (!url || !anonKey) return null;
  return { url, anonKey };
};

// shared/lib/og/postsRest.ts
var PUBLIC_POST_KINDS = ["portfolio", "board"];
var isPublicPostKind = (value) => value !== null && PUBLIC_POST_KINDS.includes(value);
var POST_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
var restHeaders = (anonKey) => ({
  apikey: anonKey,
  authorization: `Bearer ${anonKey}`,
  accept: "application/json"
});
var toListItem = (row) => {
  const { id, kind, title } = row;
  if (typeof id !== "string" || !POST_ID_PATTERN.test(id)) return null;
  if (typeof kind !== "string" || !isPublicPostKind(kind)) return null;
  if (typeof title !== "string" || title.length === 0) return null;
  return { id, kind, title };
};
var POST_LIST_LIMIT = 50;
var fetchPublicPostList = async (kind, limit = POST_LIST_LIMIT) => {
  const config = readSupabaseRestConfig();
  if (!config) return null;
  const query = new URLSearchParams({
    select: "id,kind,title",
    kind: `eq.${kind}`,
    is_public: "eq.true",
    order: "updated_at.desc",
    limit: String(limit)
  });
  try {
    const response = await fetch(`${config.url}/rest/v1/posts?${query.toString()}`, {
      headers: restHeaders(config.anonKey)
    });
    if (!response.ok) return null;
    const rows = await response.json().catch(() => null);
    if (!Array.isArray(rows)) return null;
    return rows.map(toListItem).filter((item) => item !== null);
  } catch {
    return null;
  }
};

// shared/lib/og/siteUrl.ts
var readServerEnv2 = (name) => {
  const value = process.env[name];
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : void 0;
};
var stripTrailingSlash = (url) => url.replace(/\/+$/, "");
var resolveSiteUrl = (requestUrl) => {
  const configured = readServerEnv2("SITE_URL") ?? readServerEnv2("VITE_SITE_URL");
  if (configured) return stripTrailingSlash(configured);
  return stripTrailingSlash(new URL(requestUrl).origin);
};

// shared/constants/site/index.ts
var SITE_NAME = "Hungry Hippo";
var withSiteTitleSuffix = (title) => `${title} - ${SITE_NAME}`;

// shared/lib/server/nodeHandler.ts
var firstHeaderValue = (headers, name) => {
  const raw = headers[name];
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (typeof value !== "string") return void 0;
  const first = value.split(",")[0]?.trim();
  return first && first.length > 0 ? first : void 0;
};
var resolveRequestUrl = (req) => {
  const raw = req.url && req.url.length > 0 ? req.url : "/";
  if (/^https?:\/\//i.test(raw)) return raw;
  const host = firstHeaderValue(req.headers, "x-forwarded-host") ?? firstHeaderValue(req.headers, "host") ?? "localhost";
  const proto = firstHeaderValue(req.headers, "x-forwarded-proto") ?? (req.socket?.encrypted === true ? "https" : "http");
  return new URL(raw, `${proto}://${host}`).toString();
};
var toWebHeaders = (headers) => {
  const web = new Headers();
  for (const [name, value] of Object.entries(headers)) {
    if (value === void 0) continue;
    if (Array.isArray(value)) {
      for (const entry of value) web.append(name, entry);
      continue;
    }
    web.append(name, value);
  }
  return web;
};
var concatChunks = (chunks) => {
  const total = chunks.reduce((sum, chunk) => sum + chunk.byteLength, 0);
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return merged.buffer;
};
var toChunk = (raw) => {
  if (raw instanceof Uint8Array) return raw;
  if (typeof raw === "string") return new TextEncoder().encode(raw);
  return void 0;
};
var serializeParsedBody = (body) => {
  if (body === void 0 || body === null) return void 0;
  if (body instanceof Uint8Array) return body.byteLength > 0 ? new Uint8Array(body).buffer : void 0;
  if (typeof body === "string") return body.length > 0 ? body : void 0;
  if (typeof body === "object") return JSON.stringify(body);
  return String(body);
};
var readNodeRequestBody = async (req) => {
  const parsed = serializeParsedBody(req.body);
  if (parsed !== void 0) return parsed;
  if (req.readableEnded === true || req.complete === true) return void 0;
  if (typeof req.on !== "function") return void 0;
  const chunks = await new Promise((resolve, reject) => {
    const collected = [];
    req.on?.("data", (chunk) => {
      const encoded = toChunk(chunk);
      if (encoded) collected.push(encoded);
    });
    req.on?.("end", () => resolve(collected));
    req.on?.("error", (error) => reject(error instanceof Error ? error : new Error(String(error))));
  });
  const merged = concatChunks(chunks);
  return merged.byteLength > 0 ? merged : void 0;
};
var readResponseBytes = async (response) => {
  return new Uint8Array(await response.arrayBuffer());
};
var toWebRequest = async (req) => {
  const method = (req.method ?? "GET").toUpperCase();
  const hasBody = method !== "GET" && method !== "HEAD";
  const body = hasBody ? await readNodeRequestBody(req) : void 0;
  return new Request(resolveRequestUrl(req), {
    method,
    headers: toWebHeaders(req.headers),
    ...body === void 0 ? {} : { body }
  });
};
var readSetCookies = (headers) => {
  const withGetter = headers;
  if (typeof withGetter.getSetCookie === "function") return withGetter.getSetCookie();
  const single = headers.get("set-cookie");
  return single === null ? [] : [single];
};
var BODYLESS_STATUS = /* @__PURE__ */ new Set([204, 304]);
var writeWebResponse = async (res, response) => {
  res.statusCode = response.status;
  const setCookies = readSetCookies(response.headers);
  response.headers.forEach((value, name) => {
    if (name.toLowerCase() === "set-cookie") return;
    res.setHeader(name, value);
  });
  if (setCookies.length > 0) res.setHeader("set-cookie", setCookies);
  const payload = await readResponseBytes(response);
  if (!BODYLESS_STATUS.has(response.status)) res.setHeader("content-length", String(payload.byteLength));
  res.end(payload);
};
var toNodeHandler = (webHandler) => {
  return async (req, res) => {
    try {
      const request = await toWebRequest(req);
      const response = await webHandler(request);
      await writeWebResponse(res, response);
    } catch (error) {
      console.error("[node-adapter] handler failed", error);
      try {
        res.statusCode = 500;
        res.setHeader("content-type", "application/json; charset=utf-8");
        res.setHeader("cache-control", "no-store");
        res.end(JSON.stringify({ error: "internal_error" }));
      } catch {
        res.end();
      }
    }
  };
};

// shared/lib/server/crawlerHtml.ts
var CACHE_NO_STORE = "no-store";
var htmlResponse = (html, status, cache) => new Response(html, {
  status,
  headers: { "content-type": "text/html; charset=utf-8", "cache-control": cache }
});
var redirectToRoot = (origin) => new Response(null, {
  status: 302,
  headers: { Location: new URL("/", origin).toString(), "cache-control": CACHE_NO_STORE }
});
var fetchShellHtml = async (origin) => {
  try {
    const response = await fetch(new URL("/index.html", origin));
    if (!response.ok) return null;
    return await response.text();
  } catch {
    return null;
  }
};

// server/handlers/PostList/PostList.ts
var CACHE_LIST = "public, max-age=0, s-maxage=60, stale-while-revalidate=3600";
var LIST_META = {
  portfolio: {
    title: "\uBC30\uB2F9\uACC4\uC0B0 \uAC24\uB7EC\uB9AC",
    description: "Hungry Hippo \uCEE4\uBBA4\uB2C8\uD2F0\uC5D0 \uACF5\uC720\uB41C \uBC30\uB2F9 \uD3EC\uD2B8\uD3F4\uB9AC\uC624 \uC2DC\uB098\uB9AC\uC624 \uBAA8\uC74C\uC785\uB2C8\uB2E4. \uC6D4 \uBC30\uB2F9\xB7\uBAA9\uD45C \uB2EC\uC131 \uC2DC\uC810\uC744 \uC0B4\uD3B4\uBCF4\uC138\uC694."
  },
  board: {
    title: "\uC790\uC720\uAC8C\uC2DC\uD310",
    description: "Hungry Hippo \uC790\uC720\uAC8C\uC2DC\uD310\uC758 \uCD5C\uC2E0 \uAE00 \uBAA9\uB85D\uC785\uB2C8\uB2E4."
  }
};
var applyListMeta = (shell, kind, siteUrl) => {
  const meta = LIST_META[kind];
  const title = withSiteTitleSuffix(meta.title);
  const canonical = `${siteUrl}/community/${kind}`;
  let html = shell;
  html = replaceTitleTag(html, title);
  html = replaceMetaContent(html, "name", "description", meta.description);
  html = replaceLinkHref(html, "canonical", canonical);
  html = replaceMetaContent(html, "property", "og:title", title);
  html = replaceMetaContent(html, "property", "og:description", meta.description);
  html = replaceMetaContent(html, "property", "og:url", canonical);
  html = replaceMetaContent(html, "name", "twitter:title", title);
  html = replaceMetaContent(html, "name", "twitter:description", meta.description);
  return html;
};
var injectPostList = (shell, kind, items) => {
  const label = LIST_META[kind].title;
  const listItems = items.map((item) => `<li><a href="/community/${item.kind}/${item.id}">${escapeHtmlText(item.title)}</a></li>`).join("");
  const heading = `<h1>${escapeHtmlText(label)}</h1>`;
  const nav = `<nav aria-label="${escapeHtmlAttribute(label)}"><ul>${listItems}</ul></nav>`;
  return injectIntoRoot(shell, heading + nav);
};
async function handler(request) {
  const { origin, searchParams } = new URL(request.url);
  const kindParam = searchParams.get("kind");
  const shell = await fetchShellHtml(origin);
  if (shell === null) return redirectToRoot(origin);
  if (!isPublicPostKind(kindParam)) return htmlResponse(shell, 200, CACHE_NO_STORE);
  const siteUrl = resolveSiteUrl(request.url);
  const withMeta = applyListMeta(shell, kindParam, siteUrl);
  const items = await fetchPublicPostList(kindParam);
  if (items === null) return htmlResponse(withMeta, 200, CACHE_NO_STORE);
  if (items.length === 0) return htmlResponse(withMeta, 200, CACHE_LIST);
  return htmlResponse(injectPostList(withMeta, kindParam, items), 200, CACHE_LIST);
}
var PostList_default = toNodeHandler(handler);
export {
  PostList_default as default,
  handler
};
