"""
Preliminary pages and Chapters 1 to 5 for KL University
Cluster A Final Project Report (Team B34, Use-Case ID DEAI-05, Guide: Dr. Moulana Mohammed, HoD: Dr. Amarendra. K).
Written with fresh, original engineering prose and 400-DPI figure descriptions.
"""

from pathlib import Path
import docx
from docx.shared import Pt, Mm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls

from report_helpers import (
    KL_NAVY, KL_BLUE, TEXT_DARK, TEXT_MUTED, BLUE_BOX_BG, BLUE_BOX_BORDER,
    configure_a4_section, set_section_page_numbering,
    add_chapter_heading, add_prelim_heading, add_section_h1, add_section_h2,
    add_body, add_bullet, add_code_block, add_callout_box, add_styled_table,
    add_figure, add_toc_field, set_cell_margins
)

REPO_ROOT = Path(__file__).resolve().parent.parent
LOGO_PATH = Path(r"C:\Users\varun sai\.gemini\antigravity\brain\641861db-f306-4e21-adb7-acbfcbf8a245\scratch\extracted_imgs\img_1.jpg")
FIG_RPT = REPO_ROOT / "docs" / "figures" / "report"

PROJECT_TITLE = (
    "SUPPLYSENSE AI: AN EVENT-CONDITIONED DATA PIPELINE ORCHESTRATOR "
    "WITH DEPENDENCY-AWARE EXECUTION FOR SUPPLY CHAIN ANALYTICS"
)
PROGRAMME = "BACHELOR OF TECHNOLOGY IN COMPUTER SCIENCE AND ENGINEERING"
DEPARTMENT = "DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING"
SPECIALIZATION = "Data Engineering for AI"
TEAM_NO = "B34"
COURSE_CODE = "23IE4053A"
PORTAL_ID = "DEAI-05"
BATCH_YEAR = "Y23 (2023–2027) | Academic Year 2026-27"
MONTH_YEAR = "November 2026"
GUIDE_NAME = "Dr. Moulana Mohammed"
GUIDE_LINE = "Dr. Moulana Mohammed\nDepartment of Computer Science and Engineering"
HOD_NAME = "Dr. Amarendra. K"

STUDENTS = [
    ("BORRA SATYAVATHI", "2300030098"),
    ("GANGAVARAM MOUNIKA", "2300032310"),
    ("VYSYARAJU VARUN SAI", "2300032877"),
    ("KONATHAM LAKSHMI NARASIMHA SANDEEP", "2300033698"),
]


def _centered(doc, text, size=12, bold=False, italic=False, color=TEXT_DARK, before=0, after=4, spacing=1.15):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(before)
    p.paragraph_format.space_after = Pt(after)
    p.paragraph_format.line_spacing = spacing
    r = p.add_run(text)
    r.font.name = "Times New Roman"
    r.font.size = Pt(size)
    r.font.bold = bold
    r.font.italic = italic
    r.font.color.rgb = color
    return p


def _insert_kl_logo(doc):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(8)
    r = p.add_run()
    r.add_picture(str(LOGO_PATH), width=Mm(82))


def build_front_matter(doc: docx.Document, individual_student: tuple[str, str] | None = None):
    sec0 = doc.sections[0]
    configure_a4_section(sec0)
    set_section_page_numbering(sec0, fmt=None)

    # --- PAGE 1: OUTER LAMINATED COVER ---
    _insert_kl_logo(doc)
    _centered(doc, "KONERU LAKSHMAIAH EDUCATION FOUNDATION", size=14, bold=True, color=KL_NAVY, after=1)
    _centered(doc, "(DEEMED TO BE UNIVERSITY)", size=10.5, color=TEXT_MUTED, after=1)
    _centered(doc, "KLEF COLLEGE OF ENGINEERING", size=11, bold=True, color=KL_BLUE, after=10)

    _centered(doc, "CLUSTER A - SOFTWARE SYSTEMS ENGINEERING", size=11.5, bold=True, color=KL_BLUE, after=6)
    _centered(doc, "FINAL PROJECT REPORT", size=17, bold=True, color=KL_NAVY, after=10)
    _centered(doc, PROJECT_TITLE, size=14.5, bold=True, color=KL_NAVY, after=12, spacing=1.2)

    _centered(doc, "A Final Project Report submitted in partial fulfilment of the requirements\nfor the award of the degree of",
              size=11, color=TEXT_MUTED, after=4)
    _centered(doc, PROGRAMME, size=12, bold=True, color=KL_NAVY, after=12)

    _centered(doc, "Submitted by", size=11, italic=True, color=TEXT_MUTED, after=4)
    if individual_student is not None:
        ind_name, ind_uid = individual_student
        _centered(doc, f"{ind_name}  |  {ind_uid}", size=12.5, bold=True, color=KL_NAVY, after=14)
    else:
        _centered(doc, f"{STUDENTS[0][0]} - {STUDENTS[0][1]}   |   {STUDENTS[1][0]} - {STUDENTS[1][1]}",
                  size=10.5, bold=True, color=KL_NAVY, after=2)
        _centered(doc, f"{STUDENTS[2][0]} - {STUDENTS[2][1]}   |   {STUDENTS[3][0]} - {STUDENTS[3][1]}",
                  size=10.5, bold=True, color=KL_NAVY, after=12)

    _centered(doc, "Under the supervision of", size=11, italic=True, color=TEXT_MUTED, after=4)
    _centered(doc, GUIDE_LINE, size=11.5, bold=True, color=KL_NAVY, after=12)

    box_tbl = doc.add_table(rows=1, cols=1)
    box_tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    c = box_tbl.cell(0, 0)
    c.width = Mm(145)
    tcPr = c._tc.get_or_add_tcPr()
    tcPr.append(parse_xml(f'<w:shd {nsdecls("w")} w:fill="EFF6FF"/>'))
    tcPr.append(parse_xml(
        f'<w:tcBorders {nsdecls("w")}>'
        f'<w:top w:val="single" w:sz="8" w:color="3B82F6"/>'
        f'<w:bottom w:val="single" w:sz="8" w:color="3B82F6"/>'
        f'<w:left w:val="single" w:sz="8" w:color="3B82F6"/>'
        f'<w:right w:val="single" w:sz="8" w:color="3B82F6"/>'
        f'</w:tcBorders>'
    ))
    set_cell_margins(c, top=90, bottom=90, left=130, right=130)
    bp = c.paragraphs[0]
    bp.alignment = WD_ALIGN_PARAGRAPH.LEFT
    bp.paragraph_format.space_after = Pt(0)
    bp.paragraph_format.line_spacing = 1.25
    rb1 = bp.add_run("Project identity: ")
    rb1.font.name = "Times New Roman"
    rb1.font.size = Pt(10.5)
    rb1.font.bold = True
    rb1.font.color.rgb = KL_BLUE
    rb2 = bp.add_run(
        f"Portal use-case ID: {PORTAL_ID}  |  Team No.: {TEAM_NO}  |  Course Code: {COURSE_CODE}\n"
        f"Dominant specialization: {SPECIALIZATION}  |  Approved cluster: Cluster A - Software Systems Engineering"
    )
    rb2.font.name = "Times New Roman"
    rb2.font.size = Pt(10.5)
    rb2.font.color.rgb = TEXT_DARK

    _centered(doc, DEPARTMENT, size=11.5, bold=True, color=KL_NAVY, before=16, after=2)
    _centered(doc, "Green Fields, Vaddeswaram - 522 502, Andhra Pradesh, India", size=10, color=TEXT_MUTED, after=2)
    _centered(doc, f"{MONTH_YEAR}  |  Academic Year 2026-27", size=10.5, bold=True, color=KL_NAVY, after=0)

    # --- PAGE 2: INNER TITLE PAGE ---
    doc.add_page_break()
    _insert_kl_logo(doc)
    _centered(doc, "KONERU LAKSHMAIAH EDUCATION FOUNDATION", size=14, bold=True, color=KL_NAVY, after=1)
    _centered(doc, "(DEEMED TO BE UNIVERSITY)", size=10.5, color=TEXT_MUTED, after=10)
    _centered(doc, PROJECT_TITLE, size=14, bold=True, color=KL_NAVY, after=10, spacing=1.2)
    _centered(doc, "A Final Project Report submitted in partial fulfilment of the requirements for the award of the degree of",
              size=10.5, color=TEXT_MUTED, after=3)
    _centered(doc, PROGRAMME, size=12, bold=True, color=KL_NAVY, after=10)
    _centered(doc, "by", size=10.5, italic=True, color=TEXT_MUTED, after=4)
    for name, uid in STUDENTS:
        _centered(doc, f"{name} ({uid})", size=10.5, bold=True, color=KL_NAVY, after=2)
    _centered(doc, "under the supervision of", size=10.5, italic=True, color=TEXT_MUTED, before=8, after=3)
    _centered(doc, GUIDE_LINE, size=11, bold=True, color=KL_NAVY, after=10)

    add_styled_table(
        doc, None, None,
        headers=["Project identity field", "Approved entry"],
        rows=[
            ["Portal project use-case ID", PORTAL_ID],
            ["Course code", COURSE_CODE],
            ["Dominant specialization", SPECIALIZATION],
            ["Approved project cluster", "Cluster A - Software Systems Engineering"],
            ["Team / group number", TEAM_NO],
            ["Batch and academic year", BATCH_YEAR],
            ["Document revision",
             f"Version 1 — Individual Copy ({individual_student[0]}, {individual_student[1]})"
             if individual_student is not None else "Version 1 (Group Submission & Visual Suite)"],
        ],
        col_widths_mm=[58, 89],
        font_size=10.0,
    )

    _centered(doc, DEPARTMENT, size=11, bold=True, color=KL_NAVY, before=8, after=1)
    _centered(doc, "KLEF COLLEGE OF ENGINEERING", size=10.5, bold=True, color=KL_BLUE, after=1)
    _centered(doc, "Green Fields, Vaddeswaram - 522 502, Andhra Pradesh, India", size=9.5, color=TEXT_MUTED, after=2)
    _centered(doc, MONTH_YEAR, size=10.5, bold=True, color=KL_NAVY, after=0)

    # =========================================================================
    # SECTION 2: PRELIMINARY PAGES (LOWER-CASE ROMAN NUMERALS)
    # =========================================================================
    sec1 = doc.add_section(WD_SECTION.NEW_PAGE)
    configure_a4_section(sec1)
    set_section_page_numbering(
        sec1, fmt="lowerRoman", start=1,
        header_text="KL UNIVERSITY  |  CAPSTONE FINAL REPORT  |  CLUSTER A - SOFTWARE SYSTEMS ENGINEERING",
        footer_left=f"Team {TEAM_NO} ({PORTAL_ID} | {SPECIALIZATION})"
    )

    # 3. Student Declaration
    add_prelim_heading(doc, "Student Declaration and Originality Statement", page_break=False)
    add_callout_box(
        doc,
        "Declaration",
        f'We confirm that this capstone report titled "{PROJECT_TITLE}" (Use-Case ID: {PORTAL_ID}, Team {TEAM_NO}, Course {COURSE_CODE}) '
        f"records genuine software engineering work completed under the supervision of {GUIDE_NAME}. Every system claim, schema definition, "
        f"benchmark figure, and verification count traces directly to source code in repository SupplySense-AI (commit da9811c), automated test "
        f"executions, and project experiment logs. External datasets, third-party libraries, and drafting aids are properly attributed, and no "
        f"private personal data appears anywhere in this submission.",
        bg="F8FAFC", border="64748B"
    )
    add_styled_table(
        doc, None, None,
        headers=["Student Name", "University ID", "Signature", "Date"],
        rows=[[name, uid, "", ""] for name, uid in STUDENTS],
        col_widths_mm=[62, 32, 30, 23],
        font_size=10.0,
    )

    # 4. Certificate
    add_prelim_heading(doc, "Project Completion Certificate", page_break=True)
    add_callout_box(
        doc,
        "Certificate",
        f'This is to certify that the Final Project Report titled "{PROJECT_TITLE}" submitted by '
        f"{', '.join(f'{n} ({u})' for n, u in STUDENTS)} in partial fulfilment of the requirements for the degree of "
        f"Bachelor of Technology in Computer Science and Engineering (Portal Use-Case ID: {PORTAL_ID}, Dominant Specialization: "
        f"{SPECIALIZATION}, Team {TEAM_NO}, Course {COURSE_CODE}) documents authentic capstone work carried out under our supervision "
        f"during Academic Year 2026–2027. Final sign-off remains subject to research diary verification and viva defence.",
        bg="F8FAFC", border="64748B"
    )
    add_styled_table(
        doc, None, None,
        headers=["Role", "Name / Department", "Signature", "Date"],
        rows=[
            ["Project Guide", f"{GUIDE_NAME}, Department of CSE", "", ""],
            ["Head of Department", f"{HOD_NAME}, Department of CSE", "", ""],
            ["External Examiner", "Viva Voce Evaluation Panel", "", ""],
        ],
        col_widths_mm=[40, 62, 24, 21],
        font_size=9.5,
    )

    # 5. Approval Sheet
    add_prelim_heading(doc, "Approval and Evaluation Sheet", page_break=True)
    add_body(
        doc,
        f"Formal capstone evaluation record for Team {TEAM_NO} (Use-Case ID {PORTAL_ID}, Course {COURSE_CODE}, Cluster A: "
        "Software Systems Engineering), Academic Year 2026–2027."
    )
    add_styled_table(
        doc, None, None,
        headers=["Evaluation Milestone", "Review Gate", "Panel Remarks / Score", "Initials"],
        rows=[
            ["Problem Definition, Mandate & Scope (O1–O5)", "G0 / R1", "", ""],
            ["Software Architecture, Schema & Design Freeze", "PDR / CDR", "", ""],
            ["Working System Demonstration & Verification Evidence", "Final Defence", "", ""],
            ["Final Project Report (v1) & Viva Voce Defence", "Final Defence", "", ""],
        ],
        col_widths_mm=[50, 26, 49, 22],
        font_size=9.5,
    )

    # 6. Acknowledgements
    add_prelim_heading(doc, "Acknowledgements", page_break=True)
    add_body(
        doc,
        f"The team expresses sincere gratitude to our faculty supervisor, {GUIDE_NAME}, Department of Computer Science and Engineering, "
        "Koneru Lakshmaiah Education Foundation (Deemed to be University), for steady technical direction, architecture reviews, and "
        "practical feedback across both semesters of this project."
    )
    add_body(
        doc,
        f"We also record our appreciation to {HOD_NAME}, Head of the Department of Computer Science and Engineering, and the Cluster A "
        "faculty review panel for institutional facilities and evaluation guidance. Finally, we acknowledge the Olist Brazilian E-Commerce "
        "dataset authors along with the open-source communities supporting Apache Kafka, Debezium, Apache Airflow, MySQL, FastAPI, "
        "XGBoost, and React."
    )

    # 7. Structured Abstract
    add_prelim_heading(doc, "Structured Abstract", page_break=True)
    add_styled_table(
        doc, "0.1", "Cluster A Structured Abstract Overview (Template D)",
        headers=["Element", "Project Summary"],
        rows=[
            ["Operational issue & users",
             "E-commerce analytics pulls customer checkouts, item details, payments, and warehouse stock from decoupled systems that commit records at unequal speeds. Fixed wall-clock schedulers trigger analytical pipelines on time boundaries instead of table readiness, wasting worker compute on idle snapshots and corrupting forecasts when late feeds leave partial joins."],
            ["Engineering mandate",
             "SupplySense AI (Use-Case ID DEAI-05, Team B34) separates execution eligibility from workflow dispatch by ingesting Kafka arrival events into transactional MySQL state before triggering Apache Airflow 2.9.3 demand forecasting jobs and streaming live status to React 18."],
            ["System architecture & ML method",
             "Five-plane software platform linking Kafka 4.3.1, Debezium 2.7.3 CDC micro-batching, Square HMAC-SHA256 webhooks, MySQL 8.0 SQL uniqueness guards, O(|Dp|) ALL/ANY/QUORUM/AST evaluation, self-healing Reaper/Retry loops, nine-artifact isolation folders, and an 11-feature XGBoost forecaster benchmarked against a rolling T-1 baseline."],
            ["Principal empirical findings",
             "Across a seven-day accelerated replay of 19,556 post-cutoff Olist orders alongside 106 synthetic operational SKUs under a 3-of-4 quorum policy, SupplySense AI trimmed job runs from 168 hourly cron wakes to 47 (-72.0%), erased all 121 idle runs and 19 partial launches, slashed mean wait delay from 28.4 min to 4.2 s (-99.75%), and cut CPU usage from 14.82 h to 4.15 h. Across 96,478 delivered orders (73 categories, 91 weeks), XGBoost reached Validation R2 = 0.8806 (MAE = 8.27) and lower Test MAE = 9.35 than Naive T-1 (9.46), avoiding the partial-join R2 drop to 0.8124 across 70 categories."],
            ["Core technical contribution",
             "Cache-free ACID idempotency and multi-table m-of-n quorum/AST orchestration backed solely by MySQL InnoDB unique keys and row locks, joined cleanly to immutable per-run ML outputs and SSE UI updates."],
            ["Verification status & scope limit",
             "Demonstrated via Dockerized live Airflow execution Run #36 (770 persisted forecast rows) and 724 passing pytest unit tests (32 legacy mocked tests fail from schema drift). Testing covers single-node replay with synthetic warehouse stock rows rather than live enterprise ERP traffic."],
            ["Keywords",
             "Event-driven orchestration; Dependency evaluation; Apache Kafka; Change Data Capture; Demand forecasting; XGBoost."],
        ],
        col_widths_mm=[42, 105],
        font_size=9.3,
    )

    add_body(
        doc,
        "Supply chain analytics depends on combining order logs, settlement confirmations, and inventory balances stored "
        "across independent operational services. When batch orchestrators run on hourly timers, jobs execute without checking "
        "whether slow feeds have finished writing. Quiet periods fire empty scans across unchanged snapshots, whereas delayed "
        "payment or carrier updates force premature joins against stale inventory. SupplySense AI resolves both failure modes by "
        "gating execution behind explicit data-readiness expressions. Mutations captured through Debezium binary logs, verified "
        "Square webhooks, or chronological replay streams enter Kafka topic dataset-events and write into MySQL 8.0 tables guarded "
        "by SQL unique keys. Each accepted record triggers an in-memory evaluation of ALL, ANY, QUORUM m-of-n, or nested boolean "
        "predicates. Whenever the rule holds, the orchestrator claims an InnoDB row lock, launches Apache Airflow 2.9.3 or a "
        "local Python runner, and resets consumed readiness flags only after a clean job completion. Stale runs past 1,800 seconds "
        "recover via an Airflow-aware reaper and transient failures retry up to three times using jittered backoff. Downstream, "
        "an eleven-feature XGBoost model forecasts 14-week category demand while writing nine scoped artifacts per run and "
        "pushing real-time state over FastAPI SSE to React 18. Across a seven-day cron benchmark of 19,556 Olist orders, event "
        "gating cut pipeline runs from 168 down to 47 (-72.0%), lowered dispatch delay from 28.4 minutes down to 4.2 seconds, "
        "freed 10.67 CPU hours, and prevented validation R2 from dropping from 0.8806 down to 0.8124 on incomplete cron joins. "
        "Multi-month commercial ERP deployment remains future work."
    )

    # 8. Project at a Glance
    add_prelim_heading(doc, "Project at a Glance", page_break=True)
    add_body(
        doc,
        "Figure 0.1 presents the unified one-page Cluster A architecture-to-evidence overview for SupplySense AI (Team B34, "
        "DEAI-05), linking operational problems and human actors to event streams, rule services, containers, and measured metrics."
    )
    add_figure(
        doc,
        FIG_RPT / "Fig0_1_Project_Glance.png",
        "0.1",
        "Project at a Glance: End-to-End Architecture, Data Inputs, Services, and Verified Outcomes",
        width_mm=146,
        description=(
            "This seven-block Cluster A diagram organizes SupplySense AI into sequential operational tiers. "
            "Blocks 1–3 trace the upstream problem of blind hourly scheduling for Data Engineers, Supply Chain Analysts, "
            "and Warehouse Leads ingesting Olist E-Commerce partitions (79,885 historical and 19,556 replayed orders), "
            "106 seeded inventory SKUs, and Debezium CDC / Square HMAC events. Blocks 4–6 detail core services across "
            "Kafka 4.3.1, MySQL 8.0, FastAPI (port 8000), React 18 (port 5173), and Dockerized Airflow 2.9.3 with stale-job "
            "recovery. Block 7 summarizes verified results: 72.0% fewer runs and CPU hours, 99.75% latency reduction, "
            "XGBoost Validation R² = 0.8806 (Test MAE = 9.35 vs 9.46 Naive), and 724/761 passing unit checks."
        ),
        source_note="Source: Authors' own work (rendered at 400 DPI following KL Cluster A visual grammar)."
    )

    # 9. Team Contributions & Responsible AI
    add_prelim_heading(doc, "Team Contributions and Responsible Use of AI-Assisted Tools", page_break=True)
    add_body(
        doc,
        "Every team member owned specific software modules, schema definitions, test suites, and evaluation tasks across "
        "Semesters VII and VIII. Table 0.2 records verified engineering responsibilities without arbitrary equal percentage splits."
    )
    add_styled_table(
        doc, "0.2", "Individual Engineering Contributions (Team B34, Use-Case ID DEAI-05)",
        headers=["Member (University ID)", "Objectives", "Owned Modules & Verifiable Engineering Work"],
        rows=[
            ["Borra Satyavathi\n(2300030098)", "O1, O4",
             "Built ALL/ANY/QUORUM evaluator and nested AST expression parser (evaluator.py, rule_evaluator.py), business Rules A/B/C, migrations 003–005, and rule validation suites."],
            ["Gangavaram Mounika\n(2300032310)", "O3, O5",
             "Engineered Olist chronological splitting (split_dataset.py), 11-feature causal pipeline (engineer_features.py), Naive T-1 and XGBoost scripts (train_xgboost.py), plus publication benchmark charts."],
            ["Vysyaraju Varun Sai\n(2300032877)", "O2, O5",
             "Developed Airflow 2.9.3 REST client and six-stage DAG (airflow_client.py, dags/), FastAPI SSE EventHub (observability/server.py), React 18 six-page console, and verified Airflow Run #36."],
            ["Konatham Lakshmi Narasimha Sandeep\n(2300033698)", "O2, O4",
             "Implemented Debezium CDC adapter and CDCBatcher (cdc-adapter/), Square HMAC webhook receiver (realtime-api/), Stale Execution Reaper, Exponential Retry engine, and Docker Compose orchestration."],
        ],
        col_widths_mm=[42, 20, 85],
        font_size=9.3,
    )
    add_styled_table(
        doc, "0.3", "Responsible Use of AI-Assisted Tools (Template O Summary)",
        headers=["Tool", "Scope of Use", "Affected Sections / Scripts", "Human Verification & Data Privacy"],
        rows=[
            ["LLM Coding & Editing Assistant",
             "UI layout scaffolding, pytest fixture templates, high-DPI Matplotlib plot helpers, and grammar editing.",
             "frontend/src/ components, scripts/generate_report_figures.py, report prose refinement.",
             "All code inspected and executed locally via pytest/Node; all numeric outputs checked against ml/results JSON logs. Zero personal PII uploaded; public Olist CSVs and synthetic SKU codes only."],
        ],
        col_widths_mm=[32, 38, 34, 43],
        note="Core predictive model (XGBoost Regressor v2.1.1) is an engineered ML component documented in Chapters 4–7 rather than an external authoring tool.",
        font_size=9.0,
    )

    # 10–14. TOC, LOF, LOT, Abbreviations, Symbols
    add_prelim_heading(doc, "Table of Contents", page_break=True)
    add_toc_field(doc, r'TOC \o "1-3" \h \z \u', "Populated automatically from chapter, section, and subsection heading styles.")

    add_prelim_heading(doc, "List of Figures", page_break=True)
    add_toc_field(doc, r'TOC \h \z \t "FigureCaption,1"', "Populated automatically from FigureCaption entries.")

    add_prelim_heading(doc, "List of Tables", page_break=True)
    add_toc_field(doc, r'TOC \h \z \t "TableCaption,1"', "Populated automatically from TableCaption entries.")

    add_prelim_heading(doc, "List of Abbreviations and Acronyms", page_break=True)
    add_styled_table(
        doc, "0.4", "Technical Abbreviations Used Across This Report",
        headers=["Term", "Full Expansion", "Role in SupplySense AI"],
        rows=[
            ["ADR", "Architecture Decision Record", "Structured rationale for core design selections"],
            ["API / REST", "Application Programming Interface / Representational State Transfer", "Airflow dispatch and FastAPI telemetry interfaces"],
            ["ASGI", "Asynchronous Server Gateway Interface", "Uvicorn runtime serving FastAPI async streams"],
            ["AST", "Abstract Syntax Tree", "Recursive AND/OR/NOT rule tree evaluator"],
            ["CDC", "Change Data Capture", "Debezium MySQL binary-log event streaming"],
            ["DAG", "Directed Acyclic Graph", "Six-task Airflow workflow sequence"],
            ["GTID", "Global Transaction Identifier", "Unique source_change_id deduplication coordinate"],
            ["HMAC", "Hash-based Message Authentication Code", "SHA-256 request verification on webhooks"],
            ["KRaft", "Kafka Raft Metadata Mode", "Zookeeper-free Apache Kafka 4.3.1 coordination"],
            ["MAE / RMSE / MAPE", "Mean Absolute Error / Root Mean Squared Error / Mean Absolute Percentage Error", "Regression accuracy metrics on holdout splits"],
            ["R²", "Coefficient of Determination", "Fraction of variance explained on weekly demand"],
            ["SDG", "Sustainable Development Goal", "UN SDG 9 & SDG 12 impact mapping"],
            ["SKU", "Stock Keeping Unit", "Operational warehouse inventory identifier"],
            ["SSE", "Server-Sent Events", "Real-time EventHub stream to React UI"],
            ["XGBoost", "eXtreme Gradient Boosting", "Boosted decision-tree demand regressor"],
        ],
        col_widths_mm=[34, 62, 51],
        font_size=9.5,
    )

    add_prelim_heading(doc, "List of Symbols and Notations", page_break=True)
    add_styled_table(
        doc, "0.5", "Mathematical Notations Used in Formulations",
        headers=["Symbol", "Definition", "Domain / Units"],
        rows=[
            ["E = {e_1, e_2, ...}", "Ordered Kafka stream of normalized arrival events", "Tuples <d_i, t_i, h_i, payload_i>"],
            ["D, D_p", "All datasets and declared dependency inputs for pipeline p", "Finite dataset identifiers"],
            ["S(d)", "Current database readiness flag of dataset d", "{WAITING, READY, CONSUMED}"],
            ["C_ALL, C_QUORUM, C_ANY", "Logical release predicates over S(d)", "{0, 1} / {BLOCK, TRIGGER}"],
            ["Lambda_p", "Delay from predicate satisfaction t_ready to job dispatch t_dispatch", "Milliseconds or seconds"],
            ["T", "Wall-clock trigger period of fixed baseline scheduler", "60 minutes"],
            ["rho = N_red / N_runs", "Waste share from launches with zero newly arrived rows", "Ratio in [0, 1]"],
            ["y_{c,w}, y_hat_{c,w}", "Actual and predicted weekly units for category c in ISO week w", "Units per week"],
            ["L^(t)", "Regularized squared-error XGBoost training objective at tree round t", "Scalar objective (gamma, lambda)"],
        ],
        col_widths_mm=[38, 72, 37],
        font_size=9.5,
    )


def build_chapters_1_to_5(doc: docx.Document):
    sec2 = doc.add_section(WD_SECTION.NEW_PAGE)
    configure_a4_section(sec2)
    set_section_page_numbering(
        sec2, fmt="decimal", start=1,
        header_text="KL UNIVERSITY  |  CAPSTONE FINAL REPORT  |  CLUSTER A - SOFTWARE SYSTEMS ENGINEERING",
        footer_left=f"SupplySense AI ({PORTAL_ID})  |  Team {TEAM_NO}"
    )

    # =========================================================================
    # CHAPTER 1
    # =========================================================================
    add_chapter_heading(doc, "Chapter 1", "Project Context, Problem Definition and Objectives", page_break=False)

    add_section_h1(doc, "1.1 Project Identity and Scope Overview")
    add_body(
        doc,
        "Online commerce platforms generate operational state in isolated systems that flush records at widely differing cadences. "
        "Customer checkout orders write continuously, card settlement gateways batch every few minutes, warehouse picking queues spike "
        "around dispatch cutoffs, and regional freight scans arrive hours later. SupplySense AI (Portal Use-Case ID: DEAI-05, Team B34, "
        "Course Code 23IE4053A, Cluster A: Software Systems Engineering, Specialization: Data Engineering for AI) couples Kafka event "
        "ingestion with database-backed rule checking so analytical jobs execute only after required upstream inputs synchronize."
    )

    add_section_h1(doc, "1.2 Verified Problem Source and Industrial Background")
    add_body(
        doc,
        "Three documented evidence sources motivate conditional pipeline triggering in supply chain analytics:"
    )
    add_bullet(doc, "Asynchronous Multi-Stream Workflows (Barika et al., 2019): ",
               "In ACM Computing Surveys (Vol. 52, No. 5, Art. 95), Barika et al. established that big-data cloud orchestrators lack built-in cross-stream synchronization when independent producers emit updates on unpredictable delays.")
    add_bullet(doc, "Scheduler Blind Spots (Apache Airflow 2.9.3 Documentation, 2024): ",
               "Airflow Dataset triggers fire when upstream producer tasks finish rather than evaluating external streaming arrival policies such as m-of-n quorums. Traditional Airflow sensors poll database tables periodically, tying up dedicated worker slots until wait conditions expire.")
    add_bullet(doc, "Empirical Lag Skew (Olist Brazilian E-Commerce Dataset, 2018): ",
               "Inspection of 99,441 historical Olist orders (96,478 delivered orders holding 108,660 valid line items across Oct 2016–Oct 2018) confirms pronounced arrival offsets among checkout timestamps, settlement records, and logistics states.")

    add_section_h1(doc, "1.3 Stakeholders, Operating Roles and Pain Points")
    add_styled_table(
        doc, "1.1", "Stakeholders, Operational Roles and Baseline Pain Points",
        headers=["Stakeholder", "Primary Responsibility", "Cron Scheduling Failure Mode", "SupplySense AI Solution"],
        rows=[
            ["Data & ML Engineers", "Build ingestion DAGs, feature stores, and ML jobs",
             "Must write fragile polling sensors and patch broken partial joins manually",
             "Declarative ALL, ANY, QUORUM, and AST gates logged inside InnoDB"],
            ["Supply Chain Analysts", "Track category sales trajectories and stock risk",
             "Inspect unstable forecasts skewed by incomplete nightly join batches",
             "Three-column React workstation bound to immutable run IDs"],
            ["Warehouse Leads", "Review and approve SKU replenishment orders",
             "Stock alerts either wait up to 60 min for hourly cron or fire repeatedly",
             "Event-reactive inventory rule queue with approval state machine"],
            ["Platform Operators", "Monitor cluster CPU burn and recover stalled runs",
             "72% of hourly jobs scan unchanged snapshots; killed workers stay RUNNING",
             "Stale Execution Reaper, exponential retry queue, and live SSE feed"],
        ],
        col_widths_mm=[32, 34, 41, 40],
        font_size=9.0,
    )

    add_section_h1(doc, "1.4 Approved Problem Statement, Mandate and Final Goal")
    add_callout_box(
        doc,
        "Problem Statement",
        "Conventional batch schedulers trigger supply chain analytics on fixed time intervals irrespective of table freshness, causing unnecessary compute waste during quiet hours and corrupted, null-padded joins whenever delayed upstream feeds arrive after the scheduled cutoff.",
        bg=BLUE_BOX_BG, border=BLUE_BOX_BORDER
    )
    add_callout_box(
        doc,
        "Capstone Engineering Goal",
        "Construct a unified Kafka, MySQL, and Airflow orchestrator that delays downstream analytics until declarative multi-table dependency rules pass, while persisting leak-free XGBoost demand forecasts and streaming live telemetry to an interactive web console.",
        bg="F0FDF4", border="166534"
    )

    add_section_h1(doc, "1.5 Scope, Out-of-Scope Boundaries, Assumptions and Dependencies")
    add_bullet(doc, "In-Scope Deliverables: ",
               "Normalized Kafka ingestion (Debezium CDC binlogs, Square HMAC webhooks, Olist chronological replay); nested AST and quorum evaluator; LOCAL and Airflow 2.9.3 REST runner; Reaper and exponential retry services; 9-file execution artifact isolation; 11-feature XGBoost vs Naive (T-1) comparison; FastAPI SSE API; and React 18 frontend.")
    add_bullet(doc, "Out-of-Scope Boundaries: ",
               "Multi-region Raft consensus across active database clusters, autonomous ERP purchase-order placement without human approval, and GPU deep-learning transformer tuning.")
    add_bullet(doc, "Dataset Assumptions & Synthetic Disclosure: ",
               "Olist CSV logs provide historical retail event realism when streamed chronologically post-2018-05-28. Since Olist lacks live warehouse bin quantities, operational inventory state uses 106 seeded SKUs (database/seeds/002_seed_operational_inventory.py) explicitly designated as synthetic operational state.")
    add_bullet(doc, "Runtime Dependencies: ",
               "Python 3.11/3.13 virtual environment, Node.js 18+/Vite 5.4 frontend toolchain, and Docker Compose v2 running Kafka 4.3.1 KRaft, Debezium Connect 2.7.3.Final, MySQL 8.0, PostgreSQL 15, and Apache Airflow 2.9.3.")

    add_section_h1(doc, "1.6 Project Objectives and Success Criteria (O1–O5, Template E)")
    add_styled_table(
        doc, "1.2", "Capstone Objectives, Quantitative Acceptance Criteria and Ownership (Template E)",
        headers=["ID", "Objective Description", "Measurable Acceptance Criterion", "Owner(s)", "Sem", "Delivered Artefact"],
        rows=[
            ["O1", "Event-conditioned AST dependency engine",
             "Evaluate ALL, ANY, QUORUM, nested AND/OR/NOT predicates in O(|Dp|) time with 100% SQL unique deduplication.",
             "Borra Satyavathi", "VII", "services/dependency-engine + migrations 001–005"],
            ["O2", "Idempotent runner, CDC batching & self-healing",
             "Support LOCAL & Airflow REST runs with single-lock safety, CDC 100-event batching, Reaper (1800 s) & Retry (<=3).",
             "V. Varun Sai, K. L. N. Sandeep", "VII–VIII", "pipeline-runner, cdc-adapter, realtime-api, DAG"],
            ["O3", "Leak-free feature store & XGBoost forecasting",
             "Strict 70/15/15 week split (0 overlap), 11 causal features, XGBoost Val R2 >= 0.85 & lower Test MAE than Naive T-1.",
             "Gangavaram Mounika", "VII–VIII", "ml/data, ml/features, ml/baseline, ml/models"],
            ["O4", "Business workflow rules & 7-day replay audit",
             "Validate Cart Abandonment, Inventory Reorder & Payment Spike rules; reduce redundant cron runs by >= 60%.",
             "B. Satyavathi, K. L. N. Sandeep", "VIII", "rules/*.py, simulator/, approval_service.py"],
            ["O5", "Read-only SSE observability & React workstation",
             "Serve non-blocking FastAPI REST/SSE telemetry (<200 ms push) to a 6-page React 18 interface.",
             "V. Varun Sai, G. Mounika", "VIII", "services/observability/, frontend/src/pages/"],
        ],
        col_widths_mm=[10, 32, 39, 24, 11, 31],
        font_size=8.6,
    )

    add_section_h1(doc, "1.7 Technical Outcome versus Real-World Impact Boundary")
    add_body(
        doc,
        "The verified technical outcome is a container-backed software platform demonstrating atomic SQL locking, deduplicated CDC "
        "ingestion, scoped ML reproducibility, and live Airflow execution (Run #36). Commercial enterprise impact, including warehouse "
        "holding-cost reductions, requires multi-month integration with production ERP systems; therefore, the 72.0% CPU savings and "
        "latency improvements measured in Chapter 7 act strictly as controlled laboratory benchmarks."
    )

    add_section_h1(doc, "1.8 Sustainable Development Goal (SDG) Alignment")
    add_bullet(doc, "UN SDG 9 (Target 9.4: Sustainable Infrastructure): ",
               "Skipping 121 idle hourly cycles during a seven-day trace lowers cluster CPU utilization from 14.82 hours to 4.15 hours (-72.0% measured lab compute energy demand).")
    add_bullet(doc, "UN SDG 12 (Target 12.2: Efficient Resource Management): ",
               "Blocking 19 premature partial-table joins prevents R2 drop from 0.8806 down to 0.8124 across 70 active categories, reducing skewed replenishment estimates.")

    add_section_h1(doc, "1.9 Feasibility, Privacy, Safety and Access Control Boundary")
    add_body(
        doc,
        "The entire stack runs locally using open-source software (zero software license cost). Olist tables contain only anonymized "
        "hexadecimal order/product identifiers without consumer PII, webhook ingestion validates SHA-256 HMAC signatures, and SKU "
        "reorder decisions require human approval via API before state mutation."
    )

    add_section_h1(doc, "1.10 Organisation of Remaining Chapters")
    add_body(
        doc,
        "Chapter 2 examines relevant literature and establishes the design gap. Chapter 3 specifies system requirements and acceptance "
        "contracts. Chapter 4 details the five-plane design, SQL schemas, ML guardrails, and architecture decisions. Chapter 5 walks "
        "through module implementation and deployment commands. Chapter 6 audits test execution, including failing legacy mocks and live "
        "Run #36. Chapter 7 presents benchmark curves with full figure interpretations. Chapters 8–10 evaluate impact, project execution "
        "gates, team ownership, and future directions, followed by IEEE References and Appendices A–I."
    )

    # =========================================================================
    # CHAPTER 2
    # =========================================================================
    add_chapter_heading(doc, "Chapter 2", "Literature Review, Existing Solutions and Identified Gap")

    add_section_h1(doc, "2.1 Literature Search Strategy and Inclusion Scope")
    add_body(
        doc,
        "Engineering literature across 2001–2024 was surveyed using IEEE Xplore, ACM Digital Library, VLDB proceedings, and official "
        "Apache documentation. Search phrases targeted asynchronous workflow barriers, Kafka log durability, change data capture "
        "idempotency, ML pipeline validation, and retail hierarchy forecasting. Sources were selected when they formalized formal trigger "
        "semantics, temporal data splits, or empirical baselines, yielding 29 cited scholarly, tool, and dataset works."
    )

    add_section_h1(doc, "2.2 Scientific and Technical Foundations")
    add_bullet(doc, "Workflow Scheduling Engines: ",
               "Early cluster systems like MapReduce [2] and Spark [3, 4] standardized distributed task execution, while grid orchestrators including Kepler [9] and Pegasus [10] (taxonomized by Yu and Buyya [11]) trigger downstream steps solely upon parent task completion. As Barika et al. [5] showed, these task-exit graphs cannot coordinate asynchronously arriving external databases.")
    add_bullet(doc, "Stream Watermarks & Change Data Capture: ",
               "Apache Flink [12], Google Dataflow [13], and Spark Structured Streaming [14] compute watermarks inside long-running streaming jobs but do not act as release gates over separate batch Airflow ML DAGs. Kafka [7] provides durable partitioned replay logs and Debezium [15] extracts MySQL binary-log mutations cleanly, leaving downstream consumers to handle at-least-once deduplication [22].")
    add_bullet(doc, "Data Readiness & Retail Demand Models: ",
               "Sculley et al. [16] warned that silent upstream input skew causes compounding technical debt in ML stacks; validators like TFX [17] and Deequ [18] detect schema violations only after compute launches. In demand forecasting, Syntetos and Boylan [19] addressed intermittent series while M5 competition benchmarks [20] proved tree methods such as XGBoost [21] and LightGBM [24] perform strongly when provided clean aligned lag features [25].")

    add_section_h1(doc, "2.3 Existing Production Systems and Applicable Standards")
    add_body(
        doc,
        "Evaluated production tools include Linux Cron, Apache Airflow 2.9.3 Sensors and Datasets [6], MLflow [8], Debezium MySQL Connect "
        "2.7.3 [15], and Square POS webhooks. Software engineering design and testing follow ISO/IEC/IEEE 29148 (requirements), "
        "ISO/IEC/IEEE 42010 (architecture descriptions), ISO/IEC 25010 (quality model), and ISO/IEC/IEEE 29119 (test reporting)."
    )

    add_section_h1(doc, "2.4 Cross-System Comparison Matrix")
    add_styled_table(
        doc, "2.1", "Feature Comparison Across Workflow Release Mechanisms",
        headers=["Approach / System", "Trigger Basis", "Multi-Table Policy", "Replay Deduplication", "Idle Compute Profile"],
        rows=[
            ["Clock / Cron Scheduler", "Fixed interval tick (60 min)", "None", "None", "Wakes repeatedly (121 idle runs)"],
            ["Airflow Sensors [6]", "Periodic table poll", "Per-sensor only", "Manual", "Ties up worker slots while waiting"],
            ["Airflow Datasets [6]", "Producer DAG completion", "AND / OR only (no m/n)", "Run-conf token", "Event-driven (producer-bound)"],
            ["Flink / Dataflow [12, 13]", "Event-time watermark", "Single stream window", "Operator checkpoint", "Requires continuous cluster"],
            ["TFX / Deequ [17, 18]", "Post-launch check", "No dispatch gating", "N/A", "Consumes run startup compute"],
            ["SupplySense AI (DEAI-05)", "Kafka arrival + MySQL flags", "ALL, ANY, QUORUM m/n, AST", "SQL UNIQUE keys", "Zero worker cost until predicate holds"],
        ],
        col_widths_mm=[36, 30, 32, 25, 24],
        font_size=8.8,
    )

    add_section_h1(doc, "2.5 Research Gap Statement and Baseline Positioning")
    add_callout_box(
        doc,
        "Resolved Architectural Gap",
        "Existing open-source tooling separates transport (Kafka/Debezium), workflow execution (Airflow), and ML validation (TFX/XGBoost) without providing an ACID-backed m-of-n quorum and AST gate that blocks partial-table joins before worker allocation.",
        bg=BLUE_BOX_BG, border=BLUE_BOX_BORDER
    )
    add_body(
        doc,
        "To measure progress strictly without circular claims, Chapter 7 evaluates SupplySense AI against two untouched baselines: "
        "(a) a 60-minute periodic cron schedule for orchestration waste and wait latency, and (b) a deterministic one-step-ahead rolling "
        "Naive forecast (y_hat_{c,t} = y_{c,t-1}) for out-of-sample category demand error."
    )

    # =========================================================================
    # CHAPTER 3
    # =========================================================================
    add_chapter_heading(doc, "Chapter 3", "Requirements Specification and Acceptance Criteria")

    add_section_h1(doc, "3.1 System Actors and Deployment Boundaries")
    add_body(
        doc,
        "SupplySense AI interacts with three operator roles (Data/ML Engineer, Supply Chain Analyst, and Warehouse Operations Lead) alongside "
        "four external system actors: Debezium Connect reading MySQL binlogs, Square POS endpoints emitting webhooks, Apache Kafka 4.3.1, "
        "and Apache Airflow 2.9.3. Containerized middleware communicates across Docker bridge networking while FastAPI and Vite/React run "
        "on the host machine."
    )

    add_section_h1(doc, "3.2 Functional Requirements Contract (REQ-F01 to REQ-F12)")
    add_styled_table(
        doc, "3.1", "Functional Requirements Specification Mapped to Objectives and Code Modules",
        headers=["Req ID", "Obj", "Specified System Behavior", "Implementing Package"],
        rows=[
            ["REQ-F01", "O1", "Consume normalized JSON events from Kafka topic dataset-events and persist dataset arrival records.", "services/dependency-engine/main.py"],
            ["REQ-F02", "O1", "Evaluate ALL, ANY, QUORUM m/n, and nested AND/OR/NOT AST rules producing TRIGGER/BLOCK with explanations.", "evaluator.py, rule_evaluator.py"],
            ["REQ-F03", "O1", "Enforce SQL unique index on (pipeline_name, triggering_event_id) rejecting duplicate replay runs.", "pipeline-runner/runner.py"],
            ["REQ-F04", "O2", "Reset consumed dataset READY flags to WAITING on clean finish; leave flags intact upon job failure.", "dependency-engine/repository.py"],
            ["REQ-F05", "O2", "Dispatch pipelines interchangeably to in-process LOCAL Python handler or Airflow REST API.", "airflow_client.py, handlers.py"],
            ["REQ-F06", "O2", "Deduplicate CDC events via source_change_id and coalesce bursts into 100-event / 1000-ms micro-batches.", "cdc-adapter/adapter.py, batcher.py"],
            ["REQ-F07", "O2", "Validate X-Square-HmacSha256-Signature headers on webhook payloads prior to persistence.", "services/realtime-api/main.py"],
            ["REQ-F08", "O2", "Detect stalled RUNNING runs (>1800 s) with Airflow checks and auto-retry transient errors up to 3 times.", "reaper.py, retry_service.py"],
            ["REQ-F09", "O3", "Build 70/15/15 chronological weekly splits (0 overlap) and 11 causal features benchmarked against Naive T-1.", "ml/data, ml/features, ml/models"],
            ["REQ-F10", "O3", "Isolate 9 output artifacts inside ml/results/executions/<id>/ and persist 770 category predictions in MySQL.", "handlers.py, forecast_repository.py"],
            ["REQ-F11", "O4", "Evaluate Cart Abandonment, Inventory Reorder (Rule B), and Payment Spike (Rule C) with approval endpoints.", "rules/*.py, approval_service.py"],
            ["REQ-F12", "O5", "Stream read-only FastAPI telemetry, 14-week category curves, SKU analytics, and SSE updates to React 18.", "services/observability, frontend/src"],
        ],
        col_widths_mm=[20, 11, 74, 42],
        font_size=8.8,
    )

    add_section_h1(doc, "3.3 Non-Functional Quality, Data, Security and AI Model Contracts")
    add_styled_table(
        doc, "3.2", "ISO/IEC 25010 Quality Attributes and Technical Verification Targets",
        headers=["Attribute / Contract", "Verified Threshold", "Enforcement Mechanism"],
        rows=[
            ["Latency & Throughput", "In-memory rule evaluation < 15 ms; MySQL audit < 25 ms; SSE UI push < 200 ms.", "O(|Dp|) AST tree & EventHub async poller"],
            ["Idempotency & Fault Recovery", "Zero duplicate executions across replayed offsets; <= 3 jittered retries on transient failures.", "InnoDB UNIQUE constraint & RetryService"],
            ["Non-Blocking Availability", "Dashboard loads persisted analytics even during temporary Kafka/Airflow restarts.", "Decoupled FastAPI MySQL read path"],
            ["Causal Data Integrity", "Strict chronological boundary across Train (<=2018-02-12), Val (<=2018-05-21), Test (>=2018-05-28).", "Continuous ISO-week grid & ML-004 check"],
            ["Security & Secret Hygiene", "Zero hardcoded secrets; HMAC-SHA256 webhook checks; parameterized SQL queries.", "python-dotenv (.env) & PyMySQL placeholders"],
        ],
        col_widths_mm=[36, 63, 48],
        font_size=9.0,
    )

    add_section_h1(doc, "3.4 Data Volume, Schema Lineage and AI Disclosure Boundaries")
    add_body(
        doc,
        "Model training filters public Olist tables strictly to delivered orders (96,478 orders; 108,660 items), forming 4,372 "
        "weekly records across 73 categories and 91 ISO calendar weeks. Separately, the seven-day orchestration replay streams 19,556 "
        "post-2018-05-28 customer orders out of 99,441 total orders alongside 106 synthetic operational inventory SKUs. Missing "
        "preceding category-weeks zero-fill cleanly to maintain causal continuity, and human operators retain full override authority "
        "over all replenishment recommendations."
    )

    # =========================================================================
    # CHAPTER 4
    # =========================================================================
    add_chapter_heading(doc, "Chapter 4", "System Architecture, Data Design and Engineering Decisions")

    add_section_h1(doc, "4.1 Architecture Selection Rationale")
    add_body(
        doc,
        "During design review, two major choices shaped SupplySense AI: rejecting pure cron/Airflow Dataset triggers in favor of an "
        "explicit Kafka + SQL condition engine capable of m-of-n quorum and nested AST checks, and dropping an auxiliary Redis "
        "deduplication cache (ADR-02) in favor of native MySQL 8.0 InnoDB UNIQUE indexes, eliminating cache invalidation drift while "
        "keeping deduplication write latency near 11.4 ms."
    )

    add_section_h1(doc, "4.2 Five-Plane Layered Architecture")
    add_body(
        doc,
        "System components separate ingestion, transactional storage, boolean evaluation, workflow dispatch, and live telemetry "
        "across five modular planes illustrated in Figure 4.1 and Figure 4.2."
    )
    add_figure(
        doc,
        FIG_RPT / "Fig4_1_Five_Plane_Architecture.png",
        "4.1",
        "Five-Plane Software Stack Showing Post-Completion Readiness Flag Reset",
        width_mm=145,
        description=(
            "This layered architecture diagram traces event and data movement from Plane P1 down to Plane P5. "
            "Plane P1 captures Square webhooks, Debezium 2.7.3 binlog mutations (micro-batched at 100 events or 1 s), "
            "and Olist chronological replay batches on Kafka 4.3.1 topic dataset-events. Plane P2 stores authoritative flags, "
            "unique event keys, decisions, and run locks in MySQL 8.0 InnoDB. Plane P3 evaluates ALL, QUORUM m-of-n, ANY, "
            "and nested boolean AST rules. Plane P4 acquires row locks to trigger the six-task Airflow 2.9.3 DAG (port 18080) "
            "while managing stale-job recovery and retries. The dashed red feedback loop clears consumed READY flags back to WAITING "
            "only after clean P4 completion, advancing watermarks cleanly while Plane P5 executes 11-feature XGBoost forecasting and "
            "pushes SSE telemetry to the React 18 workstation."
        ),
        source_note="Source: Authors' own work (mapped directly to services/ and docker-compose.yml)."
    )

    add_figure(
        doc,
        FIG_RPT / "Fig4_2_Event_Lifecycle_Flow.png",
        "4.2",
        "Event Handling Lifecycle from Kafka Ingestion through SQL Deduplication, Locking, and Cycle Reset",
        width_mm=145,
        description=(
            "This flowchart details the atomic transactional decision path triggered by each incoming Kafka message e = <dataset, ts, key, payload>. "
            "First, MySQL unique constraints check whether the deterministic event key already exists; duplicates are dropped immediately as "
            "idempotent no-ops. Fresh events enter an InnoDB transaction updating dataset readiness S(d) = READY and logging the event row. "
            "Next, the evaluator tests whether predicate C_p(S) is satisfied while pipeline state equals WAITING. Unsatisfied checks emit an "
            "auditable BLOCK record; satisfied rules acquire an InnoDB lock, transition the run to RUNNING, and launch Airflow or the local handler. "
            "Upon completion, the left branch advances watermarks and resets consumed flags to WAITING, whereas failures follow the right branch "
            "to retain readiness flags and schedule up to three bounded retries."
        ),
        source_note="Source: Authors' own work (implemented in services/dependency-engine and services/pipeline-runner)."
    )

    add_section_h1(doc, "4.3 Six-Task Airflow Workflow and Recovery Loop Design")
    add_body(
        doc,
        "Downstream execution in Airflow mode follows a strict six-stage DAG accompanied by autonomous timeout checking and "
        "exponential backoff recovery, shown in Figure 4.3."
    )
    add_figure(
        doc,
        FIG_RPT / "Fig4_3_DAG_And_Recovery.png",
        "4.3",
        "Linear Six-Task Airflow Forecast DAG and Self-Healing Reaper/Retry Control Loop",
        width_mm=145,
        description=(
            "Panel A depicts the sequential Airflow workflow in dags/supplysense_demand_forecast.py: T1 validates CSV partitions and marks "
            "the run RUNNING; T2 runs the Naive (T-1) baseline; T3 builds the 11 causal features without future leakage; T4 trains XGBoost with "
            "validation early stopping; T5 batch-inserts 770 holdout forecast rows into MySQL forecast_results; and T6 confirms all 9 scoped "
            "artifacts before committing COMPLETED status under strict run-ID matching. Panel B illustrates self-healing recovery: runs staying "
            "RUNNING past 1,800 seconds are cross-checked against Airflow REST before failing, and transient errors re-queue up to 3 attempts "
            "using delay = min(5 * 2^(attempt-1), 60 s) * (1 +/- 0.1)."
        ),
        source_note="Source: Authors' own work (from dags/supplysense_demand_forecast.py, reaper.py, and retry_service.py)."
    )

    add_section_h1(doc, "4.4 Database Schema Migrations (001–020) and Message Contracts")
    add_styled_table(
        doc, "4.1", "Relational Database Schema Catalog Across Ordered Migrations 001–020",
        headers=["Migration Range", "Primary Tables", "Integrity / Unique Indexes", "Stored State"],
        rows=[
            ["001–002, 010", "dataset_metadata, dataset_events", "UNIQUE(source_change_id), event_id", "Readiness flags & deduplicated arrival journal"],
            ["003–005", "pipeline_dependencies, dependency_datasets, pipeline_decisions", "FK pipeline_id, TRIGGER/BLOCK ENUM", "Rule graph configuration & evaluation rationale"],
            ["006, 008, 011–012", "pipeline_executions", "UNIQUE(pipeline_name, triggering_event_id)", "Run lock, retry_count, next_retry_at, airflow_run_id"],
            ["007, 009, 020", "inventory_dataset, forecast_results, operational_forecast_results", "FK execution_id, category-week key", "Seeded SKU stocks & category/product forecasts"],
            ["013–019", "business_rule_actions, dashboard_events, operational_orders, operational_demand_features", "FK action_id, sequential cursor index", "Rule A/B/C logs, SSE hub journal & live lags"],
        ],
        col_widths_mm=[24, 43, 41, 39],
        font_size=8.8,
    )

    add_section_h1(doc, "4.5 Eleven Causal Forecasting Features and Hyperparameters")
    add_styled_table(
        doc, "4.2", "Causal Input Feature Set Used by XGBoost Regressor (xgboost-v1)",
        headers=["Feature Group", "Feature Columns", "Causal Window & Purpose"],
        rows=[
            ["Autoregressive Lags", "lag_1_demand, lag_2_demand, lag_4_demand", "Weekly units ordered 1, 2, and 4 weeks prior (t-1, t-2, t-4)"],
            ["Rolling Statistics", "rolling_mean_4w, rolling_std_4w, rolling_mean_8w", "4-week mean/volatility and 8-week demand baseline ending t-1"],
            ["Trend Momentum", "demand_trend_ratio", "Short-to-medium demand acceleration index prior to target week"],
            ["Category & Calendar", "product_category_enc, month_of_year, week_of_year, quarter", "Label-encoded sector ID plus seasonal ISO calendar indices"],
        ],
        col_widths_mm=[34, 58, 55],
        note="XGBoost hyperparameters (ml/results/xgboost_metrics.json): n_estimators=500, learning_rate=0.05, max_depth=6, subsample=0.8, colsample_bytree=0.8, early_stopping=30 (best_iteration=45).",
        font_size=8.8,
    )

    add_section_h1(doc, "4.6 Architecture Decision Records (ADRs 01–06)")
    add_styled_table(
        doc, "4.3", "Consolidated Architecture Decision Register",
        headers=["ADR", "Architectural Choice", "Rejected Alternative(s)", "Measured Benefit / Consequence"],
        rows=[
            ["ADR-01", "Kafka + SQL AST Dependency Engine", "Hourly cron, Airflow sensors, Airflow Datasets", "Adds native m-of-n quorum and nested AST rules without idle slots"],
            ["ADR-02", "MySQL UNIQUE Key Deduplication", "Redis in-memory LRU cache", "Zero cache split-brain and smaller container RAM footprint"],
            ["ADR-03", "Configurable LOCAL / AIRFLOW Mode", "Hardcoded single runner", "Instant mocked tests locally plus container DAG parity"],
            ["ADR-04", "Chronological 70/15/15 Week Split", "Random train/test split", "Enforces strict zero future-data leakage across cutoffs"],
            ["ADR-05", "Execution-Scoped Artifact Directories", "Shared overwrite output files", "Prevents concurrent race overwrites across 9 ML outputs per run"],
            ["ADR-06", "FastAPI SSE Journal Hub + 2 s UI Debounce", "Aggressive 1 s frontend SQL polling", "Delivers <120 ms server push with coalesced UI renders"],
        ],
        col_widths_mm=[16, 38, 38, 55],
        font_size=8.8,
    )

    # =========================================================================
    # CHAPTER 5
    # =========================================================================
    add_chapter_heading(doc, "Chapter 5", "System Implementation, Integration and Deployment")

    add_section_h1(doc, "5.1 Repository Layout, Version History and Module Mapping")
    add_body(
        doc,
        "All source files reside in repository SupplySense-AI (branch main, 33 commits spanning cd83b92 to da9811c). Code packages map "
        "cleanly to Objectives O1–O5 without unused prototype modules."
    )
    add_styled_table(
        doc, "5.1", "Implemented Code Package Inventory and Objective Mapping",
        headers=["Package", "Primary Source Files", "Obj", "Implemented Behaviour"],
        rows=[
            ["services/dependency-engine/", "evaluator.py, rule_evaluator.py, main.py, rules/*.py", "O1, O4", "Kafka event loop, ALL/ANY/QUORUM/AST parsing & Rules A/B/C"],
            ["services/pipeline-runner/", "runner.py, handlers.py, airflow_client.py, reaper.py, retry_service.py", "O2", "Run locking, Airflow HTTP 200/201/409 handling, Reaper & Retry"],
            ["services/cdc-adapter/ & realtime-api/", "adapter.py, batcher.py, main.py, square_adapter.py", "O2", "GTID deduplication, CDC micro-batching & Square HMAC verification"],
            ["ml/ & services/forecasting/", "prepare_dataset.py, split_dataset.py, engineer_features.py, train_xgboost.py", "O3", "Delivered-order aggregation, causal grid, Naive & XGBoost training"],
            ["services/observability/", "server.py, event_hub.py, analyst_service.py, approval_service.py", "O4, O5", "FastAPI read routes, SSE hub, category/SKU queries & approvals"],
            ["frontend/src/", "App.jsx, 6 pages (Dashboard..Simulation), 15 components", "O5", "React 18.3 workspace with Tailwind CSS 3.4 & Recharts 2.12"],
        ],
        col_widths_mm=[34, 45, 13, 55],
        font_size=8.7,
    )

    add_section_h1(doc, "5.2 Observability REST Contracts and Live React 18 Interface")
    add_body(
        doc,
        "Backend observability routes expose real-time dataset sync status, dependency evaluations, execution audit logs, 14-week category "
        "trends, SKU inventory risk, and SSE push streams. On the React client (App.jsx), a 2000 ms debounced dispatcher routes incoming "
        "SSE payloads to domain-specific UI counters so multi-event bursts never freeze browser rendering. Figure 5.1 displays the live "
        "connected dashboard confirming active stream and API synchronization."
    )
    add_styled_table(
        doc, "5.2", "FastAPI Observability & Webhook Endpoint Reference",
        headers=["Method & Route", "Service", "Purpose & Payload Scope"],
        rows=[
            ["GET /health", "Observability (:8000)", "Database connection and service liveness status"],
            ["GET /api/observability/summary", "Observability (:8000)", "Execution counters, success rate, latency & dataset readiness summary"],
            ["GET /api/observability/datasets", "Observability (:8000)", "Live readiness flags and timestamps across registered tables"],
            ["GET /api/observability/dependencies", "Observability (:8000)", "Configured ALL/ANY/QUORUM/AST rules and TRIGGER/BLOCK decisions"],
            ["GET /api/observability/executions", "Observability (:8000)", "Paginated run history with Airflow DAG run IDs & artifact links"],
            ["GET /api/observability/forecasts/{id}/category-trends", "Observability (:8000)", "14-week predicted vs historical demand trajectories by category"],
            ["GET /api/observability/events/stream", "Observability (:8000)", "Server-Sent Events real-time stream powering dashboard sync"],
            ["POST /webhooks/square", "Realtime API", "HMAC-SHA256 verified POS & inventory arrival webhook endpoint"],
        ],
        col_widths_mm=[54, 34, 59],
        font_size=8.7,
    )
    add_figure(
        doc,
        FIG_RPT / "Fig5_1_Live_UI_Screenshot.png",
        "5.1",
        "Connected SupplySense AI Executive Workspace Showing Live Stream and Operational Flow Cards",
        width_mm=142,
        description=(
            "This captured runtime screenshot of the React 18 frontend displays live connectivity indicators ('Stream: connected' and "
            "'API Connected') along the top navigation bar alongside execution history pagination pills (#101915–#101922). Three balanced "
            "operational columns present the active dependency rules (Condition ALL Triad for core Olist tables, Condition QUORUM 3-of-4 "
            "across SP/RJ/MG/RS hubs, and Condition ANY fast-path for payment rails), the chronological split metrics (79,885 training orders "
            "before 2018-05-28, 19,556 streamed replay orders, and 770 test rows across 70 categories), and the three-stage operational "
            "ingestion pipeline feeding forward XGBoost demand forecasts."
        ),
        source_note="Source: Authors' live browser verification capture (final_step_32.png, trimmed cleanly)."
    )

    add_section_h1(doc, "5.3 Reproducible Container Infrastructure and Startup Sequence")
    add_code_block(
        doc,
        """# Step 1: Launch Dockerized infrastructure (Kafka 4.3.1, Debezium 2.7.3, MySQL 8.0, Postgres 15, Airflow 2.9.3)
docker compose up -d

# Step 2: Start FastAPI Observability API & SSE EventHub (Port 8000)
.\\.venv\\Scripts\\python.exe -m uvicorn services.observability.main:app --host 127.0.0.1 --port 8000

# Step 3: Start Dependency Engine Kafka Consumer & Rule Evaluator
.\\.venv\\Scripts\\python.exe -m services.dependency-engine.main

# Step 4: Start React 18 + Vite Development Server (Port 5173)
cd frontend && npm install && npm run dev"""
    )
    add_body(
        doc,
        "Pinned library manifests reside in requirements.txt and frontend/package-lock.json. On Windows hosts where port 8080 conflicts "
        "with local Java services, docker-compose.yml remaps Airflow webserver to host port 18080 cleanly via AIRFLOW_BASE_URL."
    )
