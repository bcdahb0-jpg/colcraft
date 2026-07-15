from datetime import UTC, datetime

from .models import Evidence, Molecule, Project, Run, Source, ToolRun


class InMemoryStore:
    """内存数据存储层（演示用，后续可替换为数据库实现）。"""

    def __init__(self) -> None:
        # ── 构造演示数据 ──────────────────────────────────────

        # 文献来源示例
        source = Source(
            title="Selective EGFR L858R/T790M inhibitors with brain penetration",
            venue="J. Med. Chem.",
            year=2025,
            locator="PDF p.6 · Results",
            doi="10.0000/example.egfr.2025",
        )
        # 四条不同来源的证据
        evidence = [
            Evidence(
                id="ev-001",
                claim="小体积取代基与较高的 CNS 暴露相关，但不同实验模型之间不可直接横向比较。",
                evidence_type="literature_fact",
                source=source,
                detail="原文指出小体积取代基改善 CNS exposure，并在 Results 第 6 页讨论实验限制。",
                confidence=0.94,
                review_status="confirmed",
            ),
            Evidence(
                id="ev-002",
                claim="候选 #2 的规范化结构通过 RDKit 校验，MW 386.4，LogP 2.1。",
                evidence_type="tool_calculation",
                detail="RDKit 2025.03 标准化结果。",
                confidence=1.0,
                review_status="confirmed",
            ),
            Evidence(
                id="ev-003",
                claim="候选 #2 的 BBB 预测为边界，不能等同于已证实的脑暴露。",
                evidence_type="model_prediction",
                detail="ADMET baseline v0.1 预测，建议补充原始 PK 数据或实验。",
                confidence=0.64,
                review_status="needs_review",
            ),
            Evidence(
                id="ev-004",
                claim="候选骨架存在 3 步合成先例，但起始物库存和专利状态尚未验证。",
                evidence_type="literature_fact",
                source=Source(
                    title="Retrosynthesis at scale: RXN transformer review",
                    venue="Chem. Sci.",
                    year=2024,
                    locator="Supporting Information",
                ),
                detail="仅记录文献中的合成先例，不代表当前路线已复现。",
                confidence=0.82,
                review_status="needs_review",
            ),
        ]
        # 一个分子示例，关联前三条证据
        molecule = Molecule(
            id="mol-002",
            name="候选 #2",
            smiles="c1ccc(NC(=O)...)c2nnn...",
            properties={"MW": "386.4", "LogP": "2.1", "BBB": "边界", "SA": "2.4"},
            source_evidence_ids=["ev-001", "ev-002", "ev-003"],
        )
        # 四个工具运行记录
        tools = [
            ToolRun(id="tool-001", tool="semantic_search", status="succeeded", summary="23 documents", duration_seconds=4.2, version="adapter-0.1"),
            ToolRun(id="tool-002", tool="evidence_extract", status="succeeded", summary="18 claims", duration_seconds=16.8, version="extractor-0.1"),
            ToolRun(id="tool-003", tool="rdkit_standardize", status="succeeded", summary="6/7 molecules", duration_seconds=2.1, version="RDKit 2025.03"),
            ToolRun(id="tool-004", tool="admet_predict", status="warning", summary="confidence below 0.70", duration_seconds=8.4, version="baseline-0.1"),
        ]
        # 一次完整的研究运行
        run = Run(
            id="run-2026-0715-04",
            project_id="project-egfr",
            title="BBB 抑制剂证据整理",
            question="整理 EGFR L858R/T790M、脑暴露和可合成性相关证据",
            status="running",
            progress=76,
            current_step="标准化结构",
            created_at=datetime.now(UTC),
            evidence=evidence,
            molecules=[molecule],
            tool_runs=tools,
        )
        # ── 存储 ──────────────────────────────────────────────
        self.projects = {
            "project-egfr": Project(id="project-egfr", name="EGFR 抑制剂", description="EGFR L858R/T790M 与 BBB 研究", run_count=3),
        }
        self.runs = {run.id: run}

    # ── 查询方法 ──────────────────────────────────────────────

    def list_projects(self) -> list[Project]:
        """返回所有项目。"""
        return list(self.projects.values())

    def list_runs(self, project_id: str) -> list[Run]:
        """返回指定项目下的所有运行记录。"""
        return [run for run in self.runs.values() if run.project_id == project_id]

    def get_run(self, run_id: str) -> Run | None:
        """根据 ID 获取单条运行记录，不存在则返回 None。"""
        return self.runs.get(run_id)
