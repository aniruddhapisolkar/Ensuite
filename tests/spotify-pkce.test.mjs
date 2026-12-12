// Self-check for the PKCE helpers embedded in Ensuite.html.
// Run: node tests/spotify-pkce.test.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const html = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'Ensuite.html'), 'utf8');
const match = html.match(/function spotifyBase64Url\(bytes\)\{[^}]+\}/);
if (!match) throw new Error('spotifyBase64Url not found in Ensuite.html');
const spotifyBase64Url = new Function(`${match[0]}; return spotifyBase64Url;`)();

// RFC 7636 Appendix B test vector.
const verifier = 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk';
const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
const challenge = spotifyBase64Url(new Uint8Array(digest));
const expected = 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM';
if (challenge !== expected) throw new Error(`PKCE challenge mismatch: ${challenge} !== ${expected}`);

// Generated verifiers must stay in the RFC 7636 length/charset range.
const generated = spotifyBase64Url(crypto.getRandomValues(new Uint8Array(64)));
if (!/^[A-Za-z0-9_-]{43,128}$/.test(generated)) throw new Error(`Generated verifier out of range: ${generated}`);

console.log('spotify-pkce: PASS');
