import React from 'react';
import {interpolate} from 'remotion';
import {useT} from '../composants/anim';
import {borne, C, doux} from './MurCraie';

export type Pt = [number, number];
/** Courbe lisse (Catmull-Rom) passant par les points. */
export const lisse = (p: Pt[]) => {
  let d = `M ${p[0][0]} ${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
    d += ` C ${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c[0]} ${c[1]}`;
  }
  return d;
};

/** La bande dorée qui naît d'un objet et avance entre a et b (secondes). `fleche` : pointe au bout quand elle est arrivée. */
export const CourbeOr: React.FC<{points: Pt[]; a: number; b: number; depart?: number; ep?: number; fleche?: boolean; bande?: boolean}> = ({points, a, b, depart = 0, ep = 13, fleche = false, bande = true}) => {
  const t = useT();
  if (t < a && depart === 0) return null;
  const k = interpolate(t, [a, b], [depart, 1], {...borne, easing: doux});
  if (k <= 0) return null;
  const d = lisse(points);
  const tr = {fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, pathLength: 1, strokeDasharray: '1 2', strokeDashoffset: 1 - k, d};
  const [q, r] = points.slice(-2);
  const an = Math.atan2(r[1] - q[1], r[0] - q[0]);
  const aile = (s: number) => `${r[0] - Math.cos(an + s) * 75} ${r[1] - Math.sin(an + s) * 75}`;
  return (
    <g>
      <path {...tr} stroke={C.or} strokeWidth={ep * 2.2} opacity={0.13} />
      <path {...tr} stroke={C.or} strokeWidth={ep} />
      {bande && <path {...tr} stroke="#6B4A0C" strokeWidth={ep * 0.28} />}
      {fleche && k > 0.985 && <path d={`M ${aile(0.55)} L ${r[0]} ${r[1]} L ${aile(-0.55)}`} fill="none" stroke={C.or} strokeWidth={ep * 1.1} strokeLinecap="round" strokeLinejoin="round" />}
    </g>
  );
};
