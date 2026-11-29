import * as express from "express";

import { Spell } from "../common/Spell";
import { StatBlock } from "../common/StatBlock";
import { FilterDimensions } from "../common/Listable";
import * as fs from "fs";
import * as path from "path";
import { createId, Library } from "./library";

// Initiative Améliorée : versions françaises des fiches, indexées par nom anglais.
// L'identifiant reste calculé sur le nom anglais : les rencontres déjà enregistrées
// continuent de retrouver leurs créatures.
function appliquerTraductions(fichier: string) {
  return (items: any[]): any[] => {
    const chemin = path.join(__dirname, "..", "traductions", fichier);
    if (!fs.existsSync(chemin)) {
      return items;
    }
    const traductions = JSON.parse(fs.readFileSync(chemin, "utf8"));
    let compte = 0;
    const resultat = items.map(item => {
      const traduction = traductions[item.Name];
      if (!traduction) {
        return item;
      }
      compte++;
      return {
        ...item,
        ...traduction,
        Id: createId(item.Name, item.Source),
        NomOriginal: item.Name,
        TypeOriginal: item.Type
      };
    });
    console.log(`Traductions ${fichier} : ${compte} fiches en français.`);
    return resultat;
  };
}

// Filtres (type de créature, etc.) calculés sur le texte anglais d'origine
const avecTypeOriginal =
  <T>(getFilterDimensions: (item: T) => any) =>
  (item: T) => {
    const typeOriginal = (item as any).TypeOriginal;
    return getFilterDimensions(
      typeOriginal ? { ...(item as any), Type: typeOriginal } : item
    );
  };

// Recherche possible en français comme en anglais
const avecNomOriginal =
  <T>(getSearchHint: (item: T) => string) =>
  (item: T): string => {
    const original = (item as any).NomOriginal;
    return original
      ? getSearchHint(item) + " " + original.toLocaleLowerCase()
      : getSearchHint(item);
  };
import { Req, Res } from "./routes";

// Types de dégâts infligés par un sort, repérés dans sa description
// (française ou anglaise), pour les regrouper et les filtrer.
const typesDeDegats: [string, RegExp][] = [
  ["Acide", /dégâts d'acide|\bacid damage/i],
  ["Contondant", /dégâts contondants|\bbludgeoning damage/i],
  ["Feu", /dégâts de feu|\bfire damage/i],
  ["Force", /dégâts de force|\bforce damage/i],
  ["Foudre", /dégâts de foudre|\blightning damage/i],
  ["Froid", /dégâts de froid|\bcold damage/i],
  ["Nécrotique", /dégâts nécrotiques|\bnecrotic damage/i],
  ["Perforant", /dégâts perforants|\bpiercing damage/i],
  ["Poison", /dégâts de poison|\bpoison damage/i],
  ["Psychique", /dégâts psychiques|\bpsychic damage/i],
  ["Radiant", /dégâts radiants|\bradiant damage/i],
  ["Tonnerre", /dégâts de tonnerre|\bthunder damage/i],
  ["Tranchant", /dégâts tranchants|\bslashing damage/i]
];

export function TypesDeDegatsDuSort(description: string): string[] {
  return typesDeDegats
    .filter(([, motif]) => motif.test(description || ""))
    .map(([nom]) => nom);
}

const dimensionsDesSorts = (spell: Spell): FilterDimensions => ({
  ...Spell.GetFilterDimensions(spell),
  Classes: (spell.Classes || []).join(","),
  DamageTypes: TypesDeDegatsDuSort(spell.Description).join(",")
});

const rechercheDesSorts = (spell: Spell): string =>
  avecNomOriginal(Spell.GetSearchHint)(spell) +
  " " +
  TypesDeDegatsDuSort(spell.Description).join(" ").toLocaleLowerCase();

export function configureBasicRulesContent(app: express.Application) {
  const statBlockLibrary = Library.FromFile<StatBlock>(
    "ogl_creatures.json",
    "/statblocks/",
    avecNomOriginal(StatBlock.GetSearchHint),
    avecTypeOriginal(StatBlock.FilterDimensions),
    appliquerTraductions("creatures.fr.json")
  );

  app.get(statBlockLibrary.Route(), (req: Req, res: Res) => {
    res.json(statBlockLibrary.GetListings());
  });

  app.get(statBlockLibrary.Route() + ":id", (req: Req, res: Res) => {
    res.json(statBlockLibrary.GetById(req.params.id as string));
  });

  const spellLibrary = Library.FromFile<Spell>(
    "ogl_spells.json",
    "/spells/",
    rechercheDesSorts,
    dimensionsDesSorts,
    appliquerTraductions("sorts.fr.json")
  );

  app.get(spellLibrary.Route(), (req: Req, res: Res) => {
    res.json(spellLibrary.GetListings());
  });

  app.get(spellLibrary.Route() + ":id", (req: Req, res: Res) => {
    res.json(spellLibrary.GetById(req.params.id as string));
  });
}
