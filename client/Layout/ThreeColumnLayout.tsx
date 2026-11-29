import * as React from "react";
import { TrackerViewModel } from "../TrackerViewModel";
import { VerticalResizer } from "./VerticalResizer";
import { useStoreBackedState } from "../Utility/useStoreBackedState";
import { Store } from "../Utility/Store";
import { CenterColumn } from "./CenterColumn";
import { ToolbarHost } from "./ToolbarHost";
import { LeftColumn } from "./LeftColumn";
import { RightColumn } from "./RightColumn";
import { LegacySynchronousLocalStore } from "../Utility/LegacySynchronousLocalStore";
import { useSubscription } from "../Combatant/linkComponentToObservables";
import { LivreDeReference } from "../Livres/LivreDeReference";

export function ThreeColumnLayout(props: { tracker: TrackerViewModel }) {
  const [leftColumnWidth, setLeftColumnWidth] = useStoreBackedState(
    LegacySynchronousLocalStore.User,
    "columnWidth",
    375
  );
  const [rightColumnWidth, setRightColumnWidth] = useStoreBackedState(
    LegacySynchronousLocalStore.User,
    "rightColumnWidth",
    375
  );

  const livreOuvert = useSubscription(props.tracker.Livres.Ouvert);

  if (livreOuvert !== null) {
    // Livre des monstres / des sorts : la fiche occupe la place
    // de la liste des combattants et du combattant sélectionné.
    return (
      <>
        <ToolbarHost tracker={props.tracker} />
        <LivreDeReference
          tracker={props.tracker}
          livre={livreOuvert}
          columnWidth={leftColumnWidth}
          adjustColumnWidth={offset =>
            setLeftColumnWidth(leftColumnWidth + offset)
          }
        />
      </>
    );
  }

  return (
    <>
      <ToolbarHost tracker={props.tracker} />
      <LeftColumn tracker={props.tracker} columnWidth={leftColumnWidth} />
      <VerticalResizer
        adjustWidth={offset => setLeftColumnWidth(leftColumnWidth + offset)}
      />
      <CenterColumn tracker={props.tracker} />
      <VerticalResizer
        adjustWidth={offset => setRightColumnWidth(rightColumnWidth - offset)}
      />
      <RightColumn tracker={props.tracker} columnWidth={rightColumnWidth} />
    </>
  );
}
