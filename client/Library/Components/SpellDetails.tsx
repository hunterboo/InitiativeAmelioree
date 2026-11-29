import * as React from "react";
import { Spell } from "../../../common/Spell";
import { TextEnricherContext } from "../../TextEnricher/TextEnricher";
import { LoadingIndicator } from "../../Components/LoadingIndicator";

export function SpellDetails(props: { Spell: Spell; isLoading?: boolean }) {
  const textEnricher = React.useContext(TextEnricherContext);
  if (props.isLoading) {
    <div className="spell">
      <h3>{props.Spell.Name}</h3>
      <div className="spell-type">{getSpellType(props.Spell)}</div>
      <LoadingIndicator />
    </div>;
  }
  
  return (
    <div className="spell">
      <h3>{props.Spell.Name}</h3>
      <div className="spell-type">{getSpellType(props.Spell)}</div>
      <div className="spell-details">
        <div>
          <label className="spell-label">Casting Time:</label>
          <span className="spell-value">{props.Spell.CastingTime}</span>
        </div>
        <div>
          <label className="spell-label">Range:</label>
          <span className="spell-value">{props.Spell.Range}</span>
        </div>
        <div>
          <label className="spell-label">Components:</label>
          <span className="spell-value">
            {props.Spell.Components.split(/\s*,\s*/).map((component, index) => {
              return (
                <span key={index} className="spell-value__item">
                  {component}
                </span>
              );
            })}
          </span>
        </div>
        <div>
          <label className="spell-label">Duration:</label>
          <span className="spell-value">{props.Spell.Duration}</span>
        </div>
        <div>
          <label className="spell-label">Classes:</label>
          <span className="spell-value">
            {props.Spell.Classes.map((spellClass, index) => {
              return (
                <span key={index} className="spell-value__item">
                  {spellClass}
                </span>
              );
            })}
          </span>
        </div>
      </div>
      <div className="spell-description">
        {textEnricher.EnrichText(props.Spell.Description)}
      </div>
      <div className="spell-source">Source: {props.Spell.Source}</div>
    </div>
  );
}

// Initiative Améliorée : « Niveau 2 - évocation (rituel) », « Sort mineur - évocation »
function getSpellType(spell: Spell) {
  const ritual = spell.Ritual ? " (rituel)" : "";
  const school = (spell.School || "").toLocaleLowerCase();
  if (spell.Level === 0) {
    return `Sort mineur - ${school}${ritual}`;
  }
  return `Niveau ${spell.Level} - ${school}${ritual}`;
}
