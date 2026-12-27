import React from 'react';
import {Easing, interpolate, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {C, couleur as resoudre, W} from '../style';
import {useT} from '../composants/anim';
import {Cadrage, cadrageA, FondFaceCam} from '../newfinance/FaceCam';

/**
 * Mise en scène C : très gros plan. Le visage remplit l'image entre le texte (haut)
 * et un seul mot énorme à la fois (sous le menton, au-dessus des 380 derniers pixels).
 * Clip attendu : 1080x1552 (CROP=390:560 TAILLE=1080:1552).
 */
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const HAUT_GP = 392;
/** Milieu du mot énorme. */
export const Y_MOT = 1425;

/**
 * Morceau de clip : de `a` à `b` (s), lu à partir de `depuis` (s), avec un cadrage `s`.
 * Coupes franches entre les morceaux : en gros plan, un fondu de boucle dédouble le visage.
 */
export type Plan = {a: number; b: number; src: string; depuis?: number; s?: number};

export const VisageGrosPlan: React.FC<{cles: Cadrage[]; plans: Plan[]}> = ({cles, plans}) => {
  const t = useT();
  const {s, x} = cadrageA(cles, t, 0.5);
  const resp = 1 + 0.008 * Math.sin(t * 0.8);
  return (
    <>
      <FondFaceCam />
      <div style={{position: 'absolute', left: 0, top: HAUT_GP, width: W, height: 1552, transform: `translateX(${x}px) scale(${s * resp * (plans.find((p) => t >= p.a && t < p.b)?.s ?? 1)})`, transformOrigin: '540px 560px', WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 9%, #000 100%)', maskImage: 'linear-gradient(180deg, transparent 0%, #000 9%, #000 100%)'}}>
        {plans.map((p) => {
          const de = Math.round(p.a * 30);
          return (
            <Sequence key={p.a} from={de} durationInFrames={Math.round(p.b * 30) - de} layout="none">
              <OffthreadVideo src={staticFile(p.src)} startFrom={Math.round((p.depuis ?? 0) * 30)} muted style={{width: 1080, height: 1552, filter: 'brightness(0.94) contrast(1.05) saturate(0.92)'}} />
            </Sequence>
          );
        })}
      </div>
      {/* le buste s'assombrit : le mot énorme se lit dessus, le visage reste net */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1240, bottom: 0, background: 'linear-gradient(180deg, rgba(5,7,11,0) 0%, rgba(5,7,11,0.72) 12%, rgba(5,7,11,0.86) 45%, rgba(5,7,11,0.96) 100%)'}} />
    </>
  );
};

export type MotGeant = {a: number; b: number; mot: string; c?: string; barre?: number; effet?: 'frappe' | 'chute'; taille?: number};

/** Un seul mot énorme à la fois, calé sur la voix. */
export const MotsGeants: React.FC<{mots: MotGeant[]}> = ({mots}) => {
  const t = useT();
  const m = mots.find((k) => t >= k.a && t < k.b);
  if (!m) return null;
  const c = resoudre(m.c ?? 'blanc');
  const taille = m.taille ?? Math.min(250, 930 / (m.mot.length * 0.6));
  const e = interpolate(t, [m.a, m.a + 0.18], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const s = interpolate(t, [m.b - 0.12, m.b], [1, 0], clamp);
  const chute = m.effet === 'chute' ? interpolate(t, [m.a + 0.15, m.a + 0.5], [0, 1], {...clamp, easing: Easing.in(Easing.quad)}) : 0;
  const lent = 1 + 0.03 * Math.min(1, (t - m.a) / 3);
  return (
    <div style={{position: 'absolute', left: 0, width: W, top: Y_MOT, height: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: e * s}}>
      <div style={{position: 'relative', whiteSpace: 'nowrap', fontFamily: '"JetBrains Mono", monospace', fontWeight: 800, fontSize: taille, lineHeight: 1, color: c === C.blanc ? C.texte : c, textShadow: `0 0 26px ${c}77, 0 6px 30px rgba(5,7,11,0.95)`, transform: `translateY(${(m.effet === 'chute' ? -46 + 78 * chute : 0)}px) rotate(${-5 * chute}deg) scale(${(1.35 - 0.35 * e) * lent})`}}>
        {m.mot}
        {m.barre !== undefined && <div style={{position: 'absolute', left: -14, right: -14, top: '50%', height: 16, borderRadius: 8, background: C.rouge, boxShadow: `0 0 20px ${C.rouge}`, transform: `rotate(-3deg) scaleX(${interpolate(t, [m.barre, m.barre + 0.3], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)})})`, transformOrigin: '0 50%'}} />}
      </div>
    </div>
  );
};
