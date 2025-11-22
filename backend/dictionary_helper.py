# dictionary_helper.py
import inflect
from nltk.corpus import wordnet
import nltk

# download wordnet if not present; quiet to avoid console spam
nltk.download("wordnet", quiet=True)

p = inflect.engine()

def get_explanation(word):
    w = word.lower().strip()
    parts = []

    # plural (if different)
    try:
        plural = p.plural(w)
        if plural and plural != w:
            parts.append(f"Plural: {plural}")
    except Exception:
        pass

    # simple verb forms fallback
    if len(w) > 2:
        parts.append(f"Verb forms: {w}, {w}ing, {w}ed, {w}s")

    # definition via WordNet (first sense)
    synsets = wordnet.synsets(w)
    if synsets:
        parts.append(f"Meaning: {synsets[0].definition()}")

    return " | ".join(parts) if parts else ""
