// ═══════════════════════════════════════════════════════════
//  ColCraft 前端 · 数据驱动渲染
//  数据来源：后端 /api/*  （app/main.py + app/services.py）
//  后续接入真实工具与任务队列时，只需替换后端数据，前端渲染逻辑不变。
// ═══════════════════════════════════════════════════════════

// ── 全局状态 ──────────────────────────────────────────────
const state = {
  projects: [],
  runs: [],
  selectedRunId: null,
  selectedEvidenceId: null,
};

const EVIDENCE_LABEL = {
  literature_fact: "文献事实",
  tool_calculation: "工具计算",
  model_prediction: "模型预测",
  human_review: "人工确认",
};
const STATUS_LABEL = {
  running: "运行中",
  succeeded: "已完成",
  paused: "待审核",
  failed: "失败",
  queued: "排队中",
};

// ── 工具函数 ──────────────────────────────────────────────

/** HTML 转义，防止 XSS。 */
function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value).replace(/[&<>"]/g, (char) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[char]));
}

/** 运行 ID 转成简洁标签，如 run-2026-0715-04 → RUN-0715-04。 */
function runTag(id) {
  return String(id).toUpperCase().replace("2026-", "");
}

/** 底部 Toast 提示。 */
let toastTimer;
function toast(message) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2500);
}

/** 标签页切换。 */
function showTab(id) {
  document.querySelectorAll(".tab").forEach((t) =>
    t.classList.toggle("active", t.dataset.tab === id));
  document.querySelectorAll(".tab-panel").forEach((p) =>
    p.classList.toggle("active", p.id === id));
}

/** 主题切换（浅色 / 深色实验室模式）。 */
function toggleTheme() {
  document.body.classList.toggle("dark");
  localStorage.setItem("colcraft-theme", document.body.classList.contains("dark") ? "dark" : "light");
  toast(document.body.classList.contains("dark") ? "已切换至深色实验室模式" : "已切换至浅色实验室模式");
}

// ── 渲染：顶栏与侧栏 ────────────────────────────────────

function renderTopbar(project) {
  if (!project) return;
  document.getElementById("project-name").textContent = project.name;
  document.getElementById("project-id").textContent = project.id.toUpperCase();
}

function renderSidebar() {
  // 研究运行计数
  document.getElementById("nav-runs").textContent =
    String(state.runs.length).padStart(2, "0");

  // 运行历史卡片
  const recent = document.getElementById("recent-runs");
  recent.innerHTML = state.runs.map((run) => {
    const active = run.id === state.selectedRunId ? " active" : "";
    const progress = run.status === "running"
      ? `<div class="mini-progress"><span style="width:${run.progress}%"></span></div>` : "";
    return `<div class="run-card${active}" data-run="${escapeHtml(run.id)}">
      <div class="run-title">${escapeHtml(run.title)}</div>
      <div class="run-meta mono">${escapeHtml(runTag(run.id))} · ${STATUS_LABEL[run.status] || run.status}</div>
      ${progress}
    </div>`;
  }).join("");

  recent.querySelectorAll(".run-card").forEach((card) =>
    card.addEventListener("click", () => selectRun(card.dataset.run)));
}

function renderConnections(run) {
  const tools = (run.tool_runs || []).map((t) => t.tool);
  const list = [
    { name: "Semantic Scholar", online: tools.includes("semantic_search") },
    { name: "RDKit", online: tools.includes("rdkit_standardize") },
    { name: "ADMET", online: tools.includes("admet_predict") },
    { name: "ChemMCP", online: false, setup: true },
  ];
  const online = list.filter((c) => c.online).length;

  document.getElementById("connections").innerHTML = list
    .map((c) => `<div class="connector">
      <span class="connector-dot${c.online ? "" : " off"}"></span>${escapeHtml(c.name)}
      <span class="connector-state">${c.online ? "ONLINE" : "SETUP"}</span>
    </div>`).join("");

  document.getElementById("system-text").textContent =
    online === list.length ? "所有工具在线" : "部分工具待配置";
  document.getElementById("system-count").textContent = `${online} / ${list.length}`;
}

// ── 渲染：主区 ────────────────────────────────────────────

function renderRun(run) {
  document.getElementById("run-kicker").textContent = `RESEARCH RUN / ${escapeHtml(runTag(run.id))}`;
  document.getElementById("run-title").textContent = run.title;
  document.getElementById("run-desc").textContent = run.question;

  renderPipeline(run);
  renderClaims("claim-list", run.evidence, "claims");
  const needs = (run.evidence || []).filter((e) => e.review_status === "needs_review").length;
  const confirmed = (run.evidence || []).length - needs;
  document.getElementById("claims-note").textContent =
    `${run.evidence.length} CLAIMS · ${needs} REQUIRE REVIEW`;
  document.getElementById("claims-footer").innerHTML =
    `审核进度 <strong class="mono">${confirmed} / ${run.evidence.length}</strong> · ${needs} 条需要人工判断` +
    `<button class="btn small" onclick="toast('事实证据已确认')">确认事实证据</button>`;
  renderMolecule(run);
  renderLogs("log-overview", run.tool_runs);
  renderLogs("log-full", run.tool_runs);
  renderConnections(run);
  renderMeta(run);

  // 证据表面板
  renderClaims("evidence-full", run.evidence, "evidence");
  document.getElementById("evidence-note").textContent = `${run.evidence.length} RECORDS`;
  document.getElementById("tab-ev-count").textContent = run.evidence.length;

  // 分子库面板
  document.getElementById("molecules-note").textContent = `${run.molecules.length} OBJECTS`;
  document.getElementById("tab-mol-count").textContent = run.molecules.length;
  renderMoleculeLibrary(run);

  // 工具日志面板
  document.getElementById("logs-note").textContent = `${run.tool_runs.length} TOOL RUNS`;

  // 默认选中第一条证据，刷新检查器
  state.selectedEvidenceId = run.evidence.length ? run.evidence[0].id : null;
  renderInspector(run);
}

function renderPipeline(run) {
  const tools = run.tool_runs || [];
  const has = (n) => tools.some((t) => t.tool === n);
  const get = (n) => tools.find((t) => t.tool === n);
  const meta = (n) => {
    const t = get(n);
    return t ? `${t.summary} · ${t.duration_seconds}s` : "等待前置步骤";
  };
  const steps = [
    { no: "01", name: "检索文献", meta: meta("semantic_search"), state: has("semantic_search") ? "done" : "" },
    { no: "02", name: "提取证据", meta: meta("evidence_extract"), state: has("evidence_extract") ? "done" : "" },
    {
      no: "03", name: "标准化结构",
      meta: has("rdkit_standardize") ? meta("rdkit_standardize") : (run.status === "running" ? "运行中" : (run.status === "paused" ? "暂停" : "等待")),
      state: has("rdkit_standardize") ? "done" : (run.status === "running" ? "current" : ""),
    },
    {
      no: "04", name: "人工审核与导出",
      meta: run.status === "succeeded" ? "导出完成" : "等待确认",
      state: run.status === "succeeded" ? "done" : "",
    },
  ];
  document.getElementById("pipeline").innerHTML = steps.map((s) => {
    const tag = s.state === "done" ? "DONE" : s.state === "current" ? "RUNNING" : "QUEUED";
    return `<div class="step ${s.state}">
      <div class="step-no">${s.no} · ${tag}</div>
      <div class="step-name">${s.name}</div>
      <div class="step-meta">${escapeHtml(s.meta)}</div>
    </div>`;
  }).join("");
}

/** 渲染证据卡片列表（概览 / 证据表共用）。 */
function renderClaims(containerId, evidence, notePrefix) {
  const container = document.getElementById(containerId);
  if (!evidence || evidence.length === 0) {
    container.innerHTML = `<div style="padding:24px;text-align:center;color:var(--muted)">暂无证据记录。</div>`;
    return;
  }
  container.innerHTML = evidence.map((item) => {
    const typeClass = { literature_fact: "fact", tool_calculation: "calc", model_prediction: "predict", human_review: "fact" }[item.evidence_type] || "fact";
    let confLabel, confValue, width, amber = false;
    if (item.evidence_type === "tool_calculation") {
      confLabel = "验证状态"; confValue = "PASSED"; width = 100;
    } else if (item.evidence_type === "human_review") {
      confLabel = "人工确认"; confValue = "已确认"; width = 100;
    } else {
      const c = item.confidence ?? 0;
      confLabel = item.evidence_type === "model_prediction" ? "模型置信度" : "证据强度";
      confValue = c.toFixed(2);
      width = Math.round(c * 100);
      if (item.evidence_type === "model_prediction" && c < 0.7) amber = true;
    }
    const sourceText = item.source
      ? `${item.source.venue} ${item.source.year} · ${item.source.locator}`
      : (item.detail || "工具运行记录");
    const link = item.source
      ? `<a href="#" onclick="toast('已定位至原文片段');return false">定位原文 ↗</a>`
      : `<a href="#" onclick="showTab('logs');return false">查看运行 ↗</a>`;
    return `<article class="claim${item.id === state.selectedEvidenceId ? " sel" : ""}" data-ev="${escapeHtml(item.id)}">
      <div><span class="claim-type ${typeClass}">${EVIDENCE_LABEL[item.evidence_type] || item.evidence_type}</span></div>
      <div>
        <p>${escapeHtml(item.claim)}</p>
        <div class="source">${escapeHtml(sourceText)} · ${link}</div>
      </div>
      <div class="confidence">
        <div class="confidence-label"><span>${confLabel}</span><span class="mono">${confValue}</span></div>
        <div class="confidence-line"><span style="width:${width}%${amber ? ";background:var(--amber)" : ""}"></span></div>
      </div>
    </article>`;
  }).join("");

  container.querySelectorAll(".claim").forEach((el) =>
    el.addEventListener("click", () => selectEvidence(el.dataset.ev)));
}

function renderMolecule(run) {
  const wrap = document.getElementById("molecule-wrap");
  const footer = document.getElementById("mol-footer");
  const note = document.getElementById("mol-note");
  const mol = run.molecules && run.molecules[0];
  if (!mol) {
    wrap.innerHTML = `<div style="padding:42px;text-align:center;color:var(--muted);grid-column:1/-1">暂无结构化分子对象。运行完成结构标准化后，此处会显示候选分子与描述符。</div>`;
    footer.innerHTML = "";
    note.textContent = "NO OBJECT";
    return;
  }
  const props = Object.entries(mol.properties).map(([k, v]) =>
    `<div class="property"><b>${escapeHtml(v)}</b><span>${escapeHtml(k)}</span></div>`).join("");
  wrap.innerHTML = `
    <div class="mol-visual" aria-label="候选分子结构示意">
      <svg viewBox="0 0 180 120" fill="none" stroke="currentColor" stroke-width="1.7">
        <path d="m23 62 20-12 20 12v24L43 98 23 86Z M43 50V29l18-10 18 10v21 M63 62l18-10 19 11v23L80 98 63 86 M100 63l19-11 18 10v24l-18 11-19-11 M137 62l18-10"/>
        <path d="M28 65v18l15 9M48 55l10 6v18M68 59l12-7 14 8M105 67v16l14 8M124 57l9 6v17"/>
        <text x="156" y="55" fill="currentColor" stroke="none" font-size="10">NH₂</text>
        <text x="74" y="108" fill="currentColor" stroke="none" font-size="10">N</text>
      </svg>
    </div>
    <div class="mol-detail">
      <div class="mol-title">${escapeHtml(mol.name)}</div>
      <div class="mol-sub">SMILES · ${escapeHtml(mol.smiles.slice(0, 38))}${mol.smiles.length > 38 ? "…" : ""}</div>
      <div class="properties">${props}</div>
      <div class="smiles"><span>SMILES</span><code id="smiles">${escapeHtml(mol.smiles)}</code><button class="btn small" onclick="copySmiles()">复制</button></div>
    </div>`;
  footer.innerHTML = `对象由文献结构抽取生成，审核后才会进入分子库 <button class="btn small" onclick="toast('候选已加入结构审核队列')">打开审核</button>`;
  note.textContent = "CANDIDATE · SOURCE LINKED";
}

function renderMoleculeLibrary(run) {
  const box = document.getElementById("molecules-full");
  if (!run.molecules || run.molecules.length === 0) {
    box.innerHTML = `暂无结构化分子对象。`;
    return;
  }
  box.innerHTML = run.molecules.map((mol) => {
    const props = Object.entries(mol.properties).map(([k, v]) =>
      `<div class="property"><b>${escapeHtml(v)}</b><span>${escapeHtml(k)}</span></div>`).join("");
    return `<section class="section-card" style="margin-bottom:14px">
      <header class="section-head"><span class="section-index">M</span><h2>${escapeHtml(mol.name)}</h2><span class="section-note mono">${escapeHtml(mol.review_status === "confirmed" ? "CONFIRMED" : "NEEDS REVIEW")}</span></header>
      <div class="smiles" style="margin:6px 0 14px"><span>SMILES</span><code>${escapeHtml(mol.smiles)}</code></div>
      <div class="properties">${props}</div>
    </section>`;
  }).join("");
}

function renderLogs(containerId, toolRuns) {
  const container = document.getElementById(containerId);
  if (!toolRuns || toolRuns.length === 0) {
    container.innerHTML = `<div style="color:var(--muted);padding:12px">暂无工具运行记录。</div>`;
    return;
  }
  container.innerHTML = toolRuns.map((t) => {
    const ok = t.status === "succeeded";
    const warn = t.status === "warning";
    const cls = ok ? "log-ok" : warn ? "log-warn" : "log-err";
    const icon = ok ? "✓" : warn ? "!" : "✕";
    return `<div class="log-row">
      <span class="${cls}">${icon}</span>
      <span>${escapeHtml(t.tool)}</span>
      <span>${escapeHtml(t.summary)} · ${escapeHtml(t.version)}</span>
      <span>${t.duration_seconds}s</span>
    </div>`;
  }).join("");
}

// ── 渲染：右侧证据检查器 ────────────────────────────────

function renderInspector(run) {
  const ev = (run.evidence || []).find((e) => e.id === state.selectedEvidenceId);
  const eyebrow = document.getElementById("inspector-eyebrow");
  const title = document.getElementById("inspector-title");
  const metaEl = document.getElementById("inspector-meta");
  const quote = document.getElementById("inspector-quote");
  const locator = document.getElementById("inspector-locator");
  const notice = document.getElementById("review-notice");

  if (!ev) {
    title.textContent = "尚未选择证据";
    metaEl.textContent = "点击下方任意结论以查看来源";
    quote.innerHTML = "—";
    locator.textContent = "—";
    notice.textContent = "等待运行数据…";
    return;
  }

  eyebrow.textContent = `SELECTED SOURCE / ${escapeHtml(ev.id)}`;
  title.textContent = ev.source ? ev.source.title : "工具 / 模型产出";
  metaEl.textContent = ev.source
    ? `${ev.source.venue} ${ev.source.year} · DOI ${ev.source.doi || "未解析"}`
    : `工具运行记录 · ${EVIDENCE_LABEL[ev.evidence_type] || ev.evidence_type}`;
  quote.innerHTML = `${escapeHtml(ev.claim)}<small>${escapeHtml(ev.source ? ev.source.locator : "工具运行记录")}</small>`;

  const needs = (run.evidence || []).filter((e) => e.review_status === "needs_review").length;
  notice.textContent = needs > 0
    ? `${needs} 条结论需要人工确认。导出时将自动附加不确定性说明。`
    : "全部结论已确认，可直接导出研究包。";
}

function renderMeta(run) {
  const evs = run.evidence || [];
  const confirmed = evs.filter((e) => e.review_status === "confirmed").length;
  const pct = evs.length ? Math.round((confirmed / evs.length) * 100) : 0;
  document.getElementById("meta-coverage").textContent = `${pct}%`;
}

// ── 交互 ──────────────────────────────────────────────────

function selectRun(runId) {
  const run = state.runs.find((r) => r.id === runId);
  if (!run) return;
  state.selectedRunId = runId;
  document.querySelectorAll(".run-card").forEach((c) =>
    c.classList.toggle("active", c.dataset.run === runId));
  renderRun(run);
  toast(`已切换：${run.title}`);
}

function selectEvidence(evId) {
  state.selectedEvidenceId = evId;
  const run = state.runs.find((r) => r.id === state.selectedRunId);
  document.querySelectorAll(".claim").forEach((c) =>
    c.classList.toggle("sel", c.dataset.ev === evId));
  if (run) renderInspector(run);
}

async function exportRun() {
  try {
    const res = await fetch(`/api/runs/${state.selectedRunId}/export`, { method: "POST" });
    const data = await res.json();
    toast(`${data.artifact_name} 已创建 · ${data.formats.join(" / ")}`);
  } catch (e) {
    toast("导出失败，请确认后端已启动");
  }
}

function pauseRun() {
  toast("运行已暂停，队列状态已保留（演示）");
}

async function copySmiles() {
  const el = document.getElementById("smiles");
  if (!el) return;
  try {
    await navigator.clipboard.writeText(el.textContent);
    toast("规范化 SMILES 已复制");
  } catch (e) {
    toast("SMILES: " + el.textContent);
  }
}

function copyBibtex() {
  const run = state.runs.find((r) => r.id === state.selectedRunId);
  const ev = run && (run.evidence || []).find((e) => e.id === state.selectedEvidenceId);
  if (!ev || !ev.source) {
    toast("当前证据无文献来源，无法生成 BibTeX");
    return;
  }
  const s = ev.source;
  const key = (s.title || "ref").replace(/[^a-zA-Z0-9]/g, "").slice(0, 12);
  const bib = `@article{${key},\n  title={${s.title}},\n  journal={${s.venue}},\n  year={${s.year}}${s.doi ? `,\n  doi={${s.doi}}` : ""}\n}`;
  navigator.clipboard?.writeText(bib).then(
    () => toast("BibTeX 已复制"),
    () => toast("BibTeX:\n" + bib),
  );
}

// ── 启动 ──────────────────────────────────────────────────

async function load() {
  try {
    const [health, projects, runs] = await Promise.all([
      fetch("/api/health").then((r) => r.json()),
      fetch("/api/projects").then((r) => r.json()),
      fetch("/api/runs").then((r) => r.json()),
    ]);
    document.getElementById("system-text").textContent =
      health.status === "ok" ? "后端已连接" : "后端异常";
    state.projects = projects;
    state.runs = runs;

    // 默认选中“运行中”的运行，否则选第一条
    const running = runs.find((r) => r.status === "running");
    state.selectedRunId = (running || runs[0] || {}).id;

    const project = projects.find((p) => p.id === (running || runs[0] || {}).project_id) || projects[0];
    renderTopbar(project);
    renderSidebar();
    const run = state.runs.find((r) => r.id === state.selectedRunId);
    if (run) renderRun(run);
  } catch (e) {
    document.getElementById("system-text").textContent = "后端未连接";
    toast("无法加载 API，请确认后端已启动（python -m uvicorn app.main:app --reload）");
  }
}

// 绑定标签页
document.querySelectorAll(".tab").forEach((t) =>
  t.addEventListener("click", () => showTab(t.dataset.tab)));

// 恢复主题
if (localStorage.getItem("colcraft-theme") === "dark") {
  document.body.classList.add("dark");
}

load();
