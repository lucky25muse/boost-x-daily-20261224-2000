// Entry validator for boost-x-daily-20261224-2000.
//
// The entry itself is four quote posts on X plus a like on each pool post
// they quote. This program is the paperwork check: it reads POSTS.json from
// the bot directory, makes sure the manifest names between one and four
// well-formed x.com status URLs, all from a single account and with no
// repeated status id, then copies the manifest byte-for-byte into the
// output directory. No network, no clock, no randomness — the same input
// always produces the same output files and the same log lines.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

const raw = readFileSync(join(botDir, "POSTS.json"), "utf-8");
const parsed = JSON.parse(raw) as { posts?: unknown };
const posts = parsed.posts;

if (!Array.isArray(posts)) {
  throw new Error('POSTS.json: "posts" must be an array of status URLs');
}
if (posts.length < 1 || posts.length > 4) {
  throw new Error(
    `POSTS.json: expected 1 to 4 posts (the bounty cap is four), ` +
      `got ${posts.length}`,
  );
}

const statusPattern = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/(\d{15,25})$/;
const seenAt = new Map<string, number>();
const ids: string[] = [];
let account: string | null = null;

posts.forEach((post, index) => {
  const where = `POSTS.json entry ${index + 1} of ${posts.length}`;
  if (typeof post !== "string") {
    throw new Error(`${where}: expected a string, got ${typeof post}`);
  }
  const match = post.match(statusPattern);
  if (!match) {
    throw new Error(`${where}: malformed status URL: ${post}`);
  }
  const [, entryAccount, statusId] = match;
  if (account === null) {
    account = entryAccount;
  } else if (entryAccount !== account) {
    throw new Error(
      `${where}: account @${entryAccount} does not match @${account} ` +
        `from entry 1`,
    );
  }
  const firstSeen = seenAt.get(statusId);
  if (firstSeen !== undefined) {
    throw new Error(
      `${where}: status id ${statusId} already used at entry ${firstSeen}`,
    );
  }
  seenAt.set(statusId, index + 1);
  ids.push(statusId);
});

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), raw);

console.log(
  `ok: ${posts.length} posts from @${account}, ` +
    `manifest of ${raw.length} bytes copied unchanged`,
);
console.log(`account: @${account}`);
console.log(`ids (${ids.length}): ${ids.join(", ")}`);
