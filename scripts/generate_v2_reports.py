"""
Generator for v2 KL University Capstone Final Reports into docs/v2/:
  - docs/v2/Y23_BTechCSE_B34_SupplySenseAI_Group_Report.docx (+ .pdf via Word COM)
  - docs/v2/<UID>_<Name>_SupplySenseAI_Individual_Report.docx (+ .pdf via Word COM)
"""

import sys
from pathlib import Path
import docx

SCRIPTS_DIR = Path(__file__).resolve().parent
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

from report_v2_helpers import register_v2_styles
from report_v2_front import STUDENTS, build_v2_front_matter, build_v2_chapters_1_to_5
from report_v2_back import build_v2_chapters_6_to_10, build_v2_appendices


def build_v2_report(output_docx: Path, individual_student: tuple[str, str] | None = None) -> Path:
    doc = docx.Document()
    register_v2_styles(doc)
    build_v2_front_matter(doc, individual_student=individual_student)
    build_v2_chapters_1_to_5(doc)
    build_v2_chapters_6_to_10(doc)
    build_v2_appendices(doc)

    output_docx.parent.mkdir(parents=True, exist_ok=True)
    doc.save(str(output_docx))
    print(f"Saved v2 Word report: {output_docx} ({output_docx.stat().st_size:,} bytes)")
    return output_docx


if __name__ == "__main__":
    v2_dir = SCRIPTS_DIR.parent / "docs" / "v2"
    build_v2_report(v2_dir / "Y23_BTechCSE_B34_SupplySenseAI_Group_Report.docx")
    for name, uid in STUDENTS:
        slug = name.title().replace(" ", "_")
        build_v2_report(
            v2_dir / f"{uid}_{slug}_SupplySenseAI_Individual_Report.docx",
            individual_student=(name, uid),
        )
