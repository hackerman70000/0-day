import json
from pathlib import Path
from collections import Counter

DATA_DIR = Path(__file__).parent.parent / "data"
QUESTIONS_FILE = DATA_DIR / "tele_questions_with_ai.json"
TAXONOMY_FILE = DATA_DIR / "tags_taxonomy.json"

CATEGORY_MAPPING = {
    "MATEMATYKA": "Matematyka",
    "SYGNAŁY": "Przetwarzanie sygnałów",
    "TRANSMISJA": "Transmisja danych",
    "ŚWIATŁOWODY": "Systemy światłowodowe",
    "ELEKTRONIKA": "Elektronika",
    "PROTOKOŁY": "Protokoły sieciowe",
    "SIECI": "Sieci telekomunikacyjne",
    "BEZPRZEWODOWE": "Systemy bezprzewodowe",
    "CHMURY-I-DC": "Chmury i centra danych",
    "SYSTEMY-OPERACYJNE": "Systemy operacyjne",
    "BAZY-DANYCH": "Bazy danych",
    "PROGRAMOWANIE": "Programowanie",
    "KRYPTOGRAFIA": "Kryptografia",
    "BEZPIECZEŃSTWO-DANYCH": "Bezpieczeństwo danych",
    "BEZPIECZEŃSTWO-SYSTEMÓW": "Bezpieczeństwo systemów",
    "BEZPIECZEŃSTWO-SIECI": "Bezpieczeństwo sieci",
    "BEZPIECZEŃSTWO-APLIKACJI": "Bezpieczeństwo aplikacji",
    "PODATNOŚCI": "Podatności i exploity",
    "RED-TEAM": "Red Team",
    "BLUE-TEAM": "Blue Team",
    "SOC": "Security Operations",
    "FORENSICS": "Forensics",
    "MALWARE": "Analiza malware",
    "THREAT-INTELLIGENCE": "Threat Intelligence",
    "IAM": "Zarządzanie tożsamością",
    "GRC": "Governance i compliance",
    "MULTIMEDIA": "Multimedia",
}


def load_taxonomy() -> dict[str, list[str]]:
    with TAXONOMY_FILE.open() as f:
        data = json.load(f)
    return data["categories"]


def build_tag_to_category_map(taxonomy: dict[str, list[str]]) -> dict[str, str]:
    tag_to_cat = {}
    for category, subtags in taxonomy.items():
        tag_to_cat[category] = category
        for subtag in subtags:
            tag_to_cat[subtag] = category
    return tag_to_cat


def determine_category(tags: list[str], tag_to_cat: dict[str, str]) -> str | None:
    category_votes: Counter[str] = Counter()

    for tag in tags:
        if tag in tag_to_cat:
            main_cat = tag_to_cat[tag]
            if tag == main_cat:
                category_votes[main_cat] += 2
            else:
                category_votes[main_cat] += 1

    if not category_votes:
        return None

    winner = category_votes.most_common(1)[0][0]
    return CATEGORY_MAPPING.get(winner, winner)


def fix_categories():
    taxonomy = load_taxonomy()
    tag_to_cat = build_tag_to_category_map(taxonomy)

    with QUESTIONS_FILE.open() as f:
        data = json.load(f)

    questions = data["questions"]
    stats = {
        "total": len(questions),
        "fixed": 0,
        "already_ok": 0,
        "no_match": 0,
    }
    no_match_questions = []

    for q in questions:
        old_category = q["category"]

        if old_category == "Pytania zebrane z elka.mine":
            if q.get("source") == "tele":
                q["source"] = "elka.mine"

            new_category = determine_category(q.get("tags", []), tag_to_cat)

            if new_category:
                q["category"] = new_category
                stats["fixed"] += 1
            else:
                q["category"] = "Inne"
                stats["no_match"] += 1
                no_match_questions.append(q["question"][:80])
        else:
            stats["already_ok"] += 1

    with QUESTIONS_FILE.open("w") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    print(f"Statystyki:")
    print(f"  Łącznie pytań: {stats['total']}")
    print(f"  Naprawiono kategorii: {stats['fixed']}")
    print(f"  Już poprawne: {stats['already_ok']}")
    print(f"  Bez dopasowania (-> 'Inne'): {stats['no_match']}")

    if no_match_questions:
        print(f"\nPytania bez dopasowania:")
        for q in no_match_questions[:10]:
            print(f"  - {q}...")


if __name__ == "__main__":
    fix_categories()
