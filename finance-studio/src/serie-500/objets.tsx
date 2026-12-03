import React from 'react';
import {RoundedBox} from '@react-three/drei';
import {P} from '../test-classe-3d/palette';
import {POLICE} from '../test-classe-3d/police';
import {useTextureCanvas} from '../test-classe-3d/useTextureCanvas';

/** Objets 3D low-poly de la série « 500 € ». Tout est piloté par props (dérivées de la frame). */

export const S = {
  fond: '#F3E4C8',
  sol: '#EBD6B3',
  encre: '#2E3047',
  or: '#E9A93A',
  orFonce: '#B9802A',
  vert: '#3E9E6B',
  rouge: '#E0533D',
  bleu: '#4F86C6',
  ecran: '#1F2233',
  coque: '#3D405B',
} as const;

const Mat: React.FC<{c: string; e?: string; ei?: number; r?: number}> = ({c, e = '#000000', ei = 0, r = 0.7}) => (
  <meshStandardMaterial color={c} flatShading roughness={r} emissive={e} emissiveIntensity={ei} />
);

/** Sol infini (se fond dans le décor grâce au brouillard). */
export const Studio: React.FC = () => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
    <planeGeometry args={[60, 60]} />
    <Mat c={S.sol} r={0.95} />
  </mesh>
);

/** Pièce d'1 € en or, face caméra, qui tourne sur elle-même. */
export const Piece: React.FC<{position: [number, number, number]; rot?: number; taille?: number; opacite?: number}> = ({position, rot = 0, taille = 1, opacite = 1}) => (
  <group position={position} rotation={[0, rot, 0]} scale={taille}>
    <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[0.2, 0.2, 0.05, 14]} />
      <meshStandardMaterial color={S.or} flatShading roughness={0.35} metalness={0.3} transparent={opacite < 1} opacity={opacite} />
    </mesh>
    <mesh position={[0, 0, 0.027]}>
      <ringGeometry args={[0.12, 0.15, 14]} />
      <meshStandardMaterial color={S.orFonce} flatShading transparent={opacite < 1} opacity={opacite} />
    </mesh>
    <mesh position={[0, 0, -0.027]} rotation={[0, Math.PI, 0]}>
      <ringGeometry args={[0.12, 0.15, 14]} />
      <meshStandardMaterial color={S.orFonce} flatShading transparent={opacite < 1} opacity={opacite} />
    </mesh>
  </group>
);

/** Trou noir dans le sol : les pièces qui le traversent disparaissent sous le sol. */
export const Trou: React.FC<{rayon?: number; position?: [number, number, number]}> = ({rayon = 0.75, position = [0, 0, 0]}) => (
  <group position={position}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
      <circleGeometry args={[rayon, 20]} />
      <meshBasicMaterial color={'#14121A'} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}>
      <ringGeometry args={[rayon, rayon + 0.07, 20]} />
      <Mat c={'#C9B08A'} />
    </mesh>
  </group>
);

/* ------------------------------------------------------------------ */
/* Symboles dessinés dans un canvas (face avant des icônes d'applis)   */
/* ------------------------------------------------------------------ */

export type Symbole = 'lecture' | 'haltere' | 'nuage' | 'sablier' | 'question';

const dessinerSymbole = (ctx: CanvasRenderingContext2D, s: Symbole, l: number, couleur: string) => {
  const c = l / 2;
  ctx.strokeStyle = couleur;
  ctx.fillStyle = couleur;
  ctx.lineWidth = l * 0.07;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (s === 'lecture') {
    ctx.beginPath();
    ctx.moveTo(c - l * 0.14, c - l * 0.2);
    ctx.lineTo(c + l * 0.22, c);
    ctx.lineTo(c - l * 0.14, c + l * 0.2);
    ctx.closePath();
    ctx.fill();
  } else if (s === 'haltere') {
    ctx.beginPath();
    ctx.moveTo(c - l * 0.2, c);
    ctx.lineTo(c + l * 0.2, c);
    ctx.stroke();
    for (const k of [-1, 1]) {
      ctx.fillRect(c + k * l * 0.2 - l * 0.05, c - l * 0.17, l * 0.1, l * 0.34);
      ctx.fillRect(c + k * l * 0.3 - l * 0.035, c - l * 0.11, l * 0.07, l * 0.22);
    }
  } else if (s === 'nuage') {
    ctx.beginPath();
    ctx.arc(c - l * 0.12, c + l * 0.04, l * 0.12, 0, Math.PI * 2);
    ctx.arc(c + l * 0.04, c - l * 0.05, l * 0.16, 0, Math.PI * 2);
    ctx.arc(c + l * 0.18, c + l * 0.06, l * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(c - l * 0.12, c + l * 0.04, l * 0.3, l * 0.12);
  } else if (s === 'sablier') {
    ctx.beginPath();
    ctx.moveTo(c - l * 0.17, c - l * 0.25);
    ctx.lineTo(c + l * 0.17, c - l * 0.25);
    ctx.lineTo(c - l * 0.17, c + l * 0.25);
    ctx.lineTo(c + l * 0.17, c + l * 0.25);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(c - l * 0.08, c + l * 0.21);
    ctx.lineTo(c + l * 0.08, c + l * 0.21);
    ctx.lineTo(c, c + l * 0.1);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.font = `800 ${l * 0.62}px ${POLICE}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', c, c + l * 0.03);
  }
};

const mixHex = (a: string, b: string, k: number) => {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (sh: number) => Math.round(((pa >> sh) & 255) * (1 - k) + ((pb >> sh) & 255) * k);
  return `#${((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, '0')}`;
};

/** Icône d'appli 3D (cube arrondi coloré + symbole blanc). `eteinte` 0→1 la fait virer au rouge éteint. */
export const IconeApp: React.FC<{
  position: [number, number, number];
  couleur: string;
  symbole: Symbole;
  taille?: number;
  eteinte?: number;
  rotation?: [number, number, number];
}> = ({position, couleur, symbole, taille = 0.62, eteinte = 0, rotation = [0, 0, 0]}) => {
  const fond = mixHex(couleur, '#5B3B3B', eteinte);
  const trait = mixHex('#FFFFFF', '#FF6B55', eteinte);
  const tex = useTextureCanvas(256, 256, (ctx, l) => dessinerSymbole(ctx, symbole, l, trait));
  return (
    <group position={position} rotation={rotation} scale={taille}>
      <RoundedBox args={[1, 1, 0.22]} radius={0.18} smoothness={2} castShadow>
        <Mat c={fond} e={'#E0453A'} ei={eteinte * 0.35} />
      </RoundedBox>
      <mesh position={[0, 0, 0.115]}>
        <planeGeometry args={[0.9, 0.9]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} />
      </mesh>
    </group>
  );
};

/** Étiquette prix (pastille arrondie + texte), face caméra. */
export const Etiquette: React.FC<{
  position: [number, number, number];
  texte: string;
  couleur?: string;
  encre?: string;
  largeur?: number;
  echelle?: number;
}> = ({position, texte, couleur = S.rouge, encre = '#FFFFFF', largeur, echelle = 1}) => {
  const l = largeur ?? Math.max(0.6, texte.length * 0.105 + 0.2);
  const h = 0.3;
  const tex = useTextureCanvas(Math.round(l * 400), Math.round(h * 400), (ctx, w, hh) => {
    ctx.fillStyle = encre;
    ctx.font = `800 ${hh * 0.56}px ${POLICE}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(texte, w / 2, hh * 0.54);
  });
  return (
    <group position={position} scale={echelle}>
      <RoundedBox args={[l, h, 0.06]} radius={0.06} smoothness={2} castShadow>
        <Mat c={couleur} />
      </RoundedBox>
      <mesh position={[0, 0, 0.032]}>
        <planeGeometry args={[l, h]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} />
      </mesh>
    </group>
  );
};

/** Téléphone 3D : coque arrondie + écran dont le contenu est dessiné par `ecran`. */
export const Telephone: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  echelle?: number;
  ecran: (ctx: CanvasRenderingContext2D, l: number, h: number) => void;
}> = ({position, rotation = [0, 0, 0], echelle = 1, ecran}) => {
  const tex = useTextureCanvas(600, 1200, ecran);
  return (
    <group position={position} rotation={rotation} scale={echelle}>
      <RoundedBox args={[1.2, 2.4, 0.13]} radius={0.12} smoothness={3} castShadow>
        <Mat c={S.coque} r={0.5} />
      </RoundedBox>
      <mesh position={[0, 0, 0.067]}>
        <planeGeometry args={[1.08, 2.24]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
};

/** Toile d'araignée (texture transparente) posée sur un coin. */
export const Toile: React.FC<{position: [number, number, number]; taille?: number; rotZ?: number; opacite?: number}> = ({position, taille = 0.6, rotZ = 0, opacite = 1}) => {
  const tex = useTextureCanvas(512, 512, (ctx, l) => {
    // coin haut-gauche : rayons + arcs
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    const n = 6;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * (Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * l, Math.sin(a) * l);
      ctx.stroke();
    }
    for (let r = 1; r <= 5; r++) {
      const R = (r / 5.5) * l;
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * (Math.PI / 2);
        const x = Math.cos(a) * R;
        const y = Math.sin(a) * R;
        if (i === 0) ctx.moveTo(x, y);
        else {
          const am = ((i - 0.5) / n) * (Math.PI / 2);
          ctx.quadraticCurveTo(Math.cos(am) * R * 0.86, Math.sin(am) * R * 0.86, x, y);
        }
      }
      ctx.stroke();
    }
  });
  return (
    <mesh position={position} rotation={[0, 0, rotZ]}>
      <planeGeometry args={[taille, taille]} />
      <meshBasicMaterial map={tex} transparent opacity={opacite} depthWrite={false} toneMapped={false} />
    </mesh>
  );
};

/** Petite araignée qui pend au bout de son fil (humour discret). */
export const Araignee: React.FC<{position: [number, number, number]; fil: number; balance: number}> = ({position, fil, balance}) => (
  <group position={position} rotation={[0, 0, balance]}>
    <mesh position={[0, -fil / 2, 0]}>
      <cylinderGeometry args={[0.004, 0.004, fil, 3]} />
      <meshBasicMaterial color={'#FFFFFF'} />
    </mesh>
    <group position={[0, -fil, 0]}>
      <mesh castShadow>
        <icosahedronGeometry args={[0.055, 0]} />
        <Mat c={'#2B2630'} />
      </mesh>
      {[-1, 1].map((c) =>
        [0, 1, 2].map((i) => (
          <mesh key={`${c}${i}`} position={[c * 0.07, 0.01 - i * 0.025, 0]} rotation={[0, 0, c * (0.9 - i * 0.35)]}>
            <cylinderGeometry args={[0.006, 0.006, 0.09, 3]} />
            <Mat c={'#2B2630'} />
          </mesh>
        )),
      )}
      {/* deux petits yeux blancs */}
      {[-1, 1].map((c) => (
        <mesh key={c} position={[c * 0.018, 0.012, 0.048]}>
          <icosahedronGeometry args={[0.012, 0]} />
          <meshBasicMaterial color={'#FFFFFF'} />
        </mesh>
      ))}
    </group>
  </group>
);

/** Main 3D low-poly (paume + doigts + manche). `index` tend l'index (pour taper). */
export const Main: React.FC<{position: [number, number, number]; rotation?: [number, number, number]; index?: number; echelle?: number}> = ({
  position,
  rotation = [0, 0, 0],
  index = 0,
  echelle = 1,
}) => (
  <group position={position} rotation={rotation} scale={echelle}>
    <mesh castShadow>
      <boxGeometry args={[0.42, 0.46, 0.14]} />
      <Mat c={P.peau} />
    </mesh>
    {[-0.15, -0.05, 0.05, 0.15].map((x, i) => {
      const plie = i === 1 ? 0 : index; // l'index (i = 1) reste tendu
      return (
        <group key={i} position={[x, 0.23, 0]} rotation={[plie * 1.4, 0, 0]}>
          <mesh position={[0, 0.13 - Math.abs(x) * 0.25, 0]} castShadow>
            <capsuleGeometry args={[0.045, 0.2 - Math.abs(x) * 0.4, 2, 6]} />
            <Mat c={P.peau} />
          </mesh>
        </group>
      );
    })}
    <group position={[-0.21, -0.02, 0]} rotation={[0, 0, 0.8 - index * 0.3]}>
      <mesh position={[0, 0.11, 0]} castShadow>
        <capsuleGeometry args={[0.05, 0.14, 2, 6]} />
        <Mat c={P.peau} />
      </mesh>
    </group>
    {/* manche */}
    <mesh position={[0, -0.42, -0.02]} castShadow>
      <cylinderGeometry args={[0.2, 0.22, 0.42, 8]} />
      <Mat c={S.bleu} />
    </mesh>
  </group>
);

/** Coffre « TON COMPTE ». */
export const Coffre: React.FC<{position: [number, number, number]; ouverture?: number}> = ({position, ouverture = 0}) => {
  const tex = useTextureCanvas(512, 128, (ctx, l, h) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${h * 0.5}px ${POLICE}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TON COMPTE', l / 2, h * 0.55);
  });
  return (
    <group position={position}>
      <RoundedBox args={[1.3, 1.2, 0.9]} radius={0.08} smoothness={2} position={[0, 0.6, 0]} castShadow receiveShadow>
        <Mat c={'#7E8AA6'} r={0.5} />
      </RoundedBox>
      {/* porte qui s'entrouvre */}
      <group position={[-0.55, 0.6, 0.46]} rotation={[0, -ouverture * 0.9, 0]}>
        <RoundedBox args={[1.1, 1.0, 0.06]} radius={0.04} smoothness={2} position={[0.55, 0, 0]} castShadow>
          <Mat c={'#94A0BA'} r={0.45} />
        </RoundedBox>
        <mesh position={[0.75, 0.05, 0.04]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.15, 0.15, 0.06, 10]} />
          <Mat c={'#D9DEE8'} />
        </mesh>
        <mesh position={[0.55, -0.34, 0.035]}>
          <planeGeometry args={[0.9, 0.22]} />
          <meshBasicMaterial map={tex} transparent toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
};

/** Chronomètre « 5 MIN ». */
export const Chrono: React.FC<{position: [number, number, number]; aiguille: number; echelle?: number; texte?: string}> = ({position, aiguille, echelle = 1, texte = '5 MIN'}) => {
  const tex = useTextureCanvas(256, 256, (ctx, l) => {
    ctx.fillStyle = S.encre;
    ctx.font = `800 ${l * 0.2}px ${POLICE}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(texte, l / 2, l * 0.7);
  });
  return (
    <group position={position} scale={echelle}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.42, 0.42, 0.14, 16]} />
        <Mat c={'#FFFFFF'} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.01]}>
        <torusGeometry args={[0.42, 0.05, 6, 16]} />
        <Mat c={S.vert} />
      </mesh>
      <mesh position={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[0.12, 0.12, 0.1]} />
        <Mat c={S.vert} />
      </mesh>
      <mesh position={[0, 0, 0.075]}>
        <planeGeometry args={[0.8, 0.8]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} />
      </mesh>
      <group position={[0, 0, 0.09]} rotation={[0, 0, -aiguille]}>
        <mesh position={[0, 0.15, 0]}>
          <boxGeometry args={[0.035, 0.3, 0.02]} />
          <Mat c={S.rouge} />
        </mesh>
      </group>
    </group>
  );
};
