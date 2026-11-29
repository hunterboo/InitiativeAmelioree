// Initiative Améliorée : Livre des monstres et Livre des sorts.
// Deux vues de consultation : la liste à gauche, la fiche en grand à droite,
// sans rien ajouter à la rencontre.
import * as ko from "knockout";
import { Spell } from "../../common/Spell";
import { StatBlock } from "../../common/StatBlock";
import { Command } from "../Commands/Command";
import { Listing } from "../Library/Listing";

export type TypeLivre = "monstres" | "sorts";

export class Livres {
  public Ouvert = ko.observable<TypeLivre | null>(null);
  public MonstreChoisi = ko.observable<Listing<StatBlock> | null>(null);
  public SortChoisi = ko.observable<Listing<Spell> | null>(null);

  public Basculer = (livre: TypeLivre): void => {
    this.Ouvert(this.Ouvert() === livre ? null : livre);
  };

  public Fermer = (): void => {
    this.Ouvert(null);
  };

  public ChoisirMonstre = (listing: Listing<StatBlock>): boolean => {
    this.MonstreChoisi(listing);
    return false;
  };

  /** Ouvre le Livre des sorts sur ce sort (clic sur un sort dans une fiche). */
  public ChoisirSort = (listing: Listing<Spell>): boolean => {
    this.SortChoisi(listing);
    this.Ouvert("sorts");
    return false;
  };

  public Commandes: Command[] = [
    new Command({
      id: "livre-monstres",
      description: "Livre des monstres",
      actionBinding: () => this.Basculer("monstres"),
      fontAwesomeIcon: "dragon"
    }),
    new Command({
      id: "livre-sorts",
      description: "Livre des sorts",
      actionBinding: () => this.Basculer("sorts"),
      fontAwesomeIcon: "hat-wizard"
    })
  ];
}
