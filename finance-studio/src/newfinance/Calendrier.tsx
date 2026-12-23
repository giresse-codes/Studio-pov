import React from 'react';
import {Easing, interpolate} from 'remotion';
import {IconeNeon, NomIcone} from '../composants/IconeNeon';
import {useT} from '../composants/anim';
import {C, couleur as resoudreCouleur} from '../style';

/**
 * Calendrier néon d'un mois (30 jours, 7 colonnes) : cases en contour fin, chiffres monospace.
 * `jours` colore des jours (à partir d'un instant), `evenements` pose des icônes sur des jours,
 * qui peuvent ensuite glisser vers un autre jour et s'y empiler.
 */
export type JourColore = {jour: number; couleur: string; a: number};
export type Evenement = {
  jour: number;
  icone: NomIcone;
  couleur?: string;
  /** instant d'apparition (l'icône tombe sur sa case) */
  a: number;
  /** glissement vers un autre jour : [début, fin, jour d'arrivée, rang dans la pile] */
  glisse?: [number, number, number, number];
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const MONO = '"JetBrains Mono", monospace';

export const Calendrier: React.FC<{
  largeur: number;
  titre?: string;
  jours?: JourColore[];
  evenements?: Evenement[];
  nbJours?: number;
  /** écart vertical entre deux icônes empilées, en fraction de case */
  pas?: number;
}> = ({largeur, titre, jours = [], evenements = [], nbJours = 30, pas = 0.42}) => {
  const t = useT();
  const cote = largeur / 7;
  const hTitre = titre ? cote * 0.7 : 0;
  const lignes = Math.ceil(nbJours / 7);
  const pos = (j: number) => ({x: ((j - 1) % 7) * cote, y: hTitre + Math.floor((j - 1) / 7) * cote});
  const couleurJour = (j: number) => {
    let c: string | null = null;
    let k = 0;
    for (const jc of jours) {
      if (jc.jour === j && t >= jc.a) {
        c = resoudreCouleur(jc.couleur);
        k = interpolate(t, [jc.a, jc.a + 0.35], [0, 1], clamp);
      }
    }
    return {c, k};
  };
  return (
    <div style={{position: 'relative', width: largeur, height: hTitre + lignes * cote}}>
      {titre && (
        <div style={{position: 'absolute', top: 0, width: '100%', height: hTitre, textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: cote * 0.34, letterSpacing: '0.2em', color: C.gris, lineHeight: `${hTitre}px`}}>
          {titre}
        </div>
      )}
      {Array.from({length: nbJours}).map((_, i) => {
        const j = i + 1;
        const {x, y} = pos(j);
        const {c, k} = couleurJour(j);
        return (
          <div
            key={j}
            style={{
              position: 'absolute',
              left: x + cote * 0.06,
              top: y + cote * 0.06,
              width: cote * 0.88,
              height: cote * 0.88,
              borderRadius: cote * 0.14,
              border: `${Math.max(2, cote * 0.025)}px solid ${c ?? 'rgba(154,163,174,0.35)'}`,
              background: c ? `${c}${Math.round(0x22 * k).toString(16).padStart(2, '0')}` : 'transparent',
              boxShadow: c ? `0 0 ${cote * 0.15}px ${c}88` : undefined,
              fontFamily: MONO,
              fontWeight: 800,
              fontSize: cote * (c ? 0.36 : 0.3),
              color: c ?? '#7D8794',
              textShadow: c ? `0 0 10px ${c}aa` : undefined,
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'flex-start',
              padding: cote * 0.07,
            }}
          >
            {j}
          </div>
        );
      })}
      {evenements.map((e, i) => {
        if (t < e.a) return null;
        const chute = interpolate(t, [e.a, e.a + 0.45], [-cote * 0.9, 0], {...clamp, easing: Easing.out(Easing.cubic)});
        const op = interpolate(t, [e.a, e.a + 0.2], [0, 1], clamp);
        const p0 = pos(e.jour);
        let x = p0.x;
        let y = p0.y;
        let echelle = 1;
        if (e.glisse) {
          const [g0, g1, vers, rang] = e.glisse;
          const k = interpolate(t, [g0, g1], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
          const p1 = pos(vers);
          // en pile : les icônes se décalent vers le haut au-dessus de la case d'arrivée
          const p1y = p1.y - rang * cote * pas;
          x = x + (p1.x - x) * k;
          y = y + (p1y - y) * k - Math.sin(k * Math.PI) * cote * 0.6;
          echelle = 1 - 0.25 * k;
        }
        const taille = cote * 0.54 * echelle;
        return (
          <div key={i} style={{position: 'absolute', left: x + (cote - taille) / 2 + cote * 0.1, top: y + (cote - taille) / 2 + cote * 0.12 + chute, width: taille, height: taille, opacity: op}}>
            <IconeNeon nom={e.icone} couleur={e.couleur ?? 'blanc'} epaisseur={3} remplissage={0.12} />
          </div>
        );
      })}
    </div>
  );
};
