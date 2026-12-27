import React from 'react';
import {interpolate, OffthreadVideo, staticFile} from 'remotion';
import {C, W} from '../style';
import {useT} from '../composants/anim';
import {Cadrage, cadrageA} from '../newfinance/FaceCam';

/** Mise en scène B : scène néon en haut (55 %), présentateur en bas (45 %). */
export const H_SCENE = 1056;
export const SOL_B = 985;

/** Moitié haute : décor sombre, halo, sol brillant. Coordonnées des enfants = pixels du panneau. */
export const SceneHaute: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H_SCENE, overflow: 'hidden', background: `linear-gradient(180deg, #05070B 0%, #0A0F18 50%, #0B111C ${(SOL_B / H_SCENE) * 100}%, #070A10 ${(SOL_B / H_SCENE) * 100}%, #05070B 100%)`}}>
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 42% at 50% 72%, rgba(22,35,58,0.85) 0%, rgba(22,35,58,0.35) 50%, rgba(22,35,58,0) 100%)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: SOL_B, height: 1, background: 'linear-gradient(90deg, rgba(150,168,195,0.03), rgba(150,168,195,0.24) 30%, rgba(150,168,195,0.24) 70%, rgba(150,168,195,0.03))'}} />
    {children}
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: 'linear-gradient(90deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 14%, rgba(0,0,0,0) 86%, rgba(0,0,0,0.5) 100%)'}} />
  </div>
);

/** Moitié basse : le présentateur, avec punch-in, et la ligne lumineuse qui sépare les deux mondes. */
export const PresentateurBas: React.FC<{cles: Cadrage[]; src: string; ligne?: string}> = ({cles, src, ligne = C.bleu}) => {
  const t = useT();
  const {s, x} = cadrageA(cles, t);
  const resp = 1 + 0.006 * Math.sin(t * 0.9);
  const lueur = 0.75 + 0.25 * Math.sin(t * 2);
  return (
    <>
      <div style={{position: 'absolute', left: 0, top: H_SCENE, width: W, height: 1920 - H_SCENE, overflow: 'hidden', background: '#05070B'}}>
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${x}px) scale(${s * resp})`, transformOrigin: '540px 215px'}}>
          <OffthreadVideo src={staticFile(src)} muted style={{width: 1080, height: 864, filter: 'brightness(0.95) contrast(1.05) saturate(0.92)'}} />
        </div>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(5,7,11,0.35) 0%, rgba(5,7,11,0) 8%, rgba(5,7,11,0) 65%, rgba(5,7,11,0.75) 100%)'}} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: H_SCENE - 2, height: 4, background: ligne, opacity: lueur, boxShadow: `0 0 18px ${ligne}, 0 0 46px ${ligne}88`}} />
    </>
  );
};

/** Une scène de la moitié haute, entre `debut` et `fin`, en fondu court. */
export const Tableau: React.FC<{debut: number; fin: number; ouverture?: boolean; children: React.ReactNode}> = ({debut, fin, ouverture = true, children}) => {
  const t = useT();
  if (t < debut || t >= fin) return null;
  const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
  const op = (ouverture ? interpolate(t, [debut, debut + 0.2], [0, 1], clamp) : 1) * interpolate(t, [fin - 0.2, fin], [1, 0], clamp);
  return <div style={{position: 'absolute', inset: 0, opacity: op}}>{children}</div>;
};
