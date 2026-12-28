import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/site";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const next = requestUrl.searchParams.get("next");

  if (code) {
    const supabase = await createClient();
    await supabase.auth.exchangeCodeForSession(code);
  }

  const redirectPath =
    next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\")
      ? next
      : "/dashboard";

  // In deployed environments (Docker container, reverse proxy, load balancer),
  // request.url is http://localhost:3000 internally. We must redirect to the public domain
  // using x-forwarded headers or NEXT_PUBLIC_SITE_URL.
  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto") || "https";

  let origin: string;
  if (forwardedHost) {
    origin = `${forwardedProto}://${forwardedHost}`;
  } else if (process.env.NODE_ENV === "production" || process.env.NEXT_PUBLIC_SITE_URL) {
    origin = getSiteUrl();
  } else {
    origin = requestUrl.origin;
  }

  return NextResponse.redirect(new URL(redirectPath, origin));
}
