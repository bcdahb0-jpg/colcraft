# ColCraft

ColCraft 是一个面向化学科研的证据驱动工作台基础项目。当前版本只提供可运行的全栈骨架，方便后续逐步接入文献检索、RDKit、MCP 工具和真实任务队列。

## 目录结构

```text
colcraft/
├─ app/
│  ├─ __init__.py
│  ├─ main.py              # FastAPI 入口和静态文件托管
│  ├─ models.py            # API 数据模型
│  └─ services.py          # 当前的内存数据服务
├─ frontend/
│  ├─ index.html
│  ├─ app.js
│  └─ styles.css
├─ tests/
│  └─ test_api.py
├─ requirements.txt
└─ README.md
```

## 启动

在项目根目录执行：

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

然后打开 <http://127.0.0.1:8000>。

如果 PowerShell 禁止激活脚本，可以直接使用虚拟环境中的解释器：

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

## API

- `GET /api/health`：服务健康检查
- `GET /api/projects`：课题列表
- `GET /api/projects/{project_id}/runs`：研究运行列表
- `GET /api/runs/{run_id}`：研究运行详情
- `POST /api/runs/{run_id}/export`：创建一个演示导出物
- `GET /docs`：FastAPI 自动 API 文档

当前数据保存在内存中，重启服务后会恢复为演示数据。这是有意保留的最小实现，下一步可以替换为 SQLite/PostgreSQL 和后台任务队列。

## 测试

```powershell
python -m pytest
```

## 推荐的后续顺序

1. 用 SQLite 持久化 Project、Run、Evidence 和 ToolRun。
2. 增加真实运行创建接口与状态流转。
3. 接入 RDKit，先完成 SMILES 校验和标准化。
4. 接入一个文献数据源，保存原文片段和 DOI。
5. 将前端的演示数据全部替换为 API 数据。
