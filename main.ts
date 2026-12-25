// Manifest checker for the boost-x-daily-20261224-2000 entry.
//
// The actual entry lives on X: four quote posts, each paired with a like
// on the pool post it quotes. What ships in this repo is the record of
// those posts, and this script guards that record before it is handed
// over. It loads POSTS.json from MAKEFUN_BOT_DIR ("." when unset),
// checks the list against the bounty rules, and writes an untouched copy
// into MAKEFUN_OUTPUT_DIR ("out" when unset).
//
// Everything here is deterministic: no network access, no clock reads,
// no random choices. Feed it the same manifest twice and both the copied
// file and the log lines come out identical.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The bounty accepts at most four quote posts per entry, and an entry
// with none at all is not an entry.
const MIN_POSTS = 1;
const MAX_POSTS = 4;

// A canonical status URL: https://x.com/<handle>/status/<snowflake id>.
// Handles are word characters; real snowflake ids run 15-25 digits, so
// anything shorter is treated as a typo rather than a post.
const STATUS_URL = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/(\d{15,25})$/;

interface CheckedManifest {
  account: string;
  ids: string[];
}

/**
 * Validate the parsed manifest value and pull out the posting account
 * plus the ordered list of status ids. Throws with the offending entry
 * number on the first problem found.
 */
function checkManifest(value: unknown): CheckedManifest {
  const posts =
    value !== null && typeof value === "object"
      ? (value as { posts?: unknown }).posts
      : undefined;

  if (!Array.isArray(posts)) {
    throw new Error('POSTS.json must be an object with a "posts" array');
  }
  if (posts.length < MIN_POSTS || posts.length > MAX_POSTS) {
    throw new Error(
      `POSTS.json lists ${posts.length} posts; ` +
        `this bounty takes ${MIN_POSTS}-${MAX_POSTS}`,
    );
  }

  let account: string | undefined;
  const ids: string[] = [];
  const firstSeenAt = new Map<string, number>();

  for (let i = 0; i < posts.length; i++) {
    const entry = posts[i];
    const label = `posts[${i}]`;

    if (typeof entry !== "string") {
      throw new Error(`${label} should be a URL string, found ${typeof entry}`);
    }

    const parts = STATUS_URL.exec(entry);
    if (parts === null) {
      throw new Error(`${label} is not a well-formed x.com status URL: ${entry}`);
    }
    const [, handle, id] = parts;

    if (account === undefined) {
      account = handle;
    } else if (handle !== account) {
      throw new Error(
        `${label} belongs to @${handle}, but the earlier posts are ` +
          `from @${account}; one entry, one account`,
      );
    }

    const earlier = firstSeenAt.get(id);
    if (earlier !== undefined) {
      throw new Error(
        `${label} repeats status id ${id}, already listed at posts[${earlier}]`,
      );
    }
    firstSeenAt.set(id, i);
    ids.push(id);
  }

  // posts.length >= MIN_POSTS guarantees the loop ran, so account is set.
  return { account: account as string, ids };
}

function main(): void {
  const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

  const manifestPath = join(botDir, "POSTS.json");
  const rawText = readFileSync(manifestPath, "utf-8");
  const { account, ids } = checkManifest(JSON.parse(rawText));

  // Copy the manifest exactly as read — no reformatting, so the output
  // file is byte-identical to the input.
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, "POSTS.json"), rawText);

  console.log(`ok: ${ids.length} posts validated, manifest copied unchanged`);
  console.log(`account: @${account}`);
  console.log(`ids (${ids.length}): ${ids.join(", ")}`);
  console.log(`manifest: ${rawText.length} bytes -> ${join(outputDir, "POSTS.json")}`);
}

main();
