from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


# ── 类型别名 ──────────────────────────────────────────────────

# 证据来源类型：文献事实 / 工具计算 / 模型预测 / 人工确认
EvidenceType = Literal["literature_fact", "tool_calculation", "model_prediction", "human_review"]
# 运行状态：排队中 / 运行中 / 成功 / 失败 / 暂停
RunStatus = Literal["queued", "running", "succeeded", "failed", "paused"]


# ── 数据模型 ──────────────────────────────────────────────────

class Project(BaseModel):
    """研究项目。"""
    id: str
    name: str
    description: str
    run_count: int = 0


class Source(BaseModel):
    """文献来源。"""
    title: str
    venue: str                                   # 期刊/会议名称
    year: int
    locator: str                                 # 具体位置（页码 / 章节）
    doi: str | None = None


class Evidence(BaseModel):
    """单条证据记录，可关联文献来源。"""
    id: str
    claim: str                                   # 证据主张
    evidence_type: EvidenceType
    source: Source | None = None                 # 若为工具/模型产出，可为空
    detail: str                                  # 详细说明
    confidence: float | None = Field(default=None, ge=0, le=1)
    review_status: Literal["confirmed", "needs_review"] = "needs_review"


class Molecule(BaseModel):
    """结构化化学分子对象。"""
    id: str
    name: str
    smiles: str                                  # SMILES 表达式
    properties: dict[str, str]                   # 属性键值对（MW, LogP …）
    source_evidence_ids: list[str] = Field(default_factory=list)  # 关联的证据 ID
    review_status: Literal["confirmed", "needs_review"] = "needs_review"


class ToolRun(BaseModel):
    """单次工具执行记录。"""
    id: str
    tool: str                                    # 工具名称
    status: Literal["succeeded", "warning", "failed"]
    summary: str                                 # 执行摘要
    duration_seconds: float
    version: str                                 # 工具版本


class Run(BaseModel):
    """一次完整的研究运行，包含证据、分子和工具日志。"""
    id: str
    project_id: str
    title: str
    question: str                                # 研究问题
    status: RunStatus
    progress: int = Field(ge=0, le=100)          # 进度百分比
    current_step: str                            # 当前步骤描述
    created_at: datetime
    evidence: list[Evidence] = Field(default_factory=list)
    molecules: list[Molecule] = Field(default_factory=list)
    tool_runs: list[ToolRun] = Field(default_factory=list)


class ExportResponse(BaseModel):
    """导出研究包后的响应。"""
    run_id: str
    artifact_name: str
    formats: list[str]
    message: str
