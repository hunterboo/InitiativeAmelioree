# Initiative Améliorée : traduction automatique des champs « à formules » des profils
# (type, CA, vitesses, sens, langues, compétences, sauvegardes, dégâts, états).
import re

TAILLES = {"Tiny": "TP", "Small": "P", "Medium": "M", "Large": "G", "Huge": "TG", "Gargantuan": "Gig"}
TYPES = {"aberration": "Aberration", "beast": "Bête", "celestial": "Céleste", "construct": "Créature artificielle",
         "dragon": "Dragon", "elemental": "Élémentaire", "fey": "Fée", "fiend": "Fiélon", "giant": "Géant",
         "humanoid": "Humanoïde", "monstrosity": "Créature monstrueuse", "ooze": "Vase", "plant": "Plante",
         "undead": "Mort-vivant"}
SOUS_TYPES = {"any race": "toute race", "goblinoid": "gobelinoïde", "gnome": "gnome", "shapechanger": "métamorphe",
              "devil": "diable", "demon": "démon", "elf": "elfe", "dwarf": "nain", "gnoll": "gnoll", "grimlock": "grimlock",
              "kobold": "kobold", "lizardfolk": "homme-lézard", "merfolk": "homme-poisson", "orc": "orc",
              "sahuagin": "sahuagin", "human": "humain"}
ALIGNEMENTS = {"unaligned": "sans alignement", "lawful good": "loyal bon", "neutral good": "neutre bon",
               "chaotic good": "chaotique bon", "lawful neutral": "loyal neutre", "neutral": "neutre",
               "chaotic neutral": "chaotique neutre", "lawful evil": "loyal mauvais", "neutral evil": "neutre mauvais",
               "chaotic evil": "chaotique mauvais", "any alignment": "tout alignement",
               "any non-good alignment": "tout alignement non bon", "any non-lawful alignment": "tout alignement non loyal",
               "any chaotic alignment": "tout alignement chaotique", "any evil alignment": "tout alignement mauvais"}

def metres(pieds):
    m = int(pieds) * 0.3
    if pieds % 5 == 0:
        m = pieds // 5 * 1.5
    t = ("%.1f" % m).rstrip("0").rstrip(".")
    if t.endswith(".5"):
        t += "0"          # usage français : 1,50 m, 4,50 m, 7,50 m
    return t.replace(".", ",")

def distances(texte):
    """Convertit « 30 ft. », « 80/320 ft. », « 5-foot » en mètres."""
    texte = re.sub(r"(\d+)/(\d+) ?(?:ft\.|feet)", lambda m: metres(int(m.group(1))) + "/" + metres(int(m.group(2))) + " m", texte)
    texte = re.sub(r"(\d+)[ -](?:ft\.?|feet|foot)", lambda m: metres(int(m.group(1))) + " m", texte)
    texte = re.sub(r"(\d+) miles?", lambda m: ("%g" % (int(m.group(1)) * 1.5)).replace(".", ",") + " km", texte)
    return texte

def type_creature(t):
    m = re.match(r"^(\w+) (.+), ([^,()]+)$", t)
    if not m:
        return t
    taille, nature, alignement = m.groups()
    essaim = re.match(r"swarm of (\w+) (\w+)$", nature)
    if essaim:
        petit = TYPES.get(essaim.group(2).rstrip("s"), essaim.group(2)).lower()
        base = "Nuée de taille " + TAILLES.get(taille, taille) + " de " + petit + "s de taille " + TAILLES.get(essaim.group(1), essaim.group(1))
    else:
        sm = re.match(r"(\w+)(?: \((.+)\))?$", nature)
        if not sm:
            return t
        base = TYPES.get(sm.group(1), sm.group(1))
        if sm.group(2):
            base += " (" + ", ".join(SOUS_TYPES.get(x.strip(), x.strip()) for x in sm.group(2).split(",")) + ")"
        base += " de taille " + TAILLES.get(taille, taille)
    return base + ", " + ALIGNEMENTS.get(alignement, alignement)

ARMURES = [("natural armor", "armure naturelle"), ("leather armor", "armure de cuir"), ("hide armor", "armure de peau"),
           ("chain shirt", "chemise de mailles"), ("studded leather", "cuir clouté"), ("scale mail", "armure d'écailles"),
           ("chain mail", "cotte de mailles"), ("breastplate", "cuirasse"), ("plate", "harnois"), ("splint", "clibanion"),
           ("armor scraps", "restes d'armure"), ("barding scraps", "restes de barde"), ("shield", "bouclier"),
           ("with barkskin", "avec peau d'écorce"), ("while prone", "à terre"), ("in humanoid form", "sous forme humanoïde"),
           ("in boar and hybrid forms", "sous forme de sanglier ou hybride"), ("in wolf or hybrid form", "sous forme de loup ou hybride")]
def ca(notes):
    for en, fr in ARMURES:
        notes = notes.replace(en, fr)
    return notes.replace(" )", ")")

MOUVEMENTS = [("fly", "vol"), ("swim", "nage"), ("climb", "escalade"), ("burrow", "creusement")]
def vitesse(v):
    v = distances(v)
    for en, fr in MOUVEMENTS:
        v = re.sub(r"^" + en + r"\b", fr, v)
    v = v.replace("(hover)", "(vol stationnaire)").replace("It can hover.", "(vol stationnaire)")
    v = re.sub(r"in (\w+) form", lambda m: "sous forme " + {"boar": "de sanglier", "tiger": "de tigre", "wolf": "de loup", "rat": "de rat"}.get(m.group(1), m.group(1)), v)
    return re.sub(r"(\d) m(?=\d)", r"\1 m ", v)

SENS = [("darkvision", "vision dans le noir"), ("blindsight", "vision aveugle"), ("tremorsense", "perception des vibrations"),
        ("truesight", "vision véritable"), ("passive Perception", "Perception passive"),
        ("(blind beyond this radius)", "(aveugle au-delà)"), ("or 10 ft. while deafened", "ou 10 ft. si assourdi"),
        ("(rat form only)", "(sous forme de rat uniquement)")]
def sens(s):
    for en, fr in SENS:
        s = s.replace(en, fr)
    return distances(s)

LANGUES = {"Common": "commun", "Draconic": "draconique", "Elvish": "elfique", "Abyssal": "abyssal", "Sylvan": "sylvestre",
           "Aquan": "aquatique", "Ignan": "igné", "Goblin": "gobelin", "Terran": "terreux", "Undercommon": "commun des profondeurs",
           "Giant": "géant", "Infernal": "infernal", "infernal": "infernal", "Auran": "aérien", "Orc": "orc", "Gnomish": "gnome",
           "Dwarvish": "nain", "Deep Speech": "profond", "Celestial": "céleste", "Druidic": "druidique", "Gnoll": "gnoll",
           "Sahuagin": "sahuagin", "Blink Dog": "chien esquiveur", "Giant Eagle": "aigle géant", "Giant Elk": "élan géant",
           "Giant Owl": "chouette géante", "Winter Wolf": "loup arctique", "Worg": "worg"}
LANGUES_PHRASES = [("any one language (usually Common)", "une langue au choix (généralement le commun)"),
                   ("any two languages", "deux langues au choix"), ("any one language", "une langue au choix"),
                   ("the languages it knew in life", "les langues qu'il connaissait de son vivant"),
                   ("any languages it knew in life", "les langues qu'il connaissait de son vivant"),
                   ("understands all languages it spoke in life but can't speak", "comprend les langues qu'il parlait de son vivant mais ne peut pas parler"),
                   ("understands all languages it knew in life but can't speak", "comprend les langues qu'il connaissait de son vivant mais ne peut pas parler"),
                   ("one language known by its creator", "une langue connue de son créateur"),
                   ("understands the languages of its creator but can't speak", "comprend les langues de son créateur mais ne peut pas parler"),
                   ("(works only with creatures that understand Abyssal)", "(uniquement avec les créatures qui comprennent l'abyssal)"),
                   ("but can't speak it", "mais ne peut pas le parler"), ("but can't speak", "mais ne peut pas parler"),
                   ("understands", "comprend"), ("telepathy", "télépathie"), ("plus", "plus"), ("all", "toutes"),
                   ("can't speak in", "ne peut pas parler sous forme de"), (" and ", " et "), ("and ", "et ")]
def langue(l):
    for en, fr in LANGUES_PHRASES:
        l = l.replace(en, fr)
    for en in sorted(LANGUES, key=len, reverse=True):
        l = re.sub(r"\b" + re.escape(en) + r"\b", LANGUES[en], l)
    l = re.sub(r"sous forme de (boar|rat|tiger|wolf) form", lambda m: "sous forme de " + {"boar": "sanglier", "rat": "rat", "tiger": "tigre", "wolf": "loup"}[m.group(1)], l)
    return distances(l)

COMPETENCES = {"Acrobatics": "Acrobaties", "Animal Handling": "Dressage", "Arcana": "Arcanes", "Athletics": "Athlétisme",
               "Deception": "Tromperie", "History": "Histoire", "Insight": "Perspicacité", "Intimidation": "Intimidation",
               "Investigation": "Investigation", "Medicine": "Médecine", "Nature": "Nature", "Perception": "Perception",
               "Performance": "Représentation", "Persuasion": "Persuasion", "Religion": "Religion",
               "Sleight of Hand": "Escamotage", "Stealth": "Discrétion", "Survival": "Survie"}
SAUVEGARDES = {"Str": "For", "Dex": "Dex", "Con": "Con", "Int": "Int", "Wis": "Sag", "Cha": "Cha"}

DEGATS = {"acid": "acide", "bludgeoning": "contondant", "cold": "froid", "fire": "feu", "force": "force",
          "lightning": "foudre", "necrotic": "nécrotique", "piercing": "perforant", "poison": "poison",
          "psychic": "psychique", "radiant": "radiant", "slashing": "tranchant", "thunder": "tonnerre",
          "blinded": "aveuglé", "charmed": "charmé", "deafened": "assourdi", "exhaustion": "épuisement",
          "frightened": "effrayé", "grappled": "agrippé", "incapacitated": "neutralisé", "paralyzed": "paralysé",
          "petrified": "pétrifié", "poisoned": "empoisonné", "prone": "à terre", "restrained": "entravé",
          "stunned": "étourdi", "unconscious": "inconscient"}
DEGATS_PHRASES = [("and slashing damage from nonmagical weapons that aren't silvered", "et tranchant d'armes non magiques et non argentées"),
                  ("and slashing from nonmagical weapons that aren't silvered", "et tranchant d'armes non magiques et non argentées"),
                  ("and slashing from nonmagical weapons that aren't adamantine", "et tranchant d'armes non magiques et non en adamantium"),
                  ("and slashing from nonmagical/nonsilver weapons", "et tranchant d'armes non magiques et non argentées"),
                  ("and slashing damage from nonmagical weapons", "et tranchant d'armes non magiques"),
                  ("and slashing from nonmagical weapons", "et tranchant d'armes non magiques")]
def degat(d):
    for en, fr in DEGATS_PHRASES:
        if d == en:
            return fr
    return DEGATS.get(d, d)

def traduire_structure(m):
    """Renvoie une copie du profil avec les champs structurés en français (textes libres inchangés)."""
    r = dict(m)
    r["Type"] = type_creature(m["Type"])
    r["AC"] = dict(m["AC"], Notes=ca(m["AC"].get("Notes", "")))
    r["Speed"] = [vitesse(s) for s in m["Speed"]]
    r["Senses"] = [sens(s) for s in m["Senses"]]
    r["Languages"] = [langue(l) for l in m["Languages"]]
    r["Skills"] = [dict(s, Name=COMPETENCES.get(s["Name"], s["Name"])) for s in m["Skills"]]
    r["Saves"] = [dict(s, Name=SAUVEGARDES.get(s["Name"], s["Name"])) for s in m["Saves"]]
    for k in ("DamageVulnerabilities", "DamageResistances", "DamageImmunities", "ConditionImmunities"):
        r[k] = [degat(d) for d in m[k]]
    return r
