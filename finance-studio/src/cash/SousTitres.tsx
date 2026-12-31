import React from 'react';
import {interpolate} from 'remotion';
import {Mot} from '../composants/TexteMotAMot';
import {useT} from '../composants/anim';
import {couleur as resoudre, H} from '../style';
import {borne} from './MurCraie';

/** Une phrase : mots [de, a] inclus ; `c` colore des mots par indice ; `coupe` = indices qui commencent une nouvelle ligne. */
export type SousTitre = {de: number; a: number; c?: Record<number, string>; coupe?: number[]};

/** Sous-titres Cash : mot à mot, monospace grasse, posés juste au-dessus des 380 derniers pixels. */
export const SousTitres: React.FC<{mots: Mot[]; liste: SousTitre[]; fin: number}> = ({mots, liste, fin}) => {
  const t = useT();
  return (
    <>
      {liste.map((l, i) => {
        const t0 = mots[l.de].s - 0.04;
        const suivant = i + 1 < liste.length ? mots[liste[i + 1].de].s - 0.05 : fin;
        if (t < t0 || t > suivant) return null;
        const lignes: number[][] = [[]];
        for (let k = l.de; k <= l.a; k++) {
          if (l.coupe?.includes(k)) lignes.push([]);
          lignes[lignes.length - 1].push(k);
        }
        return (
          <div key={i} style={{position: 'absolute', left: 50, right: 50, bottom: 380 + 14, textAlign: 'center', fontFamily: '"JetBrains Mono", monospace', fontWeight: 800, fontSize: 48, lineHeight: '66px', letterSpacing: '0.03em', textTransform: 'uppercase', color: '#E8ECF1', textShadow: '0 0 14px #05070B, 0 0 6px #05070B, 0 2px 3px #05070B', opacity: interpolate(t, [suivant - 0.1, suivant], [1, 0], borne)}}>
            {lignes.map((lg, j) => (
              <div key={j} style={{whiteSpace: 'nowrap'}}>
                {lg.map((k, n) => {
                  const m = mots[k];
                  const colle = /^[?!:»]+$/.test(m.t);
                  return (
                    <span key={k} style={{opacity: interpolate(t, [m.s - 0.04, m.s + 0.04], [0, 1], borne), color: l.c?.[k] ? resoudre(l.c[k]) : undefined}}>
                      {n && !(colle && m.t === ':') ? (colle || mots[k - 1].t === '«' ? '\u00a0' : ' ') : ''}
                      {m.t}
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        );
      })}
    </>
  );
};
