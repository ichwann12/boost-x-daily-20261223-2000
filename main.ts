import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

type PostsFile = {
  posts: string[];
};

const here: string = dirname(fileURLToPath(import.meta.url));
const raw: string = readFileSync(join(here, "POSTS.json"), "utf8");
const data: PostsFile = JSON.parse(raw) as PostsFile;

if (!Array.isArray(data.posts)) {
  throw new Error("POSTS.json: posts must be an array");
}
if (data.posts.length !== 4) {
  throw new Error(`POSTS.json: expected 4 posts, got ${data.posts.length}`);
}

const pattern: RegExp = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/(\d+)$/;
const ids: string[] = [];

for (const url of data.posts) {
  const match: RegExpMatchArray | null = url.match(pattern);
  if (!match) {
    throw new Error(`invalid X status URL: ${url}`);
  }
  ids.push(match[1]);
}

// IDs must be unique and strictly increasing (posted in order).
for (let i: number = 1; i < ids.length; i++) {
  if (BigInt(ids[i]) <= BigInt(ids[i - 1])) {
    throw new Error(`post ids must be unique and increasing: ${ids[i - 1]} then ${ids[i]}`);
  }
}

const summary: string = [
  `posts: ${data.posts.length}`,
  ...data.posts.map((url: string, i: number): string => `${i + 1}. ${url} (id ${ids[i]})`),
].join("\n");

console.log(summary);

const outDir: string | undefined = process.env.MAKEFUN_OUTPUT_DIR;
if (outDir) {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "summary.txt"), summary + "\n", "utf8");
}
