import json, re, sys
sys.path.insert(0, __import__('os').path.dirname(__file__)); from termes import T, M
valeurs = set(T.values())
lignes = ["// Initiative Améliorée : dictionnaire de l'interface, anglais -> français.",
          "// Pour corriger un libellé, modifiez le texte à droite, puis relancez Installer.bat.",
          "// La clé (à gauche) doit rester le texte anglais exact affiché par l'application.",
          "", "export const Termes: Record<string, string> = {"]
for k, v in T.items():
    lignes.append("  " + json.dumps(k, ensure_ascii=False) + ": " + json.dumps(v, ensure_ascii=False) + ",")
lignes[-1] = lignes[-1].rstrip(",")
lignes += ["};", "", "// Messages contenant des noms ou des nombres ($1, $2 = parties reprises telles quelles)",
           "export const Motifs: [RegExp, string][] = ["]
for r, v in M:
    re.compile(r)
    lignes.append("  [/" + r.replace("/", "\\/") + "/, " + json.dumps(v, ensure_ascii=False) + "],")
lignes[-1] = lignes[-1].rstrip(",")
lignes += ["];", ""]
open(__import__('os').path.join(__import__('os').path.dirname(__file__), '..', '..', 'client', 'Traduction', 'Dictionnaire.ts'), 'w', encoding='utf-8').write("\n".join(lignes))
print(len(T), "termes,", len(M), "motifs")
