import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import YAML from "yaml";
import Handlebars from "handlebars";
import { safeUrl, forumUrl, isHomeUrl, sidebarGroups, youtubeId, cleanFeatured, cleanLinks, uniquePeople } from "../javascripts/discourse/lib/olares-community.js";

const config = YAML.parse(fs.readFileSync(new URL("../settings.yml", import.meta.url), "utf8"));
const cardSource = fs.readFileSync(new URL("../javascripts/discourse/components/olares-featured-card.gjs", import.meta.url), "utf8");
const cardTemplate = Handlebars.compile(cardSource.match(/<template>([\s\S]*?)<\/template>/)[1]);
const renderCard = item => cardTemplate({ image: item.image }, { data: { item, discussionLabel: "Join the discussion" }, helpers: { on: () => "" } });

test("unsafe configured URLs never render as links", () => {
  for (const value of ["javascript:alert(1)", "data:text/html,x", "//evil.test", "/\\evil.test", "https://user:pass@example.org", "https://example.org\n.evil.test", "http://example.org", null]) assert.equal(safeUrl(value), "", String(value));
  assert.equal(safeUrl(" https://www.olares.com/blog/?a=1#release "), "https://www.olares.com/blog/?a=1#release");
});

test("forum links work at root and /forum without duplicating prefixes", () => {
  assert.equal(forumUrl("/t/lares/128", "/forum/"), "/forum/t/lares/128");
  assert.equal(forumUrl("/forum/t/lares/128", "/forum/"), "/forum/t/lares/128");
  assert.equal(forumUrl("/t/lares/128", "/"), "/t/lares/128");
  assert.equal(forumUrl("https://www.olares.com/forum/t/lares/128", "/forum"), "https://www.olares.com/forum/t/lares/128");
});

test("Featured stays off category, tag, topic, filtered and admin views", () => {
  for (const url of ["/", "/forum/", "/forum/?preview_theme_id=15", "/forum/?utm_source=email"]) assert.equal(isHomeUrl(url, "/forum"), true, url);
  for (const url of ["", "/latest", "/forum/latest?preview_theme_id=15", "/admin", "/forum/categories", "/forum/c/help/5", "/forum/t/a/1", "/forum/tag/ai", "/latest?page=2", "/latest?f=tracked", "/latest?order=views", "/latest?tags[]=ai", "/latest?q=ai", "/latest?subset=topics", "/forumish/latest"]) assert.equal(isHomeUrl(url, "/forum"), false, url);
});

test("YouTube links derive video identity without accepting lookalike domains", () => {
  for (const url of ["https://www.youtube.com/watch?v=oYmYoLPng2o", "https://youtu.be/oYmYoLPng2o?t=5", "https://www.youtube.com/shorts/oYmYoLPng2o", "https://www.youtube.com/embed/oYmYoLPng2o"]) assert.equal(youtubeId(url), "oYmYoLPng2o");
  assert.equal(youtubeId("https://youtube.com.evil.test/watch?v=oYmYoLPng2o"), "");
  assert.equal(youtubeId("https://www.youtube.com/watch?v=invalid"), "");
});

test("admin edits control title, cover, link, related discussion, order and visibility", () => {
  const entries = [
    { title: "Updated release", url: "https://www.olares.com/blog/", cover_image: "/uploads/default/original/1X/new.webp", cover_url: "https://example.org/old.webp", discussion_url: "/t/release/135", position: 20 },
    { title: "Guide", url: "https://www.olares.com/docs/", position: 10, discussion_url: "  " },
    { title: "Hidden", url: "https://example.org/", hidden: true, position: 0 },
    { title: "Incomplete", url: "javascript:alert(1)" },
  ];
  const original = JSON.stringify(entries);
  const cards = cleanFeatured(entries, "/forum");
  assert.deepEqual(cards.map(x=>x.title), ["Guide", "Updated release"]);
  assert.equal(cards[1].image, "/forum/uploads/default/original/1X/new.webp");
  assert.equal(cards[1].discussionUrl, "/forum/t/release/135");
  assert.equal(cards[0].discussionUrl, "");
  assert.equal(JSON.stringify(entries), original, "normalizing does not mutate saved settings");
  assert.deepEqual(cleanFeatured([]), []);
});

test("equal order is stable, unspecified order last, upload removal falls back", () => {
  const cards = cleanFeatured([
    { title: "Last", url: "https://example.org" },
    { title: "First", url: "https://example.org", position: 1 },
    { title: "Second", url: "https://example.org", position: 1, cover_image: null, cover_url: "https://example.org/image.webp" },
  ]);
  assert.deepEqual(cards.map(x=>x.title), ["First", "Second", "Last"]);
  assert.equal(cards[1].image, "https://example.org/image.webp");
  const video = cleanFeatured([{ title: "Video", url: "https://youtu.be/oYmYoLPng2o" }])[0];
  assert.match(video.image, /i\.ytimg\.com/);
});

test("card template omits the entire discussion link when no topic is associated", () => {
  const card = cleanFeatured([{ title: 'Guide <script>alert(1)</script>', url: "https://example.org/guide", discussion_url: "" }])[0];
  const html = renderCard(card);
  assert.doesNotMatch(html, /oc-discussion-link/);
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /oc-featured-image/);
  assert.doesNotMatch(html, /Watch the tutorial|Read the update|Read the guide|<iframe/);
  assert.match(renderCard({ ...card, discussionUrl: "/forum/t/guide/1" }), /oc-discussion-link/);
});

test("combined participants retain the author and remove duplicate identities", () => {
  const author = { username: "Alice" };
  assert.deepEqual(uniquePeople({ creator: author, posters: [{ user: { username: "alice" } }, { user: { username: "Bob" } }], lastPoster: { user: { username: "Bob" } } }).map(x=>x.username), ["Alice", "Bob"]);
  assert.deepEqual(uniquePeople(undefined), []);
});

test("bundled defaults are published destinations, editable and mount-aware", () => {
  const cards = cleanFeatured(config.featured_items.default, "/forum");
  assert.equal(cards.length, 3);
  assert.ok(cards.every(x=>x.discussionUrl.startsWith("/forum/t/")));
  assert.equal(config.featured_items.schema.properties.cover_image.type, "upload");
  assert.ok(!config.featured_items.schema.properties.discussion_url.required);
  assert.ok(!config.featured_items.schema.properties.cover_image.required);
  assert.equal(cleanLinks(config.resource_links.default).length, 6);
  assert.deepEqual(cleanLinks([{ title: "Hidden", url: "https://example.org", hidden: true }]), []);
});

const settings = Object.fromEntries(Object.entries(config).map(([k, v]) => [k, v.default]));
const origin = "https://www.olares.com";
const member = { username: "alice", can_send_private_messages: true };
const staff = { ...member, staff: true };
const sidebar = (overrides = {}, context = {}) => sidebarGroups({ ...settings, ...overrides }, {
  currentUrl: "/", base: "/forum/", origin, taggingEnabled: true, ...context,
});

test("default groups preserve the original menu, automatic icons and active page", () => {
  for (const [currentUrl, id] of [
    ["/forum/?preview_theme_id=15", "overview"],
    ["/latest", "discussions"],
    ["/forum/tag/gpu/29/l/latest", "tags"],
    ["/forum/tags/", "tags"],
    ["/forum/c/feedback-support/5/l/latest", "help"],
  ]) {
    const [main, resources] = sidebar({}, { currentUrl });
    assert.equal(main.heading, "");
    assert.deepEqual(main.links.map(l => l.translation), [
      "overview", "discussions", "categories", "announcements", "help", "showcase", "tags"
    ]);
    assert.equal(new Set(main.links.map(l => l.href)).size, main.links.length);
    assert.deepEqual(main.links.filter(l => l.current).map(l => l.translation), [id]);
    assert.equal(resources.heading, "Explore Olares");
    assert.deepEqual(resources.links.map(l => l.icon), ["os", "one", "categories", "benchmarks", "blog", "github"]);
    assert.ok(resources.links.every(l => l.outward && !l.target));
    assert.ok(main.links.every(l => !l.outward && !l.target));
  }
});

test("show only the current user's permitted account destinations", () => {
  const destinations = user => Object.fromEntries(sidebar({}, { user, taggingEnabled: false, base: "/" })[0].links.map(l => [l.translation, l.href]));
  const guest = destinations(null);
  assert.ok(!guest.tags && !guest.admin && !guest.messages);
  assert.equal(destinations(member).messages, "/u/alice/messages");
  assert.ok(!destinations(member).admin);
  assert.ok(!destinations({ username: "bob", can_send_private_messages: false }).messages);
  assert.equal(destinations(staff).admin, "/admin");
  assert.equal(destinations(staff).messages, "/u/alice/messages");
});

test("both locales label every default forum destination and links respect the mount", () => {
  const links = sidebar({}, { user: staff })[0].links;
  assert.equal(links.length, 9);
  for (const locale of ["en", "zh_CN"]) {
    const translations = YAML.parse(fs.readFileSync(new URL(`../locales/${locale}.yml`, import.meta.url), "utf8"));
    for (const link of links) {
      assert.ok(translations[locale].navigation[link.translation], link.title);
      assert.ok(link.href.startsWith("/forum/"));
    }
  }
});

test("both groups accept custom labels, order, icons, tab targets and visibility", () => {
  for (const key of ["forum_links", "resource_links"]) {
    const groups = sidebar({ resources_first: true, forum_heading: "Forum", resources_heading: "More", [key]: [
      { title: "Hidden", url: "/hidden", hidden: true },
      { title: "No order", url: "https://example.org/" },
      { title: "Later", url: "https://example.org/news", position: 10 },
      { title: "First", url: "/forum/latest", icon: "tags", position: 0, new_tab: true },
      { title: "Tie", url: "https://example.org/guides", position: 10 },
      { title: "Unsafe", url: "javascript:bad()" },
    ] }, { currentUrl: "/forum/latest" });
    assert.deepEqual(groups.map(g => g.heading), ["More", "Forum"]);
    const links = groups[key === "forum_links" ? 1 : 0].links;
    assert.deepEqual(links.map(l => l.title), ["First", "Later", "Tie", "No order"]);
    assert.equal(links[0].icon, "tags");
    assert.equal(links[0].translation, null);
    assert.equal(links[0].href, "/forum/latest");
    assert.equal(links[0].target, "_blank");
    assert.equal(links[0].rel, "noopener noreferrer");
    assert.equal(links[1].target, null);
    assert.equal(groups.flatMap(g => g.links).filter(l => l.current).length, 1);
  }
});

test("saved resource links without new fields retain website URLs, icons and order", () => {
  const [resources] = sidebar({ forum_links: [], resource_links: [
    { title: "Updates", url: "/blog/" }, { title: "Code", url: "https://github.com/beclab/Olares" },
  ] });
  assert.deepEqual(resources.links.map(l => [l.title, l.href, l.icon]), [
    ["Updates", "/blog/", "blog"], ["Code", "https://github.com/beclab/Olares", "github"],
  ]);
  assert.deepEqual(sidebar({ forum_links: [], show_resource_navigation: false }), []);
});

test("renaming, reordering, using full URLs or changing icons never grants access", () => {
  const forum_links = [
    { title: "Control", icon: "link", url: origin + "/forum/admin/" },
    { title: "Inbox", icon: "overview", url: "/forum/my/messages?x=1" },
  ];
  const resource_links = [{ title: "Manage", url: "/forum/admin/users" }];
  assert.deepEqual(sidebar({ forum_links, resource_links }), []);
  const [group] = sidebar({ forum_links, resource_links }, { user: member });
  assert.deepEqual(group.links.map(l => l.href), ["/forum/u/alice/messages?x=1"]);
  assert.equal(sidebar({ forum_links, resource_links }, { user: staff }).length, 2);
});

test("a custom tag link wins over the Tags index and custom category paths highlight", () => {
  const forum_links = [...settings.forum_links, { title: "Hardware", url: "/tag/hardware" },
    { title: "Guides", url: "/c/guides/21" }];
  for (const [currentUrl, title] of [["/forum/tag/hardware", "Hardware"], ["/forum/c/guides/21/l/latest", "Guides"]]) {
    assert.deepEqual(sidebar({ forum_links }, { currentUrl })[0].links.filter(l => l.current).map(l => l.title), [title]);
  }
});
