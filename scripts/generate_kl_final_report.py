"""
Master generator for KL University Cluster A (Software Systems Engineering)
Final Project Report (Team B34 - SupplySense AI).

Outputs:
  - docs/BTech_CSE_B34_SupplySense_AI_FinalReport.docx
  - docs/BTech_CSE_B34_SupplySense_AI_FinalReport.pdf (updated via MS Word COM)
"""

import os
import sys
from pathlib import Path
import docx

SCRIPTS_DIR = Path(__file__).resolve().parent
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

from report_helpers import register_report_styles
from report_sections_front import STUDENTS, build_front_matter, build_chapters_1_to_5
from report_sections_back import build_chapters_6_to_10, build_appendices


def build_final_report(output_docx: Path, individual_student: tuple[str, str] | None = None) -> Path:
    doc = docx.Document()
    register_report_styles(doc)
    build_front_matter(doc, individual_student=individual_student)
    build_chapters_1_to_5(doc)
    build_chapters_6_to_10(doc)
    build_appendices(doc)

    output_docx.parent.mkdir(parents=True, exist_ok=True)
    doc.save(str(output_docx))
    print(f"Saved Word report: {output_docx} ({output_docx.stat().st_size:,} bytes)")
    return output_docx


def build_individual_reports(out_dir: Path, v1_naming: bool = False) -> list[Path]:
    out_dir.mkdir(parents=True, exist_ok=True)
    generated = []
    for name, uid in STUDENTS:
        slug = name.title().replace(" ", "_")
        fname = (
            f"{uid}_{slug}_SupplySenseAI_Individual_Report.docx"
            if v1_naming
            else f"{uid}_{slug}_SupplySenseAI_Report_v2.docx"
        )
        docx_path = out_dir / fname
        generated.append(build_final_report(docx_path, individual_student=(name, uid)))
    return generated


if __name__ == "__main__":
    repo_root = SCRIPTS_DIR.parent
    if "--v1" in sys.argv:
        v1_dir = repo_root / "docs" / "v1"
        build_final_report(v1_dir / "Y23_BTechCSE_B34_SupplySenseAI_Group_Report.docx")
        build_individual_reports(v1_dir, v1_naming=True)
    elif "--individuals" in sys.argv:
        build_individual_reports(repo_root / "docs" / "individual_reports")
    else:
        out_docx = repo_root / "docs" / "Y23_BTechCSE_B34_SupplySenseAI_FinalReport_v2.docx"
        build_final_report(out_docx)
