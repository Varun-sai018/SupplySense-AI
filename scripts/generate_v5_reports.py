"""
Generator for v5 KL University Capstone Final Reports into docs/v5/:
  - docs/v5/Y23_BTechCSE_B34_Group_Report.docx (+ .pdf via MS Word COM)
  - docs/v5/<UID>_<Name>_Individual_Report.docx (+ .pdf via MS Word COM)

Updates all Word TOC / LOF / LOT / Page fields via Word COM before exporting PDFs.
"""

import subprocess
import sys
import tempfile
from pathlib import Path
import docx

SCRIPTS_DIR = Path(__file__).resolve().parent
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

from report_v5_helpers import register_v5_styles
from report_v5_front import STUDENTS, build_v5_front_matter, build_v5_chapters_1_to_5
from report_v5_back import build_v5_chapters_6_to_10, build_v5_appendices


def build_v5_report(output_docx: Path, individual_student: tuple[str, str] | None = None) -> Path:
    doc = docx.Document()
    register_v5_styles(doc)
    build_v5_front_matter(doc, individual_student=individual_student)
    build_v5_chapters_1_to_5(doc)
    build_v5_chapters_6_to_10(doc)
    build_v5_appendices(doc)

    output_docx.parent.mkdir(parents=True, exist_ok=True)
    doc.save(str(output_docx))
    print(f"Saved v5 Word report: {output_docx} ({output_docx.stat().st_size:,} bytes)")
    return output_docx


def update_fields_and_export_pdfs(docx_paths: list[Path]) -> None:
    """Use MS Word COM to update TOC/LOF/LOT fields, save .docx, and export .pdf."""
    ps_lines = [
        "$ErrorActionPreference = 'Stop'",
        "$word = New-Object -ComObject Word.Application",
        "$word.Visible = $false",
        "$word.DisplayAlerts = 0",
        "try {",
    ]
    for dp in docx_paths:
        pdf_path = dp.with_suffix(".pdf")
        dp_s = str(dp.resolve()).replace("'", "''")
        pp_s = str(pdf_path.resolve()).replace("'", "''")
        ps_lines += [
            f"    $doc = $word.Documents.Open('{dp_s}')",
            "    $doc.Repaginate()",
            "    foreach ($toc in $doc.TablesOfContents) { $toc.Update() }",
            "    foreach ($tof in $doc.TablesOfFigures) { $tof.Update() }",
            "    $doc.Fields.Update() | Out-Null",
            "    foreach ($sid in @(-19, -20, -21)) {",
            "        try {",
            "            $st = $doc.Styles.Item($sid)",
            "            $st.Font.Name = 'Times New Roman'",
            "            $st.Font.Size = 10.8",
            "            $st.ParagraphFormat.Alignment = 0",
            "            $st.ParagraphFormat.LeftIndent = 0",
            "            $st.ParagraphFormat.FirstLineIndent = 0",
            "            $st.ParagraphFormat.RightIndent = 34",
            "            $st.ParagraphFormat.SpaceBefore = 2",
            "            $st.ParagraphFormat.SpaceAfter = 4",
            "            $st.ParagraphFormat.TabStops.ClearAll()",
            "            $null = $st.ParagraphFormat.TabStops.Add(459.2, 2, 1)",
            "        } catch {}",
            "    }",
            "    $doc.Repaginate()",
            "    foreach ($toc in $doc.TablesOfContents) { $toc.Update() }",
            "    foreach ($tof in $doc.TablesOfFigures) { $tof.Update() }",
            "    foreach ($p in $doc.Paragraphs) {",
            "        $sn = $p.Style.NameLocal",
            "        if ($sn -like 'toc*' -or $sn -like 'TOC*') {",
            "            $p.Alignment = 0",
            "            $p.RightIndent = 34",
            "            $p.TabStops.ClearAll()",
            "            $null = $p.TabStops.Add(459.2, 2, 1)",
            "        }",
            "    }",
            "    $doc.Save()",
            f"    $doc.ExportAsFixedFormat('{pp_s}', 17)",
            "    $doc.Close($false)",
            f"    Write-Host 'Exported PDF: {pp_s}'",
        ]
    ps_lines += [
        "} finally {",
        "    $word.Quit()",
        "}",
    ]
    with tempfile.NamedTemporaryFile("w", suffix=".ps1", delete=False, encoding="utf-8") as tf:
        tf.write("\n".join(ps_lines))
        ps_file = tf.name
    try:
        subprocess.run(
            ["powershell", "-ExecutionPolicy", "Bypass", "-File", ps_file],
            check=True,
        )
    finally:
        Path(ps_file).unlink(missing_ok=True)


if __name__ == "__main__":
    v5_dir = SCRIPTS_DIR.parent / "docs" / "v5"
    generated: list[Path] = []
    if "--individuals-only" not in sys.argv:
        generated.append(build_v5_report(v5_dir / "Y23_BTechCSE_B34_Group_Report.docx"))
    for name, uid in STUDENTS:
        slug = name.title().replace(" ", "_")
        generated.append(
            build_v5_report(
                v5_dir / f"{uid}_{slug}_Individual_Report.docx",
                individual_student=(name, uid),
            )
        )
    if "--no-pdf" not in sys.argv:
        update_fields_and_export_pdfs(generated)
