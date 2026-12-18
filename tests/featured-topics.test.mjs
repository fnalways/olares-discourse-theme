import test from "node:test";
import assert from "node:assert/strict";
import { DOMParser } from "linkedom";
import { topicCard, loadFeaturedTopics, canManageFeatured } from "../javascripts/discourse/lib/olares-community.js";

const options = { categoryId: 9, base: "/forum", origin: "https://community.example", parseHtml: html => new DOMParser().parseFromString(html, "text/html") };
const body = (order = 10, status = "展示", discussion = "") => `<h2>Card title</h2><p><img src="/forum/uploads/cover.webp" alt="Cover"></p><p><a href="https://example.org/guide">内容链接</a></p>${discussion}<p>排序：${order}<br>状态：${status}</p>`;
const topic = (id = 1, cooked = body()) => ({ id, category_id: 9, archetype: "regular", visible: true, post_stream: { posts: [{ post_number: 1, wiki: true, cooked }] } });
const response = data => ({ ok: true, json: async () => data });

test("wiki body edits control every card field; discussion is genuinely optional", () => {
  const card = topicCard(topic(), options);
  assert.equal(card.title, "Card title");
  assert.equal(card.url, "https://example.org/guide");
  assert.equal(card.image, "/forum/uploads/cover.webp");
  assert.equal(card.discussionUrl, "", "must not use the maintenance topic as a discussion fallback");
  const edited = topicCard(topic(1, body(5, "展示", '<p><a href="/t/release/42">参与讨论</a></p>').replace("Card title", "Changed by another editor").replace("cover.webp", "new.webp")), options);
  assert.equal(edited.title, "Changed by another editor");
  assert.equal(edited.image, "/forum/uploads/new.webp");
  assert.equal(edited.order, 5);
  assert.equal(edited.discussionUrl, "/forum/t/release/42");
});

test("taking a card down and republishing requires only editing its wiki body", () => {
  for (const status of ["下架", "draft", "hidden", "liv", ""]) assert.equal(topicCard(topic(1, body(10, status)), options), null);
  assert.ok(topicCard(topic(1, body(10, "live")), options));
  assert.equal(topicCard(topic(1, body().replace("状态：展示", "")), options), null);
  assert.equal(topicCard(topic(1, body() + '<p>状态：下架</p>'), options), null);
});

test("only public regular wiki first posts in the configured category produce cards", () => {
  for (const patch of [{ category_id: 10 }, { archetype: "private_message" }, { deleted_at: "today" }, { archived: true }, { visible: false }]) {
    assert.equal(topicCard({ ...topic(), ...patch }, options), null);
  }
  for (const patch of [{ wiki: false }, { hidden: true }, { deleted_at: "today" }, { user_deleted: true }, { post_number: 2 }]) {
    const t = topic(); Object.assign(t.post_stream.posts[0], patch);
    assert.equal(topicCard(t, options), null);
  }
});

test("unsafe, ambiguous and malformed content fails closed; quoted examples are ignored", () => {
  for (const order of [-1, 10000, "soon", "1.5"]) assert.equal(topicCard(topic(1, body(order)), options), null);
  assert.equal(topicCard(topic(1, body().replace("https://example.org/guide", "javascript:alert(1)")), options), null);
  assert.equal(topicCard(topic(1, body() + '<p><a href="https://other.test">内容链接</a></p>'), options), null);
  assert.equal(topicCard(topic(1, body(10, "展示", '<p><a href="https://external.test/t/42">参与讨论</a></p>')), options), null);
  assert.equal(topicCard(topic(1, body(10, "展示", '<p><a href="/admin">参与讨论</a></p>')), options), null);
  assert.ok(topicCard(topic(1, '<blockquote><h2>Wrong title</h2><p>状态：下架</p></blockquote>' + body()), options));
  assert.equal(topicCard(topic(1, body().replace("Card title", "&lt;script&gt;")), options).title, "<script>");
});

test("English labels and uploaded covers work; YouTube without cover has a thumbnail", () => {
  const html = '<h2>Video</h2><p><a href="https://youtu.be/oYmYoLPng2o">Content</a></p><p>Order: 0<br>Status: live</p>';
  const card = topicCard(topic(1, html), options);
  assert.match(card.image, /i.ytimg.com/);
  assert.equal(card.order, 0);
});

test("non-admin group members see the management entry, not unrelated users", () => {
  assert.equal(canManageFeatured({ groups: [{ name: "featured-editors" }] }, "featured-editors"), true);
  assert.equal(canManageFeatured({ admin: true }, "featured-editors"), true);
  assert.equal(canManageFeatured({ groups: [{ name: "trust_level_1" }] }, "featured-editors"), false);
  assert.equal(canManageFeatured(null, "featured-editors"), false);
});

test("feed paginates, deduplicates, skips removed topics and sorts numeric order", async () => {
  const calls = [];
  const fetchImpl = async (path, init) => {
    calls.push(path);
    assert.equal(init.credentials, "omit"); assert.equal(init.cache, "no-store"); assert.equal(init.redirect, "error");
    if (path.includes("page=0")) return response({ topic_list: { topics: [topic(1), topic(2)], more_topics_url: "/untrusted-url-never-followed" } });
    if (path.includes("page=1")) return response({ topic_list: { topics: [topic(2), topic(3), topic(4), { ...topic(5), category_id: 10 }] } });
    if (path === "/forum/t/1/1.json") return response(topic(1, body(20)));
    if (path === "/forum/t/2/1.json") return response(topic(2, body(10)));
    if (path === "/forum/t/3/1.json") return response(topic(3, body(10)));
    if (path === "/forum/t/4/1.json") return { ok: false, status: 404 };
    throw new Error(`Unexpected path ${path}`);
  };
  const cards = await loadFeaturedTopics({ ...options, fetchImpl });
  assert.deepEqual(cards.map(c => c.topicId), [3, 2, 1]);
  assert.equal(calls.filter(p => p === "/forum/t/2/1.json").length, 1);
});

test("empty/unconfigured/hidden feeds do not resurrect old admin cards", async () => {
  assert.deepEqual(await loadFeaturedTopics({ ...options, categoryId: 0, fetchImpl: () => assert.fail("must not request") }), []);
  const fetchImpl = async path => response(path.includes("/c/") ? { topic_list: { topics: [topic()] } } : topic(1, body(10, "下架")));
  assert.deepEqual(await loadFeaturedTopics({ ...options, fetchImpl }), []);
});

test("failed, looping, overflowing and aborted feeds report failure without partial results", async () => {
  await assert.rejects(loadFeaturedTopics({ ...options, fetchImpl: async () => ({ ok: false, status: 403 }) }));
  await assert.rejects(loadFeaturedTopics({ ...options, fetchImpl: async () => response({ topic_list: { topics: [topic()], more_topics_url: "next" } }) }), /did not advance/);
  await assert.rejects(loadFeaturedTopics({ ...options, fetchImpl: async () => response({ topic_list: { topics: Array.from({ length: 101 }, (_, i) => topic(i + 1)) } }) }), /100/);
  await assert.rejects(loadFeaturedTopics({ ...options, fetchImpl: async path => path.includes("/c/") ? response({ topic_list: { topics: [topic()] } }) : ({ ok: false, status: 500 }) }), /500/);
  const controller = new AbortController(); controller.abort();
  await assert.rejects(loadFeaturedTopics({ ...options, signal: controller.signal, fetchImpl: async (path, init) => { init.signal.throwIfAborted(); } }), { name: "AbortError" });
});
