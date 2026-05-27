from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Inches, Pt


INPUT = r"E:\Baocao_thuctap_SDC.docx"
OUTPUT = r"E:\TTTN\lumi-beauty-store\Baocao_thuctap_SDC_chinh_dinh_dang.docx"


def set_body_note_format(paragraph):
    paragraph.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    fmt = paragraph.paragraph_format
    fmt.left_indent = None
    fmt.first_line_indent = Inches(0.5)
    fmt.space_before = Pt(0)
    fmt.space_after = Pt(3)
    fmt.line_spacing = 1.5

    for run in paragraph.runs:
        run.font.name = "Times New Roman"
        run.font.size = Pt(13)


def set_caption(paragraph, text):
    paragraph.clear()
    run = paragraph.add_run(text)
    run.font.name = "Times New Roman"
    run.font.size = Pt(13)
    paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    fmt = paragraph.paragraph_format
    fmt.first_line_indent = None
    fmt.left_indent = None
    fmt.space_before = Pt(0)
    fmt.space_after = Pt(6)
    fmt.line_spacing = 1.5


def main():
    doc = Document(INPUT)

    # Keep the surrounding document intact; only normalize the two note blocks
    # under the education-level and specialty-structure figures.
    set_caption(doc.paragraphs[261], "Hình 1.4: Cơ cấu nhân sự theo trình độ tại SDC")
    for index in range(262, 267):
        set_body_note_format(doc.paragraphs[index])

    set_caption(doc.paragraphs[269], "Hình 1.5: Nhóm chuyên môn tiêu biểu của nhân sự SDC")
    for index in range(270, 277):
        set_body_note_format(doc.paragraphs[index])

    doc.save(OUTPUT)
    print(OUTPUT)


if __name__ == "__main__":
    main()
