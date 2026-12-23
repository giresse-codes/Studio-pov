import {interpolate} from 'remotion';
import * as THREE from 'three';

export type Vue = {pos: [number, number, number]; cible: [number, number, number]; fov: number; nettete?: number; flou?: number};
/** Un plan : du point A au point B, toujours en léger mouvement. */
export type Plan = {debut: number; de: Vue; a: Vue; /** changement de lieu : la caméra pivote d'un coup dans cette direction d'écran, au lieu de voyager */ coupe?: [number, number]; /** > 1 : part vite et se pose */ pose?: number};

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

/** Tourne la caméra sur place vers `dir` (droite, haut), avec le flou qui va avec. */
const pivoter = (v: Vue, dir: [number, number], k: number, flou: number): Vue & {mouvement: number; dir: [number, number]} => {
	const c = objetCamera(v, 9 / 16), l = new THREE.Vector3(...v.cible).distanceTo(c.position);
	const d = new THREE.Vector3(dir[0] * k * 0.55, dir[1] * k * 0.55, -1).normalize().multiplyScalar(l).applyQuaternion(c.quaternion).add(c.position);
	return {...v, cible: [d.x, d.y, d.z], mouvement: Math.min(1, 0.25 + flou), dir};
};

export const vueA = (plans: Plan[], t: number, fin: number): Vue & {mouvement: number; dir: [number, number]} => {
	let i = plans.findIndex((p, k) => t >= p.debut && (k === plans.length - 1 || t < plans[k + 1].debut));
	if (i < 0) i = 0;
	const dans = (j: number) => melV(plans[j].de, plans[j].a,
		1 - (1 - interpolate(t, [plans[j].debut, plans[j + 1]?.debut ?? fin], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})) ** (plans[j].pose ?? 1));
	const suite = plans[i + 1]?.coupe, reste = suite ? (plans[i + 1].debut - t) / 0.12 : 1;
	if (suite && reste < 1) return pivoter(dans(i), suite, (1 - reste) ** 2, 1 - reste);
	const ici = plans[i].coupe, ke = (t - plans[i].debut) / 0.15;
	if (ici) return ke < 1 ? pivoter(dans(i), ici, -((1 - ke) ** 2), 1 - ke) : {...dans(i), mouvement: 0, dir: [0, 0]};
	const v = dans(i), k = (t - plans[i].debut) / TRANSITION;
	if (i === 0 || k >= 1) return {...v, mouvement: 0, dir: [0, 0]};
	const av = dans(i - 1), m = melV(av, v, doux(k)), c = objetCamera(m, 9 / 16);
	const p = new THREE.Vector3(...v.cible).project(c), l = Math.hypot(p.x, p.y);
	// sens du flou : celui du mouvement de la caméra à l'écran
	const d = l > 0.02 ? l : Math.abs(v.pos[0] - av.pos[0]) > 1 ? -1 : 0;
	return {...m, mouvement: Math.sin(Math.PI * k), dir: d > 0 ? [p.x / l, p.y / l] : d < 0 ? [1, 0] : [0, 0]};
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
