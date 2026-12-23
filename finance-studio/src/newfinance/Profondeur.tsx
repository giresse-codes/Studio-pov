import React, {createContext, useContext} from 'react';
import {Easing, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {SOL_Y, W} from '../style';

/**
 * Format 2,5D de New Finance : des éléments plats néon posés à différentes profondeurs (z),
 * vus par une caméra qui avance ou glisse lentement (parallaxe). Tout se pose sur la ligne
 * du sol à 78 % ; plus un objet est proche, plus il est grand et plus il bouge vite.
 */

export type CleCamera = {t: number; z: number; x?: number};
type Cam = {z: number; x: number};

/** Distance à laquelle un objet est affiché à sa taille normale. */
export const FOCALE = 900;
const doux = Easing.inOut(Easing.cubic);

/** Position de la caméra : interpolation douce entre les clés, et une légère dérive entre elles. */
export const cameraA = (cles: CleCamera[], t: number): Cam => {
  let i = 0;
  while (i + 1 < cles.length && cles[i + 1].t <= t) i++;
  const a = cles[i];
  const b = cles[i + 1];
  if (!b) return {z: a.z + (t - a.t) * 12, x: a.x ?? 0};
  const k = doux(Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))));
  return {z: a.z + (b.z - a.z) * k, x: (a.x ?? 0) + ((b.x ?? 0) - (a.x ?? 0)) * k};
};

const CameraCtx = createContext<Cam>({z: 0, x: 0});

export const Camera: React.FC<{cles: CleCamera[]; children: React.ReactNode}> = ({cles, children}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  // `isolate` : les z-index des couches restent dans le monde, sous la vignette, le texte et le fondu final
  return (
    <CameraCtx.Provider value={cameraA(cles, t)}>
      <div style={{position: 'absolute', inset: 0, isolation: 'isolate'}}>{children}</div>
    </CameraCtx.Provider>
  );
};

export const useCamera = () => useContext(CameraCtx);

/** Échelle et distance d'un point (x, z) du monde pour la caméra courante. */
export const projeter = (cam: Cam, x: number, z: number) => {
  const d = z - cam.z;
  const s = FOCALE / Math.max(1, d);
  return {d, s, sx: W / 2 + (x - cam.x) * s};
};

/**
 * Un élément du monde : centré en x, posé à la hauteur y (0 = sur le sol, négatif = en l'air),
 * à la profondeur z. `largeur`/`hauteur` = taille à la distance FOCALE.
 * Les objets posés au sol ont leur reflet. Ils s'effacent quand la caméra les traverse.
 */
export const Couche: React.FC<{
  x: number;
  y?: number;
  z: number;
  largeur: number;
  hauteur: number;
  reflet?: number;
  opacity?: number;
  children: React.ReactNode;
}> = ({x, y = 0, z, largeur, hauteur, reflet, opacity = 1, children}) => {
  const cam = useCamera();
  const {d, s, sx} = projeter(cam, x, z);
  if (d < 40) return null;
  // la caméra traverse l'objet : il s'efface juste avant ; très loin : il se fond dans le noir
  const proche = interpolate(d, [60, 260], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const loin = interpolate(d, [2300, 3300], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const op = opacity * proche * loin;
  if (op <= 0.001) return null;
  const bas = SOL_Y + y * s;
  const l = largeur * s;
  const h = hauteur * s;
  if (sx + l / 2 < -200 || sx - l / 2 > W + 200) return null;
  const r = reflet ?? (y === 0 ? 0.25 : 0);
  const zIndex = Math.round(100000 - d);
  const boite = (miroir: boolean): React.CSSProperties => ({
    position: 'absolute',
    left: sx - l / 2,
    top: miroir ? SOL_Y + (SOL_Y - bas) : bas - h,
    width: largeur,
    height: hauteur,
    transform: `scale(${s})${miroir ? ' scaleY(-1)' : ''}`,
    transformOrigin: '0 0',
    zIndex,
  });
  return (
    <>
      <div style={{...boite(false), opacity: op}}>{children}</div>
      {r > 0 && (
        <div
          style={{
            ...boite(true),
            // le reflet part du sol : on le retourne autour de son bord haut puis on le recale
            top: SOL_Y,
            transform: `scale(${s}) scaleY(-1) translateY(${-hauteur}px)`,
            opacity: op * r,
            filter: 'blur(1.5px)',
            WebkitMaskImage: 'linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(0,0,0,0.35) 65%, rgba(0,0,0,0.9) 100%)',
            maskImage: 'linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(0,0,0,0.35) 65%, rgba(0,0,0,0.9) 100%)',
            zIndex: zIndex - 1,
          }}
        >
          {children}
        </div>
      )}
    </>
  );
};

/** Couche de particules (poussière) entre la caméra et la scène : grains gris qui tombent lentement. */
export const Particules: React.FC<{n?: number; z0: number; z1: number; x0: number; x1: number; graine?: string; couleur?: string; opacite?: number}> = ({
  n = 40,
  z0,
  z1,
  x0,
  x1,
  graine = 'p',
  couleur = '#9AA3AE',
  opacite = 0.5,
}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  return (
    <>
      {Array.from({length: n}).map((_, i) => {
        const z = z0 + random(`${graine}z${i}`) * (z1 - z0);
        const x = x0 + random(`${graine}x${i}`) * (x1 - x0);
        const v = 18 + random(`${graine}v${i}`) * 30;
        const h0 = 900 + random(`${graine}h${i}`) * 300;
        const y = -(((h0 - t * v) % 1000) + 1000) % 1000 - 40;
        const taille = 4 + random(`${graine}s${i}`) * 5;
        return (
          <Couche key={i} x={x + Math.sin(t * 0.7 + i) * 12} y={y} z={z} largeur={taille} hauteur={taille}>
            <div style={{width: '100%', height: '100%', borderRadius: '50%', background: couleur, opacity: opacite * (0.4 + random(`${graine}o${i}`) * 0.6)}} />
          </Couche>
        );
      })}
    </>
  );
};
