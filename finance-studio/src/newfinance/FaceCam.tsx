import React from 'react';
import {AbsoluteFill, Easing, interpolate, OffthreadVideo, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Decor} from '../composants/Scene';
import {C, couleur as resoudreCouleur, H, halo, W} from '../style';

/**
 * Format FACE CAMÉRA de New Finance : le présentateur (clip bouclé, recadré en 1080x1440)
 * sur le fond sombre néon, avec punch-in / plan large / décalage pour une carte,
 * cartes chiffres néon, écrans entiers et hook en grand.
 */

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const MONO = '"JetBrains Mono", monospace';
const doux = Easing.inOut(Easing.cubic);

/** Haut du clip du présentateur dans l'image (le visage reste sous la zone de texte). */
export const HAUT_PRESENTATEUR = 560;
/** Centre du visage dans le clip (px) : origine des zooms. */
const CENTRE_VISAGE = 380;

/** Fond : décor sombre sans sol (mur presque noir, halo bleu nuit, grain). */
export const FondFaceCam: React.FC = () => {
  const frame = useCurrentFrame();
  const graine = Math.floor(frame / 2);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #05070B 0%, #070A10 30%, #070A10 100%)'}}>
      {/* halo bleu nuit derrière le présentateur (le clip a le sien, plus sombre en haut) */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 30% at 50% 62%, rgba(22,35,58,0.55) 0%, rgba(22,35,58,0.15) 55%, rgba(22,35,58,0) 100%)'}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.07, mixBlendMode: 'screen'}}>
        <filter id="grainFC">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={graine % 50} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect x={-Math.floor(random(`fx${graine}`) * 200)} y={-Math.floor(random(`fy${graine}`) * 200)} width={W + 200} height={H + 200} filter="url(#grainFC)" />
      </svg>
    </AbsoluteFill>
  );
};

/** Clé de cadrage : à partir de `t`, zoom `s` (1 = normal, 1.12 = punch-in, 0.9 = plan large) et décalage `x`. */
export type Cadrage = {t: number; s: number; x?: number};

/** Cadrage à l'instant t : transition douce de `duree` s vers chaque nouvelle clé. */
export const cadrageA = (cles: Cadrage[], t: number, duree = 0.6) => {
  let s = cles[0].s;
  let x = cles[0].x ?? 0;
  for (let i = 1; i < cles.length; i++) {
    const c = cles[i];
    if (t < c.t) break;
    const k = interpolate(t, [c.t, c.t + duree], [0, 1], {...clamp, easing: doux});
    s = s + (c.s - s) * k;
    x = x + ((c.x ?? 0) - x) * k;
  }
  return {s, x};
};

export const Presentateur: React.FC<{cles: Cadrage[]; src?: string}> = ({cles, src = 'newfinance/presentateur.mp4'}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const {s, x} = cadrageA(cles, t);
  // très légère respiration : le plan n'est jamais parfaitement fixe
  const resp = 1 + 0.006 * Math.sin(t * 0.9);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: HAUT_PRESENTATEUR,
        width: 1080,
        height: 1440,
        transform: `translateX(${x}px) scale(${s * resp})`,
        transformOrigin: `540px ${CENTRE_VISAGE}px`,
        WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 7%, #000 100%)',
        maskImage: 'linear-gradient(180deg, transparent 0%, #000 7%, #000 100%)',
      }}
    >
      <div
        style={{
          width: 1080,
          height: 1440,
          WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, #000 16%, #000 84%, transparent 100%)',
          maskImage: 'linear-gradient(90deg, transparent 0%, #000 16%, #000 84%, transparent 100%)',
        }}
      >
        <OffthreadVideo src={staticFile(src)} muted style={{width: 1080, height: 1440, filter: 'brightness(0.92) contrast(1.05) saturate(0.9)'}} />
      </div>
    </div>
  );
};

/** Carte néon qui glisse sur le côté (le présentateur se décale pour lui laisser la place). */
export const Carte: React.FC<{
  debut: number;
  fin: number;
  cote?: 'droite' | 'gauche';
  couleur?: string;
  y?: number;
  largeur?: number;
  hauteur?: number;
  children: React.ReactNode;
}> = ({debut, fin, cote = 'droite', couleur = 'blanc', y = 980, largeur = 430, hauteur = 400, children}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  if (t < debut - 0.05 || t > fin + 0.05) return null;
  const e = interpolate(t, [debut, debut + 0.45], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const s = interpolate(t, [fin - 0.35, fin], [1, 0], clamp);
  const c = resoudreCouleur(couleur);
  const x0 = cote === 'droite' ? W - largeur - 40 : 40;
  const dx = (1 - e) * (cote === 'droite' ? 80 : -80);
  return (
    <div
      style={{
        position: 'absolute',
        left: x0 + dx,
        top: y,
        width: largeur,
        height: hauteur,
        opacity: e * s,
        borderRadius: 22,
        border: `3px solid ${c}`,
        background: 'rgba(6,9,15,0.86)',
        boxShadow: `0 0 18px ${c}55, 0 0 60px rgba(0,0,0,0.7)`,
        overflow: 'hidden',
      }}
    >
      {children}
    </div>
  );
};

/** Écran entier (1,5 à 3 s) : le décor néon avec sol recouvre le présentateur, la voix continue. */
export const EcranPlein: React.FC<{debut: number; fin: number; children: React.ReactNode}> = ({debut, fin, children}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  if (t < debut - 0.05 || t > fin + 0.05) return null;
  const op = interpolate(t, [debut, debut + 0.3, fin - 0.3, fin], [0, 1, 1, 0], {...clamp, easing: doux});
  return (
    <AbsoluteFill style={{opacity: op}}>
      <Decor />
      {children}
    </AbsoluteFill>
  );
};

/** Texte néon (monospace gras, majuscules) pour les cartes et écrans. */
export const TexteNeon: React.FC<{
  children: React.ReactNode;
  couleur?: string;
  taille?: number;
  style?: React.CSSProperties;
}> = ({children, couleur = 'blanc', taille = 34, style}) => {
  const c = resoudreCouleur(couleur);
  return (
    <div
      style={{
        fontFamily: MONO,
        fontWeight: 800,
        fontSize: taille,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        color: c === C.blanc ? C.texte : c,
        textShadow: c === C.blanc ? undefined : `0 0 12px ${c}88`,
        lineHeight: 1.2,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Morceau de hook : texte, couleur, taille relative, barré (instant du trait). */
export type MorceauHook = {t: string; c?: string; k?: number; barre?: number};

/**
 * Hook en GRAND (64-72 px, ≥ 80 % de la largeur, entre 10 % et 28 % de la hauteur),
 * affiché en entier dès la frame 0, s'efface à `fin`.
 */
export const HookGrand: React.FC<{lignes: MorceauHook[][]; fin: number; taille?: number; interligne?: number; espacement?: number}> = ({lignes, fin, taille = 68, interligne = 1.3, espacement = 0.03}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  if (t > fin + 0.05) return null;
  const op = interpolate(t, [fin - 0.3, fin], [1, 0], clamp);
  return (
    <div
      style={{
        position: 'absolute',
        left: 30,
        width: W - 60,
        top: H * 0.105,
        opacity: op,
        fontFamily: MONO,
        fontWeight: 800,
        fontSize: taille,
        letterSpacing: `${espacement}em`,
        lineHeight: interligne,
        textTransform: 'uppercase',
        textAlign: 'center',
        color: C.texte,
        textShadow: '0 0 18px rgba(5,7,11,0.9)',
      }}
    >
      {lignes.map((l, i) => (
        <div key={i} style={{whiteSpace: 'nowrap'}}>
          {l.map((m, k) => {
            const c = m.c ? resoudreCouleur(m.c) : C.texte;
            const trait = m.barre !== undefined ? interpolate(t, [m.barre, m.barre + 0.35], [0, 1], {...clamp, easing: doux}) : 0;
            return (
              <span
                key={k}
                style={{
                  position: 'relative',
                  display: 'inline-block',
                  color: c,
                  fontSize: taille * (m.k ?? 1),
                  textShadow: m.c ? `0 0 16px ${c}77, 0 0 18px rgba(5,7,11,0.9)` : undefined,
                }}
              >
                {k > 0 ? '\u00a0' : ''}
                {m.t}
                {trait > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      left: k > 0 ? '0.6em' : 0,
                      top: '52%',
                      height: 7,
                      width: `calc(${trait * 100}% - ${k > 0 ? 0.6 * trait : 0}em)`,
                      background: C.rouge,
                      borderRadius: 4,
                      boxShadow: `0 0 12px ${C.rouge}`,
                    }}
                  />
                )}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** Mention discrète en bas, 2 s avant la fin : « CHIFFRES EN VIGUEUR EN DÉCEMBRE 2026 ». */
export const MentionChiffres: React.FC<{fin: number; texte?: string}> = ({fin, texte = 'CHIFFRES EN VIGUEUR EN DÉCEMBRE 2026'}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const op = interpolate(t, [fin - 2, fin - 1.7, fin - 0.3, fin], [0, 0.75, 0.75, 0], clamp);
  if (op <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        width: W,
        top: H - 120,
        textAlign: 'center',
        opacity: op,
        fontFamily: MONO,
        fontWeight: 800,
        fontSize: 22,
        letterSpacing: '0.14em',
        color: C.gris,
      }}
    >
      {texte}
    </div>
  );
};

/** Halo néon d'une couleur du code (pour les SVG). */
export const haloDe = (c: string, f = 1) => halo(resoudreCouleur(c), f);
