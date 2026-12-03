import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {POLICE} from '../test-classe-3d/police';
import {S} from './objets';

export type Mot = {t: string; s: number; e: number};
export type Phrase = {debut: number; couleurs?: Record<number, string>};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const LARGEUR = 20; // caractères max par ligne

const style: React.CSSProperties = {
  position: 'absolute',
  left: 50,
  right: 50,
  top: 1920 * 0.105,
  fontFamily: POLICE,
  fontWeight: 800,
  fontSize: 52,
  lineHeight: '74px',
  letterSpacing: '0.03em',
  textTransform: 'uppercase',
  textAlign: 'center',
  color: S.encre,
};

const couper = (mots: string[]) => {
  const lignes: number[][] = [[]];
  let long = 0;
  mots.forEach((m, i) => {
    if (long > 0 && long + 1 + m.length > LARGEUR) {
      lignes.push([]);
      long = 0;
    }
    lignes[lignes.length - 1].push(i);
    long += (long ? 1 : 0) + m.length;
  });
  return lignes;
};

/** Hook affiché en entier dès la première demi-seconde. */
export const Hook: React.FC<{lignes: Array<Array<[string, string?]>>; fin: number}> = ({lignes, fin}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  if (t > fin + 0.05) return null;
  const op = interpolate(t, [0, 0.2, fin - 0.25, fin], [0, 1, 1, 0], clamp);
  return (
    <div style={{...style, opacity: op}}>
      {lignes.map((l, i) => (
        <div key={i} style={{whiteSpace: 'nowrap'}}>
          {l.map(([m, c], k) => (
            <span key={k} style={{color: c ?? S.encre}}>
              {k ? ' ' : ''}
              {m}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
};

/** Sous-titres mot à mot, en haut, synchronisés à la voix. */
export const MotAMot: React.FC<{mots: Mot[]; phrases: Phrase[]; fin: number}> = ({mots, phrases, fin}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  return (
    <>
      {phrases.map((ph, pi) => {
        const finIdx = pi + 1 < phrases.length ? phrases[pi + 1].debut : mots.length;
        const t0 = mots[ph.debut].s - 0.05;
        const t1 = pi + 1 < phrases.length ? mots[finIdx].s - 0.1 : fin;
        if (t < t0 - 0.05 || t > t1 + 0.05) return null;
        const liste = mots.slice(ph.debut, finIdx);
        const sortie = interpolate(t, [t1 - 0.2, t1], [1, 0], clamp);
        return (
          <div key={pi} style={{...style, opacity: sortie}}>
            {couper(liste.map((m) => m.t)).map((ligne, li) => (
              <div key={li} style={{whiteSpace: 'nowrap'}}>
                {ligne.map((k) => {
                  const m = liste[k];
                  const a = interpolate(t, [m.s - 0.04, m.s + 0.08], [0, 1], clamp);
                  return (
                    <span key={k} style={{opacity: a, color: ph.couleurs?.[ph.debut + k] ?? S.encre, display: 'inline-block', transform: `translateY(${(1 - a) * 8}px)`}}>
                      {k !== ligne[0] ? ' ' : ''}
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

/** Compteur « X / 500 € ». `grand` = au centre, sinon petite pastille en haut. */
export const Compteur: React.FC<{valeur: number; grand: number; clignote?: boolean; reste?: number; opacite?: number}> = ({valeur, grand, clignote, reste = 0, opacite = 1}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const blink = clignote ? 0.35 + 0.65 * (0.5 + 0.5 * Math.cos(t * Math.PI * 2.4)) : 1;
  const top = interpolate(grand, [0, 1], [70, 1920 * 0.33]);
  const taille = interpolate(grand, [0, 1], [30, 92]);
  const coulVal = valeur > 0 ? S.vert : S.rouge;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', opacity: opacite, fontFamily: POLICE, fontWeight: 800}}>
      <div
        style={{
          display: 'inline-block',
          padding: `${taille * 0.22}px ${taille * 0.5}px`,
          borderRadius: taille * 0.5,
          background: 'rgba(255,255,255,0.75)',
          boxShadow: '0 6px 18px rgba(80,50,20,0.12)',
          fontSize: taille,
          color: S.encre,
          letterSpacing: '0.02em',
        }}
      >
        <span style={{color: coulVal, opacity: blink}}>{Math.round(valeur)}</span> / 500 €
      </div>
      {reste > 0 ? (
        <div style={{marginTop: 26, fontSize: 46, color: S.encre, opacity: reste, transform: `translateY(${(1 - reste) * 14}px)`}}>
          RESTE <span style={{color: S.or}}>{Math.round(500 - valeur)} €</span>
        </div>
      ) : null}
    </div>
  );
};
