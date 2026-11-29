// Initiative Améliorée : traduction de l'interface au moment de l'affichage.
//
// Les textes de l'application sont écrits en anglais dans le code. Plutôt que de modifier
// chaque composant, on observe la page et on remplace les textes connus par leur traduction
// (Dictionnaire.ts). Les données de l'utilisateur (noms, notes, champs de saisie) ne sont
// jamais modifiées : seuls les textes affichés qui correspondent exactement à une entrée
// du dictionnaire sont traduits.

import { Motifs, Termes } from "./Dictionnaire";

const attributsTraduits = ["placeholder", "title", "aria-label", "alt"];
const balisesIgnorees = new Set(["SCRIPT", "STYLE", "TEXTAREA", "CODE", "PRE"]);

const dictionnaire = new Map<string, string>();
for (const cle of Object.keys(Termes)) {
  dictionnaire.set(normaliser(cle), Termes[cle]);
}

function normaliser(texte: string): string {
  return texte.replace(/\s+/g, " ").trim();
}

export function TraduireTexte(texte: string): string | null {
  const cle = normaliser(texte);
  if (cle.length === 0 || !/[A-Za-z]/.test(cle)) {
    return null;
  }

  const direct = dictionnaire.get(cle);
  if (direct !== undefined) {
    return direct;
  }

  for (const [motif, remplacement] of Motifs) {
    if (motif.test(cle)) {
      return cle.replace(motif, remplacement);
    }
  }

  // Infobulles de commandes : « Next Turn [n] » -> « Tour suivant [n] »
  const avecRaccourci = /^(.*?)(\s*\[[^\]]*\])$/.exec(cle);
  if (avecRaccourci) {
    const traduit = dictionnaire.get(avecRaccourci[1]);
    if (traduit !== undefined) {
      return traduit + avecRaccourci[2];
    }
  }

  return null;
}

function remplacerEnGardantLesEspaces(original: string, traduit: string) {
  const debut = /^\s*/.exec(original)?.[0] ?? "";
  const fin = /\s*$/.exec(original)?.[0] ?? "";
  return debut + traduit + fin;
}

function estIgnore(element: Element | null): boolean {
  while (element) {
    if (balisesIgnorees.has(element.tagName)) {
      return true;
    }
    if (
      element instanceof HTMLElement &&
      (element.isContentEditable || element.dataset.pasDeTraduction !== undefined)
    ) {
      return true;
    }
    element = element.parentElement;
  }
  return false;
}

function traduireNoeudTexte(noeud: Text) {
  const valeur = noeud.nodeValue;
  if (!valeur || !/[A-Za-z]/.test(valeur) || estIgnore(noeud.parentElement)) {
    return;
  }
  const traduit = TraduireTexte(valeur);
  if (traduit === null) {
    return;
  }
  const nouvelle = remplacerEnGardantLesEspaces(valeur, traduit);
  if (nouvelle !== valeur) {
    noeud.nodeValue = nouvelle;
  }
}

function traduireAttributs(element: Element) {
  for (const nom of attributsTraduits) {
    traduireAttribut(element, nom);
  }
  if (
    element instanceof HTMLInputElement &&
    (element.type === "button" || element.type === "submit")
  ) {
    const traduit = TraduireTexte(element.value);
    if (traduit !== null && traduit !== element.value) {
      element.value = traduit;
    }
  }
}

function traduireAttribut(element: Element, nom: string) {
  const valeur = element.getAttribute(nom);
  if (!valeur) {
    return;
  }
  const traduit = TraduireTexte(valeur);
  if (traduit !== null && traduit !== valeur) {
    element.setAttribute(nom, traduit);
  }
}

function parcourir(racine: Node) {
  if (racine.nodeType === Node.TEXT_NODE) {
    traduireNoeudTexte(racine as Text);
    return;
  }
  if (racine.nodeType !== Node.ELEMENT_NODE) {
    return;
  }
  const element = racine as Element;
  if (balisesIgnorees.has(element.tagName)) {
    return;
  }
  traduireAttributs(element);
  const marcheur = document.createTreeWalker(
    element,
    NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT
  );
  let noeud = marcheur.nextNode();
  while (noeud) {
    if (noeud.nodeType === Node.TEXT_NODE) {
      traduireNoeudTexte(noeud as Text);
    } else {
      traduireAttributs(noeud as Element);
    }
    noeud = marcheur.nextNode();
  }
}

// Éléments inutiles en local : bannière d'abonnement et connexion Patreon du bandeau
const styleLocal = `
.footer-banner { display: none !important; }
a.login.button { display: none !important; }
`;

let demarre = false;

export function DemarrerTraductionInterface() {
  if (demarre) {
    return;
  }
  demarre = true;

  document.documentElement.lang = "fr";
  const style = document.createElement("style");
  style.textContent = styleLocal;
  document.head.appendChild(style);

  parcourir(document.documentElement);

  const observateur = new MutationObserver(mutations => {
    for (const mutation of mutations) {
      if (mutation.type === "childList") {
        mutation.addedNodes.forEach(parcourir);
      } else if (mutation.type === "characterData") {
        traduireNoeudTexte(mutation.target as Text);
      } else if (mutation.type === "attributes" && mutation.attributeName) {
        traduireAttribut(mutation.target as Element, mutation.attributeName);
      }
    }
  });

  observateur.observe(document.documentElement, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: attributsTraduits
  });
}
