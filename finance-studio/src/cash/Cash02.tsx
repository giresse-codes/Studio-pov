import React from 'react';
import {AbsoluteFill, continueRender, delayRender, Easing, random} from 'remotion';
import MOTS_JSON from '../donnees/cash-02-mots.json';
import {useT} from '../composants/anim';
import {Mot} from '../composants/TexteMotAMot';
import {av, boite, CalculMain, CourbeOr, Entoure, FiltreCraie, ligne, mix, Mur, P, Panneau, Perso, Pt, rebond, rond, SousTitres, TagBombe, TraitMain, Traits, VignetteMur} from './craie';

// Cash #2 — L'homme qui aiguise les couteaux. Un seul grand mur noir : la caméra glisse d'un dessin à l'autre.
const MOTS = MOTS_JSON as Mot[];
const w = (i: number) => MOTS[i].s;
const FIN_VOIX = MOTS[MOTS.length - 1].e;
export const DUREE_CASH02 = Math.ceil((FIN_VOIX + 1.6) * 30) / 30;
const FOND = P.fond;

/* ---------- Objets ---------- */
/** Couteau : garde en (0, 0), lame vers la droite. mou : 0 = droit, 1 = spaghetti. usure : 0 → 1. */
const Couteau: React.FC<{x: number; y: number; L?: number; H?: number; rot?: number; mou?: number; phase?: number; usure?: number; ebreche?: boolean; a?: number; dur?: number; c?: string; l?: number; f?: string}> = ({x, y, L = 300, H = 60, rot = 0, mou = 0, phase = 0, usure = 0, ebreche, a = -9, dur = 0.5, c = P.craie, l = 6, f = FOND}) => {
  const haut: Pt[] = [];
  const bas: Pt[] = [];
  let cx = 0;
  let cy = 0;
  const N = 40;
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    const g = mou * (1.7 * s + 0.75 * Math.sin(s * 9 + phase));
    if (i) {
      cx += (Math.cos(g) * L) / N;
      cy += (Math.sin(g) * L) / N;
    }
    const cran = ebreche ? [0.26, 0.45, 0.52, 0.7].reduce((m, k, j) => Math.max(m, (1 - Math.abs(s - k) / 0.035) * [0.5, 0.35, 0.75, 0.45][j]), 0) : 0;
    const h = -0.45 + 0.35 * Math.max(0, (s - 0.55) / 0.45) ** 2;
    const b = 0.55 * (1 - usure) * (1 - s ** 5) - 0.1 * s ** 5 - 0.22 * usure - cran;
    haut.push([cx - Math.sin(g) * H * h, cy + Math.cos(g) * H * h]);
    bas.push([cx - Math.sin(g) * H * b, cy + Math.cos(g) * H * b]);
  }
  const m = L * 0.42;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <TraitMain d={ligne([...haut, ...bas.reverse()], true)} a={a} dur={dur} l={l} c={c} f={f} />
      <TraitMain d={`M0 ${-H * 0.42}H${-m * 0.9}Q${-m * 1.08} ${-H * 0.3} ${-m} ${H * 0.36}L0 ${H * 0.2}Z`} a={a} dur={dur} l={l} c={c} f={c} />
      <g fill={FOND} opacity={av(useT(), a + dur * 0.7, 0.1)}>
        <circle cx={-m * 0.25} cy={-H * 0.09} r={H * 0.08} />
        <circle cx={-m * 0.7} cy={-H * 0.05} r={H * 0.08} />
      </g>
    </g>
  );
};

/** Meule qui tourne. */
const Meule: React.FC<{x: number; y: number; r: number; a?: number; v?: number}> = ({x, y, r, a = -9, v = 420}) => {
  const t = useT();
  return (
    <g>
      <TraitMain d={rond(x, y, r)} a={a} dur={0.5} l={9} f={FOND} />
      <TraitMain d={rond(x, y, r * 0.86)} a={a + 0.1} dur={0.5} l={3} o={0.5} />
      <g transform={`rotate(${t * v} ${x} ${y})`}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const g = i * 0.9;
          const k = 0.42 + 0.34 * random('m' + i);
          return <TraitMain key={i} d={`M${x + Math.cos(g) * r * k} ${y + Math.sin(g) * r * k}A${r * k} ${r * k} 0 0 1 ${x + Math.cos(g + 0.6) * r * k} ${y + Math.sin(g + 0.6) * r * k}`} a={a + 0.2} dur={0.3} l={5} o={0.65} />;
        })}
        <TraitMain d={rond(x, y, r * 0.16)} a={a + 0.2} dur={0.3} f={P.craie} />
        <TraitMain d={`M${x - r * 0.3} ${y}H${x + r * 0.3}M${x} ${y - r * 0.3}V${y + r * 0.3}`} a={a + 0.2} dur={0.3} l={6} />
      </g>
    </g>
  );
};

/** Gerbe d'étincelles dorées depuis (x, y), vers la droite (dir = 1) ou la gauche. */
const Etincelles: React.FC<{x: number; y: number; n?: number; force?: number; dir?: number; a?: number; b?: number}> = ({x, y, n = 60, force = 1, dir = 1, a = -9, b = 1e9}) => {
  const t = useT();
  const V = 0.75;
  return (
    <g stroke={P.or} strokeLinecap="round">
      <circle cx={x} cy={y} r={26 * force} fill={P.or} stroke="none" opacity={t > a && t < b ? 0.35 + 0.2 * Math.sin(t * 50) : 0} />
      {Array.from({length: n}).map((_, i) => {
        const dec = (i / n) * V;
        const cyc = Math.floor((t + 5 - dec) / V);
        const nais = cyc * V + dec - 5;
        if (nais < a || nais > b) return null;
        const q = t - nais;
        const r1 = random(`e${i}-${cyc}`);
        const r2 = random(`f${i}-${cyc}`);
        const vx = dir * force * (420 + 800 * r1);
        const vy = -force * (720 * r2 - 90);
        const pos = (u: number): Pt => [x + vx * u, y + vy * u + 1100 * force * u * u];
        const [p1, p2] = [pos(q), pos(Math.max(0, q - 0.035))];
        return <path key={i} d={ligne([p2, p1])} strokeWidth={(3 + 6 * r2) * Math.sqrt(force)} opacity={Math.min(1, 1.9 * (1 - q / V))} />;
      })}
    </g>
  );
};

/** Façade de restaurant 300 x 380 (coin haut gauche). allume : fenêtre dorée. */
const Facade: React.FC<{x: number; y: number; s?: number; nom: string; a?: number; allume?: number; l?: number}> = ({x, y, s = 1, nom, a = -9, allume = 0, l = 7}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <TraitMain d={boite(0, 0, 300, 380)} a={a} dur={0.4} l={l} f={FOND} />
    <TraitMain d={boite(30, 190, 120, 105)} a={a + 0.1} dur={0.3} l={l * 0.8} />
    {allume > 0 && <path d={boite(34, 194, 112, 97)} fill={P.or} opacity={0.75 * allume} />}
    {allume > 0 && <path d={boite(186, 176, 78, 202)} fill={P.or} opacity={0.28 * allume} />}
    <TraitMain d={`M180 380V170H270V380M254 280v6`} a={a + 0.15} dur={0.3} l={l * 0.8} />
    <TraitMain d="M-14 78H314V122Q287 158 260 122Q233 158 205 122Q178 158 150 122Q123 158 95 122Q68 158 41 122Q13 158 -14 122Z" a={a + 0.1} dur={0.4} l={l * 0.8} f={FOND} />
    <CalculMain x={150} y={58} txt={nom} taille={nom.length > 7 ? 44 : 52} a={a + 0.15} dur={0.25} />
  </g>
);

const Coche: React.FC<{x: number; y: number; s?: number; a: number}> = ({x, y, s = 1, a}) => <TraitMain d={ligne([[x - 34 * s, y], [x - 8 * s, y + 28 * s], [x + 44 * s, y - 42 * s]])} a={a} dur={0.22} c={P.vert} l={14 * s} halo />;
const Croix: React.FC<{x: number; y: number; r: number; a: number}> = ({x, y, r, a}) => (
  <>
    <TraitMain d={ligne([[x - r, y - r * 0.8], [x + r, y + r * 0.8]])} a={a} dur={0.16} c={P.rouge} l={18} halo />
    <TraitMain d={ligne([[x + r, y - r * 0.85], [x - r, y + r * 0.85]])} a={a + 0.16} dur={0.16} c={P.rouge} l={18} halo />
  </>
);
const Horloge: React.FC<{x: number; y: number; r: number; a?: number; heure: number}> = ({x, y, r, a = -9, heure}) => {
  const aig = (tour: number, k: number): string => ligne([[x, y], [x + Math.sin(tour * 2 * Math.PI) * r * k, y - Math.cos(tour * 2 * Math.PI) * r * k]]);
  return (
    <>
      <TraitMain d={rond(x, y, r)} a={a} dur={0.45} l={9} f={FOND} />
      <Traits ds={Array.from({length: 12}, (_, i) => {
        const g = (i / 12) * 2 * Math.PI;
        const k = i % 3 ? 0.86 : 0.76;
        return ligne([[x + Math.sin(g) * r * k, y - Math.cos(g) * r * k], [x + Math.sin(g) * r * 0.93, y - Math.cos(g) * r * 0.93]]);
      })} a={a + 0.1} dur={0.4} l={6} />
      <TraitMain d={aig(heure / 12, 0.5)} a={a + 0.2} dur={0.2} l={13} />
      <TraitMain d={aig(heure % 1, 0.74)} a={a + 0.2} dur={0.2} l={8} />
    </>
  );
};

/* ---------- Les dessins, dans l'ordre ---------- */
// 0. Hook : le montant est déjà tagué, la meule tourne.
const Hook: React.FC = () => {
  const t = useT();
  const va = Math.sin(t * 7) * 34;
  return (
    <>
      <Meule x={360} y={1360} r={215} v={560} />
      <TraitMain d="M250 1650L360 1370L470 1650M190 1652H530" l={11} />
      <Etincelles x={385} y={1140} n={110} force={1.15} />
      <Couteau x={250 + va} y={1100} L={430} H={92} rot={5} l={8} />
      <TagBombe x={530} y={420} txt="2 000 €" taille={262} larg={930} coulures={[-0.4, -0.13, 0.16, 0.42]} />
      <CalculMain x={540} y={585} txt="PAR MOIS." taille={128} />
      <CalculMain x={540} y={745} txt="EN AIGUISANT" taille={118} />
      <CalculMain x={540} y={872} txt="LES COUTEAUX" taille={118} />
      <CalculMain x={540} y={999} txt="DES AUTRES." taille={118} />
    </>
  );
};

// 1. La rue : trois restaurants, puis dix.
const NOMS = ['PIZZA', 'BISTROT', 'SUSHI', 'KEBAB', 'CRÊPES', 'BURGER', 'THAÏ', 'TAPAS', 'COUSCOUS', 'GRILL'];
const Rue: React.FC = () => {
  const t = useT();
  const k = av(t, w(19) - 0.25, 0.5);
  const z = mix(1, 0.76, k);
  const X = (i: number) => (i < 3 ? i * 340 : i < 7 ? (i - 3) * 340 - 170 : (i - 7) * 340);
  const Y = (i: number) => (i < 3 ? 0 : i < 7 ? -470 : 470);
  return (
    <>
      <g transform={`translate(540 ${mix(700, 740, k)}) scale(${z}) translate(-490 -190)`}>
        {NOMS.map((nom, i) => {
          const a = i < 3 ? w(11) - 0.15 + i * 0.16 : w(18) + 0.12 + (i - 3) * 0.06;
          const n = i < 3 ? w(17) - 0.32 + i * 0.2 : w(19) - 0.05 + (i - 3) * 0.07;
          return (
            <g key={i}>
              <Facade x={X(i)} y={Y(i)} nom={nom} a={a} allume={av(t, n, 0.12)} />
              <TagBombe x={X(i) + 226} y={Y(i) + 318} txt={String(i + 1)} taille={150} larg={90} a={n} dur={0.1} coulures={[0]} graine={'r' + i} />
            </g>
          );
        })}
      </g>
      {t < w(19) + 0.1 && (
        <g opacity={1 - k}>
          <Perso x={190} y={1330} s={0.92} a={w(11)} humeur="malin" regard={0.6} tete={[0, 0]} md={[mix(60, 118, av(t, w(13), 0.3)), mix(-140, -330, av(t, w(13), 0.3)) + Math.sin(t * 9) * 8]} />
        </g>
      )}
    </>
  );
};

// 2. Le tiroir géant : les lames sont molles comme des spaghettis.
const Tiroir: React.FC = () => {
  const t = useT();
  const o = av(t, w(27) + 0.2, 0.75, Easing.out(Easing.back(1.1)));
  const yF = mix(760, 1130, o);
  const L = mix(330, 452, o);
  const mou = av(t, w(35), 0.6);
  const leve = av(t, w(33) - 0.1, 0.5);
  const vib = Math.sin(t * 5);
  return (
    <>
      <Traits ds={['M70 640H1010', 'M120 640V1330M960 640V1330', 'M70 600H1010V640H70Z']} a={w(21) - 0.35} dur={0.6} l={9} />
      <TraitMain d={ligne([[230, 700], [850, 700], [540 + L - 10, yF], [540 - L + 10, yF]], true)} a={w(21) - 0.1} l={6} f="#03050A" />
      {o > 0.25 &&
        [0, 1, 2, 3, 4].map((i) => (
          <Couteau key={i} x={mix(300 + i * 120, 220 + i * 160, o)} y={yF - 60} L={mix(120, 300, o)} H={56} rot={-90 + (i - 2) * 5} mou={(i % 2 ? -1 : 1) * mou * (0.75 + 0.1 * vib)} phase={i * 1.7 + t * 1.5} />
        ))}
      <TraitMain d={boite(540 - L, yF, L * 2, mix(150, 190, o))} a={w(21) - 0.2} dur={0.5} l={10} f={FOND} />
      <TraitMain d={`M${540 - 90} ${yF + 80}q90 70 180 0`} a={w(21)} dur={0.3} l={16} />
      {t > w(33) - 0.1 && (
        <g transform={`translate(0 ${(1 - leve) * 380})`} opacity={leve}>
          <Couteau x={330} y={mix(400, 330, leve)} L={560} H={118} rot={-8} mou={mou * (0.92 + 0.08 * Math.sin(t * 9))} phase={0.6 + Math.sin(t * 6) * 0.5 * mou} l={9} />
          <TraitMain d="M196 420q-30 -60 8 -92q26 -18 34 10q18 -30 40 -2q22 -20 36 12q18 60 -30 92q-60 26 -88 -20Z M196 420L60 560M284 440L150 590" l={9} f={FOND} />
        </g>
      )}
    </>
  );
};

// 3. Le cuisinier coupe toute la journée, puis avec une mauvaise lame.
const Cuisinier: React.FC = () => {
  const t = useT();
  const mal = av(t, w(45), 0.25);
  const coup = Math.abs(Math.sin(t * mix(19, 7, mal)));
  const gliss = av(t, w(52), 0.18, Easing.out(Easing.quad));
  const n = Math.min(6, Math.max(0, Math.floor((t - w(41)) * 5)));
  const mainY = mix(-238, -196, coup) - gliss * 70;
  const mainX = 104 + gliss * 60;
  const fuite = (t - w(52)) * (t > w(52) ? 1 : 0);
  return (
    <>
      <Horloge x={850} y={360} r={150} a={w(39) - 0.3} heure={8 + Math.max(0, t - w(41) + 0.3) * 2.6} />
      <Perso x={330} y={1340} s={1.5} a={w(39) - 0.35} qui="chef" humeur={gliss > 0.4 ? 'surpris' : mal > 0.5 ? 'fache' : 'neutre'} regard={0.7} mg={[70, -178]} md={[mainX, mainY]} penche={8} tete={[0, coup * 4]} />
      <TraitMain d="M40 1120H1040V1180H40Z M110 1180V1335M970 1180V1335" a={w(39) - 0.2} dur={0.4} l={9} f={FOND} />
      <TraitMain d="M400 1085H930V1118H400Z" a={w(39) - 0.1} dur={0.3} l={7} f={FOND} />
      <g transform={`translate(0 ${mal * coup * 8})`}>
        {Array.from({length: n}).map((_, i) => (
          <TraitMain key={i} d={rond(690 + i * 38, 1054 - (i % 2) * 6, 26 - i * 2)} l={6} f={FOND} />
        ))}
        <g transform={`translate(${fuite * 700} ${-fuite * 900 + fuite * fuite * 1500}) rotate(${fuite * 300} 590 1050)`}>
          <TraitMain d={`M${440 + n * 24} 1012Q640 ${1010 + mal * 30} 668 1034Q676 1052 668 1070Q640 1090 ${440 + n * 24} 1086Z M${440 + n * 24} 1030l-50 -26M${440 + n * 24} 1048l-62 0`} a={w(39)} dur={0.3} l={7} f={FOND} />
        </g>
      </g>
      <Couteau x={330 + mainX * 1.5 + 8} y={1340 + mainY * 1.5} L={270} H={78} rot={mix(4, 14, coup) + gliss * 26} mou={mal * 0.55} phase={t * 5} a={w(39)} l={8} />
      <CalculMain x={350} y={390} txt="PLUS LENT" taille={104} a={w(49) - 0.05} />
      <CalculMain x={540} y={635} txt="PLUS DANGEREUX" taille={108} a={w(53) - 0.05} dur={0.35} c={P.rouge} halo />
    </>
  );
};

// 4. Pas le temps : les commandes pleuvent.
const Commandes: React.FC = () => {
  const t = useT();
  const T0 = w(55) - 0.3;
  return (
    <>
      <TraitMain d="M40 250H1040M40 276H1040" a={T0} dur={0.3} l={8} />
      <Perso x={540} y={1330} s={1.75} a={T0} qui="chef" humeur="fatigue" mg={[-66 + Math.sin(t * 22) * 3, -318]} md={[66 + Math.sin(t * 20) * 3, -318]} tete={[Math.sin(t * 13) * 5, 6]} pg={[-46, 0]} pd={[46, 0]} />
      {Array.from({length: 15}).map((_, i) => {
        const a = T0 + 0.15 + i * 0.085;
        if (t < a) return null;
        const k = av(t, a, 0.4, Easing.out(Easing.quad));
        const cote = i % 2 ? 1 : -1;
        const x = 540 + cote * (270 + 190 * random('b' + i));
        const y = mix(200, i < 5 ? 380 : 480 + 760 * random('c' + i), k);
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${(random('d' + i) - 0.5) * 34 + Math.sin(t * 5 + i) * 5})`}>
            <TraitMain d="M-66 -92H66V88L44 72L22 88L0 72L-22 88L-44 72L-66 88Z" l={6} f={FOND} />
            <TraitMain d="M-42 -58H36M-42 -26H44M-42 6H20M-42 38H34" l={5} o={0.75} />
          </g>
        );
      })}
    </>
  );
};

// 5. Le rémouleur est parti, puis sa boutique s'efface comme à l'éponge. Reste la lame molle.
const Retraite: React.FC = () => {
  const t = useT();
  const T0 = w(62) - 0.1;
  const eff = av(t, w(76) + 0.1, 0.95, Easing.inOut(Easing.sin));
  const zig: Pt[] = [[-60, 260], [1140, 330], [-60, 520], [1140, 640], [-60, 830], [1140, 950], [-60, 1130], [1140, 1290], [-60, 1400]];
  const n = eff * (zig.length - 1);
  const i = Math.min(zig.length - 2, Math.floor(n));
  const bout: Pt = [mix(zig[i][0], zig[i + 1][0], n - i), mix(zig[i][1], zig[i + 1][1], n - i)];
  const boutique = (
    <>
      <TraitMain d={boite(130, 300, 820, 800)} a={T0} dur={0.5} l={10} f={FOND} />
      <TraitMain d={boite(170, 330, 740, 130)} a={T0 + 0.1} dur={0.4} l={8} />
      <CalculMain x={540} y={432} txt="RÉMOULEUR" taille={110} a={T0 + 0.15} dur={0.4} />
      <Traits ds={[boite(190, 520, 700, 580), ...[590, 660, 730, 800, 870, 940, 1010].map((y) => `M190 ${y}H890`)]} a={T0 + 0.2} dur={0.6} l={6} />
      <TraitMain d="M190 520L330 700M190 520L380 600M190 520L240 740M210 640Q250 640 262 610Q300 600 300 562M220 716Q290 700 306 664Q350 640 356 588" a={T0 + 0.5} dur={0.5} l={4} o={0.8} />
      <g transform={`rotate(${-6 + Math.sin(t * 3) * 2} 640 640)`}>
        <TraitMain d={boite(440, 640, 400, 190)} a={T0 + 0.6} dur={0.3} l={8} f={FOND} />
        <CalculMain x={640} y={722} txt="FERMÉ" taille={74} a={T0 + 0.7} dur={0.2} />
        <CalculMain x={640} y={800} txt="RETRAITE" taille={68} a={w(70) - 0.05} dur={0.25} />
      </g>
      {/* transat */}
      <TraitMain d="M150 1040L400 1290M150 1290L330 1130M360 1250H470M460 1250V1300" a={T0 + 0.5} dur={0.4} l={9} />
      <Perso x={330} y={1300} s={0.95} a={T0 + 0.6} qui="vieux" humeur="content" bassin={[0, -90]} penche={-92} pg={[150, -46]} pd={[164, -26]} mg={[-150, -250]} md={[30, -170]} tete={[-6, 10]} />
      <CalculMain x={755} y={1290} txt="20 ANS" taille={135} a={w(74) - 0.05} dur={0.25} />
    </>
  );
  return (
    <>
      <defs>
        <mask id="eponge" maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}>
          <rect width={1080} height={1920} fill="#fff" />
          {eff > 0 && <path d={ligne([...zig.slice(0, i + 1), bout])} stroke="#161616" strokeWidth={330} fill="none" strokeLinejoin="round" strokeLinecap="round" />}
        </mask>
      </defs>
      {eff > 0 ? <g mask="url(#eponge)">{boutique}</g> : boutique}
      {eff > 0 && eff < 1 && (
        <g transform={`translate(${bout[0]} ${bout[1]}) rotate(${eff * 30})`}>
          <TraitMain d="M-110 -60H110Q124 0 110 60H-110Q-124 0 -110 -60Z M-110 14H110" l={9} f={FOND} />
        </g>
      )}
      {t > w(80) - 0.15 && (
        <>
          <Couteau x={330} y={690} L={600} H={130} rot={-6} mou={0.9} phase={0.6 + Math.sin(t * 5) * 0.45} a={w(80) - 0.15} dur={0.35} l={10} />
          <Entoure x={530} y={820} rx={400} ry={330} a={w(82)} c={P.rouge} l={12} />
        </>
      )}
    </>
  );
};

// 6. L'affûteuse et son prix.
const Machine: React.FC = () => {
  const t = useT();
  const a = w(83) - 0.3;
  const k = rebond(t, w(87) - 0.05, 0.3);
  return (
    <>
      <TraitMain d="M150 1210H930L980 1290H100Z" a={a} dur={0.4} l={9} f={FOND} />
      <TraitMain d="M430 1210L470 1080H610L650 1210" a={a + 0.1} dur={0.3} l={9} f={FOND} />
      <TraitMain d="M250 960H830M250 990H830" a={a + 0.15} dur={0.3} l={7} />
      <Meule x={250} y={975} r={165} a={a + 0.1} v={700} />
      <Meule x={830} y={975} r={165} a={a + 0.2} v={700} />
      <TraitMain d="M400 860H680Q720 860 720 900V1050Q720 1090 680 1090H400Q360 1090 360 1050V900Q360 860 400 860Z" a={a + 0.1} dur={0.4} l={10} f={FOND} />
      <Traits ds={[boite(450, 940, 60, 80), 'M560 940V1020M595 940V1020M630 940V1020']} a={a + 0.4} dur={0.3} l={6} />
      <TraitMain d="M340 860Q330 780 410 780M740 860Q750 780 670 780" a={a + 0.4} dur={0.3} l={6} />
      <Couteau x={790} y={800} L={220} H={56} rot={8} a={w(85)} dur={0.3} />
      <Etincelles x={850} y={812} n={34} force={0.6} a={w(85) + 0.2} />
      {k > 0 && (
        <g transform={`translate(400 180) rotate(${Math.sin((t - w(87)) * 5) * 7 * Math.exp(-(t - w(87)) * 0.7) - 3}) scale(${k})`}>
          <TraitMain d="M130 0Q100 300 140 600" l={5} o={0} />
          <TraitMain d="M-300 60H440L520 210L440 420H-300Z" l={9} f={FOND} />
          <TraitMain d={rond(455, 210, 18)} l={7} />
          <TraitMain d="M455 192Q560 60 520 -90" l={5} />
          <CalculMain x={66} y={185} txt="QUELQUES" taille={96} c={P.or} halo />
          <TagBombe x={66} y={330} txt="CENTAINES €" taille={98} larg={640} coulures={[-0.3, 0.24]} graine="prix" a={w(88) - 0.1} dur={0.25} />
        </g>
      )}
    </>
  );
};

// 7. Un mois d'entraînement, gratuitement.
const Entrainement: React.FC = () => {
  const t = useT();
  const a = w(90) - 0.3;
  const jours = Math.floor(av(t, w(97), w(104) - w(97), (n) => n) * 30);
  const va = Math.sin(t * 8) * 12;
  const vo = av(t, w(104) - 0.1, 0.35, Easing.out(Easing.back(1.5)));
  return (
    <>
      <TraitMain d={boite(80, 200, 520, 470)} a={a} dur={0.5} l={9} f={FOND} />
      <TraitMain d="M80 300H600M190 170V230M490 170V230" a={a + 0.1} dur={0.3} l={9} />
      <CalculMain x={340} y={282} txt="1 MOIS" taille={70} a={a + 0.2} />
      {Array.from({length: 30}).map((_, i) => {
        const x = 122 + (i % 6) * 87;
        const y = 344 + Math.floor(i / 6) * 70;
        return (
          <g key={i}>
            <TraitMain d={boite(x - 26, y - 24, 52, 48)} a={a + 0.15 + i * 0.012} dur={0.15} l={3} o={0.45} />
            {i < jours && <TraitMain d={ligne([[x - 17, y - 14], [x + 17, y + 14], [x, y], [x + 17, y - 14], [x - 17, y + 14]])} l={6} />}
          </g>
        );
      })}
      <TraitMain d="M470 1330L540 1130L610 1330" a={a + 0.1} dur={0.3} l={10} />
      <Meule x={540} y={1110} r={105} a={a + 0.1} v={600} />
      <Etincelles x={552} y={1003} n={40} force={0.62} a={a + 0.6} />
      <Perso x={270} y={1335} s={1.12} a={a} humeur={t > w(109) ? 'content' : 'neutre'} regard={0.8} penche={14} mg={[126 + va, -296]} md={[150 + va, -300]} tete={[0, Math.sin(t * 8) * 2]} />
      <Couteau x={440 + va} y={988} L={170} H={44} rot={6} a={a + 0.3} dur={0.3} />
      {/* les voisins, au-dessus du mur */}
      {vo > 0 && (
        <g transform={`translate(0 ${(1 - vo) * 260})`}>
          <Perso x={760} y={1270} s={0.85} qui="voisin" humeur="content" regard={-0.8} mg={[-120, -300]} />
          <Perso x={950} y={1290} s={0.85} qui="voisin" humeur="malin" regard={-0.8} mg={[-100, -290]} />
          <Couteau x={655} y={1012} L={130} H={36} rot={-120} />
          <Couteau x={862} y={1040} L={130} H={36} rot={-105} />
        </g>
      )}
      <TraitMain d="M670 1110H1050V1335H670Z M670 1185H1050M670 1260H1050M790 1110V1185M920 1110V1185M730 1185V1260M860 1185V1260M985 1185V1260M790 1260V1335M920 1260V1335" a={a + 0.2} dur={0.5} l={7} f={FOND} />
      <TagBombe x={825} y={520} txt="0 €" taille={235} larg={330} a={w(109) - 0.05} dur={0.25} coulures={[-0.36, 0.1, 0.42]} graine="zero" />
      <TraitMain d="M660 610Q830 584 1010 606" a={w(110)} dur={0.18} c={P.or} l={13} />
      <TraitMain d="M680 650Q830 626 990 648" a={w(110) + 0.16} dur={0.18} c={P.or} l={13} />
    </>
  );
};

// 8. Un retard : pardonné. Une lame abîmée : jamais.
const Pardon: React.FC = () => {
  const t = useT();
  const a = w(111) - 0.3;
  const b = w(117) - 0.25;
  const tr = t > w(119) ? Math.sin(t * 45) * 5 : 0;
  const court = Math.sin(t * 16);
  return (
    <>
      <TraitMain d="M50 770Q300 750 540 772T1030 764" a={a + 0.1} dur={0.4} l={7} o={0.7} />
      <Perso x={250} y={755} s={1.18} a={a} qui="chef" humeur={t > w(114) ? 'content' : 'neutre'} regard={0.6} md={[t > w(114) ? 100 : 60, t > w(114) ? -250 : -130]} />
      <g transform={`rotate(${Math.sin(t * 40) * 3} 740 480)`}>
        <Horloge x={740} y={470} r={170} a={a + 0.1} heure={9.35 + Math.max(0, t - w(115)) * 0.6} />
        <TraitMain d="M600 330Q590 240 690 272M880 330Q890 240 790 272" a={a + 0.3} dur={0.3} l={9} />
      </g>
      <TraitMain d={`M670 632L${660 + court * 60} 740M810 632L${820 - court * 60} 740`} a={a + 0.3} dur={0.2} l={11} />
      <Coche x={950} y={330} s={1.7} a={w(116)} />
      <g transform={`translate(${tr} 0)`}>
        <Perso x={250} y={1335} s={1.18} a={b} qui="chef" humeur="fache" regard={0.6} mg={[-70, -170]} md={[70, -170]} />
      </g>
      <Couteau x={590} y={1070} L={420} H={150} rot={-5} ebreche a={b + 0.15} dur={0.5} l={9} />
      <Croix x={760} y={1070} r={210} a={w(120)} />
    </>
  );
};

// 9. Quinze couteaux à 4 €.
const Prix: React.FC = () => {
  const t = useT();
  const a = w(121) - 0.3;
  const k = rebond(t, w(127) - 0.05, 0.3);
  const n = Math.floor(av(t, w(133) - 0.1, 0.75, (x) => x) * 15);
  const m = av(t, w(131) - 0.2, 0.35);
  return (
    <>
      <g transform={`translate(${mix(0, 40, m)} ${mix(330, 0, m)}) scale(${mix(1, 0.86, m)})`}>
        <Couteau x={370} y={360} L={560} H={136} rot={-3} a={a} dur={0.6} l={10} />
        <g transform={`translate(330 372) rotate(${-5 + Math.sin(t * 4) * 4}) scale(${k})`} opacity={k > 0 ? 1 : 0}>
          <TraitMain d="M0 0L30 86" l={5} />
          <TraitMain d="M30 86L110 130H400V330H-20V130Z" l={9} f={FOND} />
          <TagBombe x={190} y={296} txt="4 €" taille={170} larg={240} coulures={[-0.32, 0.36]} a={w(127) - 0.05} dur={0.15} graine="quatre" />
        </g>
      </g>
      <g transform="translate(0 -20)">
        <Facade x={70} y={760} s={0.98} nom="BISTROT" a={w(131) - 0.1} allume={av(t, w(132), 0.2)} />
        {Array.from({length: n}).map((_, i) => (
          <Couteau key={i} x={510 + (i % 3) * 200} y={785 + Math.floor(i / 3) * 78} L={98} H={34} l={5} />
        ))}
      </g>
      <CalculMain x={370} y={1310} txt="15 × 4 € =" taille={108} a={w(133) + 0.45} dur={0.4} />
      <TagBombe x={850} y={1312} txt="60 €" taille={150} larg={330} a={w(135) - 0.05} dur={0.2} coulures={[]} graine="soixante" />
    </>
  );
};

// 10. La tournée vue du ciel ; la route dorée devient la courbe des gains.
const RESTOS: Pt[] = [[150, 1240], [370, 1240], [370, 1000], [150, 1000], [150, 760], [370, 760], [370, 520], [690, 520], [690, 760], [930, 760], [930, 1000], [690, 1000], [690, 1240], [930, 1240]];
const surChemin = (pts: Pt[], n: number): Pt[] => {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return Array.from({length: n}, (_, k) => {
    const d = (k / (n - 1)) * cum[cum.length - 1];
    let i = 1;
    while (i < pts.length - 1 && cum[i] < d) i++;
    const q = (d - cum[i - 1]) / (cum[i] - cum[i - 1]);
    return [mix(pts[i - 1][0], pts[i][0], q), mix(pts[i - 1][1], pts[i][1], q)] as Pt;
  });
};
const ROUTE = surChemin(RESTOS, 120);
const COURBE: Pt[] = Array.from({length: 120}, (_, i) => {
  const s = i / 119;
  return [mix(110, 950, s), 1300 - 420 * s ** 2.1 - 26 * Math.sin(s * 14) * (1 - s * 0.6)];
});
const Tournee: React.FC = () => {
  const t = useT();
  const a = w(137) - 0.35;
  const trace = av(t, w(137), w(143) - w(137) + 0.5, Easing.inOut(Easing.sin));
  const mue = av(t, w(148) - 0.1, 0.6, Easing.inOut(Easing.cubic));
  const pts = ROUTE.map((p, i): Pt => [mix(p[0], COURBE[i][0], mue), mix(p[1], COURBE[i][1], mue)]);
  const n = Math.round(trace * 34);
  return (
    <>
      <g opacity={1 - mue}>
        {[[400, 72], [568, 144], [808, 144], [1048, 144]].flatMap(([y, h], j) =>
          [[30, 72], [198, 124], [418, 224], [738, 144], [978, 72]].map(([x, l], i) => (
            <TraitMain key={`${i}${j}`} d={boite(x, y, l, h)} a={a + (i + j) * 0.04} dur={0.35} l={5} o={0.55} f={FOND} />
          )),
        )}
        <Traits ds={[[480, 860], [580, 910], [500, 920], [800, 620], [840, 670], [480, 1110], [570, 1130], [250, 640]].map(([x, y]) => rond(x, y, 22))} a={a + 0.2} dur={0.4} l={4} o={0.6} />
        <CalculMain x={470} y={300} txt={String(n)} taille={200} a={w(137)} dur={0.05} ancre="end" />
        <CalculMain x={500} y={215} txt="PASSAGES" taille={92} a={w(138) - 0.05} ancre="start" />
        <CalculMain x={500} y={302} txt="PAR MOIS" taille={78} a={w(139) - 0.05} ancre="start" />
      </g>
      <CourbeOr pts={pts} p={trace} l={15} />
      <g opacity={1 - mue}>
        {RESTOS.map((p, i) => {
          const k = av(t, w(137) + (w(143) - w(137) + 0.5) * (0.12 + (i / RESTOS.length) * 0.8), 0.15);
          return (
            <g key={i}>
              <TraitMain d={rond(p[0], p[1], 44)} a={a + i * 0.03} dur={0.25} l={7} f={FOND} />
              <circle cx={p[0]} cy={p[1]} r={38} fill={P.or} opacity={k} />
              <TraitMain d={`M${p[0] - 12} ${p[1] - 22}V${p[1] + 24}M${p[0] - 20} ${p[1] - 22}V${p[1] - 6}H${p[0] - 4}V${p[1] - 22}M${p[0] + 14} ${p[1] + 24}V${p[1] - 22}Q${p[0] + 26} ${p[1] - 8} ${p[0] + 14} ${p[1] + 4}`} a={a + i * 0.03} dur={0.3} l={5} c={k > 0.5 ? FOND : P.craie} />
            </g>
          );
        })}
        {t > w(143) - 0.05 && (
          <g transform={`translate(540 1000) rotate(-5) scale(${rebond(t, w(143) - 0.05, 0.25)})`}>
            <TraitMain d={boite(-315, -92, 630, 160)} l={9} f={FOND} />
            <CalculMain x={0} y={28} txt="2 PAR JOUR" taille={92} />
          </g>
        )}
      </g>
      <CalculMain x={540} y={330} txt="34 × 60 € =" taille={138} a={w(149) - 0.2} dur={0.4} />
      <TagBombe x={535} y={600} txt="2 040 €" taille={225} larg={800} a={w(151) - 0.1} dur={0.3} graine="total" coulures={[-0.36, 0.05, 0.4]} />
      <Entoure x={535} y={520} rx={470} ry={170} a={w(153) + 0.05} l={11} />
      <CalculMain x={540} y={800} txt="EXEMPLE, AVANT CHARGES" taille={66} a={w(154) - 0.1} dur={0.35} />
    </>
  );
};

// 11. Le trésor : ça s'use.
const Coffre: React.FC = () => {
  const t = useT();
  const a = w(157) - 0.3;
  const o = av(t, w(159), 0.4, Easing.out(Easing.back(1.4)));
  const m = av(t, w(160), 0.45, Easing.out(Easing.quad));
  const u = av(t, w(163), 0.75, (n) => n);
  const yC = mix(900, 720, o);
  return (
    <>
      {o > 0.05 &&
        Array.from({length: 11}).map((_, i) => {
          const g = Math.PI + 0.25 + (i / 10) * (Math.PI - 0.5) + Math.sin(t * 1.4) * 0.03;
          return <TraitMain key={i} d={ligne([[540 + Math.cos(g) * 330, 930 + Math.sin(g) * 260], [540 + Math.cos(g) * (560 + (i % 2) * 60), 930 + Math.sin(g) * (600 + (i % 2) * 90)]])} a={w(159) + 0.1} dur={0.3} c={P.or} l={9} halo />;
        })}
      <TraitMain d={`M210 900Q200 ${yC - 60} 330 ${yC - 90}H750Q880 ${yC - 60} 870 900Z`} a={a} dur={0.4} l={10} f={FOND} />
      <TraitMain d={`M340 900V${yC - 88}M740 900V${yC - 88}`} a={a + 0.2} dur={0.3} l={8} />
      <g opacity={m > 0 ? 1 : 0} transform={`translate(0 ${(1 - m) * 330})`}>
        <Couteau x={390} y={560} L={500} H={150} rot={-4 + Math.sin(t * 2.4) * 2} usure={u * 0.72} l={10} a={w(160)} dur={0.01} />
        {u > 0 &&
          Array.from({length: 26}).map((_, i) => {
            const q = t - w(163) - i * 0.045;
            return q > 0 && q < 0.8 ? <circle key={i} cx={420 + random('u' + i) * 400} cy={620 + q * q * 500} r={4 + random('v' + i) * 5} fill={P.craie} opacity={1 - q / 0.8} /> : null;
          })}
      </g>
      <TraitMain d="M200 900H880V1290H200Z" a={a} dur={0.4} l={10} f={FOND} />
      <TraitMain d="M340 900V1290M740 900V1290M200 980H880" a={a + 0.15} dur={0.4} l={8} />
      <TraitMain d="M490 950H590V1070Q540 1110 490 1070Z M540 1000V1040" a={a + 0.25} dur={0.3} l={9} f={FOND} />
    </>
  );
};

// 12. La boucle : mois 1, 2, 3, toujours les mêmes portes.
const Boucle: React.FC = () => {
  const t = useT();
  const a = w(165) - 0.35;
  const tours = av(t, w(165), w(174) - w(165) + 0.2, (n) => n) * 2.6 + Math.max(0, t - w(174) - 0.2) * 0.35;
  const mois = t < w(167) ? 1 : t < w(171) ? 2 : 3;
  const R = 300;
  const C: Pt = [540, 700];
  const angle = -Math.PI / 2 + tours * 2 * Math.PI;
  const cercle: Pt[] = Array.from({length: 80}, (_, i) => {
    const g = -Math.PI / 2 + 0.05 + (i / 79) * Math.PI * 1.93;
    return [C[0] + Math.cos(g) * R, C[1] + Math.sin(g) * R];
  });
  const L: Pt[] = [-90, 30, 150].map((d) => [C[0] + Math.cos((d * Math.PI) / 180) * (R + 40), C[1] + Math.sin((d * Math.PI) / 180) * (R + 40)]);
  const barre = w(182) + 0.1;
  const pas = Math.sin(t * 18);
  return (
    <>
      <CourbeOr pts={cercle} p={av(t, a + 0.1, 0.6)} l={14} />
      {L.map((p, i) => {
        const da = Math.abs((((angle + Math.PI / 2) / (2 * Math.PI) - i / 3) % 1 + 1.5) % 1 - 0.5);
        return <Facade key={i} x={p[0] - 111} y={p[1] - 150} s={0.74} nom={NOMS[i]} a={a + i * 0.1} allume={t > w(183) ? 1 : Math.max(0, 1 - da * 7)} />;
      })}
      <CalculMain x={540} y={690} txt="MOIS" taille={92} a={a + 0.2} />
      <g transform={`translate(540 850) scale(${1 + 0.25 * Math.exp(-6 * (t - [a, w(167), w(171)][mois - 1]))})`}>
        <CalculMain x={0} y={0} txt={String(mois)} taille={190} a={a + 0.2} dur={0.05} c={P.or} halo />
      </g>
      <Perso x={C[0] + Math.cos(angle) * (R - 40)} y={C[1] + Math.sin(angle) * (R - 40) + 60} s={0.5} miroir={Math.sin(angle) > 0} humeur="content" a={a + 0.4} pg={[-40 * pas, -Math.max(0, pas) * 20]} pd={[40 * pas, -Math.max(0, -pas) * 20]} mg={[50 * pas, -190]} md={[-50 * pas, -190]} penche={10} />
      {/* dix nouveaux clients : non */}
      <g opacity={1 - 0.72 * av(t, w(183), 0.3)}>
        {Array.from({length: 10}).map((_, i) => (
          <Perso key={i} x={90 + i * 100} y={1335} s={0.44} qui="voisin" c={P.gris} a={w(176) - 0.1 + i * 0.05} />
        ))}
      </g>
      <TraitMain d="M40 1300Q300 1220 560 1270T1040 1210" a={barre} dur={0.25} l={14} />
      {L.map((p, i) => (
        <Coche key={i} x={p[0] + 105} y={p[1] - 130} s={1.35} a={w(184) + i * 0.13} />
      ))}
    </>
  );
};

// 13. Quinze heures : le service est fini.
const QuinzeHeures: React.FC = () => {
  const t = useT();
  const a = w(187) - 0.3;
  const h = mix(12, 15, av(t, w(188), w(193) - w(188) + 0.1, Easing.inOut(Easing.cubic)));
  const zz = (t * 0.8) % 1;
  return (
    <>
      <Horloge x={270} y={440} r={205} a={a} heure={h} />
      <TagBombe x={785} y={525} txt="15 H" taille={215} larg={430} a={w(193) - 0.05} dur={0.25} graine="quinze" coulures={[-0.4, 0.02, 0.4]} />
      {/* table, chaises retournées */}
      <TraitMain d="M60 1010H560V1045H60Z M120 1045V1330M500 1045V1330" a={a + 0.15} dur={0.4} l={9} f={FOND} />
      <Traits ds={['M100 1000H220M110 1000V880M210 1000V880M100 1000V960', 'M110 880l-14 -60M210 880l14 -60', 'M350 1000H470M360 1000V880M460 1000V880', 'M360 880l-14 -60M460 880l14 -60']} a={w(196)} dur={0.45} l={8} />
      <TraitMain d="M700 1160H900M715 1160V1330M885 1160V1330M900 1160V960" a={a + 0.2} dur={0.35} l={10} />
      <Perso x={800} y={1330} s={1.12} a={a + 0.2} qui="chef" bassin={[0, -165]} penche={mix(0, 16, av(t, w(197), 0.4))} pg={[-120, 0]} pd={[-90, 0]} mg={[-90, -205]} md={[60, -170]} humeur={t > w(198) ? 'fatigue' : 'neutre'} regard={-0.5} tete={[0, Math.sin(t * 2.5) * 4]} />
      <TraitMain d="M630 1080H700V1120Q665 1142 630 1120Z M630 1090q-26 4 -4 26" a={w(196)} dur={0.3} l={7} f={FOND} />
      {t > w(197) && [0, 1].map((i) => <TraitMain key={i} d={`M${650 + i * 26} ${1062 - zz * 14}q-14 -20 0 -40t0 -36`} l={5} o={0.7 * Math.sin(zz * Math.PI)} />)}
    </>
  );
};

// 14. « Je vous en fais un gratuit, vous me dites. »
const Phrase: React.FC = () => {
  const t = useT();
  const a = w(200) - 0.3;
  const tend = av(t, w(206), 0.4, Easing.out(Easing.back(1.3)));
  const ok = t > w(211) + 0.1;
  const ec = av(t, w(209), 0.2) * (0.7 + 0.3 * Math.sin(t * 14));
  return (
    <>
      <TraitMain d="M110 210H960Q1010 210 1010 260V560Q1010 610 960 610H420L300 720L320 610H110Q60 610 60 560V260Q60 210 110 210Z" a={w(202) - 0.15} dur={0.4} l={10} f={FOND} />
      <CalculMain x={535} y={345} txt="« JE VOUS EN FAIS" taille={86} a={w(205) - 0.05} dur={0.25} />
      <CalculMain x={535} y={455} txt="UN GRATUIT," taille={104} a={w(209) - 0.05} dur={0.25} c={P.or} halo />
      <CalculMain x={535} y={560} txt="VOUS ME DITES. »" taille={86} a={w(211) - 0.05} dur={0.3} />
      <Perso x={270} y={1340} s={1.5} a={a} humeur={ok ? 'malin' : 'content'} regard={0.8} md={[mix(62, 122, tend), mix(-130, -222, tend)]} penche={6} />
      <Perso x={840} y={1340} s={1.5} a={a + 0.1} qui="chef" humeur={ok ? 'content' : t > w(206) ? 'surpris' : 'neutre'} regard={-0.8} mg={ok ? [-100, -215] : [-60, -130]} />
      {tend > 0 && <Couteau x={270 + mix(62, 122, tend) * 1.5 + 10} y={1340 + mix(-130, -222, tend) * 1.5 - 4} L={190} H={62} rot={-24} l={8} a={w(206)} dur={0.2} />}
      {ec > 0 && <TraitMain d={`M600 ${860 - 60 * ec}V${860 + 60 * ec}M${600 - 60 * ec} 860H${600 + 60 * ec}M${600 - 30 * ec} ${860 - 30 * ec}L${600 + 30 * ec} ${860 + 30 * ec}M${600 + 30 * ec} ${860 - 30 * ec}L${600 - 30 * ec} ${860 + 30 * ec}`} c={P.or} l={9} halo />}
    </>
  );
};

// 15. Trois portes : laquelle en premier ?
const Portes: React.FC = () => {
  const t = useT();
  const a = w(215) - 0.35;
  const q = Math.floor((t - w(215)) / 0.42);
  const actif = [0, 1, 2, 1][((q % 4) + 4) % 4];
  const reg = [-1, 0, 1][actif];
  return (
    <>
      {['PIZZA', 'BISTROT', 'SUSHI'].map((n, i) => (
        <g key={n}>
          <Facade x={[32, 390, 748][i]} y={[580, 500, 580][i]} s={1} nom={n} a={a + i * 0.08} allume={actif === i ? 1 : 0.08} />
          <TagBombe x={[182, 540, 898][i]} y={[520, 440, 520][i]} txt="?" taille={210} larg={110} a={w(218) - 0.05 + i * 0.12} dur={0.08} graine={'q' + i} coulures={[0]} />
        </g>
      ))}
      <Perso x={540} y={1335} s={1.2} a={a + 0.1} dos penche={reg * 5} tete={[reg * 14, 0]} mg={[-66, -128]} md={[reg * 40 + 50, -290 + Math.abs(reg) * 20]} />
      <Couteau x={540 - 66 * 1.2} y={1335 - 146} L={120} H={36} rot={100} a={a + 0.3} dur={0.2} />
    </>
  );
};

/* ---------- Montage ---------- */
// [dessin, début (s), direction d'arrivée de la caméra]
const D = 0.36;
const SCENES: [React.FC, number, Pt][] = [
  [Hook, -5, [0, 0]],
  [Rue, w(11) - 0.12, [1, 0]],
  [Tiroir, w(21) - 0.12, [0, 1]],
  [Cuisinier, w(39) - 0.15, [1, 0]],
  [Commandes, w(55) - 0.15, [0, -1]],
  [Retraite, w(62) + 0.12, [1, 0]],
  [Machine, w(83) - 0.15, [0, 1]],
  [Entrainement, w(90) - 0.15, [1, 0]],
  [Pardon, w(111) - 0.15, [0, 1]],
  [Prix, w(121) - 0.15, [-1, 0]],
  [Tournee, w(137) - 0.2, [0, 1]],
  [Coffre, w(157) - 0.12, [1, 0]],
  [Boucle, w(165) - 0.18, [0, -1]],
  [QuinzeHeures, w(187) - 0.15, [1, 0]],
  [Phrase, w(200) - 0.15, [0, 1]],
  [Portes, w(215) - 0.18, [1, 0]],
];
export const DEBUTS = SCENES.map((s) => s[1]);

const PHRASES = [
  {debut: 11},
  {debut: 17, or: ['trois', 'dix']},
  {debut: 21},
  {debut: 27},
  {debut: 33},
  {debut: 39},
  {debut: 45},
  {debut: 51, rouge: ['dangereux']},
  {debut: 55},
  {debut: 62},
  {debut: 71},
  {debut: 76},
  {debut: 80, rouge: ['probleme']},
  {debut: 83, or: ['centaines', 'deuros']},
  {debut: 90},
  {debut: 97},
  {debut: 104},
  {debut: 109, or: ['gratuitement']},
  {debut: 110, or: ['vraiment']},
  {debut: 111, vert: ['retard']},
  {debut: 117, rouge: ['abimee']},
  {debut: 121},
  {debut: 127, or: ['quatre', 'euros']},
  {debut: 131},
  {debut: 135, or: ['soixante', 'euros']},
  {debut: 137},
  {debut: 142},
  {debut: 148, or: ['deux', 'mille']},
  {debut: 154},
  {debut: 157, or: ['tresor']},
  {debut: 165},
  {debut: 170},
  {debut: 174},
  {debut: 183, vert: ['memes']},
  {debut: 187},
  {debut: 193, or: ['quinze', 'heures']},
  {debut: 200},
  {debut: 204, or: ['gratuit']},
  {debut: 211},
  {debut: 215, or: ['premier']},
];

export const Cash02: React.FC = () => {
  const t = useT();
  const [h] = React.useState(() => delayRender('polices'));
  React.useEffect(() => {
    Promise.all([document.fonts.load('80px "Permanent Marker"', 'AÉ€0'), document.fonts.load('800 50px "JetBrains Mono"', 'AÉ')]).then(() => continueRender(h));
  }, [h]);
  const pos: Pt[] = [];
  SCENES.forEach(([, , d], i) => pos.push(i ? [pos[i - 1][0] + d[0], pos[i - 1][1] + d[1]] : [0, 0]));
  const i = SCENES.reduce((k, s, j) => (t >= s[1] ? j : k), 0);
  const k = i ? av(t, SCENES[i][1], D, Easing.inOut(Easing.cubic)) : 1;
  const cam: Pt = i ? [mix(pos[i - 1][0], pos[i][0], k) * 1080, mix(pos[i - 1][1], pos[i][1], k) * 1920] : [0, 0];
  const vus = k < 1 ? [i - 1, i] : [i];
  return (
    <AbsoluteFill style={{backgroundColor: '#05070B', overflow: 'hidden'}}>
      <Mur cx={cam[0]} cy={cam[1]} />
      <FiltreCraie />
      {vus.map((j) => {
        const S = SCENES[j][0];
        const deb = Math.max(0, SCENES[j][1]);
        return (
          <Panneau key={j} dx={pos[j][0] * 1080 - cam[0]} dy={pos[j][1] * 1920 - cam[1]} zoom={0.985 + 0.012 * (t - deb)}>
            <S />
          </Panneau>
        );
      })}
      <VignetteMur />
      <SousTitres mots={MOTS} phrases={PHRASES} fin={DUREE_CASH02} />
    </AbsoluteFill>
  );
};
