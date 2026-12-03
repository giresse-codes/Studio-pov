import React from 'react';
import {random} from 'remotion';
import {P} from './palette';
import {POLICE} from './police';
import {p} from './anim';
import {useTextureCanvas} from './useTextureCanvas';

/** Dimensions du tableau (mètres) et de sa texture (pixels). */
export const TABLEAU_L = 2.5;
export const TABLEAU_H = 1.6;
const TEX_L = 2048;
const TEX_H = Math.round((TEX_L * TABLEAU_H) / TABLEAU_L);

/** Une ligne de code : segments [texte, couleur] écrits caractère par caractère entre debut et fin (s). */
export type LigneCode = {segments: Array<[string, string]>; debut: number; fin: number};

export const LIGNES_HTML: LigneCode[] = [
  {segments: [['<h1>', P.craieJaune], ['Bonjour', P.craie], ['</h1>', P.craieJaune]], debut: 6.5, fin: 7.9},
  {segments: [['<p>', P.craieJaune], ['Je code !', P.craie], ['</p>', P.craieJaune]], debut: 8.2, fin: 9.6},
  {segments: [['<button>', P.craieJaune], ['Clic', P.craie], ['</button>', P.craieJaune]], debut: 9.9, fin: 11.2},
];

/** Taches de craie effacée, fixes (seed déterministe). */
const salir = (ctx: CanvasRenderingContext2D, l: number, h: number) => {
  for (let i = 0; i < 26; i++) {
    const x = random(`tx${i}`) * l;
    const y = random(`ty${i}`) * h;
    const r = 60 + random(`tr${i}`) * 220;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.045)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
};

/** Trait « craie » : légèrement transparent avec un halo pour imiter la poussière. */
const craie = (ctx: CanvasRenderingContext2D, c: string) => {
  ctx.fillStyle = c;
  ctx.strokeStyle = c;
  ctx.shadowColor = 'rgba(255,255,255,0.35)';
  ctx.shadowBlur = 6;
  ctx.globalAlpha = 0.93;
};

export const Tableau: React.FC<{t: number; lignes?: LigneCode[]; resultat?: {debut: number}}> = ({
  t,
  lignes = LIGNES_HTML,
  resultat = {debut: 11.3},
}) => {
  const tex = useTextureCanvas(TEX_L, TEX_H, (ctx, l, h) => {
    ctx.fillStyle = P.tableau;
    ctx.fillRect(0, 0, l, h);
    salir(ctx, l, h);

    // Code : moitié gauche, très lisible (≈ 50 px à l'écran en gros plan).
    const taille = 92;
    ctx.font = `800 ${taille}px ${POLICE}`;
    ctx.textBaseline = 'middle';
    const x0 = 90;
    const pasY = 220;
    const y0 = 330;
    lignes.forEach((ligne, li) => {
      const total = ligne.segments.reduce((n, s) => n + s[0].length, 0);
      const k = p(t, ligne.debut, ligne.fin, (x) => x);
      let reste = Math.floor(k * total + 1e-6);
      let x = x0;
      const y = y0 + li * pasY;
      for (const [txt, c] of ligne.segments) {
        if (reste <= 0) break;
        const vis = txt.slice(0, reste);
        reste -= txt.length;
        craie(ctx, c);
        ctx.fillText(vis, x, y);
        x += ctx.measureText(vis).width;
      }
      // petit bout de craie qui écrit
      if (k > 0 && k < 1) {
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(x + 6, y + taille * 0.25, 34, 14);
      }
    });

    // Résultat : un petit navigateur dessiné à la craie à droite.
    const r = p(t, resultat.debut, resultat.debut + 0.7);
    if (r > 0) {
      ctx.globalAlpha = r;
      ctx.shadowBlur = 6;
      const bx = 1390;
      const by = 150 + (1 - r) * 30;
      const bl = 580;
      const bh = 880;
      ctx.lineWidth = 9;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = P.craie;
      ctx.beginPath();
      ctx.roundRect(bx, by, bl, bh, 28);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx, by + 90);
      ctx.lineTo(bx + bl, by + 90);
      ctx.stroke();
      [P.craieRose, P.craieJaune, P.craieBleue].forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(bx + 50 + i * 50, by + 45, 15, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.textBaseline = 'middle';
      ctx.fillStyle = P.craie;
      ctx.font = `800 104px ${POLICE}`;
      ctx.fillText('Bonjour', bx + 50, by + 240);
      ctx.font = `700 64px ${POLICE}`;
      ctx.fillText('Je code !', bx + 52, by + 420);
      ctx.strokeStyle = P.craieBleue;
      ctx.fillStyle = P.craieBleue;
      ctx.beginPath();
      ctx.roundRect(bx + 52, by + 560, 260, 120, 26);
      ctx.stroke();
      ctx.font = `800 62px ${POLICE}`;
      ctx.fillText('Clic', bx + 112, by + 622);
      // flèche « code → résultat »
      ctx.strokeStyle = P.craieRose;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(1180, 1020);
      ctx.quadraticCurveTo(1290, 1110, 1370, 930);
      ctx.moveTo(1325, 950);
      ctx.lineTo(1372, 925);
      ctx.lineTo(1385, 978);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  });

  return (
    <group>
      {/* cadre en bois */}
      <mesh position={[0, 0, -0.03]} castShadow receiveShadow>
        <boxGeometry args={[TABLEAU_L + 0.16, TABLEAU_H + 0.16, 0.06]} />
        <meshStandardMaterial color={P.bois} flatShading roughness={0.8} />
      </mesh>
      <mesh position={[0, 0, 0.005]}>
        <planeGeometry args={[TABLEAU_L, TABLEAU_H]} />
        <meshStandardMaterial map={tex} roughness={0.95} emissive={'#ffffff'} emissiveMap={tex} emissiveIntensity={0.18} />
      </mesh>
      {/* rebord avec craies et brosse */}
      <mesh position={[0, -TABLEAU_H / 2 - 0.09, 0.06]} castShadow receiveShadow>
        <boxGeometry args={[TABLEAU_L + 0.1, 0.04, 0.14]} />
        <meshStandardMaterial color={P.bois} flatShading />
      </mesh>
      <mesh position={[0.7, -TABLEAU_H / 2 - 0.045, 0.07]} castShadow>
        <boxGeometry args={[0.22, 0.06, 0.08]} />
        <meshStandardMaterial color={P.boisClair} flatShading />
      </mesh>
      {[P.craie, P.craieJaune, P.craieRose].map((c, i) => (
        <mesh key={i} position={[-0.6 + i * 0.12, -TABLEAU_H / 2 - 0.055, 0.07]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.015, 0.015, 0.09, 6]} />
          <meshStandardMaterial color={c} flatShading />
        </mesh>
      ))}
    </group>
  );
};
