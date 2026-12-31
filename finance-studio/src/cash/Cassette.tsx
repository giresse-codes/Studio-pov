import React from 'react';
import {useT} from '../composants/anim';
import {boite, CRAIE, Dessin, Ecrit, MUR, rond, TraitMain} from './MurCraie';

/** Cassette VHS à la craie, centrée en (0, 0), 620 x 360. `tourne` : vitesse des bobines (tours/s). */
export const Cassette: React.FC<{a?: number; dur?: number; etiquette?: string; tourne?: number; ep?: number; aEtiquette?: number; tailleEtiquette?: number; couleurEtiquette?: string}> = ({a = -9, dur = 0.6, etiquette, tourne = 0, ep = 9, aEtiquette, tailleEtiquette = 64, couleurEtiquette}) => {
  const t = useT();
  const bobine = (cx: number, s: number) => (
    <g transform={`translate(${cx} 62) rotate(${t * 360 * tourne * s})`}>
      <TraitMain a={a} dur={dur} d={rond(0, 0, 58)} ep={ep * 0.8} />
      <TraitMain a={a + dur * 0.4} dur={dur * 0.5} d={rond(0, 0, 24)} ep={ep * 0.7} />
      {[0, 60, 120, 180, 240, 300].map((r) => (
        <g key={r} transform={`rotate(${r})`}>
          <TraitMain a={a + dur * 0.6} dur={dur * 0.3} d="M 0 -26 L 1 -42" ep={ep * 0.9} />
        </g>
      ))}
    </g>
  );
  return (
    <g>
      <Dessin a={a} dur={dur} ep={ep} fond={MUR} traits={[boite(-310, -180, 620, 360, 22), [boite(-240, -150, 480, 110, 10), undefined, ep * 0.8], [boite(-250, -18, 500, 162, 16), undefined, ep * 0.8], ['M -96 -16 L -94 144', undefined, ep * 0.6], ['M 96 -16 L 94 144', undefined, ep * 0.6], ['M -285 -150 L -285 -120 M 285 -150 L 285 -120 M -285 150 L -285 120 M 285 150 L 285 120', undefined, ep * 0.8]]} />
      <g>
        {bobine(-172, 1)}
        {bobine(172, 1)}
      </g>
      {etiquette && (
        <Ecrit x={0} y={-95 + tailleEtiquette * 0.36} taille={tailleEtiquette} a={aEtiquette ?? a + dur} couleur={couleurEtiquette ?? CRAIE}>
          {etiquette}
        </Ecrit>
      )}
    </g>
  );
};
