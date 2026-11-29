export interface Listable {
  Id: string;
  Version: string;
  Name: string;
  Path: string;
  LastUpdateMs?: number;
}

// Listings can be grouped or filtered by their FilterDimensions.
export interface FilterDimensions {
  Level?: string;
  Source?: string;
  Type?: string;
  // Initiative Améliorée (sorts) : listes séparées par des virgules,
  // un sort pouvant appartenir à plusieurs classes ou infliger plusieurs types de dégâts
  Classes?: string;
  DamageTypes?: string;
}

export interface ListingMeta {
  Id: string;
  Link: string;
  Name: string;
  SearchHint: string;
  FilterDimensions: FilterDimensions;
  Path: string;
  LastUpdateMs: number;
}
