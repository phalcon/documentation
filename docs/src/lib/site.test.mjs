import assert from "node:assert/strict";
import { test } from "node:test";

import { versions } from "../versions.generated.mjs";
import { CONSOLIDATED } from "./redirects.mjs";
import { CHANGELOG, STABLE_VERSIONS } from "./site.mjs";

test("the site has one set for each of v5 and v6, and no folder of their minors", () => {
  assert.deepEqual(STABLE_VERSIONS, ["5", "6"]);
  assert.deepEqual(CONSOLIDATED["6"], ["6.1", "6.0"]);
  assert.ok(versions.includes("6"));
  assert.deepEqual(versions.filter((version) => Object.values(CONSOLIDATED).flat().includes(version)), []);
});

test("CHANGELOG has the source of 5.x and of 6.x", () => {
  assert.deepEqual(CHANGELOG.map((source) => [source.major, source.repository, source.branch, source.file]), [
    ["5", "https://github.com/phalcon/cphalcon", "master", "CHANGELOG-5.0.md"],
    ["6", "https://github.com/phalcon/phalcon", "v6.0.x", "CHANGELOG-6.0.md"],
  ]);
});
