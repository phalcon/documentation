import { test } from "node:test";
import assert from "node:assert/strict";

import { sinceLabel, sinceMarkdown, sinceProblems } from "./since.mjs";

test("sinceLabel gives the text of the marker", () => {
  assert.equal(sinceLabel({ v: "6.1" }), "6.1+");
  assert.equal(sinceLabel({ v: "6.1", type: "changed" }), "Changed in 6.1");
});

test("sinceLabel stops for a wrong version or type", () => {
  assert.throws(() => sinceLabel({ v: "6" }), /version/);
  assert.throws(() => sinceLabel({ v: "6.1.0" }), /version/);
  assert.throws(() => sinceLabel({}), /version/);
  assert.throws(() => sinceLabel({ v: "6.1", type: "fixed" }), /type/);
});

test("sinceMarkdown gives the marker in the Markdown copy", () => {
  assert.equal(sinceMarkdown({ attrs: { v: "6.1" }, children: "" }), "(6.1+)");
  assert.equal(sinceMarkdown({ attrs: { v: "6.1", type: "changed" }, children: "" }), "(Changed in 6.1)");
});

test("sinceProblems finds a marker that the folder cannot have", () => {
  const list = [
    { version: "6.9", date: "2026-01-01", php: "" },
    { version: "6.10", date: "2026-02-01", php: "" },
    { version: "6.11.0RC1", date: "2026-03-01", php: "", status: "preview" },
  ];

  assert.deepEqual(sinceProblems('<Since v="6.10" /> a <Since v="6.9" type="changed" /> b', "6", list), []);
  assert.deepEqual(sinceProblems("no marker", "6", list), []);
  assert.equal(sinceProblems('<Since v="6.11" />', "6", list).length, 1, "not released");
  assert.equal(sinceProblems('<Since v="5.24" />', "6", list).length, 1, "other major");
  assert.equal(sinceProblems('<Since v="six" />', "6", list).length, 1, "no version");
  assert.equal(sinceProblems('<Since v="6.9" type="fixed" />', "6", list).length, 1, "no type");
});
