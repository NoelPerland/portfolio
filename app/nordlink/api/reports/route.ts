import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { NextRequest, NextResponse } from "next/server";

async function relay(req: NextRequest) {
  const { NORDLINK_ORIGIN: origin, NORDLINK_PROXY_SECRET: secret } = process.env;
  const failed = () => NextResponse.json({ error: "Reporting is unavailable." }, { status: 503 });
  if (!origin) return new Response(null, { status: 404 });
  const headers = new Headers();
  const token = req.cookies.get("nordlink_reporter")?.value;
  if (token && /^[a-f0-9-]{36}$/.test(token)) headers.set("cookie", "nordlink_reporter=" + token);
  let body: string | undefined;
  if (req.method === "POST") {
    if (req.headers.get("sec-fetch-site") === "cross-site") return new Response(null, { status: 403 });
    if (req.headers.get("content-type")?.split(";")[0] !== "application/json")
      return new Response(null, { status: 415 });
    if (Number(req.headers.get("content-length")) > 1024) return new Response(null, { status: 413 });
    const ip = process.env.VERCEL === "1" ? req.headers.get("x-vercel-forwarded-for") : "127.0.0.1";
    if (!ip || !isIP(ip) || !secret) return failed();
    headers.set("x-nordlink-ip", ip);
    headers.set("x-nordlink-signature", createHmac("sha256", secret).update(ip).digest("hex"));
    headers.set("content-type", "application/json");
    body = await req.text();
    if (body.length > 1024) return new Response(null, { status: 413 });
  }
  try {
    const upstream = await fetch(new URL("/api/reports", origin), {
      headers, method: req.method, body, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8500),
    });
    const response = NextResponse.json(await upstream.json(), {
      status: upstream.status, headers: { "cache-control": "private, no-store" },
    });
    const issued = upstream.headers.get("set-cookie")?.match(/^nordlink_reporter=([a-f0-9-]{36});/);
    if (issued) response.cookies.set("nordlink_reporter", issued[1], {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/nordlink", maxAge: 86400,
    });
    return response;
  } catch {
    return failed();
  }
}

export { relay as GET, relay as POST };
