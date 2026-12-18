// One delegated listener survives Discourse route changes and infinite scrolling.
// Only use the GA4 destination already loaded by Discourse.
const pageKinds = new Map([
  ["", "home"], ["latest", "discussions"], ["top", "discussions"],
  ["new", "discussions"], ["hot", "discussions"], ["unread", "discussions"],
  ["categories", "categories"], ["c", "category"], ["tag", "tag"], ["tags", "tag"],
]);
const websiteSections = new Set(["one", "os", "market", "docs", "blog", "benchmarks"]);
const installed = new WeakMap();

function sourceFor(path, getTopic) {
  if (/^\/(?:u\/[^/]+|my)(?:\/|$)/.test(path)) {
    if (/\/(?:messages|notifications|invites)(?:\/|$)/.test(path)) return;
    return { forum_source: "account" };
  }
  if (path.startsWith("/t/")) {
    const topic = getTopic();
    if (topic?.archetype !== "regular" || topic.visible !== true ||
        topic.category?.read_restricted !== false || !Number.isInteger(topic.id) ||
        !new RegExp(`^/t/(?:[^/]+/)?${topic.id}(?:/|$)`).test(path)) return;
    return { forum_source: "topic", forum_topic_id: String(topic.id) };
  }
  const kind = pageKinds.get(path.split("/")[1]);
  if (kind) return { forum_source: kind };
}

function destinationFor(url, origin, mount) {
  if (url.protocol !== "https:" || url.username || url.password) return;
  if (url.origin === origin && (!mount || url.pathname === mount || url.pathname.startsWith(mount + "/"))) {
    const path = url.pathname.slice(mount.length);
    if (/^\/(?:admin|review|chat|my|u|login|session|auth)(?:\/|$)/.test(path)) return;
    return "forum";
  }
  if (["www.olares.com", "olares.com"].includes(url.hostname)) {
    const section = url.pathname.split("/")[1];
    if (section === "forum") return;
    return websiteSections.has(section) ? section : section ? "website" : "homepage";
  }
  if (/^(?:docs|market|one)\.olares\.com$/.test(url.hostname)) return url.hostname.split(".")[0];
  if (/^(?:(?:www\.|m\.)?youtube\.com|youtu\.be)$/.test(url.hostname)) return "youtube";
  return url.hostname === "github.com" ? "github" : "external";
}

function placementFor(link, destination, source) {
  // Never use text, attributes or labels from a user's post as analytics values.
  if (link.closest(".topic-post .cooked")) {
    if (source !== "topic" || ![...websiteSections, "website", "homepage"].includes(destination)) return;
    return { name: "forum_content_link_click", area: "post" };
  }
  const card = link.closest(".oc-featured-card");
  if (card) {
    const discussion = link.matches(".oc-discussion-link");
    return {
      name: discussion ? "forum_discussion_click" : "forum_featured_click",
      area: discussion ? "discussion" : link.matches(".oc-featured-image") ? "image" : "title",
      label: card.dataset.ocLabel,
      position: Array.from(card.parentElement.children).indexOf(card) + 1,
    };
  }
  for (const [selector, area] of [[".oc-sidebar", "sidebar"], [".oc-header-links", "header"]]) {
    const group = link.closest(selector);
    if (group) return {
      name: `forum_${area}_click`, area, label: link.dataset.ocLabel,
      position: Array.from(group.querySelectorAll("a")).indexOf(link) + 1,
    };
  }
}

function preview(doc, location) {
  return doc.querySelector('meta[name="discourse_theme_preview"][content="active"]') ||
    /[?&]preview_(?:theme|color_scheme)_(?:id|key)=/.test(location.search);
}

export function installForumClicks({ win, mount, currentPath, getTopic }) {
  const doc = win.document;
  installed.get(doc)?.();
  const tag = doc.getElementById("data-ga-universal-analytics")?.dataset.trackingCode;
  // Check at startup too. Internal navigation can drop the preview URL parameter.
  if (!/^G-[A-Z0-9]+$/.test(tag || "") || preview(doc, win.location)) return;

  const handle = event => {
    if (event.button !== (event.type === "auxclick" ? 1 : 0) || event.isTrusted === false) return;
    try {
      const link = event.target?.closest?.("a[href]");
      if (!link || typeof win.gtag !== "function" || win.navigator.globalPrivacyControl ||
          win.navigator.doNotTrack === "1" || win[`ga-disable-${tag}`] || preview(doc, win.location)) return;
      const source = sourceFor(currentPath(), getTopic);
      if (!source) return;
      const { origin } = win.location;
      const destination = destinationFor(new URL(link.href, origin), origin, mount);
      if (!destination) return;
      const placement = placementFor(link, destination, source.forum_source);
      if (!placement) return;

      // Override automatic page fields for this event only, never global GA config.
      const fields = {
        send_to: tag, page_location: origin + mount + "/", page_title: "Forum", page_referrer: "",
        ...source, forum_destination: destination, forum_placement: placement.area,
      };
      if (placement.position) fields.forum_position = placement.position;
      if (placement.label && !/@|\/|[?&][^ ]+=/.test(placement.label)) {
        fields.forum_label = placement.label.slice(0, 100);
      }
      win.gtag("event", placement.name, fields);
    } catch {
      // Analytics failures must never interfere with following a link.
    }
  };
  doc.addEventListener("click", handle, true);
  doc.addEventListener("auxclick", handle, true);
  const cleanup = () => {
    doc.removeEventListener("click", handle, true);
    doc.removeEventListener("auxclick", handle, true);
    if (installed.get(doc) === cleanup) installed.delete(doc);
  };
  installed.set(doc, cleanup);
  return cleanup;
}
