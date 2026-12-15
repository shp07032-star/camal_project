import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/auth/redirect";
import { authCookieOptions, getSupabaseConfig } from "@/lib/supabase/config";

export async function GET(request: NextRequest) {
  const next = safeNext(request.nextUrl.searchParams.get("next"));
  const failure = new URLSearchParams({ error: "link-expired", next });
  // A relative Location keeps the browser on its actual origin, including
  // 127.0.0.1 when Next dev internally canonicalizes request.url to localhost.
  const response = new NextResponse(null, { status: 303, headers: { Location: next } });
  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  response.headers.set("Referrer-Policy", "no-referrer");

  try {
    const { url, key } = getSupabaseConfig();
    const supabase = createServerClient(url, key, {
      cookieOptions: authCookieOptions,
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
          Object.entries(headers).forEach(([name, value]) => response.headers.set(name, value));
        },
      },
    });
    const code = request.nextUrl.searchParams.get("code");
    const tokenHash = request.nextUrl.searchParams.get("token_hash");
    const type = request.nextUrl.searchParams.get("type");
    if (request.nextUrl.searchParams.has("error")) throw new Error("Invalid authentication link");

    if (code && code.length <= 2048) {
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error && data.user) return response;
    } else if (tokenHash && tokenHash.length <= 2048 && type === "email") {
      // Also accept the documented server-side email template, if configured.
      const { data, error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: "email" });
      if (!error && data.user) return response;
    }
  } catch {
    // Never include provider errors, codes, or tokens in the returned URL.
  }

  // Preserve any cookie cleanup requested by Auth even when verification fails.
  response.headers.set("Location", `/login?${failure.toString()}`);
  return response;
}
