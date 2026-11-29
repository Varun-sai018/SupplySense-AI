"""
Styling, A4 page geometry, dark-navy table helpers, figure helpers,
and XML pagination utilities for the v2 KL University Capstone Final Report
(matching the clean InsightGPT layout with Team B34 / SupplySense AI branding).
"""

from pathlib import Path
import docx
from docx.shared import Pt, Mm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.enum.section import WD_SECTION, WD_ORIENT
from docx.enum.style import WD_STYLE_TYPE
from docx.oxml import parse_xml, OxmlElement
from docx.oxml.ns import nsdecls, qn

NAVY_HEX = "0F2C59"
NAVY_RGB = RGBColor(15, 44, 89)
BLUE_RGB = RGBColor(26, 62, 114)
DARK_RGB = RGBColor(17, 24, 39)
MUTED_RGB = RGBColor(75, 85, 99)
ALT_HEX = "F8FAFC"
GRID_HEX = "94A3B8"


def setup_a4_page(section, left_mm=24, right_mm=24, top_mm=22, bottom_mm=22):
    """Apply clean A4 portrait geometry matching the v2 layout."""
    section.orientation = WD_ORIENT.PORTRAIT
    section.page_width = Mm(210)
    section.page_height = Mm(297)
    section.left_margin = Mm(left_mm)
    section.right_margin = Mm(right_mm)
    section.top_margin = Mm(top_mm)
    section.bottom_margin = Mm(bottom_mm)
    section.header_distance = Mm(11)
    section.footer_distance = Mm(11)


def _insert_field(run, instr: str):
    fld_begin = parse_xml(f'<w:fldChar {nsdecls("w")} w:fldCharType="begin"/>')
    fld_instr = parse_xml(f'<w:instrText {nsdecls("w")} xml:space="preserve"> {instr} </w:instrText>')
    fld_sep = parse_xml(f'<w:fldChar {nsdecls("w")} w:fldCharType="separate"/>')
    fld_end = parse_xml(f'<w:fldChar {nsdecls("w")} w:fldCharType="end"/>')
    run._r.append(fld_begin)
    run._r.append(fld_instr)
    run._r.append(fld_sep)
    run._r.append(fld_end)


def configure_header_footer(
    section,
    fmt: str | None = "decimal",
    start: int | None = None,
    header_text: str | None = None,
    footer_left: str | None = None,
):
    """Set running header with hairline rule and split footer with 'Page X'."""
    section.header.is_linked_to_previous = False
    section.footer.is_linked_to_previous = False

    hp = section.header.paragraphs[0]
    hp.text = ""
    if header_text:
        hp.alignment = WD_ALIGN_PARAGRAPH.LEFT
        hr = hp.add_run(header_text)
        hr.font.name = "Times New Roman"
        hr.font.size = Pt(8.5)
        hr.font.color.rgb = MUTED_RGB
        hp._p.get_or_add_pPr().append(
            parse_xml(f'<w:pBdr {nsdecls("w")}><w:bottom w:val="single" w:sz="4" w:space="4" w:color="CBD5E1"/></w:pBdr>')
        )

    fp = section.footer.paragraphs[0]
    fp.text = ""
    if fmt is None:
        return

    pgNumType = OxmlElement("w:pgNumType")
    pgNumType.set(qn("w:fmt"), fmt)
    if start is not None:
        pgNumType.set(qn("w:start"), str(start))
    section._sectPr.append(pgNumType)

    fp._p.get_or_add_pPr().append(
        parse_xml(f'<w:pBdr {nsdecls("w")}><w:top w:val="single" w:sz="4" w:space="4" w:color="CBD5E1"/></w:pBdr>')
    )
    # Right tab stop at content width (~162 mm = 9185 dxa) so left text & right Page N sit on one row
    tabs = parse_xml(f'<w:tabs {nsdecls("w")}><w:tab w:val="right" w:pos="9185"/></w:tabs>')
    fp._p.get_or_add_pPr().append(tabs)
    fp.alignment = WD_ALIGN_PARAGRAPH.LEFT

    if footer_left:
        rl = fp.add_run(footer_left + "\t")
        rl.font.name = "Times New Roman"
        rl.font.size = Pt(8.5)
        rl.font.color.rgb = MUTED_RGB

    rp_lbl = fp.add_run("Page ")
    rp_lbl.font.name = "Times New Roman"
    rp_lbl.font.size = Pt(8.5)
    rp_lbl.font.color.rgb = MUTED_RGB

    rp_num = fp.add_run()
    rp_num.font.name = "Times New Roman"
    rp_num.font.size = Pt(8.5)
    rp_num.font.color.rgb = DARK_RGB
    _insert_field(rp_num, "PAGE")


def register_v2_styles(doc: docx.Document):
    """Register styles matching the clean serif v2 specification."""
    normal = doc.styles["Normal"]
    normal.font.name = "Times New Roman"
    normal.font.size = Pt(11.5)
    normal.font.color.rgb = DARK_RGB
    normal.paragraph_format.line_spacing = 1.4
    normal.paragraph_format.space_before = Pt(0)
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT

    styles = doc.styles

    def make_style(name, base="Normal", size=11.5, bold=False, italic=False,
                   color=DARK_RGB, align=WD_ALIGN_PARAGRAPH.LEFT,
                   before=0, after=6, spacing=1.4, keep_next=False, font="Times New Roman"):
        s = styles[name] if name in styles else styles.add_style(name, WD_STYLE_TYPE.PARAGRAPH)
        if name not in ("Normal",) and base in styles:
            s.base_style = styles[base]
        s.font.name = font
        s.font.size = Pt(size)
        s.font.bold = bold
        s.font.italic = italic
        s.font.color.rgb = color
        pf = s.paragraph_format
        pf.alignment = align
        pf.space_before = Pt(before)
        pf.space_after = Pt(after)
        pf.line_spacing = spacing
        pf.keep_with_next = keep_next
        return s

    make_style("V2 Body", size=11.5, align=WD_ALIGN_PARAGRAPH.LEFT, before=0, after=6, spacing=1.42)
    make_style("V2 Chapter", base="Heading 1", size=15.5, bold=True, color=NAVY_RGB,
               align=WD_ALIGN_PARAGRAPH.CENTER, before=4, after=12, spacing=1.15, keep_next=True)
    make_style("V2 Prelim", base="Heading 1", size=15, bold=True, color=NAVY_RGB,
               align=WD_ALIGN_PARAGRAPH.CENTER, before=4, after=12, spacing=1.15, keep_next=True)
    make_style("V2 Section", base="Heading 2", size=13, bold=True, color=NAVY_RGB,
               align=WD_ALIGN_PARAGRAPH.LEFT, before=12, after=5, spacing=1.15, keep_next=True)
    make_style("V2 Subsection", base="Heading 3", size=11.5, bold=True, color=NAVY_RGB,
               align=WD_ALIGN_PARAGRAPH.LEFT, before=8, after=4, spacing=1.15, keep_next=True)
    make_style("TableCaption", size=10, bold=True, color=NAVY_RGB,
               align=WD_ALIGN_PARAGRAPH.CENTER, before=3, after=9, spacing=1.05, keep_next=False)
    make_style("FigureCaption", size=10, bold=True, color=NAVY_RGB,
               align=WD_ALIGN_PARAGRAPH.CENTER, before=3, after=9, spacing=1.05, keep_next=False)


def centered_text(doc: docx.Document, text: str, size=11.5, bold=False, italic=False,
                  color=DARK_RGB, before=0, after=4, spacing=1.18):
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


def add_chapter(doc: docx.Document, num_label: str, title: str, page_break=True):
    p = doc.add_paragraph(style="V2 Chapter")
    if page_break:
        p.paragraph_format.page_break_before = True
    p._p.get_or_add_pPr().append(parse_xml(f'<w:outlineLvl {nsdecls("w")} w:val="0"/>'))
    full = f"{num_label}\n{title}".upper() if num_label else title.upper()
    r = p.add_run(full)
    r.font.name = "Times New Roman"
    r.font.size = Pt(15.5)
    r.font.bold = True
    r.font.color.rgb = NAVY_RGB
    return p


def add_prelim(doc: docx.Document, title: str, page_break=True):
    p = doc.add_paragraph(style="V2 Prelim")
    if page_break:
        p.paragraph_format.page_break_before = True
    p._p.get_or_add_pPr().append(parse_xml(f'<w:outlineLvl {nsdecls("w")} w:val="0"/>'))
    r = p.add_run(title.upper())
    r.font.name = "Times New Roman"
    r.font.size = Pt(15)
    r.font.bold = True
    r.font.color.rgb = NAVY_RGB
    return p


def add_sec(doc: docx.Document, heading: str):
    p = doc.add_paragraph(style="V2 Section")
    p._p.get_or_add_pPr().append(parse_xml(f'<w:outlineLvl {nsdecls("w")} w:val="1"/>'))
    r = p.add_run(heading)
    r.font.name = "Times New Roman"
    r.font.size = Pt(13)
    r.font.bold = True
    r.font.color.rgb = NAVY_RGB
    return p


def add_subsec(doc: docx.Document, heading: str):
    p = doc.add_paragraph(style="V2 Subsection")
    p._p.get_or_add_pPr().append(parse_xml(f'<w:outlineLvl {nsdecls("w")} w:val="2"/>'))
    r = p.add_run(heading)
    r.font.name = "Times New Roman"
    r.font.size = Pt(11.5)
    r.font.bold = True
    r.font.color.rgb = NAVY_RGB
    return p


def add_p(doc: docx.Document, text: str, lead: str | None = None):
    p = doc.add_paragraph(style="V2 Body")
    if lead:
        rl = p.add_run(lead)
        rl.font.name = "Times New Roman"
        rl.font.size = Pt(11.5)
        rl.font.bold = True
    r = p.add_run(text)
    r.font.name = "Times New Roman"
    r.font.size = Pt(11.5)
    return p


def add_bul(doc: docx.Document, lead: str, text: str):
    p = doc.add_paragraph(style="V2 Body")
    p.paragraph_format.left_indent = Mm(6)
    p.paragraph_format.first_line_indent = Mm(-4)
    p.paragraph_format.space_after = Pt(4)
    rb = p.add_run("•  " + lead)
    rb.font.name = "Times New Roman"
    rb.font.size = Pt(11.5)
    rb.font.bold = True
    r = p.add_run(text)
    r.font.name = "Times New Roman"
    r.font.size = Pt(11.5)
    return p


def set_cell_pad(cell, top=70, bottom=70, left=105, right=105):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = OxmlElement("w:tcMar")
    for side, val in [("top", top), ("bottom", bottom), ("left", left), ("right", right)]:
        node = OxmlElement(f"w:{side}")
        node.set(qn("w:w"), str(val))
        node.set(qn("w:type"), "dxa")
        tcMar.append(node)
    tcPr.append(tcMar)


def add_navy_table(
    doc: docx.Document,
    cap_label: str | None,
    cap_title: str | None,
    headers: list[str],
    rows: list[list[str]],
    col_widths_mm: list[float],
    font_size: float = 9.5,
):
    """Dark navy header table matching the v2 reference layout, with centered caption below."""
    tbl = doc.add_table(rows=1 + len(rows), cols=len(headers))
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl.autofit = False
    tblPr = tbl._tbl.tblPr
    tblPr.append(parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        f'<w:top w:val="single" w:sz="6" w:color="{NAVY_HEX}"/>'
        f'<w:bottom w:val="single" w:sz="6" w:color="{NAVY_HEX}"/>'
        f'<w:left w:val="single" w:sz="4" w:color="{GRID_HEX}"/>'
        f'<w:right w:val="single" w:sz="4" w:color="{GRID_HEX}"/>'
        f'<w:insideH w:val="single" w:sz="4" w:color="{GRID_HEX}"/>'
        f'<w:insideV w:val="single" w:sz="4" w:color="{GRID_HEX}"/>'
        f'</w:tblBorders>'
    ))

    hdr = tbl.rows[0]
    hdr_pr = hdr._tr.get_or_add_trPr()
    hdr_pr.append(parse_xml(f'<w:tblHeader {nsdecls("w")}/>'))
    hdr_pr.append(parse_xml(f'<w:cantSplit {nsdecls("w")}/>'))
    for i, h in enumerate(headers):
        c = hdr.cells[i]
        c.width = Mm(col_widths_mm[i])
        c.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
        c._tc.get_or_add_tcPr().append(parse_xml(f'<w:shd {nsdecls("w")} w:fill="{NAVY_HEX}"/>'))
        set_cell_pad(c, top=80, bottom=80, left=100, right=100)
        p = c.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(0)
        p.paragraph_format.line_spacing = 1.08
        r = p.add_run(h)
        r.font.name = "Times New Roman"
        r.font.size = Pt(font_size)
        r.font.bold = True
        r.font.color.rgb = RGBColor(255, 255, 255)

    for r_i, row_vals in enumerate(rows):
        row = tbl.rows[r_i + 1]
        row._tr.get_or_add_trPr().append(parse_xml(f'<w:cantSplit {nsdecls("w")}/>'))
        bg = ALT_HEX if r_i % 2 == 1 else "FFFFFF"
        for c_i, val in enumerate(row_vals):
            c = row.cells[c_i]
            c.width = Mm(col_widths_mm[c_i])
            c.vertical_alignment = WD_ALIGN_VERTICAL.TOP
            c._tc.get_or_add_tcPr().append(parse_xml(f'<w:shd {nsdecls("w")} w:fill="{bg}"/>'))
            set_cell_pad(c, top=65, bottom=65, left=100, right=100)
            p = c.paragraphs[0]
            p.alignment = WD_ALIGN_PARAGRAPH.LEFT
            p.paragraph_format.space_before = Pt(0)
            p.paragraph_format.space_after = Pt(0)
            p.paragraph_format.line_spacing = 1.12
            r = p.add_run(str(val))
            r.font.name = "Times New Roman"
            r.font.size = Pt(font_size)
            r.font.color.rgb = DARK_RGB

    if cap_title:
        pc = doc.add_paragraph(style="TableCaption")
        lbl = f"Table {cap_label}. " if cap_label else ""
        r = pc.add_run(lbl + cap_title)
        r.font.name = "Times New Roman"
        r.font.size = Pt(10)
        r.font.bold = True
        r.font.color.rgb = NAVY_RGB
    else:
        sp = doc.add_paragraph(style="V2 Body")
        sp.paragraph_format.space_after = Pt(3)
        sp.paragraph_format.line_spacing = 1.0
    return tbl


def add_v2_figure(
    doc: docx.Document,
    img_path: Path,
    fig_num: str,
    caption: str,
    width_mm: float = 148,
    description: str | None = None,
):
    """Centered figure with dark navy caption and optional plain-prose description below."""
    p_img = doc.add_paragraph()
    p_img.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_img.paragraph_format.space_before = Pt(6)
    p_img.paragraph_format.space_after = Pt(4)
    p_img.paragraph_format.keep_with_next = True
    p_img.add_run().add_picture(str(img_path), width=Mm(width_mm))

    pc = doc.add_paragraph(style="FigureCaption")
    pc.paragraph_format.keep_with_next = bool(description)
    if description:
        pc.paragraph_format.space_after = Pt(3)
    r = pc.add_run(f"Figure {fig_num}. {caption}")
    r.font.name = "Times New Roman"
    r.font.size = Pt(10)
    r.font.bold = True
    r.font.color.rgb = NAVY_RGB

    if description:
        pd = doc.add_paragraph(style="V2 Body")
        pd.paragraph_format.space_before = Pt(1)
        pd.paragraph_format.space_after = Pt(8)
        pd.paragraph_format.line_spacing = 1.25
        rl = pd.add_run("Description: ")
        rl.font.name = "Times New Roman"
        rl.font.size = Pt(10.5)
        rl.font.bold = True
        rl.font.color.rgb = BLUE_RGB
        rt = pd.add_run(description)
        rt.font.name = "Times New Roman"
        rt.font.size = Pt(10.5)
        rt.font.color.rgb = DARK_RGB


def add_toc_auto(doc: docx.Document, instr: str):
    p = doc.add_paragraph(style="V2 Body")
    p.paragraph_format.space_after = Pt(2)
    r = p.add_run()
    r.font.name = "Times New Roman"
    r.font.size = Pt(11)
    _insert_field(r, instr)
