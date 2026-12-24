// Ninth daily Boost X entry on make.fun (opening 24 Dec 2026).
// Validates the quote list and writes a compact summary.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const rootDir = process.env.MAKEFUN_BOT_DIR ?? '.';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const die = (reason: string): never => {
  console.error(`round9: ${reason}`);
  process.exit(1);
};

let parsed: { posts?: unknown };
try {
  parsed = JSON.parse(readFileSync(join(rootDir, 'POSTS.json'), 'utf8'));
} catch {
  die('POSTS.json cannot be read');
}

if (!Array.isArray(parsed.posts) || parsed.posts.length === 0 || parsed.posts.length > 4) {
  die('need between one and four posts');
}

const urlRe = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/([0-9]{10,})$/;
const seenIds = new Set<string>(); // ids already accepted
const accepted: string[] = [];
let handle = '';

for (const entry of parsed.posts) {
  if (typeof entry !== 'string') die('post entry is not text');
  const url = entry.trim();
  const hit = urlRe.exec(url);
  if (!hit) die(`not a status link: ${url}`);
  const owner = hit[1].toLowerCase();
  if (!handle) handle = owner;
  if (owner !== handle) die('posts come from several accounts');
  if (seenIds.has(hit[2])) die('same post listed twice');
  seenIds.add(hit[2]);
  accepted.push(url);
}

if (handle === 'makefunai') die('pool account is not an entrant');

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'POSTS.json'), JSON.stringify({ posts: accepted }, null, 2) + '\n');
writeFileSync(
  join(outDir, 'summary.json'),
  JSON.stringify({ round: 'boost-x-daily-20261224-2000', handle, posts: accepted }, null, 2) + '\n',
);
console.log(`round9: ${accepted.length} post(s), @${handle}`);
