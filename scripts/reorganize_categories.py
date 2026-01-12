import json
from pathlib import Path
from collections import Counter

DATA_DIR = Path(__file__).parent.parent / "data"
QUESTIONS_FILE = DATA_DIR / "tele_questions_with_ai.json"
TAXONOMY_FILE = DATA_DIR / "tags_taxonomy.json"

CATEGORY_CONSOLIDATION = {
    "Sieci telekomunikacyjne": "Sieci i transmisja",
    "Protokoły sieciowe": "Sieci i transmisja",
    "Transmisja danych": "Sieci i transmisja",
    "Systemy bezprzewodowe": "Sieci i transmisja",
    "Systemy światłowodowe": "Sieci i transmisja",
    "Usługi i ich jakość": "Sieci i transmisja",

    "Cyberbezpieczeństwo": "Cyberbezpieczeństwo",
    "Kryptografia": "Cyberbezpieczeństwo",
    "Zarządzanie tożsamością": "Cyberbezpieczeństwo",
    "Governance i compliance": "Cyberbezpieczeństwo",

    "Elektronika": "Elektronika i sygnały",
    "Przetwarzanie sygnałów": "Elektronika i sygnały",
    "Projektowanie urządzeń i systemów telekomunikacyjnych": "Elektronika i sygnały",
    "Multimedia": "Elektronika i sygnały",

    "Zagadnienia podstawowe": "Zagadnienia podstawowe",
    "Matematyka": "Zagadnienia podstawowe",
}

TAG_TO_NEW_CATEGORY = {
    "SIECI": "Sieci i transmisja",
    "PROTOKOŁY": "Sieci i transmisja",
    "TRANSMISJA": "Sieci i transmisja",
    "BEZPRZEWODOWE": "Sieci i transmisja",
    "ŚWIATŁOWODY": "Sieci i transmisja",

    "KRYPTOGRAFIA": "Cyberbezpieczeństwo",
    "BEZPIECZEŃSTWO-DANYCH": "Cyberbezpieczeństwo",
    "BEZPIECZEŃSTWO-SYSTEMÓW": "Cyberbezpieczeństwo",
    "BEZPIECZEŃSTWO-SIECI": "Cyberbezpieczeństwo",
    "BEZPIECZEŃSTWO-APLIKACJI": "Cyberbezpieczeństwo",
    "PODATNOŚCI": "Cyberbezpieczeństwo",
    "RED-TEAM": "Cyberbezpieczeństwo",
    "BLUE-TEAM": "Cyberbezpieczeństwo",
    "SOC": "Cyberbezpieczeństwo",
    "FORENSICS": "Cyberbezpieczeństwo",
    "MALWARE": "Cyberbezpieczeństwo",
    "THREAT-INTELLIGENCE": "Cyberbezpieczeństwo",
    "IAM": "Cyberbezpieczeństwo",
    "GRC": "Cyberbezpieczeństwo",

    "ELEKTRONIKA": "Elektronika i sygnały",
    "SYGNAŁY": "Elektronika i sygnały",
    "MULTIMEDIA": "Elektronika i sygnały",

    "MATEMATYKA": "Zagadnienia podstawowe",
}


def reorganize_categories():
    with QUESTIONS_FILE.open() as f:
        data = json.load(f)

    questions = data["questions"]
    stats: Counter[str] = Counter()

    for q in questions:
        old_category = q["category"]

        if old_category in CATEGORY_CONSOLIDATION:
            new_category = CATEGORY_CONSOLIDATION[old_category]
        else:
            new_category = None
            for tag in q.get("tags", []):
                if tag in TAG_TO_NEW_CATEGORY:
                    new_category = TAG_TO_NEW_CATEGORY[tag]
                    break

            if not new_category:
                new_category = "Zagadnienia podstawowe"

        q["category"] = new_category
        stats[new_category] += 1

    with QUESTIONS_FILE.open("w") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    print("Nowy podział kategorii:")
    for category, count in stats.most_common():
        print(f"  {count:3} | {category}")
    print(f"\nŁącznie: {sum(stats.values())} pytań w {len(stats)} kategoriach")


if __name__ == "__main__":
    reorganize_categories()
