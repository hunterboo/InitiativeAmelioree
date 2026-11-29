# Traduction automatique des champs courts des sorts (école, classes, temps d'incantation,
# portée, durée, composantes hors matériel). Vocabulaire du Manuel des joueurs en français.
import re
from champs_structures import metres

ECOLES = {
    "Abjuration": "Abjuration", "Conjuration": "Invocation", "Divination": "Divination",
    "Enchantment": "Enchantement", "Evocation": "Évocation", "Illusion": "Illusion",
    "Necromancy": "Nécromancie", "Transmutation": "Transmutation",
}

CLASSES = {
    "Artificer": "Artificier", "Bard": "Barde", "Cleric": "Clerc", "Druid": "Druide",
    "Paladin": "Paladin", "Ranger": "Rôdeur", "Sorcerer": "Ensorceleur",
    "Warlock": "Occultiste", "Wizard": "Magicien",
}

TEMPS = {
    "1 action": "1 action", "1 bonus action": "1 action bonus", "1 reaction": "1 réaction",
    "1 minute": "1 minute", "10 minutes": "10 minutes", "1 hour": "1 heure",
    "1 action or 8 hours": "1 action ou 8 heures", "8 hours": "8 heures",
    "12 hours": "12 heures", "24 hours": "24 heures",
}

UNITES = {"round": "round", "rounds": "rounds", "minute": "minute", "minutes": "minutes",
          "hour": "heure", "hours": "heures", "day": "jour", "days": "jours"}


def _duree_simple(t):
    m = re.match(r"^(\d+) (\w+)$", t)
    if not m:
        raise ValueError("durée inconnue : " + t)
    n, u = m.groups()
    if u == "minute" and n != "1":      # coquille « up to 10 minute » du fichier d'origine
        u = "minutes"
    return f"{n} {UNITES[u]}"


def duree(t):
    fixes = {"Instantaneous": "Instantanée", "Special": "Spéciale", "Until dispelled": "Jusqu'à dissipation",
             "Until dispelled or triggered": "Jusqu'à dissipation ou déclenchement"}
    if t in fixes:
        return fixes[t]
    m = re.match(r"^Concentration, up to (.+)$", t)
    if m:
        return "Concentration, jusqu'à " + _duree_simple(m.group(1))
    m = re.match(r"^Up to (.+)$", t)
    if m:
        return "Jusqu'à " + _duree_simple(m.group(1))
    return _duree_simple(t)


def _m(pieds):
    return metres(int(pieds)) + " mètres"


def portee(t):
    fixes = {"Touch": "Contact", "Self": "Personnelle", "Unlimited": "Illimitée", "1 mile": "1,5 kilomètre",
             "Special": "Spéciale", "Sight": "Champ de vision", "500 miles": "750 kilomètres",
             "Self (5-mile radius)": "Personnelle (rayon de 7,5 kilomètres)"}
    if t in fixes:
        return fixes[t]
    m = re.match(r"^(\d+) feet$", t)
    if m:
        return _m(m.group(1))
    m = re.match(r"^Self \((\d+)[- ]foot(?:-| )(cone|line|cube|radius|radius hemisphere|radius sphere)\)$", t)
    if m:
        forme = {"cone": "cône de {}", "line": "ligne de {}", "cube": "cube de {}",
                 "radius": "rayon de {}", "radius hemisphere": "hémisphère de {} de rayon",
                 "radius sphere": "sphère de {} de rayon"}[m.group(2)]
        return "Personnelle (" + forme.format(_m(m.group(1))) + ")"
    raise ValueError("portée inconnue : " + t)


def composantes(t, materiel_fr, exiger_materiel=True):
    """« V, S, M (texte) » : le texte du matériel est fourni par le lot traduit
    (sinon, pour un sort pas encore traduit, le matériel reste en anglais)."""
    m = re.match(r"^([VSM, ]+?)(?: \((.+)\))?$", t)
    if not m:
        raise ValueError("composantes inconnues : " + t)
    base, materiel_en = m.groups()
    if materiel_en and not materiel_fr:
        if not exiger_materiel:
            return t
        raise ValueError("matériel non traduit : " + materiel_en)
    return base + (f" ({materiel_fr})" if materiel_en else "")


def traduire_champs(sort, materiel_fr=None, exiger_materiel=True):
    return {
        "School": ECOLES[sort["School"]],
        "Classes": [CLASSES[c] for c in sort["Classes"]],
        "CastingTime": TEMPS[sort["CastingTime"]],
        "Range": portee(sort["Range"]),
        "Duration": duree(sort["Duration"]),
        "Components": composantes(sort["Components"], materiel_fr, exiger_materiel),
    }
