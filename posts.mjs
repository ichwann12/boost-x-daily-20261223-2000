// Sanity-check POSTS.json for the Boost-X entry: exactly four distinct
// X status URLs, all from the entrant's own account.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(readFileSync(join(here, "POSTS.json"), "utf8"));
const posts = data.posts;

if (!Array.isArray(posts) || posts.length !== 4) {
  throw new Error(`expected 4 posts, got ${posts?.length}`);
}
if (new Set(posts).size !== posts.length) {
  throw new Error("duplicate post URLs");
}
for (const url of posts) {
  if (!/^https:\/\/x\.com\/NurRintik123\/status\/\d+$/.test(url)) {
    throw new Error(`unexpected post URL: ${url}`);
  }
}
console.log(`ok: ${posts.length} distinct quote posts`);
for (const url of posts) console.log(" -", url);
