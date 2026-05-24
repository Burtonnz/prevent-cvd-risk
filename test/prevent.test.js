"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const {
  calculatePreventRisk,
  cholesterolToMgDl,
  logisticPercent
} = require("../src/prevent");

test("converts cholesterol mmol/L to mg/dL", () => {
  assert.equal(cholesterolToMgDl(200, "mgdl"), 200);
  assert.equal(Number(cholesterolToMgDl(5.2, "mmolL").toFixed(1)), 201.1);
});

test("logistic percent is stable for large logits", () => {
  assert.equal(Number(logisticPercent(-100).toExponential(2)), Number((3.720075976020836e-42).toExponential(2)));
  assert.equal(Number(logisticPercent(100).toFixed(8)), 100);
});

test("calculates base PREVENT risks for a typical profile", () => {
  const result = calculatePreventRisk({
    sex: "male",
    age: 55,
    lipidUnit: "mgdl",
    totalCholesterol: 200,
    hdlCholesterol: 50,
    systolicBp: 130,
    bmi: 27,
    egfr: 90,
    hasDiabetes: false,
    currentSmoker: false,
    onHypertensionMeds: false,
    onStatin: false,
    priorCvd: false
  });

  assert.equal(result.ok, true);
  assert.equal(Number(result.risks["10"].cvd.percent.toFixed(2)), 4.74);
  assert.equal(Number(result.risks["10"].ascvd.percent.toFixed(2)), 3.12);
  assert.equal(Number(result.risks["10"].heartFailure.percent.toFixed(2)), 1.86);
  assert.equal(Number(result.risks["30"].cvd.percent.toFixed(2)), 24.71);
  assert.equal(Number(result.risks["30"].ascvd.percent.toFixed(2)), 15.88);
  assert.equal(Number(result.risks["30"].heartFailure.percent.toFixed(2)), 12.74);
});

test("rejects prior cardiovascular disease", () => {
  const result = calculatePreventRisk({
    sex: "female",
    age: 45,
    lipidUnit: "mmolL",
    totalCholesterol: 4.8,
    hdlCholesterol: 1.4,
    systolicBp: 118,
    bmi: 22,
    egfr: 95,
    priorCvd: true
  });

  assert.equal(result.ok, false);
  assert.match(result.errors.join(" "), /无既往/);
});
