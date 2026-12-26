import {ThreeCanvas} from '@remotion/three';
import {useEffect, useMemo} from 'react';
import {AbsoluteFill, Audio, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {objetCamera, projeter, vueA, type Vue} from '../../camera/camera';
import {Cadrage, Dessin} from '../../camera/Dessin';
import {Cuisine} from '../../lieux/Cuisine';
import {Nuages} from '../../lieux/Exterieurs';
import {Rue} from '../../lieux/Rue';
import {Rendu} from '../../monde/Rendu';
import {PointGPS, Repere} from '../../objets/Effets';
import {Horloge} from '../../objets/Horloge';
import {MainTel} from '../../objets/Mains';
import {Personne} from '../../objets/Personne';
import {Ondes, Rayon, Regle} from '../../objets/Signaux';
import {Telephone} from '../../objets/Telephone';
import {Espace, Terre} from '../../orbite/Orbite';
import {Satellite} from '../../orbite/Satellite';
import {Etiquette} from '../../ui/Etiquette';
import {Question} from '../../ui/Question';
import {grouper, SousTitres} from '../../ui/SousTitres';
import {Ville} from '../../ville/Ville';
import {dessinerCarte} from '../../ville/ville';
import {useEp2, type Tex2} from './ressources';
import {avance, DEBUT13, etat, FIN13, glissade, tours13, type Etat} from './scenes';
import {VERSIONS2} from './versions';

type V3 = [number, number, number];
const V = (p: V3) => new THREE.Vector3(...p);
/** Le téléphone tenu dans la main, écran vers la caméra. */
const tenu = (dy: number) => new THREE.Matrix4().compose(new THREE.Vector3(0.2, -1.1 + dy, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2 - 0.24, 0.0, -0.05, 'ZXY')), new THREE.Vector3(1, 1, 1));
const CIEL: V3[] = [[-26, 60, -62], [-9, 66, -70], [11, 64, -66], [30, 58, -60]];
const SOL = -7;

/** `t` : temps de la vidéo (ondes, flammèches du point) ; `s` : temps de la scène, écrit pour la voix française. */
const Monde: React.FC<{e: Etat; t: number; s: number; res: Tex2; carte: THREE.Texture; cam: THREE.PerspectiveCamera}> = ({e, t, s, res, carte, cam}) => {
	const dy = e.tel?.dy ?? 0, M = useMemo(() => tenu(dy), [dy]), haut = V([0, 0.5, -6.05]).applyMatrix4(M);
	return (
		<>
			{e.lieu === 'orbite' ? <><Espace /><Terre tex={res.orbite} {...e.terre} derive={0.36 + t * 0.0004} /></> : null}
			{e.lieu === 'nuages' ? <><Nuages k={e.nuages ?? 0} /><directionalLight intensity={3} /></> : null}
			{e.lieu === 'cuisine' ? <Cuisine tex={res.cuisine} porte={e.porte ?? 0} /> : null}
			{e.lieu === 'ville' ? <>
				<Ville cercles={e.cercles} centre={e.centre} />
				{e.points.filter((p) => p.f > 0.02).map((p, i) => <group key={i} position={[p.x, p.y ?? 0, p.z]} scale={2.1 * p.f}><PointGPS x={0} y={0.1} z={0} h={0} t={t} /></group>)}
				{e.trace && e.trace > 0.02 ? new Array(20).fill(0).map((_, i) => { const u = (i + 0.5) / 20, [x, z] = glissade(u); return u < e.trace! - 0.04 ? <mesh key={i} position={[x, 0.12, z]} rotation-x={-Math.PI / 2}><circleGeometry args={[0.42, 24]} /><meshBasicMaterial color={new THREE.Color(1.5, 0.36, 0.02)} /></mesh> : null; }) : null}
				{e.repere && e.repere > 0.01 ? <Repere x={0} z={0} y={2.0} h={14 * (1 - e.repere)} couleur="vert" taille={3.6} /> : null}
				{e.cielVille ? new Array(e.cielVille).fill(0).map((_, i) => <Rayon key={i} de={V([-60 + i * 40, 120, -90 + (i % 2) * 30])} vers={V([0, 2.4, 0])} t={t} decalage={i * 0.13} r={0.16} force={i === 3 ? 1.4 : 0.6} />) : null}
			</> : null}
			{e.lieu === 'rue' ? <>
				<Rue tex={res.rue} />
				{e.tel ? <group matrixAutoUpdate={false} matrix={M}>
					<Telephone image={carte} lignes={0} ombreVerre={0} allume={0.85} />
					{e.tel.point > 0.01 ? <group position={[0, 1.03 + 5 * Math.max(0, 1 - e.tel.point), -0.35]} scale={0.72}><PointGPS x={0} z={0} y={0} h={0} t={t} /></group> : null}
					<MainTel geo={res.mainTel} />
				</group> : null}
				{e.perso ? <>
					<mesh rotation-x={-Math.PI / 2} position-y={SOL} receiveShadow><planeGeometry args={[80, 80]} /><shadowMaterial transparent opacity={0.7} depthWrite={false} /></mesh>
					<group position={[0, SOL, 0]} scale={0.08}><Personne geo={res.personne} penche={e.perso.penche} gauche={{epaule: [e.perso.bras[1] * 0.4, 0, e.perso.bras[0]], coude: [e.perso.bras[1], 0, 0.25]}} droite={{epaule: [e.perso.bras[3] * 0.4, 0, e.perso.bras[2]], coude: [e.perso.bras[3], 0, 0.25]}} /></group>
				</> : null}
				{CIEL.slice(0, e.signaux).map((c, i) => <Rayon key={i} de={haut.clone().add(V(c).sub(haut).multiplyScalar(4))} evase={s > 76.98 && s < 79.08 ? 9 : 1} vers={haut.clone().add(V([(i - 1.5) * 0.5, 0, 0]))} t={t} decalage={i * 0.13} />)}
			</> : null}
			{e.sat ? <group position={e.sat.position} rotation={e.sat.rotation} scale={e.sat.taille ?? 1}><Satellite froisse={res.orbite.froisse} ouvre={e.sat.ouvre} ailes={e.sat.ailes} /></group> : null}
			{e.horloges.filter((h) => h.taille > 0.02).map((h, i) => { const q = cam.quaternion.clone(); return <group key={i} position={h.position} quaternion={q} scale={h.taille}><group rotation-z={h.tourne ?? 0}><Horloge tours={h.tours} ecart={h.ecart} or={h.or} /></group></group>; })}
			{e.regle ? <Regle a={V(e.regle.a)} b={V(e.regle.b)} k={e.regle.k} larg={e.regle.larg} face={cam.position} /> : null}
			{e.ondes ? <Ondes {...e.ondes} de={V(e.ondes.de)} axe={V(e.ondes.axe)} t={t} /> : null}
			{e.mesure && e.mesure > 0.01 ? (() => { const y0 = -13, y1 = 26.4, L = (y1 - y0) * e.mesure, b = new THREE.MeshBasicMaterial({color: new THREE.Color(1.6, 1.6, 1.6)}); return <group>
				<mesh material={b} position={[0, y1 - L / 2, 0]}><cylinderGeometry args={[0.13, 0.13, L, 12]} /></mesh>
				{new Array(11).fill(0).map((_, i) => { const y = y1 - ((y1 - y0) * i) / 10; return y >= y1 - L - 0.01 ? <mesh key={i} material={b} position={[0, y, 0]}><boxGeometry args={[i % 5 ? 1.4 : 3.2, 0.24, 0.24]} /></mesh> : null; })}
			</group>; })() : null}
		</>
	);
};

const Toile: React.FC<{e: Etat; t: number; s: number; v: Vue & {mouvement: number; dir: [number, number]}; res: Tex2; carte: THREE.Texture; attente: number; l: number; h: number}> = ({e, t, s, v, res, carte, attente, l, h}) => {
	const cam = objetCamera(v, l / h);
	return (
		<ThreeCanvas frameloop="never" width={l} height={h} dpr={1} gl={{antialias: false, preserveDrawingBuffer: true}} shadows>
			<Cadrage c={cam} />
			<Monde e={e} t={t} s={s} res={res} carte={carte} cam={cam} />
			<Rendu nettete={v.nettete} flou={v.flou} mouvement={v.mouvement} dirMouvement={v.dir} />
			<Dessin attente={attente} largeur={l} />
		</ThreeCanvas>
	);
};

/** Image coupée en deux : même horloge en haut (orbite) et en bas (rue) ; celle du haut prend de l'avance. */
const moities = (t: number) => {
	const base = etat(0), p = t < 64.9 ? 0 : t < 67.4 ? 1 : 2, k = (t - [DEBUT13, 64.9, 67.4][p]) * 0.12;
	const ent = t < DEBUT13 + 0.15 ? 1 - (t - DEBUT13) / 0.15 : 0;
	const cad: [V3, V3][] = [[[1.6 - k, 0.3, 13.5 - k], [0, 0.1, 0]], [[-1.9 + k, -0.8, 10.6 - k], [0, 0, 0]], [[0.8 - k, 0.5, 9.4 - k], [0, 0, 0]]];
	const v = (dy: number) => ({pos: cad[p][0], cible: cad[p][1].map((q, i) => q + (i === 1 ? dy * ent : 0)) as V3, fov: 34, nettete: cad[p][0][2], flou: 0.35, mouvement: ent, dir: [0, 1] as [number, number]});
	const haut: Etat = {...base, sat: {position: [-4.6, 1.6, -9], rotation: [0.08, 0.45, 0.10], ouvre: 0, ailes: -0.35, taille: 0.8}, horloges: [{position: [0.9, 0, 0.5], taille: 1.9, tours: tours13(t) + avance(t), ecart: avance(t), or: true}]};
	const bas: Etat = {...base, lieu: 'rue', sat: undefined, tel: undefined, horloges: [{position: [0.9, -0.95, 0.5], taille: 1.5, tours: tours13(t)}]};
	return {haut, bas, vh: v(8), vb: v(-8)};
};

/** Pendant la fuite du point, la caméra l'accompagne (les plans sont donnés par rapport à lui). */
const suivre = <T extends Vue>(v: T, t: number): T => {
	if (t < 71.06 || t >= 74.6) return v;
	const [x, z] = etat(t).points.map((p) => [p.x, p.z])[0], d = (p: V3): V3 => [p[0] + x, p[1], p[2] + z];
	return {...v, pos: d(v.pos), cible: d(v.cible)};
};

/** `langue` : mots, question, étiquettes et repères viennent de versions.ts ; les scènes 3D sont communes. */
export const Episode2: React.FC<{images?: number[]; langue?: 'fr' | 'en'}> = ({images, langue = 'fr'}) => {
	const {fps, width, height} = useVideoConfig(), f = useCurrentFrame(), t = (images ? images[f] : f) / fps;
	const L = VERSIONS2[langue], s = L.scene(t), coupe = s >= DEBUT13 && s < FIN13;
	const attente = useMemo(() => delayRender(`dessin de l'image ${f}`, {timeoutInMilliseconds: 240000}), [f]);
	const attente2 = useMemo(() => (coupe ? delayRender(`moitié basse, image ${f}`, {timeoutInMilliseconds: 240000}) : 0), [f, coupe]);
	const res = useEp2(), groupes = useMemo(() => grouper(L.mots), [L]);
	const v = suivre(vueA(L.plans, t, L.duree), s), e = etat(s), cam = objetCamera(v, width / height), m = coupe ? moities(s) : null;
	const carte = useMemo(() => { const x = new THREE.CanvasTexture(dessinerCarte(0, -1, 34)); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 16; return x; }, []);
	useEffect(() => () => carte.dispose(), [carte]);
	return (
		<AbsoluteFill style={{background: '#8a7a6a'}}>
			{images ? null : <Audio src={staticFile(L.son)} />}
			{res ? m ? <>
				<div key="haut" style={{position: 'absolute', top: 0, left: 0, width, height: height / 2}}><Toile e={m.haut} t={t} s={s} v={m.vh} res={res} carte={carte} attente={attente} l={width} h={height / 2} /></div>
				<div key="bas" style={{position: 'absolute', top: height / 2, left: 0, width, height: height / 2}}><Toile e={m.bas} t={t} s={s} v={m.vb} res={res} carte={carte} attente={attente2} l={width} h={height / 2} /></div>
				<div style={{position: 'absolute', top: height / 2 - 5, left: 0, width, height: 10, background: '#fff'}} />
			</> : <Toile key="plein" e={e} t={t} s={s} v={v} res={res} carte={carte} attente={attente} l={width} h={height} /> : null}
			{L.etiquettes.filter((q) => t >= q.debut && t < q.fin).map((q) => {
				const p = q.moitie && m ? (() => { const a = new THREE.Vector3(0.9 - 1.7, -1.0, 0.6).project(objetCamera(m.vh, 1080 / 960)); return {x: ((a.x + 1) / 2) * 1080, y: ((1 - a.y) / 2) * 960}; })() : projeter(cam, q.ancre);
				return <Etiquette key={q.texte + q.debut} texte={q.texte} x={q.x} y={q.y} px={p.x} py={p.y} age={t - q.debut} />;
			})}
			{L.question ? <Question {...L.question} t={t} /> : null}
			<SousTitres groupes={groupes} t={t} langue={langue} />
		</AbsoluteFill>
	);
};
