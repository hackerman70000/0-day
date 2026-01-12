# /// script
# requires-python = ">=3.11"
# dependencies = []
# ///

from pathlib import Path
import re


def split_by_pages(text: str, pages_per_chunk: int = 10, overlap: int = 1) -> list[tuple[int, int, str]]:
    pattern = r"=== Strona (\d+) ==="
    matches = list(re.finditer(pattern, text))

    if not matches:
        return [(1, 1, text)]

    chunks = []
    total_pages = len(matches)

    start_page = 1
    while start_page <= total_pages:
        end_page = min(start_page + pages_per_chunk - 1, total_pages)

        start_idx = matches[start_page - 1].start()

        if end_page + overlap <= total_pages:
            end_idx = matches[end_page + overlap - 1].start()
        elif end_page < total_pages:
            end_idx = matches[end_page].start()
        else:
            end_idx = len(text)

        chunk_text = text[start_idx:end_idx].strip()
        chunks.append((start_page, end_page + (overlap if end_page + overlap <= total_pages else 0), chunk_text))

        start_page = end_page + 1

    return chunks


def main():
    input_path = Path(__file__).parent.parent / "data" / "tele_questions.txt"
    output_dir = Path(__file__).parent.parent / "data" / "chunks"
    output_dir.mkdir(parents=True, exist_ok=True)

    text = input_path.read_text(encoding="utf-8")
    chunks = split_by_pages(text, pages_per_chunk=10, overlap=1)

    print(f"Podzielono na {len(chunks)} części:")
    for i, (start, end, chunk) in enumerate(chunks, 1):
        filename = f"chunk_{i:02d}_pages_{start:02d}-{end:02d}.txt"
        output_path = output_dir / filename
        output_path.write_text(chunk, encoding="utf-8")
        print(f"  {filename} ({len(chunk)} znaków)")


if __name__ == "__main__":
    main()
