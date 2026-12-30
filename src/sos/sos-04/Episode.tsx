import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import motsBruts from '../../../videos/sos-04/mots.json';
import coinsBureau from '../../../public/plans/bureau-repare.json';
import coinsA from '../../../public/plans/sos-01/A00.json';
import coinsD from '../../../public/plans/sos-01/D00.json';
import {clamp, prog} from '../../lib/anim';
import {Bande, Effet} from '../../lib/son';
import type {Mot as MotVoix} from '../../ui/SousTitres';
import {Tableau, TON, TraitCraie as T} from '../CraieTableau';
import {Cadre, Coins, Etalonnage, Image, Poussiere, Rayons, Surface} from '../Plan';
import {Accroche, SousTitresSOS} from '../Textes';
import {Coupe} from '../sos-01/index';
import {Discussion, PleinEcran} from '../sos-01/Interfaces';
import {Bonhomme, Bulle, Mot, Serveur} from '../sos-02/Dessins';
import {BRUN, Mobile} from '../sos-02/Ecrans';
import {Ardoise, D, L, LC, Suite, TelVrai} from '../sos-02/Episode';
import {Boulanger, G, Loupe, Toque} from '../sos-03/Dessins';
import {Boite, Boulette, Classeur, Corbeille, Decor, Ecran, Enveloppe, Pansement, Tas, Vendeuse, Vitrine} from './Dessins';
import {BeauBouton, BoiteVide, Carte, Contact, ContactLarge, Etat, ReseauVide} from './Ecrans';
import poses from './poses.json';

/* sos#4 : Le message jamais arrivé. Calé sur la voix (secondes dans mots.json). */
export const DUREE_SOS_04 = 2279;
const s = (t: number) => Math.round(t * 30);
const mots = (() => {
  const m = (motsBruts as MotVoix[]).filter((x) => /[a-zà-ÿ0-9]/i.test(x.w)).map((x) => ({...x, w: x.w.replace(/^«\s*/, '').replace(/\s*»\.?$/, '')}));
  const i = m.findIndex((x, k) => /^deux$/i.test(x.w) && /^cents/i.test(m[k + 1]?.w ?? ''));
  return i < 0 ? m : [...m.slice(0, i), {...m[i], w: '200.', e: m[i + 1].e}, ...m.slice(i + 2)];
})();
const CHAUD: [number, number][] = [[11.44, 12.86], [37.55, 60.12], [61.25, 99]];
const ECLAIRS = [40.96];
const estChaud = (f: number) => CHAUD.some(([a, b]) => f >= s(a) && f < s(b));
const P = (k: keyof typeof poses, d = 'sos-01') => (poses[k] as string[]).map((x) => `${d}/${x}`);
const CoinsNoir: React.FC<{c: Coins}> = ({c}) => <Surface coins={c.telephone} l={470} h={1000} rayon={58}><div style={{width: 470, height: 1000, background: '#12151f'}} /></Surface>;

/* ───── 1. l'accroche ───── */
/** L'enveloppe quitte le formulaire, passe le bord et tombe */
const Chute: React.FC<{de: number}> = ({de}) => {
  const f = useCurrentFrame() - de;
  if (f < 0) return null;
  const u = f / 13, x = 440 + 250 * Math.min(u, 1.45), y = 880 - 190 * u + (u > 0.55 ? 520 * (u - 0.55) ** 2 : 0);
  return <Enveloppe x={x} y={y} e={0.95} rot={-8 + 46 * Math.max(0, u - 0.5)} o={clamp((1420 - y) / 120)} />;
};
const PlanChute: React.FC<D> = ({d}) => (
  <Ardoise duree={d} zoom={[1.03, 1.1]} vers={[0.45, 0.5]} dessus={<div style={{position: 'absolute', left: 50, top: 742, transform: 'scale(.5) rotate(-2deg)', transformOrigin: '0 0'}}><Carte etat="merci" h={820} /></div>}>
    <T d="M40 1180H596L574 1216L600 1250L576 1290L598 1334" ep={12} /><path d="M604 1170H912V1340H604Z" fill="#020504" opacity={0.92} /><T d="M1100 1180H916L936 1216L910 1250L934 1290L914 1334" ep={12} />
    <T d="M540 800Q650 700 730 760Q800 830 806 1010" debut={2} duree={16} c="jaune" ep={6} /><Chute de={-7} /><Chute de={16} />
  </Ardoise>
);
const Plan40: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.0, 1.06]} lignes={[LC('40', 610, 420, -4, 3, 'jaune')]}><Tas n={40} cadence={0.6} d={-5} /></Ardoise>;
const PlanSite: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.0, 1.07]}>{[0, 1, 2].map((i) => <Bonhomme key={i} x={180 + i * 305} y={1010} e={1.05} d={-10} pull={i === 1 ? 'jaune' : 'blanc'} />)}{[0, 1, 2].map((i) => <Bulle key={i} x={187 + i * 300} y={690 - (i % 2) * 110} d={2 + i * 6} t={['Merci !']} l={280} taille={58} queue={i === 2 ? 'd' : 'g'} c="vert" />)}</Ardoise>;
const PlanZero: React.FC<D> = ({d}) => {
  const f = useCurrentFrame();
  return <TelVrai d={d} zoom={[1.36, 1.5]} dy={130} vib={() => false}><BoiteVide f={f} /></TelVrai>;
};

/* ───── 2. le test ───── */
const Portable: React.FC<{d: number; chaud?: boolean; etat: Etat; depuis?: number; zoom: [number, number]}> = ({d, chaud, etat, depuis, zoom}) => {
  const f = useCurrentFrame(), c = (chaud ? coinsBureau : coinsA) as Coins;
  return <Cadre zoom={interpolate(f, [0, d], zoom, {easing: Easing.out(Easing.quad)})} vers={[0.47, 0.38]}><Image src={chaud ? 'bureau-repare' : 'sos-01/A00'} /><Surface coins={c.portable} l={1340} h={800}><ContactLarge etat={etat} depuis={depuis} /></Surface><CoinsNoir c={c} /></Cadre>;
};
const PlanVide: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.0, 1.08]} lignes={[LC('DERRIÈRE', 370, 130, -2, 8), LC('RIEN', 520, 150, s(17.22 - 16.88), 4, 'rouge')]}><Decor x={486} y={890} e={0.94} d={-4} /></Ardoise>;

/* ───── 3. deux mondes ───── */
const PlanClasse: React.FC<D> = ({d}) => {
  const f = useCurrentFrame(), i = Math.min(20, Math.floor(f / 2.5) + 2), c = coinsD as Coins;
  return <Cadre zoom={interpolate(f, [0, d], [1.03, 1.12])} vers={[0.44, 0.45]}>{Array.from({length: 21}, (_, k) => <div key={k} style={{opacity: k === i ? 1 : 0, filter: 'brightness(1.22)'}}><Image src={`sos-01/D${String(k).padStart(2, '0')}`} /></div>)}<Surface coins={c.ardoise} l={1650} h={1150} fusion="normal"><Tableau l={1650} h={1150} lignes={[L(520, 400, 260, [{t: '2', c: 'jaune'}], 4, 2), L(730, 390, 150, [{t: 'MONDES'}], 8, 9)]} /></Surface></Cadre>;
};
const PlanDevant: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.0, 1.08]} lignes={[LC('DEVANT', 400, 150, -2, 8, 'jaune')]}><Vitrine x={486} y={900} e={1.08} d={-4} brille /></Ardoise>;
const PlanVois: React.FC<D> = ({d}) => {
  const f = useCurrentFrame(), k = s(22.6 - 21.86), teintes = [BRUN, '#1f7f8c', '#6a4bb5', '#c23b6b'];
  return <PleinEcran duree={d} fond="#fdf3e1" z={[1, 1.06]}><Mobile url="nadia-pain.fr" bandeau={f < k ? BRUN : teintes[Math.min(3, 1 + Math.floor((f - k) / 6))]} />{f < k && [0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', boxSizing: 'border-box', left: 54 + i * 292, top: 896, width: 276, height: 360, borderRadius: 34, border: '11px solid #ffb52e', opacity: prog(f, 1 + i * 3, 3)}} />)}</PleinEcran>;
};
const PlanMot: React.FC<{d: number; back?: boolean}> = ({d, back}) => (
  <Ardoise duree={d} zoom={[1.0, 1.06]} lignes={[L(66, 540, 124, [{t: 'FRONT', c: 'jaune'}], back ? -99 : 2, 6), L(66, 640, 60, [{t: 'la vitrine'}], back ? -99 : 10, 8), ...(back ? [L(544, 540, 124, [{t: 'BACK', c: 'vert' as const}], 3, 5), L(544, 640, 60, [{t: 'la cuisine'}], 10, 8)] : [])]}>
    <T d="M486 400V1250" debut={-99} ep={9} /><Vitrine x={256} y={960} e={0.5} d={-40} />{back && <><Boulanger x={730} y={960} e={0.95} d={0} bras="croise" /></>}
    {!back && <Mot x={722} y={960} t="?" taille={340} d={12} />}
  </Ardoise>
);
const PlanCuisine: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.0, 1.08]} vers={[0.45, 0.55]} lignes={[LC('DERRIÈRE', 400, 140, -2, 7, 'vert')]}><T d="M540 1240V760H900V1240ZM590 930H850V1160H590ZM610 846H650M700 846H740M790 846H830" debut={-6} duree={8} ep={11} /><T d="M640 1100Q640 1030 720 1030T800 1100Z" debut={4} duree={6} c="jaune" ep={11} /><Boulanger x={290} y={990} e={1.18} d={-8} bras="tend" /></Ardoise>;
const PlanTrois: React.FC<D> = ({d}) => {
  const f = useCurrentFrame(), b = s(26.9 - 26.02), c = s(27.58 - 26.02), k = prog(f, b + 6, 5);
  return (
    <Ardoise duree={d} zoom={[1.0, 1.05]} lignes={[L(400, 480, 104, [{t: 'reçoit'}], 3, 6), L(400, 820, 104, [{t: 'vérifie'}], b, 6), L(400, 1160, 104, [{t: 'enregistre'}], c, 8)].map((l, i) => i === 2 ? {...l, taille: 84} : l)}>
      <Enveloppe x={220 - 260 * (1 - prog(f, 0, 8))} y={440} e={1.05} /><G x={210} y={770} e={1}>{f >= b && <><Loupe x={0} y={0} e={1.1} />{k > 0 && <T d="M-34 0L-8 28L38-28" debut={b + 6} duree={4} c="vert" ep={17} />}</>}</G><Classeur x={215} y={1120} e={0.72} d={c - 2} />
    </Ardoise>
  );
};

/* ───── 4. pas de cuisine ───── */
const PlanSuper: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.0, 1.1]} lignes={[LC('SUPER VITRINE', 390, 106, s(31.42 - 29.4), 10, 'jaune')]}><Vitrine x={486} y={900} e={1.12} d={-6} brille /></Ardoise>;
const PlanPasCuisine: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.02, 1.1]} lignes={[LC('PAS DE CUISINE', 390, 100, s(32.46 - 32.2), 10, 'rouge')]}><Decor x={486} y={870} e={0.98} d={-9} /></Ardoise>;
const PlanVendeuse: React.FC<{d: number; jette?: boolean}> = ({d, jette}) => {
  const f = useCurrentFrame(), k = s(36.1 - 35.7), p = prog(f, s(33.94 - 33.5), 14);
  return (
    <Ardoise duree={d} zoom={jette ? [1.06, 1.14] : [1.0, 1.05]} vers={[0.55, 0.55]} lignes={jette ? [] : [LC('1 commande', 400, 110, s(33.94 - 33.5), 8, 'jaune')]}>
      {jette ? <><Vendeuse x={310} y={880} e={1.3} d={-60} bras={f < k ? 1 : 0.2} /><Corbeille x={760} y={1180} e={0.95} d={-60} />{f < k && <G x={600} y={930} rot={6} e={0.75}><path d="M-70-95H70V95H-70Z" fill="#17352d" stroke={TON.jaune} strokeWidth={11} /><path d="M-40-50H40M-40 0H40M-40 50H10" stroke={TON.jaune} strokeWidth={9} /></G>}<Boulette a={[600, 930]} b={[760, 1070]} h={170} debut={k} duree={13} />{f > k + 13 && <Mot x={760} y={960} t="hop." taille={110} d={k + 13} c="rouge" />}</> : <>
        <Bonhomme x={190} y={910} e={1.0} d={-10} /><Vendeuse x={690} y={900} e={1.05} d={-10} bras={0} /><path d="M430 1030H920V1250H430Z" fill="#17352d" /><T d="M410 1030H930M440 1030V1250H910V1030" debut={-10} ep={12} />
        <G x={300 + 225 * p} y={962 - 90 * Math.sin(p * Math.PI)} e={0.62}><path d="M-70-95H70V95H-70Z" fill="#17352d" stroke={TON.jaune} strokeWidth={12} /><path d="M-40-50H40M-40 0H40M-40 50H10" stroke={TON.jaune} strokeWidth={10} /></G>
      </>}
    </Ardoise>
  );
};
const PlanJamais: React.FC<D> = ({d}) => <Ardoise chaud duree={d} zoom={[1.06, 1.16]} vers={[0.45, 0.45]} lignes={[LC('JAMAIS.', 640, 176, 0, 5, 'rouge')]}><Enveloppe x={486} y={960} e={1.9} rot={-6} /><T d="M250 760L724 1160" debut={4} duree={4} c="rouge" ep={30} /><T d="M724 760L250 1160" debut={8} duree={4} c="rouge" ep={30} /></Ardoise>;

/* ───── 5. le trajet complet ───── */
const Schema: React.FC<{d: number; fini?: boolean}> = ({d, fini}) => {
  const f = useCurrentFrame(), a = fini ? -99 : s(50.68 - 49.8), r = s(54.45 - 54.05), b = s(55.05 - 54.05), m = s(55.9 - 54.05);
  const p = prog(f, a + 6, 18, Easing.inOut(Easing.cubic)), q = prog(f, r + 3, 14, Easing.inOut(Easing.cubic));
  return (
    <Ardoise chaud duree={d} zoom={[1.0, 1.05]} lignes={[LC(fini ? '3. LA RÉPONSE' : '1. LA DEMANDE', 370, 100, -2, 9, 'jaune')]}>
      <Boite x={205} y={620} l={294} h={280} t="FRONT" s="vitrine" c="jaune" d={fini ? -99 : -5} /><Boite x={766} y={620} l={294} h={280} t="BACK" s="cuisine" c="vert" d={fini ? -99 : 2} taille={96} />
      <T d="M368 580H600M560 544L604 580L560 616" debut={a} duree={8} ep={13} /><Mot x={486} y={520} t="demande" taille={54} d={a + 2} />
      {!fini && <><Vitrine x={205} y={1090} e={0.38} d={-30} /><Boulanger x={766} y={1090} e={0.74} d={6} /></>}{!fini && p > 0 && <Enveloppe x={370 + 400 * p} y={800 + 60 * Math.sin(p * Math.PI) - 60 * p} e={0.8} />}
      {fini && <><T d="M604 700H372M412 664L368 700L412 736" debut={r} duree={8} c="jaune" ep={13} /><Mot x={486} y={790} t="réponse" taille={54} d={r + 2} c="jaune" />
        <T d="M766 772V930M726 892L766 934L806 892" debut={-99} ep={12} /><Enveloppe x={766} y={1040} e={0.85} /><Mot x={766} y={1180} t="e-mail" taille={62} d={-99} />
        {q > 0 && <><T d="M60 900H560V1040H60Z" debut={b - 4} duree={7} c="vert" ep={10} /><Mot x={310} y={994} t="C'est bon" taille={76} d={b} c="vert" /><T d="M60 1090H560V1230H60Z" debut={m - 4} duree={7} c="rouge" ep={10} /><Mot x={310} y={1184} t="Ça a raté" taille={76} d={m} c="rouge" /></>}</>}
    </Ardoise>
  );
};
const PlanTravail: React.FC<D> = ({d}) => {
  const f = useCurrentFrame(), k = s(53.42 - 51.9), p = prog(f, 4, 16, Easing.inOut(Easing.cubic)), q = prog(f, k, 14, Easing.out(Easing.cubic));
  return <Ardoise chaud duree={d} zoom={[1.0, 1.07]} lignes={[LC('2. LE TRAVAIL', 370, 100, -2, 9, 'jaune')]}><Serveur x={486} y={960} e={0.86} d={-40} /><Toque x={486} y={744} e={1.25} d={-20} />{p < 1 && <Enveloppe x={60 + 400 * p} y={980} e={0.85 - 0.35 * p} />}{q > 0 && <Enveloppe x={500 + 310 * q} y={980 - 60 * q} e={0.45 + 0.45 * q} c="vert" />}{q > 0.8 && <Mot x={810} y={1090} t="e-mail" taille={62} d={k + 9} c="vert" />}</Ardoise>;
};
const PlanPasAvant: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.04, 1.14]} vers={[0.45, 0.42]} lignes={[LC('MERCI', 640, 230, -99, 1, 'vert'), LC('PAS AVANT.', 1010, 122, 1, 7, 'rouge')]}><T d="M90 700L880 470" debut={0} duree={5} c="rouge" ep={34} /></Ardoise>;

/* ───── 6. planter ou mentir ───── */
const PlanPlante: React.FC<D> = ({d}) => <Ardoise duree={d} chaud zoom={[1.0, 1.07]} lignes={[LC('IL PLANTE', 420, 140, 2, 8, 'rouge'), LC('tu répares', 1240, 104, s(69.06 - 68.1), 8, 'vert')]}><Ecran x={486} y={800} e={1.12} type="casse" d={-6} /><Pansement x={690} y={690} e={1.1} rot={-34} d={s(69.06 - 68.1)} /></Ardoise>;
const PlanMent: React.FC<{d: number; pres?: boolean}> = ({d, pres}) => {
  const f = useCurrentFrame();
  return <Ardoise duree={d} chaud zoom={pres ? [1.12, 1.22] : [1.0, 1.06]} vers={[0.5, 0.45]} lignes={pres ? [] : [LC('IL MENT', 420, 160, s(70.5 - 70.1), 6, 'jaune')]}><Ecran x={pres ? 430 : 400} y={860} e={pres ? 0.96 : 1.08} type="menteur" d={pres ? -40 : -8} nez={pres ? 0.55 + 0.45 * prog(f, 2, 24) : 0.5 * prog(f, s(70.6 - 70.1), 14)} />{pres && <Mot x={486} y={1230} t="« Tout va bien ! »" taille={66} d={6} c="vert" />}</Ardoise>;
};

/* ───── découpage (secondes de début) ───── */
type Plan = {clair?: boolean; t: number; el: (d: number) => React.ReactNode; y?: number; sec?: boolean; sens?: number};
const PLANS: Plan[] = [
  {t: 0, el: (d) => <PlanChute d={d} />, sec: true, y: 1375},
  {t: 1.08, el: (d) => <Plan40 d={d} />},
  {t: 2.36, el: (d) => <PlanSite d={d} />, sens: -1},
  {t: 3.66, el: (d) => <Contact duree={d} phases={[{t: 0, etat: 'merci'}]} z={[1.02, 1.1]} />, clair: true, sec: true},
  {t: 5.57, el: (d) => <PlanZero d={d} />, clair: true, y: 1440, sec: true},
  {t: 7.48, el: (d) => <Portable d={d} etat="vide" zoom={[1.44, 1.56]} />, y: 1390},
  {t: 8.38, el: (d) => <Contact duree={d} phases={[{t: 0, etat: 'vide'}]} ecrit={[0, d - 6]} />, clair: true, sens: -1},
  {t: 9.64, el: (d) => <Contact duree={d} phases={[{t: 0, etat: 'vide'}, {t: 4, etat: 'merci'}]} />, clair: true, sec: true},
  {t: 11.44, el: (d) => <Portable d={d} chaud etat="merci" zoom={[1.5, 1.4]} />, y: 1390},
  {t: 12.86, el: (d) => <Suite noms={P('O12.86')} zoom={[1.05, 1.12]} vers={[0.62, 0.3]} duree={d} />, sec: true},
  {t: 14.35, el: (d) => <BeauBouton duree={d} />, clair: true},
  {t: 16.88, el: (d) => <PlanVide d={d} />, sec: true},
  {t: 18.5, el: (d) => <PlanClasse d={d} />, sens: -1},
  {t: 19.98, el: (d) => <PlanDevant d={d} />},
  {t: 21.86, el: (d) => <PlanVois d={d} />, clair: true},
  {t: 23.38, el: (d) => <PlanMot d={d} />, sens: -1},
  {t: 24.58, el: (d) => <PlanCuisine d={d} />},
  {t: 26.02, el: (d) => <PlanTrois d={d} />},
  {t: 28.22, el: (d) => <PlanMot d={d} back />, sens: -1},
  {t: 29.4, el: (d) => <PlanSuper d={d} />},
  {t: 32.2, el: (d) => <PlanPasCuisine d={d} />, sens: -1},
  {t: 33.5, el: (d) => <PlanVendeuse d={d} />},
  {t: 35.7, el: (d) => <PlanVendeuse d={d} jette />, sec: true},
  {t: 37.55, el: (d) => <Suite noms={P('I37.55', 'sos-02')} zoom={[1.1, 1.2]} vers={[0.3, 0.42]} duree={d} />, sens: -1},
  {t: 40.96, el: (d) => <ReseauVide duree={d} onglet={s(41.54 - 40.96)} clic={s(43.18 - 40.96)} />, clair: true, sec: true},
  {t: 44.14, el: (d) => <ReseauVide duree={d} onglet={0} clic={0} gros />, clair: true, sec: true},
  {t: 46.68, el: (d) => <PlanJamais d={d} />, sec: true},
  {t: 47.7, el: (d) => <Suite noms={P('F47.7')} zoom={[1.04, 1.12]} vers={[0.55, 0.3]} duree={d} />, sens: -1},
  {t: 49.8, el: (d) => <Schema d={d} />},
  {t: 51.9, el: (d) => <PlanTravail d={d} />, sens: -1},
  {t: 54.05, el: (d) => <Schema d={d} fini />},
  {t: 57.2, el: (d) => <Contact duree={d} phases={[{t: 0, etat: 'vide'}, {t: 9, etat: 'envoi'}, {t: s(59.4 - 57.2), etat: 'merci'}]} clic={8} />, clair: true},
  {t: 60.12, el: (d) => <PlanPasAvant d={d} />, sec: true},
  {t: 61.25, el: (d) => <Suite noms={P('F61.25')} zoom={[1.08, 1.14]} vers={[0.55, 0.3]} duree={d} />, sens: -1},
  {t: 62.7, el: (d) => <Discussion duree={d} bon texte="Affiche le succès seulement si le serveur répond 200. Sinon, montre l'erreur." de={3} a={s(65.7 - 62.7)} envoi={s(66.0 - 62.7)} taille={82} cles={['200', "l'erreur"]} />},
  {t: 66.25, el: (d) => <Contact duree={d} phases={[{t: 0, etat: 'envoi'}, {t: s(66.9 - 66.25), etat: 'erreur'}]} sens={-1} />, clair: true},
  {t: 68.1, el: (d) => <PlanPlante d={d} />},
  {t: 70.1, el: (d) => <PlanMent d={d} />, sens: -1},
  {t: 71.3, el: (d) => <PlanMent d={d} pres />, sec: true},
  {t: 72.8, el: (d) => <Portable d={d} chaud etat="vide" zoom={[1.4, 1.54]} />, y: 1390},
  {t: 74.8, el: (d) => <Suite noms={P('F74.8')} zoom={[1.06, 1.16]} vers={[0.55, 0.3]} duree={d} />, sens: -1},
];

/* ───── sons ───── */
const e = (t: number, son: string, vol: number, dur: number): Effet => ({f: s(t), son, vol, dur});
const effets: Effet[] = [
  e(0, 'ding-bonne-reponse', 0.4, 32), e(1.04, 'whoosh', 0.22, 20), ...[0, 1, 2, 3, 4].map((i) => e(1.1 + i * 0.15, 'pop', 0.2, 8)), e(2.36, 'craie', 0.32, 14), ...[0, 1, 2].map((i) => e(2.45 + i * 0.2, 'pop', 0.3, 10)), e(3.68, 'ding-bonne-reponse', 0.4, 50), e(5.57, 'buzzer-erreur', 0.34, 34),
  e(7.45, 'whoosh', 0.2, 20), e(8.42, 'frappe-clavier', 0.42, 34), e(9.76, 'ding-bonne-reponse', 0.4, 50), e(11.44, 'sparkle', 0.36, 42), e(12.86, 'buzzer-erreur', 0.2, 24), e(14.35, 'sparkle', 0.36, 50), e(15.68, 'pop', 0.34, 14), e(16.9, 'craie', 0.36, 22), e(17.22, 'gag-boing', 0.28, 30),
  e(18.45, 'whoosh', 0.2, 20), e(18.7, 'craie', 0.34, 14), e(19.98, 'craie', 0.38, 30), e(21.86, 'pop', 0.34, 12), e(22.6, 'sparkle', 0.26, 24), e(23.42, 'craie', 0.4, 20), e(24.6, 'craie', 0.38, 30), e(26.1, 'craie', 0.36, 12), e(26.9, 'pop', 0.34, 12), e(27.05, 'craie', 0.34, 10), e(27.58, 'craie', 0.38, 14), e(28.28, 'craie', 0.42, 20),
  e(29.4, 'sparkle', 0.32, 45), e(31.42, 'craie', 0.38, 14), e(32.2, 'whoosh', 0.2, 20), e(32.46, 'craie', 0.38, 14), e(33.5, 'craie', 0.34, 16), e(35.1, 'pop', 0.3, 12), e(36.55, 'gag-boing', 0.28, 30), e(37.5, 'whoosh', 0.2, 20),
  e(40.96, 'ding-bonne-reponse', 0.3, 34), e(41.54, 'clic-bouton', 0.46, 14), e(43.18, 'clic-bouton', 0.5, 14), e(43.4, 'pop', 0.34, 14), e(44.4, 'buzzer-erreur', 0.32, 34), e(46.7, 'craie', 0.44, 16), e(47.65, 'whoosh', 0.2, 20),
  e(49.8, 'craie', 0.4, 30), e(50.9, 'whoosh', 0.24, 24), e(51.9, 'craie', 0.36, 16), e(52.5, 'pop', 0.36, 12), e(53.5, 'pop', 0.36, 12), e(54.45, 'craie', 0.38, 18), e(55.05, 'craie', 0.4, 14), e(55.9, 'craie', 0.4, 14), e(57.46, 'clic-bouton', 0.46, 14), e(59.4, 'ding-bonne-reponse', 0.42, 26), e(60.12, 'craie', 0.44, 18),
  e(61.2, 'whoosh', 0.2, 20), e(62.75, 'frappe-clavier', 0.4, 88), e(66.0, 'pop', 0.34, 10), e(66.9, 'buzzer-erreur', 0.3, 32), e(68.1, 'craie', 0.38, 22), e(69.06, 'pop', 0.44, 14), e(69.1, 'craie', 0.34, 14), e(70.1, 'craie', 0.38, 16), e(70.6, 'gag-boing', 0.26, 30), e(72.75, 'whoosh', 0.2, 20), e(74.75, 'whoosh', 0.2, 20),
];
/** Banque privée (outils/banque-sos.sh) : t, son, volume, durée */
const VRAIS: [number, string, number, number][] = [[0.05, 'chute', 0.3, 30], [16.88, 'vent', 0.4, 48], [32.2, 'vent', 0.45, 39], [36.05, 'froisse', 0.6, 30], [44.14, 'vent', 0.3, 74], [68.1, 'impact', 0.34, 34]];
const CLES = ['Quarante', 'Merci', 'envoyé', 'aucun', 'formulaire', 'verte', 'parfait', 'piège', 'bouton', 'rien', 'deux', 'vitrine', 'front', 'cuisine', 'reçoit', 'vérifie', 'enregistre', 'back', 'jette', 'vraiment', 'Réseau', 'Envoyer', 'ligne', 'Jamais', 'trois', 'demande', 'travail', 'bon', 'raté', "qu'après", 'réponse', 'avant', 'succès', '200', "l'erreur", 'plante', 'répares', 'ment', 'tester', 'trouvé'];
const ACCROCHE = [{t: '« MERCI, MESSAGE', taille: 104}, {t: 'ENVOYÉ ! »', taille: 150}, {t: 'À PERSONNE.', taille: 138, c: '#ffd84a'}];

export const Sos04: React.FC = () => {
  const f = useCurrentFrame();
  const i = Math.max(0, PLANS.findIndex((p, k) => f >= s(p.t) && (k === PLANS.length - 1 || f < s(PLANS[k + 1].t))));
  const chaud = estChaud(f);
  const dans = (a: number, b: number) => f >= s(a) && f < s(b);
  const alerte = dans(0, 1.08) || dans(5.57, 7.48) || dans(16.88, 18.5) || dans(60.12, 61.25);
  const eclair = Math.max(...ECLAIRS.map((t) => (f >= s(t) ? Math.exp(-(f - s(t)) / 5) : 0)));
  return (
    <AbsoluteFill style={{background: '#07090d'}}>
      {PLANS.map((p, k) => {
        const a = s(p.t), b = k === PLANS.length - 1 ? DUREE_SOS_04 : s(PLANS[k + 1].t);
        const el = p.el(b - a);
        return <Sequence key={k} from={a} durationInFrames={b - a} premountFor={20}>{p.sec ? el : <Coupe sens={p.sens ?? 1}>{el}</Coupe>}</Sequence>;
      })}
      {chaud && <Rayons force={0.14} />}
      <Poussiere n={chaud ? 34 : 22} couleur={chaud ? '255,236,205' : '255,214,190'} />
      <Etalonnage ambiance={chaud ? 'repare' : 'panne'} pulse={chaud ? 0 : alerte ? 0.55 + 0.45 * Math.sin(f / 3.4) : 0.22} />
      {eclair > 0.02 && <AbsoluteFill style={{background: `rgba(255,226,160,${0.62 * eclair})`, mixBlendMode: 'screen'}} />}
      <Accroche lignes={ACCROCHE} fin={s(1.08)} />
      {PLANS[i].clair && <AbsoluteFill style={{background: PLANS[i].y ? 'linear-gradient(180deg, transparent 71.5%, rgba(22,18,34,.62) 76%, rgba(22,18,34,.8) 100%)' : 'linear-gradient(180deg, transparent 66%, rgba(22,18,34,.7) 71.5%, rgba(22,18,34,.86) 100%)'}} />}
      <SousTitresSOS mots={mots} cles={CLES} y={PLANS[i].y ?? 1360} />
      <Bande voix="videos/sos-04/voix.mp3" mots={mots} effets={effets} ambiance="ambiances/classe.mp3" volAmbiance={0.12} />
      <Audio src={staticFile('banque/musique.mp3')} volume={(k) => (mots.some((m) => k / 30 > m.s - 0.25 && k / 30 < m.e + 0.35) ? 0.036 : 0.062)} />
      {VRAIS.map(([t, son, vol, dur], k) => <Sequence key={k} from={s(t)} durationInFrames={dur}><Audio src={staticFile(`banque/${son}.mp3`)} volume={(q) => vol * Math.min(1, (dur - q) / 8)} /></Sequence>)}
    </AbsoluteFill>
  );
};
