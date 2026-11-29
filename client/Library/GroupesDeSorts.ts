// Initiative Améliorée : regroupements de la liste des sorts.
// Classe et type de dégâts : un même sort apparaît dans chaque dossier concerné.
import { GetAlphaSortableLevelString } from "../Utility/GetAlphaSortableLevelString";
import { ListingGroup } from "./Components/BuildListingTree";

const liste = (valeur: string | undefined): string[] =>
  (valeur || "")
    .split(",")
    .map(v => v.trim())
    .filter(v => v.length > 0);

export const GroupesDeSorts: ListingGroup[] = [
  {
    label: "Folder",
    groupFn: l => ({ key: l.Meta().Path })
  },
  {
    label: "Level",
    groupFn: l => {
      const niveau = l.Meta().FilterDimensions.Level;
      return {
        label: niveau == "0" ? "Sorts mineurs" : "Niveau " + niveau,
        key: GetAlphaSortableLevelString(niveau)
      };
    }
  },
  {
    label: "École",
    groupFn: l => ({ key: l.Meta().FilterDimensions.Type })
  },
  {
    label: "Classe",
    groupFn: l => ({ key: liste(l.Meta().FilterDimensions.Classes)[0] }),
    groupsFn: l =>
      liste(l.Meta().FilterDimensions.Classes).map(classe => ({
        key: classe
      }))
  },
  {
    label: "Type de dégâts",
    groupFn: l => ({
      key: liste(l.Meta().FilterDimensions.DamageTypes)[0] || "Sans dégâts"
    }),
    groupsFn: l => {
      const types = liste(l.Meta().FilterDimensions.DamageTypes);
      return (types.length ? types : ["Sans dégâts"]).map(type => ({
        key: type
      }));
    }
  }
];
