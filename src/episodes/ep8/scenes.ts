import type {Plan, Vue} from '../../camera/camera';
import type {V3} from '../../lieux/Palier';
import {COUPES_TOI, COUPES_VOISIN, CYAN, haut, LB, levee, RB, REPOS, ROUGE, VERT, type EtatG} from '../../objets/Serrure';
import type {Pose4} from '../../objets/Perso4';
import {LIBRE} from '../../objets/Pose';
import type {NomTete} from './ressources';
import type {Cle} from './versions';

export const borne = (x: number) => Math.max(0, Math.min(1, x)), doux = (x: number) => { const u = borne(x); return u * u * (3 - 2 * u); }, rebond = (u: number) => u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-6 * u) * Math.cos(9 * u);
/** palier : en cm. Les autres en mm, serrure à l'origine : porte (vue du palier), verre (porte transparente), coupe (serrure et porte coupées). mur : mur de clés, en cm. */
export type Lieu = 'palier' | 'porte' | 'verre' | 'coupe' | 'mur';
export type Plan8 = Plan & {nom: string; lieu: Lieu};
export type Zs = Record<Cle, number>;
const vu = (pos: V3, cible: V3, fov: number, nettete: number, flou: number): Vue => ({pos, cible, fov, nettete, flou});
export const plans = (S: Zs): Plan8[] => {
	const p = (nom: string, lieu: Lieu, debut: number, p0: V3, c0: V3, p1: V3, c1: V3, fov: number, flou = 0, o: Partial<Plan8> = {}): Plan8 => { const d = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); return {nom, lieu, debut, de: vu(p0, c0, fov, d(p0, c0), flou), a: vu(p1, c1, fov, d(p1, c1), flou), ...o}; };
	const D: [number, number] = [1, 0], G: [number, number] = [-1, 0], B: [number, number] = [0, -1], H: [number, number] = [0, 1];
	return [
		p('debut', 'palier', 0, [-98, 150, 52], [26, 143, 30], [-88, 150, 50], [26, 143, 30], 56, 0.2),
		p('entre', 'porte', S.macro, [-120, 62, 150], [0, -14, 14], [-98, 52, 128], [0, -12, 12], 42, 0.6, {coupe: D}),
		p('fronce', 'palier', S.fronce - 0.1, [-26, 152, 8], [20, 164, 45], [-21, 153, 11], [20, 164, 45], 44, 0.3, {coupe: H}),
		p('trou', 'verre', S.trou, [-190, 100, 300], [16, -30, -8], [-150, 80, 240], [20, -28, -14], 42, 0.3, {coupe: G}),
		p('derriere', 'verre', S.verrou, [-120, 40, 190], [40, -30, -20], [-100, 34, 170], [44, -30, -20], 42, 0.4),
		p('cuillere', 'verre', S.metal, [-170, 90, 215], [14, -30, 20], [-150, 76, 200], [20, -30, 6], 44, 0.3),
		p('tournevis', 'verre', S.tournevis, [-150, 110, 270], [14, -30, 30], [-140, 90, 240], [20, -30, 10], 46, 0.3, {coupe: D}),
		p('cylindre', 'verre', S.cylindre, [-210, 110, 250], [0, -14, 40], [-215, 80, 130], [-4, -8, 26], 44, 0.3, {coupe: G}),
		p('tourne1', 'coupe', S.tourne1, [-170, 60, 74], [0, -4, -14], [-178, 44, 40], [0, -4, -15], 38, 0.5),
		p('cloue', 'coupe', S.cloue, [-190, 74, 30], [0, 10, -16], [-176, 60, 20], [0, 4, -17], 38, 0.4),
		p('goupilles', 'coupe', S.goupilles, [-120, 48, 34], [0, 2, -15], [-128, 40, 22], [0, 2, -16], 38, 0.6),
		p('traversent', 'coupe', S.traversent, [-92, 24, 26], [0, 0, -17], [-84, 18, 12], [0, 0, -18], 36, 0.8),
		p('rien', 'coupe', S.rien, [-110, 34, 104], [0, -2, -8], [-104, 30, 96], [0, -2, -8], 40, 0.6),
		p('tacle', 'coupe', S.tacle, [-190, 60, 90], [0, -4, 0], [-160, 44, 74], [0, -4, -2], 40, 0.4, {coupe: D}),
		p('coupe', 'coupe', S.coupe, [-150, 46, 10], [0, 2, -17], [-120, 30, -6], [0, 1, -18], 38, 0.5, {coupe: G}),
		p('arrive', 'coupe', S.arrive, [-66, 16, 8], [0, 2, -16], [-56, 13, -4], [0, 2, -17], 36, 0.9),
		p('libre', 'coupe', S.libre, [-54, 20, 12], [0, 3, -17], [-50, 18, 6], [0, 3, -17], 36, 0.9),
		p('toutes', 'coupe', S.toutes, [-140, 40, 34], [0, 0, -16], [-122, 32, 14], [0, 0, -17], 38, 0.5),
		p('dents', 'coupe', S.dents, [-96, 46, 66], [0, -5, 34], [-90, 40, 52], [0, -5, 26], 42, 0.7, {coupe: D}),
		p('creux', 'coupe', S.creux, [-104, 34, 30], [0, -1, -9], [-92, 24, 6], [0, -1, -15], 38, 0.7),
		p('clics', 'coupe', S.clics - 0.45, [-58, 15, 6], [0, 2, -8], [-58, 13, -28], [0, 2, -28], 38, 0.9),
		p('tourne', 'coupe', S.tourne, [-140, 60, 80], [0, -6, -10], [-128, 50, 62], [0, -8, -14], 42, 0.4),
		p('pene1', 'verre', S.tourne2 + 0.54, [-150, 96, 250], [34, -34, -10], [-118, 78, 214], [44, -34, -14], 42, 0.3),
		p('voisin', 'coupe', S.voisin + 0.30, [-170, 52, 84], [0, -4, 0], [-130, 36, 40], [0, -3, -10], 40, 0.5, {coupe: D}),
		p('quatre', 'coupe', S.quatre - 0.12, [-88, 24, 10], [0, 1, -15], [-80, 20, -6], [0, 1, -17], 38, 0.7),
		p('cinq', 'coupe', S.cinq, [-54, 16, -10], [0, 3, -27], [-46, 12, -22], [0, 3, -29], 36, 0.9),
		p('bloque', 'coupe', S.bloque, [-120, 34, 92], [0, -3, 0], [-112, 30, 84], [0, -3, -2], 42, 0.6),
		p('bute', 'coupe', S.bute, [-52, 24, 0], [0, 3, -27], [-46, 20, -6], [0, 3, -28], 36, 0.9),
		p('pene', 'verre', S.pene, [-150, 96, 250], [34, -34, -10], [-118, 78, 214], [44, -34, -14], 42, 0.3, {coupe: G}),
		p('goup5', 'coupe', S.goup5, [-100, 34, 12], [0, 2, -16], [-94, 28, -4], [0, 2, -17], 38, 0.7, {coupe: D}),
		p('mur', 'mur', S.mur, [-18, 172, 46], [-10, 170, 0], [-14, 176, 62], [-6, 176, 0], 48, 0.3, {coupe: H}),
		p('murE', 'mur', S.mille, [-40, 190, 470], [0, 246, 0], [-20, 180, 560], [0, 246, 0], 56, 0),
		p('serieuse', 'porte', S.serieuse, [-70, 40, 170], [0, -10, 0], [-46, 28, 140], [0, -8, 0], 40, 0.5, {coupe: G}),
		p('cotes', 'porte', S.cotes, [44, 30, 128], [0, -8, 0], [26, 20, 112], [0, -7, 0], 40, 0.5),
		p('retire', 'coupe', S.retire, [-170, 60, 96], [0, -4, 12], [-150, 46, 70], [0, -4, 6], 42, 0.5, {coupe: D}),
		p('ressorts', 'coupe', S.ressorts, [-104, 26, 18], [0, 6, -16], [-88, 30, 0], [0, 4, -17], 40, 0.7),
		p('claque', 'palier', S.claque - 0.25, [-84, 150, 184], [36, 118, 24], [-76, 148, 176], [36, 118, 24], 60, 0, {coupe: H}),
		p('fin', 'palier', S.palier, [-98, 150, 52], [26, 143, 30], [-88, 150, 50], [26, 143, 34], 56, 0.2, {coupe: G}),
	];
};
/* ---- ce qui se passe dans la serrure */
export type Etat = {e: EtatG; phi: number; cle: 'toi' | 'voisin' | null; d: number; C: number[]; ecarte: number; verrou: number; ligne: V3 | null; long: number; bloc: number; cylindre: number; main: boolean};
/** Force sur une clé qui ne tourne pas : petits à-coups. */
const force = (u: number, n = 0.045) => u < 0 ? 0 : -n * Math.min(1, u / 0.08) * (0.72 + 0.28 * Math.abs(Math.sin(u * 11)));
const REP = [0, 0, 0, 0, 0].map(() => REPOS);
export const etat = (nom: string, a: number, t: number, S: Zs): Etat => {
	const r: Etat = {e: {y: REP}, phi: 0, cle: null, d: 60, C: COUPES_TOI, ecarte: 1, verrou: 0, ligne: null, long: 1, bloc: 0, cylindre: 0, main: true};
	const cle = (q: 'toi' | 'voisin', d: number) => { r.cle = q; r.d = d; r.C = q === 'toi' ? COUPES_TOI : COUPES_VOISIN; r.e.y = levee(r.C, d); };
	const seule = {coupe: [0, 0, 0, 0, 0]}, tous = (c: V3 | null) => [0, 1, 2, 3, 4].map(() => c);
	switch (nom) {
		case 'debut': cle('voisin', 46 - 14 * doux(a / 1.1)); break;
		case 'entre': cle('voisin', 34 * (1 - doux((t - S.macro - 0.05) / 0.72))); r.phi = force(t - S.tourne0 - 0.15, 0.06); break;
		case 'fronce': cle('voisin', 0); r.phi = force(a, 0.05); break;
		case 'cylindre': r.ecarte = doux((a - 0.75) / 0.6); r.e = {y: REP, chute: [200, 200, 200, 200, 200]}; r.cylindre = 60 * (1 - rebond((a - 0.05) / 0.7)); break;
		case 'tourne1': r.e = {y: REP, chute: [200, 200, 200, 200, 200]}; r.phi = -1.35 * Math.sin(Math.min(Math.PI, Math.max(0, a - 0.1) * 2.1)); break;
		case 'cloue': r.e = {y: REP, ...seule, ressorts: false, chute: [0, 1, 2, 3, 4].map((i) => 45 * Math.abs(1 - rebond((a - 0.45 - i * 0.33) / 0.42)))}; break;
		case 'goupilles': case 'traversent': r.e = {y: REP, ...seule}; if (nom === 'traversent') { r.ligne = CYAN; r.long = doux((a - 0.1) / 0.5); } break;
		case 'rien': r.e = {y: REP, ...seule}; r.phi = force(a - 0.05, 0.05); r.ligne = a > 0.1 ? ROUGE : CYAN; break;
		case 'tacle': cle('toi', 44 * (1 - doux((a - 0.1) / 0.85))); r.e.coupe = seule.coupe; r.phi = force(a - 1.1, 0.05); r.ligne = a > 1.25 ? ROUGE : null; break;
		case 'coupe': { const k = [0, 1, 2, 3, 4].map((i) => t - S.coupe2 - 0.05 - i * 0.17); r.e = {y: REP, coupe: k.map((u) => u > 0 ? 1 : 0), anneau: k.map((u) => u > 0 && u < 0.55 ? [CYAN[0] + 3 * Math.exp(-u * 9), CYAN[1] + 3 * Math.exp(-u * 9), CYAN[2] + 3 * Math.exp(-u * 9)] as V3 : null)}; if (t > S.deux) { r.ligne = CYAN; r.long = doux((t - S.deux) / 0.35); } break; }
		case 'arrive': case 'libre': { const k = doux((t - S.arrive - 0.75) / (S.limite - S.arrive - 0.75)), y = [...REP]; y[2] = REPOS + (RB - LB[2] - REPOS) * k; r.e = {y, anneau: [null, null, k >= 1 ? VERT : CYAN, null, null]}; r.ligne = CYAN; break; }
		case 'toutes': { const y = [...REP]; y[2] = RB - LB[2]; const q = t > S.alignent - 0.7; r.e = {y, anneau: [0, 1, 2, 3, 4].map((i) => i === 2 ? VERT : q ? ROUGE : CYAN)}; r.ligne = CYAN; r.phi = force(t - S.alignent + 0.6, 0.04); break; }
		case 'dents': cle('toi', 44 - 4 * doux(a / 1.7)); r.main = true; r.ligne = CYAN; break;
		case 'creux': cle('toi', 40 * (1 - doux(a / (S.clics - 0.45 - S.creux)))); r.ligne = CYAN; r.e.anneau = tous(CYAN); break;
		case 'clics': { cle('toi', 0); r.ligne = CYAN; const T = [0.12, 0.64, 1.26, 1.82, 2.19]; r.e.anneau = T.map((q) => { const u = t - S.clics - q; return u < 0 ? CYAN : [VERT[0] + 2.4 * Math.exp(-u * 10), VERT[1] + 2.4 * Math.exp(-u * 10), VERT[2] + 2.4 * Math.exp(-u * 10)] as V3; }); if (t > S.clics + 2.3) r.ligne = VERT; break; }
		case 'tourne': case 'pene1': { cle('toi', 0); r.main = nom === 'tourne'; const k = doux((t - S.tourne2 + 0.06) / 0.5); r.phi = -Math.PI * 0.62 * k; r.verrou = doux((t - S.tourne2 - 0.74) / 0.32); r.ligne = VERT; r.e.anneau = tous(VERT); break; }
		case 'voisin': cle('voisin', 42 * (1 - doux((a - 0.05) / 0.8))); r.ligne = CYAN; break;
		case 'quatre': cle('voisin', 0); r.ligne = CYAN; r.e.anneau = [0, 1, 2, 3, 4].map((i) => i < 4 && a > 0.12 + i * 0.18 ? VERT : CYAN); break;
		case 'cinq': cle('voisin', 0); r.ligne = CYAN; r.e.anneau = [VERT, VERT, VERT, VERT, t > S.haute ? (Math.sin((t - S.haute) * 16) > -0.3 ? ROUGE : [1.2, 0.05, 0.03]) : CYAN]; if (t > S.haute) r.ligne = ROUGE; break;
		case 'bloque': case 'bute': case 'pene': cle('voisin', 0); r.ligne = ROUGE; r.e.anneau = [VERT, VERT, VERT, VERT, ROUGE]; r.main = nom !== 'pene'; r.phi = force(a - (nom === 'bute' ? 0.35 : 0.1), nom === 'bute' ? 0.065 : 0.05); break;
		case 'goup5': { const n = t < S.six ? -1 : Math.floor((t - S.six) / 0.15), K = [3, 1, 4, 2, 5].map((k, i) => n < 0 ? k : (k + n * (i % 2 ? 1 : 5) + (n > 0 ? i : 0)) % 6), l = K.map(haut); r.cle = 'toi'; r.d = 0; r.C = l.map((x) => RB - x); r.main = false; r.e = {y: levee(r.C, 0), l, anneau: [0, 1, 2, 3, 4].map((i) => a > 0.1 + i * 0.12 ? VERT : CYAN)}; r.ligne = CYAN; break; }
		case 'retire': cle('toi', 46 * doux((t - S.retire2 + 0.1) / 0.8)); { const b = levee(COUPES_TOI, 0), k = borne((t - S.retire2 + 0.1) / 0.3); r.e.y = r.e.y.map((y, i) => Math.max(y, b[i] * (1 - k) + y * k, b[i] - 1.2)); } r.ligne = CYAN; r.main = t > S.retire2 - 0.4; break;
		case 'ressorts': { const b = levee(COUPES_TOI, 0).map((y) => y - 1.2); r.e.y = b.map((y, i) => y + (REPOS - y) * rebond((t - S.poussent - i * 0.13) / 0.5)); r.ligne = CYAN; r.e.anneau = [0, 1, 2, 3, 4].map((i) => t > S.poussent + 0.12 + i * 0.13 ? ROUGE : null); break; }
	}
	return r;
};
/* ---- le voisin */
export type Corps8 = {tete: NomTete; position: V3; tour: number; penche: V3; inclTete: V3; regard: [number, number]; /** où est la clé qu'il tient, et vers où pointe la tige */ cle: V3 | null; axe: V3; dans: boolean; gauche?: Pose4['gauche']};
export const voisin = (nom: string, a: number, t: number, S: Zs): Corps8 | null => {
	const r = 0.012 * Math.sin(t * 1.7), P: V3 = [17, 0, 58];
	switch (nom) {
		case 'debut': return {tete: 'sur', position: P, tour: 0, penche: [-0.05, 0, 0], inclTete: [-0.16 + r, 0.10, 0.04], regard: [0.14, -0.26], cle: [36, 112, etat(nom, a, t, S).d / 10 + 1.85], axe: [0, 0, -1], dans: true};
		case 'fronce': return {tete: 'fronce', position: P, tour: 0, penche: [-0.08, 0, 0], inclTete: [-0.20 + r, -0.06 + 0.05 * Math.sin(a * 13), 0.05 * Math.sin(a * 9)], regard: [0.20, -0.36], cle: [36, 112, 1.85], axe: [0, 0, -1], dans: true};
		case 'claque': return {tete: a > 0.55 ? 'surpris' : 'fronce', position: [30, 0, 84], tour: 0.25, penche: [0.05 * doux((a - 0.49) / 0.1), 0, 0], inclTete: [0, 0.1, 0], regard: [0, 0], cle: [40, 104, 52], axe: [-0.2, 0.4, -1], dans: false};
		case 'fin': { const k = doux((t - S.palier - 0.52) / 0.24) , q = doux((t - S.lui - 0.42) / 0.30); return {tete: q > 0.3 ? 'gene' : 'fronce', position: [20, 0, 46], tour: 0.15 - 0.15 * k + 0.75 * q, penche: [0, 0, 0], inclTete: [-0.22 + 0.20 * k, 0.12 - 0.72 * k + 1.28 * q, 0.03 + 0.05 * q], regard: [0.05 + 0.4 * k - 0.45 * q, -0.42 * (1 - k) + 0.02], cle: [16 - 10 * q, 131 - 3 * q, 15 + 2 * q], axe: [-0.55, 0.62, -0.5], dans: false}; }
		case 'murE': return {tete: 'surpris', position: [-66, 0, 90], tour: -0.2, penche: [0.06, 0, 0], inclTete: [0.32, 0.1 * Math.sin(a * 2), 0], regard: [0, 0.3], cle: [-50, 118, 52], axe: [0, 0.6, -1], dans: false};
		default: return null;
	}
};
export const BRAS0 = LIBRE;
