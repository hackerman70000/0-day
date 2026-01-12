# /// script
# requires-python = ">=3.11"
# dependencies = [
#     "pymupdf",
# ]
# ///

from pathlib import Path
import fitz


def extract_text_from_pdf(pdf_path: Path) -> str:
    doc = fitz.open(pdf_path)
    text_parts = []

    for page_num, page in enumerate(doc, 1):
        text = page.get_text()
        if text.strip():
            text_parts.append(f"=== Strona {page_num} ===\n{text}")

    doc.close()
    return "\n\n".join(text_parts)


def main():
    pdf_path = Path(__file__).parent.parent / "Zebrane pytania do obrony - tele PW (kopia od tele).docx.pdf"

    if not pdf_path.exists():
        print(f"Plik nie istnieje: {pdf_path}")
        return

    print(f"Ekstrakcja tekstu z: {pdf_path.name}")
    print(f"Rozmiar: {pdf_path.stat().st_size / 1024 / 1024:.1f} MB")

    text = extract_text_from_pdf(pdf_path)

    output_path = Path(__file__).parent.parent / "data" / "tele_questions.txt"
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(text, encoding="utf-8")

    print(f"Zapisano do: {output_path}")
    print(f"Rozmiar tekstu: {len(text)} znaków")


if __name__ == "__main__":
    main()
