import {
  getRedirectUrl,
  getRewrittenUrl,
  unstable_doesMiddlewareMatch,
  unstable_getResponseFromNextConfig,
} from "next/experimental/testing/server";
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import nextConfig from "./next.config";
import { config, proxy } from "./proxy";

// decideLocale's rules are tested beside it; these cases pin how proxy()
// turns each kind of decision into a response.
describe("proxy", () => {
  const browser =
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
  const request = (
    path: string,
    {
      userAgent = browser,
      cookie,
    }: { userAgent?: string; cookie?: string } = {},
  ) =>
    new NextRequest(`https://mluk.dev${path}`, {
      headers: {
        "user-agent": userAgent,
        "accept-language": "ru-RU,ru;q=0.9",
        ...(cookie ? { cookie: `locale=${cookie}` } : {}),
      },
    });

  it("redirects a browser at an unprefixed path with 307", () => {
    const response = proxy(request("/writing?tag=x"));
    expect(response.status).toBe(307);
    expect(getRedirectUrl(response)).toBe("https://mluk.dev/ru/writing?tag=x");
    expect(getRewrittenUrl(response)).toBeNull();
  });

  it("rewrites for a link-preview bot, keeping the URL", () => {
    const response = proxy(
      request("/", {
        userAgent: "TelegramBot (like TwitterBot)",
        cookie: "en",
      }),
    );
    expect(getRewrittenUrl(response)).toBe("https://mluk.dev/en");
    expect(getRedirectUrl(response)).toBeNull();
    expect(response.headers.get("x-middleware-next")).toBeNull();
  });

  it("passes a prefixed path through and remembers its locale", () => {
    const response = proxy(request("/en/cv", { cookie: "ru" }));
    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(getRedirectUrl(response)).toBeNull();
    expect(getRewrittenUrl(response)).toBeNull();
    const cookie = response.cookies.get("locale");
    expect(cookie).toMatchObject({ value: "en", path: "/", sameSite: "lax" });
    expect(cookie?.maxAge).toBe(60 * 60 * 24 * 365);
  });

  it("sets no cookie when the prefix matches it", () => {
    const response = proxy(request("/ru", { cookie: "ru" }));
    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(response.cookies.get("locale")).toBeUndefined();
  });
});

const matches = (url: string) =>
  unstable_doesMiddlewareMatch({ config, nextConfig, url });

describe("proxy matcher", () => {
  it.each(["/", "/en", "/ru", "/writing", "/ru/cv", "/en/writing/some-post"])(
    "routes %s by locale",
    (url) => {
      expect(matches(url)).toBe(true);
    },
  );

  // Next's internals and files never carry a locale. A dotted last segment
  // under a non-locale first segment (`/feed.xml`, `/wp-admin/install.php`)
  // skips the proxy too: next.config's rewrite below takes it.
  it.each([
    "/_next/static/chunks/main.js",
    "/_next/image",
    "/favicon.ico",
    "/robots.txt",
    "/sitemap.xml",
    "/feed.xml",
    "/apple-touch-icon.png",
    "/wp-login.php",
    "/wp-admin/install.php",
    "/.well-known/security.txt",
    "/cv/mluk-cv-en.pdf",
  ])("leaves %s alone", (url) => {
    expect(matches(url)).toBe(false);
  });
});

// afterFiles: public/ files and static routes (`/robots.txt`) win over this
// rule at runtime — Next's documented order, checked by hand on a production
// build on 2026-11-21; these cases pin the rule only.
describe("dotted path rewrite", () => {
  const rewrittenTo = async (path: string) =>
    getRewrittenUrl(
      await unstable_getResponseFromNextConfig({
        url: `https://mluk.dev${path}`,
        nextConfig,
      }),
    );

  it.each([
    ["/feed.xml", "https://mluk.dev/en/feed.xml"],
    ["/wp-login.php", "https://mluk.dev/en/wp-login.php"],
    ["/wp-admin/install.php", "https://mluk.dev/en/wp-admin/install.php"],
    [
      "/.well-known/security.txt",
      "https://mluk.dev/en/.well-known/security.txt",
    ],
    ["/cv/mluk-cv-en.pdf", "https://mluk.dev/en/cv/mluk-cv-en.pdf"],
    ["/english/x.php", "https://mluk.dev/en/english/x.php"],
    ["/en.json", "https://mluk.dev/en/en.json"],
  ])("serves %s from the default locale", async (path, target) => {
    expect(await rewrittenTo(path)).toBe(target);
  });

  // A locale first segment is the locale's own (its 404 is localized), and
  // a missing `/_next/` file stays Next's plain 404.
  it.each([
    "/",
    "/en",
    "/writing",
    "/ru/feed.xml",
    "/en/wp-login.php",
    "/ru/cv/mluk-cv-ru.pdf",
    "/_next/static/chunks/missing.js",
  ])("leaves %s alone", async (path) => {
    expect(await rewrittenTo(path)).toBeNull();
  });
});

// Every path gets the security headers, a rewritten one too.
describe("security headers", () => {
  it.each(["/", "/en", "/ru/writing/some-post", "/feed.xml", "/robots.txt"])(
    "are sent on %s",
    async (path) => {
      const response = await unstable_getResponseFromNextConfig({
        url: `https://mluk.dev${path}`,
        nextConfig,
      });
      expect(response.headers.get("content-security-policy")).toContain(
        "frame-ancestors 'none'",
      );
      expect(response.headers.get("strict-transport-security")).toContain(
        "max-age=63072000",
      );
    },
  );
});
