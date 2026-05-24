"use strict";

const form = document.querySelector("#risk-form");
const demoButton = document.querySelector("#demo-button");
const bmiButton = document.querySelector("#bmi-button");
const bmiInput = document.querySelector("#bmi");
const heightInput = document.querySelector("#height-cm");
const weightInput = document.querySelector("#weight-kg");
const riskGrid = document.querySelector("#risk-grid");
const emptyState = document.querySelector("#empty-state");
const warningBox = document.querySelector("#warning-box");
const visitorCount = document.querySelector("#visitor-count");
const calcCount = document.querySelector("#calc-count");

const OUTCOMES = [
  {
    key: "cvd",
    title: "CVD",
    subtitle: "ASCVD 或 Heart failure 首发事件"
  },
  {
    key: "ascvd",
    title: "ASCVD",
    subtitle: "心肌梗死、冠心病死亡或卒中"
  },
  {
    key: "heartFailure",
    title: "Heart failure",
    subtitle: "心力衰竭"
  }
];

const formatPercent = new Intl.NumberFormat("zh-CN", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1
});

function readForm() {
  const data = new FormData(form);
  return {
    age: data.get("age"),
    sex: data.get("sex"),
    lipidUnit: data.get("lipidUnit"),
    totalCholesterol: data.get("totalCholesterol"),
    hdlCholesterol: data.get("hdlCholesterol"),
    systolicBp: data.get("systolicBp"),
    bmi: data.get("bmi"),
    egfr: data.get("egfr"),
    priorCvd: data.get("priorCvd") === "on",
    hasDiabetes: data.get("hasDiabetes") === "on",
    currentSmoker: data.get("currentSmoker") === "on",
    onHypertensionMeds: data.get("onHypertensionMeds") === "on",
    onStatin: data.get("onStatin") === "on"
  };
}

function riskLevel(percent) {
  if (percent < 3) {
    return { label: "低", className: "low", color: "#0f9f9a" };
  }
  if (percent < 5) {
    return { label: "边缘", className: "borderline", color: "#c68b21" };
  }
  if (percent < 10) {
    return { label: "中等", className: "intermediate", color: "#df6b57" };
  }
  return { label: "高", className: "high", color: "#b53b41" };
}

function barWidth(percent) {
  return `${Math.max(2, Math.min(percent, 35) / 35 * 100).toFixed(1)}%`;
}

function riskRow(yearLabel, risk, color) {
  const percent = risk.percent;
  return `
    <div class="risk-row">
      <div class="risk-row-top">
        <span>${yearLabel}</span>
        <strong>${formatPercent.format(percent)}%</strong>
      </div>
      <div class="bar" aria-hidden="true">
        <div class="bar-fill" style="--risk-width: ${barWidth(percent)}; --risk-color: ${color}"></div>
      </div>
    </div>
  `;
}

function renderResults(result) {
  riskGrid.innerHTML = OUTCOMES.map((outcome) => {
    const tenYear = result.risks["10"][outcome.key];
    const thirtyYear = result.risks["30"][outcome.key];
    const level = riskLevel(tenYear.percent);

    return `
      <article class="risk-card">
        <header>
          <div>
            <h3>${outcome.title}</h3>
            <small>${outcome.subtitle}</small>
          </div>
          <span class="risk-badge ${level.className}">${level.label}</span>
        </header>
        ${riskRow("10 年", tenYear, level.color)}
        ${riskRow("30 年", thirtyYear, "#2f6fb3")}
      </article>
    `;
  }).join("");

  emptyState.hidden = true;
  riskGrid.hidden = false;
  renderWarnings(result.warnings);
}

function renderWarnings(messages = []) {
  if (!messages.length) {
    warningBox.hidden = true;
    warningBox.innerHTML = "";
    return;
  }

  warningBox.innerHTML = messages.map((message) => `<p>${message}</p>`).join("");
  warningBox.hidden = false;
}

function renderError(messages = []) {
  emptyState.hidden = false;
  riskGrid.hidden = true;
  riskGrid.innerHTML = "";
  emptyState.innerHTML = `
    <strong>无法计算</strong>
    <span>${messages.join(" ")}</span>
  `;
}

function updateStats(stats) {
  if (!stats) {
    return;
  }
  visitorCount.textContent = String(stats.uniqueVisitors ?? "-");
  calcCount.textContent = String(stats.calculations ?? "-");
}

async function refreshStats() {
  try {
    const response = await fetch("/api/stats", { cache: "no-store" });
    const payload = await response.json();
    updateStats(payload.stats);
  } catch {
    visitorCount.textContent = "-";
    calcCount.textContent = "-";
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submitButton = form.querySelector("button[type='submit']");
  submitButton.disabled = true;
  submitButton.textContent = "计算中";

  try {
    const response = await fetch("/api/calculate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(readForm())
    });
    const payload = await response.json();
    updateStats(payload.stats);

    if (!response.ok || !payload.ok) {
      renderError(payload.errors || ["输入不完整。"]);
      renderWarnings(payload.warnings || []);
      return;
    }

    renderResults(payload);
  } catch {
    renderError(["服务暂时不可用。"]);
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "计算风险";
  }
});

form.addEventListener("reset", () => {
  window.setTimeout(() => {
    emptyState.innerHTML = `
      <strong>等待录入</strong>
      <span>CVD、ASCVD、Heart failure 风险将在这里生成。</span>
    `;
    emptyState.hidden = false;
    riskGrid.hidden = true;
    riskGrid.innerHTML = "";
    renderWarnings([]);
  });
});

demoButton.addEventListener("click", () => {
  form.elements.age.value = "52";
  form.elements.sex.value = "male";
  form.elements.lipidUnit.value = "mmolL";
  form.elements.totalCholesterol.value = "5.2";
  form.elements.hdlCholesterol.value = "1.2";
  form.elements.systolicBp.value = "132";
  form.elements.bmi.value = "24.8";
  form.elements.egfr.value = "88";
  form.elements.priorCvd.checked = false;
  form.elements.hasDiabetes.checked = false;
  form.elements.currentSmoker.checked = true;
  form.elements.onHypertensionMeds.checked = false;
  form.elements.onStatin.checked = false;
});

bmiButton.addEventListener("click", () => {
  const height = Number(heightInput.value);
  const weight = Number(weightInput.value);

  if (!Number.isFinite(height) || !Number.isFinite(weight) || height <= 0 || weight <= 0) {
    bmiInput.focus();
    return;
  }

  const bmi = weight / (height / 100) ** 2;
  bmiInput.value = bmi.toFixed(1);
});

refreshStats();
