import assert from "node:assert/strict";
import { test } from "node:test";
import { safeNext } from "../lib/auth/redirect.ts";

test("preserves a local destination including its query and fragment", () => {
  assert.equal(safeNext("/check-in/example?week=2#result"), "/check-in/example?week=2#result");
  assert.equal(safeNext("/account"), "/account");
});

test("rejects external destinations and URL parser bypasses", () => {
  for (const value of ["https://example.com", "//example.com", "/\\example.com", "javascript:alert(1)", "/%2fexample.com", "/%5cexample.com", "/%252fexample.com", "/%255cexample.com", "/%09/example.com", "/\n/example.com", "/%0d%0aLocation:https://example.com"]) {
    assert.equal(safeNext(value), "/account", value);
  }
});

test("rejects malformed and repeated parameters", () => {
  for (const value of [null, undefined, ["/account", "//example.com"], "", "/%", "/" + "a".repeat(2048)]) {
    assert.equal(safeNext(value), "/account");
  }
});

test("avoids authentication redirect loops after normalization", () => {
  for (const value of ["/login", "/auth/callback?next=//example.com", "/a/../login", "/%6cogin", "/%61uth/callback"]) {
    assert.equal(safeNext(value), "/account", value);
  }
});


test("rejects a double slash produced by dot-segment normalization", () => {
  for (const value of ["/a/..//example.com", "/%2e%2e//example.com", "/a/../%2fexample.com"]) {
    assert.equal(safeNext(value), "/account", value);
  }
});

test("rejects canonicalized login routes to avoid redirect loops", () => {
  assert.equal(safeNext("/login/"), "/account");
  assert.equal(safeNext("/login/?next=/account"), "/account");
});
