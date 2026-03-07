import { NextResponse } from "next/server";

const MAX_BODY_SIZE = 4_096;
const WINDOW_MS = 60_000;
const MAX_EVENTS_PER_WINDOW = 60;
const MAX_RATE_LIMIT_BUCKETS = 5_000;
const textEncoder = new TextEncoder();

const allowedEvents = new Set([
  "call_click",
  "order_click",
  "directions_click",
  "menu_click",
  "review_click",
  "cta_click",
  "form_submit"
]);

const eventBuckets = new Map<string, { count: number; resetAt: number }>();

const jsonResponse = (status: number, body: { ok: boolean }) =>
  NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store"
    }
  });

const getClientIp = (request: Request): string => {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || "unknown";
  }

  const realIp = request.headers.get("x-real-ip");
  if (realIp) {
    return realIp;
  }

  return "unknown";
};

const pruneExpiredBuckets = (now: number) => {
  for (const [ip, bucket] of eventBuckets) {
    if (now >= bucket.resetAt) {
      eventBuckets.delete(ip);
    }
  }

  if (eventBuckets.size <= MAX_RATE_LIMIT_BUCKETS) {
    return;
  }

  const excess = eventBuckets.size - MAX_RATE_LIMIT_BUCKETS;
  const entries = [...eventBuckets.entries()].sort((a, b) => a[1].resetAt - b[1].resetAt);
  for (let index = 0; index < excess; index += 1) {
    const key = entries[index]?.[0];
    if (key) {
      eventBuckets.delete(key);
    }
  }
};

const enforceRateLimit = (ip: string): boolean => {
  const now = Date.now();
  pruneExpiredBuckets(now);
  const bucket = eventBuckets.get(ip);

  if (!bucket || now >= bucket.resetAt) {
    eventBuckets.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }

  if (bucket.count >= MAX_EVENTS_PER_WINDOW) {
    return false;
  }

  bucket.count += 1;
  return true;
};

const stripControlChars = (value: string): string =>
  value.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim();

const normalizeString = (value: unknown, maxLength: number): string | undefined => {
  if (typeof value !== "string") {
    return undefined;
  }

  const trimmed = stripControlChars(value);
  if (!trimmed) {
    return undefined;
  }

  return trimmed.slice(0, maxLength);
};

const sanitizePayload = (input: unknown) => {
  if (!input || typeof input !== "object") {
    return null;
  }

  const payload = input as Record<string, unknown>;
  const event = normalizeString(payload.event, 80);
  if (!event || !allowedEvents.has(event)) {
    return null;
  }

  return {
    event,
    label: normalizeString(payload.label, 120),
    href: normalizeString(payload.href, 300),
    locale: normalizeString(payload.locale, 16),
    page: normalizeString(payload.page, 60),
    path: normalizeString(payload.path, 180),
    timestamp: normalizeString(payload.timestamp, 40)
  };
};

const isAllowedOrigin = (request: Request): boolean => {
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const requestUrl = new URL(request.url);

  const sameHost = (value: string): boolean => {
    try {
      return new URL(value).host === requestUrl.host;
    } catch {
      return false;
    }
  };

  if (origin) {
    return sameHost(origin);
  }

  if (referer) {
    return sameHost(referer);
  }

  return true;
};

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") || "0");
  if (contentLength > MAX_BODY_SIZE) {
    return jsonResponse(413, { ok: false });
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return jsonResponse(415, { ok: false });
  }

  if (!isAllowedOrigin(request)) {
    return jsonResponse(403, { ok: false });
  }

  const ip = getClientIp(request);
  if (!enforceRateLimit(ip)) {
    return jsonResponse(429, { ok: false });
  }

  let rawBody = "";
  try {
    rawBody = await request.text();
  } catch {
    return jsonResponse(400, { ok: false });
  }

  if (textEncoder.encode(rawBody).byteLength > MAX_BODY_SIZE) {
    return jsonResponse(413, { ok: false });
  }

  let payload: unknown = null;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return jsonResponse(400, { ok: false });
  }

  const sanitized = sanitizePayload(payload);
  if (!sanitized) {
    return jsonResponse(400, { ok: false });
  }

  console.info("[track]", sanitized);
  return jsonResponse(200, { ok: true });
}

export async function GET() {
  return jsonResponse(405, { ok: false });
}
