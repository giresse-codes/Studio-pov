import {useMemo} from 'react';
import * as THREE from 'three';

/**
 * Texture dessinée dans un canvas 2D, redessinée à chaque rendu React
 * (donc à chaque frame Remotion) : rendu 100 % déterministe.
 */
export const useTextureCanvas = (
  largeur: number,
  hauteur: number,
  dessiner: (ctx: CanvasRenderingContext2D, l: number, h: number) => void,
): THREE.CanvasTexture => {
  const {canvas, texture} = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = largeur;
    c.height = hauteur;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return {canvas: c, texture: t};
  }, [largeur, hauteur]);
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, largeur, hauteur);
  dessiner(ctx, largeur, hauteur);
  texture.needsUpdate = true;
  return texture;
};
