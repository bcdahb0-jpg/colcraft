// ── 常量 ──────────────────────────────────────────────────

const runId = "run-2026-0715-04";                         // 当前演示运行 ID
const labels = {                                           // 证据类型 → 中文标签
  literature_fact: "文献事实", tool_calculation: "工具计算",
  model_prediction: "模型预测", human_review: "人工确认",
};

// ── 工具函数 ──────────────────────────────────────────────

/** HTML 转义，防止 XSS。 */
function escapeHtml(value) {
  return String(value).replace(/[&<>\"']/g, char =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#039;" }[char]));
}

/** 显示底部 Toast 消息，2.6 秒后自动消失。 */
function toast(message) {
  const element = document.querySelector("#toast");
  element.textContent = message;
  element.classList.add("show");
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => element.classList.remove("show"), 2600);
}

// ── 渲染函数 ──────────────────────────────────────────────

/** 将后端返回的 Run 数据渲染到页面上。 */
function renderRun(run) {
  // 基本信息
  document.querySelector("#run-id").textContent = run.id;
  document.querySelector("#run-title").textContent = run.title;
  document.querySelector("#question").textContent = run.question;

  // 时间线（4 个阶段）
  const stages = ["检索文献", "提取证据", "标准化结构", "人工审核与导出"];
  const current = run.progress >= 100 ? 4 : 3;
  document.querySelector("#timeline").innerHTML = stages.map((stage, index) => {
    const state = index + 1 < current ? "done" : index + 1 === current ? "current" : "";
    const detail = index + 1 < current ? "已完成"
      : index + 1 === current ? `${run.progress}% · ${run.current_step}`
      : "等待前置步骤";
    return `<div class="stage ${state}"><small>0${index + 1}</small><b>${stage}</b><small>${detail}</small></div>`;
  }).join("");

  // 证据列表
  const needsReview = run.evidence.filter(item => item.review_status === "needs_review").length;
  document.querySelector("#review-count").textContent = `${needsReview} 条待审核`;
  document.querySelector("#evidence").innerHTML = run.evidence.map(item => {
    const kind = item.evidence_type === "literature_fact" ? "fact"
      : item.evidence_type === "tool_calculation" ? "calc" : "predict";
    const source = item.source
      ? `${item.source.venue} ${item.source.year} · ${item.source.locator}`
      : item.detail;
    return `<article class="evidence-item">
      <span class="type ${kind}">${labels[item.evidence_type]}</span>
      <p>${escapeHtml(item.claim)}</p>
      <small>${escapeHtml(source)} · ${item.review_status === "confirmed" ? "已确认" : "需要审核"}</small>
    </article>`;
  }).join("");

  // 分子
  document.querySelector("#molecules").innerHTML = run.molecules.map(molecule =>
    `<div class="molecule">
      <div class="mol-shape">◉—◉—◉</div>
      <div>
        <strong>${escapeHtml(molecule.name)}</strong>
        <p class="smiles">${escapeHtml(molecule.smiles)}</p>
        <div class="properties">${
          Object.entries(molecule.properties).map(([key, value]) =>
            `<span><b>${escapeHtml(value)}</b><small>${escapeHtml(key)}</small></span>`).join("")
        }</div>
      </div>
      <button class="button" onclick="toast('SMILES 已复制到剪贴板')">复制</button>
    </div>`).join("");

  // 工具日志
  document.querySelector("#tools").innerHTML = run.tool_runs.map(tool =>
    `<div><span class="${tool.status === "warning" ? "warning" : "success"}">${
      tool.status === "warning" ? "!" : "✓"}</span> ${escapeHtml(tool.tool)} · ${
      escapeHtml(tool.summary)} · ${tool.duration_seconds}s</div>`).join("");

  // 侧边栏：当前证据详情
  const first = run.evidence[0];
  document.querySelector("#context").innerHTML =
    `<h3>${escapeHtml(first.source?.title || "证据详情")}</h3>
     <p>${escapeHtml(first.detail)}</p>
     <blockquote>${escapeHtml(first.claim)}<small>${escapeHtml(first.source?.locator || "工具运行记录")}</small></blockquote>
     <button class="button" onclick="toast('证据已标记为待人工确认')">打开审核</button>`;
}

// ── 页面启动 ──────────────────────────────────────────────

/** 页面加载时获取健康检查和运行数据，填充页面。 */
async function load() {
  try {
    const [health, run] = await Promise.all([
      fetch("/api/health").then(res => res.json()),
      fetch(`/api/runs/${runId}`).then(res => res.json()),
    ]);
    document.querySelector("#health").textContent = `${health.service} · 在线`;
    renderRun(run);
  } catch (error) {
    document.querySelector("#health").textContent = "后端未连接";
    toast("无法加载 API，请确认后端已启动");
  }
}

/** 触发导出研究包。 */
async function exportRun() {
  const response = await fetch(`/api/runs/${runId}/export`, { method: "POST" });
  const data = await response.json();
  toast(`${data.artifact_name} 已创建：${data.formats.join(" · ")}`);
}

// ── 事件绑定 ──────────────────────────────────────────────

document.querySelectorAll("#export-top, #export-main").forEach(btn => btn.addEventListener("click", exportRun));
load();
