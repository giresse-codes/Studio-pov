import {Billboard} from '@react-three/drei';
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {FONT} from '../lib/fonts';
import {cles, rebond, sec} from './anim3d';
import {Mat} from './Salle';
import {TexteCraie} from './TexteCraie';

/* Habillage de la série « Cours en classe » : hook, badge LEÇON N/20, bulle d'élève, titre de la leçon suivante. */

/** Hook affiché EN ENTIER dès la première frame en haut de l'écran, puis il s'efface */
export const HookCours: React.FC<{texte: string; fin?: number}> = ({texte, fin = sec(3.5)}) => {
  const f = useCurrentFrame();
  const o = cles(f, [[fin - 12, 1], [fin, 0]]);
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 250, opacity: o, transform: `translateY(${(1 - o) * -30}px)`, fontFamily: FONT, textAlign: 'center'}}>
      <div
        style={{
          display: 'inline-block',
          background: 'rgba(20, 24, 40, 0.82)',
          borderRadius: 30,
          padding: '22px 34px',
          color: '#fff',
          fontWeight: 700,
          fontSize: 64,
          lineHeight: 1.12,
          boxShadow: '0 12px 30px rgba(0,0,0,0.35)',
        }}
      >
        {texte}
      </div>
    </div>
  );
};

/** Petit badge LEÇON N/20, en haut à droite */
export const BadgeLecon: React.FC<{n: number; total?: number}> = ({n, total = 20}) => (
  <div
    style={{
      position: 'absolute',
      right: 40,
      top: 150,
      background: '#f4c542',
      color: '#2b2238',
      fontFamily: FONT,
      fontWeight: 700,
      fontSize: 36,
      padding: '8px 22px',
      borderRadius: 18,
      boxShadow: '0 6px 0 rgba(0,0,0,0.25)',
    }}
  >
    LEÇON {n}/{total}
  </div>
);

/** Titre de la leçon suivante (fin de vidéo) */
export const TitreSuivant: React.FC<{texte: string; debut: number}> = ({texte, debut}) => {
  const f = useCurrentFrame();
  if (f < debut) return null;
  const p = rebond(f, debut, 14);
  const [a, ...reste] = texte.split(' : ');
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 300, transform: `scale(${p})`, fontFamily: FONT, textAlign: 'center'}}>
      <div style={{background: 'linear-gradient(180deg, #1a2a66, #0f1630)', border: '10px solid #f4c542', borderRadius: 40, padding: '30px 36px 40px', boxShadow: '0 22px 0 rgba(0,0,0,0.3)'}}>
        <div style={{display: 'inline-block', background: '#f4c542', color: '#0f1630', fontWeight: 700, fontSize: 54, padding: '6px 34px', borderRadius: 40, letterSpacing: 3}}>{a}</div>
        {reste.length > 0 && <div style={{color: '#fff', fontWeight: 700, fontSize: 70, lineHeight: 1.1, marginTop: 22}}>{reste.join(' : ')}</div>}
      </div>
    </div>
  );
};

/** Petite bulle blanche au-dessus d'un élève (toujours face caméra) */
export const BulleEleve: React.FC<{position: [number, number, number]; lignes: string[]; debut: number; fin: number; queue?: 1 | -1}> = ({position, lignes, debut, fin, queue = -1}) => {
  const f = useCurrentFrame();
  const s = Math.max(0.001, rebond(f, debut, 13) * (1 - cles(f, [[fin, 0], [fin + 8, 1]])));
  const largeur = Math.max(...lignes.map((l) => l.length)) * 0.075 * 0.6 + 0.24;
  const hauteur = lignes.length * 0.15 + 0.08;
  return (
    <Billboard position={position}>
      <group scale={[s, s, s]}>
        <mesh>
          <boxGeometry args={[largeur, hauteur, 0.02]} />
          <Mat c="#fffdf7" />
        </mesh>
        <mesh position={[queue * (largeur / 2 - 0.14), -hauteur / 2 - 0.02, 0]} rotation={[0, 0, 0.8]}>
          <boxGeometry args={[0.13, 0.13, 0.02]} />
          <Mat c="#fffdf7" />
        </mesh>
        {lignes.map((l, i) => (
          <TexteCraie key={l} texte={l} position={[0, ((lignes.length - 1) / 2 - i) * 0.15, 0.02]} taille={0.075} couleur="#22223b" ancre="center" />
        ))}
      </group>
    </Billboard>
  );
};
