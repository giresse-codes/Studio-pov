import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, H, W} from '../../style';

/** Textes 2D par-dessus la scène 3D de la série « 500 € » (style Finance). */

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const POL = '"JetBrains Mono", monospace';

/**
 * Hook en GRAND (règle série 500) : ~68 px, majuscules, 2-3 lignes, ≥ 80 % de la largeur,
 * entre 10 % et 28 % de la hauteur ; le chiffre clé en or, 1,4× plus gros.
 * Affiché en entier dès la frame 0, s'efface à `fin`.
 */
export const HookGrand: React.FC<{lignes: Array<Array<[string, boolean?]>>; fin: number; taille?: number}> = ({lignes, fin, taille = 68}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  if (t > fin + 0.05) return null;
  const op = interpolate(t, [fin - 0.3, fin], [1, 0], clamp);
  return (
    <div
      style={{
        position: 'absolute',
        left: 40,
        width: W - 80,
        top: H * 0.105,
        opacity: op,
        fontFamily: POL,
        fontWeight: 800,
        fontSize: taille,
        letterSpacing: '0.04em',
        lineHeight: 1.22,
        textTransform: 'uppercase',
        textAlign: 'center',
        color: C.texte,
        textShadow: '0 0 18px rgba(5,7,11,0.9)',
      }}
    >
      {lignes.map((l, i) => (
        <div key={i} style={{whiteSpace: 'nowrap'}}>
          {l.map(([mot, cle], k) => (
            <span
              key={k}
              style={
                cle
                  ? {color: C.or, fontSize: taille * 1.4, textShadow: `0 0 14px ${C.or}88, 0 0 18px rgba(5,7,11,0.9)`}
                  : undefined
              }
            >
              {k > 0 ? ' ' : ''}
              {mot}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
};

/** Petit badge « FUITE N/20 » en haut à droite. */
export const BadgeFuite: React.FC<{n: number}> = ({n}) => (
  <div
    style={{
      position: 'absolute',
      right: 44,
      top: 120,
      padding: '8px 14px',
      border: `2px solid ${C.rouge}`,
      borderRadius: 10,
      fontFamily: POL,
      fontWeight: 800,
      fontSize: 26,
      letterSpacing: '0.12em',
      color: C.texte,
      boxShadow: `0 0 12px ${C.rouge}55`,
    }}
  >
    FUITE {n}/20
  </div>
);

/** Petit rappel du compteur en haut à gauche (≥ 28 px). */
export const PetitCompteur: React.FC<{valeur: number; opacite: number}> = ({valeur, opacite}) =>
  opacite <= 0.001 ? null : (
    <div
      style={{
        position: 'absolute',
        left: 44,
        top: 120,
        padding: '8px 14px',
        border: `2px solid ${C.vert}`,
        borderRadius: 10,
        fontFamily: POL,
        fontWeight: 800,
        fontSize: 28,
        letterSpacing: '0.06em',
        color: C.texte,
        boxShadow: `0 0 12px ${C.vert}55`,
        opacity: opacite,
      }}
    >
      <span style={{color: C.vert}}>{Math.round(valeur)} €</span> / 500 €
    </div>
  );
