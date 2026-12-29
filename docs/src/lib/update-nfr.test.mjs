import assert from "node:assert/strict";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { test } from "node:test";

import { escapeCell, fetchComments, formatList, main } from "./update-nfr.mjs";

test("cells are safe for a Markdown table inside MDX", () => {
  assert.equal(escapeCell("a | b [c] {d} <e> \\f"), "a \\| b \\[c\\] \\{d\\} &lt;e> \\\\f");
});

test("rows are sorted by votes then id, with the first line linked", () => {
  const page = formatList([
    { id: 1, html_url: "https://x/1", body: "Low\r\nmore", reactions: { "+1": 2 } },
    { id: 3, html_url: "https://x/3", body: "High", reactions: { "+1": 10 } },
    { id: 2, html_url: "https://x/2", body: "Also low", reactions: { "+1": 2 } },
    { id: 4, html_url: "https://x/4", body: "None" },
  ]);
  assert.match(page, /^---\ntitle: "New Feature Request List"\n---\n/);
  assert.deepEqual(
    page.split("\n").filter((line) => /^\| \d/.test(line)),
    [
      "| 010 | [High](https://x/3) |",
      "| 002 | [Also low](https://x/2) |",
      "| 002 | [Low](https://x/1) |",
      "| 000 | [None](https://x/4) |",
    ],
  );
});

test("comments are fetched page by page until a short page", async () => {
  const calls = [];
  const signals = [];
  const fake = async (url, { signal }) => {
    calls.push(url);
    signals.push(signal);
    const page = Number(new URL(url).searchParams.get("page"));
    const size = page === 1 ? 100 : 3;
    return { ok: true, json: async () => Array.from({ length: size }, (_, i) => ({ id: page * 1000 + i })) };
  };
  const comments = await fetchComments(fake);
  assert.equal(comments.length, 103);
  assert.equal(calls.length, 2);
  // Each request has a time limit of its own: a deploy does not wait for a GitHub that does not answer.
  assert.ok(signals.every((signal) => signal instanceof AbortSignal));
  assert.notEqual(signals[0], signals[1]);
});

/** A content folder with a request list page, in docs/.tmp/ (git ignores it). Returns the address of the folder and the page. */
function contentWith(text) {
  const contentDir = new URL("../../.tmp/tests/update-nfr/", import.meta.url);
  const page = new URL("docs-5/new-feature-request-list.mdx", contentDir);
  rmSync(contentDir, { force: true, recursive: true });
  mkdirSync(new URL("docs-5/", contentDir), { recursive: true });
  writeFileSync(page, text);

  return { contentDir, page };
}

/** Runs the function as a step of GitHub Actions ("true") or as a command on a computer (undefined). */
async function withActions(value, run) {
  const earlier = process.env.GITHUB_ACTIONS;
  const set = (next) => (next === undefined ? delete process.env.GITHUB_ACTIONS : (process.env.GITHUB_ACTIONS = next));
  set(value);

  try {
    await run();
  } finally {
    set(earlier);
  }
}

const refused = async () => ({ ok: false, status: 403, statusText: "rate limit exceeded" });
const answered = async () => ({ ok: true, json: async () => [{ id: 1, html_url: "https://x/1", body: "New", reactions: { "+1": 1 } }] });

test("main writes the list in each version that has the page", async () => {
  const { contentDir, page } = contentWith("earlier");

  await main({ contentDir, fetchImpl: answered });

  assert.match(readFileSync(page, "utf8"), /\| 001 \| \[New\]/);
});

test("in the build on a computer, main makes no request and keeps the page", async () => {
  const { contentDir, page } = contentWith("earlier");
  let requests = 0;

  await withActions(undefined, () => main({ ci: true, contentDir, fetchImpl: () => { requests += 1; return answered(); } }));

  assert.equal(requests, 0);
  assert.equal(readFileSync(page, "utf8"), "earlier");
});

test("in the build of a deploy, main writes the list, and keeps the page with a warning when GitHub refuses", async () => {
  const { contentDir, page } = contentWith("earlier");
  const warnings = [];

  await withActions("true", async () => {
    await main({ ci: true, contentDir, fetchImpl: refused, warn: (message) => warnings.push(message) });
    assert.equal(readFileSync(page, "utf8"), "earlier");
    assert.equal(warnings.length, 1);
    assert.match(warnings[0], /403/);

    await main({ ci: true, contentDir, fetchImpl: answered });
    assert.match(readFileSync(page, "utf8"), /\[New\]/);
  });
});

test("by hand, main stops when GitHub refuses", async () => {
  const { contentDir } = contentWith("earlier");

  await assert.rejects(main({ contentDir, fetchImpl: refused }), /403/);
});
