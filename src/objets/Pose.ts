import * as THREE from 'three';
import type {Membre, Pose4} from './Perso4';

type V3 = [number, number, number];
const E = (r: V3) => new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), v3 = (p: V3) => new THREE.Vector3(...p), base = (tour: number, penche: V3) => E([0, tour, 0]).multiply(E(penche));
/** Bras à deux segments : la main (`serre` : le poing) va en `cible` (repère du monde), la barre tenue suit `axe`. `s` : 1 bras droit, −1 bras gauche. */
export const bras = (position: V3, tour: number, penche: V3, s: number, cible: V3, axe: V3, serre: boolean, pole: V3 = [1, -0.7, 0.25], /** point tenu, dans le repère de l'avant-bras */ prise?: V3): Membre => {
	const inv = base(tour, penche).invert(), loc = (q: THREE.Vector3) => { q.applyQuaternion(inv); q.x *= s; return q; };
	const H = loc(v3(cible).sub(v3(position))).sub(new THREE.Vector3(19, 137.5, 0.5)), ax = loc(v3(axe)), v = prise ? v3(prise) : serre ? new THREE.Vector3(-2.2, -35.5, 0) : new THREE.Vector3(0, -31, 0), L1 = 27, L2 = v.length(), D = Math.min(L1 + L2 - 0.3, Math.max(12, H.length())), h = H.clone().normalize();
	const x = (L1 * L1 - L2 * L2 + D * D) / (2 * D), y = Math.sqrt(Math.max(0, L1 * L1 - x * x)), po = v3(pole); po.addScaledVector(h, -po.dot(h)).normalize(); const C = h.clone().multiplyScalar(x).addScaledVector(po, y), F = h.clone().multiplyScalar(D);
	const rep = (a: THREE.Vector3, z: THREE.Vector3) => { const e1 = a.clone().normalize(), e3 = z.clone().addScaledVector(e1, -z.dot(e1)).normalize(); return new THREE.Matrix4().makeBasis(e1, e3.clone().cross(e1), e3); }, n = h.clone().cross(po).normalize();
	const R1 = new THREE.Quaternion().setFromRotationMatrix(rep(C, n).multiply(rep(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, 1)).transpose())), R2 = new THREE.Quaternion().setFromRotationMatrix(rep(F.sub(C), ax).multiply(rep(v, new THREE.Vector3(0, 0, 1)).transpose()));
	const eu = (q: THREE.Quaternion): V3 => { const e = new THREE.Euler().setFromQuaternion(q); return [e.x, e.y, e.z]; }; return {epaule: eu(R1), coude: eu(R1.clone().invert().multiply(R2)), serre};
};
export const LIBRE: Membre = {epaule: [0.06, 0, 0.10], coude: [0.28, 0, -0.06]};
/** Point du monde → centre de la tête et bouche d'un personnage debout. */
export const visage = (position: V3, tour: number, pose: Pose4, decale: V3 = [0, 0, 0]): V3 => { const q = base(tour, pose.penche ?? [0, 0, 0]), h = new THREE.Vector3(decale[0], 15.4 + decale[1], -3.2 + decale[2]).applyQuaternion(E(pose.tete)).add(new THREE.Vector3(0, 145, 1.5)).applyQuaternion(q); return [position[0] + h.x, position[1] + h.y, position[2] + h.z]; };
