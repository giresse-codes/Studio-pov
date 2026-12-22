import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import mots from '../../../videos/1/mots.json';
import {objetCamera, projeter, vueA} from '../../camera/camera';
import {Lieu} from '../../lieux/Lieu';
import {useLieux} from '../../lieux/ressources';
import {Pluie} from '../../monde/Pluie';
import {Rendu} from '../../monde/Rendu';
import {Reflet} from '../../objets/Reflet';
import {Stylo} from '../../objets/Stylo';
import {LARG, LONG, Telephone} from '../../objets/Telephone';
import {Etiquette} from '../../ui/Etiquette';
import {grouper, SousTitres} from '../../ui/SousTitres';
import {ETIQUETTES, etat, PLANS} from './scenes';

export const DUREE = 78.74;

const Cadrage: React.FC<{c: THREE.PerspectiveCamera}> = ({c}) => {
	const {camera} = useThree();
	const k = camera as THREE.PerspectiveCamera;
	const pose = () => {
		k.position.copy(c.position); k.quaternion.copy(c.quaternion);
		k.fov = c.fov; k.near = c.near; k.far = c.far; k.aspect = c.aspect;
		k.updateProjectionMatrix(); k.updateMatrixWorld();
	};
	pose();
	useLayoutEffect(pose);
	return null;
};

export const Episode1: React.FC = () => {
	const {fps, width, height} = useVideoConfig();
	const t = useCurrentFrame() / fps;
	const res = useLieux();
	const groupes = useMemo(() => grouper(mots), []);
	const v = vueA(PLANS, t, DUREE), e = etat(t), cam = objetCamera(v, width / height);
	return (
		<AbsoluteFill style={{background: '#b9a68c'}}>
			<Audio src={staticFile('voix-1.mp3')} />
			{res ? (
				<ThreeCanvas width={width} height={height} dpr={1} gl={{antialias: false, preserveDrawingBuffer: true}} shadows>
					<Cadrage c={cam} />
					<Lieu nom={e.lieu} tex={res} mouille={e.pluie} />
					<Telephone ecran={e.ecran} avancee={e.avancee} allume={e.allume} eclate={e.eclate} inclinaisonVerre={e.inclinaison}
						sansVerre={e.sansVerre} sansIsolant={e.sansIsolant} lignes={e.lignes} charge={e.charge} mouille={e.pluie} ombreVerre={1 - 0.8 * e.pluie} />
					{e.stylo ? <><Stylo {...e.stylo} /><Reflet><Stylo {...e.stylo} /></Reflet></> : null}
					<Pluie t={t} force={e.pluie} camera={cam.position} surface={{largeur: LARG - 0.3, longueur: LONG - 0.3, y: 1.02}} />
					<Pluie t={t + 40} force={e.pluie} camera={cam.position} surface={{largeur: 34, longueur: 44, y: 0.01, z: -4}} sansTrainees />
					<Rendu nettete={v.nettete} flou={v.flou} mouvement={v.mouvement} />
				</ThreeCanvas>
			) : null}
			{ETIQUETTES.filter((q) => t >= q.debut && t < q.fin).map((q) => {
				const p = projeter(cam, q.ancre);
				return <Etiquette key={q.texte} texte={q.texte} x={q.x} y={q.y} px={p.x} py={p.y} age={t - q.debut} />;
			})}
			<SousTitres groupes={groupes} t={t} />
		</AbsoluteFill>
	);
};
