import React from 'react';
import {rand} from '../../lib/anim';
import {FONT} from '../../lib/fonts';

/* Dessins du site de Nadia (1340 x 800) et de son appel (470 x 1000). Tout en code. */

export const Croissant: React.FC<{x: number; y: number; e: number; rot?: number}> = ({x, y, e, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${e})`}>
    <path d="M-100 34C-96-40-46-78 0-78S96-40 100 34C104 52 84 58 74 42 56 6 28-8 0-8S-56 6-74 42C-84 58-104 52-100 34Z" fill="#d98a35" />
    <path d="M-88 14C-76-32-42-64 0-66 44-64 76-32 88 14 66-24 36-38 0-38S-66-24-88 14Z" fill="#f2b562" />
    {[-62, -24, 24, 62].map((q) => <path key={q} d={`M${q * 1.18} ${-62 + Math.abs(q) * 0.72}Q${q * 0.9} ${-30 + Math.abs(q) * 0.42} ${q * 0.72} ${-8 + Math.abs(q) * 0.34}`} stroke="#a85f1c" strokeWidth={6} fill="none" strokeLinecap="round" />)}
  </g>
);
export const Pain: React.FC<{x: number; y: number; e: number}> = ({x, y, e}) => (
  <g transform={`translate(${x} ${y}) scale(${e})`}>
    <ellipse rx={104} ry={54} fill="#c67a2e" /><ellipse cy={-9} rx={92} ry={40} fill="#e6a552" />
    {[-46, 0, 46].map((q) => <path key={q} d={`M${q - 16} 14Q${q} -18 ${q + 20} -34`} stroke="#fbe3b5" strokeWidth={11} fill="none" strokeLinecap="round" />)}
  </g>
);
export const Tarte: React.FC<{x: number; y: number; e: number}> = ({x, y, e}) => (
  <g transform={`translate(${x} ${y}) scale(${e})`}>
    <ellipse cy={14} rx={92} ry={48} fill="#b96f2a" /><ellipse rx={92} ry={46} fill="#e9b065" /><ellipse rx={74} ry={35} fill="#f7dfae" />
    {[[-40, 2], [-12, -14], [16, 4], [42, -10], [-14, 14], [40, 14]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={15} fill="#d3342f" />)}
  </g>
);

/** chute : 0 = page intacte, > 0 = secondes depuis la panne (chaque bloc tombe, il ne reste que du blanc) */
export const PageNadia: React.FC<{chute?: number; bandeau?: string}> = ({chute = 0, bandeau = '#8a3b2a'}) => {
  const tombe = (i: number) => {
    const t = Math.max(0, chute - rand(i + 3) * 0.16);
    return {transform: `translate(${(rand(i) - 0.5) * 260 * t} ${2600 * t * t}) rotate(${(rand(i + 9) - 0.5) * 150 * t})`, opacity: Math.max(0, 1 - Math.max(0, t - 0.34) * 9)};
  };
  const Txt = (p: React.SVGProps<SVGTextElement>) => <text fontFamily={FONT} fontWeight={700} {...p} />;
  const B: React.FC<{i: number; o: string; children: React.ReactNode}> = ({i, o, children}) => {
    const s = tombe(i);
    return <g transform={s.transform} opacity={s.opacity} style={{transformOrigin: o, transformBox: 'view-box'} as React.CSSProperties}>{children}</g>;
  };
  return (
    <svg width={1340} height={800} viewBox="0 0 1340 800" style={{background: '#fff'}}>
      <rect width={1340} height={800} fill="#fdf3e1" opacity={Math.max(0, 1 - chute * 7)} />
      <B i={1} o="670px 60px"><rect width={1340} height={112} fill={bandeau} /><Txt x={48} y={78} fontSize={62} fill="#fff3dc">Boulangerie Nadia</Txt></B>
      <B i={2} o="1130px 60px"><rect x={960} y={24} width={336} height={66} rx={33} fill="#ffc64b" /><Txt x={1128} y={71} fontSize={40} textAnchor="middle" fill="#5b2416">Commander</Txt></B>
      <B i={3} o="400px 250px"><Txt x={48} y={228} fontSize={78} fill="#5b2416">Tout chaud,</Txt><Txt x={48} y={312} fontSize={78} fill="#c9502f">dès 7 heures.</Txt></B>
      <B i={4} o="1030px 250px"><circle cx={1040} cy={262} r={136} fill="#ffdf9a" /><Croissant x={1040} y={272} e={1.35} rot={-12} /></B>
      {[['Croissant', '1,20 €', 0], ['Pain', '2,40 €', 1], ['Tarte', '3,50 €', 2]].map(([n, p, k], i) => (
        <B key={i} i={6 + i * 2} o={`${240 + i * 430}px 600px`}>
          <g transform={`translate(${48 + i * 430} 420)`}>
            <rect width={384} height={344} rx={34} fill="#fff" stroke="#f0d9b4" strokeWidth={5} />
            {k === 0 ? <Croissant x={192} y={124} e={1} /> : k === 1 ? <Pain x={192} y={112} e={1} /> : <Tarte x={192} y={108} e={1.05} />}
            <Txt x={192} y={240} fontSize={48} textAnchor="middle" fill="#5b2416">{n}</Txt><Txt x={192} y={304} fontSize={52} textAnchor="middle" fill="#c9502f">{p}</Txt>
          </g>
        </B>
      ))}
    </svg>
  );
};

const Combine: React.FC<{x: number; y: number; c: string; rot: number; r?: number}> = ({x, y, c, rot, r = 64}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={c} />
    <path transform={`rotate(${rot}) scale(${r / 64})`} d="M-34-13C-20-25 20-25 34-13C38-9 38 6 33 10L18 7C14 6 14-2 13-6C4-10-4-10-13-6C-14-2-14 6-18 7L-33 10C-38 6-38-9-34-13Z" fill="#fff" />
  </g>
);

export const AppelNadia: React.FC<{f: number}> = ({f}) => {
  const o = (k: number) => ((f / 26 + k) % 1);
  return (
    <svg width={470} height={1000} viewBox="0 0 470 1000">
      <defs><linearGradient id="fa" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stopColor="#30406f" /><stop offset=".55" stopColor="#1c2342" /><stop offset="1" stopColor="#3a1c2c" /></linearGradient></defs>
      <rect width={470} height={1000} fill="url(#fa)" />
      <rect x={165} y={24} width={140} height={34} rx={17} fill="#050507" />
      <text x={235} y={132} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={37} fill="#c5cdea">Appel entrant…</text>
      <text x={235} y={264} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={136} fill="#fff">NADIA</text>
      <text x={235} y={324} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={42} fill="#ffcf6b">Boulangerie</text>
      {[0, 0.5].map((k) => <circle key={k} cx={235} cy={530} r={128 + 70 * o(k)} fill="none" stroke="#ffcf6b" strokeWidth={6} opacity={0.7 * (1 - o(k))} />)}
      <circle cx={235} cy={530} r={128} fill="#ffe2a3" /><Croissant x={235} y={545} e={0.98} rot={-10} />
      <Combine x={118} y={846} c="#f0483e" rot={0} r={74} /><Combine x={352} y={846 - 9 * Math.abs(Math.sin(f / 4))} c="#35c26a" rot={-128} r={74} />
    </svg>
  );
};
