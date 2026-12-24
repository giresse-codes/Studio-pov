import {ThreeCanvas} from '@remotion/three';
import {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import mots from '../../../videos/4/mots.json';
import {objetCamera, projeter, vueA} from '../../camera/camera';
import {Cadrage, Dessin} from '../../camera/Dessin';
import {Hall1854} from '../../lieux/Hall1854';
import {GAINE, Immeuble} from '../../lieux/Immeuble';
import {Rendu} from '../../monde/Rendu';
import {boite, Cabine, Cable, CABLES, Contrepoids, Etincelles, LAME, MACH, Rail, RAIL, useMatAsc, type MatAsc} from '../../objets/Ascenseur';
import {Amortisseur, CableUse, Cordelette, Levier, Pince, Roue, ROUE} from '../../objets/Regulateur';
import {matCableDroit} from '../../objets/Cable';
import {Perso4} from '../../objets/Perso4';
import {grouper, SousTitres} from '../../ui/SousTitres';
import {Etiquette} from '../../ui/Etiquette';
import {Question} from '../../ui/Question';
import {useEp4, type Tex4} from './ressources';
import {COUPE1, course, demo, ecarteCable, ecartMasses, etat, FOND, MONTEE, PLANS, PLATEAU, poseCable, S, SOUS, yCabine, type Corps, type Etat} from './scenes';

export const DUREE4 = 62.8;
type V3 = [number, number, number];
/** `suit` : le point visé est attaché à la cabine. */
const ETIQUETTES: {texte: string; debut: number; fin: number; x: number; y: number; vise: V3; taille?: number; suit?: boolean}[] = [
	{texte: '6 CÂBLES', debut: S.quatre + 0.68, fin: S.huit + 0.70, x: 800, y: 420, vise: [2, 36, 0], suit: true, taille: 70},
	{texte: 'RAILS', debut: S.rails + 0.55, fin: S.acier - 0.1, x: 850, y: 560, vise: [8.6, 31, 0]},
	{texte: 'MÂCHOIRES', debut: S.machoires + 0.95, fin: S.pretes - 0.1, x: 700, y: 1520, vise: [RAIL, MACH, 0], suit: true},
	{texte: 'STOP', debut: S.stop - 0.05, fin: S.personne - 0.1, x: 290, y: 420, vise: [RAIL, MACH + 0.6, -0.8], taille: 110, suit: true},
	{texte: 'AMORTISSEURS', debut: S.amort + 0.75, fin: S.course - 0.1, x: 560, y: 1480, vise: [-3.8, FOND + 4, 1.6]},
];
const H = 23 + 4.6;
const Bouts: React.FC<{y: number; quels: boolean[]}> = ({y, quels}) => <>{CABLES.map((x, i) => quels[i] ? null : <group key={x}><Cable points={[[x, y + 90, 0], [x, y + 40, 0], [x, y + 8, 0], [x + 0.3 * (i - 2.5), y + i % 3, 0.3 * ((i * 7) % 3 - 1)]]} rompu={0.8} graine={i + 1} /></group>)}</>;
const Moignons: React.FC<{quels: boolean[]}> = ({quels}) => <>{CABLES.map((x, i) => quels[i] ? null : <Cable key={x} points={[[x, H - 0.2, 0], [x + 0.05 * (i - 2.5), H + 1.4, 0.1], [x + 0.35 * (i - 2.5), H + 2.6 + (i % 3) * 0.6, 0.6 * ((i * 5) % 3 - 1)]]} rompu={0.6} graine={i + 3} />)}</>;
/** Le câble de la première scène : il s'effiloche, casse et fouette l'air. */
const Fouet: React.FC<{t: number}> = ({t}) => {
	if (t < COUPE1) return <CableUse x={1.2} y={72} y0={H} y1={128} u={0.35 + 0.65 * (t / COUPE1)} t={t} />;
	const a = t - COUPE1, k = 1 - Math.exp(-Math.max(0, a - 0.22) * 4.2), o = Math.exp(-a * 1.1), h: V3[] = [[1.2, 128, 0], [1.2, 80, 0], [1.8, 58, 1.5], [6.2, 46, 6], [6.6, 38, 11.5], [3.2, 34, 15.5], [-1, 33.6, 17.5], [-3.9, 35.6, 18.5]];
	const haut = h.map(([x, y, z], i): V3 => { const s = i / 7, d: V3 = [1.2, 128 - 56 * s, 0]; return [d[0] + (x - d[0]) * k + 1.5 * s ** 14 * o * Math.sin(a * 16) * (1 - k) + 5 * s * s * o * Math.sin(a * 11 - s * 5) * k + 0.35 * s * Math.sin(t * 2.1), d[1] + (y - d[1]) * k + 0.7 * s ** 6 * Math.min(1, a * 9) * (1 - k) + 3 * s * o * Math.sin(a * 9 - s * 3) * k, d[2] + (z - d[2]) * k + 0.3 * s * Math.sin(t * 1.7)]; });
	const c = 1 - Math.exp(-a * 6), bas = ([[1.2, H - 0.2, 0], [1.3, H + 1.6, 0.1], [2.2, H + 3.6, 1.0], [3.9, H + 4.1, 2.3]] as V3[]).map(([x, y, z], i): V3 => { const d = H + ((72 - H) * i) / 3; return [1.2 + (x - 1.2) * c, d + (y - d) * c, z * c]; });
	return <><Cable points={haut} r={0.17} rompu={1} /><Cable points={bas} r={0.17} rompu={0.7} graine={4} /></>;
};
const Perso: React.FC<{res: Tex4; c: Corps; voisin?: boolean}> = ({res, c, voisin}) => <group position={c.position} rotation-y={c.tour} scale={0.1}><Perso4 key={c.tete} geo={voisin ? res.voisin : res.heros} tete={res.tetes[c.tete]} pose={c.pose} regard={c.regard} {...(voisin ? {iris: [0.05, 0.12, 0.16] as V3, lunettes: true, poils: [[0.10, 0.098, 0.092], [0.60, 0.58, 0.54]] as [V3, V3]} : {})} /></group>;
/** Câbles porteurs au-dessus de la cabine, selon le moment de l'histoire (repère cabine). */
const Porteurs: React.FC<{m: MatAsc; e: Etat; t: number}> = ({m, e, t}) => {
	const droit = (x: number, k: number, dy = 0, dx = 0, dz = 0) => <mesh key={k} geometry={CYL} material={m.cable} position={[x + dx, H + 50 + dy, dz]} castShadow receiveShadow />, w = ecarteCable(t);
	const pose = t >= S.plusieurs && t < S.suffit;
	return <>
		{CABLES.map((x, i) => { if (!e.tendus[i]) return null; const dy = pose && i !== 3 ? poseCable(t, i) : 0; if (dy > 60) return null; const s = i < 3 ? -1 : 1; return droit(x, i, dy + (i !== 3 ? 5.5 * w : 0), i !== 3 ? s * w * (3.2 + 1.2 * Math.abs(i - 2.5)) : 0, i !== 3 ? 1.2 * w : 0); })}
		{e.use !== undefined ? <CableUse x={CABLES[3]} y={37.6} y0={H} y1={H + 100} u={e.use} t={t} /> : null}
	</>;
};
const CYL = new THREE.CylinderGeometry(0.15, 0.15, 100, 14);
/** Bague de contrôle qui glisse sur les câbles, et câble usé remplacé par un neuf. */
const Controle: React.FC<{m: MatAsc; t: number}> = ({m, t}) => {
	const y = 30.6 + 6.2 * (0.5 - 0.5 * Math.cos((t - S.controle) * 2.6)), u = Math.max(0, Math.min(1, (t - S.change - 0.25) / 0.4)), v = Math.max(0, Math.min(1, (t - S.change - 0.75) / 0.3));
	const [use, neuf] = useMemo(() => { const a = matCableDroit(0.15), b = matCableDroit(0.15); a.color.setRGB(0.17, 0.075, 0.038); a.metalness = 0.35; a.roughness = 0.85; b.color.setRGB(0.95, 0.93, 0.90); b.roughness = 0.2; return [a, b]; }, []);
	return <>
		{t < S.change ? <group position={[0.4, y, 0]}><mesh material={m.jaune} castShadow receiveShadow rotation-x={Math.PI / 2}><torusGeometry args={[0.42, 0.20, 16, 48]} /></mesh><mesh geometry={boite(1.5, 1.1, 0.8, 0.12)} material={m.jaune} position={[0, 0, 0.95]} castShadow /><mesh geometry={boite(1.1, 0.7, 0.1, 0.04)} material={m.noir} position={[0, 0, 1.36]} /><mesh position={[0, 0, 1.43]}><circleGeometry args={[0.2, 30]} /><meshStandardMaterial color="#0c3a16" emissive="#36e06a" emissiveIntensity={1.7} /></mesh></group>
			: <>{u < 1 ? <mesh geometry={CYL} material={use} position={[CABLES[4], H + 50 + 0.1, 9 * u * u]} rotation-x={0.05 * u} castShadow /> : null}{v > 0 ? <mesh geometry={CYL} material={neuf} position={[CABLES[4], H + 50 + 30 * (1 - v) ** 2, 0]} castShadow receiveShadow /> : null}</>}
	</>;
};
const Scene: React.FC<{res: Tex4; t: number}> = ({res, t}) => {
	const m = useMatAsc(res.immeuble.parquet), e = etat(t), d = demo(t), haut = t >= S.roue - 0.35 && t < S.tire, puits = t >= S.bas && t < S.donc;
	if (t >= S.otis && t < S.bas) return <Hall1854 tex={res.immeuble} geo={res.foule} hacheObjet={res.immeuble.objets.hache} t={t} {...d} />;
	const cable5 = t >= S.tous && t < S.rails, contr = t >= S.controle && t < S.tous, limite = t >= S.rails && t < S.donc, bas = e.y - 12;
	const yPlat = Math.min(FOND + PLATEAU, e.y - SOUS) - FOND, tendus = contr && t >= S.change ? e.tendus.map((q, i) => q && i !== 4) : e.tendus;
	return (
		<>
			<Immeuble tex={res.immeuble} etages={puits ? [-2, -1, 0] : haut ? [0, 1, 2, 3] : [-2, -1, 0, 1, 2]} bas={-80} haut={136} />
			<Rail s={1} y0={-80} y1={136} mur={GAINE.x} m={m} /><Rail s={-1} y0={-80} y1={136} mur={GAINE.x} m={m} />
			<group position-y={e.y}>
				<Cabine m={m} serre={e.serre} frontal={t < S.donc && !(t >= S.personne && t < S.propre)} attaches={e.attaches} />
				{limite ? <Levier m={m} h={MONTEE * e.serre} /> : null}
				<Porteurs m={m} e={{...e, tendus}} t={t} />{contr ? <Controle m={m} t={t} /> : null}
				{limite || cable5 ? <Moignons quels={cable5 && t < S.cassent ? e.tendus : e.tendus.map(() => false)} /> : null}
				{e.etincelles !== undefined ? <><Etincelles age={e.etincelles} origines={(t < S.propre ? [1] : [1, -1]).flatMap((s): V3[] => [[s * (RAIL + 0.1), MACH + 0.9, LAME + 0.05], [s * (RAIL + 0.1), MACH + 0.9, -LAME - 0.05]])} n={t < S.propre ? 420 : 800} force={t < S.propre ? 1 : 1.5} gros={t < S.propre ? 1 : 3} /><pointLight position={[RAIL - 2.6, MACH + 0.6, 0]} color="#ff9a3c" intensity={9} distance={14} decay={2} /></> : null}
				<Perso res={res} c={e.heros} />{e.voisin ? <Perso res={res} c={e.voisin} voisin /> : null}
				{cable5 && t < S.cassent + 0.12 ? <group position={[CABLES[3] + 16 * (1 - Math.min(1, (t - S.tous) / 0.45)) ** 2, 38.8, 0]} rotation={[0.12, -0.25, 0.05]}><Pince m={m} ferme={Math.max(0, Math.min(1, (t - S.cassent + 0.22) / 0.2))} /></group> : null}
			</group>
			{cable5 ? <Bouts y={t < S.cassent ? 47 : 41} quels={t < S.cassent ? e.tendus : e.tendus.map(() => false)} /> : null}
			{e.rompu !== undefined ? <group position-y={e.y > 5 ? e.y : 0}><Fouet t={e.rompu} /></group> : null}
			<Contrepoids m={m} y={t >= S.coince ? 46 : 42} />
			{haut ? <><Roue m={m} angle={course(t) / 2.6} ecart={ecartMasses(t)} /><Cordelette m={m} course={-course(t)} bas={-80} /><pointLight position={[1, 104, 13]} color={new THREE.Color(1, 0.86, 0.68)} intensity={260} distance={45} decay={2} /></> : <Cordelette m={m} course={-e.y} bas={-80} />}
			{puits ? <Puits m={m} res={res} y={yPlat} /> : null}
			{t >= S.serrent - 0.3 && t < S.personne ? null : <pointLight position={[-4, bas, 14]} color={new THREE.Color(1, 0.86, 0.68)} intensity={38} distance={40} decay={2} />}
		</>
	);
};
void ROUE;
/** Fond du puits : dalle, massifs de fondation, deux gros amortisseurs. */
const Puits: React.FC<{m: MatAsc; res: Tex4; y: number}> = ({m, res, y}) => {
	const b = useMemo(() => { const q = res.immeuble.beton, f = (u: number, v: number) => { const c = [q.diff, q.relief, q.rug].map((x) => { const z = x.clone(); z.repeat.set(u, v); z.needsUpdate = true; return z; }); return new THREE.MeshPhysicalMaterial({map: c[0], normalMap: c[1], roughnessMap: c[2], color: new THREE.Color(1.7, 1.7, 1.85)}); }; return {sol: f(1, 0.9), masse: f(1.6, 1.4)}; }, []);
	return <group position-y={FOND}>
		<mesh geometry={boite(24, 14, 26, 0.1)} material={b.sol} position={[0, -7, 0]} receiveShadow />{[-1, 1].map((s) => <mesh key={s} geometry={boite(60, 50, 24, 0.1)} material={b.masse} position={[s * (42.1), 9.35 - 25, -3]} receiveShadow castShadow />)}
		{[-1, 1].map((s) => <group key={s} position={[s * 3.8, 0, 1.6]}><Amortisseur m={m} y={y} /></group>)}
		{/* échelle de visite */}{[-1, 1].map((s) => <mesh key={s} geometry={boite(0.3, 22, 0.3, 0.1)} material={m.jaune} position={[-7.6 + s * 1.5, 11, -8.3]} castShadow />)}{new Array(8).fill(0).map((_, i) => <mesh key={i} geometry={boite(3, 0.26, 0.26, 0.1)} material={m.jaune} position={[-7.6, 1.6 + i * 2.7, -8.3]} castShadow />)}
		<pointLight position={[-5, 9, 11]} color={new THREE.Color(1, 0.84, 0.64)} intensity={190} distance={40} decay={2} />
	</group>;
};
/** Grande croix rouge : l'idée ne marche pas. */
const Croix: React.FC<{age: number}> = ({age}) => age < 0 ? null : <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{[[270, 560, 810, 1100], [810, 560, 270, 1100]].map(([a, b, c, d], i) => { const k = Math.max(0, Math.min(1, (age - i * 0.1) / 0.1)); return k > 0 ? <g key={i} strokeLinecap="round"><line x1={a} y1={b} x2={a + (c - a) * k} y2={b + (d - b) * k} stroke="#fff" strokeWidth={82} /><line x1={a} y1={b} x2={a + (c - a) * k} y2={b + (d - b) * k} stroke="#e02a1c" strokeWidth={58} /></g> : null; })}</svg>;
/** Les plans attachés à la cabine descendent avec elle. */
const suivre = <T extends {pos: V3; cible: V3}>(v: T, t: number): T => { const p = PLANS.filter((q) => q.debut <= t).pop() ?? PLANS[0]; if (!p.suit) return v; const y = yCabine(t); return {...v, pos: [v.pos[0], v.pos[1] + y, v.pos[2]], cible: [v.cible[0], v.cible[1] + y, v.cible[2]]}; };
export const Episode4: React.FC<{images?: number[]}> = ({images}) => {
	const {fps, width, height} = useVideoConfig(), f = useCurrentFrame(), t = (images ? images[f] : f) / fps;
	const attente = useMemo(() => delayRender(`dessin de l'image ${f}`, {timeoutInMilliseconds: 240000}), [f]);
	const res = useEp4(), groupes = useMemo(() => grouper(mots), []), v = suivre(vueA(PLANS, t, DUREE4), t), cam = objetCamera(v, width / height);
	return (
		<AbsoluteFill style={{background: '#cdb999'}}>
			{res ? <ThreeCanvas frameloop="never" width={width} height={height} dpr={1} gl={{antialias: false, preserveDrawingBuffer: true}} shadows>
				<Cadrage c={cam} />
				<Scene res={res} t={t} />
				<Rendu nettete={v.nettete} flou={v.flou} mouvement={v.mouvement} dirMouvement={v.dir} />
				<Dessin attente={attente} largeur={width} />
			</ThreeCanvas> : null}
			{ETIQUETTES.filter((q) => t >= q.debut && t < q.fin).map((q) => { const p = projeter(cam, q.suit ? [q.vise[0], q.vise[1] + yCabine(t), q.vise[2]] : q.vise); return <Etiquette key={q.texte} texte={q.texte} x={q.x} y={q.y} px={p.x} py={p.y} age={t - q.debut} taille={q.taille} />; })}
			{t >= S.fil ? <SousTitres groupes={groupes} t={t} /> : null}
			{t < S.plusieurs ? <Croix age={t - S.fini} /> : null}
			<Question lignes={['POURQUOI TU *NE TOMBES PAS*', 'QUAND LE CÂBLE DE', "L'ASCENSEUR *CASSE* ?"]} t={t} fin={S.fil} haut={120} />
		</AbsoluteFill>
	);
};
