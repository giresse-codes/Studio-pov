import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {H, W, clamp, rand} from '../lib/anim';

/* Plans calculés dans Blender (public/plans) + contenu posé en perspective (écrans, ardoise). */

export type Pt = [number, number];
export type Coins = Record<string, number[][]>;

/** Matrice CSS qui envoie un rectangle l x h sur 4 points (haut gauche, haut droite, bas droite, bas gauche). */
export const versQuad = (l: number, h: number, q: Pt[]) => {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / det;
  const k = (dx1 * dy3 - dx3 * dy1) / det;
  const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
  return `matrix3d(${[a / l, d / l, 0, g / l, b / h, e / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].join(',')})`;
};

/** Contenu posé sur une surface du décor. fusion « multiply » garde les reflets de l'écran blanc calculé. */
export const Surface: React.FC<{coins: number[][]; l: number; h: number; fusion?: 'multiply' | 'normal' | 'screen'; rayon?: number; children?: React.ReactNode}> = ({coins, l, h, fusion = 'multiply', rayon = 0, children}) => (
  <div
    style={{
      position: 'absolute', left: 0, top: 0, width: l, height: h, overflow: 'hidden', borderRadius: rayon,
      transformOrigin: '0 0', transform: versQuad(l, h, coins.map(([x, y]) => [x * W, y * H] as Pt)), mixBlendMode: fusion,
    }}
  >
    {children}
  </div>
);

/** Caméra 2D : zoom et glissement vers un point (fractions de l'image), secousse facultative. */
export const Cadre: React.FC<{zoom: number; vers?: Pt; dx?: number; dy?: number; rot?: number; flou?: number; children: React.ReactNode}> = ({zoom, vers = [0.5, 0.5], dx = 0, dy = 0, rot = 0, flou = 0, children}) => (
  <AbsoluteFill style={{transformOrigin: `${vers[0] * 100}% ${vers[1] * 100}%`, transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(${zoom})`, filter: flou > 0.2 ? `blur(${flou}px)` : undefined}}>{children}</AbsoluteFill>
);

export const Image: React.FC<{src: string}> = ({src}) => <Img src={staticFile(`plans/${src}.webp`)} style={{position: 'absolute', width: W, height: H}} />;

/** Poussière de craie dans la lumière */
export const Poussiere: React.FC<{n?: number; couleur?: string; graine?: number}> = ({n = 34, couleur = '255,236,205', graine = 0}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{mixBlendMode: 'screen'}}>
      {Array.from({length: n}, (_, i) => {
        const r = (k: number) => rand(i * 7 + k + graine * 100);
        const x = ((r(1) * W + f * (r(2) - 0.35) * 1.3 + 18 * Math.sin(f / 30 + i)) % W + W) % W;
        const y = ((r(3) * H - f * (0.25 + r(4) * 0.6)) % H + H) % H;
        const t = 3 + r(5) ** 3 * 13;
        const o = (0.16 + 0.4 * r(6)) * (0.6 + 0.4 * Math.sin(f / 14 + i * 2)) * (t > 9 ? 0.45 : 1);
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: t, height: t, borderRadius: '50%', background: `radial-gradient(circle, rgba(${couleur},${o}), rgba(${couleur},0) 70%)`}} />;
      })}
    </AbsoluteFill>
  );
};

/** Rayons de la fenêtre (haut gauche) */
export const Rayons: React.FC<{force?: number}> = ({force = 0.3}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{mixBlendMode: 'screen', filter: 'blur(16px)', maskImage: 'radial-gradient(130% 82% at 0% 12%, #000 18%, transparent 78%)'}}>
      <svg width={W} height={H}>
        {[[0, 120, 1], [165, 110, 0.75], [320, 170, 0.9], [540, 70, 0.55]].map(([y, e, o], i) => (
          <polygon key={i} points={`-60,${y} -60,${y + e} ${W + 200},${y + e * 3.2 + 900} ${W + 200},${y + 780}`} fill="#ffd79a" opacity={force * o * (0.88 + 0.12 * Math.sin(f / 40 + i * 1.9))} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/** Étalonnage : vignette, teinte d'ambiance, grain léger */
export const Etalonnage: React.FC<{ambiance: 'panne' | 'repare'; pulse?: number}> = ({ambiance, pulse = 0}) => {
  const f = useCurrentFrame();
  const p = ambiance === 'panne';
  return (
    <>
      <AbsoluteFill style={{mixBlendMode: 'soft-light', background: p ? 'linear-gradient(160deg, rgba(40,70,150,.34), rgba(255,60,40,.26))' : 'linear-gradient(150deg, rgba(255,205,130,.42), rgba(60,110,150,.14))'}} />
      {pulse > 0 && <AbsoluteFill style={{mixBlendMode: 'screen', background: `radial-gradient(90% 60% at 50% 100%, rgba(255,40,25,${0.34 * clamp(pulse)}), transparent 75%)`}} />}
      <AbsoluteFill style={{background: `radial-gradient(95% 75% at 48% 47%, transparent 52%, rgba(6,5,14,${p ? 0.6 : 0.34}) 125%)`}} />
      <svg width={W} height={H} style={{position: 'absolute', mixBlendMode: 'overlay', opacity: 0.11}}>
        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f % 12} /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width={W} height={H} filter="url(#grain)" />
      </svg>
    </>
  );
};
