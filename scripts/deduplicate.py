# /// script
# requires-python = ">=3.11"
# dependencies = []
# ///

import json
from pathlib import Path


def deduplicate_questions(questions: list[dict]) -> list[dict]:
    seen = {}
    duplicates = []

    for i, q in enumerate(questions):
        text = q.get("question", "").strip()
        if text in seen:
            duplicates.append((i, seen[text], text[:60]))
        else:
            seen[text] = i

    if duplicates:
        print(f"\nFound {len(duplicates)} duplicates:")
        for dup_idx, orig_idx, preview in duplicates:
            print(f"  [{dup_idx}] duplicate of [{orig_idx}]: {preview}...")

    unique = []
    duplicate_indices = {d[0] for d in duplicates}
    for i, q in enumerate(questions):
        if i not in duplicate_indices:
            unique.append(q)

    return unique


def main():
    data_dir = Path(__file__).parent.parent / "data"
    input_path = data_dir / "tele_all_questions.json"
    output_path = data_dir / "tele_questions_dedup.json"

    data = json.loads(input_path.read_text(encoding="utf-8"))
    questions = data.get("questions", [])

    print(f"Loaded {len(questions)} questions")

    questions = deduplicate_questions(questions)
    print(f"\nAfter deduplication: {len(questions)} questions")

    output_path.write_text(
        json.dumps({"questions": questions}, ensure_ascii=False, indent=2),
        encoding="utf-8"
    )
    print(f"\nSaved to: {output_path}")


if __name__ == "__main__":
    main()
