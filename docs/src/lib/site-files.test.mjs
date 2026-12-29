import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

import { sinceProblems } from "@phalcon/docs-kit/lib/since.mjs";

import { releases } from "../data/releases.ts";

/** src/ of the site. */
const root = new URL("../", import.meta.url);

/** The sources that only this site has, with no copy of phalcon/assets and no list of pages. */
const sources = [
  ...["components", "data", "scripts"].flatMap((folder) =>
    readdirSync(new URL(`${folder}/`, root), { recursive: true })
      .filter((file) => /\.(?:astro|ts)$/.test(file))
      .map((file) => `${folder}/${file}`),
  ),
  "styles/api.css",
  "styles/mermaid.css",
  "styles/releases.css",
];

test("the diagrams take their colors from the docs variables of the current mode", () => {
  // Mermaid's colors follow the tokens. Its error colors are not set: on an error
  // the script shows a text, not Mermaid's error picture.
  const script = readFileSync(new URL("scripts/mermaid.ts", root), "utf8");

  for (const name of ["--nb-background", "--nb-card", "--nb-foreground", "--nb-muted", "--nb-muted-foreground", "--nb-primary"]) {
    assert.ok(script.includes(`getThemeColor("${name}")`), name);
  }

  assert.doesNotMatch(script, /errorBkgColor|errorTextColor/);
});

test("no source of the site types a color", () => {
  // Colors come from src/styles/tokens.css (phalcon/assets), so a palette change is made once. A color of
  // Tailwind's palette (bg-gray-500) counts too. The kit has the same test for its own sources.
  const color =
    /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(|\bcolor\(|\b(?:bg|border|caret|decoration|divide|fill|from|outline|placeholder|ring|shadow|stroke|text|to|via)-(?:amber|blue|cyan|emerald|fuchsia|gray|green|indigo|lime|neutral|orange|pink|purple|red|rose|sky|slate|stone|teal|violet|yellow|zinc)-\d{2,3}\b/g;
  const typed = sources.flatMap((file) =>
    readFileSync(new URL(file, root), "utf8")
      .split("\n")
      .flatMap((line, index) => [...line.matchAll(color)].map((match) => `${file}:${index + 1} ${match[0]}`)),
  );

  assert.deepEqual(typed, []);
});

test("each <Since> marker names a released minor of the major of its folder", () => {
  const content = new URL("content/", root);
  const problems = readdirSync(content, { recursive: true })
    .filter((file) => /^docs-.*\.mdx$/.test(file))
    .flatMap((file) => {
      const folder = file.slice("docs-".length, file.indexOf("/"));

      return sinceProblems(readFileSync(new URL(file, content), "utf8"), folder, { releases }).map((problem) => `${file}: ${problem}`);
    });

  assert.deepEqual(problems, []);
});
