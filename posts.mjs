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
const ids = posts.map((url) => {
  const match = url.match(/^https:\/\/x\.com\/NurRintik123\/status\/(\d{19})$/);
  if (!match) throw new Error(`unexpected post URL: ${url}`);
  return BigInt(match[1]);
});
// Posts were published in order; a shuffled or mistyped id would break
// the strictly increasing sequence and is worth catching before submit.
for (let i = 1; i < ids.length; i++) {
  if (ids[i] <= ids[i - 1]) throw new Error("post ids are not increasing");
}
console.log(`ok: ${posts.length} distinct quote posts, ids increasing`);
posts.forEach((url, i) => console.log(` ${i + 1}. ${ids[i]}  ${url}`));
