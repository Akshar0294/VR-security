import fs from "fs";
import http from "http";
import path from "path";
import dotenv from "dotenv";
import type { VercelRequest, VercelResponse } from "@vercel/node";

// Load local env files BEFORE importing handlers (override: true for local dev only)
const envCandidates = ["env.local", ".env.local"];
const loadedFiles: string[] = [];
let totalInjected = 0;

for (const fileName of envCandidates) {
  const fullPath = path.resolve(process.cwd(), fileName);
  if (fs.existsSync(fullPath)) {
    const result = dotenv.config({ path: fullPath, override: true });
    const count = result.parsed ? Object.keys(result.parsed).length : 0;
    loadedFiles.push(`${fileName} (${count} keys)`);
    totalInjected += count;
  }
}

const REQUIRED_ENV_KEYS = [
  "SUPABASE_URL",
  "SUPABASE_SERVICE_ROLE_KEY",
  "AUTH_SECRET",
  "ADMIN_USERNAME",
  "ADMIN_PASSWORD",
] as const;

const missingKeys = REQUIRED_ENV_KEYS.filter((k) => !process.env[k]?.trim());
console.log(
  `[dev-api] Env loaded: ${
    loadedFiles.length > 0 ? loadedFiles.join(", ") : "none found"
  } | total keys: ${totalInjected}`
);
if (missingKeys.length > 0) {
  console.warn(`[dev-api] Missing required env keys: ${missingKeys.join(", ")}`);
} else {
  console.log(`[dev-api] All ${REQUIRED_ENV_KEYS.length} required env keys are set.`);
}

import loginHandler from "./api/auth/login";
import logoutHandler from "./api/auth/logout";
import meHandler from "./api/auth/me";
import accountHandler from "./api/auth/account";
import adminCertsHandler, * as adminCertsMod from "./api/admin/certificates";
import adminCertByIdHandler, * as adminCertByIdMod from "./api/admin/certificates/[id]";
import verifyCertHandler from "./api/certificates/verify";
import streamCertFileHandler from "./api/certificates/file/[type]/[code]";

const PORT = Number(process.env.API_PORT || 3001);

interface RouteEntry {
  match: (pathname: string) => Record<string, string> | null;
  handler: (req: VercelRequest, res: VercelResponse) => unknown | Promise<unknown>;
  bodyParser: boolean;
}

const routes: RouteEntry[] = [
  {
    match: (p) => (p === "/api/auth/login" ? {} : null),
    handler: loginHandler,
    bodyParser: true,
  },
  {
    match: (p) => (p === "/api/auth/logout" ? {} : null),
    handler: logoutHandler,
    bodyParser: true,
  },
  {
    match: (p) => (p === "/api/auth/me" ? {} : null),
    handler: meHandler,
    bodyParser: true,
  },
  {
    match: (p) => (p === "/api/auth/account" ? {} : null),
    handler: accountHandler,
    bodyParser: true,
  },
  {
    match: (p) => (p === "/api/admin/certificates" ? {} : null),
    handler: adminCertsHandler,
    bodyParser: adminCertsMod.config?.api?.bodyParser !== false,
  },
  {
    match: (p) => {
      const m = /^\/api\/admin\/certificates\/([^/]+)$/.exec(p);
      return m ? { id: decodeURIComponent(m[1]) } : null;
    },
    handler: adminCertByIdHandler,
    bodyParser: adminCertByIdMod.config?.api?.bodyParser !== false,
  },
  {
    match: (p) => (p === "/api/certificates/verify" ? {} : null),
    handler: verifyCertHandler,
    bodyParser: true,
  },
  {
    match: (p) => {
      const m = /^\/api\/certificates\/file\/([^/]+)\/([^/]+)$/.exec(p);
      return m
        ? { type: decodeURIComponent(m[1]), code: decodeURIComponent(m[2]) }
        : null;
    },
    handler: streamCertFileHandler,
    bodyParser: true,
  },
];

async function readJsonBody(req: http.IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

function decorateResponse(rawRes: http.ServerResponse): VercelResponse {
  const res = rawRes as unknown as VercelResponse;

  res.status = (code: number) => {
    rawRes.statusCode = code;
    return res;
  };

  res.json = (data: unknown) => {
    if (!rawRes.hasHeader("Content-Type")) {
      rawRes.setHeader("Content-Type", "application/json; charset=utf-8");
    }
    rawRes.end(JSON.stringify(data));
    return res;
  };

  res.send = (body: unknown) => {
    if (Buffer.isBuffer(body) || typeof body === "string") {
      rawRes.end(body);
    } else if (body === undefined || body === null) {
      rawRes.end();
    } else {
      if (!rawRes.hasHeader("Content-Type")) {
        rawRes.setHeader("Content-Type", "application/json; charset=utf-8");
      }
      rawRes.end(JSON.stringify(body));
    }
    return res;
  };

  return res;
}

const server = http.createServer(async (rawReq, rawRes) => {
  const url = new URL(rawReq.url || "/", `http://localhost:${PORT}`);
  const pathname = url.pathname;

  let matchedRoute: RouteEntry | null = null;
  let routeParams: Record<string, string> = {};

  for (const route of routes) {
    const params = route.match(pathname);
    if (params) {
      matchedRoute = route;
      routeParams = params;
      break;
    }
  }

  const res = decorateResponse(rawRes);

  if (!matchedRoute) {
    res.status(404).json({ error: `API route not found: ${pathname}` });
    return;
  }

  const req = rawReq as unknown as VercelRequest;

  const query: Record<string, string | string[]> = {};
  for (const [key, val] of url.searchParams.entries()) {
    const existing = query[key];
    if (existing === undefined) {
      query[key] = val;
    } else if (Array.isArray(existing)) {
      existing.push(val);
    } else {
      query[key] = [existing, val];
    }
  }
  for (const [key, val] of Object.entries(routeParams)) {
    query[key] = val;
  }
  req.query = query;

  try {
    const contentType = rawReq.headers["content-type"] || "";
    if (
      matchedRoute.bodyParser &&
      contentType.includes("application/json") &&
      rawReq.method !== "GET" &&
      rawReq.method !== "HEAD"
    ) {
      req.body = await readJsonBody(rawReq);
    }

    await matchedRoute.handler(req, res);
  } catch (err) {
    console.error(`[dev-api] Error in ${rawReq.method} ${pathname}:`, err);
    if (!rawRes.writableEnded) {
      res.status(500).json({ error: "Local API server error." });
    }
  }
});

server.listen(PORT, () => {
  console.log(`[dev-api] Local API server listening on http://localhost:${PORT}`);
});
