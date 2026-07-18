from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from .models import ExportResponse
from .services import SQLiteStore


# ── 路径与初始化 ──────────────────────────────────────────────
ROOT = Path(__file__).resolve().parent.parent      # 项目根目录
DIST_DIR = ROOT / "frontend" / "dist"               # Vite 构建产物 (React 前端)

app = FastAPI(title="ColCraft API", version="0.1.0")
store = SQLiteStore()                               # SQLite 持久化数据层
app.mount("/assets", StaticFiles(directory=DIST_DIR / "assets"), name="assets")


# ── 页面路由 ──────────────────────────────────────────────────

@app.get("/", include_in_schema=False)
def index() -> FileResponse:
    """返回前端首页 (index.html)。"""
    return FileResponse(DIST_DIR / "index.html")


# ── API 路由 ──────────────────────────────────────────────────

@app.get("/api/health")
def health() -> dict[str, str]:
    """健康检查端点。"""
    return {"status": "ok", "service": "colcraft-api", "version": app.version}


@app.get("/api/projects")
def projects():
    """获取所有项目列表。"""
    return store.list_projects()


@app.get("/api/runs")
def runs():
    """获取全部研究运行（用于左侧运行历史列表）。"""
    return list(store.runs.values())


@app.get("/api/projects/{project_id}/runs")
def project_runs(project_id: str):
    """获取指定项目的所有运行记录。"""
    if project_id not in store.projects:
        raise HTTPException(status_code=404, detail="Project not found")
    return store.list_runs(project_id)


@app.get("/api/runs/{run_id}")
def run_detail(run_id: str):
    """获取单条运行记录的详情。"""
    run = store.get_run(run_id)
    if run is None:
        raise HTTPException(status_code=404, detail="Run not found")
    return run


@app.post("/api/runs/{run_id}/export", response_model=ExportResponse)
def export_run(run_id: str):
    """导出研究包（演示版本仅返回元信息，不生成实际文件）。"""
    if store.get_run(run_id) is None:
        raise HTTPException(status_code=404, detail="Run not found")
    return ExportResponse(
        run_id=run_id,
        artifact_name=f"{run_id}-research-pack",
        formats=["markdown", "bibtex", "csv", "sdf"],
        message="演示研究包已创建；实际文件存储将在后续版本接入。",
    )
