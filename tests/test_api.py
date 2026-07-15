from fastapi.testclient import TestClient

from app.main import app


# 创建测试客户端（基于 FastAPI 内置的 TestClient）
client = TestClient(app)


# ── 测试用例 ──────────────────────────────────────────────

def test_health() -> None:
    """健康检查端点应返回 status=ok。"""
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_run_detail_and_frontend() -> None:
    """首页可正常访问，且预设的运行记录包含证据数据。"""
    page = client.get("/")
    assert page.status_code == 200
    assert "ColCraft" in page.text

    response = client.get("/api/runs/run-2026-0715-04")
    assert response.status_code == 200
    assert response.json()["evidence"]


def test_export_missing_run() -> None:
    """导出不存在的运行记录应返回 404。"""
    response = client.post("/api/runs/missing/export")
    assert response.status_code == 404
