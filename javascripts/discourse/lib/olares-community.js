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

// Default titles follow the visitor's locale. Custom titles are used verbatim.
const defaults = new Map([
  ["/", ["overview", "Overview"]],
  ["/latest", ["discussions", "Discussions"]],
  ["/categories", ["categories", "Categories"]],
  ["/c/updates-releases/6", ["announcements", "Announcements"]],
  ["/c/feedback-support/5", ["help", "Get help"]],
  ["/c/show-and-tell/10", ["showcase", "Show & tell"]],
  ["/tags", ["tags", "Tags"]],
  ["/my/messages", ["messages", "Messages"]],
  ["/admin", ["admin", "Admin"]],
]);

function unmount(path, mount) {
  const local = mount && (path === mount || path.startsWith(mount + "/"))
    ? path.slice(mount.length) : path;
  return local.replace(/\/+$/, "") || "/";
}

export function forumPath(url, base) {
  return unmount((url || "").split(/[?#]/)[0], basePath(base));
}

// Keep native inbox folders, admin, review and chat tools intact.
export function useCommunitySidebar(url, base) {
  return !/^\/(?:admin|review|chat|my\/messages|u\/[^/]+\/messages)(?:\/|$)/.test(forumPath(url, base));
}

// Profiles, private discussions, searches and query strings can identify a user.
// Use the browser default only on simple discovery pages.
export function navigationReferrerPolicy(url, base) {
  return !/[?#]/.test(url || "") && /^\/(?:latest|categories|hot|top|new|unread|c(?:\/.*)?|tags?(?:\/.*)?)?$/.test(forumPath(url, base))
    ? null : "strict-origin";
}

function activeScore(path, current, home) {
  if (!path) return 0;
  if (path === "/") return home ? 2 : 0;
  if (path === current) return 2;
  if (path === "/latest" && /^\/(new|hot|unread|top)$/.test(current)) return 1;
  if (path === "/tags" && /^\/tags?(?:\/|$)/.test(current)) return 1;
  return path.startsWith("/c/") && current.startsWith(path + "/") ? 1 : 0;
}

function resourceIcon(url) {
  if (url.hostname === "github.com") return "github";
  const paths = { os: "os", one: "one", market: "categories", benchmarks: "benchmarks", blog: "blog" };
  return paths[url.pathname.split("/")[1]] || "link";
}

export function sidebarGroups(settings, { currentUrl, base, origin, user, taggingEnabled }) {
  const mount = basePath(base);
  const current = forumPath(currentUrl, mount);
  const home = isHomeUrl(currentUrl, base);

  function group(heading, items, resources) {
    const links = cleanLinks(items).flatMap(({ title, url, key }) => {
      const item = items[key];
      // Resource paths have always been relative to the website, not the forum.
      let href = resources ? url : forumUrl(url, mount);
      const target = new URL(href, origin);
      const local = target.origin === origin && (!mount || target.pathname === mount || target.pathname.startsWith(mount + "/"));
      const path = local ? unmount(target.pathname, mount) : "";
      // Check the destination, never the editable label or icon.
      if (/^\/admin(?:\/|$)/.test(path) && !user?.staff) return [];
      if (/^\/tags?(?:\/|$)/.test(path) && !taggingEnabled) return [];
      if (/^\/(?:my|u\/[^/]+)\/messages(?:\/|$)/.test(path)) {
        if (!user?.can_send_private_messages || !user.username) return [];
        if (path === "/my/messages") {
          href = forumUrl(`/u/${encodeURIComponent(user.username)}/messages${target.search}${target.hash}`, mount);
        }
      }
      const [id, original] = defaults.get(path) || [];
      return [{
        title, href, translation: title === original ? id : null,
        icon: item.icon || id || resourceIcon(target),
        outward: !local,
        target: item.new_tab ? "_blank" : null,
        rel: item.new_tab ? "noopener" : null,
        order: Number.isInteger(item.position) ? item.position : Infinity,
        score: activeScore(path, current, home),
      }];
    }).sort((a, b) => a.order - b.order);
    return { heading: heading?.trim(), links };
  }

  const groups = [group(settings.forum_heading, settings.forum_links, false)];
  if (settings.show_resource_navigation) {
    groups.push(group(settings.resources_heading, settings.resource_links, true));
  }
  if (settings.resources_first) groups.reverse();
  const links = groups.flatMap(g => g.links);
  const active = links.find(link => link.score === 2) || links.find(link => link.score === 1);
  if (active) active.current = "page";
  return groups.filter(g => g.links.length);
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
