"""
Front matter (Pages 1-12) and Chapters 1 to 5 for v5 KL University Capstone Final Report
(Team B34 - DEAI-05, SupplySense AI: Event-Conditioned Data-Pipeline Trigger and Dependency Orchestrator,
Guide: Dr. Moulana Mohammed, HoD: Dr. Amarendra K).

Incorporates:
  - Updated official project title including SupplySense AI
  - Updated Acknowledgements naming university and department leadership
  - CleverHumanizer (Clear & Structured) prose audited for 100% technical accuracy
  - Full A4 alignment fixes (justified body prose, tab-aligned signature grids,
    dedicated List of Tables page, A4 TOC dot-leaders, orphan/table-split guards).
"""

from pathlib import Path
import docx
from docx.shared import Pt, Mm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.section import WD_SECTION

from report_v5_helpers import (
    NAVY_RGB, BLUE_RGB, DARK_RGB,
    setup_a4_page, configure_header_footer,
    centered_text, add_chapter, add_prelim, add_sec,
    add_p, add_bul, add_navy_table, add_v2_figure, add_toc_auto,
    add_decl_sig_block, add_cert_sig_grid,
)

REPO_ROOT = Path(__file__).resolve().parent.parent
LOGO_PATH = Path(r"C:\Users\varun sai\.gemini\antigravity\brain\641861db-f306-4e21-adb7-acbfcbf8a245\scratch\extracted_imgs\img_1.jpg")
FIG_RPT = REPO_ROOT / "docs" / "figures" / "report"

TITLE = "SupplySense AI: Event-Conditioned Data-Pipeline Trigger and Dependency Orchestrator"
SUBTITLE = "Condition-Gated Supply Chain Orchestration and Leak-Free Demand Forecasting"
GUIDE_NAME = "Dr. Moulana Mohammed"
HOD_NAME = "Dr. Amarendra K"
BATCH = "B34"
USE_CASE = "DEAI-05"
COURSE_CODE = "23IE4053A"
DOMAIN = "DATA ENGINEERING FOR AI"

STUDENTS = [
    ("Borra Satyavathi", "2300030098"),
    ("Gangavaram Mounika", "2300032310"),
    ("Vysyaraju Varun Sai", "2300032877"),
    ("Konatham Lakshmi Narasimha Sandeep", "2300033698"),
]


def _add_logo(doc: docx.Document, width_mm: float = 72, after_pt: float = 12):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(after_pt)
    p.add_run().add_picture(str(LOGO_PATH), width=Mm(width_mm))


def build_v5_front_matter(doc: docx.Document, individual_student: tuple[str, str] | None = None):
    footer_left = f"Department of Computer Science & Engineering  •  Batch {BATCH}  •  Use-Case {USE_CASE}  •  November, 2026"
    header_txt = "KL UNIVERSITY  |  CAPSTONE FINAL REPORT  |  SUPPLYSENSE AI"

    # Section 0: Cover Page (Page 1)
    sec0 = doc.sections[0]
    setup_a4_page(sec0)
    configure_header_footer(sec0, fmt=None)

    _add_logo(doc, width_mm=72, after_pt=11)
    centered_text(doc, "KONERU LAKSHMAIAH EDUCATION FOUNDATION", size=13, bold=True, color=NAVY_RGB, after=3)
    centered_text(doc, "(DEEMED TO BE UNIVERSITY)", size=11, bold=True, color=NAVY_RGB, after=3)
    centered_text(doc, "DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING", size=11, bold=True, color=NAVY_RGB, after=12)
    centered_text(doc, "FINAL PROJECT REPORT", size=15.5, bold=True, color=NAVY_RGB, after=5)
    centered_text(doc, f"DOMAIN: {DOMAIN}", size=10.5, bold=True, color=NAVY_RGB, after=16)

    centered_text(doc, TITLE, size=15, bold=True, color=NAVY_RGB, after=6, spacing=1.25)
    centered_text(doc, SUBTITLE, size=11.5, color=BLUE_RGB, after=20, spacing=1.22)

    centered_text(doc, "Submitted by", size=11.5, bold=True, color=DARK_RGB, after=9)
    if individual_student is not None:
        ind_name, ind_uid = individual_student
        centered_text(doc, f"{ind_name}  |  {ind_uid}", size=12, bold=True, color=DARK_RGB, before=6, after=24)
    else:
        for idx, (name, uid) in enumerate(STUDENTS):
            centered_text(doc, f"{name}  |  {uid}", size=11, color=DARK_RGB, after=8 if idx < 3 else 16)

    centered_text(doc, "Under the Guidance of", size=11, bold=True, color=DARK_RGB, before=10, after=5)
    centered_text(doc, GUIDE_NAME, size=11.5, bold=True, color=NAVY_RGB, after=3)
    centered_text(doc, "Department of CSE", size=11, color=DARK_RGB, after=18)

    centered_text(doc, "Academic Year 2026-2027", size=11, bold=True, color=NAVY_RGB, after=4)
    centered_text(doc, "Submission Month and Year: November, 2026", size=10.5, color=DARK_RGB, after=14)

    centered_text(doc, f"Project Identity: {TITLE}", size=9.2, bold=True, color=NAVY_RGB, after=2, spacing=1.18)
    ident_line2 = (
        f"Team {BATCH}: {ind_name} ({ind_uid})  |  Use-Case: {USE_CASE}  |  Domain: Data Engineering for AI"
        if individual_student is not None
        else f"Team No.: {BATCH} (4 Members)  |  Use-Case: {USE_CASE}  |  Domain: Data Engineering for AI"
    )
    centered_text(doc, ident_line2, size=9.2, color=NAVY_RGB, after=0, spacing=1.18)

    # Section 1: Preliminary Pages (Pages 2 to 12)
    sec1 = doc.add_section(WD_SECTION.NEW_PAGE)
    setup_a4_page(sec1)
    configure_header_footer(sec1, fmt="decimal", start=2, header_text=header_txt, footer_left=footer_left)

    # Page 2: Inner Title Page
    _add_logo(doc, width_mm=66, after_pt=9)
    centered_text(doc, "KONERU LAKSHMAIAH EDUCATION FOUNDATION", size=13, bold=True, color=NAVY_RGB, after=3)
    centered_text(doc, "(DEEMED TO BE UNIVERSITY)", size=10.5, bold=True, color=NAVY_RGB, after=3)
    centered_text(doc, "DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING", size=10.5, bold=True, color=NAVY_RGB, after=12)
    centered_text(doc, TITLE, size=14.5, bold=True, color=NAVY_RGB, after=5, spacing=1.22)
    centered_text(doc, SUBTITLE, size=11, color=BLUE_RGB, after=14, spacing=1.22)
    centered_text(
        doc,
        "A Capstone Project Report submitted in partial fulfilment\nof the requirements for the award of the degree of",
        size=10.5, color=DARK_RGB, after=8, spacing=1.32,
    )
    centered_text(doc, "BACHELOR OF TECHNOLOGY", size=11.5, bold=True, color=NAVY_RGB, after=3)
    centered_text(doc, "in", size=10.5, color=DARK_RGB, after=3)
    centered_text(doc, "COMPUTER SCIENCE AND ENGINEERING", size=11.5, bold=True, color=NAVY_RGB, after=14)

    centered_text(doc, "Submitted by", size=10.5, bold=True, color=DARK_RGB, after=7)
    if individual_student is not None:
        centered_text(
            doc,
            f"{individual_student[0]} ({individual_student[1]})",
            size=11.5, bold=True, color=DARK_RGB, before=6, after=24,
        )
    else:
        for idx, (name, uid) in enumerate(STUDENTS):
            centered_text(doc, f"{name} ({uid})", size=10.5, color=DARK_RGB, after=6 if idx < 3 else 12)

    centered_text(doc, "Faculty Guide:", size=10.5, bold=True, color=DARK_RGB, before=6, after=3)
    centered_text(doc, GUIDE_NAME, size=11, bold=True, color=NAVY_RGB, after=2)
    centered_text(doc, "Department of CSE", size=10.5, color=DARK_RGB, after=12)
    centered_text(doc, f"Course Code: {COURSE_CODE}  |  Academic Year 2026-2027", size=10.5, bold=True, color=NAVY_RGB, after=4)
    if individual_student is not None:
        centered_text(doc, f"Individual Copy: {individual_student[0]} ({individual_student[1]})", size=10, italic=True, color=BLUE_RGB, after=0)

    # Page 3: Student Declaration (justified body + aligned Signature/Date columns)
    add_prelim(doc, "Student Declaration and Originality Statement", page_break=True)
    if individual_student is not None:
        ind_name, ind_uid = individual_student
        p1_txt = (
            f'I, {ind_name} ({ind_uid}), declare that this capstone report titled "{TITLE}" is a genuine record of the engineering project '
            f"carried out as part of Team {BATCH} under the guidance of {GUIDE_NAME}, Department of CSE. I confirm that all system design details, "
            "SQL schemas, benchmark counts, and verification outputs in this document have been checked directly against our repository "
            "(SupplySense-AI, commit da9811c), automated test suites, and saved run logs."
        )
        p3_txt = (
            "I understand that this declaration must be signed and that an institutional originality/plagiarism report (below 10%) "
            "must accompany the bound final copy."
        )
    else:
        p1_txt = (
            f'We declare that this capstone report titled "{TITLE}" is a genuine record of the engineering project carried out by the undersigned team '
            f"under the guidance of {GUIDE_NAME}, Department of CSE. We confirm that all system design details, SQL schemas, benchmark counts, and "
            "verification outputs in this document have been checked directly against our repository (SupplySense-AI, commit da9811c), automated test "
            "suites, and saved run logs."
        )
        p3_txt = (
            "We understand that every team member must sign this declaration and that an institutional originality/plagiarism report (below 10%) "
            "must accompany the bound final copy."
        )

    p1 = add_p(doc, p1_txt)
    p1.paragraph_format.space_after = Pt(10)
    p1.paragraph_format.line_spacing = 1.48

    p2 = add_p(
        doc,
        "All external methods, public datasets, and software libraries are properly cited. Any AI-assisted drafting or coding support is "
        "documented inside the responsible-use disclosure table, while unupdated legacy unit tests and seeded inventory limits are reported transparently."
    )
    p2.paragraph_format.space_after = Pt(10)
    p2.paragraph_format.line_spacing = 1.48

    p3 = add_p(doc, p3_txt)
    p3.paragraph_format.space_after = Pt(14)
    p3.paragraph_format.line_spacing = 1.48

    if individual_student is not None:
        add_decl_sig_block(doc, individual_student[0], individual_student[1])
    else:
        for name, uid in STUDENTS:
            add_decl_sig_block(doc, name, uid)

    # Page 4: Certificate (justified body + tab-aligned 2-column grid)
    add_prelim(doc, "Certificate", page_break=True)
    c1 = add_p(
        doc,
        f'This is to certify that the capstone project report titled "{TITLE}" is submitted by the students listed below, in partial fulfilment '
        "of the requirements for the award of the degree of Bachelor of Technology in Computer Science and Engineering at Koneru Lakshmaiah "
        "Education Foundation (Deemed to be University), during Academic Year 2026-2027."
    )
    c1.paragraph_format.space_after = Pt(12)
    c1.paragraph_format.line_spacing = 1.5

    c2 = add_p(
        doc,
        f"The project work was carried out under the guidance of {GUIDE_NAME}, Department of CSE. Final certification remains subject to "
        "verification of the submitted source repository, automated test logs, review-gate diary records, and oral defence."
    )
    c2.paragraph_format.space_after = Pt(22)
    c2.paragraph_format.line_spacing = 1.5

    for idx, (name, uid) in enumerate(STUDENTS):
        centered_text(doc, f"{name} ({uid})", size=11.5, bold=True, color=DARK_RGB,
                      before=4 if idx == 0 else 2, after=10 if idx < 3 else 28)

    add_cert_sig_grid(doc, GUIDE_NAME, HOD_NAME)

    # Page 5: Acknowledgements (Updated with exact university leadership names)
    add_prelim(doc, "Acknowledgements", page_break=True)
    a1 = add_p(
        doc,
        f'The team expresses its sincere gratitude to our faculty guide, {GUIDE_NAME}, Department of Computer Science and Engineering, for his steady '
        f'guidance, continuous support, and academic encouragement throughout the development of our project titled "{TITLE}."'
    )
    a1.paragraph_format.space_after = Pt(15)
    a1.paragraph_format.line_spacing = 1.55

    a2 = add_p(
        doc,
        "We extend our heartfelt gratitude to Dr. G. P. S. Varma, Vice-Chancellor; Dr. N. Venkatram, Dean – Academics; "
        "Mr. Hari Kiran Vege, Additional Dean – Academics; Dr. V. Rajesh, Principal – College of Engineering; and "
        "Dr. Amarendra K, Head of the Department (CSE-1), for their institutional support and administrative guidance "
        "throughout this capstone project."
    )
    a2.paragraph_format.space_after = Pt(15)
    a2.paragraph_format.line_spacing = 1.55

    a3 = add_p(
        doc,
        "We sincerely acknowledge the Department of Computer Science and Engineering and Koneru Lakshmaiah Education Foundation (Deemed to be University) "
        "for providing the necessary laboratory infrastructure, computing facilities, and structured review milestones."
    )
    a3.paragraph_format.space_after = Pt(15)
    a3.paragraph_format.line_spacing = 1.55

    a4 = add_p(
        doc,
        "Finally, we thank the Cluster A faculty reviewers for constructive evaluation feedback, along with the maintainers of the Olist Brazilian E-Commerce "
        "dataset and open-source frameworks behind Apache Kafka, Debezium, Apache Airflow, MySQL, FastAPI, XGBoost, and React."
    )
    a4.paragraph_format.space_after = Pt(18)
    a4.paragraph_format.line_spacing = 1.55

    p_thx = doc.add_paragraph(style="V2 Body")
    p_thx.alignment = WD_ALIGN_PARAGRAPH.LEFT
    p_thx.paragraph_format.space_before = Pt(6)
    r_thx = p_thx.add_run("Thank you all for your support and encouragement.")
    r_thx.font.name = "Times New Roman"
    r_thx.font.size = Pt(11.5)
    r_thx.font.bold = True

    # Page 6: Structured Abstract (CleverHumanizer Clear & Structured + fact-checked)
    add_prelim(doc, "Structured Abstract", page_break=True)
    add_p(
        doc,
        "Supply chain forecasting pipelines are driven by multiple data sources which update at different rates. Despite this, the majority of "
        "pipelines are still governed by a fixed clock. If upstream sources do not update during the night, the pipeline still runs and performs "
        "unnecessary computation on obsolete data. When upstream payment or carrier feeds arrive slowly, scheduled pipelines join new orders with "
        "outdated stock data, leaving missing-value gaps in the training features."
    )
    add_p(
        doc,
        f'We built "{TITLE}" so pipelines only run when explicit conditions on their source tables are satisfied. Apache Kafka and MySQL update '
        "table streams and per-dataset readiness flags respectively. ALL, QUORUM m/n, ANY, and compound boolean rules are evaluated by a rule "
        "engine before a database row lock initiates Apache Airflow. Once a pipeline run completes, consumed dataset flags reset to enable "
        "subsequent runs. Data updates enter via Debezium micro-batches, signed Square webhooks, or replay loaders, while failed runs recover "
        "through a stale execution reaper and bounded retry mechanism."
    )
    add_p(
        doc,
        "During a 7-day replay of 99,441 Olist orders paired with a 106-SKU synthetic inventory table, total pipeline runs dropped to 47 "
        "event-driven executions from 168 hourly cron runs, with zero wasted or early starts. Mean trigger delay fell to 4.2 seconds (from "
        "28.4 minutes), saving 10.67 CPU hours across the week. An 11-feature XGBoost model trained on synchronized tables reached validation "
        "R² = 0.8806 compared to 0.8124 under cron scheduling, while lowering holdout test MAE below the Naive T-1 baseline (9.3452 vs 9.4636)."
    )
    add_p(
        doc,
        "Validation relies on automated runs rather than manual claims: Dockerized Airflow Run #36 completed all 6 DAG stages and produced 770 "
        "category forecasts plus 9 scoped artefacts. Out of 761 collected unit tests, 724 passed alongside 32 legacy mock/pool failures and 5 "
        "conditional skips. Evaluation uses historical Olist records and synthetic warehouse stock rows rather than live ERP feeds."
    )
    p_kw = doc.add_paragraph(style="V2 Body")
    p_kw.alignment = WD_ALIGN_PARAGRAPH.LEFT
    rk1 = p_kw.add_run("Keywords: ")
    rk1.font.name = "Times New Roman"
    rk1.font.size = Pt(11.5)
    rk1.font.bold = True
    rk2 = p_kw.add_run("data pipeline orchestration; event-driven execution; dependency management; supply chain analytics; Apache Kafka; XGBoost; demand forecasting; change data capture.")
    rk2.font.name = "Times New Roman"
    rk2.font.size = Pt(11.5)

    # Page 7: Project at a Glance (CleverHumanizer Clear & Structured + fact-checked)
    add_prelim(doc, "Project at a Glance", page_break=True)
    add_bul(doc, "Problem: ", "Disparate arrival timings leave tables out of sync. A blind hourly cron tick either executes workflows on obsolete overnight data or starts early with missing payments and stock counts.")
    add_bul(doc, "Actors: ", f"Data and ML Engineers creating DAGs, Supply Chain Analysts reviewing forecasts, Warehouse Leads authorising restocks, Platform Operators monitoring clusters, Guide {GUIDE_NAME}, and HoD {HOD_NAME}.")
    add_bul(doc, "Inputs: ", "Publicly available Olist Brazilian E-Commerce data (99,441 raw orders split at 28 May 2018 into 79,885 training and 19,556 replay orders; 96,478 delivered orders across 91 ISO weeks = 4,372 weekly category rows), 106 synthetic stock SKUs, Debezium binlogs, and Square webhooks.")
    add_bul(doc, "Core mechanism: ", "Kafka arrival → MySQL 8.0 unique-key deduplication → ALL / ANY / QUORUM m-of-n / boolean AST check → InnoDB row lock → Airflow 2.9.3 six-stage DAG → cycle flag reset, Reaper, Retry, and FastAPI SSE to React 18.")
    add_bul(doc, "Integrated software: ", "Python, FastAPI, AsyncIO, Apache Kafka 4.3.1 (KRaft), Debezium Connect 2.7.3, MySQL 8.0, PostgreSQL 15, Apache Airflow 2.9.3, XGBoost, scikit-learn, React 18, Tailwind CSS, Recharts, and Docker Compose.")
    add_bul(doc, "Measured evidence: ", "47 gated runs vs 168 cron runs (-72.0%), zero wasted or early runs (-100%), 4.2 s mean trigger delay vs 28.4 min (-99.75%), 4.15 CPU h vs 14.82 h, XGBoost R² = 0.8806 vs 0.8124 (cron), live Run #36 (770 rows), and 724/761 passing unit tests.")
    add_bul(doc, "Boundary: ", "Single-host replay study combining historical Olist data with 106 synthetic stock SKUs; 32 legacy unit tests fail against old mock cursors/pool checks after AST table migrations and remain open CI work.")

    # Page 8: Team Contributions and Responsible AI-Tool Disclosure
    add_prelim(doc, "Team Contributions and Responsible AI-Tool Disclosure", page_break=True)
    add_sec(doc, "1. Team Contributions")
    add_p(
        doc,
        f"This project was undertaken by four B.Tech Computer Science and Engineering students under the direction of {GUIDE_NAME}. "
        "Each student owned specific subsystems, automated test files, and report chapters listed below."
    )
    add_navy_table(
        doc, "FM.1", "Documented team responsibilities (Team B34, Use-Case DEAI-05).",
        headers=["Member", "University ID", "Contribution"],
        rows=[
            ["Borra Satyavathi", "2300030098", "Dependency evaluator and nested boolean AST parser (evaluator.py, rule_evaluator.py), Business Rules A/B/C, migrations 003-005, and rule engine unit tests; Chapters 3 and 4."],
            ["Gangavaram Mounika", "2300032310", "Chronological Olist split (split_dataset.py), 11 causal features (engineer_features.py), Naive T-1 and XGBoost scripts (train_xgboost.py), benchmark plots; Chapters 2 and 7."],
            ["Vysyaraju Varun Sai", "2300032877", "Airflow 2.9.3 REST client and 6-task DAG (airflow_client.py, dags/), FastAPI SSE EventHub (observability/server.py), React 18 workspace, Run #36 validation; Chapters 5 and 8."],
            ["Konatham Lakshmi Narasimha Sandeep", "2300033698", "Debezium CDC adapter and CDCBatcher (cdc-adapter/), Square HMAC webhook API (realtime-api/), Reaper and Retry services, Docker Compose stack; Chapters 1, 6, 9, and 10."],
        ],
        col_widths_mm=[40, 28, 94],
        font_size=9.0,
    )

    add_sec(doc, "2. Responsible AI-Tool Disclosure")
    add_p(
        doc,
        "UI boilerplate, test scaffolding, plotting scripts, and prose editing were aided by AI tools. Repository commands were run directly "
        "to verify every architectural claim, code count, replay result, and test failure."
    )
    add_navy_table(
        doc, "FM.2", "Responsible AI-tool disclosure.",
        headers=["Team Member", "AI Tool Used", "Purpose of Use", "Report Section", "Human Verification"],
        rows=[
            ["Borra Satyavathi", "AI coding & writing tools", "Draft AST unit test fixtures; check SQL migration syntax", "Ch. 3, 4", "Executed pytest dependency suites against MySQL and rule parser"],
            ["Gangavaram Mounika", "AI coding & writing tools", "Matplotlib figure layout helpers; prose clarity check", "Ch. 2, 7", "Verified every metric against Run #36 JSON files and visual plots"],
            ["Vysyaraju Varun Sai", "AI coding & writing tools", "React component scaffolding; SSE debounce review", "Ch. 5, 8", "Verified live SSE stream, browser UI, and Airflow Run #36 logs"],
            ["Konatham Lakshmi Narasimha Sandeep", "AI coding & writing tools", "Docker Compose review; CleverHumanizer & Turnitin check", "Ch. 1, 6, 9, 10", "Executed full unit suite, retry tests, and container stack locally"],
        ],
        col_widths_mm=[34, 26, 36, 22, 44],
        font_size=8.6,
    )

    # Page 9: Table of Contents
    add_prelim(doc, "Table of Contents", page_break=True)
    add_toc_auto(doc, r'TOC \o "1-1" \h \z \u')

    # Page 10: List of Figures (dedicated page)
    add_prelim(doc, "List of Figures", page_break=True)
    add_toc_auto(doc, r'TOC \h \z \t "FigureCaption,1"')

    # Page 11: List of Tables (dedicated centered page!)
    add_prelim(doc, "List of Tables", page_break=True)
    add_toc_auto(doc, r'TOC \h \z \t "TableCaption,1"')

    # Page 12: List of Abbreviations and Acronyms
    add_prelim(doc, "List of Abbreviations and Acronyms", page_break=True)
    add_navy_table(
        doc, "FM.3", "Abbreviations used in this report.",
        headers=["Abbreviation", "Expansion"],
        rows=[
            ["ACID", "Atomicity, Consistency, Isolation, Durability"],
            ["ADR", "Architecture Decision Record"],
            ["API / REST", "Application Programming Interface / Representational State Transfer"],
            ["AST", "Abstract Syntax Tree"],
            ["CDC", "Change Data Capture"],
            ["CSE", "Computer Science and Engineering"],
            ["DAG", "Directed Acyclic Graph"],
            ["GTID", "Global Transaction Identifier"],
            ["HMAC", "Hash-based Message Authentication Code"],
            ["KRaft", "Kafka Raft Metadata Mode"],
            ["MAE / RMSE / MAPE", "Mean Absolute Error / Root Mean Squared Error / Mean Absolute Percentage Error"],
            ["R²", "Coefficient of Determination"],
            ["SKU", "Stock Keeping Unit"],
            ["SSE", "Server-Sent Events"],
            ["XGBoost", "eXtreme Gradient Boosting"],
        ],
        col_widths_mm=[42, 120],
        font_size=9.5,
        keep_together=False,
    )


def build_v5_chapters_1_to_5(doc: docx.Document):
    footer_left = f"Department of Computer Science & Engineering  •  Batch {BATCH}  •  Use-Case {USE_CASE}  •  November, 2026"
    header_txt = "KL UNIVERSITY  |  CAPSTONE FINAL REPORT  |  SUPPLYSENSE AI"

    sec2 = doc.add_section(WD_SECTION.NEW_PAGE)
    setup_a4_page(sec2)
    configure_header_footer(sec2, fmt="decimal", start=1, header_text=header_txt, footer_left=footer_left)

    # =========================================================================
    # CHAPTER 1
    # =========================================================================
    add_chapter(doc, "Chapter 1", "Project Context, Problem Definition and Objectives", page_break=False)

    add_sec(doc, "1.1 Project identity")
    add_p(
        doc,
        f'"{TITLE}" (Use-Case {USE_CASE}, Team {BATCH}, Course {COURSE_CODE}) tackles a practical engineering issue: source tables arrive at '
        f"differing rates, yet the majority of batch pipelines continue to run on fixed timers. This project was directed by {GUIDE_NAME}, "
        "Department of CSE."
    )
    add_p(
        doc,
        "Rather than a paper prototype, the deliverable is a working containerized platform. It integrates Apache Kafka 4.3.1, Debezium 2.7.3, "
        "MySQL 8.0, Apache Airflow 2.9.3, an 11-feature XGBoost forecaster, a FastAPI SSE backend, and a 6-page React 18 console. Publicly "
        "available Olist e-commerce records and 106 synthetic operational inventory SKUs serve as benchmarks so reviewers can replay runs deterministically."
    )

    add_sec(doc, "1.2 Problem context and source")
    add_p(
        doc,
        "Most engineering teams continue to schedule batch workloads using wall-clock timers. Hourly cron or Airflow DAG pipelines activate at "
        "minute zero of each hour, irrespective of whether new records have arrived. Two errors follow from fixed clocks. Quiet night-time windows "
        "run pipelines over static, obsolete snapshots and consume cluster CPU needlessly. During active periods, delayed payment or stock feeds "
        "lag behind incoming orders, causing early jobs to populate demand tables with null-padded features."
    )
    add_p(
        doc,
        "Three primary sources highlight this issue. Barika et al. identified that cloud big-data orchestrators do not synchronize between data "
        "streams. Airflow 2.9.3 Dataset triggers activate only upon completion of a producer DAG and lack native m-of-n quorum rules, while "
        "Airflow sensor operators occupy active worker slots while waiting. Analysis of 99,441 Olist orders confirms clear arrival skew across "
        "orders, items, payments, and logistics updates."
    )

    add_sec(doc, "1.3 Stakeholders and operating context")
    add_bul(doc, "Data and ML engineers: ", "Use SQL to declare ALL, ANY, QUORUM m/n, and boolean conditions instead of polling table sensors.")
    add_bul(doc, "Supply chain analysts: ", "Inspect 14-week category trends linked to immutable run folders so late batches never skew charts.")
    add_bul(doc, "Warehouse leads: ", "Authorise inventory restock alerts (Rule B) through explicit approval APIs before stock moves.")
    add_bul(doc, "Platform operators and evaluators: ", "Monitor live FastAPI SSE metrics, Reaper and Retry recovery counts, and reproducible test commands.")

    add_sec(doc, "1.4 Problem statement and project goal")
    add_p(
        doc,
        "Most batch orchestrators run supply chain analytics at fixed clock intervals and ignore inter-table data freshness. Consequently, "
        "unnecessary jobs execute during idle windows while delayed upstream feeds produce partial joins.",
        lead="Problem statement: ",
    )
    add_p(
        doc,
        "Build an event-driven trigger and dependency orchestrator over Kafka, MySQL, and Airflow so pipelines launch only when ALL, ANY, "
        "QUORUM, and AST predicates on source tables hold true, protecting downstream XGBoost demand forecasts from partial joins while streaming live status.",
        lead="Project goal: ",
    )

    add_sec(doc, "1.5 Scope, assumptions and constraints")
    add_bul(doc, "In scope: ", "Kafka ingestion (Debezium CDC, signed Square webhooks, Olist replay), MySQL unique deduplication, nested boolean AST evaluation, LOCAL and Airflow execution, self-healing via Reaper and Retry, nine-artifact isolation, XGBoost vs Naive T-1 benchmarking, FastAPI SSE, and React 18.")
    add_bul(doc, "Out of scope: ", "Cross-cloud multi-region Raft replication, automated purchase orders without human approval, and GPU deep sequence models.")
    add_bul(doc, "Assumption: ", "Sequential replay after 28 May 2018 preserves real order-to-payment timing behavior, while 106 seeded synthetic SKUs supply inventory balances because Olist omits live warehouse counts.")
    add_bul(doc, "Constraint: ", "Execution targets a single developer host or local Docker Compose setup using Apache Airflow 2.9.3 (mapped to port 18080 on Windows to avoid local port clashes).")

    add_sec(doc, "1.6 O1-O5 objectives and measurable criteria")
    add_navy_table(
        doc, "1.1", "Objectives O1-O5 and measurable criteria.",
        headers=["ID", "Objective", "Measurable criterion"],
        rows=[
            ["O1", "Event-conditioned AST dependency engine", "Evaluate ALL, ANY, QUORUM m/n, and nested AND/OR/NOT rules in O(|Dp|) time; block duplicate events via SQL unique indexes."],
            ["O2", "Idempotent runner, CDC batching & self-healing", "Dispatch to LOCAL or Airflow REST with single row locks, 100-event CDC micro-batches, Reaper (>1800 s), and max 3 bounded retries."],
            ["O3", "Leak-free features & XGBoost forecasting", "Enforce 70/15/15 chronological split with 0 overlap, 11 causal features, validation R² >= 0.85, and lower Test MAE than Naive T-1."],
            ["O4", "Business workflow rules & 7-day replay audit", "Validate Cart Abandonment, Inventory Reorder, and Payment Spike rules; reduce redundant cron starts by >= 60%."],
            ["O5", "Read-only SSE hub & React 18 UI", "Push live deltas under 200 ms from MySQL journal tables to a 6-page React 18 dashboard."],
        ],
        col_widths_mm=[14, 48, 100],
        col_aligns=[WD_ALIGN_PARAGRAPH.CENTER, WD_ALIGN_PARAGRAPH.LEFT, WD_ALIGN_PARAGRAPH.LEFT],
        font_size=9.1,
    )

    add_sec(doc, "1.7 Technical outcome versus real-world impact")
    add_p(
        doc,
        "The project proves a functional pipeline orchestrator featuring atomic SQL row locking, CDC deduplication, isolated ML output directories, "
        "and live Airflow Run #36. Actual warehouse cost savings would require extended live ERP integration and user testing, so our 72.0% run "
        "reduction and R² protection stand as controlled replay metrics rather than production claims."
    )

    add_sec(doc, "1.8 Sustainable Development Goal linkage")
    add_p(
        doc,
        "Eliminating 121 superfluous hourly cycles during an emulated week cut CPU usage from 14.82 to 4.15 hours, supporting UN SDG 9 "
        "(efficient compute infrastructure). Blocking 19 partial-table launches kept 70-category R² at 0.8806 instead of 0.8124, aligning with "
        "UN SDG 12 by reducing noisy restocking signals. Both links remain conceptual design benefits rather than measured factory savings."
    )

    add_sec(doc, "1.9 Feasibility, ethics and safety boundary")
    add_p(
        doc,
        "All middleware components are open source with zero license fees. Customer names are absent from Olist rows, which rely on hashed "
        "hexadecimal identifiers. Webhook endpoints verify X-Square-HmacSha256-Signature headers, SQL queries bind parameters through PyMySQL "
        "placeholders, and reorder suggestions require manual approval before any state update."
    )

    add_sec(doc, "1.10 Report organisation")
    add_p(
        doc,
        "Chapter 2 reviews workflow, CDC, validation, and forecasting studies. Chapter 3 sets requirements and acceptance contracts. Chapter 4 "
        "details system architecture, SQL tables, and design choices. Chapter 5 covers service modules and UI routes. Chapter 6 audits automated "
        "tests and security controls. Chapter 7 presents replay and forecasting benchmarks. Chapters 8 to 10 assess outcomes, project tracking, "
        "and future work, followed by IEEE references and Appendices A to C."
    )

    # =========================================================================
    # CHAPTER 2
    # =========================================================================
    add_chapter(doc, "Chapter 2", "Literature Review, Existing Solutions and Identified Gap")

    add_sec(doc, "2.1 Review approach and evidence boundary")
    add_p(
        doc,
        "Between 2001 and 2024, we reviewed peer-reviewed articles and technical manuals from IEEE Xplore, ACM Digital Library, VLDB, and Apache "
        "documentation. Studies were included when they addressed DAG trigger rules, stream watermarks, pipeline data validation, or tabular "
        "retail forecasting. Twenty-nine sources form the bibliography, and all runtime claims about our platform are tested in Chapter 7."
    )

    add_sec(doc, "2.2 Workflow orchestrators and task schedulers")
    add_p(
        doc,
        "MapReduce [2] and Spark [3, 4] excel at distributed joins and aggregations [1], yet neither engine assesses when input tables are ready. "
        "Scientific workflow engines such as Kepler [9] and Pegasus [10] (reviewed by Yu and Buyya [11]) trigger downstream tasks only after "
        "upstream tasks finish. Barika et al. [5] surveyed cloud big-data orchestrators and flagged missing cross-stream synchronization. Airflow "
        "[6] added Dataset triggers in version 2.4 with AND/OR logic, yet Datasets fire only when producer DAGs complete and lack native m-of-n "
        "quorum counts, while sensor operators tie up active worker slots while waiting."
    )

    add_sec(doc, "2.3 Stream engines, CDC, and pipeline quality checks")
    add_p(
        doc,
        "Apache Flink [12], Google Dataflow [13], and Spark Structured Streaming [14] embed event-time watermarks inside a single sustained query, "
        "without gating when independent batch or ML training DAGs begin. Kafka [7] stores ordered partitions and Debezium [15] turns MySQL "
        "binlog updates into JSON events, while Kleppmann [22] examines at-least-once consumer redelivery risks. Production ML pipelines carry "
        "hidden data-dependency debt [16], and tools like TFX [17] and Deequ [18] verify schemas only after compute has started."
    )

    add_sec(doc, "2.4 Retail demand forecasting methods")
    add_p(
        doc,
        "Croston-based estimators [26] exhibit bias on sparse retail series [19]. Conversely, boosted tree models such as XGBoost [21] and "
        "LightGBM [24] performed strongly across multi-level retail demand in the M5 competition [20] when supplied aligned lag and rolling "
        "columns [25]. Deep models like DeepAR and TFT demand heavier training cycles, whereas CPU-bound XGBoost fits short recurrent trigger "
        "windows cleanly once upstream table joins are complete."
    )

    add_sec(doc, "2.5 Comparison of reviewed approaches")
    add_navy_table(
        doc, "2.1", "Comparison of reviewed approaches.",
        headers=["Approach", "What it provides", "Remaining gap"],
        rows=[
            ["Cron fixed schedule", "Periodic wakeups at minute zero", "Executes on stale overnight data or premature partial joins"],
            ["Airflow Sensors [6]", "Table readiness polling", "Occupies worker slots continuously while waiting"],
            ["Airflow Datasets [6]", "Producer DAG exit hooks (AND / OR)", "Lacks native m-of-n quorum rules on streaming tables"],
            ["Flink / Dataflow [12, 13]", "Stream window watermarks", "Controls intra-job windows rather than separate batch DAG starts"],
            ["TFX / Deequ [17, 18]", "Automated schema and null checks", "Detects problems after training pipeline launch"],
            ["Proposed Orchestrator (SupplySense AI)", "Kafka + MySQL ALL/ANY/QUORUM/AST gate", "Evaluated on replayed Olist data plus seeded synthetic stock"],
        ],
        col_widths_mm=[44, 50, 68],
        font_size=9.0,
    )

    add_sec(doc, "2.6 Research gap")
    add_p(
        doc,
        "Each surveyed system handles a different part of the pipeline problem. Messaging middleware guarantees ordered delivery, workflow "
        "engines manage task graphs, and ML validators inspect columns once jobs are running. No existing system combines ACID SQL "
        "deduplication, native ALL/ANY/QUORUM/AST predicates, and row-level execution locking prior to Airflow startup without an external cache."
    )

    add_sec(doc, "2.7 Positioning and design consequences")
    add_p(
        doc,
        "Three design choices emerge directly from this gap. First, table readiness lives inside MySQL 8.0 InnoDB using SQL unique keys rather "
        "than Redis (ADR-02). Second, evaluation uses two clear baselines: a 60-minute cron clock for run waste and wait latency, and a causal "
        "Naive (T-1) rule for out-of-sample demand error. Third, both passing checks and legacy test failures remain visible in verification logs."
    )

    # =========================================================================
    # CHAPTER 3
    # =========================================================================
    add_chapter(doc, "Chapter 3", "Requirements Specification and Acceptance Criteria")

    add_sec(doc, "3.1 Actors and use cases")
    add_p(
        doc,
        "Three human roles interact with the platform—Data/ML Engineer, Supply Chain Analyst, and Warehouse Lead—alongside four automated actors: "
        "Debezium Connect reading MySQL binlogs, Square POS webhook senders, Apache Kafka 4.3.1 brokers, and Apache Airflow 2.9.3 workers. "
        "Back-end services communicate across Docker networking, while FastAPI (:8000) and React 18 (:5173) serve local browser clients."
    )

    add_sec(doc, "3.2 Functional requirements")
    add_navy_table(
        doc, "3.1", "Functional requirements.",
        headers=["ID", "Requirement"],
        rows=[
            ["FR1", "Consume normalized JSON events from Kafka topic dataset-events and store dataset arrival logs"],
            ["FR2", "Evaluate ALL, ANY, QUORUM m/n, and nested AND/OR/NOT AST rules and log TRIGGER or BLOCK reasons"],
            ["FR3", "Reject duplicate replayed events via SQL unique index on (pipeline_name, triggering_event_id)"],
            ["FR4", "Reset consumed dataset READY flags back to WAITING after clean exit; keep flags on failure"],
            ["FR5", "Dispatch satisfied jobs to either LOCAL Python execution or Airflow 2.9.3 REST API"],
            ["FR6", "Deduplicate Debezium events via source_change_id and batch bursts at 100 events or 1000 ms"],
            ["FR7", "Verify X-Square-HmacSha256-Signature headers on webhook calls and return HTTP 403 on mismatch"],
            ["FR8", "Reap stalled RUNNING jobs older than 1800 s after Airflow check and retry transient faults up to 3 times"],
            ["FR9", "Build 70/15/15 chronological weekly splits (0 date overlap) and 11 causal features for Naive and XGBoost"],
            ["FR10", "Save 9 isolated files per execution, write 770 MySQL forecast rows, and stream SSE updates to React 18"],
        ],
        col_widths_mm=[18, 144],
        col_aligns=[WD_ALIGN_PARAGRAPH.CENTER, WD_ALIGN_PARAGRAPH.LEFT],
        font_size=9.1,
    )

    add_sec(doc, "3.3 Quality requirements and acceptance criteria")
    add_bul(doc, "Latency: ", "In-memory logic assessment finishes in under 15 ms, MySQL audit writes take ~11.4 ms, and FastAPI SSE pushes arrive under 200 ms.")
    add_bul(doc, "Reliability: ", "Duplicate Kafka offsets never trigger a second execution, and stale locks older than 1,800 s clear via REST-verified Reaper checks.")
    add_bul(doc, "Temporal safety: ", "Training, validation, and holdout test buckets remain strictly separated across the May 2018 boundaries.")
    add_bul(doc, "Security: ", "Zero hardcoded secrets appear in source files; queries rely on parameterized PyMySQL calls and HMAC-signed webhooks.")

    add_sec(doc, "3.4 Data and privacy governance requirements")
    add_p(
        doc,
        "Training draws from 96,478 delivered Olist orders (108,660 valid line items), producing 4,372 weekly series rows across 73 categories "
        "and 91 ISO weeks. During the seven-day orchestration benchmark, all 19,556 post-cutoff orders out of 99,441 total orders replay alongside "
        "106 seeded synthetic SKU rows. No personal customer names or banking identifiers exist anywhere in the dataset."
    )

    add_sec(doc, "3.5 Interface and dashboard requirements")
    add_p(
        doc,
        "FastAPI serves read-only GET routes on port 8000 covering dataset readiness flags, dependency decisions, execution logs, 14-week category "
        "trends, SKU inventory risk, and the EventHub SSE stream. Built with React 18, Tailwind CSS, and Recharts, the six-page frontend debounces "
        "rapid SSE bursts on a 2,000 ms window so charts stay responsive."
    )

    add_sec(doc, "3.6 Deployment and operational environment requirements")
    add_p(
        doc,
        "A single Docker Compose stack starts Kafka 4.3.1 (KRaft), Debezium Connect 2.7.3, MySQL 8.0, PostgreSQL 15, and Airflow 2.9.3 on host "
        "port 18080. Exact Python and Node package versions sit in requirements.txt and frontend/package-lock.json for clean local rebuilds."
    )

    add_sec(doc, "3.7 Acceptance matrix")
    add_navy_table(
        doc, "3.2", "Acceptance matrix against objectives.",
        headers=["Objective", "Acceptance evidence", "Status"],
        rows=[
            ["O1", "ALL/ANY/QUORUM/AST evaluation and SQL unique indexes pass unit checks", "Met"],
            ["O2", "Live Airflow Run #36 completed 6 tasks; Reaper/Retry/CDC suites pass", "Met (32 old mocks stale)"],
            ["O3", "Zero date overlap; Val R² = 0.8806; Test MAE 9.3452 vs 9.4636 Naive", "Met"],
            ["O4", "Rules A/B/C verified; 7-day replay cuts runs 168 to 47 (-72.0%)", "Met"],
            ["O5", "FastAPI SSE (<120 ms push) and 6-page React UI verified via live capture", "Met"],
        ],
        col_widths_mm=[20, 108, 34],
        col_aligns=[WD_ALIGN_PARAGRAPH.CENTER, WD_ALIGN_PARAGRAPH.LEFT, WD_ALIGN_PARAGRAPH.CENTER],
        font_size=9.1,
    )

    # =========================================================================
    # CHAPTER 4
    # =========================================================================
    add_chapter(doc, "Chapter 4", "System Architecture, Data Design and Engineering Decisions")

    add_sec(doc, "4.1 Architecture alternatives")
    add_navy_table(
        doc, "4.1", "Architecture alternatives considered and rejected.",
        headers=["Alternative", "Why it was rejected"],
        rows=[
            ["Fixed hourly cron schedule", "Wastes 72.0% of runs on idle snapshots and launches 19 partial joins prematurely"],
            ["Airflow table polling sensors", "Holds active Airflow worker slots busy while waiting for late feeds"],
            ["Airflow Datasets alone [6]", "Lacks native m-of-n quorum and nested AST rules across decoupled topics"],
            ["Redis deduplication cache (ADR-02)", "Adds extra memory footprint and risk of cache state diverging from MySQL"],
            ["Random train/test split (ADR-04)", "Leaks future seasonal patterns backward into lag features"],
            ["Shared output paths (ADR-05)", "Concurrent DAG runs risk overwriting each other's model and prediction files"],
        ],
        col_widths_mm=[52, 110],
        font_size=9.1,
    )

    add_sec(doc, "4.2 Context and component architecture")
    add_p(
        doc,
        "Work divides across five distinct planes, illustrated in Figure 4.1. At Plane P1, Olist replay batches, Square webhooks, and Debezium CDC "
        "records arrive on Kafka topic dataset-events. Plane P2 stores readiness flags and execution history inside transactional MySQL 8.0 tables. "
        "Each READY transition triggers Plane P3 to evaluate boolean rules in memory. Once satisfied, Plane P4 locks the run row, triggers Airflow "
        "over REST, and clears consumed flags upon completion, letting Plane P5 fit 14-week XGBoost forecasts and push live SSE deltas to React 18."
    )
    add_v2_figure(
        doc, FIG_RPT / "Fig4_1_Five_Plane_Architecture.png", "4.1",
        "Five-plane software architecture with post-run cycle reset path.", width_mm=144,
        description="Events enter at P1 from webhooks, Debezium CDC micro-batches, and Olist replay on Kafka topic dataset-events. MySQL 8.0 at P2 deduplicates and logs readiness state while P3 assesses ALL, QUORUM, ANY, and nested boolean logic. Plane P4 locks the run, executes Airflow 2.9.3 or local handlers, and recovers stalled tasks, while the red return path clears consumed READY flags on clean exit so P5 can safely update forecasts and SSE screens.",
    )

    add_sec(doc, "4.3 Data model and dependency rule catalog")
    add_p(
        doc,
        "Twenty SQL migrations (001 through 020) define readiness state tables, nested boolean rule trees, execution locks, retry counters, business "
        "workflow actions, and persisted forecast tables. Downstream XGBoost training reads 11 strictly causal columns built solely from records "
        "available up to week t-1."
    )
    add_navy_table(
        doc, "4.2", "Core dependency operators and forecasting feature catalog.",
        headers=["Catalog element", "Contents"],
        rows=[
            ["Dependency operators (3 + AST)", "ALL (every input READY), QUORUM m/n (at least m of n READY), ANY (first input), plus nested AND / OR / NOT AST"],
            ["Business workflows (3)", "Rule A: Cart Abandonment; Rule B: Inventory Reorder Alert; Rule C: Payment Delay / Volume Spike"],
            ["Forecasting lags & rolls (7)", "lag_1_demand, lag_2_demand, lag_4_demand, rolling_mean_4w, rolling_std_4w, rolling_mean_8w, demand_trend_ratio"],
            ["Sector & calendar features (4)", "product_category_enc, month_of_year, week_of_year, quarter (all indexed at t-1)"],
            ["Isolation & limits", "Scoped per-run output folder ml/results/executions/<id>/ (9 artifacts); Reaper timeout 1,800 s; max 3 retries"],
        ],
        col_widths_mm=[48, 114],
        font_size=9.0,
    )

    add_sec(doc, "4.4 Ingestion, SQL deduplication and state transitions")
    add_p(
        doc,
        "Every incoming Kafka message holds dataset identity, event timestamp, a deterministic event key (GTID/binlog offset or batch ID), and "
        "payload details. Because Kafka guarantees at-least-once delivery, broker or consumer restarts can replay recent offsets [22]. Instead of "
        "running an external Redis cache, MySQL enforces unique indexes on event keys in dataset_events and (pipeline_name, triggering_event_id) "
        "in pipeline_executions (Figure 4.2). Duplicate offsets drop safely while valid runs follow WAITING → Evaluating → Triggered → RUNNING → COMPLETED → RESET."
    )
    add_v2_figure(
        doc, FIG_RPT / "Fig4_2_Event_Lifecycle_Flow.png", "4.2",
        "Event lifecycle from Kafka ingestion through SQL deduplication, locking, and cycle reset.", width_mm=144,
        description="MySQL deduplication is applied first to incoming Kafka messages, discarding duplicate deliveries cleanly without altering state. Fresh arrivals flip dataset status to READY inside a transaction, then test pipeline rule C(p) while state equals WAITING: unmet rules log a BLOCK decision, whereas satisfied rules acquire an InnoDB row lock, launch the workflow, and either reset flags on success or preserve them for bounded Retry attempts on failure.",
    )

    add_sec(doc, "4.5 Six-task Airflow DAG and self-healing recovery")
    add_p(
        doc,
        "In Airflow mode, the dispatcher submits deterministic run IDs (supplysense_exec_<id>_attempt_0) to Airflow 2.9.3 over HTTP. Six ordered "
        "tasks check dataset splits, score the Naive T-1 baseline, compute the 11 causal columns, train XGBoost (stopping early after 30 stale "
        "rounds at iteration 45), save 770 forecast rows in MySQL, and verify all 9 isolated output files (Figure 4.3, Panel A). Runs stuck in "
        "RUNNING past 1,800 s trigger an Airflow REST lookup from the Reaper, while transient faults retry up to 3 times with jittered backoff (Panel B)."
    )
    add_v2_figure(
        doc, FIG_RPT / "Fig4_3_DAG_And_Recovery.png", "4.3",
        "Linear six-task Airflow forecast DAG (A) and Reaper/Retry control loop (B).", width_mm=144,
        description="Panel A sequentially traces the 6 Airflow tasks in supplysense_demand_forecast: dataset partition validation (T1), Naive T-1 baseline scoring (T2), 11 causal feature engineering (T3), XGBoost training (T4), 770-row MySQL persistence (T5), and 9-file output confirmation with flag reset (T6). Panel B shows how runs stuck in RUNNING past 1,800 s query Airflow status before timing out and re-queue up to 3 attempts using jittered backoff.",
    )

    add_sec(doc, "4.6 Architecture trade-offs")
    add_bul(doc, "MySQL unique constraints vs Redis cache: ", "Replacing an external memory cache with MySQL deduplication keeps atomic locking and readiness flags inside one InnoDB database, with ~11.4 ms audit writes.")
    add_bul(doc, "Chronological split vs K-fold shuffling: ", "Strict sequential cutoffs offer less training flexibility than random K-folds, yet guarantee zero target seepage from future weeks.")
    add_bul(doc, "Configurable LOCAL / AIRFLOW runner: ", "Supporting both LOCAL and AIRFLOW modes lets over 700 unit tests finish locally in seconds while containerized Airflow preserves full integration parity.")

    # =========================================================================
    # CHAPTER 5
    # =========================================================================
    add_chapter(doc, "Chapter 5", "System Implementation, Integration and Deployment")

    add_sec(doc, "5.1 Implementation overview and repository layout")
    add_p(
        doc,
        "All implementation code lives in repository SupplySense-AI across 33 git commits ending at da9811c. Modules separate cleanly by domain: "
        "dependency evaluation, execution locking and recovery, Debezium CDC ingestion, Square webhook handling, ML forecasting, observability "
        "APIs, and the React 18 console (Table 5.1 and Figure 5.1)."
    )
    add_navy_table(
        doc, "5.1", "Service inventory and responsibility.",
        headers=["Package", "Primary Files", "Responsibility"],
        rows=[
            ["services/dependency-engine/", "evaluator.py, rule_evaluator.py, rules/*.py", "Kafka loop, ALL/ANY/QUORUM/AST rule evaluation, and Business Rules A/B/C"],
            ["services/pipeline-runner/", "runner.py, handlers.py, airflow_client.py, reaper.py, retry_service.py", "Atomic row locks, LOCAL & Airflow dispatch, Reaper (1800 s), and Retry"],
            ["services/cdc-adapter/", "adapter.py, batcher.py, main.py", "MySQL binlog normalization, GTID dedup, and 100-event / 1s micro-batching"],
            ["services/realtime-api/", "main.py, square_adapter.py", "FastAPI webhook ingestion with X-Square-HmacSha256-Signature validation"],
            ["ml/ & services/forecasting/", "split_dataset.py, engineer_features.py, train_xgboost.py", "Chronological splits, 11 causal features, Naive T-1, and XGBoost training"],
            ["services/observability/", "server.py, event_hub.py, analyst_service.py, approval_service.py", "FastAPI read routes, EventHub SSE broadcaster, trend queries, and approvals"],
            ["frontend/src/", "App.jsx, 6 pages, 15 components + charts/", "React 18 workspace with Tailwind CSS, Recharts, and 2 s SSE coalescing"],
        ],
        col_widths_mm=[40, 52, 70],
        font_size=8.8,
    )
    add_v2_figure(
        doc, FIG_RPT / "Fig0_1_Project_Glance.png", "5.1",
        "End-to-end architecture, data flows, services, and verified system outcomes.", width_mm=142,
        description="Blocks 1 to 3 summarize the upstream clock-scheduling issue, system actors, and Olist plus synthetic inputs (79,885 training rows, 19,556 replay orders, and 106 synthetic SKUs). Blocks 4 to 6 outline Kafka 4.3.1, MySQL 8.0, FastAPI (:8000), React 18 (:5173), and Docker Airflow (:18080). Block 7 compiles verified replay gains: 72.0% fewer runs, 4.2 s average activation time, R² = 0.8806 vs 0.8124 (cron), and 724/761 passed unit tests.",
    )

    add_sec(doc, "5.2 Condition evaluator and SQL idempotency")
    add_p(
        doc,
        "Once a new message commits into dataset_events, the readiness status for that dataset switches to READY. For every WAITING pipeline "
        "subscribed to that table, the evaluator walks its rule tree (ALL, ANY, QUORUM m/n, or nested boolean AST) in O(|Dp|) time. Whenever the "
        "predicate passes, runner.py opens an InnoDB transaction, locks the execution row, inserts a record guarded by UNIQUE(pipeline_name, "
        "triggering_event_id), and starts the job; clean completion advances watermarks and resets consumed flags to WAITING, whereas errors keep flags READY."
    )

    add_sec(doc, "5.3 CDC batcher, webhooks and chronological replay")
    add_p(
        doc,
        "High-rate binlog bursts can flood downstream evaluators if dispatched one row at a time. CDCBatcher merges Debezium mutations into batches "
        "of up to 100 events or a 1,000 ms flush window while tracking sequential source_change_id keys for deduplication. External webhook callers "
        "on POST /webhooks/square must supply valid SHA-256 HMAC signatures or receive HTTP 403 immediately. For evaluation, split_olist_data.py "
        "isolates the 19,556 post-2018-05-28 orders and streams them over Kafka beside a 60-minute cron simulator."
    )

    add_sec(doc, "5.4 FastAPI observability, SSE hub and React 18 UI")
    add_p(
        doc,
        "Instead of querying Kafka brokers directly, the observability service reads MySQL journal tables so screens remain live even during broker "
        "restarts. EventHub polls dashboard_events asynchronously and pushes updates to connected browsers over /api/observability/events/stream "
        "within 120 ms (Figure 5.2). In React, App.jsx batches rapid SSE updates into a 2,000 ms debounce loop across Dashboard, Datasets, "
        "Dependencies, Executions, Forecasts, and Simulation pages."
    )
    add_v2_figure(
        doc, FIG_RPT / "Fig5_1_Live_UI_Screenshot.png", "5.2",
        "Connected React 18 executive dashboard showing live SSE stream, rule status cards, and chronological split metrics.", width_mm=132,
        description="This React 18 UI view shows active backend telemetry indicators (Stream: connected and API Connected) above recent execution pills (#101915 to #101922). Three columns present live rule policies (ALL Triad, QUORUM 3-of-4 regional hubs, and ANY fast path), the strict 28 May 2018 Olist split (79,885 training, 19,556 replay, and 770 holdout rows across 70 categories), and chained operational ingestion feeding XGBoost demand forecasts.",
    )

    add_sec(doc, "5.5 Deployment")
    add_p(
        doc,
        "Four commands bring up the full local environment: docker compose up -d launches Kafka 4.3.1, Debezium Connect 2.7.3, MySQL 8.0, "
        "PostgreSQL 15, and Airflow 2.9.3; Uvicorn serves FastAPI on 127.0.0.1:8000; Python runs the Kafka dependency consumer; and Vite serves "
        "React 18 on port 5173. Because local Windows Java services often reserve port 8080, docker-compose.yml maps Airflow cleanly to host port 18080."
    )
