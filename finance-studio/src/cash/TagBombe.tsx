import React from 'react';
import {Easing, random} from 'remotion';
import {useT} from '../composants/anim';
import {C, chasse, largeurMarqueur, MARQUEUR, p01, rebond} from './MurCraie';

/**
 * Montant tagué à la bombe : lettrage or, halo, éclaboussures et coulures.
 * a négatif = déjà tagué à la première image ; les coulures continuent de descendre.
 */
export const TagBombe: React.FC<{x: number; y: number; taille: number; a?: number; couleur?: string; rot?: number; coulures?: number; children: string}> = ({x, y, taille, a = -9, couleur = C.or, rot = -3, coulures = 4, children}) => {
  const t = useT();
  if (t < a) return null;
  const k = p01(t, a, 0.28, Easing.linear);
  const e = a < 0 ? 1 : 0.86 + 0.14 * rebond(t, a, 0.32);
  // espaces resserrées : le montant reste un seul bloc
  const serre = -0.16;
  const lettres = [...children];
  const l = largeurMarqueur(children, taille) + serre * taille * lettres.filter((c) => c === ' ').length;
  const x0 = x - l / 2;
  const id = `tag${Math.round(x)}_${Math.round(y)}`.replace(/-/g, 'm');
  const r = (s: string) => random(`${id}${s}`);
  const chiffres = {textAnchor: 'middle' as const, fontFamily: MARQUEUR, fontSize: taille, fill: couleur, style: {wordSpacing: `${serre * taille}px`}};
  // centre de chaque signe : les coulures partent toujours d'une lettre
  let cumul = x0;
  const centres = lettres.map((c) => {
    const lg = (chasse(c) + (c === ' ' ? serre : 0)) * taille;
    cumul += lg;
    return c === ' ' ? null : cumul - lg / 2;
  }).filter((c): c is number => c !== null);
  const depuis = a < 0 ? t + 0.9 : t - a;
  return (
    <g transform={`translate(${x} ${y - taille * 0.35}) rotate(${rot}) scale(${e}) translate(${-x} ${-(y - taille * 0.35)})`}>
      <clipPath id={id}>
        <rect x={x0 - taille} y={y - taille * 1.5} width={(l + taille * 2) * k} height={taille * 2.8} />
      </clipPath>
      <g clipPath={k < 1 ? `url(#${id})` : undefined}>
        <text x={x} y={y} {...chiffres} opacity={0.42} filter="url(#flou-or)">{children}</text>
        {Array.from({length: 34}, (_, i) => {
          const u = r(`u${i}`) * 1.16 - 0.08;
          const v = (r(`v${i}`) - 0.5) * 1.5;
          return <circle key={i} cx={x0 + u * l} cy={y - taille * 0.35 + v * taille} r={taille * (0.006 + 0.022 * r(`r${i}`) ** 3)} fill={couleur} opacity={0.35 + 0.6 * r(`o${i}`)} />;
        })}
        {Array.from({length: coulures}, (_, i) => {
          const cx = centres[Math.floor((i * centres.length) / coulures) % centres.length] + (r(`c${i}`) - 0.5) * taille * 0.14;
          const long = taille * (0.16 + 0.3 * r(`l${i}`)) * (1 - Math.exp(-Math.max(0, depuis - 0.15) * 1.3));
          return long < 3 ? null : (
            <g key={`c${i}`} fill={couleur} stroke={couleur}>
              <path d={`M ${cx} ${y - taille * 0.06} V ${y + long}`} strokeWidth={taille * 0.026} strokeLinecap="round" />
              <circle cx={cx} cy={y + long} r={taille * 0.022} stroke="none" />
            </g>
          );
        })}
        <text x={x} y={y} {...chiffres} stroke={couleur} strokeWidth={taille * 0.022} strokeLinejoin="round">{children}</text>
      </g>
      {/* nuage de peinture pendant le tag */}
      {k > 0 && k < 1 && <circle cx={x0 + l * k} cy={y - taille * 0.35} r={taille * 0.3} fill={couleur} opacity={0.45} filter="url(#flou-or)" />}
    </g>
  );
};
