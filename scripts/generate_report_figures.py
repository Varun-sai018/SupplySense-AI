"""
High-Resolution (400 DPI, Native Report Canvas Width) Figure Suite
for Team B34 (DEAI-05) - KL University Cluster A Final Project Report v2.
"""

from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from matplotlib.patches import FancyBboxPatch, Polygon
from PIL import Image

REPO_ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = REPO_ROOT / "docs" / "figures" / "report"
OUT_DIR.mkdir(parents=True, exist_ok=True)

BROWSER_SHOT = Path(
    r"C:\Users\varun sai\.gemini\antigravity\brain\641861db-f306-4e21-adb7-acbfcbf8a245\browser_evidence\7ae96053-d5ed-4bc1-bd35-0fbaa51a04c1\final_step_32.png"
)

plt.rcParams.update({
    "font.family": "serif",
    "font.serif": ["Times New Roman", "DejaVu Serif", "Liberation Serif"],
    "mathtext.fontset": "stix",
    "font.size": 10.5,
    "axes.titlesize": 11.5,
    "axes.labelsize": 10.5,
    "xtick.labelsize": 9.8,
    "ytick.labelsize": 9.8,
    "legend.fontsize": 9.5,
    "axes.linewidth": 0.9,
    "grid.linewidth": 0.55,
    "lines.linewidth": 1.6,
    "figure.dpi": 400,
    "savefig.dpi": 400,
    "savefig.bbox": "tight",
    "savefig.pad_inches": 0.08,
})

NAVY = "#0F2C59"
BLUE = "#1E3A5F"
SLATE = "#64748B"
LIGHT_SLATE = "#94A3B8"
DARK = "#111827"
CRIMSON = "#B91C1C"
TEAL = "#0F766E"
AMBER = "#B45309"


def save_fig(fig, filename: str):
    out = OUT_DIR / filename
    fig.savefig(out, dpi=400, facecolor="white")
    plt.close(fig)
    print(f"Saved {out} ({out.stat().st_size:,} bytes)")


def _box(ax, x, y, w, h, text, fc="#FFFFFF", ec=NAVY, lw=1.2, fs=9.5, bold=False, tc=DARK):
    rect = FancyBboxPatch(
        (x, y), w, h,
        boxstyle="round,pad=0.04,rounding_size=0.10",
        facecolor=fc, edgecolor=ec, linewidth=lw, zorder=3
    )
    ax.add_patch(rect)
    ax.text(
        x + w / 2, y + h / 2, text,
        ha="center", va="center", fontsize=fs,
        fontweight="bold" if bold else "normal", color=tc,
        linespacing=1.28, zorder=4
    )


def _arrow(ax, x1, y1, x2, y2, color="#334155", ls="-", lw=1.25):
    ax.annotate(
        "", xy=(x2, y2), xytext=(x1, y1),
        arrowprops=dict(
            arrowstyle="-|>,head_width=0.24,head_length=0.38",
            color=color, linestyle=ls, linewidth=lw
        ),
        zorder=2
    )


def make_project_glance():
    fig, ax = plt.subplots(figsize=(11.5, 7.2), dpi=400)
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 100)
    ax.axis("off")
    fig.patch.set_facecolor("white")

    hdr = FancyBboxPatch(
        (1.8, 89), 96.4, 9.2, boxstyle="round,pad=0.5,rounding_size=1.1",
        facecolor=NAVY, edgecolor=NAVY
    )
    ax.add_patch(hdr)
    ax.text(50, 95.0, "SUPPLYSENSE AI — PROJECT AT A GLANCE", ha="center", va="center",
            fontsize=14.5, fontweight="bold", color="white")
    ax.text(50, 91.0,
            "Team B34  |  Use-Case ID: DEAI-05  |  Specialization: Data Engineering for AI  |  Course: 23IE4053A  |  Guide: Dr. Moulana Mohammed",
            ha="center", va="center", fontsize=8.8, color="#E2E8F0")

    def card(x, y, w, h, title, lines, bg, edge, th_bg):
        b = FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.4,rounding_size=1.0",
                           facecolor=bg, edgecolor=edge, linewidth=1.4)
        ax.add_patch(b)
        th = 4.8
        hb = FancyBboxPatch((x, y + h - th), w, th, boxstyle="round,pad=0.3,rounding_size=0.8",
                            facecolor=th_bg, edgecolor=edge, linewidth=1.0)
        ax.add_patch(hb)
        ax.text(x + w / 2, y + h - th / 2, title, ha="center", va="center",
                fontsize=9.2, fontweight="bold", color="white")
        top_y = y + h - th - 2.3
        step = (h - th - 2.0) / max(len(lines), 1)
        for idx, ln in enumerate(lines):
            ax.text(x + 1.4, top_y - idx * step, ln, ha="left", va="top",
                    fontsize=7.9, color=DARK)

    def link(x1, y1, x2, y2, lbl=""):
        ax.annotate("", xy=(x2, y2), xytext=(x1, y1),
                    arrowprops=dict(arrowstyle="-|>,head_width=0.5,head_length=0.8", color="#334155", lw=1.5))
        if lbl:
            ax.text((x1 + x2) / 2, (y1 + y2) / 2 + 1.3, lbl, ha="center", va="bottom",
                    fontsize=7.6, fontweight="bold", color=NAVY,
                    bbox=dict(boxstyle="round,pad=0.18", fc="white", ec="none", alpha=0.9))

    card(2.2, 62, 28.5, 22.5, "1. Verified Problem & Mandate", [
        "• Clock timers ignore arrival timing",
        "• Idle cycles burn 72% wasted CPU",
        "• Slow feeds cause 19 partial joins",
        "• Gate launch on true data state"
    ], "#FEF2F2", "#991B1B", "#991B1B")

    card(35.8, 62, 28.5, 22.5, "2. Users & External Actors", [
        "• Data / ML Engineers (rule ops)",
        "• Supply Chain Analysts (/forecasts)",
        "• Warehouse Leads (reorder approvals)",
        "• POS webhooks, CDC & Olist streams"
    ], "#EFF6FF", "#1D4ED8", "#1D4ED8")

    card(69.3, 62, 28.5, 22.5, "3. Data & Event Inputs", [
        "• Olist orders (99,441; 96,478 deliv.)",
        "• Split 28 May 2018 (79,885 / 19,556)",
        "• Inventory seed (106 synthetic SKUs)",
        "• Debezium 2.7.3 CDC & Square HMAC"
    ], "#F0FDF4", "#166534", "#166534")

    link(31.1, 73.2, 35.4, 73.2, "serves")
    link(64.7, 73.2, 68.9, 73.2, "feeds")

    card(2.2, 31.5, 30.2, 24.5, "4. Services, Models & Stores", [
        "• Kafka 4.3.1 (topic: dataset-events)",
        "• AST evaluator (ALL, ANY, QUORUM)",
        "• MySQL 8.0 InnoDB unique/row locks",
        "• 11-feature XGBoost (depth 6, 500)",
        "• Naive (T-1) benchmark + 9 artifacts"
    ], "#FFFBEB", "#B45309", "#B45309")

    card(35.8, 31.5, 28.5, 24.5, "5. Integrated Platform", [
        "• FastAPI (:8000): REST + SSE EventHub",
        "• React 18 + Tailwind + Recharts (:5173)",
        "• 6 pages (Dashboard, Rules, Datasets,",
        "  Executions, 3-Col Forecasts, Sim Lab)",
        "• 20 SQL migrations (001 through 020)"
    ], "#F5F3FF", "#5B21B6", "#5B21B6")

    card(67.6, 31.5, 30.2, 24.5, "6. Deployment & Operations", [
        "• Docker Compose: Kafka, Debezium,",
        "  MySQL, Postgres 15, Airflow 2.9.3",
        "• Live Airflow verification: Exec #36",
        "• Stale Execution Reaper (1800 s)",
        "• Exponential Retry (max 3 attempts)"
    ], "#ECFEFF", "#0E7490", "#0E7490")

    link(83.5, 61.5, 83.5, 58.3)
    ax.plot([83.5, 17.3], [58.3, 58.3], color="#334155", lw=1.5)
    link(17.3, 58.3, 17.3, 56.4)
    link(32.8, 43.8, 35.4, 43.8, "APIs")
    link(64.7, 43.8, 67.2, 43.8, "runs on")

    card(2.2, 3.5, 95.6, 22.5, "7. Measured Orchestration, Machine Learning & Quality Verification Results", [
        "• 7-Day Replay Savings: Runs cut 72.0% (168 cron -> 47 gated) | Idle wakes eliminated: 121 -> 0 | Early partial joins: 19 -> 0",
        "• Latency & Compute Impact: Mean wait delay dropped 99.75% (28.4 min -> 4.2 s) | Cumulative CPU time cut from 14.82 h to 4.15 h",
        "• ML Benchmarks (96,478 delivered / 73 cats): XGBoost Val R² = 0.8806; Test MAE improved to 9.35 vs 9.46 Naive (Test R² = 0.8292)",
        "• Synced Join Protection & QA: Prevented cron partial-join R² drop (0.8806 vs 0.8124 across 70 cats) | Pytest unit: 724 pass, 32 fail, 5 skip"
    ], "#F8FAFC", NAVY, NAVY)
    link(50, 31.0, 50, 26.4, "verified output")

    save_fig(fig, "Fig0_1_Project_Glance.png")


def make_arch_5plane():
    fig, ax = plt.subplots(figsize=(6.8, 5.2))
    ax.set_xlim(0, 13.6)
    ax.set_ylim(0, 11.4)
    ax.axis("off")

    planes = [
        (8.95, 2.05, "P1", "Ingestion & CDC Filtering",
         "Square HMAC Webhooks  |  Debezium 2.7.3 Binlog CDC  |  Olist Replay\nApache Kafka 4.3.1 (topic: dataset-events)  |  CDCBatcher (100 msgs / 1s)", "#EFF6FF", NAVY),
        (6.70, 1.85, "P2", "Transactional MySQL 8.0 State & Audit Store",
         "InnoDB Tables: dataset_metadata, dataset_events (UNIQUE source_change_id)\npipeline_decisions (TRIGGER/BLOCK), pipeline_executions (UNIQUE run lock)", "#F8FAFC", "#334155"),
        (4.55, 1.75, "P3", "Dependency & AST Rule Evaluator",
         "Operators: ALL (Conjunction)  |  QUORUM m-of-n  |  ANY (Disjunction)\nNested Boolean AST (AND / OR / NOT) + Business Rules A, B & C", "#EFF6FF", NAVY),
        (2.40, 1.75, "P4", "Idempotent Dispatcher, Airflow DAG & Recovery",
         "InnoDB Row Lock -> Airflow 2.9.3 REST (port 18080) or LOCAL Handler\n6-Task Forecast DAG  |  Stale Execution Reaper (1800s)  |  Retry (max 3)", "#ECFDF5", TEAL),
        (0.25, 1.75, "P5", "Feature Store, XGBoost ML & Live Telemetry UI",
         "11 Causal Features  |  XGBoost vs Naive (T-1)  |  9 Scoped Artifacts / Run\nFastAPI (:8000) Read-Only REST + SSE EventHub -> React 18 UI (:5173)", "#F8FAFC", "#334155"),
    ]

    for y, h, pid, title, body, fc, ec in planes:
        rect = FancyBboxPatch((0.25, y), 9.9, h, boxstyle="round,pad=0.04,rounding_size=0.14",
                              facecolor=fc, edgecolor=ec, linewidth=1.3, zorder=2)
        ax.add_patch(rect)
        badge = FancyBboxPatch((0.45, y + h - 0.60), 0.85, 0.44, boxstyle="round,pad=0.02,rounding_size=0.08",
                               facecolor=ec, edgecolor=ec, zorder=3)
        ax.add_patch(badge)
        ax.text(0.875, y + h - 0.38, pid, ha="center", va="center", color="white", fontsize=9.5, fontweight="bold", zorder=4)
        ax.text(1.50, y + h - 0.38, title, ha="left", va="center", color=DARK, fontsize=10.2, fontweight="bold", zorder=4)
        ax.text(5.20, y + (h - 0.62) / 2, body, ha="center", va="center", color="#1E293B", fontsize=8.0, linespacing=1.35, zorder=4)

    for y_top, y_bot in [(8.95, 8.55), (6.70, 6.30), (4.55, 4.15), (2.40, 2.00)]:
        _arrow(ax, 5.20, y_top, 5.20, y_bot, color=DARK, lw=1.4)

    ax.plot([10.15, 11.15, 11.15], [3.28, 3.28, 7.62], color=CRIMSON, linestyle="--", linewidth=1.4, zorder=2)
    _arrow(ax, 11.15, 7.62, 10.18, 7.62, color=CRIMSON, ls="--", lw=1.4)
    ax.text(11.38, 5.45, "Cycle Reset Path:\nClear consumed\nREADY flags &\nadvance high-water\nmark cleanly",
            ha="left", va="center", fontsize=8.8, color=CRIMSON, fontweight="bold", linespacing=1.35,
            bbox=dict(boxstyle="round,pad=0.25", fc="#FEF2F2", ec="#FECACA", lw=0.8))

    save_fig(fig, "Fig4_1_Five_Plane_Architecture.png")


def make_event_flow():
    fig, ax = plt.subplots(figsize=(6.8, 5.4))
    ax.set_xlim(0, 12.6)
    ax.set_ylim(0, 11.4)
    ax.axis("off")

    def diamond(cx, cy, w, h, txt):
        pts = np.array([[cx, cy + h / 2], [cx + w / 2, cy], [cx, cy - h / 2], [cx - w / 2, cy]])
        poly = Polygon(pts, closed=True, facecolor="#EFF6FF", edgecolor=NAVY, linewidth=1.25, zorder=3)
        ax.add_patch(poly)
        ax.text(cx, cy, txt, ha="center", va="center", fontsize=9.0, fontweight="bold", color=DARK, zorder=4)

    _box(ax, 0.7, 9.95, 7.0, 0.95, "Kafka Event e = <dataset, ts, key, payload>", fc="#F1F5F9", ec="#334155", bold=True, fs=9.4)
    _arrow(ax, 4.2, 9.95, 4.2, 9.25)

    diamond(4.2, 8.40, 5.2, 1.65, "Duplicate event key\nin MySQL?")
    _arrow(ax, 6.8, 8.40, 8.35, 8.40)
    ax.text(7.50, 8.62, "Yes", fontsize=9.2, fontweight="bold", color=CRIMSON)
    _box(ax, 8.35, 7.90, 3.85, 1.00, "Drop Replay Event\n(Idempotent No-Op)", fc="#FEF2F2", ec=CRIMSON, bold=True, fs=9.0, tc=CRIMSON)

    _arrow(ax, 4.2, 7.55, 4.2, 6.95)
    ax.text(4.42, 7.22, "No", fontsize=9.2, fontweight="bold", color=TEAL)

    _box(ax, 0.45, 5.95, 7.5, 0.95, "Begin SQL TX: Mark S(d) = READY;\nappend row to dataset_events", fc="#F8FAFC", ec="#334155", fs=8.7)
    _arrow(ax, 4.2, 5.95, 4.2, 5.35)

    diamond(4.2, 4.50, 5.3, 1.65, "Predicate C_p(S) true &\npipeline WAITING?")
    _arrow(ax, 6.85, 4.50, 8.35, 4.50)
    ax.text(7.50, 4.72, "No", fontsize=9.2, fontweight="bold", color=SLATE)
    _box(ax, 8.35, 4.00, 3.85, 1.00, "Audit BLOCK Decision;\nRemain WAITING", fc="#F8FAFC", ec=SLATE, bold=True, fs=9.0)

    _arrow(ax, 4.2, 3.65, 4.2, 3.08)
    ax.text(4.42, 3.34, "Yes", fontsize=9.2, fontweight="bold", color=TEAL)

    _box(ax, 0.45, 2.05, 7.5, 1.00, "Acquire InnoDB Row Lock -> Status RUNNING\nDispatch Airflow DAG or Local Handler", fc="#ECFDF5", ec=TEAL, bold=True, fs=8.8)

    ax.plot([4.2, 4.2], [2.05, 1.68], color="#334155", lw=1.3)
    ax.plot([2.95, 9.45], [1.68, 1.68], color="#334155", lw=1.3)
    _arrow(ax, 2.95, 1.68, 2.95, 1.30)
    _arrow(ax, 9.45, 1.68, 9.45, 1.30)

    _box(ax, 0.25, 0.08, 5.4, 1.20, "Success Path:\nAdvance watermark; reset S(d) -> WAITING", fc="#ECFDF5", ec=TEAL, fs=8.3)
    _box(ax, 6.65, 0.08, 5.6, 1.20, "Failure / Timeout Path:\nAudit FAILED; retain flags; retry <= 3", fc="#FEF2F2", ec=CRIMSON, fs=8.3)

    save_fig(fig, "Fig4_2_Event_Lifecycle_Flow.png")


def make_dag_recovery():
    fig, ax = plt.subplots(figsize=(6.8, 3.8))
    ax.set_xlim(0, 13.6)
    ax.set_ylim(0, 7.2)
    ax.axis("off")

    ax.text(0.2, 6.7, "A. Linear 6-Task Airflow DAG (supplysense_demand_forecast)", fontsize=10.2, fontweight="bold", color=NAVY)
    tasks = [
        ("T1: Validate\nDatasets", "#EFF6FF", NAVY),
        ("T2: Naive T-1\nBenchmark", "#F8FAFC", SLATE),
        ("T3: Engineer 11\nCausal Features", "#EFF6FF", NAVY),
        ("T4: Train\nXGBoost", "#ECFDF5", TEAL),
        ("T5: Persist 770\nForecast Rows", "#ECFDF5", TEAL),
        ("T6: Finalize\n& Reset Cycle", "#ECFDF5", TEAL),
    ]
    x = 0.2
    w, h = 1.95, 1.35
    for idx, (lbl, fc, ec) in enumerate(tasks):
        _box(ax, x, 4.95, w, h, lbl, fc=fc, ec=ec, fs=7.9, bold=(idx in (3, 5)))
        if idx < 5:
            _arrow(ax, x + w, 5.62, x + w + 0.32, 5.62, color=DARK, lw=1.2)
        x += w + 0.32

    ax.plot([0.2, 13.4], [4.30, 4.30], color="#CBD5E1", ls=":", lw=1.1)
    ax.text(0.2, 3.80, "B. Self-Healing Stale Execution Reaper & Exponential Backoff Retry Loop", fontsize=10.2, fontweight="bold", color=CRIMSON)

    _box(ax, 0.2, 1.85, 2.75, 1.40, "Scan RUNNING Jobs\nAge > 1800 s", fc="#FFFBEB", ec=AMBER, fs=8.6)
    _box(ax, 3.55, 1.85, 2.95, 1.40, "Query Airflow REST\nCheck Live DAG State", fc="#EFF6FF", ec=NAVY, fs=8.6)
    _box(ax, 7.10, 1.85, 2.85, 1.40, "Mark FAILED &\nCompute Jitter Delay", fc="#FEF2F2", ec=CRIMSON, fs=8.6)
    _box(ax, 10.55, 1.85, 2.85, 1.40, "Re-dispatch Attempt\n(retry_count <= 3)", fc="#ECFDF5", ec=TEAL, bold=True, fs=8.6)
    _arrow(ax, 2.95, 2.55, 3.55, 2.55, color=AMBER)
    _arrow(ax, 6.50, 2.55, 7.10, 2.55, color=CRIMSON)
    _arrow(ax, 9.95, 2.55, 10.55, 2.55, color=TEAL)

    ax.text(6.8, 0.85,
            "Backoff formula: delay = min(5 * 2^(attempt - 1), 60 s) * (1 +/- 0.1)   |   Late callbacks rejected via WHERE execution_id AND airflow_run_id",
            ha="center", va="center", fontsize=8.6, color=DARK, style="italic",
            bbox=dict(boxstyle="round,pad=0.25", fc="#F8FAFC", ec="#CBD5E1", lw=0.8))

    save_fig(fig, "Fig4_3_DAG_And_Recovery.png")


def make_ui_screenshot():
    im = Image.open(BROWSER_SHOT)
    # Trim right scrollbar edge slightly cleanly
    w, h = im.size
    cropped = im.crop((0, 0, w - 14, h))
    out = OUT_DIR / "Fig5_1_Live_UI_Screenshot.png"
    cropped.save(out, dpi=(400, 400))
    print(f"Saved {out} ({out.stat().st_size:,} bytes)")


def make_arrival_cycle():
    fig, ax = plt.subplots(figsize=(6.4, 3.7))
    datasets = ["Inventory\n(Seeded)", "Payments\n(Settlement)", "Order Items\n(Line SKU)", "Orders\n(Checkout)"]
    arrivals = [3.5, 2.3, 0.7, 0.4]
    y_pos = np.arange(len(datasets))

    for y in y_pos:
        ax.hlines(y, 0, 6.0, color="#E2E8F0", linewidth=1.2, zorder=1)

    cron_ticks = [1, 2, 3, 4, 5, 6]
    cron_labels = ["P", "P", "L", "L", "R", "R"]
    for t, lbl in zip(cron_ticks, cron_labels):
        ax.axvline(t, color="#94A3B8", linestyle="--", linewidth=1.05, zorder=2)
        ax.text(t, 3.60, lbl, ha="center", va="bottom", fontsize=10.5, fontweight="bold", color="#334155")

    ax.scatter(arrivals, y_pos, color=NAVY, s=70, zorder=4, label="Dataset ready timestamp")
    trig_t = 2.3
    ax.plot([trig_t, trig_t], [-0.72, 3.55], color=CRIMSON, linestyle="-", linewidth=2.0, zorder=3)
    ax.scatter([trig_t], [1], color=CRIMSON, marker="*", s=200, zorder=5)

    ax.annotate(
        "Event-Conditioned Release (3 of 4 ready at t = 2.3 h)",
        xy=(trig_t, 0.25), xytext=(2.62, -0.45),
        fontsize=9.5, fontweight="bold", color=CRIMSON,
        bbox=dict(boxstyle="round,pad=0.28", fc="#FEF2F2", ec="#FCA5A5", lw=0.9),
        arrowprops=dict(arrowstyle="->", color=CRIMSON, lw=1.2),
        zorder=6,
    )

    ax.set_yticks(y_pos)
    ax.set_yticklabels(datasets, fontsize=9.8, color=DARK)
    ax.set_xlim(0, 6.25)
    ax.set_ylim(-0.78, 4.42)
    ax.set_xticks([0, 1, 2, 3, 4, 5, 6])
    ax.set_xlabel("Elapsed Time in Arrival Cycle (hours)", fontsize=10.5)
    ax.text(3.0, 4.08, "Hourly Cron Ticks — P: Premature Join   |   L: Delayed Valid   |   R: Redundant Idle Run",
            ha="center", va="bottom", fontsize=9.2, color="#334155",
            bbox=dict(boxstyle="round,pad=0.22", fc="#F8FAFC", ec="#CBD5E1", lw=0.8))
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    save_fig(fig, "Fig7_1_Arrival_Cycle.png")


def make_cron_vs_event():
    fig, ax = plt.subplots(figsize=(6.6, 3.5))
    ax.set_xlim(0, 11.2)
    ax.set_ylim(0, 5.6)
    ax.axis("off")

    ax.text(0.15, 5.15, "A. Fixed Wall-Clock Schedule (Cron Baseline)", fontsize=10.5, fontweight="bold", color=DARK)
    w, h = 2.35, 1.15
    y1 = 3.60
    _box(ax, 0.15, y1, w, h, "Hourly Timer\nTick Fires", fc="#F1F5F9", ec=SLATE, fs=9.2)
    _box(ax, 2.95, y1, w, h, "Blind Job\nLaunch", fc="#F1F5F9", ec=SLATE, fs=9.2)
    _box(ax, 5.75, y1, w, h, "Join Current +\nStale Table", fc="#FEF2F2", ec=CRIMSON, fs=9.2)
    _box(ax, 8.55, y1, w, h, "Null-Padded\nFeatures", fc="#FEF2F2", ec=CRIMSON, bold=True, fs=9.2, tc=CRIMSON)
    for x in [2.50, 5.30, 8.10]:
        _arrow(ax, x, y1 + h / 2, x + 0.45, y1 + h / 2, color=SLATE)
    ax.text(5.55, 3.15, "Incomplete tables propagate bias into downstream replenishment recommendations",
            ha="center", fontsize=8.9, style="italic", color=CRIMSON)

    ax.plot([0.15, 10.9], [2.78, 2.78], color="#CBD5E1", linestyle=":", linewidth=1.0)

    ax.text(0.15, 2.30, "B. Condition-Gated Orchestration (SupplySense AI)", fontsize=10.5, fontweight="bold", color=NAVY)
    y2 = 0.85
    _box(ax, 0.15, y2, w, h, "Kafka Dataset\nEvent Lands", fc="#EFF6FF", ec=NAVY, fs=9.2)
    _box(ax, 2.95, y2, w, h, "Predicate C(p)\nHolds True?", fc="#EFF6FF", ec=NAVY, fs=9.2)
    _box(ax, 5.75, y2, w, h, "InnoDB Lock +\nAirflow DAG", fc="#ECFDF5", ec=TEAL, fs=9.2)
    _box(ax, 8.55, y2, w, h, "Synchronized\nForecasts", fc="#ECFDF5", ec=TEAL, bold=True, fs=9.2, tc=TEAL)
    for x in [2.50, 5.30, 8.10]:
        _arrow(ax, x, y2 + h / 2, x + 0.45, y2 + h / 2, color=NAVY)
    ax.text(5.55, 0.35, "Executes once per satisfied readiness window; zero idle or premature triggers",
            ha="center", fontsize=8.9, style="italic", color=TEAL)

    save_fig(fig, "Fig7_2_Cron_vs_Event.png")


def make_olist_split():
    fig, ax = plt.subplots(figsize=(6.4, 2.45))
    ax.barh([0], [79885], color=NAVY, height=0.46, label="Historical Partition: 79,885 orders (80.3%)")
    ax.barh([0], [19556], left=[79885], color="#94A3B8", hatch="///", edgecolor=DARK, linewidth=0.8,
            height=0.46, label="Live Kafka Replay Stream: 19,556 orders (19.7%)")
    ax.axvline(79885, color=CRIMSON, linestyle="--", linewidth=1.6)
    ax.text(79885, 0.33, "Strict Cutoff: 28 May 2018", ha="center", va="bottom",
            fontsize=9.8, fontweight="bold", color=CRIMSON)
    ax.set_yticks([])
    ax.set_xlim(0, 102000)
    ax.set_ylim(-0.45, 0.56)
    ax.set_xticks([0, 20000, 40000, 60000, 80000, 100000])
    ax.set_xticklabels(["0", "20k", "40k", "60k", "80k", "100k"])
    ax.set_xlabel("Olist Brazilian E-Commerce Customer Orders (Total = 99,441)", fontsize=10.2)
    ax.legend(loc="upper center", bbox_to_anchor=(0.5, -0.32), ncol=2, frameon=False)
    for sp in ("top", "right", "left"):
        ax.spines[sp].set_visible(False)
    save_fig(fig, "Fig7_3_Olist_Split.png")


def make_run_counts():
    fig, ax = plt.subplots(figsize=(6.4, 3.6))
    cats = ["Total Executions", "Redundant (Idle) Runs", "Premature (Incomplete) Runs"]
    cron_vals = [168, 121, 19]
    ss_vals = [47, 0, 0]
    x = np.arange(len(cats))
    w = 0.34

    b1 = ax.bar(x - w / 2, cron_vals, width=w, color="#94A3B8", edgecolor=DARK, linewidth=0.8, label="Cron Baseline (60 min)")
    b2 = ax.bar(x + w / 2, ss_vals, width=w, color=NAVY, edgecolor=DARK, linewidth=0.8, label="SupplySense AI (3/4 Quorum)")
    for bars in (b1, b2):
        for bar in bars:
            h = bar.get_height()
            ax.text(bar.get_x() + bar.get_width() / 2, h + 4, f"{int(h)}",
                    ha="center", va="bottom", fontsize=10.0, fontweight="bold", color=DARK)
    ax.set_xticks(x)
    ax.set_xticklabels(cats, fontsize=10.0)
    ax.set_ylabel("Pipeline Runs in 7-Day Replay", fontsize=10.2)
    ax.set_ylim(0, 198)
    ax.grid(axis="y", linestyle=":", alpha=0.7)
    ax.legend(loc="upper right", frameon=True, facecolor="white", edgecolor="#CBD5E1")
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    save_fig(fig, "Fig7_4_Run_Counts.png")


def make_cpu_hours():
    fig, ax = plt.subplots(figsize=(6.4, 2.55))
    labels = ["SupplySense AI\n(47 valid runs)", "Cron (60 min)\n(168 runs)"]
    vals = [4.15, 14.82]
    colors = [NAVY, "#94A3B8"]
    ax.barh(labels, vals, height=0.52, color=colors, edgecolor=DARK, linewidth=0.8)
    ax.text(4.15 + 0.35, 0, "4.15 h  (-72.0% compute saved)", va="center", fontsize=10.0, fontweight="bold", color=CRIMSON)
    ax.text(14.82 + 0.35, 1, "14.82 h", va="center", fontsize=10.0, fontweight="bold", color=DARK)
    ax.set_xlim(0, 20.5)
    ax.set_xlabel("Cumulative CPU Time Across 7-Day Replay (hours)", fontsize=10.2)
    ax.grid(axis="x", linestyle=":", alpha=0.7)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    save_fig(fig, "Fig7_5_CPU_Hours.png")


def make_latency():
    fig, ax = plt.subplots(figsize=(6.4, 3.6))
    cats = ["Mean Trigger Latency", "Maximum Trigger Latency"]
    cron_sec = [28.4 * 60, 59.8 * 60]
    ss_sec = [4.2, 8.1]
    x = np.arange(len(cats))
    w = 0.34
    ax.bar(x - w / 2, cron_sec, width=w, color="#94A3B8", edgecolor=DARK, linewidth=0.8, label="Cron Baseline (60 min)")
    ax.bar(x + w / 2, ss_sec, width=w, color=NAVY, edgecolor=DARK, linewidth=0.8, label="SupplySense AI (Event-Gated)")
    ax.set_yscale("log")
    ax.set_ylim(1, 22000)

    ax.text(x[0] - w / 2, cron_sec[0] * 1.25, "28.4 min (1,704 s)", ha="center", va="bottom", fontsize=9.6, fontweight="bold")
    ax.text(x[1] - w / 2, cron_sec[1] * 1.25, "59.8 min (3,588 s)", ha="center", va="bottom", fontsize=9.6, fontweight="bold")
    ax.text(x[0] + w / 2, ss_sec[0] * 1.35, "4.2 s (-99.75%)", ha="center", va="bottom", fontsize=9.8, fontweight="bold", color=NAVY)
    ax.text(x[1] + w / 2, ss_sec[1] * 1.35, "8.1 s (-99.77%)", ha="center", va="bottom", fontsize=9.8, fontweight="bold", color=NAVY)

    ax.set_xticks(x)
    ax.set_xticklabels(cats, fontsize=10.2)
    ax.set_ylabel("Trigger Delay (seconds, logarithmic scale)", fontsize=10.2)
    ax.grid(axis="y", linestyle=":", alpha=0.7)
    ax.legend(loc="upper left", frameon=True, facecolor="white", edgecolor="#CBD5E1")
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    save_fig(fig, "Fig7_6_Trigger_Latency.png")


def make_category_r2():
    fig, ax = plt.subplots(figsize=(6.4, 3.65))
    cats = ["Bed &\nBath", "Health &\nBeauty", "Sports &\nLeisure", "Computer\nAccess.", "Furniture\n& Decor", "Watches\n& Gifts", "All 70 Cats\n(Wtd. Avg.)"]
    r2s = [0.8942, 0.8875, 0.8810, 0.8763, 0.8791, 0.8690, 0.8806]
    x = np.arange(len(cats))
    colors = [NAVY] * 6 + [TEAL]
    bars = ax.bar(x, r2s, width=0.56, color=colors, edgecolor=DARK, linewidth=0.8)
    ax.axhline(0.8124, color=CRIMSON, linestyle="--", linewidth=1.5, label="Cron Baseline All 70 Categories (R² = 0.8124, 19 partial joins)")
    for bar, v in zip(bars, r2s):
        ax.text(bar.get_x() + bar.get_width() / 2, v + 0.0025, f"{v:.4f}",
                ha="center", va="bottom", fontsize=8.8, fontweight="bold", color=DARK)
    ax.set_xticks(x)
    ax.set_xticklabels(cats, fontsize=9.0)
    ax.set_ylabel(r"Coefficient of Determination ($R^2$)", fontsize=10.0)
    ax.set_ylim(0.79, 0.916)
    ax.grid(axis="y", linestyle=":", alpha=0.7)
    ax.legend(loc="upper center", bbox_to_anchor=(0.5, 1.13), frameon=True, facecolor="white", edgecolor="#CBD5E1")
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    save_fig(fig, "Fig7_7_Category_R2.png")


def make_rmse_vol():
    fig, ax = plt.subplots(figsize=(6.4, 3.65))
    vols = np.array([74.5, 92.1, 98.7, 121.4, 152.6, 184.2])
    rmses = np.array([3.84, 4.21, 4.65, 5.42, 6.78, 8.14])
    names = ["Watches & Gifts\n(MAPE 16.3%)", "Furniture\n(14.9%)", "Computers\n(15.2%)", "Sports\n(14.6%)", "Health & Beauty\n(13.1%)", "Bed & Bath\n(MAPE 12.4%)"]
    offsets = [(-22, 18), (10, -24), (-48, 14), (10, -22), (-74, 14), (-82, 14)]
    m, b = np.polyfit(vols, rmses, 1)
    x_line = np.linspace(68, 192, 50)
    ax.plot(x_line, m * x_line + b, color=SLATE, linestyle="--", linewidth=1.3, label="Linear scaling trend (MAPE 12.4%–16.3%)")
    ax.scatter(vols, rmses, color=NAVY, s=75, zorder=4, label="Top 6 highest-volume categories")
    for vx, vy, nm, (dx, dy) in zip(vols, rmses, names, offsets):
        ax.annotate(nm, (vx, vy), xytext=(dx, dy), textcoords="offset points",
                    fontsize=8.6, color=DARK, fontweight="bold")
    ax.set_xlabel("Mean Weekly Category Demand Volume (units / week)", fontsize=10.0)
    ax.set_ylabel("Holdout Forecast RMSE (units / week)", fontsize=10.0)
    ax.set_xlim(62, 198)
    ax.set_ylim(3.0, 9.2)
    ax.grid(True, linestyle=":", alpha=0.65)
    ax.legend(loc="lower right", frameon=True, facecolor="white", edgecolor="#CBD5E1")
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    save_fig(fig, "Fig7_8_RMSE_Volume.png")


def make_improvements():
    fig, ax = plt.subplots(figsize=(6.4, 3.2))
    metrics = [
        "Forecast R² Gain (Synced Joins)",
        "CPU Hours Saved",
        "Mean Trigger Latency Cut",
        "Premature Starts Eliminated",
        "Redundant Runs Eliminated",
        "Total Pipeline Runs Cut",
    ]
    vals = [8.39, 72.0, 99.75, 100.0, 100.0, 72.0]
    labels = ["+8.39%", "-72.0%", "-99.75%", "-100%", "-100%", "-72.0%"]
    colors = [TEAL, NAVY, NAVY, NAVY, NAVY, NAVY]
    y = np.arange(len(metrics))
    ax.barh(y, vals, height=0.56, color=colors, edgecolor=DARK, linewidth=0.8)
    for yi, v, lbl in zip(y, vals, labels):
        ax.text(v + 2.0, yi, lbl, va="center", fontsize=9.8, fontweight="bold", color=TEAL if "+" in lbl else DARK)
    ax.set_yticks(y)
    ax.set_yticklabels(metrics, fontsize=9.6)
    ax.set_xlim(0, 122)
    ax.set_xlabel("Measured Relative Improvement Over 60-Minute Cron Baseline (%)", fontsize=10.0)
    ax.grid(axis="x", linestyle=":", alpha=0.7)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    save_fig(fig, "Fig7_9_Relative_Gains.png")


if __name__ == "__main__":
    make_project_glance()
    make_arch_5plane()
    make_event_flow()
    make_dag_recovery()
    make_ui_screenshot()
    make_arrival_cycle()
    make_cron_vs_event()
    make_olist_split()
    make_run_counts()
    make_cpu_hours()
    make_latency()
    make_category_r2()
    make_rmse_vol()
    make_improvements()
    print("All 14 high-DPI report figures generated in", OUT_DIR)
