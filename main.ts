// Boost make.fun's newest posts on X — entry program (Node 22, standard library only).
//
// The entry is the posts themselves: up to 4 posts of your own on X, all from one
// public account, each quoting or replying directly to a different one of make.fun's
// newest posts on x.com/makefunai, with make.fun or @makefunai and your play code in
// each one's own words. The house reads POSTS.json from this repository and the
// posts' reposts, quotes and likes from X; nothing this program writes is scored.
//
// All this program does is copy POSTS.json from the repository root to the output
// directory and exit 0. It uses no network, no wall clock and no files outside the
// repository, so two runs write the same bytes.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in
// for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function main(): void {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  const source = join(BOT_DIR, "POSTS.json");
  const target = join(OUTPUT_DIR, "POSTS.json");
  let text: string;
  try {
    text = readFileSync(source, "utf8");
  } catch (err) {
    console.error(`POSTS.json could not be read from ${source}: ${(err as Error).message}`);
    process.exit(1);
  }
  // Validate the entry's shape before copying it on: a posts array of 1 to 4
  // x.com status addresses, one per pool post, as the bounty allows.
  const parsed: unknown = JSON.parse(text);
  if (
    typeof parsed !== "object" ||
    parsed === null ||
    !Array.isArray((parsed as { posts?: unknown }).posts)
  ) {
    console.error(`POSTS.json in ${source} is not an object with a posts array`);
    process.exit(1);
  }
  const posts = (parsed as { posts: unknown[] }).posts;
  const postUrl = /^https:\/\/x\.com\/[^/]+\/status\/\d+$/;
  if (posts.length < 1 || posts.length > 4) {
    console.error(`POSTS.json in ${source} must name 1 to 4 posts, found ${posts.length}`);
    process.exit(1);
  }
  for (const post of posts) {
    if (typeof post !== "string" || !postUrl.test(post)) {
      console.error(
        `POSTS.json in ${source} has a post that is not an x.com status address: ${String(post)}`,
      );
      process.exit(1);
    }
  }
  writeFileSync(target, text, "utf8");
}

main();
