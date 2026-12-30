import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame} from 'remotion';
import motsBruts from '../../../videos/sos-02/mots.json';
import coinsBureau from '../../../public/plans/bureau-repare.json';
import coinsLarge from '../../../public/plans/large-repare.json';
import coinsA from '../../../public/plans/sos-01/A00.json';
import coinsC from '../../../public/plans/sos-01/C00.json';
import coinsC1 from '../../../public/plans/sos-01/C01.json';
import coinsC2 from '../../../public/plans/sos-01/C02.json';
import {prog} from '../../lib/anim';
import {Bande, Effet} from '../../lib/son';
import type {Mot as MotVoix} from '../../ui/SousTitres';
import {Bout, Ligne, Tableau, TON, TraitCraie as T} from '../CraieTableau';
import {Cadre, Coins, Etalonnage, Image, Poussiere, Pt, Rayons, Surface} from '../Plan';
import {Accroche, SousTitresSOS} from '../Textes';
import {Coupe, nn, secoue} from '../sos-01/index';
import {CroissantCraie, Nadia} from '../sos-01/Dessins';
import {PageNadia} from '../sos-01/Ecrans';
import {PleinEcran} from '../sos-01/Interfaces';
import {Bonhomme, Boucle, Bulle, Horloge, Maison, Mot, Portable, Serveur, Tel, TelCherche, TelDedans, Tiroir, ToutLeMonde} from './Dessins';
import {BLEU, BRUN, Chat, EcranLocal, LienTouche, Mobile, PageErreur, Recharge, Tampon} from './Ecrans';
import poses from './poses.json';

/* sos#2 : Chez moi, ça marche. Calé sur la voix (secondes dans mots.json). */
const mots = (motsBruts as MotVoix[]).filter((m) => /[a-zà-ÿ0-9]/i.test(m.w)).map((m) => ({...m, w: m.w.replace(/^«\s*/, '').replace(/\s*»\.?$/, '')}));
export const DUREE_SOS_02 = 2172;
const s = (t: number) => Math.round(t * 30);
/* ambiance réparée (chaude) : le reste du temps, c'est la panne */
const CHAUD: [number, number][] = [[4.88, 6.97], [38.13, 52.88], [55.55, 99]];
const ECLAIRS = [38.13, 64.5];
const estChaud = (f: number) => CHAUD.some(([a, b]) => f >= s(a) && f < s(b));

/* ───── briques ───── */
export const Ardoise: React.FC<{lignes?: Ligne[]; chaud?: boolean; zoom?: [number, number]; vers?: Pt; duree: number; dx?: number; children?: React.ReactNode; dessus?: React.ReactNode}> = ({lignes = [], chaud, zoom = [1, 1.05], vers = [0.45, 0.4], duree, dx = 0, children, dessus}) => {
  const f = useCurrentFrame();
  return <Cadre zoom={interpolate(f, [0, duree], zoom)} vers={vers} dx={dx}><Image src={chaud ? 'tableau-repare' : 'tableau-panne'} />{dessus}<Tableau lignes={lignes} l={1080} h={1920}>{children}</Tableau></Cadre>;
};
/** Suite de poses (12 par seconde) prises dans la bibliothèque */
export const Suite: React.FC<{noms: string[]; zoom: [number, number]; vers: Pt; duree: number; punch?: number}> = ({noms, zoom, vers, duree, punch}) => {
  const f = useCurrentFrame();
  const nom = noms[Math.min(noms.length - 1, Math.floor(f / 2.5))];
  const z = interpolate(f, [0, duree], zoom, {easing: Easing.out(Easing.quad)}) * (punch === undefined ? 1 : 1 + 0.1 * prog(f, punch, 5));
  return <Cadre zoom={z} vers={vers}>{[...new Set(noms)].map((x) => <div key={x} style={{opacity: x === nom ? 1 : 0}}><Image src={x} /></div>)}</Cadre>;
};
const P1 = (k: keyof typeof poses) => (poses[k] as string[]).map((x) => `sos-01/${x}`);
export const serie = (d: string, k: string, a: number, b: number) => Array.from({length: b - a + 1}, (_, i) => `${d}/${k}${nn(a + i)}`);
export const L = (x: number, y: number, taille: number, bouts: Bout[], debut: number, duree: number): Ligne => ({x, y, taille, bouts, debut, duree});
export const centre = (t: string, taille: number, cx = 486) => cx - (t.length * taille * 0.6) / 2;
export const LC = (t: string, y: number, taille: number, debut: number, duree: number, c?: Bout['c']): Ligne => L(centre(t, taille), y, taille, [{t, c}], debut, duree);
export type D = {d: number};

/* ───── 1. l'accroche ───── */
const VIBRE = [1, 2, 0, 2, 1, 0];
export const TelVrai: React.FC<{d: number; zoom: [number, number]; dy?: number; vib: (f: number) => boolean; children: React.ReactNode}> = ({d, zoom, dy = 0, vib, children}) => {
  const f = useCurrentFrame();
  const i = vib(f) ? VIBRE[Math.floor(f / 2) % 6] : 0;
  const c = ([coinsC, coinsC1, coinsC2] as Coins[])[i];
  return (
    <Cadre zoom={interpolate(f, [0, d], zoom, {easing: Easing.out(Easing.quad)})} vers={[0.45, 0.5]} dy={dy} dx={secoue(f, 0, 12)} rot={interpolate(f, [0, d], [-1.2, 0.4])}>
      {[0, 1, 2].map((k) => <div key={k} style={{opacity: k === i ? 1 : 0}}><Image src={`sos-01/C${nn(k)}`} /></div>)}
      <Surface coins={c.portable} l={1340} h={800}><div /></Surface><Surface coins={c.telephone} l={470} h={1000} rayon={58}>{children}</Surface>
    </Cadre>
  );
};
const Accroche1: React.FC<D> = ({d}) => {
  const f = useCurrentFrame();
  return <TelVrai d={d} zoom={[1.3, 1.4]} dy={230} vib={(k) => k < 16 || k > 24}><Chat f={f} lien msgs={[{t: ['Ça marche', 'pas'], d: -20}]} /></TelVrai>;
};
const PlanNadia: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.06, 1.14]} lignes={[LC('TA CLIENTE', 330, 130, -6, 8, 'jaune')]}><Nadia x={485} y={840} e={1.42} d={-22} /></Ardoise>;
const PlanBelle: React.FC<D> = ({d}) => {
  const f = useCurrentFrame();
  const c = coinsBureau as Coins;
  return <Cadre zoom={interpolate(f, [0, 8, d], [1.75, 1.5, 1.38], {easing: Easing.out(Easing.quad)})} vers={[0.47, 0.4]}><Image src="bureau-repare" /><Surface coins={c.portable} l={1340} h={800}><PageNadia /></Surface><Surface coins={c.telephone} l={470} h={1000} rayon={58}><Chat f={f} msgs={[{t: ['Ça marche', 'pas'], d: -9}, {t: ['???'], d: -9}]} /></Surface></Cadre>;
};

/* ───── 2. localhost ───── */
const PlanLien: React.FC<D> = ({d}) => {
  const k = s(10.24 - 9.06);
  return (
    <Ardoise duree={d} zoom={[1.0, 1.1]} vers={[0.5, 0.4]} lignes={[L(66, 640, 100, [{t: 'localhost', c: 'jaune'}, {t: ':3000'}], 1, 16)]}>
      <T d="M60 560C160 496 520 496 600 560C650 640 590 720 340 724C120 726 40 690 44 610C48 570 90 546 130 536" debut={k} duree={9} c="rouge" ep={12} />
      <T d="M330 1010L336 780M290 832L336 772L380 836" debut={k + 6} duree={8} c="rouge" ep={13} /><Mot x={330} y={1160} t="ICI" taille={150} d={k + 11} c="rouge" />
    </Ardoise>
  );
};
const PlanTon: React.FC<D> = ({d}) => {
  const k = s(12.5 - 10.95);
  const f = useCurrentFrame();
  return (
    <Ardoise duree={d} zoom={[1.0, 1.07]} lignes={[LC('localhost', 430, 150, 2, 12, 'jaune'), LC('= TON ordinateur', 1270, 86, k, 15)]}>
      <Portable x={470} y={960} e={0.92} d={14} regard={[0, f > k ? -9 : 0]} content /><Boucle x={470} y={960} e={0.92} d={k + 2} />
    </Ardoise>
  );
};
const PlanClicLocal: React.FC<D> = ({d}) => {
  const f = useCurrentFrame();
  return <Cadre zoom={interpolate(f, [0, d], [1.5, 1.66], {easing: Easing.out(Easing.quad)})} vers={[0.47, 0.38]}><Image src="sos-01/A00" /><Surface coins={(coinsA as Coins).portable} l={1340} h={800}><EcranLocal f={f} clic={s(14.72 - 14.12)} /></Surface><Surface coins={(coinsA as Coins).telephone} l={470} h={1000} rayon={58}><Chat f={f} msgs={[{t: ['Ça marche', 'pas'], d: -9}, {t: ['???'], d: -9}]} /></Surface></Cadre>;
};
const PlanSeParle: React.FC<D> = ({d}) => {
  const f = useCurrentFrame();
  const r = s(16.2 - 15.3), t = s(17.2 - 15.3);
  return (
    <Ardoise duree={d} zoom={[1.0, 1.08]}>
      <Portable x={480} y={1010} e={1.08} d={-6} vide={f >= t} regard={[f < r ? -12 : 12, 0]} content>{f >= t && <CroissantCraie x={0} y={0} e={1.5} d={t - 4} />}</Portable>
      <Bulle x={300} y={440} d={4} t={["T'as", 'le site ?']} l={450} queue="g" taille={72} /><Bulle x={720} y={650} d={r} t={['Oui !']} l={330} queue="d" taille={80} c="jaune" />
      <T d="M700 900L752 958L872 800" debut={t + 8} duree={6} c="vert" ep={26} />
    </Ardoise>
  );
};
const PlanNadiaClique: React.FC<D> = ({d}) => {
  const f = useCurrentFrame();
  const k = s(18.86 - 18.4), o = Math.max(0, Math.min(1, (f - k) / 12));
  return (
    <Ardoise duree={d} zoom={[1.02, 1.12]} vers={[0.45, 0.5]} lignes={[LC('NADIA', 370, 140, -4, 7, 'jaune')]}>
      <Tel x={485} y={860} e={1.32} d={-8}><Mot x={0} y={-40} t="localhost" taille={56} d={0} /><T d="M-150-14H150" debut={6} duree={4} ep={8} /></Tel>
      {f >= k && <circle cx={485} cy={800} r={30 + 200 * o} fill="none" stroke={TON.jaune} strokeWidth={16} opacity={1 - o} />}
    </Ardoise>
  );
};
const PlanCherche: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.0, 1.1]} vers={[0.45, 0.5]} lignes={[LC('SON téléphone', 370, 100, 0, 11, 'jaune')]}><TelCherche x={470} y={870} e={1.32} d={-6} /></Ardoise>;
const PlanDedans: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.0, 1.13]} vers={[0.45, 0.4]}><TelDedans x={485} y={780} e={1.36} d={-9} /></Ardoise>;

/* ───── 3. le rendez-vous ───── */
const PlanRdv: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.0, 1.06]}><Bonhomme x={230} y={1010} e={1.18} d={0} pull="jaune" /><Bonhomme x={730} y={1010} e={1.18} d={5} h={0.3} /><Bulle x={430} y={600} d={12} t={['Rendez-vous', 'chez moi !']} l={640} queue="g" taille={84} c="jaune" /></Ardoise>;
const PlanAttend: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.0, 1.06]}><Maison x={262} y={960} e={0.92} d={-4} nom="TOI" /><Maison x={708} y={960} e={0.92} d={4} nom="LUI" /><Horloge x={485} y={460} e={1.5} d={8} /></Ardoise>;

/* ───── 4. l'hébergeur ───── */
const PlanMonde: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.0, 1.06]} lignes={[LC('TOUT LE MONDE', 390, 104, 0, 12, 'jaune')]}><ToutLeMonde x={485} y={880} e={0.98} d={2} /></Ardoise>;
const PlanServeur: React.FC<D> = ({d}) => {
  const f = useCurrentFrame();
  const b = s(32.58 - 29.72);
  return (
    <Ardoise duree={d} zoom={f < b ? [1.0, 1.08] : [1.0, 1.05]} lignes={f < b ? [LC('24 h / 24', 390, 130, s(31.4 - 29.72), 9, 'jaune')] : []}>
      <Serveur x={f < b ? 420 : 485} y={f < b ? 860 : 990} e={f < b ? 1.14 : 0.82} d={0} cafe={f < b} />
      {f >= b && <><T d="M330 640V700M640 640V700" debut={b} duree={3} ep={10} /><T d="M90 420H880V640H90Z" debut={b} duree={8} c="vert" ep={12} /><Mot x={485} y={562} t="nadia-pain.fr" taille={92} d={b + 6} c="vert" /></>}
    </Ardoise>
  );
};
const PlanHebergeur: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.02, 1.12]} lignes={[LC('HÉBERGEUR', 420, 150, s(34.82 - 34.19), 8, 'jaune')]}><Serveur x={485} y={880} e={1.12} d={-60} /><T d="M110 470Q480 452 860 466" debut={s(35.2 - 34.19)} duree={6} c="jaune" ep={13} /></Ardoise>;
/** Schéma du script, à la verticale : ton PC → HÉBERGEUR → tout le monde */
const Schema: React.FC<{d: number; o: number; chaud?: boolean}> = ({d, o, chaud}) => {
  const f = useCurrentFrame();
  const g = f - o, p = prog(g, 26, 26), q = chaud ? prog(f, 5, 16) : 0;
  return (
    <Ardoise chaud={chaud} duree={d} zoom={chaud ? [1.06, 1.1] : [1.0, 1.06]} lignes={[
      LC('ton PC', 340, 92, o, 6), L(360, 520, 72, [{t: chaud ? 'DÉPLOYER' : '(publier)', c: chaud ? 'jaune' : 'blanc'}], chaud ? 0 : o + 16, 8),
      LC('HÉBERGEUR', 772, 108, o + 8, 8, 'jaune'), LC('nadia-pain.fr', 862, 76, o + 12, 9, 'vert'), LC('tout le monde', 1230, 92, chaud ? 2 : o + 40, 9),
    ]}>
      <T d="M250 380V610M206 562L250 616L294 562" debut={o + 14} duree={9} c="jaune" ep={14} /><T d="M250 900V1120M206 1072L250 1126L294 1072" debut={chaud ? -99 : o + 40} duree={9} c="jaune" ep={14} />
      <T d="M90 650H880V890H90Z" debut={o + 10} duree={8} ep={9} />
      {!chaud && p > 0 && p < 1 && <CroissantCraie x={250} y={370 + 260 * p} e={0.62} />}
      {chaud && q < 1 && <CroissantCraie x={250} y={880 + 250 * q} e={0.62} />}
      {chaud && [380, 520, 660].map((x, i) => <CroissantCraie key={x} x={x + 40} y={1060} e={0.5} d={12 + i * 4} />)}
    </Ardoise>
  );
};
const PlanEnLigne: React.FC<D> = ({d}) => <PleinEcran duree={d} fond="#fdf3e1" z={[1, 1.07]}><Mobile url="nadia-pain.fr" bandeau={BRUN} /></PleinEcran>;

/* ───── 5. deux sites ───── */
const PlanChange: React.FC<D> = ({d}) => {
  const f = useCurrentFrame();
  const k = s(43.68 - 43.4), v = prog(f, k, 7);
  const c = coinsBureau as Coins;
  return <Cadre zoom={interpolate(f, [0, d], [1.5, 1.64], {easing: Easing.out(Easing.quad)})} vers={[0.47, 0.38]}><Image src="bureau-repare" /><Surface coins={c.portable} l={1340} h={800}><PageNadia bandeau={BRUN} /><div style={{position: 'absolute', inset: 0, clipPath: `circle(${v * 120}% at 30% 8%)`}}><PageNadia bandeau={BLEU} /></div></Surface><Surface coins={c.telephone} l={470} h={1000} rayon={58}><div style={{width: 470, height: 1000, background: '#12151f'}} /></Surface></Cadre>;
};
const PlanBougePas: React.FC<D> = ({d}) => {
  return <PleinEcran duree={d} fond="#fdf3e1" z={[1.0, 1.03]} sens={-1}><Mobile url="nadia-pain.fr" bandeau={BRUN} /><Tampon t="RIEN" d={s(45.2 - 44.7)} x={486} y={1010} taille={190} /></PleinEcran>;
};
/** Les deux versions, accrochées au tableau */
const Feuille: React.FC<{y: number; d: number; bandeau: string; rot: number}> = ({y, d, bandeau, rot}) => {
  const f = useCurrentFrame();
  const p = prog(f, d, 7, Easing.out(Easing.back(1.5)));
  return p > 0 ? <div style={{position: 'absolute', left: 186, top: y, width: 600, height: 358, transform: `rotate(${rot}deg) scale(${p})`, boxShadow: '0 14px 34px rgba(0,0,0,.45)', background: '#fff', padding: 10, boxSizing: 'border-box'}}><div style={{width: 1340, height: 800, transform: 'scale(.4328)', transformOrigin: '0 0'}}><PageNadia bandeau={bandeau} /></div></div> : null;
};
const DeuxSites: React.FC<{d: number; a: number; b: number; fin?: boolean}> = ({d, a, b, fin}) => {
  const f = useCurrentFrame();
  return (
    <Ardoise chaud duree={d} zoom={fin ? [1.12, 1.2] : [1.0, 1.04]} vers={fin ? [0.45, 0.58] : [0.45, 0.4]} dessus={<>
      <Feuille y={410} d={a} bandeau={BLEU} rot={-1.5} /><Feuille y={924} d={b} bandeau={BRUN} rot={1.2} />{fin && <Tampon t="ANCIEN" d={s(51.75 - 51.13)} x={490} y={1130} taille={130} />}
    </>} lignes={fin ? [L(110, 370, 72, [{t: 'chez toi : '}, {t: 'NOUVEAU', c: 'vert'}], -99, 5), L(110, 884, 72, [{t: 'NADIA', c: 'jaune'}, {t: ' voit :'}], 2, 9)] : [
      L(110, 370, 72, [{t: 'LE TIEN ', c: 'jaune'}, {t: 'localhost'}], a, 10), L(110, 884, 72, [{t: 'PUBLIC ', c: 'jaune'}, {t: 'nadia-pain.fr'}], b, 12),
      ...(f < a ? [LC('2 SITES', 800, 200, 1, 7, 'jaune')] : []),
    ]} />
  );
};

/* ───── 6. « ça n'a pas changé » ───── */
const PlanPlainte: React.FC<D> = ({d}) => {
  const f = useCurrentFrame();
  const k = s(54.3 - 52.88);
  return <TelVrai d={d} zoom={[1.3, 1.46]} dy={110} vib={(q) => q < 10 || (q >= k && q < k + 16)}><Chat f={f} msgs={[{t: ['Coucou !'], d: 3}, {t: ["Ça n'a pas", 'changé !'], d: k}, {t: ['???'], d: k + 16}]} /></TelVrai>;
};
const PlanClasse: React.FC<D> = ({d}) => {
  const f = useCurrentFrame();
  const c = coinsLarge as Coins;
  return (
    <Cadre zoom={interpolate(f, [0, d], [1.16, 1.05], {easing: Easing.out(Easing.quad)})} vers={[0.45, 0.5]}>
      <Image src="large-repare" /><Surface coins={c.portable} l={1340} h={800}><PageNadia bandeau={BLEU} /></Surface>
      <Surface coins={c.ardoise} l={1650} h={1150} fusion="normal"><Tableau l={1650} h={1150} lignes={[L(560, 390, 230, [{t: '2', c: 'jaune'}], 0, 2), L(770, 370, 122, [{t: 'QUESTIONS'}], 3, 14)]}><T d="M560 450Q1000 436 1430 446" debut={14} duree={8} c="jaune" ep={12} /></Tableau></Surface>
    </Cadre>
  );
};
const PlanQ1: React.FC<D> = ({d}) => {
  const k = s(57.66 - 56.95);
  return <Ardoise chaud duree={d} zoom={[1.0, 1.07]} lignes={[LC('1', 520, 300, 0, 2, 'jaune'), LC("J'AI DÉPLOYÉ ?", 730, 104, 8, 14)]}><Portable x={230} y={1060} e={0.52} d={4} content /><Serveur x={760} y={1060} e={0.52} d={6} /><T d="M430 1060H590M548 1014L598 1060L548 1106" debut={k} duree={9} c="vert" ep={16} /></Ardoise>;
};
const PlanQ2: React.FC<D> = ({d}) => <Ardoise chaud duree={d} zoom={[1.0, 1.09]} vers={[0.45, 0.5]} lignes={[L(centre('2 LE CACHE ?', 112), 400, 112, [{t: '2', c: 'jaune'}, {t: ' LE CACHE ?'}], 0, 12)]}><Tiroir x={485} y={850} e={1.12} d={8} ouvre={s(60.5 - 58.83)} /></Ardoise>;

/* ───── 7. la vérité ───── */
const PlanBrouillon: React.FC<D> = ({d}) => {
  const f = useCurrentFrame();
  const c = coinsBureau as Coins;
  return <Cadre zoom={interpolate(f, [0, d], [1.42, 1.56], {easing: Easing.out(Easing.quad)})} vers={[0.47, 0.38]}><Image src="bureau-repare" /><Surface coins={c.portable} l={1340} h={800}><PageNadia bandeau={BLEU} /><Tampon t="BROUILLON" d={s(66.4 - 65.55)} x={670} y={420} taille={190} c="#c98a12" /></Surface><Surface coins={c.telephone} l={470} h={1000} rayon={58}><div style={{width: 470, height: 1000, background: '#12151f'}} /></Surface></Cadre>;
};
const PlanVerite: React.FC<D> = ({d}) => <Ardoise chaud duree={d} zoom={[1.0, 1.06]} lignes={[LC('CHEZ TOI', 430, 120, -99, 5), LC('= brouillon', 570, 100, -99, 5, 'jaune'), LC('EN LIGNE', 900, 120, 0, 8), LC('= la vérité', 1050, 100, s(68.0 - 67.3), 10, 'vert')]}><T d="M120 690Q480 676 850 688" debut={-99} ep={7} /><T d="M150 1100Q480 1084 830 1096" debut={s(68.5 - 67.3)} duree={7} c="vert" ep={13} /></Ardoise>;

/* ───── découpage (secondes de début) ───── */
type Plan = {clair?: boolean; t: number; el: (d: number) => React.ReactNode; y?: number; sec?: boolean; sens?: number};
const PLANS: Plan[] = [
  {t: 0, el: (d) => <Accroche1 d={d} />, clair: true, y: 1440, sec: true},
  {t: 1.17, el: (d) => <PlanNadia d={d} />, y: 1390},
  {t: 1.95, el: (d) => <LienTouche duree={d} tape={s(2.34 - 1.95)} />, clair: true, sens: -1},
  {t: 2.88, el: (d) => <PageErreur duree={d} />, clair: true, sec: true},
  {t: 4.88, el: (d) => <PlanBelle d={d} />, y: 1390},
  {t: 6.97, el: (d) => <Suite noms={P1('O6.97')} zoom={[1.05, 1.12]} vers={[0.62, 0.3]} duree={d} />},
  {t: 9.06, el: (d) => <PlanLien d={d} />},
  {t: 10.95, el: (d) => <PlanTon d={d} />, sec: true},
  {t: 14.12, el: (d) => <PlanClicLocal d={d} />, sens: -1, y: 1390},
  {t: 15.3, el: (d) => <PlanSeParle d={d} />},
  {t: 18.4, el: (d) => <PlanNadiaClique d={d} />, sens: -1},
  {t: 19.5, el: (d) => <PlanCherche d={d} />, sec: true},
  {t: 21.54, el: (d) => <PlanDedans d={d} />, sec: true},
  {t: 23.0, el: (d) => <PlanRdv d={d} />},
  {t: 25.2, el: (d) => <Suite noms={P1('S25.2')} zoom={[1.08, 1.14]} vers={[0.7, 0.28]} duree={d} />, sens: -1},
  {t: 26.07, el: (d) => <PlanAttend d={d} />},
  {t: 28.2, el: (d) => <PlanMonde d={d} />, sens: -1},
  {t: 29.72, el: (d) => <PlanServeur d={d} />},
  {t: 34.19, el: (d) => <PlanHebergeur d={d} />, sec: true},
  {t: 35.8, el: (d) => <Schema d={d} o={0} />, sens: -1},
  {t: 38.13, el: (d) => <Schema d={d} o={-99} chaud />, sec: true},
  {t: 39.0, el: (d) => <PlanEnLigne d={d} />, clair: true},
  {t: 40.0, el: (d) => <Suite noms={serie('sos-02', 'I', 0, 38)} zoom={[1.1, 1.2]} vers={[0.3, 0.42]} duree={d} />, sens: -1},
  {t: 43.4, el: (d) => <PlanChange d={d} />, y: 1390},
  {t: 44.7, el: (d) => <PlanBougePas d={d} />, clair: true, sens: -1},
  {t: 46.14, el: (d) => <DeuxSites d={d} a={s(47.5 - 46.14)} b={s(48.24 - 46.14)} />},
  {t: 49.61, el: (d) => <Suite noms={P1('F49.61')} zoom={[1.04, 1.1]} vers={[0.55, 0.3]} duree={d} />, sens: -1},
  {t: 51.13, el: (d) => <DeuxSites d={d} a={-99} b={-99} fin />},
  {t: 52.88, el: (d) => <PlanPlainte d={d} />, clair: true, y: 1440, sec: true},
  {t: 55.55, el: (d) => <PlanClasse d={d} />, y: 1390},
  {t: 56.95, el: (d) => <PlanQ1 d={d} />},
  {t: 58.83, el: (d) => <PlanQ2 d={d} />, sens: -1},
  {t: 62.76, el: (d) => <Recharge duree={d} touches={s(63.2 - 62.76)} vide={s(64.45 - 62.76)} />, clair: true},
  {t: 65.55, el: (d) => <PlanBrouillon d={d} />, y: 1390},
  {t: 67.3, el: (d) => <PlanVerite d={d} />, sec: true},
  {t: 69.1, el: (d) => <Suite noms={P1('F69.1')} zoom={[1.04, 1.12]} vers={[0.55, 0.3]} duree={d} punch={s(70.25 - 69.1)} />},
  {t: 71.0, el: (d) => <Suite noms={serie('sos-01', 'G', 0, 17)} zoom={[1.04, 1.14]} vers={[0.45, 0.4]} duree={d} />, sens: -1},
];

/* ───── sons (effets autour de 40 %) ───── */
const e = (t: number, son: string, vol: number, dur: number): Effet => ({f: s(t), son, vol, dur});
const effets: Effet[] = [
  e(0, 'vibration', 0.5, 17), e(0, 'notification', 0.4, 30), e(1.12, 'whoosh', 0.26, 22), e(1.9, 'whoosh', 0.22, 20), e(2.33, 'clic-bouton', 0.5, 16), e(2.9, 'buzzer-erreur', 0.32, 34),
  e(4.9, 'sparkle', 0.36, 45), e(6.92, 'whoosh', 0.22, 22), e(9.08, 'craie', 0.4, 22), e(10.25, 'craie', 0.42, 20), e(11.0, 'craie', 0.4, 26), e(12.5, 'craie', 0.42, 24), e(14.72, 'clic-bouton', 0.5, 16), e(14.84, 'pop', 0.3, 16),
  e(15.45, 'craie', 0.36, 20), e(16.2, 'pop', 0.4, 16), e(17.45, 'ding-bonne-reponse', 0.28, 40), e(18.4, 'whoosh', 0.2, 20), e(18.86, 'clic-bouton', 0.45, 16), e(19.55, 'craie', 0.36, 20), e(21.5, 'whoosh', 0.28, 26), e(22.1, 'gag-boing', 0.28, 30),
  e(23.05, 'craie', 0.38, 34), e(25.15, 'whoosh', 0.2, 20), e(26.1, 'craie', 0.38, 24), e(26.6, 'compteur', 0.16, 40), e(28.25, 'craie', 0.36, 14), ...[0, 1, 2, 3, 4, 5].map((i) => e(28.46 + i * 0.133, 'pop', 0.2, 8)),
  e(29.75, 'craie', 0.4, 28), e(31.4, 'craie', 0.38, 12), e(32.6, 'craie', 0.4, 24), e(34.82, 'craie', 0.42, 14), e(35.8, 'craie', 0.38, 26), e(36.65, 'whoosh', 0.24, 28), e(38.1, 'ding-bonne-reponse', 0.42, 60), e(38.2, 'sparkle', 0.32, 45), e(38.98, 'whoosh', 0.2, 20),
  e(39.95, 'whoosh', 0.2, 20), e(43.4, 'clic-bouton', 0.42, 14), e(43.68, 'sparkle', 0.24, 26), e(44.65, 'whoosh', 0.2, 20), e(45.2, 'gag-boing', 0.32, 32), e(46.18, 'craie', 0.38, 16), e(47.5, 'carte', 0.4, 20), e(48.24, 'carte', 0.4, 20), e(49.55, 'whoosh', 0.2, 20), e(51.15, 'craie', 0.34, 14), e(51.78, 'pop', 0.44, 18),
  e(52.9, 'vibration', 0.42, 12), e(52.95, 'notification', 0.36, 28), e(54.3, 'vibration', 0.42, 17), e(54.3, 'buzzer-erreur', 0.24, 28), e(54.85, 'pop', 0.36, 14), e(55.6, 'craie', 0.36, 24), e(57.0, 'craie', 0.38, 30), e(58.85, 'craie', 0.38, 34), e(60.5, 'whoosh', 0.24, 20), e(60.65, 'craie', 0.38, 18),
  e(63.35, 'frappe-clavier', 0.42, 14), e(63.5, 'whoosh', 0.2, 30), e(64.48, 'ding-bonne-reponse', 0.4, 55), e(65.5, 'whoosh', 0.2, 20), e(66.4, 'pop', 0.42, 18), e(67.32, 'craie', 0.4, 12), e(68.0, 'craie', 0.42, 22), e(69.05, 'whoosh', 0.2, 20), e(70.95, 'whoosh', 0.2, 20),
];
const CLES = ['cliente', 'inaccessible', 'magnifique', 'lien', 'localhost', 'ordinateur-ci', 'ordinateur', 'lui-même', 'trouve', 'téléphone', 'rendez-vous', "l'adresse", "t'attend", 'monde', 'jamais', 'publique', 'hébergeur', 'déployer', 'couleur', 'rien', 'deux', 'tien', 'public', "l'ancien", 'changé', 'questions', 'déployé', 'mémoire', 'recharger', 'cache', 'brouillon', 'vérité', 'honnête', 'Nadia'];
const ACCROCHE = [{t: 'TU AS ENVOYÉ', taille: 132}, {t: 'CE LIEN', taille: 160, c: '#ffd84a'}, {t: 'À TA CLIENTE ?', taille: 122}];

export const Sos02: React.FC = () => {
  const f = useCurrentFrame();
  const i = PLANS.findIndex((p, k) => f >= s(p.t) && (k === PLANS.length - 1 || f < s(PLANS[k + 1].t)));
  const chaud = estChaud(f);
  const alerte = f < s(1.17) || (f >= s(2.88) && f < s(4.88)) || (f >= s(52.88) && f < s(55.55));
  const eclair = Math.max(...ECLAIRS.map((t) => (f >= s(t) ? Math.exp(-(f - s(t)) / 5) : 0)));
  const rien = f >= s(45.2) && f < s(46.14) ? 0.5 : 0;
  return (
    <AbsoluteFill style={{background: '#07090d'}}>
      {PLANS.map((p, k) => {
        const a = s(p.t), b = k === PLANS.length - 1 ? DUREE_SOS_02 : s(PLANS[k + 1].t);
        const el = p.el(b - a);
        return <Sequence key={k} from={a} durationInFrames={b - a} premountFor={20}>{p.sec ? el : <Coupe sens={p.sens ?? 1}>{el}</Coupe>}</Sequence>;
      })}
      {chaud && <Rayons force={0.14} />}
      <Poussiere n={chaud ? 34 : 22} couleur={chaud ? '255,236,205' : '255,214,190'} />
      <Etalonnage ambiance={chaud ? 'repare' : 'panne'} pulse={chaud ? rien : alerte ? 0.55 + 0.45 * Math.sin(f / 3.4) : 0.22} />
      {eclair > 0.02 && <AbsoluteFill style={{background: `rgba(255,226,160,${0.62 * eclair})`, mixBlendMode: 'screen'}} />}
      <Accroche lignes={ACCROCHE} fin={s(1.17)} />
      {PLANS[Math.max(0, i)].clair && <AbsoluteFill style={{background: PLANS[i].y ? 'linear-gradient(180deg, transparent 71.5%, rgba(22,18,34,.62) 76%, rgba(22,18,34,.8) 100%)' : 'linear-gradient(180deg, transparent 66%, rgba(22,18,34,.7) 71.5%, rgba(22,18,34,.86) 100%)'}} />}
      <SousTitresSOS mots={mots} cles={CLES} y={PLANS[Math.max(0, i)].y ?? 1360} />
      <Bande voix="videos/sos-02/voix.mp3" mots={mots} effets={effets} ambiance="ambiances/classe.mp3" musique="musiques/tech-leger.mp3" volAmbiance={0.12} volMusique={0.09} />
    </AbsoluteFill>
  );
};
