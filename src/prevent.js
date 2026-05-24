"use strict";

const CHOLESTEROL_MMOL_TO_MGDL = 1 / 0.02586;

const OUTCOME_LABELS = {
  cvd: "Total CVD",
  ascvd: "ASCVD",
  heartFailure: "Heart failure"
};

const COEFFICIENTS = {
  "10": {
    cvd: {
      female: [
        0.7939329, 0, 0.0305239, -0.1606857, -0.2394003, 0.3600781,
        0.8667604, 0.5360739, 0, 0, 0.6045917, 0.0433769, 0.3151672,
        -0.1477655, -0.0663612, 0.1197879, -0.0819715, 0.0306769,
        -0.0946348, -0.27057, -0.078715, 0, -0.1637806, 0, 0, 0, 0,
        0, 0, 0, 0, -3.307728
      ],
      male: [
        0.7688528, 0, 0.0736174, -0.0954431, -0.4347345, 0.3362658,
        0.7692857, 0.4386871, 0, 0, 0.5378979, 0.0164827, 0.288879,
        -0.1337349, -0.0475924, 0.150273, -0.0517874, 0.0191169,
        -0.1049477, -0.2251948, -0.0895067, 0, -0.1543702, 0, 0, 0, 0,
        0, 0, 0, 0, -3.031168
      ]
    },
    ascvd: {
      female: [
        0.719883, 0, 0.1176967, -0.151185, -0.0835358, 0.3592852,
        0.8348585, 0.4831078, 0, 0, 0.4864619, 0.0397779, 0.2265309,
        -0.0592374, -0.0395762, 0.0844423, -0.0567839, 0.0325692,
        -0.1035985, -0.2417542, -0.0791142, 0, -0.1671492, 0, 0, 0, 0,
        0, 0, 0, 0, -3.819975
      ],
      male: [
        0.7099847, 0, 0.1658663, -0.1144285, -0.2837212, 0.3239977,
        0.7189597, 0.3956973, 0, 0, 0.3690075, 0.0203619, 0.2036522,
        -0.0865581, -0.0322916, 0.114563, -0.0300005, 0.0232747,
        -0.0927024, -0.2018525, -0.0970527, 0, -0.1217081, 0, 0, 0, 0,
        0, 0, 0, 0, -3.500655
      ]
    },
    heartFailure: {
      female: [
        0.8998235, 0, 0, 0, -0.4559771, 0.3576505, 1.038346, 0.583916,
        -0.0072294, 0.2997706, 0.7451638, 0.0557087, 0.3534442, 0,
        -0.0981511, 0, 0, 0, -0.0946663, -0.3581041, -0.1159453,
        -0.003878, -0.1884289, 0, 0, 0, 0, 0, 0, 0, 0, -4.310409
      ],
      male: [
        0.8972642, 0, 0, 0, -0.6811466, 0.3634461, 0.923776, 0.5023736,
        -0.0485841, 0.3726929, 0.6926917, 0.0251827, 0.2980922, 0,
        -0.0497731, 0, 0, 0, -0.1289201, -0.3040924, -0.1401688,
        0.0068126, -0.1797778, 0, 0, 0, 0, 0, 0, 0, 0, -3.946391
      ]
    }
  },
  "30": {
    cvd: {
      female: [
        0.5503079, -0.0928369, 0.0409794, -0.1663306, -0.1628654,
        0.3299505, 0.6793894, 0.3196112, 0, 0, 0.1857101, 0.0553528,
        0.2894, -0.075688, -0.056367, 0.1071019, -0.0751438, 0.0301786,
        -0.0998776, -0.3206166, -0.1607862, 0, -0.1450788, 0, 0, 0, 0,
        0, 0, 0, 0, -1.318827
      ],
      male: [
        0.4627309, -0.0984281, 0.0836088, -0.1029824, -0.2140352,
        0.2904325, 0.5331276, 0.2141914, 0, 0, 0.1155556, 0.0603775,
        0.232714, -0.0272112, -0.0384488, 0.134192, -0.0511759,
        0.0165865, -0.1101437, -0.2585943, -0.1566406, 0, -0.1166776,
        0, 0, 0, 0, 0, 0, 0, 0, -1.148204
      ]
    },
    ascvd: {
      female: [
        0.4669202, -0.0893118, 0.1256901, -0.1542255, -0.0018093,
        0.322949, 0.6296707, 0.268292, 0, 0, 0.100106, 0.0499663,
        0.1875292, 0.0152476, -0.0276123, 0.0736147, -0.0521962,
        0.0316918, -0.1046101, -0.2727793, -0.1530907, 0, -0.1299149,
        0, 0, 0, 0, 0, 0, 0, 0, -1.974074
      ],
      male: [
        0.3994099, -0.0937484, 0.1744643, -0.120203, -0.0665117,
        0.2753037, 0.4790257, 0.1782635, 0, 0, -0.0218789, 0.0602553,
        0.1421182, 0.0135996, -0.0218265, 0.1013148, -0.0312619,
        0.020673, -0.0920935, -0.2159947, -0.1548811, 0, -0.0712547,
        0, 0, 0, 0, 0, 0, 0, 0, -1.736444
      ]
    },
    heartFailure: {
      female: [
        0.6254374, -0.0983038, 0, 0, -0.3919241, 0.3142295, 0.8330787,
        0.3438651, 0.0594874, 0.2525536, 0.2981642, 0.0667159,
        0.333921, 0, -0.0893177, 0, 0, 0, -0.0974299, -0.404855,
        -0.1982991, -0.0035619, -0.1564215, 0, 0, 0, 0, 0, 0, 0, 0,
        -2.205379
      ],
      male: [
        0.5681541, -0.1048388, 0, 0, -0.4761564, 0.30324, 0.6840338,
        0.2656273, 0.0833107, 0.26999, 0.2541805, 0.0638923,
        0.2583631, 0, -0.0391938, 0, 0, 0, -0.1269124, -0.3273572,
        -0.2043019, -0.0182831, -0.1342618, 0, 0, 0, 0, 0, 0, 0, 0,
        -1.95751
      ]
    }
  }
};

function toBoolean(value) {
  return value === true || value === "true" || value === 1 || value === "1";
}

function toFiniteNumber(value) {
  if (value === null || value === undefined || value === "") {
    return NaN;
  }

  const number = Number(value);
  return Number.isFinite(number) ? number : NaN;
}

function cholesterolToMgDl(value, unit = "mgdl") {
  const number = toFiniteNumber(value);
  if (!Number.isFinite(number)) {
    return NaN;
  }

  return unit === "mmolL" ? number * CHOLESTEROL_MMOL_TO_MGDL : number;
}

function normalizeInputs(input) {
  const lipidUnit = input.lipidUnit === "mmolL" ? "mmolL" : "mgdl";

  return {
    sex: input.sex,
    age: toFiniteNumber(input.age),
    totalCholesterol: cholesterolToMgDl(input.totalCholesterol, lipidUnit),
    hdlCholesterol: cholesterolToMgDl(input.hdlCholesterol, lipidUnit),
    systolicBp: toFiniteNumber(input.systolicBp),
    bmi: toFiniteNumber(input.bmi),
    egfr: toFiniteNumber(input.egfr),
    hasDiabetes: toBoolean(input.hasDiabetes),
    currentSmoker: toBoolean(input.currentSmoker),
    onHypertensionMeds: toBoolean(input.onHypertensionMeds),
    onStatin: toBoolean(input.onStatin),
    priorCvd: toBoolean(input.priorCvd),
    lipidUnit
  };
}

function validateInputs(values) {
  const errors = [];
  const warnings = [];

  if (!["female", "male"].includes(values.sex)) {
    errors.push("请选择出生登记性别。");
  }

  if (values.priorCvd) {
    errors.push("PREVENT 适用于无既往冠心病、卒中或心力衰竭的人群。");
  }

  assertRange(errors, values.age, 30, 79, "年龄");
  assertRange(errors, values.systolicBp, 90, 200, "收缩压");
  assertRange(errors, values.totalCholesterol, 130, 320, "总胆固醇");
  assertRange(errors, values.hdlCholesterol, 20, 100, "HDL-C");
  assertRange(errors, values.egfr, 15, 140, "eGFR");
  assertRange(errors, values.bmi, 12, 39.9, "BMI");

  if (
    Number.isFinite(values.totalCholesterol) &&
    Number.isFinite(values.hdlCholesterol) &&
    values.totalCholesterol <= values.hdlCholesterol
  ) {
    errors.push("总胆固醇需要高于 HDL-C。");
  }

  if (Number.isFinite(values.bmi) && values.bmi < 18.5) {
    warnings.push("BMI 低于 18.5 时，风险解释更需要结合营养状态和临床背景。");
  }

  if (Number.isFinite(values.age) && values.age >= 60) {
    warnings.push("30 年风险更适合长期沟通；60 岁及以上临床决策通常更重视 10 年风险。");
  }

  return { errors, warnings };
}

function assertRange(errors, value, min, max, label) {
  if (!Number.isFinite(value)) {
    errors.push(`${label} 为必填数字。`);
    return;
  }

  if (value < min || value > max) {
    errors.push(`${label} 需在 ${min}-${max} 范围内。`);
  }
}

function logisticPercent(logit) {
  const probability =
    logit >= 0
      ? 1 / (1 + Math.exp(-logit))
      : Math.exp(logit) / (1 + Math.exp(logit));

  return probability * 100;
}

function endpointLogit(coefficients, values) {
  const age = (values.age - 55) / 10;
  const nonHdl = (values.totalCholesterol - values.hdlCholesterol) * 0.02586 - 3.5;
  const hdl = (values.hdlCholesterol * 0.02586 - 1.3) / 0.3;
  const lowSbp = (Math.min(values.systolicBp, 110) - 110) / 20;
  const highSbp = (Math.max(values.systolicBp, 110) - 130) / 20;
  const lowBmi = (Math.min(values.bmi, 30) - 25) / 5;
  const highBmi = (Math.max(values.bmi, 30) - 30) / 5;
  const lowEgfr = (Math.min(values.egfr, 60) - 60) / -15;
  const highEgfr = (Math.max(values.egfr, 60) - 90) / -15;
  const diabetes = values.hasDiabetes ? 1 : 0;
  const smoking = values.currentSmoker ? 1 : 0;
  const hypertensionMeds = values.onHypertensionMeds ? 1 : 0;
  const statin = values.onStatin ? 1 : 0;

  return (
    coefficients[0] * age +
    coefficients[1] * age * age +
    coefficients[2] * nonHdl +
    coefficients[3] * hdl +
    coefficients[4] * lowSbp +
    coefficients[5] * highSbp +
    coefficients[6] * diabetes +
    coefficients[7] * smoking +
    coefficients[8] * lowBmi +
    coefficients[9] * highBmi +
    coefficients[10] * lowEgfr +
    coefficients[11] * highEgfr +
    coefficients[12] * hypertensionMeds +
    coefficients[13] * statin +
    coefficients[14] * hypertensionMeds * highSbp +
    coefficients[15] * statin * nonHdl +
    coefficients[16] * age * nonHdl +
    coefficients[17] * age * hdl +
    coefficients[18] * age * highSbp +
    coefficients[19] * age * diabetes +
    coefficients[20] * age * smoking +
    coefficients[21] * highBmi +
    coefficients[22] * age * lowEgfr +
    coefficients[31]
  );
}

function calculatePreventRisk(rawInput) {
  const values = normalizeInputs(rawInput);
  const validation = validateInputs(values);

  if (validation.errors.length > 0) {
    return {
      ok: false,
      errors: validation.errors,
      warnings: validation.warnings,
      normalized: values
    };
  }

  const risks = {};

  for (const horizon of ["10", "30"]) {
    risks[horizon] = {};
    for (const outcome of Object.keys(OUTCOME_LABELS)) {
      const coefficients = COEFFICIENTS[horizon][outcome][values.sex];
      const logit = endpointLogit(coefficients, values);
      risks[horizon][outcome] = {
        percent: logisticPercent(logit),
        logit
      };
    }
  }

  return {
    ok: true,
    warnings: validation.warnings,
    normalized: values,
    risks,
    model: {
      name: "AHA PREVENT",
      version: "1.0.0 base model",
      outcomes: OUTCOME_LABELS
    }
  };
}

module.exports = {
  CHOLESTEROL_MMOL_TO_MGDL,
  COEFFICIENTS,
  OUTCOME_LABELS,
  calculatePreventRisk,
  cholesterolToMgDl,
  endpointLogit,
  logisticPercent,
  normalizeInputs,
  validateInputs
};
