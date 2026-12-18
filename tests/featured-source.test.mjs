import test from "node:test";
import assert from "node:assert/strict";
import { featuredEndpoint, pluginFeatured } from "../javascripts/discourse/lib/olares-featured-source.js";

test("legacy mode never requests a plugin endpoint", () => {
  assert.equal(featuredEndpoint("settings", true), null);
});
test("preview feed is requested only by authorized operators", () => {
  assert.equal(featuredEndpoint("plugin_preview", false), null);
  assert.equal(featuredEndpoint("plugin_preview", true), "/olares-featured/preview.json");
  assert.equal(featuredEndpoint("plugin", false), "/olares-featured/feed.json");
});
test("plugin cards retain order, external destinations and optional discussion", () => {
  const rows = pluginFeatured({ cards: [
    { title: "Video", url: "https://youtu.be/oYmYoLPng2o", image: "//cdn.example.com/cover.jpg", discussion_url: null },
    { title: "Release", url: "https://example.com/release?utm_source=forum", image: "/forum/uploads/cover.png", discussion_url: "/forum/t/release/42" },
  ] }, "/forum/");
  assert.equal(rows[0].image, "https://cdn.example.com/cover.jpg");
  assert.equal(rows[0].discussionUrl, "");
  assert.equal(rows[0].videoId, "oYmYoLPng2o");
  assert.equal(rows[1].image, "/forum/uploads/cover.png");
  assert.equal(rows[1].discussionUrl, "/forum/t/release/42");
  assert.equal(rows[1].url, "https://example.com/release?utm_source=forum");
});
test("empty or invalid plugin data does not revive legacy or unpublished cards", () => {
  assert.deepEqual(pluginFeatured({}, "/forum/"), []);
  assert.deepEqual(pluginFeatured({ cards: [{ title: "Bad", url: "javascript:alert(1)" }] }), []);
});
