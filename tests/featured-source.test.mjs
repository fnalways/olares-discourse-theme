import test from 'node:test';
import assert from 'node:assert/strict';
import { feedUrl, githubFeatured, loadGithubFeatured } from '../javascripts/discourse/lib/olares-featured-source.js';

const base = '/forum/';
const origin = 'https://www.olares.com';
const card = (extra = {}) => ({ title: 'Guide', url: 'https://docs.example.com/guide?utm_source=forum', image: 'https://example.com/cover.png', published: true, position: 10, ...extra });
const feed = (...cards) => ({ version: 1, cards });

test('feed URL accepts public HTTPS without credentials, not local/script URLs', () => {
  for (const value of ['', '/feed.json', '//example.com/feed.json', 'http://example.com', 'javascript:alert(1)', 'https://secret@example.com', 'https://example.com/with space']) assert.equal(feedUrl(value), '');
  assert.equal(feedUrl('https://fnalways.github.io/content/preview/featured.json'), 'https://fnalways.github.io/content/preview/featured.json');
});
test('published cards sort by position, preserve UTM and retain optional discussion', () => {
  const rows = githubFeatured(feed(card({ position: 20 }), card({ title: 'Video', url: 'https://youtu.be/oYmYoLPng2o', position: 10, discussion_url: '/t/guide/42' })), base, origin);
  assert.equal(rows[0].title, 'Video');
  assert.equal(rows[0].videoId, 'oYmYoLPng2o');
  assert.equal(rows[0].discussionUrl, '/forum/t/guide/42');
  assert.equal(rows[1].discussionUrl, '');
  assert.equal(rows[1].url, 'https://docs.example.com/guide?utm_source=forum');
});
test('unpublished, malformed and unsafe cards are omitted without legacy fallback', () => {
  assert.deepEqual(githubFeatured(feed(card({ published: false }), card({ published: 'true' }), card({ image: 'javascript:alert(1)' }), card({ url: '/t/1' }), null), base, origin), []);
  assert.deepEqual(githubFeatured(feed(), base, origin), []);
  for (const data of [{}, { version: 2, cards: [] }, feed(...Array(101).fill(card()))]) assert.throws(() => githubFeatured(data, base, origin));
});
test('discussion links must belong to this forum and do not duplicate the mount path', () => {
  const links = ['/forum/t/guide/42', 'https://www.olares.com/forum/t/guide/42', 'https://evil.example/t/42', '/admin', 'javascript:alert(1)'];
  const rows = githubFeatured(feed(...links.map(discussion_url => card({ discussion_url }))), base, origin);
  assert.deepEqual(rows.map(r => r.discussionUrl), ['/forum/t/guide/42', '/forum/t/guide/42', '', '', '']);
});
test('network request sends neither forum credentials nor referrer and revalidates cached data', async () => {
  const controller = new AbortController();
  let options;
  const rows = await loadGithubFeatured('https://example.com/feed.json', { base, origin, signal: controller.signal, fetcher: async (url, opts) => {
    options = opts;
    assert.equal(url, 'https://example.com/feed.json');
    return { ok: true, text: async () => JSON.stringify(feed(card())) };
  }});
  assert.equal(rows.length, 1);
  assert.equal(options.credentials, 'omit');
  assert.equal(options.referrerPolicy, 'no-referrer');
  assert.equal(options.cache, 'no-cache');
  assert.equal(options.signal, controller.signal);
  assert.equal(options.headers, undefined);
});
test('missing URL, failed HTTP, invalid JSON and oversized responses fail explicitly', async () => {
  for (const response of [{ ok: false }, { ok: true, text: async () => '<html>error</html>' }, { ok: true, text: async () => 'x'.repeat(256001) }]) {
    await assert.rejects(loadGithubFeatured('https://example.com/feed.json', { base, origin, fetcher: async () => response }));
  }
  await assert.rejects(loadGithubFeatured('', { base, origin, fetcher: () => assert.fail('must not fetch') }));
});
