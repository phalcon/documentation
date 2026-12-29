/**
 * Refresh the "New Feature Request List" page of every version from the
 * reactions on the comments of cphalcon issue #14608.
 *
 *   pnpm run update-nfr                  by hand: a failure of GitHub stops it
 *   node src/lib/update-nfr.mjs --ci     in `pnpm build`: only in GitHub Actions
 *
 * The build of a deploy gets the current list, and a build on a computer
 * changes no page. When GitHub does not answer a deploy, the page of the
 * commit stays: the list is not worth a stopped deploy.
 *
 * Each comment becomes one table row: its 👍 count and its first line,
 * linked to the comment. Rows are sorted by votes, then by comment id.
 * GITHUB_TOKEN, if it is set, raises the API rate limit.
 */
import { existsSync, writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

import { versions } from "../versions.generated.mjs";

const COMMENTS_URL = "https://api.github.com/repos/phalcon/cphalcon/issues/14608/comments";

/** Escape a comment line for a Markdown table cell inside MDX. */
export function escapeCell(text) {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/\|/g, "\\|")
    .replace(/\[/g, "\\[")
    .replace(/\]/g, "\\]")
    .replace(/[{}]/g, (brace) => "\\" + brace)
    .replace(/</g, "&lt;");
}

/**
 * @param {Array<{ id: number, html_url: string, body: string, reactions?: { "+1"?: number } }>} comments
 * @returns {string} The MDX page.
 */
export function formatList(comments) {
  const rows = comments
    .map((comment) => {
      const votes = Number(comment.reactions?.["+1"] ?? 0);
      const line = (comment.body ?? "").split("\n")[0].replace(/\r/g, "");
      return { votes, id: comment.id, cell: `[${escapeCell(line)}](${comment.html_url})` };
    })
    .sort((a, b) => b.votes - a.votes || b.id - a.id);
  return [
    "---",
    'title: "New Feature Request List"',
    "---",
    "",
    "| Votes  | Description             |",
    "|--------|-------------------------|",
    ...rows.map((row) => `| ${String(row.votes).padStart(3, "0")} | ${row.cell} |`),
    "",
  ].join("\n");
}

export async function fetchComments(fetchImpl = fetch) {
  const headers = {
    Accept: "application/vnd.github.squirrel-girl-preview+json",
    "User-Agent": "Phalcon Agent",
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const comments = [];
  for (let page = 1; ; page++) {
    const response = await fetchImpl(`${COMMENTS_URL}?per_page=100&page=${page}`, { headers, signal: AbortSignal.timeout(30_000) });
    if (!response.ok) throw new Error(`GitHub API: ${response.status} ${response.statusText}`);
    const data = await response.json();
    if (!Array.isArray(data)) break;
    comments.push(...data);
    console.log(`Got page ${page}`);
    if (data.length < 100) break;
  }
  return comments;
}

/**
 * @param {object} [options]
 * @param {boolean} [options.ci] - True for the build: no request on a computer, and a warning when GitHub does not answer.
 * @param {URL} [options.contentDir] - The folder of the docs-<version> folders.
 * @param {typeof fetch} [options.fetchImpl]
 * @param {(message: string) => void} [options.warn]
 */
export async function main({
  ci = false,
  contentDir = new URL("../content/", import.meta.url),
  fetchImpl = fetch,
  warn = (message) => console.log(`::warning title=New feature request list::${message}`),
} = {}) {
  if (ci && process.env.GITHUB_ACTIONS !== "true") {
    return;
  }

  let comments;
  try {
    comments = await fetchComments(fetchImpl);
  } catch (error) {
    if (!ci) {
      throw error;
    }
    warn(`${error.message}. The page of the commit stays.`);

    return;
  }

  const page = formatList(comments);
  // Every version that has the page gets the same, current list.
  for (const version of versions) {
    const target = new URL(`docs-${version}/new-feature-request-list.mdx`, contentDir);
    if (!existsSync(target)) continue;
    writeFileSync(target, page, "utf8");
    console.log(`Wrote ${comments.length} requests to ${fileURLToPath(target)}`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main({ ci: process.argv.includes("--ci") });
}
