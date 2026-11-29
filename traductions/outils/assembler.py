# Assemble les lots traduits (traductions/lots/creatures/frNN.txt) en traductions/creatures.fr.json,
# après contrôle : mêmes entrées, mêmes formules de dés, plus aucune distance en pieds.
import json, re, glob, sys, collections
from champs_structures import traduire_structure

import os
BASE = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")) if len(sys.argv) < 2 else sys.argv[1]
CAT = {"T": "Traits", "A": "Actions", "R": "Reactions", "L": "LegendaryActions"}
CORRECTIONS_SOURCE = {"Sd8": "5d8", "1 d6": "1d6"}   # coquilles du fichier anglais d'origine

def lire_lot(chemin):
    fiches, courant, entree = collections.OrderedDict(), None, None
    for ligne in open(chemin, encoding="utf-8").read().split("\n"):
        m = re.match(r"^### (.+?) => (.+)$", ligne)
        if m:
            courant = {"Name": m.group(2).strip(), "Traits": [], "Actions": [], "Reactions": [], "LegendaryActions": []}
            fiches[m.group(1).strip()] = courant
            entree = None
            continue
        m = re.match(r"^\[([TARL])\] (.+?) :: (.*)$", ligne)
        if m:
            entree = {"Name": m.group(2).strip(), "Content": m.group(3), "Usage": ""}
            courant[CAT[m.group(1)]].append(entree)
            continue
        if entree is not None:
            entree["Content"] += "\n" + ligne
    for f in fiches.values():
        for k in CAT.values():
            for e in f[k]:
                e["Content"] = e["Content"].rstrip("\n")
    return fiches

DES = re.compile(r"\d+d\d+(?:\s*[+-]\s*\d+)?")
def des(t):
    for a, b in CORRECTIONS_SOURCE.items():
        t = t.replace(a, b)
    return sorted(re.sub(r"\s", "", d) for d in DES.findall(t))

anglais = {m["Name"]: m for m in json.load(open(BASE + "/ogl_creatures.json"))}
resultat, erreurs = collections.OrderedDict(), []
for chemin in sorted(glob.glob(BASE + "/traductions/lots/creatures/fr*.txt")):
    for nom, fr in lire_lot(chemin).items():
        en = anglais.get(nom)
        if not en:
            erreurs.append(f"{chemin[-8:]} : « {nom} » inconnu"); continue
        for k in CAT.values():
            if len(en.get(k, [])) != len(fr[k]):
                erreurs.append(f"{nom} : {k} {len(en.get(k, []))} en anglais, {len(fr[k])} en français"); continue
            for e_en, e_fr in zip(en.get(k, []), fr[k]):
                if des(e_en["Content"]) != des(e_fr["Content"]):
                    erreurs.append(f"{nom} / {e_fr['Name']} : dés {des(e_en['Content'])} != {des(e_fr['Content'])}")
                if re.search(r"\b(ft|feet|foot)\b", e_fr["Content"]):
                    erreurs.append(f"{nom} / {e_fr['Name']} : distance en pieds restante")
                tou_en = re.findall(r"([+-]\d+) to hit", e_en["Content"])
                tou_fr = re.findall(r"([+-]\d+) au toucher", e_fr["Content"])
                if tou_en != tou_fr:
                    erreurs.append(f"{nom} / {e_fr['Name']} : bonus au toucher {tou_en} != {tou_fr}")
        s = traduire_structure(en)
        resultat[nom] = {k: s[k] for k in ("Type", "AC", "Speed", "Senses", "Languages", "Skills", "Saves",
                                           "DamageVulnerabilities", "DamageResistances", "DamageImmunities", "ConditionImmunities")}
        resultat[nom].update({"Name": fr["Name"], **{k: fr[k] for k in CAT.values()}})

# Champs à formules trop particuliers pour la traduction automatique
CORRECTIONS_CHAMPS = {
 "Archmage": {"AC": {"Value": 12, "Notes": "(15 avec armure de mage)"}, "Languages": ["six langues au choix"],
              "DamageResistances": ["dégâts des sorts", "contondant, perforant et tranchant d'armes non magiques (grâce à peau de pierre)"]},
 "Cloud Giant": {"Type": "Géant de taille TG, neutre bon (50 %) ou neutre mauvais (50 %)"},
 "Frost Giant": {"AC": {"Value": 15, "Notes": "(armure en patchwork)"}},
 "Invisible Stalker": {"Languages": ["aérien", "comprend le commun mais ne le parle pas"]},
 "Lich": {"Languages": ["commun et jusqu'à cinq autres langues"]},
 "Shield Guardian": {"Languages": ["comprend les ordres donnés dans n'importe quelle langue mais ne peut pas parler"]},
 "Xorn": {"DamageResistances": ["perforant et tranchant d'armes non magiques qui ne sont pas en adamantium"]},
 "Mage": {"AC": {"Value": 12, "Notes": "(15 avec armure de mage)"}, "Languages": ["quatre langues au choix"]},
}

# Monstres pas encore traduits : seuls les champs à formules passent en français
partiels = 0
CHAMPS = ("Type", "AC", "Speed", "Senses", "Languages", "Skills", "Saves",
          "DamageVulnerabilities", "DamageResistances", "DamageImmunities", "ConditionImmunities")
for nom, en in anglais.items():
    if nom not in resultat:
        try:
            s = traduire_structure(en)
            resultat[nom] = {k: s[k] for k in CHAMPS}
            partiels += 1
        except Exception as e:
            erreurs.append(f"{nom} (non traduit) : {e}")

for nom, champs in CORRECTIONS_CHAMPS.items():
    if nom in resultat:
        resultat[nom].update(champs)

for e in erreurs:
    print("ERREUR :", e)
json.dump(resultat, open(BASE + "/traductions/creatures.fr.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"{len(resultat) - partiels} fiches traduites, {partiels} avec seulement les champs à formules, {len(erreurs)} erreur(s).")
