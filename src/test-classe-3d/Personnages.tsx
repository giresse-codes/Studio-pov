import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Mat} from './Salle';
import {cles, rebond, T} from './timing';

/* Personnages stylisés : corps capsule, tête sphère, membres cylindres. Low-poly, couleurs douces. */

type V3 = [number, number, number];

export const Yeux: React.FC<{y: number; z: number; ecart?: number; r?: number}> = ({y, z, ecart = 0.09, r = 0.035}) => (
  <group>
    {[-1, 1].map((c) => (
      <mesh key={c} position={[c * ecart, y, z]}>
        <sphereGeometry args={[r, 6, 5]} />
        <Mat c="#2b2b2b" />
      </mesh>
    ))}
  </group>
);

/** Bras : pivot à l'épaule, cylindre qui pend (rotation x = vers l'avant, z = sur le côté) */
const Bras: React.FC<{p: V3; rx: number; rz?: number; c: string; long?: number; peau?: string; mainRz?: number}> = ({p, rx, rz = 0, c, long = 0.55, peau = '#f2c9a0', mainRz = 0}) => (
  <group position={p} rotation={[rx, 0, rz]}>
    <mesh position={[0, -long / 2, 0]} castShadow>
      <cylinderGeometry args={[0.07, 0.065, long, 7]} />
      <Mat c={c} />
    </mesh>
    <mesh position={[0, -long - 0.04, 0]} rotation={[0, 0, mainRz]} castShadow>
      <sphereGeometry args={[0.085, 6, 5]} />
      <Mat c={peau} />
    </mesh>
  </group>
);

/** Le prof, debout à côté du tableau : il bouge la tête et montre le tableau du bras */
/** Pose du prof calculée par la scène (sinon : animation par défaut du test 15 s) */
export type PoseProf = {
  corpsY?: number; // rotation du corps (s'ajoute à ry) : ±π = se retourner
  teteY?: number;
  teteX?: number;
  brasZ?: number; // écartement du bras gauche (côté tableau)
  brasX?: number; // bras gauche vers l'avant (pointer la caméra / la classe)
  clin?: number; // 0..1 : clin d'œil
  sourire?: number; // 0..1
};

export const Prof: React.FC<{p: V3; ry?: number; pose?: PoseProf}> = ({p, ry = 0, pose}) => {
  const f = useCurrentFrame();
  // la tête : léger hochement + regard qui va du tableau aux élèves, puis vers l'élève qui lève la main
  // rotation y négative = vers le tableau (à sa gauche), proche de 0 = vers les élèves
  const teteY = cles(f, [
    [0, -0.5],
    [60, 0.1],
    [120, -0.6],
    [T.ligne1, -0.75],
    [T.mainLevee, -0.6],
    [T.mainLevee + 15, -0.1],
  ]) + Math.sin(f * 0.08) * 0.06;
  const teteX = Math.sin(f * 0.12) * 0.05;
  // le bras droit : geste vers le tableau, plus ample pendant l'écriture
  const ampl = cles(f, [
    [0, 0.25],
    [T.ligne1 - 10, 0.25],
    [T.ligne1, 1.0],
    [T.resultat + 20, 1.0],
    [T.dezoomDebut, 0.3],
  ]);
  const brasZDefaut = 0.35 + ampl * (0.9 + Math.sin(f * 0.1) * 0.15);
  const souffle = Math.sin(f * 0.07) * 0.015;
  const tY = pose?.teteY ?? teteY;
  const tX = pose?.teteX ?? teteX;
  const brasZ = pose?.brasZ ?? brasZDefaut;
  const brasX = pose?.brasX ?? -0.25;
  const clin = pose?.clin ?? 0;
  const sourire = pose?.sourire ?? 0;
  return (
    <group position={p} rotation={[0, ry + (pose?.corpsY ?? 0), 0]}>
      {/* jambes */}
      {[-0.13, 0.13].map((x) => (
        <mesh key={x} position={[x, 0.42, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.09, 0.84, 7]} />
          <Mat c="#3d405b" />
        </mesh>
      ))}
      {[-0.13, 0.13].map((x) => (
        <mesh key={`p${x}`} position={[x, 0.05, 0.06]} castShadow>
          <boxGeometry args={[0.18, 0.1, 0.3]} />
          <Mat c="#5a3e2b" />
        </mesh>
      ))}
      {/* corps */}
      <mesh position={[0, 1.28 + souffle, 0]} castShadow>
        <capsuleGeometry args={[0.3, 0.55, 4, 8]} />
        <Mat c="#e07a5f" />
      </mesh>
      {/* col */}
      <mesh position={[0, 1.66, 0.04]} castShadow>
        <cylinderGeometry args={[0.13, 0.17, 0.08, 8]} />
        <Mat c="#f4f1de" />
      </mesh>
      {/* tête */}
      <group position={[0, 1.95, 0]} rotation={[tX, tY, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.27, 10, 8]} />
          <Mat c="#f2c9a0" />
        </mesh>
        <mesh position={[0, 0.09, -0.03]} castShadow>
          <sphereGeometry args={[0.27, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2.2]} />
          <Mat c="#6b4a3a" />
        </mesh>
        {/* yeux (l'œil droit peut faire un clin d'œil) */}
        {[-1, 1].map((c) => (
          <mesh key={`oeil${c}`} position={[c * 0.09, 0.02, 0.245]} scale={[1, c === 1 ? Math.max(0.12, 1 - clin) : 1, 1]}>
            <sphereGeometry args={[0.035, 6, 5]} />
            <Mat c="#2b2b2b" />
          </mesh>
        ))}
        {/* lunettes */}
        {[-1, 1].map((c) => (
          <mesh key={c} position={[c * 0.09, 0.02, 0.26]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.06, 0.01, 4, 10]} />
            <Mat c="#3d3d3d" />
          </mesh>
        ))}
        {/* bouche : trait droit, ou petit sourire (deux coins relevés) */}
        <mesh position={[0, -0.1, 0.25]} scale={[1 + sourire * 0.3, 1, 1]}>
          <boxGeometry args={[0.1, 0.02, 0.02]} />
          <Mat c="#a05a4a" />
        </mesh>
        {[-1, 1].map((c) => (
          <mesh key={`coin${c}`} position={[c * 0.065, -0.09, 0.245]} rotation={[0, 0, c * 0.7]} scale={[sourire, sourire, 1]}>
            <boxGeometry args={[0.05, 0.018, 0.018]} />
            <Mat c="#a05a4a" />
          </mesh>
        ))}
      </group>
      {/* bras */}
      {/* bras gauche (côté tableau) : il montre le tableau ; bras droit au repos */}
      <Bras p={[-0.36, 1.55, 0]} rx={brasX} rz={-brasZ} c="#e07a5f" mainRz={Math.sin(f * 0.2) * 0.3} />
      <Bras p={[0.36, 1.55, 0]} rx={0.05} rz={0.12} c="#e07a5f" />
    </group>
  );
};

/** Un élève assis sur sa chaise, vu de dos / trois-quarts. leveMain : frame où il lève la main */
export const Eleve: React.FC<{p: V3; ry?: number; couleur: string; cheveux: string; leveMain?: number; baisseMain?: number; tourneTete?: number; tourneTeteFin?: number}> = ({
  p,
  ry = 0,
  couleur,
  cheveux,
  leveMain,
  baisseMain,
  tourneTete,
  tourneTeteFin,
}) => {
  const f = useCurrentFrame();
  const leve = leveMain !== undefined ? Math.max(0, rebond(f, leveMain, 9) - (baisseMain !== undefined ? rebond(f, baisseMain, 14) : 0)) : 0;
  const mainEnHaut = leveMain !== undefined && f > leveMain + 12 && (baisseMain === undefined || f < baisseMain);
  // bras droit : posé sur la table (vers l'avant, +1.3) → levé bien haut (π), petite main qui s'agite
  const rxDroit = 1.3 + (Math.PI - 0.15 - 1.3) * leve;
  const agite = mainEnHaut && leveMain !== undefined ? Math.sin((f - leveMain) * 0.6) * 0.18 : 0;
  // impatience : petits sautillements sur la chaise
  const hop = mainEnHaut && leveMain !== undefined ? Math.abs(Math.sin((f - leveMain) * 0.35)) * 0.05 : 0;
  const teteY =
    tourneTete !== undefined
      ? cles(f, tourneTeteFin !== undefined ? [[tourneTete, 0], [tourneTete + 12, 0.7], [tourneTeteFin, 0.7], [tourneTeteFin + 12, 0]] : [[tourneTete, 0], [tourneTete + 12, 0.7]])
      : Math.sin(f * 0.05 + p[0]) * 0.08;
  const ecrit = Math.sin(f * 0.25 + p[0] * 3) * 0.04;
  return (
    <group position={p} rotation={[0, ry, 0]}>
      {/* chaise */}
      <mesh position={[0, 0.45, 0.05]} castShadow receiveShadow>
        <boxGeometry args={[0.5, 0.05, 0.46]} />
        <Mat c="#8fb3c9" />
      </mesh>
      <mesh position={[0, 0.78, 0.29]} castShadow>
        <boxGeometry args={[0.48, 0.38, 0.04]} />
        <Mat c="#8fb3c9" />
      </mesh>
      {[
        [-0.21, -0.17],
        [0.21, -0.17],
        [-0.21, 0.25],
        [0.21, 0.25],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.22, z]} castShadow>
          <cylinderGeometry args={[0.025, 0.025, 0.44, 6]} />
          <Mat c="#5c6b7a" />
        </mesh>
      ))}
      <group position={[0, hop, 0]}>
        {/* jambes assises (cuisses vers l'avant, tibias vers le bas) */}
        {[-0.11, 0.11].map((x) => (
          <group key={x}>
            <mesh position={[x, 0.53, -0.12]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.085, 0.08, 0.4, 7]} />
              <Mat c="#4a5568" />
            </mesh>
            <mesh position={[x, 0.27, -0.32]} castShadow>
              <cylinderGeometry args={[0.075, 0.07, 0.5, 7]} />
              <Mat c="#4a5568" />
            </mesh>
          </group>
        ))}
        {/* corps */}
        <mesh position={[0, 0.88, 0.05]} rotation={[-0.08, 0, 0]} castShadow>
          <capsuleGeometry args={[0.25, 0.36, 4, 8]} />
          <Mat c={couleur} />
        </mesh>
        {/* capuche */}
        <mesh position={[0, 1.18, 0.16]} castShadow>
          <sphereGeometry args={[0.17, 7, 5]} />
          <Mat c={couleur} />
        </mesh>
        {/* tête */}
        <group position={[0, 1.38, 0.02]} rotation={[0, teteY, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.23, 10, 8]} />
            <Mat c="#e8b48a" />
          </mesh>
          <mesh position={[0, 0.05, 0.04]} castShadow>
            <sphereGeometry args={[0.245, 10, 7, 0, Math.PI * 2, 0, Math.PI / 1.8]} />
            <Mat c={cheveux} />
          </mesh>
          <Yeux y={0.0} z={-0.21} ecart={0.08} r={0.03} />
        </group>
        {/* bras : le gauche écrit sur la table, le droit peut se lever */}
        <Bras p={[-0.3, 1.08, 0.05]} rx={1.3 + ecrit} rz={0.1} c={couleur} long={0.45} peau="#e8b48a" />
        {/* bras droit : plus long et écarté sur le côté quand il est levé, pour bien dépasser de la tête */}
        <Bras p={[0.3, 1.1, 0.05]} rx={rxDroit} rz={-0.1 - leve * 0.38 + agite} c={couleur} long={0.45 + leve * 0.22} peau="#e8b48a" mainRz={agite * 2} />
      </group>
    </group>
  );
};

/** Table d'élève, avec un cahier et une trousse */
export const TableEleve: React.FC<{p: V3; ry?: number; cahier?: string}> = ({p, ry = 0, cahier = '#fefae0'}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.95, 0.05, 0.6]} />
      <Mat c="#e3b98f" />
    </mesh>
    {[
      [-0.42, -0.25],
      [0.42, -0.25],
      [-0.42, 0.25],
      [0.42, 0.25],
    ].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.36, z]} castShadow>
        <cylinderGeometry args={[0.03, 0.03, 0.72, 6]} />
        <Mat c="#5c6b7a" />
      </mesh>
    ))}
    <mesh position={[-0.1, 0.775, 0.05]} rotation={[0, 0.15, 0]} castShadow>
      <boxGeometry args={[0.36, 0.02, 0.26]} />
      <Mat c={cahier} />
    </mesh>
    <mesh position={[0.3, 0.8, -0.1]} rotation={[0, 0, Math.PI / 2]} castShadow>
      <cylinderGeometry args={[0.04, 0.04, 0.22, 7]} />
      <Mat c="#e07a5f" />
    </mesh>
  </group>
);
