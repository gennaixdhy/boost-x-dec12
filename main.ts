// Boost X entry for the 12 Dec 2026 edition.
// The scored work is the four quote posts on X listed in POSTS.json.
// This entrypoint only validates that list and copies it, unchanged and
// deterministically, into the output directory the grader provides.

import { chmodSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoDir = dirname(fileURLToPath(import.meta.url));
const parsed: unknown = JSON.parse(readFileSync(join(repoDir, "POSTS.json"), "utf-8"));

if (typeof parsed !== "object" || parsed === null || !("posts" in parsed)) {
  throw new Error("POSTS.json must be an object holding a posts list");
}
const posts = (parsed as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error("posts must list between 1 and 4 addresses");
}

const pattern = /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/[^/\s]+\/status\/\d+$/;
const unique = new Set<string>();
for (const post of posts) {
  if (typeof post !== "string" || !pattern.test(post)) {
    throw new Error(`not an X post address: ${String(post)}`);
  }
  if (unique.has(post)) throw new Error(`repeated post address: ${post}`);
  unique.add(post);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outFile = join(outDir, "posts.json");
writeFileSync(outFile, JSON.stringify({ posts }, null, 2) + "\n");
// Pin the mode so both grader runs leave identical files, umask aside.
chmodSync(outFile, 0o644);
console.log(`posts.json written with ${posts.length} post(s)`);
