import {interpolate} from 'remotion';
import type {Plan} from '../../camera/camera';
import {FERME, NV, xV, zH, type Eclate} from '../../objets/Telephone';
import type {NomLieu} from '../../lieux/Lieu';
import type {Ecran} from '../../objets/ecran';

const borne = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
/** Déplacement qui se pose avec un petit rebond. */
export const pose = (t: number, d: number, duree = 0.5) => {
	const x = (t - d) / duree;
	if (x <= 0) return 0;
	return 1 - Math.exp(-5.2 * x) * Math.cos(7.5 * x);
};

export type Etiq = {texte: string; ancre: [number, number, number]; x: number; y: number; debut: number; fin: number};
export type Etat = {
	stylo?: {position: [number, number, number]; rotation: [number, number, number]};
	lieu: NomLieu; ecran: Ecran; avancee: number; allume: number; eclate: Eclate; inclinaison: number;
	sansVerre: boolean; sansIsolant: boolean; lignes: number; charge?: (i: number, j: number) => number; pluie: number;
};

// Scènes 1, 5, 7 et 14 : les autres seront ajoutées après validation du style.
export const PLANS: Plan[] = [
	{debut: 0,
		de: {pos: [15.8, 14.2, 24], cible: [0.5, 3.7, -0.6], fov: 45, nettete: 27, flou: 0.42}, a: {pos: [15.1, 13.6, 23.2], cible: [0.5, 3.7, -0.6], fov: 45, nettete: 27, flou: 0.42}},
	{debut: 15.84,
		de: {pos: [15.4, 9.6, 23.4], cible: [0.4, 5.0, -0.4], fov: 46, nettete: 27, flou: 0.42}, a: {pos: [13.8, 9.0, 24.4], cible: [0.4, 5.3, -0.4], fov: 46, nettete: 27, flou: 0.42}},
	{debut: 23.7,
		de: {pos: [0.95, 1.52, 5.6], cible: [-0.35, 0.42, 1.4], fov: 40, nettete: 2.4, flou: 0.55},
		a: {pos: [0.8, 1.46, 5.2], cible: [-0.4, 0.45, 1.0], fov: 40, nettete: 2.4, flou: 0.55}},
	{debut: 63.82,
		de: {pos: [13.2, 12.4, 20.6], cible: [-0.35, 2.5, -0.3], fov: 45, nettete: 27, flou: 0.42}, a: {pos: [12.7, 12.0, 20.0], cible: [-0.35, 2.5, -0.3], fov: 45, nettete: 27, flou: 0.42}},
];

export const etat = (t: number): Etat => {
	const e: Etat = {lieu: 'bureau', ecran: 'accueil', avancee: 1, allume: 1, eclate: FERME, inclinaison: 0, sansVerre: false, sansIsolant: false, lignes: 0, pluie: 0};
	if (t < 3.4) {
		// deux coups sur le verre : 1,20 s puis 2,35 s
		const h = t < 1.2 ? 15 * (1 - (t / 1.2) ** 2)
			: t < 2.35 ? 1.5 * Math.sin((Math.PI * (t - 1.2)) / 1.15)
			: 0.5 * Math.abs(Math.sin((Math.PI * (t - 2.35)) / 0.55)) * Math.exp(-(t - 2.35) * 2);
		const p = 0.17 + 0.03 * Math.sin(t * 5);
		return {...e, ecran: 'verrou', stylo: {position: [0.9, 1.035 + h, 0.9], rotation: [-0.10, t * 0.15, -p]}};
	}
	if (t < 19) {
		const m = (d: number, h: number) => h * pose(t, d, 0.62);
		return {...e, lignes: 1, allume: interpolate(t, [15.9, 16.3], [1, 0.35], borne), inclinaison: 0.13 * pose(t, 16.05, 0.7),
			eclate: {verre: m(16.0, 7.6), lignesH: m(16.35, 5.35), isolant: m(16.65, 4.0), lignesV: m(16.9, 2.75), affichage: m(17.15, 1.25)}};
	}
	if (t < 27) {
		// un croisement s'allume, puis la vague court jusqu'au bout de la grille
		const i0 = 16, j0 = 4;
		return {...e, ecran: 'fond', sansVerre: true, sansIsolant: true, lignes: 0.62, allume: 0.45,
			charge: (i, j) => {
				const d = Math.hypot(xV(j) - xV(j0), zH(i) - zH(i0));
				const k = i === i0 && j === j0 ? interpolate(t, [23.9, 24.15], [0, 1], borne) : interpolate(t - 24.75 - d * 0.085, [0, 0.12, 0.5], [0, 1.25, 0.85], borne);
				return k * (0.92 + 0.08 * Math.sin(t * 5 + i * 1.3 + j * NV));
			}};
	}
	return {...e, lieu: 'terrasse', ecran: 'fou', avancee: interpolate(t, [64.6, 66.2], [0, 1], borne), pluie: interpolate(t, [63.8, 64.3], [0.4, 1], borne)};
};

export const ETIQUETTES: Etiq[] = [
	{texte: 'VERRE', ancre: [-1.5, 8.1, 2.5], x: 180, y: 250, debut: 16.96, fin: 18.9},
	{texte: 'GRILLE', ancre: [2.6, 6.2, 0.5], x: 900, y: 560, debut: 17.58, fin: 18.9},
];
