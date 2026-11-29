# Assemble les lots traduits (traductions/lots/sorts/frNN.txt) en traductions/sorts.fr.json,
# après contrôle : sorts connus, mêmes formules de dés, matériel traduit, plus aucune distance en pieds.
#
# Format d'un lot :
#   ### Nom anglais => Nom français
#   M: composante matérielle en français      (seulement si le sort en a une entre parenthèses)
#   Description en français (plusieurs paragraphes possibles)
import json, re, glob, sys, os, collections
from sorts_structures import traduire_champs

BASE = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")) if len(sys.argv) < 2 else sys.argv[1]


def lire_lot(chemin):
    sorts, courant = collections.OrderedDict(), None
    for ligne in open(chemin, encoding="utf-8").read().split("\n"):
        m = re.match(r"^### (.+?) => (.+)$", ligne)
        if m:
            courant = {"Name": m.group(2).strip(), "M": None, "lignes": []}
            sorts[m.group(1).strip()] = courant
            continue
        if courant is None:
            continue
        m = re.match(r"^M: (.+)$", ligne)
        if m and not courant["lignes"]:
            courant["M"] = m.group(1).strip()
            continue
        courant["lignes"].append(ligne)
    for s in sorts.values():
        s["Description"] = "\n".join(s.pop("lignes")).strip("\n")
    return sorts


DES = re.compile(r"\d+d\d+(?:\s*[+-]\s*\d+)?")
def des(t):
    return sorted(re.sub(r"\s", "", d) for d in DES.findall(t))


# Descriptions anglaises avec un paragraphe en double : on compare les dés sans tenir compte des répétitions
DOUBLONS_SOURCE = {"Cloudkill", "Clairvoyance"}

anglais = {s["Name"]: s for s in json.load(open(BASE + "/ogl_spells.json"))}
resultat, erreurs, noms_fr = collections.OrderedDict(), [], {}
for chemin in sorted(glob.glob(BASE + "/traductions/lots/sorts/fr*.txt")):
    for nom, fr in lire_lot(chemin).items():
        en = anglais.get(nom)
        if not en:
            erreurs.append(f"{os.path.basename(chemin)} : « {nom} » inconnu"); continue
        if fr["Name"].lower() in noms_fr:
            erreurs.append(f"{nom} : nom français « {fr['Name']} » déjà pris par {noms_fr[fr['Name'].lower()]}")
        noms_fr[fr["Name"].lower()] = nom
        egal = (set(des(en["Description"])) == set(des(fr["Description"]))) if nom in DOUBLONS_SOURCE \
            else des(en["Description"]) == des(fr["Description"])
        if not egal:
            erreurs.append(f"{nom} : dés {des(en['Description'])} != {des(fr['Description'])}")
        if re.search(r"\b(ft|feet|foot|miles?|pounds?|inch|inches|gallons?)\b|\d pieds?\b", fr["Description"]):
            erreurs.append(f"{nom} : distance en pieds ou miles restante")
        try:
            champs = traduire_champs(en, fr["M"])
        except (ValueError, KeyError) as e:
            erreurs.append(f"{nom} : {e}"); continue
        resultat[nom] = {"Name": fr["Name"], **champs, "Description": fr["Description"]}

# Sorts pas encore traduits : seuls les champs courts passent en français
partiels = 0
for nom, en in anglais.items():
    if nom not in resultat:
        try:
            resultat[nom] = traduire_champs(en, None, exiger_materiel=False)
            partiels += 1
        except (ValueError, KeyError) as e:
            erreurs.append(f"{nom} (non traduit) : {e}")

for e in erreurs:
    print("ERREUR :", e)
json.dump(resultat, open(BASE + "/traductions/sorts.fr.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"{len(resultat) - partiels} sorts traduits, {partiels} avec seulement les champs courts, {len(erreurs)} erreur(s).")
