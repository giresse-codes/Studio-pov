import type {Plan, Vue} from '../../camera/camera';
import type {Cercle} from '../../ville/Ville';

type V3 = [number, number, number];
export const rampe = (t: number, a: number, b: number, de = 0, vers = 1) => de + (vers - de) * Math.min(1, Math.max(0, (t - a) / (b - a)));
const doux = (x: number) => x * x * (3 - 2 * x);
export const glisse = (t: number, a: number, b: number, de = 0, vers = 1) => de + (vers - de) * doux(rampe(t, a, b));
/** Déplacement qui se pose avec un petit rebond. */
export const pose = (t: number, d: number, duree = 0.5) => { const x = (t - d) / duree; return x <= 0 ? 0 : 1 - Math.exp(-5.2 * x) * Math.cos(7.5 * x); };
const vu = (pos: V3, cible: V3, fov: number, nettete: number, flou: number): Vue => ({pos, cible, fov, nettete, flou});
const plan = (debut: number, p0: V3, c0: V3, p1: V3, c1: V3, fov = 45, nettete = 27, flou = 0): Plan => ({debut, de: vu(p0, c0, fov, nettete, flou), a: vu(p1, c1, fov, nettete, flou)});

export type Etiq = {texte: string; ancre: V3; x: number; y: number; debut: number; fin: number};
export type Etat = {
	lieu: 'orbite' | 'rue' | 'ville';
	sat?: {position: V3; rotation: V3; ouvre: number; ailes: number}; terre: {position: V3; rayon: number; tour: number; penche: number};
	cercles: Cercle[]; points: {x: number; z: number; f: number}[]; signaux: number;
};

/** Images fixes à valider : scènes 1, 4, 10 et 15 (les autres scènes viennent après validation). */
export const PLANS: Plan[] = [
	plan(0, [0, -0.6, 17], [0.4, 0.4, 0], [0.5, -0.9, 16.4], [0.6, 0.6, 0], 50),
	plan(11.6, [8.6, 2.4, 21.5], [0, -1.7, 0], [7.6, 1.8, 20.6], [0, -1.7, 0], 46),
	plan(45.3, [30, 92, 52], [0, 0, 2], [27, 87, 48], [0, 0, 2], 42, 108, 0.1),
	plan(74.4, [2.6, 1.2, 30], [-0.2, 1.2, 0], [2.0, 1.0, 28.8], [-0.2, 1.2, 0], 45, 29, 0.30),
];
/** Point où se trouve le passant : le carrefour (0,0). Les trois cercles s'y coupent. */
export const CERCLES: {x: number; z: number; r: number}[] = [[-15.5, 11.5], [17.5, 12.5], [1.5, -21]].map(([x, z]) => ({x, z, r: Math.hypot(x, z)}));
/** Seconde intersection des deux premiers cercles : symétrique de l'origine par rapport à la droite des centres. */
const autre = (() => { const [a, b] = CERCLES, dx = b.x - a.x, dz = b.z - a.z, k = (-a.x * dx - a.z * dz) / (dx * dx + dz * dz); return {x: 2 * (a.x + k * dx), z: 2 * (a.z + k * dz)}; })();

export const etat = (t: number): Etat => {
	const e: Etat = {lieu: 'orbite', terre: {position: [70, -352, -400], rayon: 330, tour: -0.92, penche: -0.50}, cercles: [], points: [], signaux: 0};
	if (t < 11.6) { // il fonce vers la caméra et la frôle
		const k = rampe(t, -1.6, 4.1), z = -30 + 54 * k ** 1.7;
		return {...e, sat: {position: [-4.4 + 7.4 * k, 4.6 - 2.6 * k, z], rotation: [0.24 - 0.1 * k, 0.62 - 0.34 * k, -0.34 + 0.12 * k], ouvre: 0, ailes: -0.35}};
	}
	if (t < 45.3) return {...e, terre: {...e.terre, position: [-30, -360, -400]}, sat: {position: [0, 0, 0], rotation: [0.04, 0.10 + (t - 14) * 0.02, 0.05], ouvre: pose(t, 11.9, 0.9), ailes: -0.35}};
	if (t < 74.4) {
		const c: Cercle[] = [{...CERCLES[0], k: 1, force: 0.8}, {...CERCLES[1], k: glisse(t, 45.55, 46.2), force: 0.8}, {...CERCLES[2], k: glisse(t, 47.3, 47.95)}].filter((q) => q.k > 0);
		return {...e, lieu: 'ville', cercles: c, points: [{x: 0, z: 0, f: 1}, {...autre, f: 1 - glisse(t, 47.95, 48.3)}]};
	}
	return {...e, lieu: 'rue', signaux: 4};
};
export const ETIQUETTES: Etiq[] = [
	{texte: 'HORLOGE', ancre: [0.1, 0.7, 1.5], x: 820, y: 200, debut: 14.46, fin: 17.4},
	{texte: 'ANTENNE', ancre: [1.3, -3.6, 1.3], x: 830, y: 1400, debut: 15.6, fin: 17.4},
];
