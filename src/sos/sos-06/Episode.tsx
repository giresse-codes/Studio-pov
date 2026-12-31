import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import motsBruts from '../../../videos/sos-06/mots.json';
import {prog} from '../../lib/anim';
import {Bande, Effet} from '../../lib/son';
import type {Mot as MotVoix} from '../../ui/SousTitres';
import {TraitCraie as T} from '../CraieTableau';
import {Etalonnage, Poussiere, Rayons} from '../Plan';
import {Accroche, SousTitresSOS} from '../Textes';
import {Coupe} from '../sos-01/index';
import {Bonhomme, Bulle, Mot} from '../sos-02/Dessins';
import {Ardoise, D, L, LC, Suite} from '../sos-02/Episode';
import {Cadenas, Loupe} from '../sos-03/Dessins';
import {Base} from '../sos-05/Dessins';
import {Ciseaux, Coffre, Coiffe, Crayon, Lignes, Lunettes, Siffle, Tasse, Trou} from './Dessins';
import {Commentaire, PageClients, Resultat} from './Ecrans';
import poses from './poses.json';

/* sos#6 : Une ligne, tous les clients effacés. Calé sur la voix (secondes dans mots.json). */
export const DUREE_SOS_06 = 2174;
const s = (t: number) => Math.round(t * 30);
const mots = (motsBruts as MotVoix[]).filter((x) => /[a-zà-ÿ0-9]/i.test(x.w)).map((x) => ({...x, w: x.w.replace(/^«\s*/, '').replace(/\s*»\.?$/, '')}));
const CHAUD: [number, number][] = [[31.42, 45.88], [51.0, 62.16], [63.2, 99]];
const ECLAIRS = [31.42];
const estChaud = (f: number) => CHAUD.some(([a, b]) => f >= s(a) && f < s(b));
const P = (k: keyof typeof poses, d = 'sos-01') => (poses[k] as string[]).map((x) => `${d}/${x}`);
const cl = 'clients';

/* ───── 1. l'accroche ───── */
const PlanDominos: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.02, 1.08]} vers={[0.45, 0.5]} lignes={[L(54, 762, 72, [{t: 'DELETE', c: 'rouge'}, {t: ` FROM ${cl};`}], -14, 18)]}><Lignes y={806} h={80} tombe={(i) => 5 + i * 4} /></Ardoise>;
const PlanTrou: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.0, 1.08]} lignes={[L(54, 560, 110, [{t: 'DELETE', c: 'rouge'}], -99, 1), L(54, 700, 110, [{t: `FROM ${cl}`}], -99, 1)]}><Trou x={60} y={770} l={440} h={150} d={2} /><T d="M880 1190C820 1080 720 940 548 862M620 842L544 860L584 930" debut={s(4.5 - 4.1)} duree={7} c="jaune" ep={14} /></Ardoise>;

/* ───── 2. le SQL ───── */
const PlanParle: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.0, 1.07]}><Bonhomme x={230} y={980} e={1.25} d={-8} pull="jaune" /><Base x={712} y={970} e={0.88} d={-6} visage /><Bulle x={330} y={560} d={s(8.0 - 7.48)} t={['montre-moi', 'les clients']} l={540} taille={72} c="jaune" /></Ardoise>;
const PlanSQL: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.0, 1.1]} lignes={[LC('SQL', 760, 420, 0, 5, 'jaune')]}><T d="M210 860Q486 800 770 850" debut={8} duree={6} c="jaune" ep={18} /></Ardoise>;
const PlanAnglais: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.0, 1.08]} lignes={[LC('presque', 390, 110, 3, 7), LC('DE L’ANGLAIS', 520, 116, s(10.9 - 10.24), 9, 'jaune')]}><Tasse x={486} y={980} e={1.25} d={-6} /></Ardoise>;
type V = 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE';
const FR: Record<V, string> = {SELECT: 'montre-moi', INSERT: 'ajoute', UPDATE: 'modifie', DELETE: 'supprime'};
const T4 = [['5', 'Awa'], ['6', 'Paul'], ['7', 'Marc'], ['8', 'Lina']];
/** Un verbe, son mot français, et ce qu'il fait à la table */
const PlanVerbe: React.FC<{d: number; v: V; k: number}> = ({d, v, k}) => {
  const f = useCurrentFrame(), i = f - k;
  return (
    <Ardoise duree={d} zoom={[1.0, 1.05]} lignes={[LC(v, 420, 200, 0, 5, v === 'DELETE' ? 'rouge' : v === 'SELECT' ? 'jaune' : 'vert'), LC(`« ${FR[v]} »`, 560, 104, k, 7)]}>
      <Lignes y={660} h={118} taille={74} cols={[40, 260]} glisse lignes={v === 'UPDATE' && i > 9 ? T4.map((r, n) => (n === 2 ? ['7', 'Marco'] : r)) : T4.slice(0, v === 'INSERT' ? 3 : 4)} vif={v === 'SELECT' ? Math.max(0, Math.min(3, Math.floor(i / 4))) : v === 'UPDATE' && i > 0 ? 2 : undefined} tombe={(n) => (v === 'DELETE' && n === 2 ? k + 2 : Infinity)} couleur={(n, c) => (v === 'UPDATE' && n === 2 && c && i > 9 ? 'vert' : c ? 'blanc' : 'jaune')} />
      {v === 'INSERT' && <Lignes y={1014} taille={74} h={118} cols={[40, 260]} lignes={[['8', 'Lina']]} ecrit={() => k} couleur={() => 'vert'} />}
      {v === 'SELECT' && <Loupe x={790} y={712 + 118 * Math.max(0, Math.min(3, i / 4))} e={1.05} d={-2} />}{v === 'UPDATE' && <Crayon x={560 + 14 * Math.sin(f)} y={930} e={0.8} rot={24} d={k - 4} />}
    </Ardoise>
  );
};

/* ───── 3. la catastrophe ───── */
const PlanDelete: React.FC<{d: number; trad?: boolean}> = ({d, trad}) => {
  const k = (t: number) => (trad ? s(t - 22.18) : -99);
  return <Ardoise duree={d} zoom={trad ? [1.05, 1.1] : [1.0, 1.05]} vers={[0.45, 0.42]} lignes={[L(54, trad ? 440 : 640, trad ? 72 : 190, [{t: 'DELETE', c: 'rouge'}, ...(trad ? [{t: ` FROM ${cl};`}] : [])], trad ? -99 : s(20.72 - 20.62), 6), ...(trad ? [L(54, 720, 130, [{t: 'supprime…', c: 'jaune' as const}], k(23.08), 8), L(54, 880, 84, [{t: 'de la table'}], k(23.98), 8), L(54, 990, 120, [{t: cl}], k(24.46), 6)] : [L(54, 820, 110, [{t: `FROM ${cl};`}], s(21.02 - 20.62), 10)])]}>{trad && <T d="M486 480V580M446 544L486 586L526 544" debut={2} duree={6} c="jaune" ep={13} />}</Ardoise>;
};
const NOMS = ['Awa', 'Paul', 'Marc', 'Lina', 'Sam', 'Rose'];
const Foule: React.FC<{tombe?: number}> = ({tombe = Infinity}) => {
  const f = useCurrentFrame();
  return <>{NOMS.map((n, i) => { const u = Math.max(0, f - tombe - i * 3), a = Math.min(1, u / 9), g = Math.max(0, u - 6), x = 186 + (i % 3) * 300, y = 640 + Math.floor(i / 3) * 370; return g < 30 && <g key={n} transform={`translate(0 ${g * g * 2}) rotate(${70 * a * a} ${x + 80} ${y + 170})`}><Bonhomme x={x} y={y} e={0.8} d={-30} h={u > 0 ? -1 : tombe < 1e9 ? -0.4 : 0.6} pull={(['jaune', 'blanc', 'vert', 'blanc', 'jaune', 'vert'] as const)[i]} /><Mot x={x} y={y + 252} t={n} taille={62} /></g>; })}</>;
};
const PlanQui: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.0, 1.07]} lignes={[LC('QUI ?', 400, 210, 2, 5, 'rouge')]}><Foule /></Ardoise>;
const PlanObeit: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.0, 1.08]}><Base x={486} y={940} e={1.2} d={-8} visage /><T d="M716 1010C840 960 840 760 700 700M700 700L640 716M700 700L668 748" debut={4} duree={6} ep={15} /><Bulle x={400} y={480} d={6} t={['OK chef !']} l={540} taille={82} c="vert" /></Ardoise>;
const PlanTous: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.02, 1.08]} lignes={[LC('-- TOUS', 400, 180, s(29.26 - 28.68), 5, 'rouge')]}><Foule tombe={3} /></Ardoise>;

/* ───── 4. where ───── */
const PlanWhere: React.FC<{d: number; ou?: boolean}> = ({d, ou}) => <Ardoise chaud duree={d} zoom={ou ? [1.06, 1.1] : [1.0, 1.06]} vers={[0.45, 0.4]} lignes={[LC('WHERE', 660, 270, ou ? -99 : 1, 5, 'vert'), ...(ou ? [LC('« où »', 930, 190, 1, 5)] : [])]}><T d="M90 730Q486 680 880 724" debut={ou ? -99 : 8} duree={6} c="vert" ep={18} /></Ardoise>;
const PlanCode: React.FC<D> = ({d}) => <Ardoise chaud duree={d} zoom={[1.0, 1.05]} lignes={[L(54, 480, 160, [{t: 'DELETE', c: 'rouge'}], s(33.7 - 33.56), 6), L(54, 630, 110, [{t: `FROM ${cl}`}], s(33.95 - 33.56), 10), L(54, 860, 160, [{t: 'WHERE', c: 'vert'}], s(34.8 - 33.56), 5), L(54, 1010, 124, [{t: 'id = 7;', c: 'jaune'}], s(35.1 - 33.56), 10)]} />;
const PlanSeul: React.FC<D> = ({d}) => <Ardoise chaud duree={d} zoom={[1.0, 1.06]} lignes={[L(54, 380, 74, [{t: 'WHERE', c: 'vert'}, {t: ' id = 7;', c: 'jaune'}], -99, 1), LC('-- un seul', 1290, 100, s(37.14 - 36.78), 8, 'vert')]}><Lignes y={450} h={122} taille={76} cols={[40, 260]} vif={2} glisse tombe={(i) => (i === 2 ? s(37.4 - 36.78) : Infinity)} /></Ardoise>;
const PlanCoiffeur: React.FC<{d: number; coupe?: boolean}> = ({d, coupe}) => {
  const f = useCurrentFrame(), k = s(41.0 - 40.5);
  return <Ardoise chaud duree={d} zoom={coupe ? [1.08, 1.16] : [1.0, 1.05]} vers={[0.4, 0.45]} lignes={coupe ? [] : [LC('SANS WHERE', 380, 130, 0, 8, 'rouge')]}><Coiffe x={360} y={880} e={0.98} d={-8} coupe={coupe ? k : undefined} /><Ciseaux x={coupe && f < k + 6 ? 560 - 120 * prog(f, 0, k) : 690} y={coupe ? 700 : 760} e={0.95} rot={coupe ? 8 : -12} d={coupe ? -40 : 6} vite={coupe && f < k + 6} />{coupe && f < k + 4 && <Bulle x={250} y={470} d={-9} t={['Coupez.']} l={420} taille={82} />}{coupe && <Mot x={790} y={1040} t="oups" taille={110} d={k + 10} c="rouge" />}</Ardoise>;
};

/* ───── 5. update aussi ───── */
const PlanPrix: React.FC<D> = ({d}) => {
  const f = useCurrentFrame(), k = s(46.88 - 45.88), p = (i: number) => f >= k + i * 4;
  return <Ardoise duree={d} zoom={[1.0, 1.05]} lignes={[L(54, 380, 92, [{t: 'UPDATE', c: 'rouge'}, {t: ' produits'}], -4, 10), L(54, 490, 92, [{t: 'SET prix = 1;'}], 6, 10)]}><Lignes y={580} h={136} taille={76} cols={[40, 600]} lignes={[['pain', '2.40'], ['tarte', '18.00'], ['flan', '3.00'], ['gâteau', '35.00']].map((r, i) => [r[0], p(i) ? '1.00' : r[1]])} couleur={(i, c) => (c ? (p(i) ? 'rouge' : 'jaune') : 'blanc')} /><Mot x={486} y={1230} t="tout à 1 € !" taille={104} d={s(47.54 - 45.88)} c="rouge" /></Ardoise>;
};
const PlanMdp: React.FC<D> = ({d}) => {
  const f = useCurrentFrame(), k = s(48.9 - 48.62);
  return <Ardoise duree={d} zoom={[1.0, 1.06]} lignes={[LC('MOT DE PASSE', 390, 118, 0, 9, 'rouge')]}><Lignes y={480} h={136} taille={72} cols={[40, 420]} lignes={[['Awa', '•••••••'], ['Paul', '••••'], ['Marc', '••••••••'], ['Lina', '•••••']].map((r, i) => [r[0], f >= k + i * 6 ? 'croissant' : r[1]])} couleur={(i, c) => (c && f >= k + i * 6 ? 'rouge' : 'blanc')} /><Cadenas x={486} y={1190} e={0.62} d={6} ferme={9999} /></Ardoise>;
};

/* ───── 6. le réflexe ───── */
const PlanRegarde: React.FC<D> = ({d}) => <Ardoise chaud duree={d} zoom={[1.0, 1.08]} lignes={[L(54, 380, 84, [{t: 'avant '}, {t: 'DELETE', c: 'rouge'}], 0, 7), LC('REGARDE', 1190, 200, s(53.2 - 52.18), 6, 'jaune')]}><Lunettes x={486} y={760} e={0.92} d={-4} /></Ardoise>;
const PlanSelect: React.FC<D> = ({d}) => {
  const f = useCurrentFrame(), b = s(54.5 - 53.86), k = s(55.3 - 53.86), w = s(56.6 - 53.86), o = f >= w;
  return <Ardoise chaud duree={d} zoom={[1.0, 1.05]} lignes={[L(54, 380, 66, [{t: '-- d’abord, toujours :'}], -6, 12), L(54, 560, 130, [{t: 'DELETE', c: 'rouge'}], -99, 1), L(54, 730, 160, [{t: 'SELECT *', c: 'vert'}], k, 11), L(54, 890, 110, [{t: `FROM ${cl}`}], -99, 1), L(54, 1070, 110, [{t: 'WHERE', c: o ? 'jaune' : 'blanc'}, {t: ' id = 7;', c: o ? 'jaune' : 'blanc'}], -99, 1)]}><T d="M40 530L540 500" debut={b} duree={5} c="rouge" ep={24} />{o && <T d="M40 960H916V1110H40Z" debut={w} duree={7} c="jaune" ep={12} />}{o && <Mot x={486} y={1230} t="le même" taille={96} d={s(56.8 - 53.86)} c="jaune" />}</Ardoise>;
};
const PlanOuf: React.FC<D> = ({d}) => { const f = useCurrentFrame(); return <Ardoise chaud duree={d} zoom={[1.0, 1.08]} lignes={[LC('OUF.', 480, 260, 1, 4, 'vert')]}><Bonhomme x={486} y={890} e={1.7} d={-10} pull="jaune" />{[0, 1].map((i) => { const u = (f / 24 + i / 2) % 1; return <path key={i} d="M0-26C16 0 20 10 20 20A20 20 0 0 1-20 20C-20 10-16 0 0-26Z" transform={`translate(${640 + i * 36} ${780 + 150 * u})`} fill="#9fd8ef" opacity={1 - u} />; })}</Ardoise>; };
const PlanCopie: React.FC<D> = ({d}) => {
  const f = useCurrentFrame(), k = s(65.46 - 64.6), p = prog(f, s(64.95 - 64.6), 14, Easing.inOut(Easing.cubic));
  return <Ardoise chaud duree={d} zoom={[1.0, 1.06]} lignes={[LC('SAUVEGARDE', 380, 140, s(64.8 - 64.6), 8, 'vert')]}><Base x={230} y={840} e={0.82} d={-8} visage /><Coffre x={730} y={840} e={0.88} d={-6} ferme={k + 4} />{p > 0 && f < k + 5 && <Base x={230 + 500 * p} y={840 - 120 * Math.sin(p * Math.PI)} e={0.82 - 0.36 * p} d={-99} c="jaune" />}<Mot x={230} y={1190} t="ta base" taille={72} /><Mot x={730} y={1190} t="la copie" taille={72} d={k} c="vert" /></Ardoise>;
};
const PlanSiffle: React.FC<D> = ({d}) => <Ardoise chaud duree={d} zoom={[1.0, 1.09]} lignes={[LC('« Désolé » ?', 390, 116, 4, 9), LC('jamais.', 1290, 120, s(68.22 - 67.32), 6, 'rouge')]}><Siffle x={440} y={860} e={1.3} d={-7} /></Ardoise>;

/* ───── découpage (secondes de début) ───── */
type Plan = {clair?: boolean; t: number; el: (d: number) => React.ReactNode; y?: number; sec?: boolean; sens?: number};
const PLANS: Plan[] = [
  {t: 0, el: (d) => <PlanDominos d={d} />, sec: true},
  {t: 1.26, el: (d) => <PageClients duree={d} clic={s(2.0 - 1.26)} tombe={s(2.25 - 1.26)} />, clair: true},
  {t: 2.86, el: (d) => <PageClients duree={d} vide z={[1.02, 1.09]} />, clair: true, sec: true},
  {t: 4.1, el: (d) => <PlanTrou d={d} />},
  {t: 5.28, el: (d) => <Suite noms={P('S5.28')} zoom={[1.05, 1.14]} vers={[0.55, 0.3]} duree={d} />, sens: -1},
  {t: 7.48, el: (d) => <PlanParle d={d} />},
  {t: 9.04, el: (d) => <PlanSQL d={d} />, sec: true},
  {t: 10.24, el: (d) => <PlanAnglais d={d} />, sens: -1},
  {t: 11.86, el: (d) => <PlanVerbe d={d} v="SELECT" k={s(12.78 - 11.86)} />},
  {t: 13.78, el: (d) => <PlanVerbe d={d} v="INSERT" k={s(14.55 - 13.78)} />},
  {t: 15.38, el: (d) => <PlanVerbe d={d} v="UPDATE" k={s(16.2 - 15.38)} />},
  {t: 17.16, el: (d) => <PlanVerbe d={d} v="DELETE" k={s(17.85 - 17.16)} />},
  {t: 19.0, el: (d) => <Suite noms={P('F19.0')} zoom={[1.06, 1.13]} vers={[0.55, 0.3]} duree={d} />, sens: -1},
  {t: 20.62, el: (d) => <PlanDelete d={d} />, sec: true},
  {t: 22.18, el: (d) => <PlanDelete d={d} trad />, sec: true},
  {t: 25.36, el: (d) => <PlanQui d={d} />, sens: -1},
  {t: 27.44, el: (d) => <PlanObeit d={d} />},
  {t: 28.68, el: (d) => <PlanTous d={d} />, sec: true},
  {t: 30.36, el: (d) => <Suite noms={P('O30.36')} zoom={[1.05, 1.12]} vers={[0.62, 0.3]} duree={d} />, sens: -1},
  {t: 31.42, el: (d) => <PlanWhere d={d} />, sec: true},
  {t: 32.6, el: (d) => <PlanWhere d={d} ou />, sec: true},
  {t: 33.56, el: (d) => <PlanCode d={d} />},
  {t: 36.78, el: (d) => <PlanSeul d={d} />, sens: -1},
  {t: 38.56, el: (d) => <PlanCoiffeur d={d} />},
  {t: 40.5, el: (d) => <PlanCoiffeur d={d} coupe />, sec: true},
  {t: 42.72, el: (d) => <Suite noms={P('I42.72', 'sos-02')} zoom={[1.1, 1.2]} vers={[0.3, 0.42]} duree={d} />, sens: -1},
  {t: 45.05, el: (d) => <Suite noms={P('F45.05')} zoom={[1.12, 1.16]} vers={[0.55, 0.3]} duree={d} />},
  {t: 45.88, el: (d) => <PlanPrix d={d} />, sec: true},
  {t: 48.62, el: (d) => <PlanMdp d={d} />, sens: -1},
  {t: 51.0, el: (d) => <Suite noms={P('F51.0')} zoom={[1.06, 1.12]} vers={[0.55, 0.3]} duree={d} />},
  {t: 52.18, el: (d) => <PlanRegarde d={d} />, sens: -1},
  {t: 53.86, el: (d) => <PlanSelect d={d} />},
  {t: 57.94, el: (d) => <Resultat duree={d} ok={s(61.16 - 57.94)} />, clair: true},
  {t: 62.16, el: (d) => <Resultat duree={d} mille />, clair: true, sec: true},
  {t: 63.2, el: (d) => <PlanOuf d={d} />},
  {t: 64.6, el: (d) => <PlanCopie d={d} />, sens: -1},
  {t: 67.32, el: (d) => <PlanSiffle d={d} />},
  {t: 69.4, el: (d) => <Commentaire duree={d} de={s(69.7 - 69.4)} envoi={s(70.75 - 69.4)} />, clair: true},
  {t: 71.42, el: (d) => <Suite noms={P('F71.42')} zoom={[1.08, 1.16]} vers={[0.55, 0.3]} duree={d} />, sens: -1},
];

/* ───── sons ───── */
const e = (t: number, son: string, vol: number, dur: number): Effet => ({f: s(t), son, vol, dur});
const effets: Effet[] = [
  e(0, 'craie', 0.42, 12), ...[0, 1, 2, 3, 4, 5].map((i) => e(0.22 + i * 0.133, 'pop', 0.3, 9)), e(1.24, 'whoosh', 0.22, 20), e(2.0, 'clic-bouton', 0.52, 14), ...[0, 1, 2, 3, 4].map((i) => e(2.3 + i * 0.067, 'pop', 0.24, 8)), e(2.88, 'buzzer-erreur', 0.36, 32), e(4.15, 'craie', 0.38, 14), e(4.5, 'pop', 0.34, 12), e(5.24, 'whoosh', 0.2, 20),
  e(7.5, 'craie', 0.34, 16), e(8.0, 'pop', 0.36, 12), e(9.04, 'craie', 0.42, 18), e(10.3, 'craie', 0.36, 30), e(11.86, 'craie', 0.4, 12), e(12.78, 'pop', 0.34, 10), e(13.78, 'craie', 0.4, 12), e(14.55, 'pop', 0.38, 12), e(15.38, 'craie', 0.4, 12), e(16.2, 'craie', 0.34, 12), e(17.16, 'craie', 0.4, 12), e(17.9, 'whoosh', 0.28, 18), e(18.96, 'whoosh', 0.2, 20),
  e(20.7, 'craie', 0.44, 26), e(23.08, 'craie', 0.38, 14), e(23.98, 'craie', 0.36, 22), e(25.4, 'craie', 0.4, 12), e(27.5, 'craie', 0.32, 12), e(27.66, 'pop', 0.36, 12), ...[0, 1, 2, 3, 4, 5].map((i) => e(28.8 + i * 0.1, 'pop', 0.3, 8)), e(29.3, 'buzzer-erreur', 0.32, 28),
  e(31.42, 'ding-bonne-reponse', 0.38, 40), e(31.46, 'craie', 0.4, 14), e(32.62, 'craie', 0.36, 12), e(33.6, 'craie', 0.4, 22), e(34.8, 'craie', 0.42, 28), e(36.78, 'pop', 0.3, 10), e(37.4, 'whoosh', 0.3, 18), e(38.6, 'craie', 0.38, 20), e(40.5, 'pop', 0.34, 12), e(41.3, 'gag-boing', 0.3, 30), e(42.68, 'whoosh', 0.2, 20), e(45.0, 'whoosh', 0.18, 18),
  e(45.9, 'craie', 0.4, 22), ...[0, 1, 2, 3].map((i) => e(46.88 + i * 0.133, 'pop', 0.32, 9)), e(47.54, 'buzzer-erreur', 0.26, 24), e(48.64, 'craie', 0.38, 14), ...[0, 1, 2, 3].map((i) => e(48.9 + i * 0.2, 'pop', 0.32, 9)), e(50.95, 'whoosh', 0.2, 20), e(52.2, 'craie', 0.38, 18), e(53.2, 'craie', 0.4, 12),
  e(54.5, 'craie', 0.42, 10), e(55.3, 'craie', 0.4, 18), e(56.6, 'pop', 0.36, 12), e(57.94, 'sparkle', 0.28, 30), e(60.18, 'pop', 0.3, 12), e(61.16, 'ding-bonne-reponse', 0.38, 28), e(62.16, 'buzzer-erreur', 0.36, 28), e(63.24, 'craie', 0.38, 12), e(64.8, 'craie', 0.38, 14), e(65.0, 'whoosh', 0.24, 20), e(67.36, 'craie', 0.36, 20), e(68.22, 'gag-boing', 0.24, 30),
  e(69.7, 'frappe-clavier', 0.42, 20), e(70.75, 'pop', 0.42, 14), e(71.38, 'whoosh', 0.2, 20),
];
/** Banque privée (outils/banque-sos.sh) : t, son, volume, durée */
const VRAIS: [number, string, number, number][] = [[0.1, 'impact', 0.36, 34], [2.86, 'vent', 0.4, 36], [20.72, 'impact', 0.3, 34], [28.72, 'impact', 0.36, 40], [40.55, 'ciseaux', 0.5, 14], [65.6, 'verrou', 0.5, 40]];
const CLES = ['supprimer', 'seul', 'zéro', 'mot', 'SQL', "l'anglais", 'Select', 'montre-moi', 'Insert', 'ajoute', 'Update', 'modifie', 'Delete', 'supprime', 'qui', 'obéi', 'tout', 'where', 'Où', 'sept', 'Coupez', 'prix', 'produits', 'passe', 'comptes', 'regarde', 'étoile', 'même', 'lignes', 'ligne', 'Mille', 'cents', 'sauver', 'sauvegarde', "s'excusera", 'commentaire', 'main'];
const ACCROCHE = [{t: 'ELLE VOULAIT SUPPRIMER', taille: 70}, {t: '1 CLIENT.', taille: 160}, {t: 'IL EN RESTE 0.', taille: 116, c: '#ffd84a'}];

export const Sos06: React.FC = () => {
  const f = useCurrentFrame();
  const i = Math.max(0, PLANS.findIndex((p, k) => f >= s(p.t) && (k === PLANS.length - 1 || f < s(PLANS[k + 1].t))));
  const chaud = estChaud(f);
  const dans = (a: number, b: number) => f >= s(a) && f < s(b);
  const alerte = dans(0, 1.26) || dans(2.86, 4.1) || dans(28.7, 30.36) || dans(45.88, 51.0) || dans(62.16, 63.2);
  const eclair = Math.max(...ECLAIRS.map((t) => (f >= s(t) ? Math.exp(-(f - s(t)) / 5) : 0)));
  return (
    <AbsoluteFill style={{background: '#07090d'}}>
      {PLANS.map((p, k) => {
        const a = s(p.t), b = k === PLANS.length - 1 ? DUREE_SOS_06 : s(PLANS[k + 1].t);
        const el = p.el(b - a);
        return <Sequence key={k} from={a} durationInFrames={b - a} premountFor={20}>{p.sec ? el : <Coupe sens={p.sens ?? 1}>{el}</Coupe>}</Sequence>;
      })}
      {chaud && <Rayons force={0.14} />}
      <Poussiere n={chaud ? 34 : 22} couleur={chaud ? '255,236,205' : '255,214,190'} />
      <Etalonnage ambiance={chaud ? 'repare' : 'panne'} pulse={chaud ? 0 : alerte ? 0.55 + 0.45 * Math.sin(f / 3.4) : 0.22} />
      {eclair > 0.02 && <AbsoluteFill style={{background: `rgba(255,226,160,${0.62 * eclair})`, mixBlendMode: 'screen'}} />}
      <Accroche lignes={ACCROCHE} fin={s(1.26)} />
      {PLANS[i].clair && <AbsoluteFill style={{background: PLANS[i].y ? 'linear-gradient(180deg, transparent 71.5%, rgba(22,18,34,.62) 76%, rgba(22,18,34,.8) 100%)' : 'linear-gradient(180deg, transparent 66%, rgba(22,18,34,.7) 71.5%, rgba(22,18,34,.86) 100%)'}} />}
      <SousTitresSOS mots={mots} cles={CLES} y={PLANS[i].y ?? 1360} />
      <Bande voix="videos/sos-06/voix.mp3" mots={mots} effets={effets} ambiance="ambiances/classe.mp3" volAmbiance={0.12} />
      <Audio src={staticFile('banque/musique.mp3')} volume={(k) => (mots.some((m) => k / 30 > m.s - 0.25 && k / 30 < m.e + 0.35) ? 0.036 : 0.062)} />
      {VRAIS.map(([t, son, vol, dur], k) => <Sequence key={k} from={s(t)} durationInFrames={dur}><Audio src={staticFile(`banque/${son}.mp3`)} volume={(q) => vol * Math.min(1, (dur - q) / 8)} /></Sequence>)}
    </AbsoluteFill>
  );
};
