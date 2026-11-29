"""
Generate publication-grade IEEEtran figures (1:1 column scale: 3.5 in wide, 300 DPI)
matching SupplySense AI's exact codebase and experimental results.
"""

import os
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patches as patches
from matplotlib.patches import FancyBboxPatch, Polygon

OUT_DIR = "docs/figures"
os.makedirs(OUT_DIR, exist_ok=True)

# IEEE Publication Styling (1:1 column scale = 3.5 inches wide)
plt.rcParams.update({
    "font.family": "serif",
    "font.serif": ["Times New Roman", "DejaVu Serif", "Liberation Serif"],
    "mathtext.fontset": "stix",
    "font.size": 8.5,
    "axes.titlesize": 9.0,
    "axes.labelsize": 8.5,
    "xtick.labelsize": 8.0,
    "ytick.labelsize": 8.0,
    "legend.fontsize": 7.8,
    "axes.linewidth": 0.7,
    "grid.linewidth": 0.45,
    "lines.linewidth": 1.3,
    "figure.dpi": 300,
    "savefig.dpi": 300,
    "savefig.bbox": "tight",
    "savefig.pad_inches": 0.04,
})

# Classic muted academic palette (grayscale-friendly + crisp IEEE navy/slate/crimson)
NAVY = "#1e3a5f"
SLATE = "#64748b"
LIGHT_SLATE = "#cbd5e1"
DARK_TEXT = "#111827"
CRIMSON = "#b91c1c"
TEAL = "#0f766e"
AMBER = "#b45309"
BOX_BG = "#f8fafc"
BOX_ALT = "#eff6ff"


def save_fig(fig, name):
    fig.savefig(os.path.join(OUT_DIR, f"{name}.png"), dpi=300)
    fig.savefig(os.path.join(OUT_DIR, f"{name}.pdf"))
    plt.close(fig)


# ---------------------------------------------------------------------------
# Fig. 1: Schematic of one arrival cycle (Picture1)
# ---------------------------------------------------------------------------
def make_fig1():
    fig, ax = plt.subplots(figsize=(3.5, 2.25))
    datasets = ["Inventory", "Payments", "Order Items", "Orders"]
    arrivals = [3.5, 2.3, 0.7, 0.4]  # hours into cycle
    y_pos = np.arange(len(datasets))

    # Horizontal track lines
    for y in y_pos:
        ax.hlines(y, 0, 6.0, color="#e2e8f0", linewidth=0.9, zorder=1)

    # Hourly cron ticks
    cron_ticks = [1, 2, 3, 4, 5, 6]
    cron_labels = ["P", "P", "L", "L", "R", "R"]
    for t, lbl in zip(cron_ticks, cron_labels):
        ax.axvline(t, color="#94a3b8", linestyle="--", linewidth=0.85, zorder=2)
        ax.text(t, 3.65, lbl, ha="center", va="bottom", fontsize=8.0,
                fontweight="bold", color="#475569")

    # Arrival dots
    ax.scatter(arrivals, y_pos, color=NAVY, s=36, zorder=4, label="Dataset arrival")

    # Event-conditioned trigger line (when 3 of 4 are ready at t = 2.3h)
    trig_t = 2.3
    ax.plot([trig_t, trig_t], [-0.75, 3.62], color=CRIMSON, linestyle="-", linewidth=1.6, zorder=3)
    ax.scatter([trig_t], [1], color=CRIMSON, marker="*", s=110, zorder=5)

    # Callout box for trigger
    ax.annotate(
        "Triggered (3 of 4 ready)",
        xy=(trig_t, 0.18),
        xytext=(2.65, -0.45),
        fontsize=7.8,
        fontweight="bold",
        color=CRIMSON,
        bbox=dict(boxstyle="round,pad=0.22", fc="#fef2f2", ec="#fca5a5", lw=0.7),
        arrowprops=dict(arrowstyle="->", color=CRIMSON, lw=0.9),
        zorder=6,
    )

    ax.set_yticks(y_pos)
    ax.set_yticklabels(datasets, fontsize=8.2, color=DARK_TEXT)
    ax.set_xlim(0, 6.2)
    ax.set_ylim(-0.75, 4.35)
    ax.set_xticks([0, 1, 2, 3, 4, 5, 6])
    ax.set_xlabel("Elapsed Time in Cycle (hours)", fontsize=8.5)
    ax.text(3.0, 4.12, "Cron Ticks — P: Premature   L: Late   R: Redundant",
            ha="center", va="bottom", fontsize=7.5, color="#475569", zorder=8,
            bbox=dict(boxstyle="round,pad=0.18", fc="#f8fafc", ec="#cbd5e1", lw=0.6))
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    save_fig(fig, "Picture1")


# ---------------------------------------------------------------------------
# Fig. 2: Scheduled vs Event-Conditioned Execution (Picture2)
# ---------------------------------------------------------------------------
def draw_box(ax, x, y, w, h, text, fc="#ffffff", ec=NAVY, lw=0.9, fontsize=7.8, bold=False, tc=DARK_TEXT):
    rect = FancyBboxPatch(
        (x, y), w, h,
        boxstyle="round,pad=0.02,rounding_size=0.05",
        facecolor=fc, edgecolor=ec, linewidth=lw, zorder=3
    )
    ax.add_patch(rect)
    ax.text(
        x + w / 2, y + h / 2, text,
        ha="center", va="center", fontsize=fontsize,
        fontweight="bold" if bold else "normal", color=tc, zorder=4
    )


def draw_arrow(ax, x1, y1, x2, y2, color="#334155", ls="-", lw=0.9):
    ax.annotate(
        "", xy=(x2, y2), xytext=(x1, y1),
        arrowprops=dict(arrowstyle="-|>,head_width=0.18,head_length=0.28",
                        color=color, linestyle=ls, linewidth=lw),
        zorder=2
    )


def make_fig2():
    fig, ax = plt.subplots(figsize=(4.2, 2.4))
    ax.set_xlim(0, 10.6)
    ax.set_ylim(0, 5.5)
    ax.axis("off")

    # Top lane: Scheduled Cron
    ax.text(0.15, 5.05, "A. Scheduled Execution (Cron)", fontsize=8.5, fontweight="bold", color=DARK_TEXT)
    w, h = 2.25, 1.10
    y1 = 3.55
    draw_box(ax, 0.15, y1, w, h, "Wall-Clock\nTimer Tick", fc="#f1f5f9", ec="#64748b", fontsize=7.6)
    draw_box(ax, 2.85, y1, w, h, "Pipeline\nStarts", fc="#f1f5f9", ec="#64748b", fontsize=7.6)
    draw_box(ax, 5.55, y1, w, h, "Join with\nStale Table", fc="#fef2f2", ec=CRIMSON, fontsize=7.6)
    draw_box(ax, 8.25, y1, w, h, "Null-Padded\nFeatures", fc="#fef2f2", ec=CRIMSON, bold=True, tc=CRIMSON, fontsize=7.5)
    for x in [2.40, 5.10, 7.80]:
        draw_arrow(ax, x, y1 + h / 2, x + 0.45, y1 + h / 2, color="#64748b")
    ax.text(5.3, 3.12, "Degraded inputs propagate to stock orders", ha="center", fontsize=7.5, style="italic", color=CRIMSON)

    # Divider
    ax.plot([0.15, 10.45], [2.75, 2.75], color="#cbd5e1", linestyle=":", linewidth=0.8)

    # Bottom lane: Event-Conditioned
    ax.text(0.15, 2.25, "B. Event-Conditioned Execution (SupplySense AI)", fontsize=8.5, fontweight="bold", color=NAVY)
    y2 = 0.85
    draw_box(ax, 0.15, y2, w, h, "Kafka Event\nArrival", fc="#eff6ff", ec=NAVY, fontsize=7.6)
    draw_box(ax, 2.85, y2, w, h, "Readiness\nC(p) Holds?", fc="#eff6ff", ec=NAVY, fontsize=7.6)
    draw_box(ax, 5.55, y2, w, h, "Locked DAG\nExecution", fc="#ecfdf5", ec=TEAL, fontsize=7.5)
    draw_box(ax, 8.25, y2, w, h, "Synced\nForecasts", fc="#ecfdf5", ec=TEAL, bold=True, tc=TEAL, fontsize=7.5)
    for x in [2.40, 5.10, 7.80]:
        draw_arrow(ax, x, y2 + h / 2, x + 0.45, y2 + h / 2, color=NAVY)
    ax.text(5.3, 0.35, "Runs once per cycle, strictly on verified inputs", ha="center", fontsize=7.5, style="italic", color=TEAL)

    save_fig(fig, "Picture2")


# ---------------------------------------------------------------------------
# Fig. 3: Real 5-Plane Architecture Diagram (Picture3) - NO Redis!
# ---------------------------------------------------------------------------
def make_fig3():
    fig, ax = plt.subplots(figsize=(4.2, 4.3))
    ax.set_xlim(0, 10.6)
    ax.set_ylim(0, 11.4)
    ax.axis("off")

    planes = [
        (8.95, 2.20, "P1", "Event Ingestion & CDC", "Olist Replay / Debezium 2.7.3 CDC\nApache Kafka 4.3.1 (topic: dataset-events)\nDeterministic key deduplication", "#eff6ff", NAVY),
        (6.65, 1.80, "P2", "State & Audit Store", "MySQL 8.0 (InnoDB row-level locks)\ndataset_events · dataset_status\npipeline_decisions · pipeline_executions", "#f8fafc", "#334155"),
        (4.55, 1.60, "P3", "Dependency Evaluator", "Condition Engine: ALL · QUORUM m/n · ANY\nNested AST Evaluator (AND / OR / NOT)", "#eff6ff", NAVY),
        (2.45, 1.60, "P4", "Execution Control", "Atomic Run Lock -> Apache Airflow 2.9.3\n6-Task XGBoost DAG (supplysense_exec_<id>)", "#f0fdf4", TEAL),
        (0.35, 1.60, "P5", "Analytics & Telemetry", "XGBoost Forecaster (70 categories, 11 features)\nFastAPI EventHub SSE -> React 18 Dashboard", "#f8fafc", "#334155"),
    ]

    for y, h, pid, title, body, fc, ec in planes:
        rect = FancyBboxPatch(
            (0.20, y), 7.85, h,
            boxstyle="round,pad=0.02,rounding_size=0.08",
            facecolor=fc, edgecolor=ec, linewidth=1.0, zorder=2
        )
        ax.add_patch(rect)
        badge = FancyBboxPatch(
            (0.38, y + h - 0.54), 0.72, 0.38,
            boxstyle="round,pad=0.01,rounding_size=0.05",
            facecolor=ec, edgecolor=ec, linewidth=0.6, zorder=3
        )
        ax.add_patch(badge)
        ax.text(0.74, y + h - 0.35, pid, ha="center", va="center", color="#ffffff", fontsize=8.0, fontweight="bold", zorder=4)
        ax.text(1.26, y + h - 0.35, title, ha="left", va="center", color=DARK_TEXT, fontsize=8.4, fontweight="bold", zorder=4)
        ax.text(4.12, y + (h - 0.54) / 2, body, ha="center", va="center", color="#334155", fontsize=7.2, linespacing=1.28, zorder=4)

    for y_top, y_bot in [(8.95, 8.45), (6.65, 6.15), (4.55, 4.05), (2.45, 1.95)]:
        draw_arrow(ax, 4.12, y_top, 4.12, y_bot, color=DARK_TEXT, lw=1.1)

    ax.plot([8.05, 8.95, 8.95], [3.25, 3.25, 7.55], color=CRIMSON, linestyle="--", linewidth=1.1, zorder=2)
    draw_arrow(ax, 8.95, 7.55, 8.08, 7.55, color=CRIMSON, ls="--", lw=1.1)
    ax.text(9.12, 5.45, "Cycle Reset:\nClear consumed\nREADY flags &\nadvance\nwatermark", ha="left", va="center",
            fontsize=7.2, color=CRIMSON, fontweight="bold", linespacing=1.25)

    save_fig(fig, "Picture3")


# ---------------------------------------------------------------------------
# Fig. 4: Event Lifecycle & Deduplication Flowchart (Picture4)
# ---------------------------------------------------------------------------
def make_fig4():
    fig, ax = plt.subplots(figsize=(4.2, 4.2))
    ax.set_xlim(0, 10.6)
    ax.set_ylim(0, 11.2)
    ax.axis("off")

    def draw_diamond(cx, cy, w, h, text):
        pts = np.array([[cx, cy + h / 2], [cx + w / 2, cy], [cx, cy - h / 2], [cx - w / 2, cy]])
        poly = Polygon(pts, closed=True, facecolor="#eff6ff", edgecolor=NAVY, linewidth=0.95, zorder=3)
        ax.add_patch(poly)
        ax.text(cx, cy, text, ha="center", va="center", fontsize=7.4, color=DARK_TEXT, zorder=4)

    draw_box(ax, 0.75, 9.85, 6.1, 0.90, "Kafka Event e = <d, t, key, payload>", fc="#f1f5f9", ec="#334155", bold=True, fontsize=7.6)
    draw_arrow(ax, 3.8, 9.85, 3.8, 9.15)

    draw_diamond(3.8, 8.35, 4.6, 1.55, "Duplicate key\nin SQL / seen?")
    draw_arrow(ax, 6.1, 8.35, 7.35, 8.35)
    ax.text(6.62, 8.55, "Yes", fontsize=7.3, fontweight="bold", color=CRIMSON)
    draw_box(ax, 7.35, 7.90, 2.95, 0.90, "Drop Event\n(Idempotent)", fc="#fef2f2", ec=CRIMSON, fontsize=7.4, tc=CRIMSON)

    draw_arrow(ax, 3.8, 7.55, 3.8, 6.95)
    ax.text(4.0, 7.22, "No", fontsize=7.3, fontweight="bold", color=TEAL)

    draw_box(ax, 0.75, 6.05, 6.1, 0.90, "TX: S(d) = READY; append audit row", fc="#f8fafc", ec="#334155", fontsize=7.5)
    draw_arrow(ax, 3.8, 6.05, 3.8, 5.45)

    draw_diamond(3.8, 4.65, 4.7, 1.55, "C_p(S) true &\nstate = WAITING?")
    draw_arrow(ax, 6.15, 4.65, 7.35, 4.65)
    ax.text(6.62, 4.85, "No", fontsize=7.3, fontweight="bold", color="#64748b")
    draw_box(ax, 7.35, 4.20, 2.95, 0.90, "Emit BLOCK;\nStay WAITING", fc="#f8fafc", ec="#64748b", fontsize=7.4)

    draw_arrow(ax, 3.8, 3.85, 3.8, 3.25)
    ax.text(4.0, 3.52, "Yes", fontsize=7.3, fontweight="bold", color=TEAL)

    draw_box(ax, 0.75, 2.35, 6.1, 0.90, "Acquire InnoDB Lock; RUNNING;\nDispatch Airflow DAG", fc="#ecfdf5", ec=TEAL, bold=True, fontsize=7.4)

    # Clean orthogonal T-branch to Success / Failure
    ax.plot([3.8, 3.8], [2.35, 1.95], color="#334155", linewidth=0.95)
    ax.plot([2.55, 7.85], [1.95, 1.95], color="#334155", linewidth=0.95)
    draw_arrow(ax, 2.55, 1.95, 2.55, 1.55)
    draw_arrow(ax, 7.85, 1.95, 7.85, 1.55)

    draw_box(ax, 0.30, 0.25, 4.50, 1.30, "Success:\nAdvance watermark;\nReset S(d) -> WAITING", fc="#ecfdf5", ec=TEAL, fontsize=7.3)
    draw_box(ax, 5.55, 0.25, 4.60, 1.30, "Failure:\nAudit FAILED status;\nRetain READY flags", fc="#fef2f2", ec=CRIMSON, fontsize=7.3)

    save_fig(fig, "Picture4")


# ---------------------------------------------------------------------------
# Fig. 5: Temporal Split of Olist Orders (Picture5)
# ---------------------------------------------------------------------------
def make_fig5():
    fig, ax = plt.subplots(figsize=(3.5, 1.65))
    ax.barh([0], [79885], color=NAVY, height=0.45, label="History: 79,885 orders (80.3%)")
    ax.barh([0], [19556], left=[79885], color="#94a3b8", hatch="///", edgecolor=DARK_TEXT, linewidth=0.6,
            height=0.45, label="Replayed stream: 19,556 orders (19.7%)")

    ax.axvline(79885, color=CRIMSON, linestyle="--", linewidth=1.3)
    ax.text(79885, 0.34, "Split: 28 May 2018", ha="center", va="bottom",
            fontsize=8.0, fontweight="bold", color=CRIMSON)

    ax.set_yticks([])
    ax.set_xlim(0, 102000)
    ax.set_ylim(-0.45, 0.55)
    ax.set_xticks([0, 20000, 40000, 60000, 80000, 100000])
    ax.set_xticklabels(["0", "20k", "40k", "60k", "80k", "100k"])
    ax.set_xlabel("Olist Customer Orders (Total = 99,441)", fontsize=8.5)
    ax.legend(loc="upper center", bbox_to_anchor=(0.5, -0.35), ncol=1, frameon=False)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.spines["left"].set_visible(False)
    save_fig(fig, "Picture5")


# ---------------------------------------------------------------------------
# Fig. 6: Pipeline Run Counts Over 7-Day Window (Picture6)
# ---------------------------------------------------------------------------
def make_fig6():
    fig, ax = plt.subplots(figsize=(3.5, 2.25))
    cats = ["Total Runs", "Redundant", "Premature"]
    cron_vals = [168, 121, 19]
    ss_vals = [47, 0, 0]
    x = np.arange(len(cats))
    w = 0.34

    b1 = ax.bar(x - w / 2, cron_vals, width=w, color="#94a3b8", edgecolor=DARK_TEXT, linewidth=0.6, label="Cron (60 min)")
    b2 = ax.bar(x + w / 2, ss_vals, width=w, color=NAVY, edgecolor=DARK_TEXT, linewidth=0.6, label="SupplySense AI")

    for bars in (b1, b2):
        for bar in bars:
            h = bar.get_height()
            ax.text(bar.get_x() + bar.get_width() / 2, h + 4, f"{int(h)}",
                    ha="center", va="bottom", fontsize=8.0, fontweight="bold", color=DARK_TEXT)

    ax.set_xticks(x)
    ax.set_xticklabels(cats, fontsize=8.5)
    ax.set_ylabel("Runs in 7-Day Replay", fontsize=8.5)
    ax.set_ylim(0, 195)
    ax.grid(axis="y", linestyle=":", alpha=0.7)
    ax.legend(loc="upper right", frameon=True, facecolor="#ffffff", edgecolor="#e2e8f0")
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    save_fig(fig, "Picture6")


# ---------------------------------------------------------------------------
# Fig. 7: Total CPU Time (Picture7)
# ---------------------------------------------------------------------------
def make_fig7():
    fig, ax = plt.subplots(figsize=(3.5, 1.75))
    labels = ["SupplySense AI", "Cron (60 min)"]
    vals = [4.15, 14.82]
    colors = [NAVY, "#94a3b8"]

    bars = ax.barh(labels, vals, height=0.52, color=colors, edgecolor=DARK_TEXT, linewidth=0.6)
    ax.text(4.15 + 0.35, 0, "4.15 h  (-72.0%)", va="center", fontsize=8.3, fontweight="bold", color=CRIMSON)
    ax.text(14.82 + 0.35, 1, "14.82 h", va="center", fontsize=8.3, fontweight="bold", color=DARK_TEXT)

    ax.set_xlim(0, 18.8)
    ax.set_xlabel("Total CPU Time (hours)", fontsize=8.5)
    ax.grid(axis="x", linestyle=":", alpha=0.7)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    save_fig(fig, "Picture7")


# ---------------------------------------------------------------------------
# Fig. 8: Trigger Latency Log Scale (Picture8)
# ---------------------------------------------------------------------------
def make_fig8():
    fig, ax = plt.subplots(figsize=(3.5, 2.3))
    cats = ["Mean Latency", "Max Latency"]
    cron_sec = [28.4 * 60, 59.8 * 60]
    ss_sec = [4.2, 8.1]
    x = np.arange(len(cats))
    w = 0.34

    b1 = ax.bar(x - w / 2, cron_sec, width=w, color="#94a3b8", edgecolor=DARK_TEXT, linewidth=0.6, label="Cron (60 min)")
    b2 = ax.bar(x + w / 2, ss_sec, width=w, color=NAVY, edgecolor=DARK_TEXT, linewidth=0.6, label="SupplySense AI")

    ax.set_yscale("log")
    ax.set_ylim(1, 25000)

    ax.text(x[0] - w / 2, cron_sec[0] * 1.25, "28.4 min", ha="center", va="bottom", fontsize=8.0, fontweight="bold")
    ax.text(x[1] - w / 2, cron_sec[1] * 1.25, "59.8 min", ha="center", va="bottom", fontsize=8.0, fontweight="bold")
    ax.text(x[0] + w / 2, ss_sec[0] * 1.35, "4.2 s", ha="center", va="bottom", fontsize=8.2, fontweight="bold", color=NAVY)
    ax.text(x[1] + w / 2, ss_sec[1] * 1.35, "8.1 s", ha="center", va="bottom", fontsize=8.2, fontweight="bold", color=NAVY)

    ax.set_xticks(x)
    ax.set_xticklabels(cats, fontsize=8.5)
    ax.set_ylabel("Trigger Latency (s, log scale)", fontsize=8.5)
    ax.grid(axis="y", linestyle=":", alpha=0.7)
    ax.legend(loc="upper center", bbox_to_anchor=(0.5, 1.15), ncol=2, frameon=False)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    save_fig(fig, "Picture8")


# ---------------------------------------------------------------------------
# Fig. 9: R2 by Category (Picture9)
# ---------------------------------------------------------------------------
def make_fig9():
    fig, ax = plt.subplots(figsize=(3.65, 2.4))
    cats = ["Bed &\nBath", "Health\nBeauty", "Sports\nLeisure", "Comp.\nAccess.", "Furn. &\nDecor", "Watches\n& Gifts", "All 70\nAvg."]
    r2s = [0.8942, 0.8875, 0.8810, 0.8763, 0.8791, 0.8690, 0.8806]
    x = np.arange(len(cats))
    colors = [NAVY] * 6 + [TEAL]

    bars = ax.bar(x, r2s, width=0.58, color=colors, edgecolor=DARK_TEXT, linewidth=0.6)
    ax.axhline(0.8124, color=CRIMSON, linestyle="--", linewidth=1.2, label="Cron baseline, all 70 (0.8124)")

    for bar, v in zip(bars, r2s):
        ax.text(bar.get_x() + bar.get_width() / 2, v + 0.0025, f"{v:.3f}",
                ha="center", va="bottom", fontsize=7.4, fontweight="bold", color=DARK_TEXT)

    ax.set_xticks(x)
    ax.set_xticklabels(cats, fontsize=7.2)
    ax.set_ylabel(r"Coefficient of Determination ($R^2$)", fontsize=8.2)
    ax.set_ylim(0.79, 0.915)
    ax.grid(axis="y", linestyle=":", alpha=0.7)
    ax.legend(loc="upper center", bbox_to_anchor=(0.5, 1.14), ncol=1, frameon=False)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    save_fig(fig, "Picture9")


# ---------------------------------------------------------------------------
# Fig. 10: RMSE vs Category Sales Volume (Picture10)
# ---------------------------------------------------------------------------
def make_fig10():
    fig, ax = plt.subplots(figsize=(3.5, 2.25))
    vols = np.array([74.5, 92.1, 98.7, 121.4, 152.6, 184.2])
    rmses = np.array([3.84, 4.21, 4.65, 5.42, 6.78, 8.14])
    names = ["Watches", "Furniture", "Computers", "Sports", "Health", "Bed/Bath"]
    offsets = [(-12, 8), (7, -10), (-36, 8), (7, -10), (7, -10), (-40, -10)]

    m, b = np.polyfit(vols, rmses, 1)
    x_line = np.linspace(68, 192, 50)
    ax.plot(x_line, m * x_line + b, color="#64748b", linestyle="--", linewidth=1.0, zorder=1, label="Linear trend (MAPE 12.4%–16.3%)")
    ax.scatter(vols, rmses, color=NAVY, s=42, zorder=3, label="Top 6 categories")

    for vx, ry, nm, (dx, dy) in zip(vols, rmses, names, offsets):
        ax.annotate(nm, (vx, ry), xytext=(dx, dy), textcoords="offset points",
                    fontsize=7.8, fontweight="bold", color=DARK_TEXT)

    ax.set_xlabel("Mean Weekly Volume (units)", fontsize=8.5)
    ax.set_ylabel("RMSE (units/week)", fontsize=8.5)
    ax.set_xlim(65, 198)
    ax.set_ylim(3.2, 8.85)
    ax.grid(True, linestyle=":", alpha=0.7)
    ax.legend(loc="upper center", bbox_to_anchor=(0.5, 1.15), ncol=2, frameon=False)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    save_fig(fig, "Picture10")


# ---------------------------------------------------------------------------
# Fig. 11: Improvement Over Cron Baseline (Picture11)
# ---------------------------------------------------------------------------
def make_fig11():
    fig, ax = plt.subplots(figsize=(3.5, 2.2))
    metrics = ["Forecast R²", "CPU Time", "Mean Latency", "Premature Runs", "Redundant Runs", "Pipeline Runs"]
    magnitudes = [8.39, 72.0, 99.75, 100.0, 100.0, 72.0]
    labels = ["+8.39%", "-72.0%", "-99.75%", "-100%", "-100%", "-72.0%"]
    colors = [TEAL, NAVY, NAVY, NAVY, NAVY, NAVY]
    y = np.arange(len(metrics))

    bars = ax.barh(y, magnitudes, height=0.58, color=colors, edgecolor=DARK_TEXT, linewidth=0.6)
    for bar, lbl in zip(bars, labels):
        w = bar.get_width()
        ax.text(w + 2.0, bar.get_y() + bar.get_height() / 2, lbl,
                va="center", fontsize=8.0, fontweight="bold", color=DARK_TEXT)

    ax.set_yticks(y)
    ax.set_yticklabels(metrics, fontsize=8.0)
    ax.set_xlim(0, 124)
    ax.set_xlabel("Relative Change vs. Cron Baseline (%)", fontsize=8.3)
    ax.grid(axis="x", linestyle=":", alpha=0.7)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    save_fig(fig, "Picture11")


if __name__ == "__main__":
    make_fig1()
    make_fig2()
    make_fig3()
    make_fig4()
    make_fig5()
    make_fig6()
    make_fig7()
    make_fig8()
    make_fig9()
    make_fig10()
    make_fig11()
    print("Generated all 11 IEEE figures (PNG + PDF) in", OUT_DIR)
