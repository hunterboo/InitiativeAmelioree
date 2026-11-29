import * as express from "express";

import { Spell } from "../common/Spell";
import { StatBlock } from "../common/StatBlock";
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
    avecNomOriginal(Spell.GetSearchHint),
    Spell.GetFilterDimensions,
    appliquerTraductions("sorts.fr.json")
  );

  app.get(spellLibrary.Route(), (req: Req, res: Res) => {
    res.json(spellLibrary.GetListings());
  });

  app.get(spellLibrary.Route() + ":id", (req: Req, res: Res) => {
    res.json(spellLibrary.GetById(req.params.id as string));
  });
}
