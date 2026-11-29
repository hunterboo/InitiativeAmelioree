import * as React from "react";
import { Listable } from "../../common/Listable";
import { Spell } from "../../common/Spell";
import { StatBlock } from "../../common/StatBlock";
import { useSubscription } from "../Combatant/linkComponentToObservables";
import { Button } from "../Components/Button";
import { StatBlockComponent } from "../Components/StatBlock";
import { ListingGroup } from "../Library/Components/BuildListingTree";
import { ListingRow } from "../Library/Components/ListingRow";
import { SpellDetails } from "../Library/Components/SpellDetails";
import { Listing } from "../Library/Listing";
import { LibraryReferencePane } from "../Library/ReferencePane/LibraryReferencePane";
import { PendingPrompts } from "../Prompts/PendingPrompts";
import { TrackerViewModel } from "../TrackerViewModel";
import { GetAlphaSortableLevelString } from "../Utility/GetAlphaSortableLevelString";
import { useVerticalResizerDrop, VerticalResizer } from "../Layout/VerticalResizer";
import { TypeLivre } from "./Livres";

const titres: Record<TypeLivre, { livre: string; fiche: string; vide: string }> =
  {
    monstres: {
      livre: "Livre des monstres",
      fiche: "Fiche du monstre",
      vide: "Choisissez un monstre dans la liste pour afficher sa fiche."
    },
    sorts: {
      livre: "Livre des sorts",
      fiche: "Fiche du sort",
      vide: "Choisissez un sort dans la liste pour afficher sa fiche."
    }
  };

const groupesMonstres: ListingGroup[] = [
  { label: "Folder", groupFn: l => ({ key: l.Meta().Path }) },
  {
    label: "Challenge",
    groupFn: l => ({
      label: "Puissance " + l.Meta().FilterDimensions.Level,
      key: GetAlphaSortableLevelString(l.Meta().FilterDimensions.Level),
      ignoreSlashes: true
    })
  },
  {
    label: "Type",
    groupFn: l => ({ key: l.Meta().FilterDimensions.Type })
  }
];

const groupesSorts: ListingGroup[] = [
  { label: "Folder", groupFn: l => ({ key: l.Meta().Path }) },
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
    label: "Type",
    groupFn: l => ({ key: l.Meta().FilterDimensions.Type })
  }
];

/** Vue de consultation : liste à gauche, fiche en grand à droite. */
export function LivreDeReference(props: {
  tracker: TrackerViewModel;
  livre: TypeLivre;
  columnWidth: number;
  adjustColumnWidth: (offset: number) => void;
}): JSX.Element {
  const { tracker, livre } = props;
  const livres = tracker.Livres;
  const monstreChoisi = useSubscription(livres.MonstreChoisi);
  const sortChoisi = useSubscription(livres.SortChoisi);
  const prompts = useSubscription(tracker.PromptQueue.GetPrompts);
  const ficheMonstre = useFiche(monstreChoisi, StatBlock.Default);
  const ficheSort = useFiche(sortChoisi, Spell.Default);
  const choisi = livre === "monstres" ? monstreChoisi : sortChoisi;

  return (
    <>
      <div
        className="livre-liste"
        style={{ width: props.columnWidth, maxWidth: props.columnWidth }}
        ref={useVerticalResizerDrop()}
      >
        <div className="libraries">
          <div className="libraries__header">
            <h2 style={{ flexGrow: 1, flexShrink: 1 }}>
              {titres[livre].livre}
            </h2>
            <Button
              additionalClassNames="button--close"
              fontAwesomeIcon="times"
              onClick={livres.Fermer}
              tooltip="Fermer le livre"
            />
          </div>
          {livre === "monstres" ? (
            <ListeDuLivre<StatBlock>
              key="monstres"
              listings={tracker.Libraries.StatBlocks.GetAllListings()}
              defaultItem={StatBlock.Default()}
              groupes={groupesMonstres}
              choisir={livres.ChoisirMonstre}
              choisi={monstreChoisi}
              renderPreview={(statBlock, isLoading) => (
                <StatBlockComponent
                  statBlock={statBlock}
                  displayMode="default"
                  isLoading={isLoading}
                />
              )}
            />
          ) : (
            <ListeDuLivre<Spell>
              key="sorts"
              listings={tracker.Libraries.Spells.GetAllListings()}
              defaultItem={Spell.Default()}
              groupes={groupesSorts}
              choisir={livres.ChoisirSort}
              choisi={sortChoisi}
              renderPreview={(spell, isLoading) => (
                <div className="spell-preview">
                  <SpellDetails Spell={spell} isLoading={isLoading} />
                </div>
              )}
            />
          )}
        </div>
      </div>
      <VerticalResizer adjustWidth={props.adjustColumnWidth} />
      <div className="livre-page" ref={useVerticalResizerDrop()}>
        <div className="combatant-details__header">
          <h2>{titres[livre].fiche}</h2>
        </div>
        <PendingPrompts
          promptsAndIds={prompts}
          removePrompt={tracker.PromptQueue.Remove}
        />
        <div className="livre-page__contenu">
          {choisi === null && (
            <p className="livre-page__vide">{titres[livre].vide}</p>
          )}
          {livre === "monstres" && ficheMonstre !== null && (
            <StatBlockComponent
              statBlock={ficheMonstre}
              displayMode="default"
            />
          )}
          {livre === "sorts" && ficheSort !== null && (
            <SpellDetails Spell={ficheSort} />
          )}
        </div>
      </div>
    </>
  );
}

function ListeDuLivre<T extends Listable>(props: {
  listings: Listing<T>[];
  defaultItem: T;
  groupes: ListingGroup[];
  choisir: (listing: Listing<T>) => boolean;
  choisi: Listing<T> | null;
  renderPreview: (item: T, isLoading: boolean) => JSX.Element;
}) {
  return (
    <LibraryReferencePane<T>
      listings={props.listings}
      defaultItem={props.defaultItem}
      listingGroups={props.groupes}
      renderPreview={props.renderPreview}
      renderListingRow={(l, onPreview, onPreviewOut, showSource) => {
        const meta = l.Meta();
        return (
          <ListingRow<T>
            key={meta.Id + meta.Path + meta.Name + meta.FilterDimensions.Source}
            name={meta.Name}
            showSource={showSource}
            listing={l}
            onAdd={props.choisir}
            selected={l === props.choisi}
            onPreview={onPreview}
            onPreviewOut={onPreviewOut}
          />
        );
      }}
    />
  );
}

/** Charge la fiche complète d'une entrée de bibliothèque. */
function useFiche<T extends Listable>(
  listing: Listing<T> | null,
  modele: () => T
): T | null {
  const [charge, setCharge] = React.useState<{
    listing: Listing<T>;
    fiche: T;
  } | null>(null);
  React.useEffect(() => {
    if (!listing) {
      return;
    }
    let actif = true;
    listing.GetWithTemplate(modele()).then(fiche => {
      if (actif) {
        setCharge({ listing, fiche });
      }
    });
    return () => {
      actif = false;
    };
  }, [listing]);
  // Pas de fiche périmée pendant le chargement d'une autre
  return charge && charge.listing === listing ? charge.fiche : null;
}
