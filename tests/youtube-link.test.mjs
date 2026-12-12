// Self-check for the YouTube link parser embedded in Ensuite.html.
// Run: node tests/youtube-link.test.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import assert from 'node:assert/strict';

const html = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'Ensuite.html'), 'utf8');
const start = html.indexOf('function parseYouTubeLink');
const end = html.indexOf('\n  // Save a canonical link', start);
if (start < 0 || end < 0) throw new Error('parseYouTubeLink not found in Ensuite.html');
const parseYouTubeLink = new Function(`${html.slice(start, end)}; return parseYouTubeLink;`)();

const video = { type: 'video', id: 'dQw4w9WgXcQ', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' };
const playlistId = 'PLrAXtmErZgOeiKm4sgNOknGvNjby9efdf';

assert.deepEqual(parseYouTubeLink('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), video);
assert.deepEqual(parseYouTubeLink('https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=' + playlistId), video);
assert.deepEqual(parseYouTubeLink('https://youtu.be/dQw4w9WgXcQ?si=abc123'), video);
assert.deepEqual(parseYouTubeLink('https://music.youtube.com/watch?v=dQw4w9WgXcQ'), video);
assert.deepEqual(parseYouTubeLink('https://www.youtube.com/shorts/dQw4w9WgXcQ'), video);
assert.deepEqual(parseYouTubeLink('https://www.youtube.com/embed/dQw4w9WgXcQ'), video);
assert.deepEqual(parseYouTubeLink('youtube.com/playlist?list=' + playlistId), {
  type: 'playlist',
  id: playlistId,
  url: 'https://www.youtube.com/playlist?list=' + playlistId,
});

for (const bad of [
  'https://example.com/watch?v=dQw4w9WgXcQ',
  'https://www.youtube.com/watch?v=tooshort',
  'https://www.youtube.com/playlist?list=short',
  'https://www.youtube.com/@somechannel',
  'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC',
  'hello',
]) {
  assert.throws(() => parseYouTubeLink(bad), undefined, `should reject: ${bad}`);
}

// Error 153 guards: the page must not hide its Referer from YouTube, and the
// hosted wrapper used from downloaded files must embed with a web origin.
assert.ok(html.includes('<meta name="referrer" content="strict-origin-when-cross-origin">'), 'document referrer policy must let YouTube see the origin');
assert.ok(!html.includes('content="no-referrer"'), 'document must not suppress the Referer YouTube requires');
assert.ok(html.includes('https://aniruddhapisolkar.github.io/Ensuite/youtube-embed.html?type='), 'file pages must route through the hosted wrapper');
assert.ok(html.includes("location.protocol==='http:'"), 'direct embed only from a web origin');

const wrapper = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'youtube-embed.html'), 'utf8');
assert.ok(wrapper.includes('<meta name="referrer" content="strict-origin-when-cross-origin">'), 'wrapper referrer policy');
assert.ok(!wrapper.includes('no-referrer'), 'wrapper must not suppress the Referer');
assert.ok(wrapper.includes('https://www.youtube-nocookie.com/embed/videoseries?list='), 'wrapper playlist embed');
assert.ok(wrapper.includes('https://www.youtube-nocookie.com/embed/'), 'wrapper video embed');
assert.ok(wrapper.includes('/^[A-Za-z0-9_-]{11}$/') && wrapper.includes('/^[A-Za-z0-9_-]{10,64}$/'), 'wrapper validates ids before embedding');
assert.ok(wrapper.includes('ensuiteYoutubeWrapper'), 'wrapper handshake tells the page the player loaded');
assert.ok(html.includes('ensuiteYoutubeWrapper'), 'page waits for the wrapper handshake');
assert.ok(html.includes('aniruddhapisolkar.github.io'), 'page checks the wrapper origin');

console.log('youtube-link: PASS');
