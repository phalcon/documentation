import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";

import { redirectLines } from "@phalcon/docs-kit/lib/redirects.mjs";

import { versions } from "../versions.generated.mjs";
import { CONSOLIDATED, consolidatedRedirects, crestRedirects, migrationsRedirects, redirectRules, talonRedirects, V5_REDIRECTS } from "./redirects.mjs";

test("the migrations page of each version goes to the site of the package, except 3.4 (the migrations of DevTools)", () => {
  assert.deepEqual(migrationsRedirects(["6", "5.4", "4.2", "3.4"]), [
    "/6/db-migrations   https://migrations.phalcon.io  301",
    "/6/db-migrations/  https://migrations.phalcon.io  301",
    "/5.4/db-migrations   https://migrations.phalcon.io  301",
    "/5.4/db-migrations/  https://migrations.phalcon.io  301",
    "/4.2/db-migrations   https://migrations.phalcon.io  301",
    "/4.2/db-migrations/  https://migrations.phalcon.io  301",
  ]);
});

test("a version whose migrations page redirects has no db-migrations page, and 3.4 keeps its page", () => {
  const page = (version) => existsSync(new URL(`../content/docs-${version}/db-migrations.mdx`, import.meta.url));

  assert.deepEqual(versions.filter((version) => version !== "3.4" && page(version)), []);
  assert.ok(page("3.4"), "3.4");
});

test("the crest page of 5 and 6 goes to the site of crest; the other versions have no redirect", () => {
  assert.deepEqual(crestRedirects(["6", "5", "4.2"]), [
    "/6/crest   https://crest.phalcon.io  301",
    "/6/crest/  https://crest.phalcon.io  301",
    "/5/crest   https://crest.phalcon.io  301",
    "/5/crest/  https://crest.phalcon.io  301",
  ]);
});

test("no version has a crest page", () => {
  const page = (version) => existsSync(new URL(`../content/docs-${version}/crest.mdx`, import.meta.url));

  assert.deepEqual(versions.filter(page), []);
});

test("the talon page of 5 and 6 goes to the site of talon; the other versions have no redirect", () => {
  assert.deepEqual(talonRedirects(["6", "5", "4.2"]), [
    "/6/talon   https://talon.phalcon.io  301",
    "/6/talon/  https://talon.phalcon.io  301",
    "/5/talon   https://talon.phalcon.io  301",
    "/5/talon/  https://talon.phalcon.io  301",
  ]);
});

test("no version has a talon page", () => {
  const page = (version) => existsSync(new URL(`../content/docs-${version}/talon.mdx`, import.meta.url));

  assert.deepEqual(versions.filter(page), []);
});

test("consolidatedRedirects sends the minors of a major to its one set", () => {
  assert.deepEqual(consolidatedRedirects({ "6": ["6.1", "6.0"] }, 302), [
    "/6.1    /6/introduction  302",
    "/6.1/   /6/introduction  302",
    "/6.1/*  /6/:splat        302",
    "/6.0    /6/introduction  302",
    "/6.0/   /6/introduction  302",
    "/6.0/*  /6/:splat        302",
  ]);
});

test("each minor of 5 goes to the one set, also a minor that never had a folder", () => {
  assert.equal(CONSOLIDATED["5"].length, 26);
  assert.deepEqual([CONSOLIDATED["5"][0], CONSOLIDATED["5"].at(-1)], ["5.25", "5.0"]);
  assert.ok(consolidatedRedirects().includes("/5.10/*  /5/:splat        302"));
});

test("the old pages of 5 with no page of the same name have a redirect", () => {
  assert.deepEqual(V5_REDIRECTS, [
    "/5/environments-nanobox   /5/environments-docker   302",
    "/5/environments-nanobox/  /5/environments-docker/  302",
    "/5/en                     /5/introduction          302",
    "/5/en/                    /5/introduction          302",
    "/5/en/*                   /5/:splat                302",
  ]);
});

test("the redirects of the site are in the limits of Cloudflare Pages", () => {
  const from = redirectLines("5", versions, redirectRules).map((rule) => rule.split(/\s+/)[0]);
  const dynamic = from.map((path) => path.includes("*"));

  assert.ok(dynamic.slice(dynamic.indexOf(true)).every(Boolean), "a rule without a * is after a rule with a *");
  assert.ok(dynamic.filter(Boolean).length < 100);
  // The parser ignores a second rule with the same "from" part.
  assert.deepEqual(from.filter((path, index) => from.indexOf(path) !== index), []);
});

/** The address where the rules of `_redirects` send `path`. The first rule that matches wins. */
const lastAddress = (path, rules) => {
  let address = path;

  for (let count = 0; count < 5; count++) {
    const next = rules
      .map((rule) => rule.split(/\s+/))
      .find(([from]) => (from.endsWith("*") ? address.startsWith(from.slice(0, -1)) : address === from));

    if (!next) return address;

    const [from, to] = next;
    address = to.replace(":splat", address.slice(from.length - 1));
  }

  throw new Error(`more than 5 redirects from ${path}`);
};

test("an old address arrives at its page through the redirects, also through more than one", () => {
  const rules = redirectLines("5", versions, redirectRules);

  for (const [from, to] of [
    ["/5.9/en/acl/", "/5/acl/"],
    ["/5.9/en", "/5/introduction"],
    ["/5.9/en/", "/5/introduction"],
    ["/5.10/storage/", "/5/storage/"],
    ["/5.4/environments-nanobox/", "/5/environments-docker/"],
    ["/5.20/talon", "https://talon.phalcon.io"],
    ["/latest/storage/", "/5/storage/"],
  ]) {
    assert.equal(lastAddress(from, rules), to, from);
  }
});
