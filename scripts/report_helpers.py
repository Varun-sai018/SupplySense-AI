"""
Formatting, XML, pagination, table, figure, and caption helpers
for the KL University Cluster A (Software Systems Engineering) Final Project Report.
"""

from pathlib import Path
import docx
from docx.shared import Inches, Pt, Mm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.enum.section import WD_SECTION, WD_ORIENT
from docx.enum.style import WD_STYLE_TYPE
from docx.oxml import parse_xml, OxmlElement
from docx.oxml.ns import nsdecls, qn

KL_NAVY = RGBColor(15, 44, 89)       # #0F2C59
KL_BLUE = RGBColor(30, 58, 95)       # #1E3A5F
KL_RED = RGBColor(155, 28, 31)       # #9B1C1F
TEXT_DARK = RGBColor(17, 24, 39)     # #111827
TEXT_MUTED = RGBColor(71, 85, 105)   # #475569
HEADER_HEX = "DCE6F1"
ALT_ROW_HEX = "F8FAFC"
BORDER_HEX = "94A3B8"
BLUE_BOX_BG = "EFF6FF"
BLUE_BOX_BORDER = "2563EB"
WARN_BOX_BG = "FEFCE8"
WARN_BOX_BORDER = "CA8A04"


def configure_a4_section(section):
    """Apply KL Cluster A A4 portrait geometry (38 mm left binding margin, 25 mm others)."""
    section.orientation = WD_ORIENT.PORTRAIT
    section.page_width = Mm(210)
    section.page_height = Mm(297)
    section.left_margin = Mm(38)
    section.right_margin = Mm(25)
    section.top_margin = Mm(25)
    section.bottom_margin = Mm(25)
    section.header_distance = Mm(12)
    section.footer_distance = Mm(12)


def _add_field(run, field_text: str):
    """Embed a Word XML field (e.g., PAGE, NUMPAGES, TOC, SEQ) into a run."""
    fld_begin = parse_xml(f'<w:fldChar {nsdecls("w")} w:fldCharType="begin"/>')
    instr = parse_xml(f'<w:instrText {nsdecls("w")} xml:space="preserve"> {field_text} </w:instrText>')
    fld_sep = parse_xml(f'<w:fldChar {nsdecls("w")} w:fldCharType="separate"/>')
    fld_end = parse_xml(f'<w:fldChar {nsdecls("w")} w:fldCharType="end"/>')
    run._r.append(fld_begin)
    run._r.append(instr)
    run._r.append(fld_sep)
    run._r.append(fld_end)


def set_section_page_numbering(section, fmt: str | None = None, start: int | None = None,
                               header_text: str | None = None, footer_left: str | None = None):
    """Configure running header and bottom-right page numbering for a section."""
    section.header.is_linked_to_previous = False
    section.footer.is_linked_to_previous = False

    hp = section.header.paragraphs[0]
    hp.text = ""
    if header_text:
        hp.alignment = WD_ALIGN_PARAGRAPH.LEFT
        hr = hp.add_run(header_text)
        hr.font.name = "Times New Roman"
        hr.font.size = Pt(8.5)
        hr.font.color.rgb = TEXT_MUTED
        pPr = hp._p.get_or_add_pPr()
        pBdr = parse_xml(
            f'<w:pBdr {nsdecls("w")}><w:bottom w:val="single" w:sz="4" w:space="4" w:color="CBD5E1"/></w:pBdr>'
        )
        pPr.append(pBdr)

    fp = section.footer.paragraphs[0]
    fp.text = ""
    if fmt is not None:
        sectPr = section._sectPr
        pgNumType = OxmlElement("w:pgNumType")
        pgNumType.set(qn("w:fmt"), fmt)
        if start is not None:
            pgNumType.set(qn("w:start"), str(start))
        sectPr.append(pgNumType)

        # Two-column borderless layout in footer: left text, right page number
        fp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        if footer_left:
            rl = fp.add_run(f"{footer_left}   |   Page ")
            rl.font.name = "Times New Roman"
            rl.font.size = Pt(9.5)
            rl.font.color.rgb = TEXT_MUTED
        r_pg = fp.add_run()
        r_pg.font.name = "Times New Roman"
        r_pg.font.size = Pt(9.5)
        r_pg.font.bold = True
        r_pg.font.color.rgb = KL_NAVY
        _add_field(r_pg, "PAGE")


def register_report_styles(doc: docx.Document):
    """Define the named KL University Cluster A styles inside the document."""
    normal = doc.styles["Normal"]
    normal.font.name = "Times New Roman"
    normal.font.size = Pt(12)
    normal.font.color.rgb = TEXT_DARK
    normal.paragraph_format.line_spacing = 1.5
    normal.paragraph_format.space_before = Pt(0)
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY

    styles = doc.styles

    def ensure_para_style(name, base="Normal", size=12, bold=False, italic=False,
                          color=TEXT_DARK, align=WD_ALIGN_PARAGRAPH.JUSTIFY,
                          before=0, after=6, line_spacing=1.5, keep_next=False,
                          font_name="Times New Roman"):
        if name in styles:
            s = styles[name]
        else:
            s = styles.add_style(name, WD_STYLE_TYPE.PARAGRAPH)
            s.base_style = styles[base]
        s.font.name = font_name
        s.font.size = Pt(size)
        s.font.bold = bold
        s.font.italic = italic
        s.font.color.rgb = color
        pf = s.paragraph_format
        pf.alignment = align
        pf.space_before = Pt(before)
        pf.space_after = Pt(after)
        pf.line_spacing = line_spacing
        pf.keep_with_next = keep_next
        return s

    ensure_para_style("Capstone Body", size=12, before=0, after=6, line_spacing=1.5)
    ensure_para_style("Capstone Chapter Title", base="Heading 1", size=16, bold=True,
                      color=KL_NAVY, align=WD_ALIGN_PARAGRAPH.LEFT, before=0, after=12,
                      line_spacing=1.15, keep_next=True)
    ensure_para_style("Capstone Section", base="Heading 2", size=14, bold=True,
                      color=KL_NAVY, align=WD_ALIGN_PARAGRAPH.LEFT, before=12, after=6,
                      line_spacing=1.15, keep_next=True)
    ensure_para_style("Capstone Subsection", base="Heading 3", size=12, bold=True,
                      color=KL_BLUE, align=WD_ALIGN_PARAGRAPH.LEFT, before=9, after=4,
                      line_spacing=1.15, keep_next=True)
    ensure_para_style("Capstone Subsubsection", base="Heading 4", size=12, bold=True, italic=True,
                      color=TEXT_DARK, align=WD_ALIGN_PARAGRAPH.LEFT, before=6, after=3,
                      line_spacing=1.15, keep_next=True)
    ensure_para_style("Capstone Caption", size=10, bold=False, italic=False,
                      color=TEXT_DARK, align=WD_ALIGN_PARAGRAPH.CENTER, before=4, after=6,
                      line_spacing=1.0, keep_next=False)
    ensure_para_style("TableCaption", size=10, bold=True, italic=False,
                      color=KL_NAVY, align=WD_ALIGN_PARAGRAPH.LEFT, before=8, after=3,
                      line_spacing=1.0, keep_next=True)
    ensure_para_style("FigureCaption", size=10, bold=False, italic=False,
                      color=KL_NAVY, align=WD_ALIGN_PARAGRAPH.CENTER, before=3, after=8,
                      line_spacing=1.0, keep_next=False)
    ensure_para_style("Capstone Code", size=9.5, bold=False, italic=False,
                      color=TEXT_DARK, align=WD_ALIGN_PARAGRAPH.LEFT, before=4, after=6,
                      line_spacing=1.05, font_name="Consolas")


def add_chapter_heading(doc: docx.Document, chapter_label: str, title: str, page_break: bool = True):
    """Add a 16 pt uppercase Chapter Title starting on a fresh page and indexed in TOC Level 1."""
    p = doc.add_paragraph(style="Capstone Chapter Title")
    if page_break:
        p.paragraph_format.page_break_before = True
    pPr = p._p.get_or_add_pPr()
    pPr.append(parse_xml(f'<w:outlineLvl {nsdecls("w")} w:val="0"/>'))
    pPr.append(parse_xml(
        f'<w:pBdr {nsdecls("w")}><w:bottom w:val="single" w:sz="12" w:space="4" w:color="0F2C59"/></w:pBdr>'
    ))
    r = p.add_run(f"{chapter_label}\n{title}".upper() if chapter_label else title.upper())
    r.font.name = "Times New Roman"
    r.font.size = Pt(16)
    r.font.bold = True
    r.font.color.rgb = KL_NAVY
    return p


def add_prelim_heading(doc: docx.Document, title: str, page_break: bool = True):
    """Add an uppercase preliminary section heading indexed in TOC Level 1."""
    p = doc.add_paragraph(style="Capstone Chapter Title")
    if page_break:
        p.paragraph_format.page_break_before = True
    pPr = p._p.get_or_add_pPr()
    pPr.append(parse_xml(f'<w:outlineLvl {nsdecls("w")} w:val="0"/>'))
    r = p.add_run(title.upper())
    r.font.name = "Times New Roman"
    r.font.size = Pt(15)
    r.font.bold = True
    r.font.color.rgb = KL_NAVY
    return p


def add_section_h1(doc: docx.Document, heading: str):
    """Add a 14 pt bold Level 1 section heading (X.Y) indexed in TOC Level 2."""
    p = doc.add_paragraph(style="Capstone Section")
    p._p.get_or_add_pPr().append(parse_xml(f'<w:outlineLvl {nsdecls("w")} w:val="1"/>'))
    r = p.add_run(heading)
    r.font.name = "Times New Roman"
    r.font.size = Pt(14)
    r.font.bold = True
    r.font.color.rgb = KL_NAVY
    return p


def add_section_h2(doc: docx.Document, heading: str):
    """Add a 12 pt bold Level 2 subsection heading (X.Y.Z) indexed in TOC Level 3."""
    p = doc.add_paragraph(style="Capstone Subsection")
    p._p.get_or_add_pPr().append(parse_xml(f'<w:outlineLvl {nsdecls("w")} w:val="2"/>'))
    r = p.add_run(heading)
    r.font.name = "Times New Roman"
    r.font.size = Pt(12)
    r.font.bold = True
    r.font.color.rgb = KL_BLUE
    return p


def add_body(doc: docx.Document, text: str, bold_prefix: str | None = None):
    """Add a justified 12 pt Times New Roman body paragraph (1.5 line spacing, 6 pt after)."""
    p = doc.add_paragraph(style="Capstone Body")
    if bold_prefix:
        rb = p.add_run(bold_prefix)
        rb.font.name = "Times New Roman"
        rb.font.size = Pt(12)
        rb.font.bold = True
    r = p.add_run(text)
    r.font.name = "Times New Roman"
    r.font.size = Pt(12)
    return p


def add_bullet(doc: docx.Document, bold_lead: str, text: str):
    """Add a clean formal bullet item matching Times New Roman 12 pt body style."""
    p = doc.add_paragraph(style="Capstone Body")
    p.paragraph_format.left_indent = Mm(6)
    p.paragraph_format.first_line_indent = Mm(-4)
    p.paragraph_format.space_after = Pt(4)
    rb = p.add_run(f"•  {bold_lead}")
    rb.font.name = "Times New Roman"
    rb.font.size = Pt(12)
    rb.font.bold = True
    r = p.add_run(text)
    r.font.name = "Times New Roman"
    r.font.size = Pt(12)
    return p


def add_code_block(doc: docx.Document, code_text: str):
    """Add a Consolas 9.5 pt shaded single-spaced technical code/command/contract block."""
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = tbl.cell(0, 0)
    cell.width = Mm(147)
    tcPr = cell._tc.get_or_add_tcPr()
    tcPr.append(parse_xml(f'<w:shd {nsdecls("w")} w:fill="F8FAFC"/>'))
    tcPr.append(parse_xml(
        f'<w:tcBorders {nsdecls("w")}>'
        f'<w:top w:val="single" w:sz="4" w:color="CBD5E1"/>'
        f'<w:bottom w:val="single" w:sz="4" w:color="CBD5E1"/>'
        f'<w:left w:val="single" w:sz="16" w:color="1E3A5F"/>'
        f'<w:right w:val="single" w:sz="4" w:color="CBD5E1"/>'
        f'</w:tcBorders>'
    ))
    set_cell_margins(cell, top=90, bottom=90, left=140, right=120)
    cp = cell.paragraphs[0]
    cp.style = doc.styles["Capstone Code"]
    cp.paragraph_format.space_before = Pt(0)
    cp.paragraph_format.space_after = Pt(0)
    r = cp.add_run(code_text.strip())
    r.font.name = "Consolas"
    r.font.size = Pt(9.0)
    sp = doc.add_paragraph(style="Capstone Body")
    sp.paragraph_format.space_after = Pt(3)
    sp.paragraph_format.line_spacing = 1.0


def add_callout_box(doc: docx.Document, title: str, text: str, bg=BLUE_BOX_BG, border=BLUE_BOX_BORDER):
    """Add a clean KL-template bordered callout box."""
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = tbl.cell(0, 0)
    cell.width = Mm(147)
    tcPr = cell._tc.get_or_add_tcPr()
    tcPr.append(parse_xml(f'<w:shd {nsdecls("w")} w:fill="{bg}"/>'))
    tcPr.append(parse_xml(
        f'<w:tcBorders {nsdecls("w")}>'
        f'<w:top w:val="single" w:sz="6" w:color="{border}"/>'
        f'<w:bottom w:val="single" w:sz="6" w:color="{border}"/>'
        f'<w:left w:val="single" w:sz="18" w:color="{border}"/>'
        f'<w:right w:val="single" w:sz="6" w:color="{border}"/>'
        f'</w:tcBorders>'
    ))
    set_cell_margins(cell, top=100, bottom=100, left=150, right=150)
    cp = cell.paragraphs[0]
    cp.style = doc.styles["Capstone Body"]
    cp.paragraph_format.space_after = Pt(2)
    cp.paragraph_format.line_spacing = 1.25
    rt = cp.add_run(f"{title}: ")
    rt.font.name = "Times New Roman"
    rt.font.size = Pt(11)
    rt.font.bold = True
    rt.font.color.rgb = KL_NAVY
    rb = cp.add_run(text)
    rb.font.name = "Times New Roman"
    rb.font.size = Pt(11)
    sp = doc.add_paragraph(style="Capstone Body")
    sp.paragraph_format.space_after = Pt(3)
    sp.paragraph_format.line_spacing = 1.0


def set_cell_margins(cell, top=75, bottom=75, left=110, right=110):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = OxmlElement("w:tcMar")
    for m, val in [("top", top), ("bottom", bottom), ("left", left), ("right", right)]:
        node = OxmlElement(f"w:{m}")
        node.set(qn("w:w"), str(val))
        node.set(qn("w:type"), "dxa")
        tcMar.append(node)
    tcPr.append(tcMar)


def add_styled_table(doc: docx.Document, caption_num: str | None, caption_title: str | None,
                     headers: list[str], rows: list[list[str]], col_widths_mm: list[float] | None = None,
                     note: str | None = None, font_size: float = 9.5):
    """
    Insert a KL-template styled table with caption ABOVE, repeating header row,
    non-splitting rows, and optional explanatory note BELOW.
    """
    if caption_title:
        pc = doc.add_paragraph(style="TableCaption")
        label = f"Table {caption_num}: " if caption_num else ""
        r1 = pc.add_run(label + caption_title)
        r1.font.name = "Times New Roman"
        r1.font.size = Pt(10)
        r1.font.bold = True
        r1.font.color.rgb = KL_NAVY

    tbl = doc.add_table(rows=1 + len(rows), cols=len(headers))
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl.autofit = False
    tblPr = tbl._tbl.tblPr
    tblPr.append(parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        f'<w:top w:val="single" w:sz="6" w:color="{BORDER_HEX}"/>'
        f'<w:bottom w:val="single" w:sz="6" w:color="{BORDER_HEX}"/>'
        f'<w:left w:val="single" w:sz="4" w:color="{BORDER_HEX}"/>'
        f'<w:right w:val="single" w:sz="4" w:color="{BORDER_HEX}"/>'
        f'<w:insideH w:val="single" w:sz="4" w:color="{BORDER_HEX}"/>'
        f'<w:insideV w:val="single" w:sz="4" w:color="{BORDER_HEX}"/>'
        f'</w:tblBorders>'
    ))

    # Header row
    hdr_row = tbl.rows[0]
    trPr = hdr_row._tr.get_or_add_trPr()
    trPr.append(parse_xml(f'<w:tblHeader {nsdecls("w")}/>'))
    trPr.append(parse_xml(f'<w:cantSplit {nsdecls("w")}/>'))

    for idx, h in enumerate(headers):
        c = hdr_row.cells[idx]
        if col_widths_mm:
            c.width = Mm(col_widths_mm[idx])
        c.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
        c._tc.get_or_add_tcPr().append(parse_xml(f'<w:shd {nsdecls("w")} w:fill="{HEADER_HEX}"/>'))
        set_cell_margins(c, top=80, bottom=80, left=95, right=95)
        p = c.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(0)
        p.paragraph_format.line_spacing = 1.05
        p.paragraph_format.keep_with_next = True
        r = p.add_run(h)
        r.font.name = "Times New Roman"
        r.font.size = Pt(font_size)
        r.font.bold = True
        r.font.color.rgb = KL_NAVY

    # Body rows
    for r_i, row_data in enumerate(rows):
        row = tbl.rows[r_i + 1]
        row._tr.get_or_add_trPr().append(parse_xml(f'<w:cantSplit {nsdecls("w")}/>'))
        bg = ALT_ROW_HEX if r_i % 2 == 1 else "FFFFFF"
        for c_i, val in enumerate(row_data):
            c = row.cells[c_i]
            if col_widths_mm:
                c.width = Mm(col_widths_mm[c_i])
            c.vertical_alignment = WD_ALIGN_VERTICAL.TOP
            c._tc.get_or_add_tcPr().append(parse_xml(f'<w:shd {nsdecls("w")} w:fill="{bg}"/>'))
            set_cell_margins(c, top=65, bottom=65, left=95, right=95)
            p = c.paragraphs[0]
            p.alignment = WD_ALIGN_PARAGRAPH.LEFT
            p.paragraph_format.space_before = Pt(0)
            p.paragraph_format.space_after = Pt(0)
            p.paragraph_format.line_spacing = 1.08
            r = p.add_run(str(val))
            r.font.name = "Times New Roman"
            r.font.size = Pt(font_size)
            r.font.color.rgb = TEXT_DARK

    if note:
        pn = doc.add_paragraph(style="Capstone Caption")
        pn.alignment = WD_ALIGN_PARAGRAPH.LEFT
        pn.paragraph_format.space_before = Pt(3)
        pn.paragraph_format.space_after = Pt(6)
        rn = pn.add_run(note)
        rn.font.name = "Times New Roman"
        rn.font.size = Pt(9.5)
        rn.font.italic = True
        rn.font.color.rgb = TEXT_MUTED
    else:
        sp = doc.add_paragraph(style="Capstone Body")
        sp.paragraph_format.space_after = Pt(3)
        sp.paragraph_format.line_spacing = 1.0
    return tbl


def add_figure(doc: docx.Document, img_path: Path | str, fig_num: str, caption: str,
               width_mm: float = 145, description: str | None = None,
               source_note: str = "Source: Authors' own work."):
    """Embed a 400-DPI figure centered with caption and proper analytical description BELOW."""
    p_img = doc.add_paragraph()
    p_img.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_img.paragraph_format.space_before = Pt(6)
    p_img.paragraph_format.space_after = Pt(3)
    p_img.paragraph_format.keep_with_next = True
    r_img = p_img.add_run()
    r_img.add_picture(str(img_path), width=Mm(width_mm))

    pc = doc.add_paragraph(style="FigureCaption")
    pc.paragraph_format.keep_with_next = True if description else False
    r_lbl = pc.add_run(f"Figure {fig_num}: {caption}")
    r_lbl.font.name = "Times New Roman"
    r_lbl.font.size = Pt(10)
    r_lbl.font.bold = True
    r_lbl.font.color.rgb = KL_NAVY

    if description:
        pd = doc.add_paragraph(style="Capstone Body")
        pd.paragraph_format.space_before = Pt(2)
        pd.paragraph_format.space_after = Pt(2)
        pd.paragraph_format.line_spacing = 1.25
        rlbl = pd.add_run("Figure Description: ")
        rlbl.font.name = "Times New Roman"
        rlbl.font.size = Pt(10.5)
        rlbl.font.bold = True
        rlbl.font.color.rgb = KL_BLUE
        rtxt = pd.add_run(description)
        rtxt.font.name = "Times New Roman"
        rtxt.font.size = Pt(10.5)
        rtxt.font.color.rgb = TEXT_DARK

    if source_note:
        ps = doc.add_paragraph(style="Capstone Caption")
        ps.alignment = WD_ALIGN_PARAGRAPH.LEFT
        ps.paragraph_format.space_before = Pt(0)
        ps.paragraph_format.space_after = Pt(8)
        rs = ps.add_run(source_note)
        rs.font.name = "Times New Roman"
        rs.font.size = Pt(9)
        rs.font.italic = True
        rs.font.color.rgb = TEXT_MUTED


def add_toc_field(doc: docx.Document, instr: str, placeholder_hint: str = ""):
    """Insert an automatic Word TOC / List-of-Figures / List-of-Tables field."""
    p = doc.add_paragraph(style="Capstone Body")
    p.paragraph_format.space_after = Pt(2)
    r = p.add_run()
    r.font.name = "Times New Roman"
    r.font.size = Pt(11)
    _add_field(r, instr)
