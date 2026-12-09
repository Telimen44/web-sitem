"""Create the A4 PDFs and WEBP previews for seo/5n1k.json.

Requires ReportLab, Pillow, pdftoppm, and DejaVu Sans fonts.
"""
import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

from PIL import Image
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "materyaller" / "5n1k-calisma-kagidi"
FONT_DIR = Path("/usr/share/fonts/truetype/dejavu")
for name, file in (("DejaVu", "DejaVuSans.ttf"), ("DejaVu Bold", "DejaVuSans-Bold.ttf")):
    pdfmetrics.registerFont(TTFont(name, FONT_DIR / file))

GREEN = HexColor("#20513d")
INK = HexColor("#182d23")
WIDTH, HEIGHT = A4
MARGIN = 54


def paragraph(pdf, text, y, font="DejaVu", size=12, line_height=19):
    pdf.setFont(font, size)
    pdf.setFillColor(INK)
    for line in simpleSplit(text, font, size, WIDTH - 2 * MARGIN):
        pdf.drawString(MARGIN, y, line)
        y -= line_height
    return y


def header(pdf, title, page):
    pdf.setFillColor(GREEN)
    pdf.setFont("DejaVu Bold", 13)
    pdf.drawString(MARGIN, HEIGHT - 58, "Telimen Eğitim · 5N1K")
    paragraph(pdf, title, HEIGHT - 104, "DejaVu Bold", 23, 28)
    pdf.setFont("DejaVu", 9)
    pdf.setFillColor(GREEN)
    pdf.drawString(MARGIN, 37, "telimenegitim.com")
    pdf.drawRightString(WIDTH - MARGIN, 37, f"Sayfa {page}")
    pdf.linkURL("https://www.telimenegitim.com/materyaller/5n1k-calisma-kagidi/",
                (MARGIN, 34, MARGIN + 130, 50))


def worksheet(pdf, page, story):
    header(pdf, story["title"], page)
    paragraph(pdf, "Adı ve soyadı: _________________________     Tarih: ______________", HEIGHT - 143)
    paragraph(pdf, "Metni oku ve soruları metindeki bilgilere göre yanıtla.", HEIGHT - 184)
    y = paragraph(pdf, story["text"], HEIGHT - 222, size=13, line_height=22) - 22
    for number, (question, _) in enumerate(story["answers"], start=1):
        paragraph(pdf, f"{number}. {question}", y, "DejaVu Bold", 12)
        pdf.setStrokeColor(HexColor("#9caea4"))
        pdf.line(MARGIN, y - 26, WIDTH - MARGIN, y - 26)
        y -= 63


def answer_key(pdf, stories):
    header(pdf, "Cevap anahtarı", len(stories) + 1)
    y = paragraph(pdf, "Aynı anlamı veren farklı yanıtları da kabul edebilirsiniz.", HEIGHT - 142) - 7
    for page, story in enumerate(stories, start=1):
        y = paragraph(pdf, f"{page}. {story['title']}", y, "DejaVu Bold", 11, 17)
        for number, (_, answer) in enumerate(story["answers"], start=1):
            y = paragraph(pdf, f"{number}. {answer}", y, size=10, line_height=15)
        y -= 10


def render(path, pages):
    pdf = canvas.Canvas(str(path), pagesize=A4, invariant=True)
    pdf.setTitle("5N1K Çalışma Kâğıtları")
    pdf.setAuthor("Telimen Eğitim")
    pdf.setSubject("Türkçe okuduğunu anlama etkinlikleri")
    for draw in pages:
        draw(pdf)
        pdf.showPage()
    pdf.save()


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    stories = json.loads((ROOT / "seo" / "5n1k.json").read_text())
    pages = [lambda pdf, page=page, story=story: worksheet(pdf, page, story)
             for page, story in enumerate(stories, start=1)]
    pages.append(lambda pdf: answer_key(pdf, stories))
    render(OUTPUT / "5n1k-calisma-kagidi.pdf", pages)
    with TemporaryDirectory() as directory:
        for page, draw in enumerate(pages, start=1):
            name = f"sayfa-{page:02d}"
            pdf = OUTPUT / f"{name}.pdf"
            render(pdf, [draw])
            preview = Path(directory) / name
            subprocess.run(["pdftoppm", "-scale-to", "1240", "-singlefile", "-png",
                            str(pdf), str(preview)], check=True)
            with Image.open(preview.with_suffix(".png")) as image:
                image.save(OUTPUT / f"{name}.webp", quality=85, method=6)
                image.thumbnail((300, 425), Image.Resampling.LANCZOS)
                image.save(OUTPUT / f"{name}-300.webp", quality=82, method=6)


if __name__ == "__main__":
    main()
