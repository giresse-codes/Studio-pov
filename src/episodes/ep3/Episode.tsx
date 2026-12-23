import {ThreeCanvas} from '@remotion/three';
import {useMemo} from 'react';
import {AbsoluteFill, Audio, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import mots from '../../../videos/3/mots.json';
import {objetCamera, projeter, vueA} from '../../camera/camera';
import {Cadrage, Dessin} from '../../camera/Dessin';
import {Clim} from '../../lieux/Clim';
import {CuisineEte, Thermometre, Vapeur} from '../../lieux/CuisineEte';
import {Rendu} from '../../monde/Rendu';
import {Billes, hasard} from '../../objets/Billes';
import {CompresseurCoupe} from '../../objets/CompresseurCoupe';
import {COMP, RANGS_EVAP, Z_EVAP} from '../../objets/circuit';
import {ETAGERES, FENETRE, Frigo, TuyauOuvert} from '../../objets/Frigo';
import {surGrille} from '../../objets/CircuitVerre';
import {Glacon, MainEvier} from '../../objets/MainEvier';
import {Humain} from '../../objets/Humain';
import {grouper, SousTitres} from '../../ui/SousTitres';
import {Etiquette} from '../../ui/Etiquette';
import {Question} from '../../ui/Question';
import {useEp3} from './ressources';
import {etat, PLACE, PLANS, S} from './scenes';

export const DUREE3 = 73.06;
type V3 = [number, number, number];
const V = (...p: V3) => new THREE.Vector3(...p);
/** Billes qui sortent des yaourts et entrent dans le tuyau (repère du frigo). */
const versTuyau = (t: number) => {
	const r: {v: THREE.Vector3; r: number}[] = [], y0 = ETAGERES[1] + 0.05, pots: [number, number][] = [[-1.75, 0.9], [-0.86, 1.15], [-1.3, 0.05], [0.05, 0.75], [-0.4, 0]], rangs = RANGS_EVAP.filter((y) => y > FENETRE.y0 && y < FENETRE.y1);
	for (let i = 0; i < 95; i++) {
		const [px, pz] = pots[i % pots.length], a = hasard(i) * Math.PI * 2, k = (hasard(i, 1) + t * 0.32) % 1, h = 0.12 + 0.5 * hasard(i, 2);
		const s = V(px + Math.cos(a) * 0.36, y0 + h, pz + Math.sin(a) * 0.36), f = V(THREE.MathUtils.clamp(px + (hasard(i, 3) - 0.35) * 2.2, -2, 2), rangs[i % rangs.length], Z_EVAP + 0.08), m = V((s.x + f.x) / 2 + Math.cos(a) * 0.5, y0 + 1.25 + 0.55 * hasard(i, 4), (s.z + f.z) / 2 + 0.3);
		r.push({v: s.multiplyScalar((1 - k) ** 2).add(m.multiplyScalar(2 * k * (1 - k))).add(f.multiplyScalar(k * k)), r: 0.062 * Math.min(1, k * 7) * (k > 0.93 ? (1 - k) / 0.07 : 1) * (0.8 + 0.4 * hasard(i, 5))});
	}
	return r;
};
/** La ronde de la chaleur, vue du dessus : elle sort derrière, fait le tour de la pièce et rentre par la porte ouverte. */
const RONDES = [-1, 1].map((s) => new THREE.CatmullRomCurve3(([[1.2, 13, -6.9], [4.6, 19, -6.2], [9.2, 16.5, -3.2], [9.4, 14, 6], [9.2, 13, 16], [6.4, 12.5, 22.6], [1.5, 12.5, 21], [0.7, 12.5, 13], [0.6, 11.5, 5], [0.5, 10.5, -1.4]] as V3[]).map(([x, y, z]) => V(x * s, y, z)), false, 'centripetal'));
const ronde = (t: number) => { const r: {v: THREE.Vector3; r: number}[] = []; for (let i = 0; i < 340; i++) { const k = (hasard(i) + t * 0.10) % 1, p = RONDES[i % 2].getPointAt(k), l = 1.15 * (0.35 + 0.65 * Math.min(1, k * 5)); p.x += (hasard(i, 1) - 0.5) * 2 * l; p.y += (hasard(i, 2) - 0.5) * 2.5; p.z += (hasard(i, 3) - 0.5) * 2 * l; r.push({v: p, r: 0.27 * Math.min(1, k * 14) * Math.min(1, (1 - k) * 10) * (0.75 + 0.5 * hasard(i, 4))}); } return r; };

/** Chaleur qui traverse le frigo : du devant vers l'arrière (repère du frigo). */
const traverse = (t: number, ouverte: boolean) => { const r: {v: THREE.Vector3; r: number}[] = [], n = ouverte ? 230 : 150; for (let i = 0; i < n; i++) {
	const u = (hasard(i) + t * 0.22) % 1, y = 5.6 + 10 * hasard(i, 1), x = (hasard(i, 2) - 0.5) * 4, z = ouverte ? 13 - 22 * u : 1.6 - 11 * u, dehors = Math.max(0, -z - 4) / 5;
	r.push({v: V(x, y + 0.35 * Math.sin(u * 9 + i) + 5 * dehors ** 1.4, z), r: 0.16 * Math.min(1, u * 10, (1 - u) * 7)}); } return r; };
/** Billes qui quittent la grille : `bute` = elles essaient de sortir et reviennent. */
const deGrille = (t: number, bute: boolean) => { const r: {v: THREE.Vector3; r: number}[] = []; for (let i = 0; i < (bute ? 150 : 330); i++) {
	const p = surGrille(hasard(i)), u = (hasard(i, 1) + t * (bute ? 0.62 : 0.30)) % 1, d = bute ? 1.05 * Math.abs(Math.sin(u * Math.PI)) ** 0.6 : 0;
	if (bute) { p.z -= d; p.y += 0.12 * Math.sin(i + t * 3); r.push({v: p, r: 0.12 * Math.min(1, d * 5)}); }
	else { p.z -= 0.2 + 2.6 * u ** 0.8; p.x += 0.45 * Math.sin(u * 7 + i) * u; p.y += 7.5 * u ** 1.5; r.push({v: p, r: 0.145 * Math.min(1, u * 9, (1 - u) * 6)}); } } return r; };
/** Chaleur du compresseur lui-même. */
const duMoteur = (t: number) => new Array(110).fill(0).map((_, i) => { const u = (hasard(i, 11) + t * 0.42) % 1, a = hasard(i, 12) * Math.PI, h = hasard(i, 13) * 1.3 - 0.2, q = 1.2 * Math.cos(h) + 1.7 * u; return {v: V(COMP[0] + Math.cos(a) * q, COMP[1] + 1.1 * Math.sin(h) + 4.2 * u ** 1.4, COMP[2] - Math.sin(a) * q), r: 0.13 * Math.min(1, u * 9, (1 - u) * 5)}; });
/** Billes qui s'envolent de la peau avec l'alcool. */
const dePeau = (k: number, t: number) => { const r: {v: THREE.Vector3; r: number}[] = [], f = Math.min(1, Math.max(0, (k - 0.22) * 5)); for (let i = 0; i < 46; i++) { const u = (hasard(i) + t * 0.42) % 1, a = hasard(i, 1) * 6.28, q = 0.17 * Math.sqrt(hasard(i, 2)); r.push({v: V(-8.5 + q * Math.cos(a) - 0.25 * u * u, 11.66 + 1.5 * u, -5 + q * Math.sin(a) + 0.06 * Math.sin(u * 9 + i)), r: 0.026 * f * Math.min(1, u * 9, (1 - u) * 5)}); } return r; };

const ETIQUETTES: {texte: string; debut: number; fin: number; x: number; y: number; vise: V3; barre?: number; taille?: number}[] = [
	{texte: '+2 °C', debut: S.chaude + 0.9, fin: S.froid, x: 300, y: 640, vise: [5.9, 19.6, 27.6]},
	{texte: 'FROID', debut: S.froid + 0.45, fin: S.deplace - 0.1, x: 640, y: 1010, vise: [0.2, 8.2, 1.6], taille: 120, barre: S.pasFroid - S.froid - 0.35},
	{texte: 'CUISINE : 25 °C', debut: S.jeter + 0.9, fin: S.jamais - 0.1, x: 380, y: 330, vise: [-10.2, 12.6, -7.6]},
	{texte: 'COMPRESSEUR', debut: S.comp - 0.1, fin: S.ecrase2 - 0.1, x: 640, y: 520, vise: [0.6, 2.86, 12.0]},
];
export const Episode3: React.FC<{images?: number[]}> = ({images}) => {
	const {fps, width, height} = useVideoConfig(), f = useCurrentFrame(), t = (images ? images[f] : f) / fps;
	const attente = useMemo(() => delayRender(`dessin de l'image ${f}`, {timeoutInMilliseconds: 240000}), [f]);
	const res = useEp3(), groupes = useMemo(() => grouper(mots), []), v = vueA(PLANS, t, DUREE3), e = etat(t), cam = objetCamera(v, width / height);
	return (
		<AbsoluteFill style={{background: '#cdb999'}}>
			{images ? null : <Audio src={staticFile('mixage-3.mp3')} />}
			{res ? <ThreeCanvas frameloop="never" width={width} height={height} dpr={1} gl={{antialias: false, preserveDrawingBuffer: true}} shadows>
				<Cadrage c={cam} />
				{e.lieu === 'mur' ? <Clim tex={res.cuisine} rue={res.rue} t={t} /> : <>
					<CuisineEte tex={res.cuisine} t={t} table={e.table} ouvert={e.ouvert} contreJour={e.contreJour} degres={e.degres} />
					<group position={e.frigo.position} rotation-y={e.frigo.tour}>
						<Frigo porte={e.porte} eclate={e.eclate} coupe={e.coupe} lampe={e.lampe} t={t} ouvreComp={e.ouvreComp} profil={e.profil} verre={e.verre} givre={e.givre} />
						{e.ouvreComp ? <group position={COMP}><CompresseurCoupe angle={t < S.ecrase2 ? Math.PI * 1.93 + (t - S.ecrase - 0.35) * 4.2 : Math.PI * (1.05 + 0.92 * Math.min(1, (t - S.ecrase2) / 0.75) ** 2)} t={t} /></group> : null}
						{e.coupe ? <TuyauOuvert t={t} /> : null}
						{e.billes === 'yaourts' ? <Billes p={versTuyau(t)} /> : e.billes === 'traverse' ? <Billes p={traverse(t, e.porte > 0.5)} /> : e.billes === 'grille' || e.billes === 'bute' ? <Billes p={[...deGrille(t, e.billes === 'bute'), ...(e.moteurChaud ? duMoteur(t) : [])]} /> : null}
					</group>
					{e.billes === 'ronde' ? <Billes p={ronde(t)} /> : null}
					{e.main !== undefined ? <><MainEvier geo={res.humain.avant} position={[-5.4, 11.5, -5]} k={e.main} /><Billes p={dePeau(e.main, t)} /></> : null}
					{e.glacon !== undefined ? <Glacon position={[1.4, 7.66, 20.6]} k={e.glacon} /> : null}
					{e.petitThermo ? <group position={[-3.4, 9.6, 16.6]} rotation-y={Math.PI - 0.1} scale={0.6}><Thermometre degres={e.degres!} position={[0, 0, 0]} /></group> : null}
					{e.perso ? <group position={e.perso.position} rotation-y={e.perso.tour} scale={0.1}><Humain geo={res.humain} pose={e.perso.pose} sueur={e.perso.sueur} /></group> : null}
					{e.vapeur ? <>{[0, 1, 2].map((i) => <Vapeur key={i} t={t} position={[(i - 1) * 1.2, 12.9 + i * 0.25, PLACE[2] + 1.4 + i * 1.1]} taille={[6.5, 4.6]} graine={i * 5.3} force={0.42 * e.vapeur!} />)}</> : null}
				</>}
				<Rendu nettete={v.nettete} flou={v.flou} mouvement={v.mouvement} dirMouvement={v.dir} />
				<Dessin attente={attente} largeur={width} />
			</ThreeCanvas> : null}
			{ETIQUETTES.filter((q) => t >= q.debut && t < q.fin).map((q) => { const p = projeter(cam, q.vise); return <Etiquette key={q.texte} texte={q.texte} x={q.x} y={q.y} px={p.x} py={p.y} age={t - q.debut} barre={q.barre} taille={q.taille} />; })}
			{t >= S.essai ? <SousTitres groupes={groupes} t={t} /> : null}
			<Question lignes={['POURQUOI TA CUISINE', '*CHAUFFE* QUAND TU LAISSES', 'LE *FRIGO OUVERT* ?']} t={t} fin={S.essai} haut={120} />
		</AbsoluteFill>
	);
};
