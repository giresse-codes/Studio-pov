import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import motsBruts from '../../../videos/sos-03/mots.json';
import coinsLarge from '../../../public/plans/large-repare.json';
import coinsA from '../../../public/plans/sos-01/A00.json';
import {prog} from '../../lib/anim';
import {Bande, Effet} from '../../lib/son';
import type {Mot as MotVoix} from '../../ui/SousTitres';
import {Tableau, TON, TraitCraie as T, Ligne} from '../CraieTableau';
import {Cadre, Coins, Etalonnage, Image, Poussiere, Rayons, Surface} from '../Plan';
import {Accroche, SousTitresSOS} from '../Textes';
import {Boutique, CroissantCraie} from '../sos-01/Dessins';
import {Coupe} from '../sos-01/index';
import {PageNadia} from '../sos-01/Ecrans';
import {ClicDroit, Discussion} from '../sos-01/Interfaces';
import {Bonhomme, Bulle, Horloge, Mot, Portable, Serveur} from '../sos-02/Dessins';
import {Ardoise, centre, D, L, LC, Suite, TelVrai} from '../sos-02/Episode';
import {Boulanger, Cadenas, Devin, Dodo, Etagere, Flammes, Fumee, G, Journal, Loupe, PainCraie, PorteSur, Ticket, Toque} from './Dessins';
import {Adresse, ChatCapture, Fouille, Logs, PageCode, Reseau, URL} from './Ecrans';
import poses from './poses.json';

/* sos#3 : 404 ou 500 ? Calé sur la voix (secondes dans mots.json). */
export const DUREE_SOS_03 = 2331;
const s = (t: number) => Math.round(t * 30);
/** Sous-titres : les codes dits en toutes lettres s'affichent en chiffres */
const CODES: [string, string][] = [['quatre cent quatre', '404'], ['quatre cent trois', '403'], ['deux cents', '200'], ['cinq cents', '500']];
const mots = (() => {
  const net = (w: string) => w.toLowerCase().replace(/[^a-zà-ÿ0-9' -]/g, '');
  const m = (motsBruts as MotVoix[]).filter((x) => /[a-zà-ÿ0-9]/i.test(x.w)).map((x) => ({...x, w: x.w.replace(/^«\s*/, '').replace(/\s*»\.?$/, '')}));
  const r: MotVoix[] = [];
  for (let i = 0; i < m.length; ) {
    const c = CODES.find(([t]) => t.split(' ').every((w, k) => m[i + k] && net(m[i + k].w) === w));
    const n = c ? c[0].split(' ').length : 1;
    r.push(c ? {...m[i], w: c[1] + (m[i + n]?.w === 'ou' ? '' : ' :'), e: m[i + n - 1].e} : m[i]);
    i += n;
  }
  return r;
})();
const CHAUD: [number, number][] = [[26.0, 29.15], [51.12, 99]];
const ECLAIRS = [26.0, 51.12];
const estChaud = (f: number) => CHAUD.some(([a, b]) => f >= s(a) && f < s(b));
const P = (k: keyof typeof poses) => (poses[k] as string[]).map((x) => `sos-01/${x}`);

/* ───── 1. l'accroche ───── */
const PlanPortes: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.03, 1.1]} vers={[0.45, 0.55]}><PorteSur x={262} y={1040} e={0.8} quoi="mur" n="404" /><PorteSur x={712} y={1040} e={0.8} quoi="feu" n="500" sens={-1} /></Ardoise>;
const PlanDeuxHeures: React.FC<D> = ({d}) => {
  const f = useCurrentFrame();
  return <Ardoise duree={d} zoom={[1.0, 1.08]} lignes={[LC('2 HEURES', 380, 140, s(1.44 - 1.2), 7, 'jaune')]}><Horloge x={486} y={590} e={1.5} d={-12} /><Bonhomme x={420} y={960} e={1.3} d={-14} h={-0.7} /><Loupe x={650 + 26 * Math.sin(f / 5)} y={1010 + 14 * Math.sin(f / 3)} e={1.3} /></Ardoise>;
};
/** Il inspecte la page à la loupe ; derrière lui, le serveur brûle */
const PlanMauvais: React.FC<D> = ({d}) => {
  const f = useCurrentFrame();
  return (
    <Ardoise duree={d} zoom={[1.0, 1.07]} lignes={[LC('MAUVAIS ENDROIT', 360, 94, 0, 9, 'rouge')]}>
      <T d="M70 620H330V980H70ZM70 690H330M110 760H290M110 820H290M110 880H220" debut={-20} ep={9} /><Bonhomme x={440} y={900} e={0.95} d={-20} h={0.2} /><Loupe x={270 + 20 * Math.sin(f / 4)} y={850} e={0.95} />
      <Serveur x={760} y={990} e={0.62} d={-40} /><Flammes x={760} y={800} l={250} h={250} n={3} /><Flammes x={760} y={1220} l={290} h={130} n={4} />
    </Ardoise>
  );
};
const PlanNumero: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.0, 1.14]} vers={[0.45, 0.45]}><Ticket x={486} y={760} e={1.42} d={0} rot={-3} n="500" dn={s(5.06 - 3.74)} /></Ardoise>;

/* ───── 2. la capture ───── */
const PlanCapture: React.FC<D> = ({d}) => {
  const f = useCurrentFrame();
  return <TelVrai d={d} zoom={[1.32, 1.42]} dy={90} vib={(k) => k < 14}><ChatCapture f={f} arrive={3} suite={s(8.1 - 6.74)} /></TelVrai>;
};
const PlanPret: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.0, 1.06]}><Boutique x={486} y={820} e={1.22} d={-3} /><Mot x={486} y={560} t="NADIA" taille={150} d={6} c="jaune" /><CroissantCraie x={320} y={1040} e={0.8} d={12} /></Ardoise>;

/* ───── 3. la commande ───── */
const PlanOuvre: React.FC<D> = ({d}) => {
  const f = useCurrentFrame();
  const c = coinsA as Coins;
  return <Cadre zoom={interpolate(f, [0, d], [1.5, 1.62], {easing: Easing.out(Easing.quad)})} vers={[0.47, 0.38]}><Image src="sos-01/A00" /><Surface coins={c.portable} l={1340} h={800}><Adresse f={f} a={d - 10} /></Surface><Surface coins={c.telephone} l={470} h={1000} rayon={58}><div style={{width: 470, height: 1000, background: '#12151f'}} /></Surface></Cadre>;
};
const Comptoir: React.FC<{d: number; tn?: number}> = ({d}) => <><Serveur x={730} y={950} e={0.88} d={d} /><Toque x={730} y={734} e={1.3} d={d + 6} /></>;
const PlanCommande: React.FC<D> = ({d}) => {
  const p = prog(useCurrentFrame(), s(21.76 - 20.75), 22, Easing.inOut(Easing.cubic));
  return (
    <Ardoise duree={d} zoom={[1.0, 1.06]} lignes={[L(40, 740, 72, [{t: 'NAVIGATEUR'}], 0, 10), L(582, 340, 72, [{t: 'SERVEUR', c: 'jaune'}], s(22.1 - 20.75), 8)]}>
      <Portable x={250} y={960} e={0.62} d={-4} content regard={[10, 0]} /><Comptoir d={2} />
      <Ticket x={260 + 440 * p} y={540 - 60 * Math.sin(p * Math.PI) + 400 * p} e={0.46 - 0.1 * p} rot={-8 + 16 * p} titre="1 croissant" d={s(21.34 - 20.75) - 6} n="GET" tn={170} dn={s(21.5 - 20.75)} c="jaune" />
    </Ardoise>
  );
};
const PlanRepond: React.FC<D> = ({d}) => {
  const f = useCurrentFrame();
  const k = s(25.08 - 23.2), n = ['200', '404', '403', '500'][Math.floor(f / 4) % 4];
  return <Ardoise duree={d} zoom={[1.0, 1.1]} vers={[0.45, 0.4]} lignes={[LC('TOUJOURS', 370, 130, s(24.18 - 23.2), 9, 'jaune')]}><Ticket x={486} y={820} e={1.36} d={-6} titre="RÉPONSE" n={f < k ? n : '???'} dn={-99} c={f < k && n === '200' ? 'vert' : f < k ? 'rouge' : 'jaune'} rot={2 * Math.sin(f / 5)} /></Ardoise>;
};

/* ───── 4. les quatre numéros ───── */
const gros = (n: string, c: 'vert' | 'rouge', t?: string, dt = 0, tt = 76): Ligne[] => [LC(n, 470, 260, -4, 6, c), ...(t ? [LC(t, 590, tt, dt, Math.round(t.length * 0.7))] : [])];
const Plan200: React.FC<D> = ({d}) => <Ardoise chaud duree={d} zoom={[1.0, 1.07]} lignes={gros('200', 'vert')}><Boulanger x={300} y={980} e={1.22} d={-8} bras="tend" /><PainCraie x={740} y={1120} e={1.15} d={s(26.9 - 26)} rot={-8} /><Bulle x={660} y={700} d={s(26.72 - 26)} t={['Voilà', 'votre pain !']} l={500} taille={62} queue="g" c="jaune" /></Ardoise>;
const Plan200b: React.FC<D> = ({d}) => {
  const f = useCurrentFrame(), c = coinsLarge as Coins;
  return <Cadre zoom={interpolate(f, [0, d], [1.12, 1.2])} vers={[0.45, 0.35]}><Image src="large-repare" /><Surface coins={c.portable} l={1340} h={800}><PageNadia /></Surface><Surface coins={c.ardoise} l={1650} h={1150} fusion="normal"><Tableau l={1650} h={1150} lignes={[L(700, 420, 300, [{t: '200', c: 'vert'}], -99, 1), L(570, 580, 112, [{t: 'tout va bien'}], 0, 10)]} /></Surface></Cadre>;
};
const Plan404: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.0, 1.07]} lignes={gros('404', 'rouge')}><Etagere x={730} y={1050} e={0.95} d={-6} /><Boulanger x={300} y={1040} e={1.02} d={-10} h={-0.8} bras="hausse" /><Bulle x={430} y={680} d={s(30.06 - 29.15)} t={["On n'a pas ça ici."]} l={730} taille={62} queue="g" c="jaune" /></Ardoise>;
const PlanFausse: React.FC<D> = ({d}) => {
  const k = s(34.0 - 33.15);
  return (
    <Ardoise duree={d} zoom={[1.0, 1.08]} lignes={[LC(URL, 420, 88, -6, 5), LC('/croisant', 640, 146, -3, 9), LC('/croissant', 1010, 138, k + 4, 10, 'vert')]}>
      <T d="M130 680Q200 652 270 680T410 680T550 680T690 680T850 676" debut={s(33.7 - 33.15) - 2} duree={7} c="rouge" ep={15} /><T d="M486 740V850M440 806L486 856L532 806" debut={k} duree={6} c="vert" ep={14} /><CroissantCraie x={486} y={1190} e={1.05} d={k + 10} />
    </Ardoise>
  );
};
const Plan403: React.FC<D> = ({d}) => (
  <Ardoise duree={d} zoom={[1.0, 1.08]} lignes={gros('403', 'rouge')}>
    <Boulanger x={225} y={1000} e={1.1} d={-6} h={-0.5} bras="croise" /><T d="M560 1240H920M600 1240C600 960 880 960 880 1240M740 1028V1000" debut={2} duree={10} ep={11} /><CroissantCraie x={740} y={1170} e={1.05} d={5} />
    <Bulle x={655} y={700} d={s(36.02 - 35.05)} t={["On l'a, mais…", 'pas pour vous.']} l={570} taille={62} queue="g" c="jaune" />
  </Ardoise>
);
const PlanCadenas: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.0, 1.12]} lignes={[LC("tu n'as pas", 400, 118, 0, 9), LC('le droit', 530, 118, 9, 8, 'rouge')]}><CroissantCraie x={486} y={860} e={3.5} d={-12} /><Cadenas x={486} y={1060} e={0.95} d={-4} ferme={s(38.66 - 38.23)} /></Ardoise>;
const Plan500: React.FC<D> = ({d}) => {
  const f = useCurrentFrame();
  const k = s(40.9 - 39.42), t = Math.max(0, Math.min(1, (f - k) / 8)), chute = t * t;
  const ko = f >= k + 3;
  return (
    <Ardoise duree={d} zoom={[1.0, 1.08]} vers={[0.45, 0.6]} lignes={gros('500', 'rouge')}>
      <T d="M600 1270V830H900V1270ZM640 980H860V1180H640ZM660 900H690M740 900H770M820 900H850" debut={-8} duree={8} ep={11} /><Flammes x={750} y={1176} l={210} h={170} n={3} /><Flammes x={750} y={826} l={290} h={260} n={4} /><Fumee x={600} y={760} d={0} />
      <g transform={`rotate(${-88 * chute} 420 1192)`}><Boulanger x={500 - 90 * (1 - chute)} y={980} e={0.85} d={-10} h={-1} ko={ko} sansToque={ko} /></g>
      {ko && <G x={40} y={1360} e={0.75} rot={24}><Toque x={0} y={0} d={-20} /></G>}
      {ko && [0, 1, 2].map((i) => <G key={i} x={215 + 80 * Math.cos(f / 5 + i * 2.1)} y={985 + 24 * Math.sin(f / 5 + i * 2.1)}><path d="M0-22L7-7 23-6 11 5 15 21 0 12-15 21-11 5-23-6-7-7Z" fill={TON.jaune} /></G>)}
    </Ardoise>
  );
};
const PlanBonne: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.0, 1.07]} lignes={[LC('TA COMMANDE', 370, 124, -6, 8)]}><Ticket x={486} y={810} e={1.3} d={-12} titre="1 croissant" /><T d="M330 830L440 950L690 690" debut={s(43.24 - 42.6)} duree={7} c="vert" ep={44} /></Ardoise>;
const PlanPlante: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.02, 1.14]} vers={[0.45, 0.5]} lignes={[LC('le serveur', 380, 118, -2, 8), LC('a planté', 510, 130, s(44.76 - 44.05), 7, 'rouge')]}>
  <T d="M250 640H722V1240H250ZM250 850H722M250 1000H722M250 1130H722" debut={-9} duree={8} ep={13} /><T d="M330 700L410 790M410 700L330 790M560 700L640 790M640 700L560 790" debut={-2} duree={6} c="rouge" ep={16} /><T d="M430 826Q486 790 542 826" debut={3} duree={3} ep={11} /><T d="M400 925H680M400 1065H680M400 1185H680" debut={0} duree={6} ep={9} />
  {[925, 1065, 1185].map((y) => <circle key={y} cx={320} cy={y} r={20} fill={TON.rouge} />)}<Flammes x={760} y={1240} l={250} h={420} n={3} /><Flammes x={230} y={1240} l={230} h={330} n={3} />
</Ardoise>;

/* ───── 5. la phrase à garder ───── */
const PlanRegle: React.FC<{d: number; cinq?: boolean}> = ({d, cinq}) => (
  <Ardoise duree={d} zoom={cinq ? [1.04, 1.12] : [1.0, 1.05]} vers={[0.45, cinq ? 0.6 : 0.3]} lignes={[
    L(80, 640, 380, [{t: '4', c: 'jaune'}], cinq ? -99 : -3, 3), L(360, 480, 74, [{t: '= la'}], cinq ? -99 : s(47.92 - 47.15) - 6, 4), L(360, 600, 114, [{t: 'commande', c: 'jaune'}], cinq ? -99 : s(47.92 - 47.15), 9),
    ...(cinq ? [L(80, 1150, 380, [{t: '5', c: 'rouge' as const}], -1, 3), L(360, 990, 74, [{t: '= la'}], s(49.6 - 48.88) - 6, 4), L(360, 1110, 114, [{t: 'cuisine', c: 'rouge' as const}], s(49.6 - 48.88), 8)] : []),
  ]}><T d="M80 740Q480 724 900 738" debut={cinq ? -99 : 14} duree={7} ep={8} />{!cinq && <><T d="M330 850H650V1230L610 1200L570 1230L530 1200L490 1230L450 1200L410 1230L370 1200L330 1230ZM390 930H590M390 1000H590M390 1070H520" debut={14} duree={10} ep={11} /></>}{cinq && <Flammes x={800} y={1290} l={250} h={150} n={4} d={s(49.8 - 48.88)} />}</Ardoise>
);
const PlanGarde: React.FC<D> = ({d}) => {
  const f = useCurrentFrame(), c = coinsLarge as Coins;
  return <Cadre zoom={interpolate(f, [0, d], [1.1, 1.18])} vers={[0.45, 0.35]}><Image src="large-repare" /><Surface coins={c.portable} l={1340} h={800}><PageNadia /></Surface><Surface coins={c.ardoise} l={1650} h={1150} fusion="normal"><Tableau l={1650} h={1150} lignes={[L(560, 380, 150, [{t: '4', c: 'jaune'}, {t: ' commande'}], -99, 1), L(560, 600, 150, [{t: '5', c: 'rouge'}, {t: ' cuisine'}], -99, 1)]} /></Surface></Cadre>;
};
const PlanDodo: React.FC<D> = ({d}) => <Ardoise chaud duree={d} zoom={[1.0, 1.06]}><Dodo x={486} y={930} e={1.14} d={-3} /></Ardoise>;

/* ───── 6. où regarder ───── */
const rang = (y: number, n: string, a: string, b: string, d: number, c: 'jaune' | 'rouge' | 'vert' = 'jaune'): Ligne[] => [L(62, y + 42, 150, [{t: n, c}], d, 4), L(366, y, 72, [{t: a}], d + 4, 8), L(366, y + 80, 72, [{t: b}], d + 9, 8)];
const PlanTable: React.FC<{d: number; cinq?: boolean}> = ({d, cinq}) => {
  const o = 61.95, a = s(63.28 - o), b = s(63.9 - o);
  return (
    <Ardoise chaud duree={d} zoom={cinq ? [1.02, 1.06] : [1.0, 1.04]} vers={cinq ? [0.45, 0.65] : [0.45, 0.4]} lignes={[
      ...rang(360, '404', "cette page", "n'existe pas", cinq ? -99 : 0), ...rang(600, '401', "tu n'es pas", 'connecté', cinq ? -99 : 12), ...rang(840, '403', "tu n'as pas", 'le droit', cinq ? -99 : 24),
      ...(cinq ? rang(1120, '500', 'le serveur', 'a planté', 0, 'rouge') : []),
    ]}>
      {!cinq && <><T d="M356 456Q600 470 890 452" debut={a} duree={6} c="vert" ep={13} /><T d="M356 696Q560 710 720 694" debut={b} duree={6} c="vert" ep={13} /></>}
      <T d="M62 985Q480 972 910 984" debut={cinq ? -99 : 34} duree={6} ep={7} />{cinq && <T d="M40 1030H925V1235H40Z" debut={s(65.42 - 64.7)} duree={9} c="rouge" ep={12} />}
    </Ardoise>
  );
};
const PlanTranquille: React.FC<D> = ({d}) => <Ardoise chaud duree={d} zoom={[1.0, 1.09]}><Portable x={486} y={960} e={1.12} d={-8} regard={[0, 6]} /><Bulle x={486} y={490} d={0} t={["J'ai rien", 'fait, moi !']} l={740} taille={92} queue="g" c="jaune" /></Ardoise>;
const PlanJournal: React.FC<D> = ({d}) => <Ardoise chaud duree={d} zoom={[1.0, 1.12]} vers={[0.45, 0.62]}><Journal x={486} y={790} e={1.5} d={-6} rot={-2} ecrit={s(68.0 - 67.48)} /></Ardoise>;
const PlanDevin: React.FC<D> = ({d}) => <Ardoise chaud duree={d} zoom={[1.0, 1.07]}><Devin x={486} y={870} e={1.22} d={-8} barre={s(73.8 - 73.2)} /></Ardoise>;

/* ───── 7. la question ───── */
const PlanQuestion: React.FC<D> = ({d}) => <Ardoise chaud duree={d} zoom={[1.0, 1.06]} vers={[0.45, 0.5]} lignes={[LC('OU', 850, 120, s(75.6 - 74.95), 2, 'jaune')]}><PorteSur x={230} y={880} e={0.86} quoi="mur" n="404" ouvre={0} /><PorteSur x={742} y={880} e={0.86} quoi="feu" n="500" sens={-1} ouvre={s(75.72 - 74.95)} /></Ardoise>;

/* ───── découpage (secondes de début) ───── */
type Plan = {clair?: boolean; t: number; el: (d: number) => React.ReactNode; y?: number; sec?: boolean; sens?: number};
const PLANS: Plan[] = [
  {t: 0, el: (d) => <PlanPortes d={d} />, sec: true, y: 1375},
  {t: 1.2, el: (d) => <PlanDeuxHeures d={d} />},
  {t: 2.4, el: (d) => <PlanMauvais d={d} />, sec: true},
  {t: 3.74, el: (d) => <PlanNumero d={d} />, sens: -1},
  {t: 6.74, el: (d) => <PlanCapture d={d} />, clair: true, y: 1440},
  {t: 8.92, el: (d) => <PageCode duree={d} code="500" titre="Erreur" url={URL} texte="Le serveur a rencontré un problème." />, clair: true, sec: true},
  {t: 10.52, el: (d) => <Fouille duree={d} boutons={s(11.68 - 10.52)} couleurs={s(12.3 - 10.52)} rien={s(13.14 - 10.52)} />, clair: true},
  {t: 14.05, el: (d) => <Suite noms={P('S14.05')} zoom={[1.06, 1.14]} vers={[0.6, 0.3]} duree={d} />, sens: -1},
  {t: 16.45, el: (d) => <PlanPret d={d} />},
  {t: 19.15, el: (d) => <PlanOuvre d={d} />, y: 1390},
  {t: 20.75, el: (d) => <PlanCommande d={d} />, sens: -1},
  {t: 23.2, el: (d) => <PlanRepond d={d} />, sec: true},
  {t: 26.0, el: (d) => <Plan200 d={d} />, sec: true},
  {t: 27.8, el: (d) => <Plan200b d={d} />},
  {t: 29.15, el: (d) => <Plan404 d={d} />, sec: true},
  {t: 31.54, el: (d) => <PageCode duree={d} code="404" titre="Oups !" url={`${URL}/croisant`} texte="Cette page n'existe pas." sens={1} />, clair: true},
  {t: 33.15, el: (d) => <PlanFausse d={d} />, sens: -1},
  {t: 35.05, el: (d) => <Plan403 d={d} />, sec: true},
  {t: 38.23, el: (d) => <PlanCadenas d={d} />},
  {t: 39.42, el: (d) => <Plan500 d={d} />, sec: true},
  {t: 42.6, el: (d) => <PlanBonne d={d} />, sens: -1},
  {t: 44.05, el: (d) => <PlanPlante d={d} />, sec: true},
  {t: 46.12, el: (d) => <Suite noms={P('L46.12')} zoom={[1.06, 1.12]} vers={[0.5, 0.55]} duree={d} />},
  {t: 47.15, el: (d) => <PlanRegle d={d} />, sens: -1},
  {t: 48.88, el: (d) => <PlanRegle d={d} cinq />, sec: true},
  {t: 51.12, el: (d) => <PlanGarde d={d} />, sec: true, y: 1390},
  {t: 52.1, el: (d) => <PlanDodo d={d} />},
  {t: 54.0, el: (d) => <Suite noms={P('F54.0')} zoom={[1.04, 1.12]} vers={[0.55, 0.3]} duree={d} />, sens: -1},
  {t: 55.42, el: (d) => <ClicDroit duree={d} url={URL} clic={s(55.8 - 55.42)} choix={s(56.3 - 55.42)} valide={s(56.85 - 55.42)} />, clair: true},
  {t: 57.08, el: (d) => <Reseau duree={d} onglet={s(57.54 - 57.08)} recharge={s(58.8 - 57.08)} />, clair: true, sec: true},
  {t: 60.2, el: (d) => <Reseau duree={d} onglet={-99} recharge={-99} zoom />, clair: true, sec: true},
  {t: 61.95, el: (d) => <PlanTable d={d} />},
  {t: 64.7, el: (d) => <PlanTable d={d} cinq />, sec: true},
  {t: 66.27, el: (d) => <PlanTranquille d={d} />, sens: -1},
  {t: 67.48, el: (d) => <PlanJournal d={d} />},
  {t: 69.33, el: (d) => <Logs duree={d} mot={s(69.9 - 69.33)} />, sec: true},
  {t: 70.8, el: (d) => <Discussion duree={d} bon texte="Erreur 500 sur /commande. Log : ECONNREFUSED, base.js:18" de={2} a={48} envoi={54} taille={86} cles={['500', 'ECONNREFUSED', 'base.js:18']} />},
  {t: 73.2, el: (d) => <PlanDevin d={d} />, sens: -1},
  {t: 74.95, el: (d) => <PlanQuestion d={d} />, sec: true},
  {t: 76.68, el: (d) => <Suite noms={P('F76.68')} zoom={[1.06, 1.16]} vers={[0.55, 0.3]} duree={d} />, sens: -1},
];

/* ───── sons ───── */
const e = (t: number, son: string, vol: number, dur: number): Effet => ({f: s(t), son, vol, dur});
const effets: Effet[] = [
  e(0, 'buzzer-erreur', 0.34, 26), e(1.15, 'whoosh', 0.24, 20), e(1.44, 'craie', 0.4, 12), e(1.3, 'compteur', 0.16, 30), e(2.42, 'craie', 0.36, 14), e(3.7, 'whoosh', 0.22, 20), e(5.06, 'pop', 0.42, 16), e(5.08, 'craie', 0.42, 14),
  e(6.76, 'vibration', 0.45, 14), e(6.86, 'notification', 0.42, 30), e(8.1, 'pop', 0.34, 14), e(8.94, 'buzzer-erreur', 0.34, 32), e(10.5, 'whoosh', 0.2, 20), e(11.68, 'clic-bouton', 0.44, 14), e(12.3, 'sparkle', 0.2, 22), e(13.14, 'gag-boing', 0.34, 32),
  e(14.0, 'whoosh', 0.2, 20), e(16.45, 'craie', 0.4, 34), e(19.25, 'frappe-clavier', 0.42, 36), e(20.75, 'craie', 0.38, 20), e(21.76, 'whoosh', 0.26, 24), e(23.2, 'compteur', 0.24, 54), e(25.08, 'pop', 0.4, 14),
  e(26.0, 'ding-bonne-reponse', 0.42, 55), e(26.7, 'craie', 0.38, 20), e(27.8, 'whoosh', 0.18, 18), e(29.18, 'buzzer-erreur', 0.26, 26), e(30.06, 'craie', 0.36, 18), e(31.5, 'whoosh', 0.2, 20), e(33.15, 'craie', 0.38, 34), e(34.0, 'craie', 0.38, 16),
  e(35.06, 'buzzer-erreur', 0.24, 26), e(36.0, 'craie', 0.36, 22), e(38.25, 'craie', 0.36, 12), e(41.2, 'gag-boing', 0.24, 28), e(42.55, 'whoosh', 0.2, 20), e(43.24, 'ding-bonne-reponse', 0.3, 38), e(44.76, 'craie', 0.4, 12),
  e(46.08, 'whoosh', 0.2, 20), e(47.15, 'craie', 0.42, 28), e(48.88, 'craie', 0.42, 30), e(51.12, 'ding-bonne-reponse', 0.4, 55), e(51.2, 'sparkle', 0.3, 45), e(52.1, 'craie', 0.34, 20), e(53.95, 'whoosh', 0.2, 20),
  e(55.8, 'clic-bouton', 0.46, 14), e(56.85, 'clic-bouton', 0.46, 14), e(57.08, 'whoosh', 0.22, 20), e(57.54, 'clic-bouton', 0.46, 14), e(58.8, 'clic-bouton', 0.42, 14), ...[0, 1, 2, 3, 4].map((i) => e(59.0 + i * 0.167, 'pop', 0.22, 8)), e(60.2, 'buzzer-erreur', 0.26, 28),
  e(61.95, 'craie', 0.4, 44), e(63.6, 'craie', 0.34, 24), e(64.7, 'craie', 0.42, 28), e(66.25, 'pop', 0.36, 14), e(67.5, 'craie', 0.36, 34), e(69.33, 'frappe-clavier', 0.32, 14), e(69.9, 'pop', 0.44, 16), e(70.85, 'frappe-clavier', 0.4, 46), e(72.6, 'notification', 0.26, 26),
  e(73.2, 'craie', 0.32, 14), e(73.8, 'craie', 0.42, 12), e(76.65, 'whoosh', 0.2, 20),
];
/** Banque privée (outils/banque-sos.sh) : t, son, volume, durée */
const VRAIS: [number, string, number, number][] = [[0, 'porte', 0.5, 36], [0, 'feu', 0.2, 36], [2.4, 'feu', 0.2, 40], [38.66, 'verrou', 0.55, 24], [39.42, 'feu', 0.26, 95], [41.16, 'impact', 0.4, 42], [44.05, 'feu', 0.24, 62], [49.8, 'feu', 0.16, 39], [74.95, 'porte', 0.45, 30], [75.72, 'feu', 0.2, 29]];
const CLES = ['deux', 'heures', 'endroit', 'numéro', 'Nadia', '500', '404', '403', '200', 'rien', 'boulangerie', 'commande', 'serveur', 'bien', "n'existe", 'fausse', 'droit', 'évanoui', 'cuisine', 'planté', 'phrase', 'nuits', 'numéros', 'Inspecter', 'Réseau', 'rouge', 'quatre', 'cinq', "l'adresse", 'connexion', 'tranquille', 'journal', 'logs', 'IA', 'deviner', 'lequel'];
const ACCROCHE = [{t: "404 : C'EST TOI.", taille: 112, c: '#ffd84a'}, {t: "500 : C'EST", taille: 130, c: '#ff8a7c'}, {t: 'LE SERVEUR.', taille: 130, c: '#ff8a7c'}];

export const Sos03: React.FC = () => {
  const f = useCurrentFrame();
  const i = Math.max(0, PLANS.findIndex((p, k) => f >= s(p.t) && (k === PLANS.length - 1 || f < s(PLANS[k + 1].t))));
  const chaud = estChaud(f);
  const dans = (a: number, b: number) => f >= s(a) && f < s(b);
  const alerte = dans(0, 1.2) || dans(8.92, 10.52) || dans(39.42, 42.6) || dans(44.05, 46.12);
  const eclair = Math.max(...ECLAIRS.map((t) => (f >= s(t) ? Math.exp(-(f - s(t)) / 5) : 0)));
  return (
    <AbsoluteFill style={{background: '#07090d'}}>
      {PLANS.map((p, k) => {
        const a = s(p.t), b = k === PLANS.length - 1 ? DUREE_SOS_03 : s(PLANS[k + 1].t);
        const el = p.el(b - a);
        return <Sequence key={k} from={a} durationInFrames={b - a} premountFor={20}>{p.sec ? el : <Coupe sens={p.sens ?? 1}>{el}</Coupe>}</Sequence>;
      })}
      {chaud && <Rayons force={0.14} />}
      <Poussiere n={chaud ? 34 : 22} couleur={chaud ? '255,236,205' : '255,214,190'} />
      <Etalonnage ambiance={chaud ? 'repare' : 'panne'} pulse={chaud ? 0 : alerte ? 0.55 + 0.45 * Math.sin(f / 3.4) : 0.22} />
      {eclair > 0.02 && <AbsoluteFill style={{background: `rgba(255,226,160,${0.62 * eclair})`, mixBlendMode: 'screen'}} />}
      <Accroche lignes={ACCROCHE} fin={s(1.2)} />
      {PLANS[i].clair && <AbsoluteFill style={{background: PLANS[i].y ? 'linear-gradient(180deg, transparent 71.5%, rgba(22,18,34,.62) 76%, rgba(22,18,34,.8) 100%)' : 'linear-gradient(180deg, transparent 66%, rgba(22,18,34,.7) 71.5%, rgba(22,18,34,.86) 100%)'}} />}
      <SousTitresSOS mots={mots} cles={CLES} y={PLANS[i].y ?? 1360} />
      <Bande voix="videos/sos-03/voix.mp3" mots={mots} effets={effets} ambiance="ambiances/classe.mp3" volAmbiance={0.12} />
      <Audio src={staticFile('banque/musique.mp3')} volume={(k) => (mots.some((m) => k / 30 > m.s - 0.25 && k / 30 < m.e + 0.35) ? 0.036 : 0.062)} />
      {VRAIS.map(([t, son, vol, dur], k) => <Sequence key={k} from={s(t)} durationInFrames={dur}><Audio src={staticFile(`banque/${son}.mp3`)} volume={(q) => vol * Math.min(1, (dur - q) / 8)} /></Sequence>)}
    </AbsoluteFill>
  );
};
