import {interpolate} from 'remotion';
import * as THREE from 'three';

export type Vue = {pos: [number, number, number]; cible: [number, number, number]; fov: number; nettete?: number; flou?: number};
/** Un plan : du point A au point B, toujours en léger mouvement. */
export type Plan = {debut: number; de: Vue; a: Vue};

const TRANSITION = 7 / 30; // déplacement rapide de 7 images entre deux plans
const doux = (x: number) => x * x * (3 - 2 * x);
const mel = (a: number, b: number, k: number) => a + (b - a) * k;
const melV = (a: Vue, b: Vue, k: number): Vue => ({
	pos: a.pos.map((v, i) => mel(v, b.pos[i], k)) as Vue['pos'],
	cible: a.cible.map((v, i) => mel(v, b.cible[i], k)) as Vue['cible'],
	fov: mel(a.fov, b.fov, k),
	nettete: mel(a.nettete ?? 10, b.nettete ?? 10, k),
	flou: mel(a.flou ?? 0, b.flou ?? 0, k),
});

export const vueA = (plans: Plan[], t: number, fin: number): Vue & {mouvement: number} => {
	let i = plans.findIndex((p, k) => t >= p.debut && (k === plans.length - 1 || t < plans[k + 1].debut));
	if (i < 0) i = 0;
	const dans = (j: number) => melV(plans[j].de, plans[j].a,
		interpolate(t, [plans[j].debut, plans[j + 1]?.debut ?? fin], [0, 1], {extrapolateLeft: 'clamp'}));
	const v = dans(i), k = (t - plans[i].debut) / TRANSITION;
	if (i === 0 || k >= 1) return {...v, mouvement: 0};
	return {...melV(dans(i - 1), v, doux(k)), mouvement: Math.sin(Math.PI * k)};
};

export const objetCamera = (v: Vue, aspect: number) => {
	const c = new THREE.PerspectiveCamera(v.fov, aspect, 0.08, 1500);
	c.position.set(...v.pos);
	c.lookAt(...v.cible);
	c.updateMatrixWorld();
	return c;
};
/** Position à l'écran (0-1080, 0-1920) d'un point du monde, pour les étiquettes. */
export const projeter = (c: THREE.PerspectiveCamera, p: [number, number, number]) => {
	const v = new THREE.Vector3(...p).project(c);
	return {x: ((v.x + 1) / 2) * 1080, y: ((1 - v.y) / 2) * 1920};
};
