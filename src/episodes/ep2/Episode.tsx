import {ThreeCanvas} from '@remotion/three';
import {useEffect, useMemo} from 'react';
import {AbsoluteFill, Audio, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import mots from '../../../videos/2/mots.json';
import {objetCamera, projeter, vueA} from '../../camera/camera';
import {Cadrage, Dessin} from '../../camera/Dessin';
import {Rue} from '../../lieux/Rue';
import {Rendu} from '../../monde/Rendu';
import {PointGPS} from '../../objets/Effets';
import {MainTel} from '../../objets/Mains';
import {Rayon} from '../../objets/Signaux';
import {Telephone} from '../../objets/Telephone';
import {Espace, Terre} from '../../orbite/Orbite';
import {Satellite} from '../../orbite/Satellite';
import {Etiquette} from '../../ui/Etiquette';
import {grouper, SousTitres} from '../../ui/SousTitres';
import {Ville} from '../../ville/Ville';
import {dessinerCarte} from '../../ville/ville';
import {useEp2} from './ressources';
import {ETIQUETTES, etat, PLANS} from './scenes';

export const DUREE2 = 86.64;
/** Le téléphone tenu dans la main, écran vers la caméra. */
const TENU = new THREE.Matrix4().compose(new THREE.Vector3(0.2, -1.1, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2 - 0.24, 0.0, -0.05, 'ZXY')), new THREE.Vector3(1, 1, 1));
const HAUT_TEL = new THREE.Vector3(0, 0.5, -6.05).applyMatrix4(TENU);
const CIEL: [number, number, number][] = [[-26, 60, -62], [-9, 66, -70], [11, 64, -66], [30, 58, -60]];

export const Episode2: React.FC<{images?: number[]}> = ({images}) => {
	const {fps, width, height} = useVideoConfig(), f = useCurrentFrame(), t = (images ? images[f] : f) / fps;
	const attente = useMemo(() => delayRender(`dessin de l'image ${f}`, {timeoutInMilliseconds: 240000}), [f]);
	const res = useEp2(), groupes = useMemo(() => grouper(mots), []);
	const v = vueA(PLANS, t, DUREE2), e = etat(t), cam = objetCamera(v, width / height);
	const carte = useMemo(() => { const x = new THREE.CanvasTexture(dessinerCarte(0, -1, 34)); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 16; return x; }, []);
	useEffect(() => () => carte.dispose(), [carte]);
	return (
		<AbsoluteFill style={{background: '#8a7a6a'}}>
			{images ? null : <Audio src={staticFile('voix-2.mp3')} />}
			{res ? (
				<ThreeCanvas frameloop="never" width={width} height={height} dpr={1} gl={{antialias: false, preserveDrawingBuffer: true}} shadows>
					<Cadrage c={cam} />
					{e.lieu === 'orbite' ? <>
						<Espace />
						<Terre tex={res.orbite} {...e.terre} derive={0.36 + t * 0.0004} />
						{e.sat ? <group position={e.sat.position} rotation={e.sat.rotation}><Satellite froisse={res.orbite.froisse} ouvre={e.sat.ouvre} ailes={e.sat.ailes} /></group> : null}
					</> : e.lieu === 'ville' ? <>
						<Ville cercles={e.cercles} />
						{e.points.filter((p) => p.f > 0.02).map((p, i) => <group key={i} position={[p.x, 0, p.z]} scale={2.1 * p.f}><PointGPS x={0} y={0.1} z={0} h={0} t={t} /></group>)}
					</> : <>
						<Rue tex={res.rue} />
						<group matrixAutoUpdate={false} matrix={TENU}>
							<Telephone image={carte} lignes={0} ombreVerre={0} allume={0.85} />
							<group position={[0, 1.03, -0.35]} scale={0.72}><PointGPS x={0} z={0} y={0} h={0} t={t} /></group>
							<MainTel geo={res.mainTel} />
						</group>
						{CIEL.slice(0, e.signaux).map((c, i) => <Rayon key={i} de={new THREE.Vector3(...c)} vers={HAUT_TEL.clone().add(new THREE.Vector3((i - 1.5) * 0.5, 0, 0))} t={t} decalage={i * 0.13} />)}
					</>}
					<Rendu nettete={v.nettete} flou={v.flou} mouvement={v.mouvement} dirMouvement={v.dir} />
					<Dessin attente={attente} largeur={width} />
				</ThreeCanvas>
			) : null}
			{ETIQUETTES.filter((q) => t >= q.debut && t < q.fin).map((q) => { const p = projeter(cam, q.ancre); return <Etiquette key={q.texte + q.debut} texte={q.texte} x={q.x} y={q.y} px={p.x} py={p.y} age={t - q.debut} />; })}
			<SousTitres groupes={groupes} t={t} />
		</AbsoluteFill>
	);
};
