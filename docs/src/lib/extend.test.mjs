import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";

import { pageRedirects } from "@phalcon/docs-kit/lib/redirects.mjs";

import { redirects as versionRoots } from "../versions.generated.mjs";
import { apiItemMarkdown } from "./api-item-markdown.mjs";
import { components, markdownComponents, redirects, scripts, styles } from "./extend.mjs";

test("each component, style and script of the extension has its file", () => {
  const files = [...Object.values(components), ...styles, ...scripts];

  assert.deepEqual(files.filter((file) => !existsSync(new URL(`../${file}`, import.meta.url))), []);
});

test("the Markdown copies of the API pages have the API rows", () => {
  // nimbus leaves out a component that has no Markdown form.
  assert.equal(markdownComponents.ApiItem.render, apiItemMarkdown);
});

test("the old pages go to the pages of today, and the root of each version has one rule", () => {
  const all = pageRedirects("5", versionRoots, redirects);

  assert.equal(all["/5/http-request/"], "/5/request");
  assert.equal(all["/3.4/api/Phalcon_Acl/"], "/3.4/api/phalcon_acl");
  assert.equal(all["/5"], "/5/introduction");
  assert.deepEqual(["/6/", "/5/", "/4.2/", "/3.4/"].filter((from) => from in all), []);
  assert.deepEqual(Object.values(all).filter((to) => to.endsWith("/")), []);
});
