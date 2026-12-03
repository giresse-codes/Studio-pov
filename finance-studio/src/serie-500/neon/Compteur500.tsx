import React from 'react';
import {RoundedBox} from '@react-three/drei';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {POLICE} from '../../test-classe-3d/police';
import {useTextureCanvas} from '../../test-classe-3d/useTextureCanvas';
import {ContourNeon} from './objets3d';
import {N, V3} from './Scene3D';

/**
 * Compteur 3D lumineux « TOTAL RETROUVÉ : X € / 500 € » avec barre de progression.
 * Les chiffres défilent (rouleau) quand la valeur change.
 */
const rouleau = (ctx: CanvasRenderingContext2D, valeur: number, x: number, y: number, taille: number, couleur: string) => {
  // chaque chiffre défile verticalement selon la partie fractionnaire de la valeur
  const entier = Math.floor(valeur);
  const frac = valeur - entier;
  const txt = String(entier);
  const suivant = String(entier + 1).padStart(txt.length, ' ');
  const larg = ctx.measureText('0').width;
  const total = Math.max(txt.length, suivant.trim().length);
  const a = txt.padStart(total, ' ');
  const b = suivant.padStart(total, ' ');
  let cx = x - (total * larg) / 2;
  for (let i = 0; i < total; i++) {
    const bouge = a[i] !== b[i];
    const d = bouge ? frac : 0;
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx - 4, y - taille * 0.62, larg + 8, taille * 1.24);
    ctx.clip();
    ctx.fillStyle = couleur;
    ctx.fillText(a[i], cx, y - d * taille * 1.1);
    if (bouge) ctx.fillText(b[i], cx, y + (1 - d) * taille * 1.1);
    ctx.restore();
    cx += larg;
  }
};

export const Compteur500: React.FC<{position: V3; valeur: number; echelle?: number; reste?: number}> = ({position, valeur, echelle = 1, reste = 0}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const L = 2.7;
  const H = 1.5;
  const tex = useTextureCanvas(1080, 600, (ctx, l, h) => {
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.shadowBlur = 12;
    ctx.fillStyle = N.gris;
    ctx.shadowColor = N.gris;
    ctx.font = `800 52px ${POLICE}`;
    ctx.fillText('TOTAL RETROUVÉ', l / 2, 90);
    // « X € / 500 € » : X en vert qui défile
    ctx.font = `800 118px ${POLICE}`;
    const unite = ' € / 500 €';
    const wU = ctx.measureText(unite).width;
    const wX = ctx.measureText(String(Math.floor(valeur))).width;
    const x0 = l / 2 - (wU + wX) / 2;
    ctx.textAlign = 'left';
    ctx.shadowColor = N.vert;
    rouleau(ctx, valeur, x0 + wX / 2, 260, 118, N.vert);
    ctx.fillStyle = N.blanc;
    ctx.shadowColor = N.blanc;
    ctx.fillText(unite, x0 + wX, 260);
    if (reste > 0) {
      ctx.globalAlpha = reste;
      ctx.textAlign = 'center';
      ctx.font = `800 50px ${POLICE}`;
      ctx.fillStyle = N.gris;
      ctx.shadowColor = N.gris;
      const r = `RESTE ${Math.round(500 - valeur)} €`;
      ctx.fillText(r, l / 2, 520);
      ctx.globalAlpha = 1;
    }
  });
  const prog = Math.max(0.001, valeur / 500);
  const largeurBarre = L - 0.4;
  const pulse = 0.85 + 0.15 * Math.sin(t * 3);
  return (
    <group position={position} scale={echelle}>
      <RoundedBox args={[L, H, 0.12]} radius={0.1} smoothness={3}>
        <meshStandardMaterial color={N.corps} roughness={0.4} metalness={0.4} />
      </RoundedBox>
      <mesh position={[0, 0, 0.062]}>
        <planeGeometry args={[L, (L * 600) / 1080]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} />
      </mesh>
      <ContourNeon l={L} h={H} r={0.11} couleur={N.vert} z={0.064} epaisseur={4} opacite={pulse} />
      {/* barre de progression */}
      <group position={[0, -0.33, 0.07]}>
        <mesh>
          <boxGeometry args={[largeurBarre, 0.09, 0.03]} />
          <meshStandardMaterial color={'#0F1724'} />
        </mesh>
        <mesh position={[-largeurBarre / 2 + (largeurBarre * prog) / 2, 0, 0.02]}>
          <boxGeometry args={[largeurBarre * prog, 0.09, 0.03]} />
          <meshBasicMaterial color={N.vert} toneMapped={false} />
        </mesh>
        <ContourNeon l={largeurBarre + 0.04} h={0.13} r={0.05} couleur={N.gris} z={0.02} epaisseur={1.5} opacite={0.5} />
      </group>
    </group>
  );
};

/** Valeur du compteur entre deux instants (défilement doux). */
export const valeurCompteur = (t: number, a: number, b: number, ancien: number, nouveau: number) =>
  interpolate(t, [a, b], [ancien, nouveau], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
