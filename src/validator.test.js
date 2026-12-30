import test from "node:test";
import assert from "node:assert/strict";

import {
  validateIdentifier,
  validateBatch
} from "./validator.js";
test("Valid CIN", () => {
  assert.equal(
    validateIdentifier("L17110MH1973PLC019786").valid,
    true
  );
});

test("Valid LLPIN", () => {
  assert.equal(validateIdentifier("AAA-1234").valid, true);
});

test("Lowercase input is normalized", () => {
  assert.equal(validateIdentifier("aaa-1234").valid, true);
});

test("Unknown state is rejected", () => {
  assert.equal(
    validateIdentifier("L17110ZZ1973PLC019786").valid,
    false
  );
});

test("Future year is rejected", () => {
  assert.equal(
    validateIdentifier("L17110MH2099PLC019786").valid,
    false
  );
});

test("Unknown company type is rejected", () => {
  assert.equal(
    validateIdentifier("L17110MH1973XYZ019786").valid,
    false
  );
});

test("Short CIN is rejected", () => {
  assert.equal(validateIdentifier("ABC").valid, false);
});

test("Malformed LLPIN is rejected", () => {
  assert.equal(validateIdentifier("AAA-12").valid, false);
});

test("Batch validation returns multiple results", () => {
  const results = validateBatch(
    "AAA-1234\nABC\nL17110MH1973PLC019786"
  );

  assert.equal(results.length, 3);
  assert.equal(results[0].valid, true);
  assert.equal(results[1].valid, false);
  assert.equal(results[2].valid, true);
});