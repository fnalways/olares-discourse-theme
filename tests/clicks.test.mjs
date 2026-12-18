import assert from "node:assert/strict";
import test from "node:test";
import { installForumClicks } from "../javascripts/discourse/lib/olares-clicks.js";
import { useCommunitySidebar, navigationReferrerPolicy } from "../javascripts/discourse/lib/olares-community.js";

const site = "https://www.olares.com";
const publicTopic = { id: 123, archetype: "regular", visible: true, category: { read_restricted: false } };

function fixture({ path = "/", topic, search = "", preview = false, tag = "G-TEST" } = {}) {
  const sent = [];
  const listeners = { click: new Set(), auxclick: new Set() };
  const win = {
    location: { origin: site, search }, navigator: {}, gtag: (...args) => sent.push(args),
    document: {
      getElementById: id => id === "data-ga-universal-analytics" ? { dataset: { trackingCode: tag } } : null,
      querySelector: () => preview,
      addEventListener: (name, fn) => listeners[name].add(fn),
      removeEventListener: (name, fn) => listeners[name].delete(fn),
    },
  };
  const options = { win, mount: "/forum", currentPath: () => path, getTopic: () => topic };
  const cleanup = installForumClicks(options);
  function click(selector, href = site + "/docs/", { type = "click", button = 0, label = "Docs", match = "", isTrusted = true } = {}) {
    const group = { dataset: { ocLabel: label }, querySelectorAll: () => [link] };
    group.parentElement = { children: [{}, group] };
    const link = {
      href, dataset: { ocLabel: label },
      closest: sel => sel === selector ? group : null,
      matches: sel => sel === match,
    };
    const target = { closest: sel => sel === "a[href]" ? link : null };
    for (const fn of listeners[type]) fn({ type, button, target, isTrusted });
  }
  return { click, win, sent, options, cleanup };
}

test("profiles and preferences share the forum sidebar while specialized panels remain native", () => {
  for (const path of ["/forum/u/alice/preferences/account", "/my/preferences", "/u/admin/summary", "/u/me/activity", "/u/me/notifications", "/forum/"]) {
    assert.ok(useCommunitySidebar(path, "/forum/"), path);
  }
  for (const path of ["/forum/admin", "/review", "/chat/c/1", "/my/messages", "/forum/u/alice/messages/inbox"]) {
    assert.ok(!useCommunitySidebar(path, "/forum/"), path);
  }
  for (const path of ["/forum/u/alice/preferences", "/t/private/1", "/forum/?secret=42", "/search"]) {
    assert.equal(navigationReferrerPolicy(path, "/forum"), "strict-origin");
  }
  assert.equal(navigationReferrerPolicy("/forum/", "/forum"), null);
});

test("navigation clicks use the existing destination and omit sensitive fields", () => {
  const {click, sent} = fixture({ path: "/u/alice/preferences/account" });
  click(".oc-sidebar", site + "/docs/intro?secret=abc#private");
  click(".oc-header-links", site + "/one", { type: "auxclick", button: 1 });
  assert.deepEqual(sent.map(e => e[1]), ["forum_sidebar_click", "forum_header_click"]);
  assert.equal(sent[0][0], "event");
  assert.deepEqual(sent[0][2], {
    send_to: "G-TEST", page_location: site + "/forum/", page_referrer: "", page_title: "Forum",
    forum_source: "account", forum_destination: "docs", forum_placement: "sidebar",
    forum_position: 1, forum_label: "Docs",
  });
  assert.doesNotMatch(JSON.stringify(sent), /secret|private|alice|preferences/);
});

test("the card image, title and discussion use the same position but distinct placements", () => {
  const { click, sent } = fixture();
  for (const match of [".oc-featured-image", "", ".oc-discussion-link"]) {
    click(".oc-featured-card", match === ".oc-discussion-link" ? site+"/forum/t/post/123" : site+"/blog/update/", {
      match, label: "Olares 1.12.8: Apps on your phone",
    });
  }
  assert.deepEqual(sent.map(e => e[1]), ["forum_featured_click", "forum_featured_click", "forum_discussion_click"]);
  assert.deepEqual(sent.map(e => e[2].forum_placement), ["image", "title", "discussion"]);
  assert.ok(sent.every(e => e[2].forum_position === 2 && e[2].forum_label.startsWith("Olares")));
});

test("post tracking requires a public regular topic and Olares website destination", () => {
  const { click, sent } = fixture({path: "/t/some-title/123/2", topic: publicTopic});
  for (const href of [site + "/blog/new-post/?a=1", site + "/forum/t/42", "https://www.olares.com.evil.test/docs", "https://github.com/beclab/Olares"]) {
    click(".topic-post .cooked", href, { label: "Private text" });
  }
  assert.equal(sent.length, 1);
  assert.equal(sent[0][1], "forum_content_link_click");
  assert.equal(sent[0][2].forum_topic_id, "123");
  assert.equal(sent[0][2].forum_destination, "blog");
  assert.doesNotMatch(JSON.stringify(sent), /some-title|Private text|new-post/);
});

test("suppress previews, sensitive routes, restricted topics and missing GA", () => {
  for (const opts of [
    { search: "?x=1&preview_theme_id=15" }, {preview: true}, {tag: ""},
    ...["/admin", "/chat", "/review", "/u/alice/messages", "/my/messages", "/search"].map(path => ({path})),
    ...[undefined, {...publicTopic,id:456}, {...publicTopic,category:null},
      {...publicTopic,category:{read_restricted:true}}, {...publicTopic,visible:false},
      {...publicTopic,archetype:"private_message"}].map(topic => ({path:"/t/private/123", topic})),
  ]) {
    const { win, click, sent } = fixture(opts);
    win.location.search = "";
    click(".oc-sidebar");
    click(".topic-post .cooked");
    assert.equal(sent.length, 0, JSON.stringify(opts));
  }
});

test("skip account actions, opt-outs and synthetic or secondary clicks", () => {
  const { win, click, sent } = fixture();
  for (const path of ["/admin", "/u/member/messages", "/my/messages", "/review", "/login"]) {
    click(".oc-sidebar", site + "/forum" + path);
  }
  click(".oc-sidebar", undefined, { isTrusted: false });
  click(".oc-sidebar", undefined, { type: "auxclick", button: 2 });
  win.navigator.doNotTrack = "1";
  click(".oc-sidebar");
  win.navigator = { globalPrivacyControl: true };
  click(".oc-sidebar");
  win.navigator = {};
  win["ga-disable-G-TEST"] = true;
  click(".oc-sidebar");
  delete win["ga-disable-G-TEST"];
  win.gtag = undefined;
  click(".oc-sidebar");
  win.gtag = () => { throw new Error("blocked"); };
  assert.doesNotThrow(() => click(".oc-sidebar"));
  assert.equal(sent.length, 0);
});

test("route changes, repeat installation and cleanup never duplicate events", () => {
  const { click, sent, options, cleanup } = fixture();
  const second = installForumClicks(options);
  cleanup();
  click(".oc-sidebar");
  second();
  click(".oc-sidebar");
  assert.equal(sent.length, 1);
});
