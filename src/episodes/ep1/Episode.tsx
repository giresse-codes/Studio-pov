import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import mots from '../../../videos/1/mots.json';
import {objetCamera, projeter, vueA} from '../../camera/camera';
import {Arbres} from '../../monde/Arbres';
import {Ciel, Lumiere} from '../../monde/Ciel';
import {Herbe} from '../../monde/Herbe';
import {Pluie} from '../../monde/Pluie';
import {Rendu} from '../../monde/Rendu';
import {Terrain} from '../../monde/Terrain';
import {useRessources} from '../../monde/ressources';
import {Reflet} from '../../objets/Reflet';
import {Stylo} from '../../objets/Stylo';
import {EMPREINTE, LARG, LONG, Telephone} from '../../objets/Telephone';
import {Etiquette} from '../../ui/Etiquette';
import {grouper, SousTitres} from '../../ui/SousTitres';
import {ETIQUETTES, etat, PLANS} from './scenes';

export const DUREE = 78.74;
// un arbre tout près du téléphone donne l'échelle
const ARBRES = [{x: -5.6, z: -9.2, h: 4.6, modele: 0, tour: 1}, {x: 13, z: -22, h: 5}, {x: -19, z: -20, h: 5.4}, {x: 1, z: -34, h: 5}, {x: -12, z: -38, h: 5.6}, {x: 22, z: -44, h: 5.6}, {x: -32, z: -40, h: 5.4}, {x: -4, z: -58, h: 5.8}, {x: -24, z: -62, h: 5.4}, {x: 12, z: -70, h: 5.8}];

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
	const res = useRessources();
	const groupes = useMemo(() => grouper(mots), []);
	const v = vueA(PLANS, t, DUREE), e = etat(t), cam = objetCamera(v, width / height);
	return (
		<AbsoluteFill style={{background: '#a9c4dc'}}>
			<Audio src={staticFile('voix-1.mp3')} />
			{res ? (
				<ThreeCanvas width={width} height={height} dpr={1} gl={{antialias: false, preserveDrawingBuffer: true}} shadows>
					<Cadrage c={cam} />
					<Ciel t={t} tex={res.ciel} pluie={e.pluie} />
					<Lumiere pluie={e.pluie} />
					<Terrain mouille={e.pluie} />
					<Herbe t={t} empreinte={EMPREINTE} vent={1 + e.pluie} />
					<Arbres tex={res.arbres} proches={ARBRES} />
					<Telephone ecran={e.ecran} avancee={e.avancee} allume={e.allume} eclate={e.eclate} inclinaisonVerre={e.inclinaison}
						sansVerre={e.sansVerre} sansIsolant={e.sansIsolant} lignes={e.lignes} charge={e.charge} mouille={e.pluie} ombreVerre={1 - 0.8 * e.pluie} />
					{e.stylo ? <><Stylo {...e.stylo} /><Reflet><Stylo {...e.stylo} /></Reflet></> : null}
					<Pluie t={t} force={e.pluie} camera={cam.position} surface={{largeur: LARG - 0.3, longueur: LONG - 0.3, y: 1.02}} />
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
