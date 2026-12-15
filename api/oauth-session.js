// ⚠ 자동 생성물 — 직접 편집하지 마라. 편집해도 다음 빌드가 덮어쓰고, 그 전에 빌드가 실패한다.
// 소스: server/handlers/OauthSession/OauthSession.ts
// 재생성: npm run api:bundle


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

// shared/lib/server/authLog.ts
var logAuthFailure = async (tag, response) => {
  if (response.ok) return response;
  if (response.status === 405) return response;
  const detail = await response.clone().text().catch(() => "");
  console.error(`[${tag}] \uB85C\uADF8\uC778 \uC2E4\uD328 status=${response.status} ${detail}`.trimEnd());
  return response;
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

// server/handlers/KakaoAuth/KakaoAuth.ts
import { createClient } from "@supabase/supabase-js";

// shared/lib/community/display.ts
var MINUTE = 60;
var HOUR = MINUTE * 60;
var DAY = HOUR * 24;
var WEEK = DAY * 7;
var MONTH = DAY * 30;
var YEAR = DAY * 365;

// shared/lib/community/naverAuth.ts
var NAVER_TOKEN_ENDPOINT = "https://nid.naver.com/oauth2.0/token";
var NAVER_PROFILE_ENDPOINT = "https://openapi.naver.com/v1/nid/me";
var buildNaverSyntheticEmail = (naverId, domain) => `naver_${naverId}@${domain}`;
var parseNaverTokenResponse = (raw) => {
  if (!raw || typeof raw !== "object") return null;
  const token = raw.access_token;
  if (typeof token !== "string") return null;
  const trimmed = token.trim();
  return trimmed.length > 0 ? trimmed : null;
};
var parseNaverProfileResponse = (raw) => {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw;
  if (obj.resultcode !== "00") return null;
  const response = obj.response;
  if (!response || typeof response !== "object") return null;
  const r = response;
  const id = typeof r.id === "string" ? r.id.trim() : "";
  if (!id) return null;
  const nickname = typeof r.nickname === "string" && r.nickname.trim().length > 0 ? r.nickname.trim() : null;
  return { id, nickname };
};
var readCodeState = (body) => {
  if (!body || typeof body !== "object") return { code: "", state: "" };
  const obj = body;
  const code = typeof obj.code === "string" ? obj.code.trim() : "";
  const state = typeof obj.state === "string" ? obj.state.trim() : "";
  return { code, state };
};
var json = (status, body) => new Response(JSON.stringify(body), {
  status,
  headers: { "content-type": "application/json; charset=utf-8" }
});
var handleNaverAuth = async (request, deps) => {
  if (request.method !== "POST") {
    return json(405, { error: "method_not_allowed" });
  }
  let body;
  try {
    body = await request.json();
  } catch {
    return json(400, { error: "invalid_request" });
  }
  const { code, state } = readCodeState(body);
  if (!code || !state) {
    return json(400, { error: "invalid_request" });
  }
  let accessToken;
  try {
    accessToken = await deps.exchangeCodeForToken(code, state);
  } catch {
    accessToken = null;
  }
  if (!accessToken) {
    return json(502, { error: "naver_exchange_failed" });
  }
  let profile;
  try {
    profile = await deps.fetchNaverProfile(accessToken);
  } catch {
    profile = null;
  }
  if (!profile) {
    return json(502, { error: "naver_profile_failed" });
  }
  let tokenHash;
  try {
    tokenHash = await deps.issueMagicLink(profile);
  } catch {
    tokenHash = null;
  }
  if (!tokenHash) {
    return json(500, { error: "session_issue_failed" });
  }
  return json(200, { token_hash: tokenHash, type: "magiclink" });
};

// shared/lib/community/kakaoAuth.ts
var KAKAO_TOKEN_ENDPOINT = "https://kauth.kakao.com/oauth/token";
var KAKAO_PROFILE_ENDPOINT = "https://kapi.kakao.com/v2/user/me";
var buildKakaoSyntheticEmail = (kakaoId, domain) => `kakao_${kakaoId}@${domain}`;
var parseKakaoTokenResponse = (raw) => {
  if (!raw || typeof raw !== "object") return null;
  const token = raw.access_token;
  if (typeof token !== "string") return null;
  const trimmed = token.trim();
  return trimmed.length > 0 ? trimmed : null;
};
var readNickname = (value) => {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};
var parseKakaoProfileResponse = (raw) => {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw;
  const rawId = obj.id;
  const id = typeof rawId === "number" && Number.isFinite(rawId) ? String(rawId) : typeof rawId === "string" ? rawId.trim() : "";
  if (!id) return null;
  const account = obj.kakao_account;
  const accountProfile = account && typeof account === "object" ? account.profile : void 0;
  const accountNickname = accountProfile && typeof accountProfile === "object" ? readNickname(accountProfile.nickname) : null;
  const properties = obj.properties;
  const propertyNickname = properties && typeof properties === "object" ? readNickname(properties.nickname) : null;
  return { id, nickname: accountNickname ?? propertyNickname };
};
var readCodeState2 = (body) => {
  if (!body || typeof body !== "object") return { code: "", state: "" };
  const obj = body;
  const code = typeof obj.code === "string" ? obj.code.trim() : "";
  const state = typeof obj.state === "string" ? obj.state.trim() : "";
  return { code, state };
};
var json2 = (status, body) => new Response(JSON.stringify(body), {
  status,
  headers: { "content-type": "application/json; charset=utf-8" }
});
var handleKakaoAuth = async (request, deps) => {
  if (request.method !== "POST") {
    return json2(405, { error: "method_not_allowed" });
  }
  let body;
  try {
    body = await request.json();
  } catch {
    return json2(400, { error: "invalid_request" });
  }
  const { code, state } = readCodeState2(body);
  if (!code || !state) {
    return json2(400, { error: "invalid_request" });
  }
  let accessToken;
  try {
    accessToken = await deps.exchangeCodeForToken(code);
  } catch {
    accessToken = null;
  }
  if (!accessToken) {
    return json2(502, { error: "kakao_exchange_failed" });
  }
  let profile;
  try {
    profile = await deps.fetchKakaoProfile(accessToken);
  } catch {
    profile = null;
  }
  if (!profile) {
    return json2(502, { error: "kakao_profile_failed" });
  }
  let tokenHash;
  try {
    tokenHash = await deps.issueMagicLink(profile);
  } catch {
    tokenHash = null;
  }
  if (!tokenHash) {
    return json2(500, { error: "session_issue_failed" });
  }
  return json2(200, { token_hash: tokenHash, type: "magiclink" });
};

// server/handlers/KakaoAuth/KakaoAuth.ts
var readEnv = (name) => {
  const value = process.env[name];
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : void 0;
};
var DEFAULT_SYNTHETIC_EMAIL_DOMAIN = "kakao-oauth.snowball.invalid";
var KAKAO_CALLBACK_PATH = "/community/auth/kakao/callback";
var readConfig = () => {
  const clientId = readEnv("VITE_KAKAO_CLIENT_ID") ?? readEnv("KAKAO_CLIENT_ID");
  const clientSecret = readEnv("KAKAO_CLIENT_SECRET");
  const supabaseUrl = readEnv("SUPABASE_URL") ?? readEnv("VITE_SUPABASE_URL");
  const serviceKey = readEnv("SUPABASE_SERVICE_ROLE_KEY");
  const emailDomain = readEnv("KAKAO_SYNTHETIC_EMAIL_DOMAIN") ?? DEFAULT_SYNTHETIC_EMAIL_DOMAIN;
  const fallbackRedirectUri = readEnv("KAKAO_REDIRECT_URI");
  if (!clientId || !supabaseUrl || !serviceKey) return null;
  return { clientId, clientSecret, supabaseUrl, serviceKey, emailDomain, fallbackRedirectUri };
};
var resolveRedirectUri = (request, config) => {
  const origin = request.headers.get("origin")?.trim();
  if (origin) return `${origin}${KAKAO_CALLBACK_PATH}`;
  try {
    const requestOrigin = new URL(request.url).origin;
    if (requestOrigin && requestOrigin !== "null") return `${requestOrigin}${KAKAO_CALLBACK_PATH}`;
  } catch {
  }
  return config.fallbackRedirectUri ?? null;
};
var jsonError = (status, code) => new Response(JSON.stringify({ error: code }), {
  status,
  headers: { "content-type": "application/json; charset=utf-8" }
});
var isAlreadyRegistered = (error) => {
  if (!error) return false;
  if (error.code === "email_exists") return true;
  if (error.status === 422) return true;
  return typeof error.message === "string" && /already\s+been\s+registered|already\s+registered/i.test(error.message);
};
async function handler(request) {
  const config = readConfig();
  if (!config) {
    console.error(
      "[kakao-auth] \uD658\uACBD\uBCC0\uC218 \uBBF8\uC124\uC815 (VITE_KAKAO_CLIENT_ID / SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY)"
    );
    return jsonError(500, "internal_error");
  }
  const admin = createClient(config.supabaseUrl, config.serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  let kakaoExchangeError = null;
  const deps = {
    exchangeCodeForToken: async (code) => {
      const redirectUri = resolveRedirectUri(request, config);
      if (!redirectUri) {
        kakaoExchangeError = "no_redirect_uri";
        return null;
      }
      const body = new URLSearchParams({
        grant_type: "authorization_code",
        client_id: config.clientId,
        redirect_uri: redirectUri,
        code
      });
      if (config.clientSecret) body.set("client_secret", config.clientSecret);
      const res = await fetch(KAKAO_TOKEN_ENDPOINT, {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded;charset=utf-8" },
        body: body.toString()
      });
      if (!res.ok) {
        const detail = await res.json().catch(() => null);
        const code2 = typeof detail?.error_code === "string" ? detail.error_code : `http_${res.status}`;
        const kind = typeof detail?.error === "string" ? detail.error : "unknown";
        kakaoExchangeError = `${code2}/${kind}`;
        console.error(
          "[kakao-auth] \uD1A0\uD070 \uAD50\uD658 \uC2E4\uD328",
          kakaoExchangeError,
          "redirect_uri=",
          redirectUri,
          "client_secret_\uC0AC\uC6A9=",
          Boolean(config.clientSecret)
        );
        return null;
      }
      const parsed = parseKakaoTokenResponse(await res.json().catch(() => null));
      if (!parsed) {
        kakaoExchangeError = "ok_but_no_access_token";
        console.error("[kakao-auth] \uD1A0\uD070 \uC751\uB2F5\uC5D0 access_token \uC774 \uC5C6\uB2E4", "redirect_uri=", redirectUri);
      }
      return parsed;
    },
    fetchKakaoProfile: async (accessToken) => {
      const res = await fetch(KAKAO_PROFILE_ENDPOINT, {
        headers: { authorization: `Bearer ${accessToken}` }
      });
      if (!res.ok) return null;
      return parseKakaoProfileResponse(await res.json().catch(() => null));
    },
    issueMagicLink: async (profile) => {
      const email = buildKakaoSyntheticEmail(profile.id, config.emailDomain);
      const created = await admin.auth.admin.createUser({
        email,
        email_confirm: true,
        // 합성 이메일 — 확인메일 발송 안 함
        user_metadata: profile.nickname ? { name: profile.nickname } : {},
        app_metadata: { provider: "kakao", kakao_id: profile.id }
      });
      if (created.error && !isAlreadyRegistered(created.error)) {
        return null;
      }
      const { data, error } = await admin.auth.admin.generateLink({ type: "magiclink", email });
      const tokenHash = data?.properties?.hashed_token;
      if (error || typeof tokenHash !== "string" || tokenHash.length === 0) return null;
      return tokenHash;
    }
  };
  const response = await handleKakaoAuth(request, deps);
  if (kakaoExchangeError && response.status === 502) {
    return logAuthFailure("kakao-auth", jsonError(502, `kakao_exchange_failed:${kakaoExchangeError}`));
  }
  return logAuthFailure("kakao-auth", response);
}
var KakaoAuth_default = toNodeHandler(handler);

// server/handlers/NaverAuth/NaverAuth.ts
import { createClient as createClient2 } from "@supabase/supabase-js";
var readEnv2 = (name) => {
  const value = process.env[name];
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : void 0;
};
var DEFAULT_SYNTHETIC_EMAIL_DOMAIN2 = "naver-oauth.snowball.invalid";
var readConfig2 = () => {
  const clientId = readEnv2("VITE_NAVER_CLIENT_ID") ?? readEnv2("NAVER_CLIENT_ID");
  const clientSecret = readEnv2("NAVER_CLIENT_SECRET");
  const supabaseUrl = readEnv2("SUPABASE_URL") ?? readEnv2("VITE_SUPABASE_URL");
  const serviceKey = readEnv2("SUPABASE_SERVICE_ROLE_KEY");
  const emailDomain = readEnv2("NAVER_SYNTHETIC_EMAIL_DOMAIN") ?? DEFAULT_SYNTHETIC_EMAIL_DOMAIN2;
  if (!clientId || !clientSecret || !supabaseUrl || !serviceKey) return null;
  return { clientId, clientSecret, supabaseUrl, serviceKey, emailDomain };
};
var jsonError2 = (status, code) => new Response(JSON.stringify({ error: code }), {
  status,
  headers: { "content-type": "application/json; charset=utf-8" }
});
var isAlreadyRegistered2 = (error) => {
  if (!error) return false;
  if (error.code === "email_exists") return true;
  if (error.status === 422) return true;
  return typeof error.message === "string" && /already\s+been\s+registered|already\s+registered/i.test(error.message);
};
async function handler2(request) {
  const config = readConfig2();
  if (!config) {
    console.error(
      "[naver-auth] \uD658\uACBD\uBCC0\uC218 \uBBF8\uC124\uC815 (VITE_NAVER_CLIENT_ID / NAVER_CLIENT_SECRET / SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY)"
    );
    return jsonError2(500, "internal_error");
  }
  const admin = createClient2(config.supabaseUrl, config.serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  const deps = {
    exchangeCodeForToken: async (code, state) => {
      const body = new URLSearchParams({
        grant_type: "authorization_code",
        client_id: config.clientId,
        client_secret: config.clientSecret,
        code,
        state
      });
      const res = await fetch(NAVER_TOKEN_ENDPOINT, {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: body.toString()
      });
      if (!res.ok) return null;
      return parseNaverTokenResponse(await res.json().catch(() => null));
    },
    fetchNaverProfile: async (accessToken) => {
      const res = await fetch(NAVER_PROFILE_ENDPOINT, {
        headers: { authorization: `Bearer ${accessToken}` }
      });
      if (!res.ok) return null;
      return parseNaverProfileResponse(await res.json().catch(() => null));
    },
    issueMagicLink: async (profile) => {
      const email = buildNaverSyntheticEmail(profile.id, config.emailDomain);
      const created = await admin.auth.admin.createUser({
        email,
        email_confirm: true,
        // 합성 이메일 — 확인메일 발송 안 함
        user_metadata: profile.nickname ? { name: profile.nickname } : {},
        app_metadata: { provider: "naver", naver_id: profile.id }
      });
      if (created.error && !isAlreadyRegistered2(created.error)) {
        return null;
      }
      const { data, error } = await admin.auth.admin.generateLink({ type: "magiclink", email });
      const tokenHash = data?.properties?.hashed_token;
      if (error || typeof tokenHash !== "string" || tokenHash.length === 0) return null;
      return tokenHash;
    }
  };
  return logAuthFailure("naver-auth", await handleNaverAuth(request, deps));
}
var NaverAuth_default = toNodeHandler(handler2);

// server/handlers/OauthSession/OauthSession.ts
var ROUTES = {
  kakao: handler,
  naver: handler2
};
var isSurface = (value) => value !== null && value in ROUTES;
async function handler3(request) {
  const surface = new URL(request.url).searchParams.get("surface");
  if (isSurface(surface)) return ROUTES[surface](request);
  return new Response(JSON.stringify({ error: "unknown surface" }), {
    status: 404,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });
}
var OauthSession_default = toNodeHandler(handler3);
export {
  OauthSession_default as default,
  handler3 as handler
};
