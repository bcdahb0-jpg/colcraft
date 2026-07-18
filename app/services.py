from __future__ import annotations

import json
import sqlite3
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

from .models import Evidence, Molecule, Project, Run, Source, ToolRun


DEFAULT_DB_PATH = Path(__file__).resolve().parent.parent / "data" / "colcraft.sqlite3"


def _json_dump(value: Any) -> str:
    return json.dumps(value, ensure_ascii=False)


def _json_load(value: str | None) -> Any:
    return None if value is None else json.loads(value)


def _build_demo_dataset() -> tuple[list[Project], list[Run]]:
    source = Source(
        title="Selective EGFR L858R/T790M inhibitors with brain penetration",
        venue="J. Med. Chem.",
        year=2025,
        locator="PDF p.6 / Results",
        doi="10.0000/example.egfr.2025",
    )
    evidence = [
        Evidence(
            id="ev-001",
            claim="Lower molecular weight analogs are associated with higher CNS exposure, but experimental models are not directly comparable.",
            evidence_type="literature_fact",
            source=source,
            detail="The paper reports improved CNS exposure for smaller analogs and notes assay-specific limitations on page 6.",
            confidence=0.94,
            review_status="confirmed",
        ),
        Evidence(
            id="ev-002",
            claim="Candidate #2 was standardized with RDKit; MW 386.4 and LogP 2.1.",
            evidence_type="tool_calculation",
            detail="RDKit 2025.03 standardization output.",
            confidence=1.0,
            review_status="confirmed",
        ),
        Evidence(
            id="ev-003",
            claim="Candidate #2 BBB prediction is borderline and should not be treated as validated brain exposure.",
            evidence_type="model_prediction",
            detail="ADMET baseline v0.1 prediction; original PK data or experiments are still recommended.",
            confidence=0.64,
            review_status="needs_review",
        ),
        Evidence(
            id="ev-004",
            claim="The scaffold has known 3-step syntheses, but starting material availability and patent status are still unverified.",
            evidence_type="literature_fact",
            source=Source(
                title="Retrosynthesis at scale: RXN transformer review",
                venue="Chem. Sci.",
                year=2024,
                locator="Supporting Information",
            ),
            detail="The literature only records example syntheses and does not prove the route has been reproduced here.",
            confidence=0.82,
            review_status="needs_review",
        ),
    ]
    molecule = Molecule(
        id="mol-002",
        name="Candidate #2",
        smiles="c1ccc(NC(=O)...)c2nnn...",
        properties={"MW": "386.4", "LogP": "2.1", "BBB": "borderline", "SA": "2.4"},
        source_evidence_ids=["ev-001", "ev-002", "ev-003"],
    )
    tools = [
        ToolRun(
            id="tool-001",
            tool="semantic_search",
            status="succeeded",
            summary="23 documents",
            duration_seconds=4.2,
            version="adapter-0.1",
        ),
        ToolRun(
            id="tool-002",
            tool="evidence_extract",
            status="succeeded",
            summary="18 claims",
            duration_seconds=16.8,
            version="extractor-0.1",
        ),
        ToolRun(
            id="tool-003",
            tool="rdkit_standardize",
            status="succeeded",
            summary="6/7 molecules",
            duration_seconds=2.1,
            version="RDKit 2025.03",
        ),
        ToolRun(
            id="tool-004",
            tool="admet_predict",
            status="warning",
            summary="confidence below 0.70",
            duration_seconds=8.4,
            version="baseline-0.1",
        ),
    ]
    run = Run(
        id="run-2026-0715-04",
        project_id="project-egfr",
        title="BBB suppression evidence synthesis",
        question="Summarize evidence linking EGFR L858R/T790M, brain exposure, and synthesizability.",
        status="running",
        progress=76,
        current_step="Standardizing structures",
        created_at=datetime.now(UTC),
        evidence=evidence,
        molecules=[molecule],
        tool_runs=tools,
    )
    run_review = Run(
        id="run-2026-0714-02",
        project_id="project-egfr",
        title="EGFR 相关文献综述",
        question="汇总 EGFR L858R/T790M 相关文献的核心结论、争议与未解决问题。",
        status="succeeded",
        progress=100,
        current_step="导出完成",
        created_at=datetime.now(UTC),
        evidence=[
            Evidence(
                id="ev-r1",
                claim="EGFR L858R/T790M 双突变是第三代抑制剂的主要耐药机制之一。",
                evidence_type="literature_fact",
                source=Source(
                    title="Mechanisms of EGFR resistance",
                    venue="Nat. Rev. Cancer",
                    year=2024,
                    locator="p.3 / Intro",
                ),
                detail="综述指出双突变显著改变激酶构象，影响抑制剂结合。",
                confidence=0.9,
                review_status="confirmed",
            ),
            Evidence(
                id="ev-r2",
                claim="多数第三代抑制剂对 T790M 敏感，但对 C797S 等复合突变效力下降。",
                evidence_type="literature_fact",
                source=Source(
                    title="Third-generation EGFR inhibitors",
                    venue="J. Med. Chem.",
                    year=2025,
                    locator="p.11 / Discussion",
                ),
                detail="结合位点分析支持该结论，但需本地复核。",
                confidence=0.85,
                review_status="needs_review",
            ),
        ],
        molecules=[],
        tool_runs=[
            ToolRun(id="tool-r1", tool="semantic_search", status="succeeded", summary="41 documents", duration_seconds=5.1, version="adapter-0.1"),
            ToolRun(id="tool-r2", tool="evidence_extract", status="succeeded", summary="22 claims", duration_seconds=19.4, version="extractor-0.1"),
        ],
    )

    run_retro = Run(
        id="run-2026-0712-01",
        project_id="project-egfr",
        title="候选 #2 逆合成",
        question="为候选 #2 规划可合成、可专利规避的逆合成路线。",
        status="paused",
        progress=40,
        current_step="等待 ChemMCP 配置",
        created_at=datetime.now(UTC),
        evidence=[
            Evidence(
                id="ev-t1",
                claim="候选 #2 骨架可由已知 Suzuki 偶联合成，但起始物料可得性未验证。",
                evidence_type="literature_fact",
                source=Source(
                    title="Retrosynthesis at scale: RXN transformer review",
                    venue="Chem. Sci.",
                    year=2024,
                    locator="Supporting Information",
                ),
                detail="逆合成先例存在，需在本地复核库存与专利。",
                confidence=0.7,
                review_status="needs_review",
            ),
        ],
        molecules=[],
        tool_runs=[
            ToolRun(id="tool-t1", tool="semantic_search", status="succeeded", summary="12 documents", duration_seconds=3.6, version="adapter-0.1"),
            ToolRun(id="tool-t2", tool="rdkit_standardize", status="succeeded", summary="1 / 1 molecules", duration_seconds=1.1, version="RDKit 2025.03"),
        ],
    )

    project = Project(
        id="project-egfr",
        name="EGFR Inhibitor Program",
        description="EGFR L858R/T790M and BBB-focused research",
        run_count=3,
    )
    return [project], [run, run_review, run_retro]


class SQLiteStore:
    def __init__(self, db_path: Path | str = DEFAULT_DB_PATH) -> None:
        self.db_path = Path(db_path)
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._initialize()
        if not self._has_projects():
            self._seed_demo_data()

    def _connect(self) -> sqlite3.Connection:
        connection = sqlite3.connect(self.db_path)
        connection.row_factory = sqlite3.Row
        connection.execute("PRAGMA foreign_keys = ON")
        return connection

    def _initialize(self) -> None:
        with self._connect() as connection:
            connection.executescript(
                """
                CREATE TABLE IF NOT EXISTS projects (
                    id TEXT PRIMARY KEY,
                    name TEXT NOT NULL,
                    description TEXT NOT NULL,
                    run_count INTEGER NOT NULL
                );

                CREATE TABLE IF NOT EXISTS runs (
                    id TEXT PRIMARY KEY,
                    project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
                    title TEXT NOT NULL,
                    question TEXT NOT NULL,
                    status TEXT NOT NULL,
                    progress INTEGER NOT NULL,
                    current_step TEXT NOT NULL,
                    created_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS evidence (
                    id TEXT PRIMARY KEY,
                    run_id TEXT NOT NULL REFERENCES runs(id) ON DELETE CASCADE,
                    sort_order INTEGER NOT NULL,
                    claim TEXT NOT NULL,
                    evidence_type TEXT NOT NULL,
                    source_json TEXT,
                    detail TEXT NOT NULL,
                    confidence REAL,
                    review_status TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS molecules (
                    id TEXT PRIMARY KEY,
                    run_id TEXT NOT NULL REFERENCES runs(id) ON DELETE CASCADE,
                    sort_order INTEGER NOT NULL,
                    name TEXT NOT NULL,
                    smiles TEXT NOT NULL,
                    properties_json TEXT NOT NULL,
                    source_evidence_ids_json TEXT NOT NULL,
                    review_status TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS tool_runs (
                    id TEXT PRIMARY KEY,
                    run_id TEXT NOT NULL REFERENCES runs(id) ON DELETE CASCADE,
                    sort_order INTEGER NOT NULL,
                    tool TEXT NOT NULL,
                    status TEXT NOT NULL,
                    summary TEXT NOT NULL,
                    duration_seconds REAL NOT NULL,
                    version TEXT NOT NULL
                );
                """
            )

    def _has_projects(self) -> bool:
        with self._connect() as connection:
            row = connection.execute("SELECT 1 FROM projects LIMIT 1").fetchone()
        return row is not None

    def _seed_demo_data(self) -> None:
        projects, runs = _build_demo_dataset()
        for project in projects:
            self.save_project(project)
        for run in runs:
            self.save_run(run)

    def save_project(self, project: Project) -> None:
        with self._connect() as connection:
            connection.execute(
                """
                INSERT INTO projects (id, name, description, run_count)
                VALUES (?, ?, ?, ?)
                ON CONFLICT(id) DO UPDATE SET
                    name = excluded.name,
                    description = excluded.description,
                    run_count = excluded.run_count
                """,
                (project.id, project.name, project.description, project.run_count),
            )
            connection.commit()

    def save_run(self, run: Run) -> None:
        with self._connect() as connection:
            if connection.execute("SELECT 1 FROM projects WHERE id = ?", (run.project_id,)).fetchone() is None:
                raise ValueError(f"Project {run.project_id!r} does not exist")

            connection.execute(
                """
                INSERT INTO runs (id, project_id, title, question, status, progress, current_step, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(id) DO UPDATE SET
                    project_id = excluded.project_id,
                    title = excluded.title,
                    question = excluded.question,
                    status = excluded.status,
                    progress = excluded.progress,
                    current_step = excluded.current_step,
                    created_at = excluded.created_at
                """,
                (
                    run.id,
                    run.project_id,
                    run.title,
                    run.question,
                    run.status,
                    run.progress,
                    run.current_step,
                    run.created_at.isoformat(),
                ),
            )
            connection.execute("DELETE FROM evidence WHERE run_id = ?", (run.id,))
            connection.execute("DELETE FROM molecules WHERE run_id = ?", (run.id,))
            connection.execute("DELETE FROM tool_runs WHERE run_id = ?", (run.id,))
            for sort_order, item in enumerate(run.evidence):
                connection.execute(
                    """
                    INSERT INTO evidence (
                        id, run_id, sort_order, claim, evidence_type, source_json, detail, confidence, review_status
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        item.id,
                        run.id,
                        sort_order,
                        item.claim,
                        item.evidence_type,
                        None if item.source is None else _json_dump(item.source.model_dump(mode="json")),
                        item.detail,
                        item.confidence,
                        item.review_status,
                    ),
                )
            for sort_order, item in enumerate(run.molecules):
                connection.execute(
                    """
                    INSERT INTO molecules (
                        id, run_id, sort_order, name, smiles, properties_json, source_evidence_ids_json, review_status
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        item.id,
                        run.id,
                        sort_order,
                        item.name,
                        item.smiles,
                        _json_dump(item.properties),
                        _json_dump(item.source_evidence_ids),
                        item.review_status,
                    ),
                )
            for sort_order, item in enumerate(run.tool_runs):
                connection.execute(
                    """
                    INSERT INTO tool_runs (
                        id, run_id, sort_order, tool, status, summary, duration_seconds, version
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        item.id,
                        run.id,
                        sort_order,
                        item.tool,
                        item.status,
                        item.summary,
                        item.duration_seconds,
                        item.version,
                    ),
                )
            connection.commit()

    def get_project(self, project_id: str) -> Project | None:
        with self._connect() as connection:
            row = connection.execute("SELECT * FROM projects WHERE id = ?", (project_id,)).fetchone()
        if row is None:
            return None
        return Project.model_validate(dict(row))

    def list_projects(self) -> list[Project]:
        with self._connect() as connection:
            rows = connection.execute("SELECT * FROM projects ORDER BY id").fetchall()
        return [Project.model_validate(dict(row)) for row in rows]

    def _load_evidence(self, connection: sqlite3.Connection, run_id: str) -> list[Evidence]:
        rows = connection.execute(
            "SELECT * FROM evidence WHERE run_id = ? ORDER BY sort_order, id",
            (run_id,),
        ).fetchall()
        result: list[Evidence] = []
        for row in rows:
            source_data = _json_load(row["source_json"])
            result.append(
                Evidence(
                    id=row["id"],
                    claim=row["claim"],
                    evidence_type=row["evidence_type"],
                    source=None if source_data is None else Source.model_validate(source_data),
                    detail=row["detail"],
                    confidence=row["confidence"],
                    review_status=row["review_status"],
                )
            )
        return result

    def _load_molecules(self, connection: sqlite3.Connection, run_id: str) -> list[Molecule]:
        rows = connection.execute(
            "SELECT * FROM molecules WHERE run_id = ? ORDER BY sort_order, id",
            (run_id,),
        ).fetchall()
        result: list[Molecule] = []
        for row in rows:
            result.append(
                Molecule(
                    id=row["id"],
                    name=row["name"],
                    smiles=row["smiles"],
                    properties=_json_load(row["properties_json"]),
                    source_evidence_ids=_json_load(row["source_evidence_ids_json"]),
                    review_status=row["review_status"],
                )
            )
        return result

    def _load_tool_runs(self, connection: sqlite3.Connection, run_id: str) -> list[ToolRun]:
        rows = connection.execute(
            "SELECT * FROM tool_runs WHERE run_id = ? ORDER BY sort_order, id",
            (run_id,),
        ).fetchall()
        return [
            ToolRun(
                id=row["id"],
                tool=row["tool"],
                status=row["status"],
                summary=row["summary"],
                duration_seconds=row["duration_seconds"],
                version=row["version"],
            )
            for row in rows
        ]

    def _load_run(self, connection: sqlite3.Connection, row: sqlite3.Row) -> Run:
        return Run(
            id=row["id"],
            project_id=row["project_id"],
            title=row["title"],
            question=row["question"],
            status=row["status"],
            progress=row["progress"],
            current_step=row["current_step"],
            created_at=datetime.fromisoformat(row["created_at"]),
            evidence=self._load_evidence(connection, row["id"]),
            molecules=self._load_molecules(connection, row["id"]),
            tool_runs=self._load_tool_runs(connection, row["id"]),
        )

    def _list_runs(self, connection: sqlite3.Connection, project_id: str) -> list[Run]:
        rows = connection.execute(
            "SELECT * FROM runs WHERE project_id = ? ORDER BY created_at DESC, id DESC",
            (project_id,),
        ).fetchall()
        return [self._load_run(connection, row) for row in rows]

    def list_runs(self, project_id: str) -> list[Run]:
        with self._connect() as connection:
            return self._list_runs(connection, project_id)

    def _list_all_runs(self, connection: sqlite3.Connection) -> list[Run]:
        rows = connection.execute("SELECT * FROM runs ORDER BY created_at DESC, id DESC").fetchall()
        return [self._load_run(connection, row) for row in rows]

    def get_run(self, run_id: str) -> Run | None:
        with self._connect() as connection:
            row = connection.execute("SELECT * FROM runs WHERE id = ?", (run_id,)).fetchone()
            if row is None:
                return None
            return self._load_run(connection, row)

    @property
    def projects(self) -> dict[str, Project]:
        return {project.id: project for project in self.list_projects()}

    @property
    def runs(self) -> dict[str, Run]:
        with self._connect() as connection:
            return {run.id: run for run in self._list_all_runs(connection)}
