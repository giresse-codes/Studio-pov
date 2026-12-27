import '@fontsource/jetbrains-mono/800.css';
import '@fontsource/caveat/700.css';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Easing, interpolate} from 'remotion';
import MOTS_JSON from '../donnees/newmoney-05-mots.json';
import {Bonhomme, ClesPose, Pose} from '../composants/Bonhomme';
import {IconeNeon} from '../composants/IconeNeon';
import {Vignette} from '../composants/Scene';
import {TexteMotAMot, Mot, Phrase} from '../composants/TexteMotAMot';
import {entree, prog, useT} from '../composants/anim';
import {BandeSon} from '../composants/Sons';
import {C, SOL_Y, W} from '../style';
import {Cadrage, EcranPlein, HookGrand, MorceauHook, TexteNeon} from '../newfinance/FaceCam';
import {MotGeant, MotsGeants, Plan, VisageGrosPlan} from './GrosPlan';

// New Money #5 — The $1,000 question. FACE CAMÉRA, mise en scène C (très gros plan, un mot énorme à la fois).
const MOTS = MOTS_JSON as Mot[];
const w = (i: number) => MOTS[i].s;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const FIN_VOIX = MOTS[MOTS.length - 1].e;
export const DUREE_NM05 = 68.2;
const FIN_HOOK = w(9) - 0.08;

const HOOK: MorceauHook[][] = [
  [{t: 'LESS THAN HALF'}],
  [{t: 'OF AMERICANS CAN HANDLE'}],
  [{t: 'A'}, {t: '$1,000', c: 'or', k: 1.4}, {t: 'SURPRISE.'}],
  [{t: 'COULD YOU?'}],
];

const PHRASES: Phrase[] = [
  {debut: 9, couleurs: {'12': 'or'}},
  {debut: 15, couleurs: {'19': 'or', '20': 'or', '21': 'or'}},
  {debut: 22, couleurs: {'27': 'or'}},
  {debut: 29, couleurs: {'32': 'rouge', '33': 'rouge', '36': 'rouge'}},
  {debut: 38, couleurs: {'43': 'rouge'}},
  {debut: 44, couleurs: {'47': 'rouge'}},
  {debut: 48, couleurs: {'50': 'or'}},
  {debut: 51, couleurs: {'58': 'or', '59': 'or', '60': 'or', '61': 'or'}},
  {debut: 64, couleurs: {'64': 'vert', '66': 'rouge'}},
  {debut: 69, couleurs: {'72': 'or', '73': 'or', '80': 'rouge'}},
  {debut: 83, couleurs: {'84': 'rouge'}},
  {debut: 87, couleurs: {'91': 'vert', '92': 'vert', '93': 'vert'}},
  {debut: 94, couleurs: {'95': 'vert'}},
  {debut: 96, couleurs: {'98': 'or'}},
  {debut: 100, couleurs: {'101': 'rouge', '103': 'rouge', '106': 'rouge'}},
  {debut: 107, couleurs: {'111': 'or', '112': 'or', '114': 'vert'}},
  {debut: 116, couleurs: {'118': 'or', '119': 'or', '120': 'or', '121': 'or'}},
  {debut: 122, couleurs: {'128': 'vert'}},
  {debut: 130, couleurs: {'134': 'or', '139': 'rouge'}},
  {debut: 140, couleurs: {'140': 'vert', '142': 'vert', '144': 'vert'}},
  {debut: 150, couleurs: {'154': 'bleu', '158': 'or'}},
  {debut: 159, couleurs: {'159': 'rouge', '163': 'or', '164': 'or'}},
  {debut: 165, couleurs: {'168': 'or', '169': 'or', '178': 'or'}, lignes: [6, 3, 5]},
];

/* ---------- Un seul mot énorme à la fois (jamais pendant un écran entier) ---------- */
const GEANTS: MotGeant[] = [
  {a: w(9), b: w(15) - 0.2, mot: 'WHERE?', c: 'or'},
  {a: w(32), b: w(33) - 0.02, mot: 'BORROW', c: 'rouge'},
  {a: w(33), b: w(35) - 0.02, mot: 'CUT', c: 'rouge'},
  {a: w(36), b: w(38) - 0.1, mot: 'ASK', c: 'rouge'},
  {a: w(43), b: w(44) - 0.1, mot: 'DROPPED', c: 'rouge', effet: 'chute'},
  {a: w(45), b: w(48) - 0.1, mot: 'EXCEPTION', barre: w(47) + 0.15},
  {a: w(50) - 0.05, b: w(51) - 0.05, mot: 'MAJORITY', c: 'or'},
  {a: w(56), b: w(57) - 0.02, mot: 'ADVICE'},
  {a: w(58), b: w(64) - 0.1, mot: '6 MONTHS', c: 'or'},
  {a: w(64), b: w(66) - 0.05, mot: 'GOOD', c: 'vert'},
  {a: w(66), b: w(69) - 0.25, mot: 'TERRIBLE', c: 'rouge'},
  {a: w(95) - 0.05, b: w(97) - 0.05, mot: 'ONE.', c: 'vert'},
  {a: w(98) - 0.05, b: w(100) - 0.05, mot: 'LIKELY', c: 'or'},
  {a: w(101), b: w(102) - 0.05, mot: 'TIRE', c: 'rouge'},
  {a: w(103), b: w(104) - 0.05, mot: 'DENTIST', c: 'rouge'},
  {a: w(105), b: w(107) - 0.1, mot: 'PHONE', c: 'rouge'},
  {a: w(108), b: w(113) - 0.1, mot: 'COST?', c: 'or'},
  {a: w(140), b: w(142) - 0.05, mot: 'CARD', barre: w(141) + 0.15},
  {a: w(142), b: w(144) - 0.05, mot: 'LOAN', barre: w(143) + 0.15},
  {a: w(144), b: w(150) - 0.15, mot: 'CALL', barre: w(146) + 0.2},
  {a: w(154), b: w(156) - 0.15, mot: 'SEPARATE', c: 'bleu'},
  {a: w(168), b: w(171) - 0.1, mot: 'BAD DAY?', c: 'or'},
  {a: w(171), b: DUREE_NM05 + 1, mot: '$____', c: 'or'},
];

const CADRAGE: Cadrage[] = [
  {t: -1, s: 1.1},
  {t: 0, s: 1},
  {t: w(9) - 0.1, s: 1.12},
  {t: w(29) - 0.2, s: 1},
  {t: w(33), s: 1.06},
  {t: w(36), s: 1.12},
  {t: w(38) - 0.1, s: 1.02},
  {t: w(43), s: 1.14},
  {t: w(44) - 0.1, s: 1.05, x: 20},
  {t: w(48) - 0.1, s: 1.14},
  {t: w(51) - 0.1, s: 1, x: -20},
  {t: w(57), s: 1.08},
  {t: w(64) - 0.1, s: 1.02},
  {t: w(66) - 0.05, s: 1.15},
  {t: w(94) - 0.2, s: 1.12},
  {t: w(96), s: 1.03, x: 15},
  {t: w(101), s: 1.07},
  {t: w(103), s: 1.11},
  {t: w(105), s: 1.15},
  {t: w(107) - 0.1, s: 1.02},
  {t: w(140) - 0.1, s: 1.04},
  {t: w(142), s: 1.09},
  {t: w(144), s: 1.14},
  {t: w(150) - 0.1, s: 1.02},
  {t: w(165) - 0.1, s: 1.06},
  {t: w(171), s: 1.13},
  {t: FIN_VOIX + 0.2, s: 1.09},
];

// Un morceau de clip par passage à visage découvert (8,4 s maximum), coupes franches sur les idées.
const PARLE = 'newmoney/presentatrice-05-parle.mp4';
const PLANS: Plan[] = [
  {a: 0, b: w(15) + 0.2, src: PARLE, depuis: 0},
  {a: w(29) - 0.5, b: w(48) - 0.1, src: PARLE, depuis: 0.4},
  {a: w(48) - 0.1, b: w(64) - 0.1, src: PARLE, depuis: 2, s: 1.05},
  {a: w(64) - 0.1, b: w(69) + 0.2, src: PARLE, depuis: 5},
  {a: w(94) - 0.5, b: w(113) + 0.2, src: PARLE, depuis: 0.6},
  {a: w(140) - 0.5, b: w(156) + 0.2, src: PARLE, depuis: 2.4},
  {a: FIN_VOIX - 3.45, b: DUREE_NM05 + 1, src: 'newmoney/presentatrice-05-fin.mp4'},
];

/* ---------- Objets ---------- */
const HAUSSE: Pose = {brasG: [-30, -88], brasD: [30, 88], jambeG: [-5, 0], jambeD: [5, 0], bassin: 0, cuisse: 1, buste: 0};

const Toi: React.FC<{x: number; bas?: number; h: number; cles: ClesPose; reflet?: boolean}> = ({x, bas = SOL_Y, h, cles, reflet = true}) => {
  const l = (h * 640) / 700;
  return (
    <>
      <div style={{position: 'absolute', left: x - l / 2, top: bas - h, width: l, height: h}}>
        <Bonhomme cles={cles} />
      </div>
      {reflet && (
        <div style={{position: 'absolute', left: x - l / 2, top: bas, width: l, height: h, transform: 'scaleY(-1)', opacity: 0.2, WebkitMaskImage: 'linear-gradient(0deg, #000 0%, transparent 45%)', maskImage: 'linear-gradient(0deg, #000 0%, transparent 45%)'}}>
          <Bonhomme cles={cles} />
        </div>
      )}
    </>
  );
};

/** La voiture arrive, s'arrête net et fume. `arret` = instant où elle s'immobilise. (x, bas) = position finale. */
const VoitureEnPanne: React.FC<{x: number; bas: number; l: number; arret: number; reflet?: boolean}> = ({x, bas, l, arret, reflet}) => {
  const t = useT();
  const dx = interpolate(t, [arret - 0.8, arret], [-l * 0.55, 0], {...clamp, easing: Easing.out(Easing.quad)});
  const cahot = t > arret ? Math.sin((t - arret) * 26) * 7 * Math.exp(-(t - arret) * 5) : Math.sin(t * 40) * 2;
  const voiture = <IconeNeon nom="voiture" couleur={C.blanc} epaisseur={5} carre={false} />;
  return (
    <div style={{position: 'absolute', left: x - l / 2, top: bas - l * 0.84, width: l, height: l, transform: `translateX(${dx}px)`}}>
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${cahot}px)`, background: 'transparent'}}>{voiture}</div>
      {reflet && <div style={{position: 'absolute', left: 0, right: 0, top: l * 0.68, height: l, transform: 'scaleY(-1)', opacity: 0.18, WebkitMaskImage: 'linear-gradient(0deg, transparent 16%, #000 16%, transparent 50%)', maskImage: 'linear-gradient(0deg, transparent 16%, #000 16%, transparent 50%)'}}>{voiture}</div>}
      {/* fumée du capot */}
      {Array.from({length: 7}).map((_, i) => {
        const cyc = 1.5;
        const p = (((t + i * (cyc / 7)) % cyc) + cyc) % cyc / cyc;
        const r = l * (0.045 + 0.085 * p);
        return <div key={i} style={{position: 'absolute', left: l * (0.84 + 0.1 * Math.sin(i * 2.1 + p * 3)) - r, top: l * (0.5 - 0.42 * p) - r, width: 2 * r, height: 2 * r, borderRadius: r, border: `4px solid ${C.gris}`, background: 'rgba(154,163,174,0.18)', opacity: (t > arret - 0.6 ? 0.85 : 0.5) * (1 - p)}} />;
      })}
    </div>
  );
};

/** Facture 1 000 $ qui tombe lourdement. */
const Facture: React.FC<{x: number; y: number; a: number; l?: number}> = ({x, y, a, l = 330}) => {
  const t = useT();
  if (t < a - 0.02) return null;
  const k = interpolate(t, [a, a + 0.2], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const choc = t > a + 0.2 ? 0.05 * Math.sin((t - a - 0.2) * 30) * Math.exp(-(t - a - 0.2) * 8) : 0;
  return (
    <div style={{position: 'absolute', left: x - l / 2, top: y, width: l, padding: '14px 0 16px', textAlign: 'center', borderRadius: 14, border: `5px solid ${C.rouge}`, background: '#0E0A0E', boxShadow: `0 0 28px ${C.rouge}77, 0 0 60px rgba(0,0,0,0.9)`, transform: `translateY(${(1 - k) * -130}px) rotate(-5deg) scale(${1 + choc})`, opacity: Math.min(1, k * 3)}}>
      <TexteNeon couleur="gris" taille={26}>
        REPAIR BILL
      </TexteNeon>
      <TexteNeon couleur="rouge" taille={84} style={{letterSpacing: 0, lineHeight: 1.05}}>
        $1,000
      </TexteNeon>
    </div>
  );
};

/** 100 personnes, 47 s'allument. */
const Cent: React.FC = () => {
  const t = useT();
  const n = Math.round(interpolate(t, [w(19), w(21) + 0.25], [0, 47], {...clamp, easing: Easing.out(Easing.quad)}));
  return (
    <>
      <TexteNeon couleur="or" taille={210} style={{position: 'absolute', left: 0, width: W, top: 450, textAlign: 'center', letterSpacing: 0, lineHeight: 1, opacity: prog(t, w(19), 0.25)}}>
        {n}%
      </TexteNeon>
      <svg width={W} height={860} viewBox={`0 0 ${W} 860`} style={{position: 'absolute', left: 0, top: 700}}>
        {Array.from({length: 100}).map((_, i) => {
          const on = i < n;
          const x = 135 + (i % 10) * 90;
          const y = 26 + Math.floor(i / 10) * 80;
          const a = prog(t, w(15) - 0.1 + (i % 10) * 0.025 + Math.floor(i / 10) * 0.035, 0.3);
          return (
            <g key={i} opacity={a * (on ? 1 : 0.42)} fill={on ? C.or : C.gris} style={on ? {filter: `drop-shadow(0 0 7px ${C.or})`} : undefined}>
              <circle cx={x} cy={y} r={13} />
              <path d={`M${x - 20} ${y + 46} V${y + 36} Q${x - 20} ${y + 19} ${x} ${y + 19} Q${x + 20} ${y + 19} ${x + 20} ${y + 36} V${y + 46} Z`} />
            </g>
          );
        })}
      </svg>
      <TexteNeon couleur="or" taille={34} style={{position: 'absolute', left: 0, width: W, top: 1512, textAlign: 'center', opacity: prog(t, w(26), 0.3)}}>
        COULD COVER $1,000
      </TexteNeon>
    </>
  );
};

/** La montagne 6 MONTHS rétrécit en une seule marche : ONE BAD DAY. */
const Montagne: React.FC = () => {
  const t = useT();
  const monte = prog(t, w(74) - 0.1, 0.8);
  const k = interpolate(t, [w(84), w(86) + 0.35], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const m = (a: number, b: number) => a + (b - a) * k;
  // montagne (sommet 620,640) → marche (440..840, haut 1390)
  const pts: Array<[number, number]> = [
    [m(330, 500), SOL_Y],
    [m(440, 500), m(1190, 1385)],
    [m(520, 500), m(1050, 1385)],
    [m(590, 600), m(860, 1385)],
    [m(690, 700), m(640, 1385)],
    [m(790, 800), m(850, 1385)],
    [m(860, 900), m(960, 1385)],
    [m(960, 900), m(1190, 1385)],
    [m(1080, 900), SOL_Y],
  ];
  const c = k > 0.6 ? C.vert : C.blanc;
  const d = `M${pts.map((p) => p.join(' ')).join(' L')} Z`;
  // en pantoufles, il glisse deux fois ; puis il monte la marche
  const glisse = t > w(78) && t < w(83) ? Math.abs(Math.sin((t - w(78)) * 2.4)) : 0;
  const pas = prog(t, w(92) - 0.1, 0.5);
  const x = 230 + glisse * 90 + pas * 470;
  const bas = SOL_Y - glisse * 60 - pas * 113 - Math.sin(pas * Math.PI) * 90;
  return (
    <>
      <svg width={W} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: Math.min(1, monte * 2)}}>
        <defs>
          <clipPath id="solM">
            <rect x={0} y={0} width={W} height={SOL_Y} />
          </clipPath>
        </defs>
        <g clipPath="url(#solM)">
          <g transform={`translate(0 ${(1 - monte) * 700})`}>
            <path d={d} fill="#0A111D" stroke={c} strokeWidth={6} strokeLinejoin="round" style={{filter: `drop-shadow(0 0 12px ${c}99)`}} />
            <path d="M590 860 L640 905 L690 850 L735 910 L790 850" fill="none" stroke={C.blanc} strokeWidth={5} strokeLinejoin="round" opacity={Math.max(0, 1 - k * 3)} />
          </g>
        </g>
      </svg>
      <TexteNeon couleur="or" taille={54} style={{position: 'absolute', left: 420, width: 560, top: 1080, textAlign: 'center', opacity: prog(t, w(74), 0.4) * Math.max(0, 1 - k * 2.5)}}>
        6 MONTHS
      </TexteNeon>
      <TexteNeon couleur="vert" taille={42} style={{position: 'absolute', left: 480, width: 440, top: 1415, textAlign: 'center', whiteSpace: 'nowrap', opacity: prog(t, w(91), 0.3)}}>
        ONE BAD DAY
      </TexteNeon>
      <Toi
        x={x}
        bas={bas}
        h={300}
        reflet={pas < 0.05 && glisse < 0.05}
        cles={[
          [0, 'reflechit'],
          [w(78), 'brasOuverts'],
          [w(83), 'debout'],
          [w(92), 'brasLeves'],
        ]}
      />
      {/* 40 $ en poche, et les pantoufles */}
      <TexteNeon couleur="or" taille={64} style={{position: 'absolute', left: 110, width: 240, top: 1090, textAlign: 'center', letterSpacing: 0, opacity: prog(t, w(72), 0.3) * (1 - prog(t, w(78), 0.3))}}>
        $40
      </TexteNeon>
      {t > w(81) - 0.1 && t < w(84) + 0.3 && (
        <div style={{position: 'absolute', left: 60, top: 1010, opacity: prog(t, w(82) - 0.1, 0.25) * (1 - prog(t, w(84), 0.25))}}>
          <TexteNeon couleur="rouge" taille={34}>IN SLIPPERS</TexteNeon>
        </div>
      )}
    </>
  );
};

/** Bocal à étiquette manuscrite ; `niveau` 0 → 1. */
const Bocal: React.FC<{niveau: number; children?: React.ReactNode}> = ({niveau, children}) => {
  const t = useT();
  const haut = 640 - 440 * niveau;
  const vague = (p: number) => Array.from({length: 23}).map((_, i) => `L${40 + i * 20} ${haut + Math.sin(i * 0.7 + t * 2.4 + p) * 5}`).join(' ');
  return (
    <div style={{position: 'absolute', left: 280, top: SOL_Y - 700, width: 520, height: 700}}>
      <svg viewBox="0 0 520 700" width={520} height={700} style={{overflow: 'visible', filter: `drop-shadow(0 0 12px ${C.blanc}66)`}}>
        <defs>
          <clipPath id="bocal">
            <path d="M110 130 Q36 160 36 240 V620 Q36 690 106 690 H414 Q484 690 484 620 V240 Q484 160 410 130 Z" />
          </clipPath>
          <linearGradient id="or5" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={C.or} stopOpacity={0.6} />
            <stop offset="1" stopColor={C.or} stopOpacity={0.2} />
          </linearGradient>
        </defs>
        {niveau > 0.01 && (
          <g clipPath="url(#bocal)">
            <path d={`M20 700 L20 ${haut} ${vague(0)} L500 ${haut} L500 700 Z`} fill="url(#or5)" stroke={C.or} strokeWidth={5} />
          </g>
        )}
        <path d="M110 130 Q36 160 36 240 V620 Q36 690 106 690 H414 Q484 690 484 620 V240 Q484 160 410 130 Z" fill="rgba(232,236,241,0.03)" stroke={C.blanc} strokeWidth={6} />
        <rect x={96} y={84} width={328} height={46} rx={12} fill="none" stroke={C.blanc} strokeWidth={6} />
      </svg>
      {/* étiquette en papier, écrite à la main */}
      <div style={{position: 'absolute', left: 90, top: 350, width: 340, height: 170, borderRadius: 10, background: '#E8E1CF', boxShadow: '0 8px 30px rgba(0,0,0,0.7)', transform: 'rotate(-2.5deg)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>{children}</div>
    </div>
  );
};

const Manuscrit: React.FC<{a: number; d: number; taille?: number; children: string}> = ({a, d, taille = 92, children}) => {
  const t = useT();
  const k = interpolate(t, [a, a + d], [0, 100], clamp);
  return <div style={{fontFamily: 'Caveat, cursive', fontWeight: 700, fontSize: taille, lineHeight: 1.2, color: '#1B2333', whiteSpace: 'nowrap', padding: '0 14px', clipPath: `inset(0 ${100 - k}% 0 0)`}}>{children}</div>;
};

export const NewMoney05: React.FC = () => {
  const [h] = useState(() => delayRender('polices'));
  useEffect(() => {
    Promise.all([document.fonts.load('800 35px "JetBrains Mono"'), document.fonts.load('700 90px Caveat')]).then(() => continueRender(h));
  }, [h]);
  const t = useT();
  const plein = interpolate(t, [w(114), w(121) + 0.3], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const choc = t > w(6) + 0.2 ? Math.sin((t - w(6)) * 45) * 12 * Math.exp(-(t - w(6) - 0.2) * 7) : 0;
  const finHook = 1 - prog(t, FIN_HOOK - 0.3, 0.3);

  return (
    <AbsoluteFill style={{background: '#05070B', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: t < FIN_HOOK ? `translateY(${choc}px)` : undefined}}>
        <VisageGrosPlan cles={CADRAGE} plans={PLANS} />
        {/* Hook : la voiture cale et fume, la facture tombe */}
        {t < FIN_HOOK && (
          <div style={{position: 'absolute', inset: 0, opacity: finHook}}>
            <VoitureEnPanne x={330} bas={1535} l={400} arret={0.55} />
            <Facture x={750} y={1330} a={w(6)} l={390} />
          </div>
        )}
        <MotsGeants mots={GEANTS} />
      </AbsoluteFill>

      {/* 100 personnes, 47 s'allument */}
      <EcranPlein debut={w(15) - 0.2} fin={w(29) - 0.05}>
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(5,7,11,0) 70%, #070A10 78%)'}} />
        <Cent />
      </EcranPlein>

      {/* La montagne devient une marche */}
      <EcranPlein debut={w(69) - 0.2} fin={w(94) - 0.05}>
        <Montagne />
      </EcranPlein>

      {/* Le bocal se remplit jusqu'à 250 $ */}
      <EcranPlein debut={w(113) - 0.2} fin={w(130) - 0.05}>
        <TexteNeon couleur={plein >= 1 ? 'vert' : 'or'} taille={130} style={{position: 'absolute', left: 0, width: W, top: 610, textAlign: 'center', letterSpacing: 0, transform: `scale(${1 + 0.12 * Math.sin(prog(t, w(128), 0.5) * Math.PI)})`}}>
          ${Math.round(250 * plein)}
        </TexteNeon>
        {Array.from({length: 9}).map((_, i) => {
          const a = w(114) + i * 0.27;
          const k = (t - a) / 0.6;
          if (k < 0 || k > 1) return null;
          return (
            <div key={i} style={{position: 'absolute', left: 540 - 32 + Math.sin(i * 2.3) * 90, top: 770 + 330 * k * k, width: 64, height: 64, opacity: Math.min(1, k * 6)}}>
              <svg viewBox="0 0 40 40" width="100%" height="100%">
                <circle cx={20} cy={20} r={17} fill="#3A2A0A" stroke={C.or} strokeWidth={3} />
                <text x={20} y={28} textAnchor="middle" fontFamily='"JetBrains Mono", monospace' fontWeight={800} fontSize={22} fill={C.or}>
                  $
                </text>
              </svg>
            </div>
          );
        })}
        <Bocal niveau={0.85 * plein}>
          <Manuscrit a={w(113) - 0.1} d={0.6}>
            1 repair
          </Manuscrit>
        </Bocal>
        <div style={{position: 'absolute', left: 800, top: 1180, width: 190, height: 190}}>
          <IconeNeon nom="coche" couleur="vert" epaisseur={9} trace={prog(t, w(128), 0.4)} intensite={t > w(128) ? 1 : 0} />
        </div>
      </EcranPlein>

      {/* La même voiture tombe en panne : il hausse les épaules */}
      <EcranPlein debut={w(130) - 0.2} fin={w(140) - 0.05}>
        <VoitureEnPanne x={390} bas={SOL_Y} l={560} arret={w(132)} reflet />
        <Toi
          x={835}
          h={430}
          cles={[
            [0, 'debout'],
            [w(134), HAUSSE],
            [w(136), 'debout'],
            [w(137), HAUSSE],
          ]}
        />
        <TexteNeon couleur="or" taille={76} style={{position: 'absolute', left: 0, width: W, top: 640, textAlign: 'center', ...entree(t, w(134), 0.3)}}>
          ANNOYING
        </TexteNeon>
        <div style={{position: 'absolute', left: 0, width: W, top: 780, display: 'flex', justifyContent: 'center', ...entree(t, w(137), 0.3)}}>
          <div style={{position: 'relative'}}>
            <TexteNeon couleur="gris" taille={76}>
              CRISIS
            </TexteNeon>
            <div style={{position: 'absolute', left: -16, right: -16, top: '46%', height: 11, borderRadius: 6, background: C.rouge, boxShadow: `0 0 16px ${C.rouge}`, transform: `rotate(-3deg) scaleX(${prog(t, w(139), 0.3)})`, transformOrigin: '0 50%'}} />
          </div>
        </div>
      </EcranPlein>

      {/* Le bocal reçoit son nom */}
      <EcranPlein debut={w(156) - 0.2} fin={w(165) + 0.12}>
        <TexteNeon couleur="vert" taille={90} style={{position: 'absolute', left: 0, width: W, top: 640, textAlign: 'center', letterSpacing: 0}}>
          $250
        </TexteNeon>
        <Bocal niveau={0.85}>
          {t < w(161) - 0.1 ? (
            <div style={{position: 'relative'}}>
              <Manuscrit a={w(158) - 0.1} d={0.7}>
                savings
              </Manuscrit>
              <div style={{position: 'absolute', left: 0, right: 0, top: '54%', height: 9, borderRadius: 5, background: '#C8321F', transform: `rotate(-3deg) scaleX(${prog(t, w(160) + 0.1, 0.3)})`, transformOrigin: '0 50%'}} />
            </div>
          ) : (
            <Manuscrit a={w(163) - 0.15} d={0.8} taille={104}>
              bad day
            </Manuscrit>
          )}
        </Bocal>
      </EcranPlein>

      <Vignette />
      <HookGrand lignes={HOOK} fin={FIN_HOOK} taille={66} interligne={1.08} espacement={0.03} />
      <TexteMotAMot mots={MOTS} phrases={PHRASES} fin={DUREE_NM05 + 1} />
      <BandeSon voix="voix/newmoney-05.wav" mots={MOTS} effets={EFFETS} fin={DUREE_NM05} />
    </AbsoluteFill>
  );
};

const EFFETS: Array<[number, string]> = [
  [w(6) + 0.2, 'pop-leger'],
  [w(20), 'pop-leger'],
  [w(93), 'pop-leger'],
  [w(114), 'piece'],
  [w(121), 'piece'],
  [w(163), 'clic-doux'],
];
