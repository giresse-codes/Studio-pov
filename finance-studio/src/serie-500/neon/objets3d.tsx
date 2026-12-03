import React from 'react';
import {Line, RoundedBox} from '@react-three/drei';
import {POLICE} from '../../test-classe-3d/police';
import {useTextureCanvas} from '../../test-classe-3d/useTextureCanvas';
import {N, V3} from './Scene3D';

/**
 * Objets 3D low-poly de la série « 500 € » en néon : corps sombres, arêtes lumineuses
 * (lignes émissives que le bloom fait briller), couleurs rares avec le code Finance.
 */

type Ctx = CanvasRenderingContext2D;

/** Points d'un rectangle arrondi (plan XY), fermé. */
export const rectArrondi = (l: number, h: number, r: number, z = 0, n = 5): V3[] => {
  const pts: V3[] = [];
  const coins: Array<[number, number, number]> = [
    [l / 2 - r, h / 2 - r, 0],
    [-l / 2 + r, h / 2 - r, Math.PI / 2],
    [-l / 2 + r, -h / 2 + r, Math.PI],
    [l / 2 - r, -h / 2 + r, (3 * Math.PI) / 2],
  ];
  for (const [cx, cy, a0] of coins) {
    for (let i = 0; i <= n; i++) {
      const a = a0 + (i / n) * (Math.PI / 2);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]);
    }
  }
  pts.push(pts[0]);
  return pts;
};

/** Contour néon d'un rectangle arrondi. */
export const ContourNeon: React.FC<{l: number; h: number; r: number; couleur: string; z?: number; epaisseur?: number; opacite?: number}> = ({
  l,
  h,
  r,
  couleur,
  z = 0,
  epaisseur = 3,
  opacite = 1,
}) => <Line points={rectArrondi(l, h, r, z)} color={couleur} lineWidth={epaisseur} transparent opacity={opacite} toneMapped={false} />;

const Corps: React.FC<{c?: string}> = ({c = N.corps}) => <meshStandardMaterial color={c} roughness={0.45} metalness={0.4} />;

/** Pièce d'1 € dorée lumineuse. */
export const Piece3D: React.FC<{position: V3; rot?: number; taille?: number}> = ({position, rot = 0, taille = 1}) => (
  <group position={position} rotation={[0, rot, 0]} scale={taille}>
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.2, 0.2, 0.05, 16]} />
      <meshStandardMaterial color={'#6B4E12'} emissive={N.or} emissiveIntensity={0.55} roughness={0.3} metalness={0.6} />
    </mesh>
    {[1, -1].map((c) => (
      <mesh key={c} position={[0, 0, 0.027 * c]} rotation={[0, c > 0 ? 0 : Math.PI, 0]}>
        <ringGeometry args={[0.13, 0.165, 16]} />
        <meshBasicMaterial color={N.or} toneMapped={false} />
      </mesh>
    ))}
  </group>
);

/** Téléphone néon : coque sombre, contour lumineux, écran dessiné dans un canvas (600x1200). */
export const Telephone3D: React.FC<{
  position: V3;
  rotation?: V3;
  echelle?: number;
  couleur?: string;
  ecran: (ctx: Ctx, l: number, h: number) => void;
}> = ({position, rotation = [0, 0, 0], echelle = 1, couleur = N.bleu, ecran}) => {
  const tex = useTextureCanvas(600, 1200, ecran);
  return (
    <group position={position} rotation={rotation} scale={echelle}>
      <RoundedBox args={[1.2, 2.4, 0.12]} radius={0.12} smoothness={3}>
        <Corps />
      </RoundedBox>
      <mesh position={[0, 0, 0.062]}>
        <planeGeometry args={[1.06, 2.24]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <ContourNeon l={1.2} h={2.4} r={0.13} couleur={couleur} z={0.065} epaisseur={4} />
      <ContourNeon l={0.28} h={0.05} r={0.02} couleur={couleur} z={0.066} epaisseur={2} opacite={0.6} />
    </group>
  );
};

/* -------------------- icônes d'applis -------------------- */

export type Symbole3D = 'lecture' | 'haltere' | 'nuage' | 'sablier';

const symbole = (ctx: Ctx, s: Symbole3D, l: number, c: string) => {
  const m = l / 2;
  ctx.strokeStyle = c;
  ctx.fillStyle = c;
  ctx.lineWidth = l * 0.055;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = c;
  ctx.shadowBlur = l * 0.06;
  ctx.beginPath();
  if (s === 'lecture') {
    ctx.moveTo(m - l * 0.12, m - l * 0.18);
    ctx.lineTo(m + l * 0.2, m);
    ctx.lineTo(m - l * 0.12, m + l * 0.18);
    ctx.closePath();
  } else if (s === 'haltere') {
    ctx.moveTo(m - l * 0.16, m);
    ctx.lineTo(m + l * 0.16, m);
    for (const k of [-1, 1]) {
      ctx.rect(m + k * l * 0.2 - l * 0.04, m - l * 0.14, l * 0.08, l * 0.28);
      ctx.moveTo(m + k * l * 0.3, m - l * 0.08);
      ctx.lineTo(m + k * l * 0.3, m + l * 0.08);
    }
  } else if (s === 'nuage') {
    ctx.arc(m - l * 0.12, m + l * 0.05, l * 0.11, Math.PI * 0.5, Math.PI * 1.5);
    ctx.arc(m + l * 0.03, m - l * 0.04, l * 0.15, Math.PI * 1.1, Math.PI * 1.95);
    ctx.arc(m + l * 0.17, m + l * 0.06, l * 0.1, Math.PI * 1.5, Math.PI * 0.5);
    ctx.closePath();
  } else {
    ctx.moveTo(m - l * 0.15, m - l * 0.22);
    ctx.lineTo(m + l * 0.15, m - l * 0.22);
    ctx.lineTo(m - l * 0.15, m + l * 0.22);
    ctx.lineTo(m + l * 0.15, m + l * 0.22);
    ctx.closePath();
  }
  ctx.stroke();
};

const mixHex = (a: string, b: string, k: number) => {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (sh: number) => Math.round(((pa >> sh) & 255) * (1 - k) + ((pb >> sh) & 255) * k);
  return `#${((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, '0')}`;
};

/** Icône d'appli néon. `eteinte` (0→1) : elle vire au rouge puis s'éteint presque. */
export const Icone3D: React.FC<{position: V3; couleur: string; symbole: Symbole3D; taille?: number; eteinte?: number; rotation?: V3}> = ({
  position,
  couleur,
  symbole: s,
  taille = 0.6,
  eteinte = 0,
  rotation = [0, 0, 0],
}) => {
  // vire au rouge (0 → 0,5) puis s'assombrit (0,5 → 1)
  const rouge = Math.min(1, eteinte * 2);
  const sombre = Math.max(0, eteinte * 2 - 1);
  const c = mixHex(mixHex(couleur, N.rouge, rouge), '#3A1512', sombre * 0.75);
  const tex = useTextureCanvas(256, 256, (ctx, l) => symbole(ctx, s, l, c));
  return (
    <group position={position} rotation={rotation} scale={taille}>
      <RoundedBox args={[1, 1, 0.2]} radius={0.18} smoothness={2}>
        <Corps c={N.corpsClair} />
      </RoundedBox>
      <mesh position={[0, 0, 0.105]}>
        <planeGeometry args={[0.92, 0.92]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} />
      </mesh>
      <ContourNeon l={1} h={1} r={0.19} couleur={c} z={0.106} epaisseur={3.5} />
    </group>
  );
};

/** Étiquette néon : pastille sombre, bord et texte de la couleur du sens (rouge = perte, vert = gain, or = argent). */
export const Etiquette3D: React.FC<{position: V3; texte: string; couleur?: string; echelle?: number; largeur?: number}> = ({
  position,
  texte,
  couleur = N.rouge,
  echelle = 1,
  largeur,
}) => {
  const l = largeur ?? Math.max(0.55, texte.length * 0.1 + 0.22);
  const h = 0.28;
  const tex = useTextureCanvas(Math.round(l * 400), Math.round(h * 400), (ctx, w, hh) => {
    ctx.fillStyle = couleur;
    ctx.shadowColor = couleur;
    ctx.shadowBlur = 10;
    ctx.font = `800 ${hh * 0.52}px ${POLICE}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(texte, w / 2, hh * 0.54);
  });
  if (echelle <= 0.001) return null;
  return (
    <group position={position} scale={echelle}>
      <RoundedBox args={[l, h, 0.05]} radius={0.06} smoothness={2}>
        <Corps />
      </RoundedBox>
      <mesh position={[0, 0, 0.027]}>
        <planeGeometry args={[l, h]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} />
      </mesh>
      <ContourNeon l={l} h={h} r={0.07} couleur={couleur} z={0.028} epaisseur={2.5} />
    </group>
  );
};

/** Badge de gain « +X € » vert, plus grand et plus lumineux. */
export const BadgeGain: React.FC<{position: V3; montant: number; echelle?: number}> = ({position, montant, echelle = 1}) => (
  <Etiquette3D position={position} texte={`+${montant} €`} couleur={N.vert} largeur={1.0} echelle={1.9 * echelle} />
);

/** Carte bancaire néon. */
export const Carte3D: React.FC<{position: V3; rotation?: V3; echelle?: number}> = ({position, rotation = [0, 0, 0], echelle = 1}) => {
  const tex = useTextureCanvas(512, 320, (ctx, l, h) => {
    ctx.strokeStyle = N.or;
    ctx.fillStyle = N.or;
    ctx.shadowColor = N.or;
    ctx.shadowBlur = 8;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(50, 90, 90, 66, 10);
    ctx.stroke();
    ctx.font = `800 34px ${POLICE}`;
    ctx.fillStyle = N.blanc;
    ctx.shadowColor = N.blanc;
    ctx.fillText('•••• •••• •••• 2026', 50, 230);
    ctx.font = `800 26px ${POLICE}`;
    ctx.fillStyle = N.gris;
    ctx.fillText('TON COMPTE', 50, h - 40);
  });
  return (
    <group position={position} rotation={rotation} scale={echelle}>
      <RoundedBox args={[1.6, 1.0, 0.04]} radius={0.08} smoothness={2}>
        <Corps />
      </RoundedBox>
      <mesh position={[0, 0, 0.022]}>
        <planeGeometry args={[1.6, 1.0]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} />
      </mesh>
      <ContourNeon l={1.6} h={1.0} r={0.09} couleur={N.blanc} z={0.023} epaisseur={3} />
    </group>
  );
};

/** Chronomètre néon. */
export const Chrono3D: React.FC<{position: V3; aiguille: number; texte?: string; echelle?: number}> = ({position, aiguille, texte = '5 MIN', echelle = 1}) => {
  const tex = useTextureCanvas(256, 256, (ctx, l) => {
    ctx.fillStyle = N.vert;
    ctx.shadowColor = N.vert;
    ctx.shadowBlur = 8;
    ctx.font = `800 ${l * 0.17}px ${POLICE}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(texte, l / 2, l * 0.72);
  });
  const cercle: V3[] = Array.from({length: 41}, (_, i) => [Math.cos((i / 40) * Math.PI * 2) * 0.45, Math.sin((i / 40) * Math.PI * 2) * 0.45, 0.07]);
  if (echelle <= 0.001) return null;
  return (
    <group position={position} scale={echelle}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.45, 0.45, 0.12, 24]} />
        <Corps />
      </mesh>
      <Line points={cercle} color={N.vert} lineWidth={4} toneMapped={false} />
      <Line points={[[-0.08, 0.55, 0.07], [0.08, 0.55, 0.07], [0.08, 0.47, 0.07], [-0.08, 0.47, 0.07], [-0.08, 0.55, 0.07]]} color={N.vert} lineWidth={3} toneMapped={false} />
      <mesh position={[0, 0, 0.065]}>
        <planeGeometry args={[0.85, 0.85]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} />
      </mesh>
      <group position={[0, 0, 0.08]} rotation={[0, 0, -aiguille]}>
        <Line points={[[0, 0, 0], [0, 0.32, 0]]} color={N.blanc} lineWidth={4} toneMapped={false} />
      </group>
    </group>
  );
};

/** Toile d'araignée fine (néon blanc très discret) posée sur un coin. */
export const Toile3D: React.FC<{position: V3; taille?: number; rotZ?: number; opacite?: number}> = ({position, taille = 0.5, rotZ = 0, opacite = 0.7}) => {
  const n = 6;
  const rayons: V3[][] = Array.from({length: n + 1}, (_, i) => {
    const a = -(i / n) * (Math.PI / 2);
    return [
      [0, 0, 0],
      [Math.cos(a) * taille, Math.sin(a) * taille, 0],
    ];
  });
  const arcs: V3[][] = [1, 2, 3, 4].map((r) => {
    const R = (r / 4.4) * taille;
    return Array.from({length: n * 3 + 1}, (_, i) => {
      const a = -(i / (n * 3)) * (Math.PI / 2);
      const creux = 1 - 0.1 * Math.abs(Math.sin(((i % 3) / 3) * Math.PI));
      return [Math.cos(a) * R * creux, Math.sin(a) * R * creux, 0] as V3;
    });
  });
  return (
    <group position={position} rotation={[0, 0, rotZ]}>
      {[...rayons, ...arcs].map((pts, i) => (
        <Line key={i} points={pts} color={N.blanc} lineWidth={1.2} transparent opacity={opacite} toneMapped={false} />
      ))}
    </group>
  );
};

/** Petite araignée au bout de son fil (discrète, lente). */
export const Araignee3D: React.FC<{position: V3; fil: number; balance: number}> = ({position, fil, balance}) => (
  <group position={position} rotation={[0, 0, balance]}>
    <Line points={[[0, 0, 0], [0, -fil, 0]]} color={N.blanc} lineWidth={1} transparent opacity={0.6} toneMapped={false} />
    <group position={[0, -fil, 0]}>
      <mesh>
        <icosahedronGeometry args={[0.05, 0]} />
        <meshStandardMaterial color={'#1A2233'} />
      </mesh>
      {[-1, 1].map((c) =>
        [0, 1, 2].map((i) => (
          <Line
            key={`${c}${i}`}
            points={[
              [0, 0, 0],
              [c * 0.06, 0.02 - i * 0.02, 0],
              [c * 0.09, -0.02 - i * 0.03, 0],
            ]}
            color={N.gris}
            lineWidth={1.2}
            toneMapped={false}
          />
        )),
      )}
      {[-1, 1].map((c) => (
        <mesh key={c} position={[c * 0.016, 0.01, 0.045]}>
          <icosahedronGeometry args={[0.01, 0]} />
          <meshBasicMaterial color={N.blanc} toneMapped={false} />
        </mesh>
      ))}
    </group>
  </group>
);
