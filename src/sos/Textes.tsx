import React from 'react';
import {useCurrentFrame} from 'remotion';
import {clamp, FPS} from '../lib/anim';
import {FONT} from '../lib/fonts';
import {blocs, Mot} from '../ui/SousTitres';

/* Zone sûre TikTok : 12 % en haut, 22 % en bas, 15 % à droite. */
const GAUCHE = 54;
const LARGEUR = 864;
const net = (w: string) => w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');

export const SousTitresSOS: React.FC<{mots: Mot[]; cles: string[]; y?: number; taille?: number}> = ({mots, cles, y = 1330, taille = 84}) => {
  const t = useCurrentFrame() / FPS;
  const bs = blocs(mots);
  const i = bs.findIndex((b, k) => t >= b[0].s - 0.05 && t < Math.min(b[b.length - 1].e + 0.6, bs[k + 1] ? bs[k + 1][0].s - 0.05 : 1e9));
  if (i < 0) return null;
  const jaune = new Set(cles.map(net));
  return (
    <div style={{position: 'absolute', left: GAUCHE, width: LARGEUR, top: y, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 20px', fontFamily: FONT, fontWeight: 700, fontSize: taille, lineHeight: 1.1}}>
      {bs[i].map((m, k) => {
        const p = clamp((t - m.s + 0.05) / 0.12);
        return (
          <span key={k} style={{display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 18}px) scale(${1 + 0.09 * Math.sin(p * Math.PI)})`, color: jaune.has(net(m.w)) ? '#ffd84a' : '#fff', textShadow: '0 2px 3px rgba(0,0,0,.7), 0 5px 22px rgba(0,0,0,.75), 0 0 46px rgba(0,0,0,.5)'}}>
            {m.w}
          </span>
        );
      })}
    </div>
  );
};

/** Texte « Écran » du script : entier dès l'image 0. */
export const Accroche: React.FC<{lignes: {t: string; taille: number; c?: string}[]; y?: number; fin: number}> = ({lignes, y = 236, fin}) => {
  const f = useCurrentFrame();
  if (f >= fin) return null;
  const choc = Math.exp(-f / 3.2);
  return (
    <div style={{position: 'absolute', left: GAUCHE, width: LARGEUR, top: y, fontFamily: FONT, fontWeight: 700, textAlign: 'center', transform: `scale(${1 + 0.05 * choc}) rotate(${0.7 * Math.sin(f * 2.3) * choc}deg)`}}>
      {lignes.map((l, i) => (
        <div key={i} style={{fontSize: l.taille, lineHeight: 0.98, letterSpacing: '-0.012em', color: l.c ?? '#fff', whiteSpace: 'nowrap', textShadow: '0 3px 4px rgba(0,0,0,.7), 0 10px 34px rgba(0,0,0,.65)'}}>{l.t}</div>
      ))}
    </div>
  );
};
