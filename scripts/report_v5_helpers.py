"""
Styling, A4 page geometry, justified body prose, dark-navy table helpers,
aligned signature grids, TOC dot-leader styles, and figure helpers for v5
KL University Capstone Final Reports (Team B34 - SupplySense AI).
"""

from pathlib import Path
import docx
from docx.shared import Pt, Mm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.enum.section import WD_ORIENT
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

# A4 width (210 mm) - 24 mm left - 24 mm right = 162 mm = 9185 dxa
CONTENT_WIDTH_DXA = 9185


def setup_a4_page(section, left_mm=24, right_mm=24, top_mm=22, bottom_mm=22):
    """Apply clean A4 portrait geometry (162 mm printable width)."""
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
    """Set running header with hairline rule and split footer with right-aligned 'Page X'."""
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
    tabs = parse_xml(f'<w:tabs {nsdecls("w")}><w:tab w:val="right" w:pos="{CONTENT_WIDTH_DXA}"/></w:tabs>')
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


def _configure_toc_style(doc: docx.Document, style_name: str, font_size: float = 10.8):
    """Configure Word TOC/LOF/LOT entry style so wrapped titles never leave orphan dot lines."""
    styles = doc.styles
    if style_name in styles:
        s = styles[style_name]
    else:
        s = styles.add_style(style_name, WD_STYLE_TYPE.PARAGRAPH)
    s.font.name = "Times New Roman"
    s.font.size = Pt(font_size)
    s.font.color.rgb = DARK_RGB
    pf = s.paragraph_format
    pf.alignment = WD_ALIGN_PARAGRAPH.LEFT
    pf.left_indent = Mm(0)
    pf.first_line_indent = Mm(0)
    pf.right_indent = Mm(12)
    pf.space_before = Pt(2)
    pf.space_after = Pt(4)
    pf.line_spacing = 1.18

    pPr = s._element.get_or_add_pPr()
    for old_tabs in pPr.findall(qn("w:tabs")):
        pPr.remove(old_tabs)
    pPr.append(parse_xml(
        f'<w:tabs {nsdecls("w")}>'
        f'<w:tab w:val="right" w:leader="dot" w:pos="{CONTENT_WIDTH_DXA}"/>'
        f'</w:tabs>'
    ))


def register_v5_styles(doc: docx.Document):
    """Register v5 report styles with justified body alignment and clean A4 TOC styles."""
    normal = doc.styles["Normal"]
    normal.font.name = "Times New Roman"
    normal.font.size = Pt(11.5)
    normal.font.color.rgb = DARK_RGB
    normal.paragraph_format.line_spacing = 1.4
    normal.paragraph_format.space_before = Pt(0)
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY

    styles = doc.styles

    def make_style(name, base="Normal", size=11.5, bold=False, italic=False,
                   color=DARK_RGB, align=WD_ALIGN_PARAGRAPH.JUSTIFY,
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

    make_style("V2 Body", size=11.5, align=WD_ALIGN_PARAGRAPH.JUSTIFY, before=0, after=6, spacing=1.42)
    make_style("V2 Chapter", base="Heading 1", size=15.5, bold=True, color=NAVY_RGB,
               align=WD_ALIGN_PARAGRAPH.CENTER, before=4, after=12, spacing=1.15, keep_next=True)
    make_style("V2 Prelim", base="Heading 1", size=15, bold=True, color=NAVY_RGB,
               align=WD_ALIGN_PARAGRAPH.CENTER, before=4, after=12, spacing=1.15, keep_next=True)
    make_style("V2 Section", base="Heading 2", size=13, bold=True, color=NAVY_RGB,
               align=WD_ALIGN_PARAGRAPH.LEFT, before=12, after=5, spacing=1.15, keep_next=True)
    make_style("V2 Subsection", base="Heading 3", size=11.5, bold=True, color=NAVY_RGB,
               align=WD_ALIGN_PARAGRAPH.LEFT, before=8, after=4, spacing=1.15, keep_next=True)
    make_style("TableCaption", size=10, bold=True, color=NAVY_RGB,
               align=WD_ALIGN_PARAGRAPH.CENTER, before=4, after=9, spacing=1.08, keep_next=False)
    make_style("FigureCaption", size=10, bold=True, color=NAVY_RGB,
               align=WD_ALIGN_PARAGRAPH.CENTER, before=3, after=9, spacing=1.08, keep_next=False)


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


def add_p(doc: docx.Document, text: str, lead: str | None = None, align=WD_ALIGN_PARAGRAPH.JUSTIFY):
    p = doc.add_paragraph(style="V2 Body")
    p.alignment = align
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
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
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


def add_decl_sig_block(doc: docx.Document, name: str, uid: str):
    """Aligned two-column Signature / Date row for Student Declaration page."""
    p_nm = doc.add_paragraph()
    p_nm.alignment = WD_ALIGN_PARAGRAPH.LEFT
    p_nm.paragraph_format.space_before = Pt(12)
    p_nm.paragraph_format.space_after = Pt(3)
    p_nm.paragraph_format.keep_with_next = True
    rn = p_nm.add_run(f"{name} ({uid}):")
    rn.font.name = "Times New Roman"
    rn.font.size = Pt(11.5)
    rn.font.bold = True
    rn.font.color.rgb = DARK_RGB

    tbl = doc.add_table(rows=1, cols=2)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl.autofit = False
    tbl._tbl.tblPr.append(parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        f'<w:top w:val="none"/><w:bottom w:val="none"/><w:left w:val="none"/>'
        f'<w:right w:val="none"/><w:insideH w:val="none"/><w:insideV w:val="none"/>'
        f'</w:tblBorders>'
    ))
    specs = [
        (Mm(100), 4950, "Signature: "),
        (Mm(62), 3150, "Date: "),
    ]
    for idx, (width_mm, tab_dxa, label) in enumerate(specs):
        cell = tbl.rows[0].cells[idx]
        cell.width = width_mm
        set_cell_pad(cell, top=30, bottom=90, left=0, right=60 if idx == 0 else 0)
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(0)
        p.paragraph_format.line_spacing = 1.25
        p._p.get_or_add_pPr().append(
            parse_xml(f'<w:tabs {nsdecls("w")}><w:tab w:val="right" w:leader="underscore" w:pos="{tab_dxa}"/></w:tabs>')
        )
        r = p.add_run(label + "\t")
        r.font.name = "Times New Roman"
        r.font.size = Pt(11.5)
        r.font.color.rgb = DARK_RGB


def add_cert_sig_grid(doc: docx.Document, guide_name: str, hod_name: str):
    """Borderless 2-column signature grid with exact underscore tab leaders."""
    tbl = doc.add_table(rows=2, cols=2)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl.autofit = False
    tbl._tbl.tblPr.append(parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        f'<w:top w:val="none"/><w:bottom w:val="none"/><w:left w:val="none"/>'
        f'<w:right w:val="none"/><w:insideH w:val="none"/><w:insideV w:val="none"/>'
        f'</w:tblBorders>'
    ))

    def _fill_cell(cell, lines):
        cell.width = Mm(81)
        set_cell_pad(cell, top=140, bottom=180, left=40, right=120)
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(0)
        p.paragraph_format.line_spacing = 1.65
        p._p.get_or_add_pPr().append(
            parse_xml(f'<w:tabs {nsdecls("w")}><w:tab w:val="right" w:leader="underscore" w:pos="4150"/></w:tabs>')
        )
        for idx, (lbl, bold, has_rule) in enumerate(lines):
            if idx > 0:
                p.add_run("\n")
            r = p.add_run(lbl + ("\t" if has_rule else ""))
            r.font.name = "Times New Roman"
            r.font.size = Pt(11)
            r.font.bold = bold
            r.font.color.rgb = DARK_RGB

    _fill_cell(tbl.rows[0].cells[0], [
        ("Faculty Guide: ", True, True),
        (f"({guide_name}, Dept. of CSE)", False, False),
        ("Date: ", True, True),
    ])
    _fill_cell(tbl.rows[0].cells[1], [
        ("Head of Department: ", True, True),
        (f"({hod_name}, Dept. of CSE)", False, False),
        ("Date: ", True, True),
    ])
    _fill_cell(tbl.rows[1].cells[0], [
        ("", False, False),
        ("External Examiner: ", True, True),
        ("Date: ", True, True),
    ])
    _fill_cell(tbl.rows[1].cells[1], [("", False, False)])


def add_navy_table(
    doc: docx.Document,
    cap_label: str | None,
    cap_title: str | None,
    headers: list[str],
    rows: list[list[str]],
    col_widths_mm: list[float],
    font_size: float = 9.5,
    col_aligns: list[int] | None = None,
    keep_together: bool = True,
):
    """Dark navy header table with column alignment, orphan-caption guard, and centered caption below."""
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

    keep_all_rows = keep_together and len(rows) <= 14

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
        p.alignment = col_aligns[i] if col_aligns else WD_ALIGN_PARAGRAPH.LEFT
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(0)
        p.paragraph_format.line_spacing = 1.08
        if keep_all_rows or len(rows) > 0:
            p.paragraph_format.keep_with_next = True
        r = p.add_run(h)
        r.font.name = "Times New Roman"
        r.font.size = Pt(font_size)
        r.font.bold = True
        r.font.color.rgb = RGBColor(255, 255, 255)

    for r_i, row_vals in enumerate(rows):
        row = tbl.rows[r_i + 1]
        row._tr.get_or_add_trPr().append(parse_xml(f'<w:cantSplit {nsdecls("w")}/>'))
        bg = ALT_HEX if r_i % 2 == 1 else "FFFFFF"
        is_last = (r_i == len(rows) - 1)
        for c_i, val in enumerate(row_vals):
            c = row.cells[c_i]
            c.width = Mm(col_widths_mm[c_i])
            c.vertical_alignment = WD_ALIGN_VERTICAL.TOP
            c._tc.get_or_add_tcPr().append(parse_xml(f'<w:shd {nsdecls("w")} w:fill="{bg}"/>'))
            set_cell_pad(c, top=65, bottom=65, left=100, right=100)
            p = c.paragraphs[0]
            p.alignment = col_aligns[c_i] if col_aligns else WD_ALIGN_PARAGRAPH.LEFT
            p.paragraph_format.space_before = Pt(0)
            p.paragraph_format.space_after = Pt(0)
            p.paragraph_format.line_spacing = 1.12
            if (keep_all_rows and not is_last) or (is_last and bool(cap_title)):
                p.paragraph_format.keep_with_next = True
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
    """Centered figure with dark navy caption and justified analytical description below."""
    p_img = doc.add_paragraph()
    p_img.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_img.paragraph_format.space_before = Pt(5)
    p_img.paragraph_format.space_after = Pt(3)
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
        pd.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        pd.paragraph_format.space_before = Pt(1)
        pd.paragraph_format.space_after = Pt(7)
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
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    p.paragraph_format.space_after = Pt(2)
    r = p.add_run()
    r.font.name = "Times New Roman"
    r.font.size = Pt(11)
    _insert_field(r, instr)
