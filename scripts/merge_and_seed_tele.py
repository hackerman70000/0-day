# /// script
# requires-python = ">=3.11"
# dependencies = []
# ///

import json
from pathlib import Path


def merge_questions():
    extracted_dir = Path(__file__).parent.parent / "data" / "extracted"

    all_questions = []
    seen = set()

    for part_file in sorted(extracted_dir.glob("questions_part*.json")):
        print(f"Czytam: {part_file.name}")
        data = json.loads(part_file.read_text(encoding="utf-8"))

        for q in data.get("questions", []):
            question_text = q.get("question", "").strip()
            if question_text and question_text not in seen:
                seen.add(question_text)
                all_questions.append(q)

    print(f"\nŁącznie unikalnych pytań: {len(all_questions)}")

    categories = {}
    for q in all_questions:
        cat = q.get("category", "Inne")
        categories[cat] = categories.get(cat, 0) + 1

    print("\nPytania per kategoria:")
    for cat, count in sorted(categories.items(), key=lambda x: -x[1]):
        print(f"  {cat}: {count}")

    output_path = Path(__file__).parent.parent / "data" / "tele_all_questions.json"
    output_path.write_text(
        json.dumps({"questions": all_questions}, ensure_ascii=False, indent=2),
        encoding="utf-8"
    )
    print(f"\nZapisano do: {output_path}")

    return all_questions


if __name__ == "__main__":
    merge_questions()
