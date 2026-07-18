# ColCraft 可运行框架 · 实现说明

> 本目录是一个**可直接运行的全栈骨架**，UI 已对齐设计稿 `colcraft_vision.html`，数据由后端 API 驱动。你可以在这个框架上逐步接入真实功能。

## 启动方式

```powershell
# 在项目根目录
python -m venv .venv
.\.venv\Scripts\Activate.ps1          # 或直接用 .venv\Scripts\python.exe
pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --port 8000
```

然后打开 <http://127.0.0.1:8000>。

> 注意：本机受管 Python 3.13 无法加载 `pydantic_core` 原生扩展，venv 请使用**系统 Python 3.12** 创建（见 `.workbuddy/memory/2026-07-17.md`）。

## 目录与职责

| 文件 | 说明 |
| --- | --- |
| `app/main.py` | FastAPI 入口；托管 `frontend/`，提供 `/api/*` 接口 |
| `app/models.py` | Pydantic 数据模型（Project / Run / Evidence / Molecule / ToolRun …） |
| `app/services.py` | SQLite 持久化层 + 演示数据（3 条运行） |
| `frontend/index.html` | 三栏页面骨架（结构与参考设计一致） |
| `frontend/styles.css` | 从 `colcraft_vision.html` 提取并补充交互样式的设计系统 |
| `frontend/app.js` | 数据驱动渲染：拉取 API → 渲染顶栏/侧栏/主区/检查器，处理标签切换、运行切换、证据选择、主题切换、SMILES/BibTeX 复制、导出 |

## API

- `GET /api/health` 健康检查
- `GET /api/projects` 课题列表
- `GET /api/runs` 全部运行（用于侧栏「运行历史」）
- `GET /api/projects/{project_id}/runs` 某课题的运行
- `GET /api/runs/{run_id}` 运行详情（含 evidence / molecules / tool_runs）
- `POST /api/runs/{run_id}/export` 创建演示导出物
- `GET /docs` 自动 API 文档

数据保存在 `data/colcraft.sqlite3`；删除该文件会重新写入演示数据。

## 已实现的「框架」能力

- 三栏 UI 与设计稿一致，含浅色/深色主题切换（localStorage 记忆）。
- 标签页切换（概览 / 证据表 / 化学对象 / 工具日志）。
- 点击左侧「Recent runs」可切换不同运行并重新渲染主区与检查器。
- 点击任意证据卡片，右侧「证据检查器」联动显示来源、原文片段与 BibTeX 复制。
- pipeline 阶段、置信度条、连接状态均由真实运行数据动态生成。
- 导出 / 暂停为演示交互（toast 提示），后续接真实任务队列。

## 建议的下一步（按 README 顺序）

1. RDKit 接入：SMILES 校验与标准化（替换分子区的占位 SVG）。
2. 文献检索接口：保存原文片段与 DOI。
3. 真实「创建运行」API 与状态流转（queued → running → succeeded/failed）。
4. Markdown / BibTeX / CSV / SDF 导出落地为真实文件。
5. 后台任务队列（Celery/Redis 或 Temporal）+ SSE/WebSocket 实时状态。
6. MCP 工具适配层，把 ChemMCP 等接成在线连接。
