// Pure configuration helpers. No requests, analytics, or access to private forum data.
export function safeUrl(value) {
  if (typeof value !== "string") return "";
  const url = value.trim();
  if (!url || /[\u0000-\u0020\u007f\\]/.test(url)) return "";
  if (/^\/(?!\/)/.test(url)) return url;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && !parsed.username && !parsed.password ? parsed.href : "";
  } catch { return ""; }
}

export function basePath(value) {
  const path = typeof value === "string" ? value.trim() : "";
  return /^\/[a-zA-Z0-9/_-]*$/.test(path) ? path.replace(/\/+$/, "") : "";
}

export function forumUrl(path, base = "") {
  const clean = safeUrl(path);
  if (!clean || clean.startsWith("https:")) return clean;
  const mount = basePath(base);
  if (mount && (clean === mount || clean.startsWith(`${mount}/`) || clean.startsWith(`${mount}?`))) return clean;
  return `${mount}${clean}`;
}

export function isHomeUrl(currentUrl, base = "") {
  if (!currentUrl) return false;
  let url;
  try { url = new URL(currentUrl, "https://forum.invalid"); } catch { return false; }
  let path = url.pathname.replace(/\/+$/, "") || "/";
  const mount = basePath(base);
  if (mount && (path === mount || path.startsWith(`${mount}/`))) path = path.slice(mount.length) || "/";
  const filters = ["page", "category", "tags", "tags[]", "q", "order", "ascending", "status", "state", "period", "filter", "f", "subset"];
  return path === "/" && !filters.some(key => url.searchParams.has(key));
}

// Keep the community menu identical in the sidebar and the mobile drawer.
// Discourse still authorizes every destination and owns its account panels.
export function forumNavigation(currentUrl, base, user, taggingEnabled) {
  const mount = basePath(base);
  const current = (currentUrl || "").split(/[?#]/)[0].replace(/\/+$/, "");
  const path = mount && current.startsWith(mount + "/") ? current.slice(mount.length) : current;
  const links = [
    ["overview", "/", isHomeUrl(currentUrl, base)],
    ["discussions", "/latest", /^\/(latest|new|hot|unread|top)$/.test(path)],
    ["categories", "/categories", path === "/categories"],
    ["announcements", "/c/updates-releases/6", path.startsWith("/c/updates-releases/")],
    ["help", "/c/feedback-support/5", path.startsWith("/c/feedback-support/")],
    ["showcase", "/c/show-and-tell/10", path.startsWith("/c/show-and-tell/")],
  ];
  if (taggingEnabled) {
    links.push(["tags", "/tags", /^\/tags?(?:\/|$)/.test(path)]);
  }
  if (user?.can_send_private_messages && user.username) {
    links.push(["messages", `/u/${encodeURIComponent(user.username)}/messages`]);
  }
  if (user?.staff) {
    links.push(["admin", "/admin"]);
  }
  return links;
}

export function youtubeId(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return "";
    let id = "";
    if (["youtu.be", "www.youtu.be"].includes(url.hostname)) id = url.pathname.split("/")[1];
    if (["youtube.com", "www.youtube.com", "m.youtube.com"].includes(url.hostname)) {
      id = url.pathname === "/watch" ? url.searchParams.get("v") : /^\/(?:shorts|embed)\//.test(url.pathname) ? url.pathname.split("/")[2] : "";
    }
    return /^[\w-]{11}$/.test(id || "") ? id : "";
  } catch { return ""; }
}

export function cleanFeatured(value, base = "") {
  return (Array.isArray(value) ? value : []).flatMap((entry, index) => {
    if (!entry || entry.hidden === true) return [];
    const title = typeof entry.title === "string" ? entry.title.trim() : "";
    const url = safeUrl(entry.url);
    if (!title || !url) return [];
    const videoId = youtubeId(url);
    const image = forumUrl(entry.cover_image, base) || safeUrl(entry.cover_url) || (videoId ? `https://i.ytimg.com/vi/${videoId}/hq720.jpg` : "");
    const order = Number.isFinite(entry.position) ? entry.position : Number.MAX_SAFE_INTEGER;
    return [{
      key: String(index), title, url, image, order, videoId,
      discussionUrl: forumUrl(entry.discussion_url, base),
      imageAlt: typeof entry.image_alt === "string" ? entry.image_alt : "",
    }];
  }).sort((a, b) => a.order - b.order);
}

export function cleanLinks(value) {
  return (Array.isArray(value) ? value : []).flatMap((entry, index) => {
    const title = typeof entry?.title === "string" ? entry.title.trim() : "";
    const url = safeUrl(entry?.url);
    return !entry?.hidden && title && url ? [{ title, url, key: String(index) }] : [];
  });
}

export function uniquePeople(topic) {
  const people = [topic?.creator, ...(topic?.posters || []).map(p => p.user), topic?.lastPoster?.user];
  const seen = new Set();
  return people.filter(person => {
    const key = person?.username?.toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 5);
}
