import { cleanFeatured, safeUrl, forumUrl } from "./olares-community.js";

// Public data only. Never send Discourse cookies, CSRF tokens or GitHub credentials.
export function feedUrl(value) {
  const url = safeUrl(value);
  return url.startsWith("https://") ? url : "";
}

function discussionUrl(value, base, origin) {
  if (!value) return "";
  const path = forumUrl(value, base);
  if (!path) return "";
  const target = new URL(path, origin);
  const root = new URL(forumUrl("/t/", base), origin);
  return target.origin === root.origin && target.pathname.startsWith(root.pathname)
    ? `${target.pathname}${target.search}${target.hash}` : "";
}

export function githubFeatured(data, base, origin) {
  if (data?.version !== 1 || !Array.isArray(data.cards) || data.cards.length > 100) {
    throw new Error("Invalid Featured feed");
  }
  return cleanFeatured(data.cards.flatMap((card) => {
    if (!card || card.published !== true || !feedUrl(card.url) || !feedUrl(card.image)) return [];
    return [{
      title: typeof card.title === "string" ? card.title.slice(0, 180) : "",
      url: card.url, cover_url: card.image,
      image_alt: typeof card.image_alt === "string" ? card.image_alt.slice(0, 250) : "",
      discussion_url: discussionUrl(card.discussion_url, base, origin),
      position: card.position,
    }];
  }), base);
}

export async function loadGithubFeatured(value, { base, origin, signal, fetcher = globalThis.fetch }) {
  const url = feedUrl(value);
  if (!url) throw new Error("An HTTPS Featured feed URL is required");
  const response = await fetcher(url, {
    method: "GET", mode: "cors", credentials: "omit", referrerPolicy: "no-referrer",
    cache: "no-cache", signal,
  });
  if (!response.ok) throw new Error("Featured feed is unavailable");
  const body = await response.text();
  if (body.length > 256_000) throw new Error("Featured feed is too large");
  return githubFeatured(JSON.parse(body), base, origin);
}
