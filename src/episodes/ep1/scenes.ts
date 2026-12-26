import {interpolate} from 'remotion';
import type {Plan, Vue} from '../../camera/camera';
import type {NomLieu} from '../../lieux/Lieu';
import type {Ecran} from '../../objets/ecran';
import {FERME, NH, xV, zH, type Eclate} from '../../objets/Telephone';

type V3 = [number, number, number];
const borne = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
/** Va de `de` (en a) à `vers` (en b). Bornes décroissantes acceptées. */
const rampe = (t: number, a: number, b: number, de = 0, vers = 1) => de + (vers - de) * Math.min(1, Math.max(0, (t - a) / (b - a)));
const doux = (x: number) => x * x * (3 - 2 * x);
const glisse = (t: number, a: number, b: number, de = 0, vers = 1) => de + (vers - de) * doux(rampe(t, a, b));
/** Déplacement qui se pose avec un petit rebond. */
export const pose = (t: number, d: number, duree = 0.5) => {
	const x = (t - d) / duree;
	return x <= 0 ? 0 : 1 - Math.exp(-5.2 * x) * Math.cos(7.5 * x);
};
/** Chute sur le verre puis rebonds : hauteur au-dessus de la surface. */
export const chute = (t: number, h: number, impact: number, rebond: number, duree: number) => {
	if (t < impact) return h * (1 - rampe(t, impact - 0.75, impact) ** 2);
	let d = impact, r = rebond, l = duree;
	while (t > d + l && l > 0.08) { d += l; r *= 0.3; l *= 0.6; }
	return l <= 0.08 ? 0 : r * 4 * ((t - d) / l) * (1 - (t - d) / l);
};

export type Etiq = {texte: string; ancre: V3; x: number; y: number; debut: number; fin: number};
export type Etat = {
	lieu: NomLieu | 'nuages' | 'orbite'; ecran: Ecran; avancee: number; allume: number; eclate: Eclate; inclinaison: number;
	sansVerre: boolean; sansIsolant: boolean; sansAffichage: boolean; lignes: number; deroule: number; voileIsolant: number;
	poseH?: (i: number) => V3 | null; poseV?: (j: number) => V3 | null; charge?: (i: number, j: number) => number;
	pluie: number; neige: boolean; k: number; coupe?: number; prise: (x: number) => number; apparition: number;
	stylo?: {position: V3; rotation: V3}; saucisse?: {position: V3; rotation: V3; gant?: boolean};
	main?: {contact: V3; angle: number; cap: number; miroir?: boolean};
	colonnes?: (i: number, j: number) => number; impulsions: {ligne: number; k: number; faible: number; bord: number; xb?: number}[]; balayage: {i: number; f: number}[];
	empreinte?: {x: number; z: number; force: number};
	repere?: {x: number; z: number; h: number}; gps?: {x: number; z: number; h: number};
};

export const VERRE = 1.03; // dessus du verre
export const ZC = zH(14); // plan de coupe (scènes 8 et 9)
const IC = 11, JC = 5, XD = xV(JC), ZD = zH(IC); // point touché, scènes 11 à 13
const COUPE: Eclate = {...FERME, verre: 0.34, lignesH: 0.17, isolant: 0.09};
export const H_COL = 1.05;
const creux = (i: number, j: number) => Math.exp(-(((xV(j) - XD) / 0.62) ** 2 + ((zH(i) - ZD) / 0.74) ** 2) * 0.62);

const vu = (pos: V3, cible: V3, fov: number, nettete: number, flou: number): Vue => ({pos, cible, fov, nettete, flou});
export const plan = (debut: number, p0: V3, c0: V3, p1: V3, c1: V3, fov = 45, nettete = 27, flou = 0.42): Plan => ({debut, de: vu(p0, c0, fov, nettete, flou), a: vu(p1, c1, fov, nettete, flou)});

/** Un plan toutes les 1,2 à 3 s. Les changements d'état tombent au milieu du flou de transition. */
export const PLANS: Plan[] = [
	// 1. stylo
	plan(0, [15.8, 14.2, 24], [0.5, 3.7, -0.6], [15.1, 13.6, 23.2], [0.5, 3.7, -0.6]),
	plan(2.2, [7.6, 4.2, 11.6], [0.4, 1.9, 0.4], [7.0, 3.9, 11.0], [0.4, 1.9, 0.4], 42, 13, 0.5),
	// 2. saucisse
	plan(3.38, [14.6, 13.2, 23.6], [0.3, 4.2, -0.6], [14.0, 12.4, 22.4], [0.3, 4.2, -0.6]),
	plan(4.78, [-7.4, 5.8, 13.4], [-0.1, 1.7, -0.6], [-6.8, 5.6, 12.6], [-0.1, 1.7, -0.6], 44, 14, 0.45),
	// 3. hiver, 2010
	plan(5.72, [13.6, 10.6, 25], [0, 4.6, 0], [13, 10.0, 24], [0, 4.6, 0], 46),
	plan(7.0, [15.4, 13.4, 22.6], [0.4, 3.2, 0], [14.6, 12.8, 21.6], [0.4, 3.2, 0], 45),
	plan(8.8, [8.6, 8.2, 14.6], [0.2, 1.6, 0.4], [8.0, 7.8, 13.8], [0.2, 1.6, 0.4], 44, 13.6, 0.28),
	plan(10.9, [19.6, 9.4, 13.6], [0.4, 5.6, 0], [18.6, 9.0, 12.9], [0.4, 5.6, 0], 48, 23, 0.4),
	// 4. doigt ou saucisse ?
	plan(12.5, [0.5, 2.6, 17.5], [0.1, 4.9, 0], [0.4, 2.5, 16.6], [0.1, 4.9, 0], 45, 17, 0.5),
	plan(14.1, [3.6, 3.2, 12.4], [0.2, 3.3, 0], [3.2, 3.0, 11.6], [0.2, 3.3, 0], 45, 12.5, 0.55),
	// 5. on l'ouvre
	plan(15.72, [15.4, 9.6, 23.4], [0.4, 5.0, -0.4], [13.8, 9.0, 24.4], [0.4, 5.3, -0.4], 46),
	plan(17.5, [13.4, 8.2, 20.4], [0.6, 5.0, -0.4], [12.6, 7.9, 20.0], [0.6, 5.0, -0.4], 46, 23),
	// 6. les lignes se posent
	plan(18.9, [12.6, 11.2, 18.6], [0.1, 2.0, -0.4], [12.0, 10.8, 18.0], [0.1, 2.0, -0.4], 45, 21),
	plan(20.02, [-11.2, 9.6, 18.2], [0.2, 1.7, -0.2], [-10.7, 9.2, 17.6], [0.2, 1.7, -0.2], 45, 21),
	plan(21.1, [11.4, 11.8, 17.8], [0, 1.5, -0.4], [10.8, 11.3, 17.0], [0, 1.5, -0.4], 44, 21),
	plan(22.2, [1.6, 3.4, 8.6], [-0.2, 0.7, 0.2], [1.3, 3.1, 8.1], [-0.2, 0.7, 0.2], 42, 8, 0.45),
	// 7. la charge
	plan(23.58, [0.95, 2.15, 6.5], [-0.28, 0.72, 3.0], [0.8, 2.05, 6.2], [-0.28, 0.72, 3.0], 40, 3.6, 0.45),
	plan(25.0, [-3.6, 3.6, 8.6], [0.1, 0.6, 0], [-3.3, 3.9, 8.2], [0.1, 0.6, -0.4], 44, 9, 0.4),
	// 8. ton doigt
	plan(26.3, [14.6, 11.2, 21.6], [0.6, 4.6, 1.2], [13.8, 10.6, 20.6], [0.6, 4.4, 1.0], 46, 25),
	plan(28.18, [6.4, 5.0, 10.4], [0.3, 3.4, 0.6], [5.9, 4.6, 9.8], [0.3, 3.1, 0.6], 44, 11, 0.5),
	plan(29.95, [0.9, 2.4, ZC + 8.6], [0.05, 1.00, ZC], [0.6, 2.3, ZC + 8.2], [0.05, 1.00, ZC], 38, 8.3, 0.4),
	plan(31.2, [0.4, 1.9, ZC + 5.6], [0.05, 0.78, ZC], [0.25, 1.85, ZC + 5.2], [0.05, 0.78, ZC], 36, 5.3, 0.4),
	// 9. stylo, puis saucisse
	plan(32.6, [0.9, 2.4, ZC + 8.6], [0.05, 1.00, ZC], [0.6, 2.3, ZC + 7.9], [0.05, 1.00, ZC], 38, 8.2, 0.4),
	plan(34.5, [-0.9, 2.4, ZC + 8.6], [0.05, 1.00, ZC], [-0.6, 2.3, ZC + 7.6], [0.05, 0.95, ZC], 38, 8.0, 0.4),
	plan(36.7, [13.2, 10.8, 21.2], [0.2, 4.2, 0.4], [12.4, 10.2, 20.2], [0.2, 4.2, 0.4], 46, 24),
	// 10. mais où ?
	plan(38.76, [9.6, 11, 15.6], [0, 1.4, -0.4], [7.4, 14.4, 14.4], [0, 1.0, -0.2], 44, 20),
	plan(40.9, [2.4, 21, 8.4], [0, 0.4, 0.9], [0.4, 27.5, 2.6], [0, 0.4, 0.9], 42, 27, 0.2),
	// 11. la puce interroge
	plan(42.24, [3.4, 3.0, 0.9], [0.1, 0.5, -3.2], [3.0, 2.7, 0.5], [0.1, 0.5, -3.2], 42, 5, 0.45),
	plan(43.62, [9.8, 11.6, 14.6], [0, 0.9, -0.2], [9.2, 11.2, 13.8], [0, 0.9, -0.1], 44, 18, 0.3),
	plan(45.32, [6.6, 7.4, 10.4], [0, 0.9, 0.3], [6.0, 6.9, 9.6], [0, 0.9, 0.5], 44, 12, 0.35),
	plan(47.3, [3.2, 4.2, 6.8], [0.1, 0.8, 0.5], [2.9, 3.9, 6.4], [0.1, 0.8, 0.5], 44, 7, 0.4),
	// 12. le doigt couvre plusieurs croisements
	plan(48.72, [11.4, 8.4, 17.6], [0.5, 4.0, 1.4], [10.4, 7.8, 16.6], [0.5, 3.6, 1.2], 46, 20),
	plan(50.95, [2.6, 6.0, 5.6], [0.15, 0.8, 0.55], [2.2, 5.6, 5.1], [0.15, 0.8, 0.55], 42, 7, 0.35),
	plan(53.14, [4.2, 6.6, 6.6], [0.2, 1.0, 0.4], [3.4, 6.4, 6.6], [0.2, 1.0, 0.4], 44, 9, 0.35),
	plan(54.8, [-3.6, 6.0, 6.6], [0.2, 1.5, 0.4], [-3.2, 5.8, 6.2], [0.2, 1.5, 0.4], 44, 8.4, 0.35),
	// 13. 120 fois par seconde
	plan(56.22, [10.2, 10.6, 15.0], [0, 0.9, -0.2], [9.6, 10.2, 14.4], [0, 0.9, -0.2], 44, 18, 0.3),
	plan(58.6, [-1.6, 2.3, 8.2], [0.1, 0.6, 0.5], [-1.3, 2.2, 7.8], [0.1, 0.6, 0.2], 44, 7, 0.45),
	plan(60.12, [-8.4, 8.4, 13.2], [0, 0.9, 0], [-7.8, 8.0, 12.6], [0, 0.9, 0], 44, 15, 0.35),
	plan(62.0, [1.4, 11.6, 9.6], [0, 0.6, 0.6], [1.1, 11.2, 9.0], [0, 0.6, 0.6], 44, 14, 0.3),
	// 14. la pluie
	plan(63.7, [13.2, 12.4, 20.6], [-0.35, 2.5, -0.3], [12.7, 12.0, 20.0], [-0.35, 2.5, -0.3], 45, 27, 0.42),
	plan(66.05, [4.6, 5.2, 10.6], [0, 1.1, 0.6], [4.2, 4.9, 10.0], [0, 1.1, 0.6], 44, 11, 0.45),
	// 15. il manque un peu d'électricité
	plan(67.72, [14.6, 9.4, 22.6], [0.4, 4.2, -0.2], [13.8, 9.0, 21.8], [0.4, 3.8, 0], 46, 26),
	plan(69.9, [4.8, 5.0, 9.6], [0.1, 1.5, 0.4], [4.3, 4.7, 9.0], [0.1, 1.5, 0.4], 44, 10, 0.45),
	plan(71.5, [11.6, 3.4, 13.4], [0, 2.9, 0], [11.0, 3.2, 12.8], [0, 2.9, 0], 44, 17),
	// 16. le GPS
	plan(72.84, [12.0, 10.4, 18.6], [0.1, 1.8, -0.4], [11.4, 10.0, 17.8], [0.1, 1.8, -0.4], 45, 21),
	plan(74.9, [4.2, 4.4, 8.4], [0.1, 1.3, 0.1], [3.8, 4.1, 7.9], [0.1, 1.3, 0.1], 44, 8.5, 0.5),
	plan(76.02, [2.5, 14, 9], [0, 0.8, 0], [0.4, 120, 14], [0, 0.8, 0], 44, 60, 0),
	plan(76.34, [0, 0, 0], [0, 6, -10], [0, 0, 0], [0, 3, -10], 55, 10, 0),
	plan(76.95, [9, 6.4, 21], [0.4, -1.4, -0.5], [6.6, 4.4, 15], [0.3, -0.9, -0.3], 44, 20, 0),
];

const VERROU_OUVERT = 4.96;
export const etat = (t: number): Etat => {
	const e: Etat = {
		lieu: 'bureau', ecran: 'accueil', avancee: 1, allume: 1, eclate: FERME, inclinaison: 0, sansVerre: false, sansIsolant: false, sansAffichage: false,
		lignes: 0, deroule: 1, voileIsolant: 0, pluie: 0, neige: false, k: 0, prise: () => 0, apparition: 1, impulsions: [], balayage: [],
	};
	const grille = {ecran: 'fond' as Ecran, allume: 0.45, sansVerre: true, sansIsolant: true, lignes: 0.62};

	if (t < 3.5) { // deux coups de stylo : 1,20 s puis 2,48 s (« Rien »)
		const h = t < 1.2 ? 7.5 * (1 - (t / 1.2) ** 2) : t < 2.48 ? 1.9 * Math.sin((Math.PI * (t - 1.2)) / 1.28) : 0.35 * Math.abs(Math.sin((Math.PI * (t - 2.48)) / 0.5)) * Math.exp(-(t - 2.48) * 3);
		return {...e, ecran: 'verrou', stylo: {position: [0.9, 1.035 + h, 0.9], rotation: [-0.1, t * 0.12, -(0.17 + 0.03 * Math.sin(t * 5))]}};
	}
	if (t < 5.84) {
		const h = chute(t, 17, 4.3, 2.4, 0.62), touche = t > VERROU_OUVERT;
		return {...e, ecran: touche ? 'deverrouille' : 'verrou', avancee: touche ? rampe(t, VERROU_OUVERT, 5.32) : 1, allume: touche ? 1 + 0.25 * Math.exp(-(t - VERROU_OUVERT) * 3) : 0.85,
			saucisse: {position: [0.7, 1.06 + h, 0.8], rotation: [-0.12, 0, -0.2 + 0.05 * Math.sin(t * 9) * rampe(t, 5.2, 4.3)]}};
	}
	if (t < 12.62) {
		const des = glisse(t, 7.0, 8.75), va = t > 8.85 ? Math.sin((t - 8.85) * 2.6) : 0;
		return {...e, lieu: 'hiver', neige: true, ecran: 'glisse', avancee: t > 8.85 ? 0.5 - 0.5 * Math.cos(Math.max(0, t - 8.85) * 2.6) : 0,
			saucisse: {position: [1.5 - 0 - 1.6 * va, 1.06 + 15 * (1 - des), 1.2], rotation: [0.42, 0, -0.42 - 0.06 * va], gant: true}};
	}
	if (t < 15.84) {
		const s = Math.sin((t - 12.6) * 2.2) * 0.12;
		return {...e, main: {contact: [-1.0, 1.05 + 0.55 + s, 0.4], angle: 0.3, cap: -2.75, miroir: true}, saucisse: {position: [1.9, 1.05 + 0.55 - s, 0.4], rotation: [-0.08, 0, -0.09]}};
	}
	if (t < 19.0) {
		const m = (d: number, h: number) => h * pose(t, d, 0.62);
		return {...e, lignes: 1, allume: rampe(t, 15.9, 16.3, 1, 0.55), inclinaison: 0.13 * pose(t, 16.05, 0.7),
			eclate: {verre: m(16.0, 7.6), lignesH: m(16.35, 5.35), isolant: m(16.65, 4.0), lignesV: m(16.9, 2.75), affichage: m(17.15, 1.25)}};
	}
	if (t < 23.7) {
		const vol = (d: number, de: V3): V3 | null => { const p = pose(t, d, 0.42); return t < d ? null : [de[0] * (1 - p), Math.max(0, de[1] * (1 - p)), de[2] * (1 - p)]; };
		const retour = t > 21.2 ? pose(t, 21.25, 0.55) : 0;
		return {...e, ecran: t > 21.5 ? 'accueil' : 'fond', allume: t > 21.5 ? rampe(t, 21.5, 21.9, 0.35, 1) : 0.45, sansVerre: t < 21.2, eclate: {...FERME, verre: 9 * (1 - retour) * (t < 22 ? 1 : 0)},
			lignes: t < 21.4 ? 1 : glisse(t, 21.4, 22.3, 1, 0.1), deroule: glisse(t, 19.95, 20.4), voileIsolant: rampe(t, 21.3, 21.8, 0.7, 0),
			poseH: (i) => vol(19.02 + i * 0.036, [i % 2 ? 9 : -9, 5.5, 0]), poseV: (j) => vol(20.3 + j * 0.062, [0, 6, j % 2 ? 11 : -11])};
	}
	if (t < 26.42) { // un croisement s'allume, puis la vague court jusqu'au bout
		const i0 = 16, j0 = 4;
		return {...e, ...grille, charge: (i, j) => {
			const d = Math.hypot(xV(j) - xV(j0), zH(i) - zH(i0));
			const k = i === i0 && j === j0 ? rampe(t, 23.9, 24.15) : interpolate(t - 24.75 - d * 0.085, [0, 0.12, 0.5], [0, 1.25, 0.85], borne);
			return k * (0.92 + 0.08 * Math.sin(t * 5 + i * 1.3 + j * 10));
		}};
	}
	if (t < 30.07) return {...e, main: {contact: [0.1, 1.05 + glisse(t, 26.4, 28.2, 12, 2.2) - glisse(t, 28.3, 30.0, 0, 1.0), 0.6], angle: 0.72, cap: 0}};
	if (t < 36.82) { // vue en coupe
		const c = {...e, ecran: 'fond' as Ecran, allume: 0.4, lignes: 1, coupe: ZC, eclate: COUPE};
		const s = VERRE + COUPE.verre, gauss = (x: number, l: number) => Math.exp(-((x / l) ** 4));
		if (t < 32.72) { const k = glisse(t, 30.62, 31.7); return {...c, prise: (x) => k * gauss(x, 0.8), main: {contact: [0, s + glisse(t, 30.05, 30.62, 1.5, 0), ZC - 0.62], angle: 0.42, cap: Math.PI - 0.25}}; }
		if (t < 34.62) return {...c, stylo: {position: [0, s + chute(t, 6, 33.4, 0.5, 0.35), ZC - 0.42], rotation: [-0.16, 0.4, -0.08]}};
		const k = glisse(t, 35.3, 36.0);
		return {...c, prise: (x) => k * gauss(x, 1.0), saucisse: {position: [0, s + 0.0 + chute(t, 7, 35.28, 0.5, 0.35), ZC - 0.95], rotation: [-0.14, 0, -0.06]}};
	}
	if (t < 38.88) { const b = 0.25 * Math.abs(Math.sin((t - 36.8) * 4.2)); return {...e, main: {contact: [-1.5, 1.05 + b, 0.8], angle: 0.55, cap: 0.35}, saucisse: {position: [1.7, 1.06 + 0.25 * Math.abs(Math.cos((t - 36.8) * 4.2)), 0.2], rotation: [-0.12, 0, -0.16]}}; }
	if (t < 42.36) return {...e, ...grille, lignes: 0.9, charge: (i, j) => { const m = t > 40.18 ? glisse(t, 40.2, 41.2) : 0; const err = [[4, 2], [9, 7], [15, 4], [18, 8], [7, 5]].map(([a, b], n) => Math.exp(-((i - a) ** 2 + (j - b) ** 2) * 0.5) * Math.max(0, Math.sin((t - 40) * 3.4 + n * 1.3))).reduce((p, q) => Math.max(p, q), 0); return 0.8 * (1 - 0.95 * m * err); }};
	if (t < 48.84) {
		// lignes 0 à 7 en rafale, puis 8 et 9 « normal », 10 « ça baisse »
		const im: Etat['impulsions'] = [];
		if (t > 42.5 && t < 43.9) im.push({ligne: 0, k: rampe(t, 42.7, 43.85), faible: 0, bord: 0.35});
		for (let i = 1; i < 8; i++) { const d = 43.9 + (i - 1) * 0.2; if (t >= d && t < d + 0.32) im.push({ligne: i, k: rampe(t, d, d + 0.24), faible: 0, bord: 0}); }
		[[8, 45.4], [9, 46.4], [10, 47.35]].forEach(([i, d]) => { if (t >= d && t < d + (i === 10 ? 2 : 0.98)) im.push({ligne: i, k: rampe(t, d, d + 0.42), faible: i === 10 ? 1 : 0, bord: 0, xb: XD - 0.3}); });
		const lue = t < 43.9 ? 0 : t < 45.4 ? (t - 43.9) / 0.2 + 1 : t < 46.4 ? 8 : t < 47.35 ? 9 : 10;
		return {...e, ...grille, sansAffichage: true, empreinte: {x: XD, z: ZD, force: 0.9 * rampe(t, 47.5, 47.8)}, lignes: 0.8, impulsions: im, charge: (i, j) => (i <= lue ? 0.75 : 0.32) * (1 - 0.92 * creux(i, j))};
	}
	if (t < 51.07) return {...e, main: {contact: [XD, 1.05 + glisse(t, 48.8, 50.1, 9, 0), ZD], angle: 0.72, cap: 0}};
	if (t < 56.34) {
		const m = glisse(t, 51.15, 51.7), h = glisse(t, 53.2, 53.95);
		return {...e, ...grille, lignes: 0.5, charge: (i, j) => 0.85 * (1 - 0.9 * m * creux(i, j)),
			empreinte: {x: XD, z: ZD, force: m * (1 - 0.55 * h)},
			colonnes: t > 53.15 ? (i, j) => (Math.abs(i - IC) <= 3 && Math.abs(j - JC) <= 3 ? H_COL * h * (1 - 0.88 * creux(i, j)) : 0) : undefined,
			repere: t > 54.8 ? {x: XD, z: ZD, h: chute(t, 9, 55.42, 0.4, 0.3)} : undefined};
	}
	if (t < 63.82) {
		// les balayages accélèrent
		const u = t - 56.34, ph = u * 1.2 + 0.55 * u * u, bal: Etat['balayage'] = [];
		const nb = Math.min(4, 1 + Math.floor(u / 1.4));
		for (let n = 0; n < nb; n++) for (let q = 0; q < 4; q++) { const p = ((ph + n / nb - q * 0.03) % 1 + 1) % 1; bal.push({i: p * (NH - 1), f: 0.95 * (1 - q * 0.26)}); }
		return {...e, ...grille, lignes: 0.5, charge: (i, j) => 0.6 * (1 - 0.9 * creux(i, j)), balayage: bal, repere: {x: XD, z: ZD, h: 0}};
	}
	if (t < 67.84) return {...e, lieu: 'terrasse', ecran: 'fou', avancee: rampe(t, 64.7, 66.6), pluie: rampe(t, 63.8, 64.2, 0.55, 1)};
	if (t < 72.96) {
		const m = (d: number, h: number) => h * (1 - pose(t, d, 0.5));
		const lueur = t < 69.5 ? 0 : 0.95 * rampe(t, 69.5, 69.75) * rampe(t, 71.9, 71.2);
		return {...e, allume: rampe(t, 69.0, 69.3, 0.6, 1) * (1 - 0.35 * lueur), lignes: t < 69.1 ? glisse(t, 68.7, 69.1, 1, 0) : 0.35 * lueur, inclinaison: 0.13 * (1 - pose(t, 68.5, 0.5)),
			eclate: {verre: Math.max(0, m(68.35, 7.6)), lignesH: Math.max(0, m(68.2, 5.35)), isolant: Math.max(0, m(68.1, 4.0)), lignesV: Math.max(0, m(68.0, 2.75)), affichage: t > 69.2 ? 0 : Math.max(0, m(67.9, 1.25))},
			charge: lueur > 0 ? (i, j) => lueur * (1 - 0.95 * creux(i, j)) : undefined,
			main: t > 68.5 ? {contact: [XD, 1.05 + glisse(t, 68.6, 69.5, 12, 0) + glisse(t, 72.2, 73, 0, 3), ZD], angle: 0.72, cap: 0} : undefined};
	}
	if (t < 76.36) return {...e, ecran: 'carte', gps: {x: 0, z: 0.2, h: chute(t, 14, 74.26, 1.6, 0.5)}};
	if (t < 77.07) return {...e, lieu: 'nuages', k: rampe(t, 76.36, 77.07)};
	return {...e, lieu: 'orbite'};
};

export const ETIQUETTES: Etiq[] = [
	{texte: '2010', ancre: [2.6, 1.0, 4.2], x: 850, y: 1530, debut: 7.28, fin: 8.7},
	{texte: 'VERRE', ancre: [-1.5, 8.1, 2.5], x: 180, y: 250, debut: 16.96, fin: 18.85},
	{texte: 'GRILLE', ancre: [2.6, 6.2, 0.5], x: 900, y: 560, debut: 17.6, fin: 18.85},
	{texte: 'RIEN', ancre: [0.35, 1.38, ZC], x: 830, y: 560, debut: 33.75, fin: 34.45},
	{texte: 'EAU + SEL', ancre: [0.9, 2.9, ZC - 0.9], x: 820, y: 330, debut: 35.45, fin: 36.65},
	{texte: 'PUCE', ancre: [0.35, 0.55, -3.3], x: 830, y: 480, debut: 42.68, fin: 43.55},
	{texte: 'NORMAL', ancre: [2.6, 0.85, zH(8)], x: 850, y: 420, debut: 45.68, fin: 46.38},
	{texte: 'NORMAL', ancre: [2.6, 0.85, zH(9)], x: 850, y: 420, debut: 46.68, fin: 47.25},
	{texte: 'ÇA BAISSE', ancre: [XD, 0.85, zH(10)], x: 760, y: 400, debut: 47.62, fin: 48.68},
	{texte: '120 FOIS / S', ancre: [2.0, 0.85, -3.2], x: 800, y: 400, debut: 57.46, fin: 58.5},
	{texte: '+ DE 10 FOIS', ancre: [0.8, 0.85, -2.6], x: 800, y: 330, debut: 62.3, fin: 63.6},
];
