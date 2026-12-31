import React from 'react';
import {C, Ecrit, rond, TraitMain} from './MurCraie';
import {TagBombe} from './TagBombe';

export type LigneCalcul = {texte: string; a: number; x: number; y: number; taille?: number; couleur?: string; ancre?: 'start' | 'middle' | 'end'; dur?: number};

/** Le calcul s'écrit ligne par ligne, le résultat est tagué puis entouré (`tours` fois) d'un geste rapide. */
export const CalculMain: React.FC<{
  lignes: LigneCalcul[];
  resultat: {texte: string; a: number; x: number; y: number; taille: number; entoure: number; rx: number; ry: number; tours?: number};
  mention?: {a: number; y: number; x?: number};
}> = ({lignes, resultat: r, mention}) => (
  <>
    {lignes.map((l, i) => (
      <Ecrit key={i} x={l.x} y={l.y} taille={l.taille ?? 110} a={l.a} dur={l.dur ?? 0.3} couleur={l.couleur} ancre={l.ancre}>
        {l.texte}
      </Ecrit>
    ))}
    <TagBombe x={r.x} y={r.y} taille={r.taille} a={r.a} rot={-2} coulures={3}>
      {r.texte}
    </TagBombe>
    {Array.from({length: r.tours ?? 1}, (_, i) => (
      <g key={i} transform={`rotate(${-4 + i * 5} ${r.x} ${r.y - r.taille * 0.35})`}>
        <TraitMain d={rond(r.x, r.y - r.taille * 0.33, r.rx + i * 14, r.ry + i * 10)} a={r.entoure + i * 0.24} dur={0.26} ep={9} />
      </g>
    ))}
    {mention && (
      <Ecrit x={mention.x ?? r.x} y={mention.y} taille={46} a={mention.a} dur={0.4}>
        EXEMPLE, AVANT CHARGES
      </Ecrit>
    )}
  </>
);
export {C};
