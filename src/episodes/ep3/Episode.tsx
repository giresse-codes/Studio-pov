import {ThreeCanvas} from '@remotion/three';
import {useMemo} from 'react';
import {AbsoluteFill, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import mots from '../../../videos/3/mots.json';
import {objetCamera, vueA} from '../../camera/camera';
import {Cadrage, Dessin} from '../../camera/Dessin';
import {CuisineEte, Vapeur} from '../../lieux/CuisineEte';
import {Rendu} from '../../monde/Rendu';
import {Billes, hasard} from '../../objets/Billes';
import {RANGS_EVAP, Z_EVAP} from '../../objets/circuit';
import {ETAGERES, FENETRE, Frigo, TuyauOuvert} from '../../objets/Frigo';
import {Humain} from '../../objets/Humain';
import {grouper, SousTitres} from '../../ui/SousTitres';
import {useEp3} from './ressources';
import {etat, PLACE, PLANS} from './scenes';

export const DUREE3 = 86.64;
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

export const Episode3: React.FC<{images?: number[]}> = ({images}) => {
	const {fps, width, height} = useVideoConfig(), f = useCurrentFrame(), t = (images ? images[f] : f) / fps;
	const attente = useMemo(() => delayRender(`dessin de l'image ${f}`, {timeoutInMilliseconds: 240000}), [f]);
	const res = useEp3(), groupes = useMemo(() => grouper(mots), []), v = vueA(PLANS, t, DUREE3), e = etat(t), cam = objetCamera(v, width / height);
	return (
		<AbsoluteFill style={{background: '#cdb999'}}>
			{res ? <ThreeCanvas frameloop="never" width={width} height={height} dpr={1} gl={{antialias: false, preserveDrawingBuffer: true}} shadows>
				<Cadrage c={cam} />
				<CuisineEte tex={res.cuisine} t={t} table={e.table} ouvert={e.ouvert} contreJour={e.contreJour} />
				<group position={e.frigo.position} rotation-y={e.frigo.tour}>
					<Frigo porte={e.porte} eclate={e.eclate} coupe={e.coupe} lampe={e.lampe} t={t} />
					{e.coupe ? <TuyauOuvert t={t} /> : null}
					{e.yaourts ? <Billes p={versTuyau(t)} /> : null}
				</group>
				{e.ronde ? <Billes p={ronde(t)} /> : null}
				{e.perso ? <group position={e.perso.position} rotation-y={e.perso.tour} scale={0.1}><Humain geo={res.humain} pose={e.perso.pose} /></group> : null}
				{e.vapeur ? <>{[0, 1, 2].map((i) => <Vapeur key={i} t={t} position={[(i - 1) * 1.2, 12.9 + i * 0.25, PLACE[2] + 1.4 + i * 1.1]} taille={[6.5, 4.6]} graine={i * 5.3} force={0.42 * e.vapeur!} />)}</> : null}
				<Rendu nettete={v.nettete} flou={v.flou} mouvement={v.mouvement} dirMouvement={v.dir} />
				<Dessin attente={attente} largeur={width} />
			</ThreeCanvas> : null}
			<SousTitres groupes={groupes} t={t} />
		</AbsoluteFill>
	);
};
