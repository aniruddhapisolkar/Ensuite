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

console.log('youtube-link: PASS');
