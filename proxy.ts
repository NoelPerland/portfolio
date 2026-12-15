import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  if (!process.env.NORDLINK_ORIGIN) return NextResponse.next();
  const headers = new Headers(request.headers);
  headers.delete("authorization");
  headers.delete("cookie");
  headers.delete("x-nordlink-ip");
  headers.delete("x-nordlink-signature");
  const reporter = request.cookies.get("nordlink_reporter")?.value;
  if (request.nextUrl.pathname === "/nordlink/api/reports" && reporter && /^[a-f0-9-]{36}$/.test(reporter)) {
    headers.set("cookie", "nordlink_reporter=" + reporter);
  }
  return NextResponse.next({ request: { headers } });
}

export const config = { matcher: ["/nordlink/:path*", "/nordlink-static/:path*"] };
