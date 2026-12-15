const INTERNAL_ORIGIN = "https://internal.invalid";

/** Accept only a local path, including after URL decoding and normalization. */
export function safeNext(value: unknown): string {
  if (typeof value !== "string" || value.length > 2048) return "/account";

  let decoded = value;
  for (let pass = 0; pass < 4; pass++) {
    if (!decoded.startsWith("/") || decoded.startsWith("//") || /[\\\s\u0000-\u001f\u007f]/u.test(decoded)) {
      return "/account";
    }
    try {
      const next = decodeURIComponent(decoded);
      if (next === decoded) break;
      decoded = next;
      if (pass === 3) return "/account";
    } catch {
      return "/account";
    }
  }

  const url = new URL(value, INTERNAL_ORIGIN);
  const decodedUrl = new URL(decoded, INTERNAL_ORIGIN);
  if (url.origin !== INTERNAL_ORIGIN || decodedUrl.origin !== INTERNAL_ORIGIN) return "/account";
  if ([url.pathname, decodedUrl.pathname].some((path) => path.startsWith("//") || path === "/login" || path.startsWith("/login/") || path === "/auth" || path.startsWith("/auth/"))) {
    return "/account";
  }
  return `${url.pathname}${url.search}${url.hash}`;
}
