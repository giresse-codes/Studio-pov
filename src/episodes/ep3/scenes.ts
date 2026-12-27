import mots from '../../../videos/3/mots.json';
import type {Plan, Vue} from '../../camera/camera';
import type {PoseHumain} from '../../objets/Humain';

type V3 = [number, number, number];
/** Instant où la voix prononce `texte` : les scènes suivent automatiquement la voix. */
const net = (s: string) => s.toLowerCase().replace(/[.,!?:\u00a0 ]/g, '');
export const quand = (texte: string) => { const q = texte.split(' ').map(net), i = mots.findIndex((_, k) => q.every((w, j) => net(mots[k + j]?.m ?? '') === w)); if (i < 0) throw new Error(`« ${texte} » absent de la voix`); return mots[i].t; };
const avant = (texte: string) => quand(texte) - 0.12;
export const S = {essai: avant("Si tu l'ouvres"), air: avant("pour avoir de l'air"), marche: avant('ça marche deux'), puis: avant('puis la pièce'), chaude: avant('devient encore plus'), froid: avant("Parce qu'un frigo"), pasFroid: quand('fabrique pas'), deplace: avant('Il déplace la'), parois: avant('Dans ses parois'), yaourts: avant('liquide passe près'), vole: avant('Et un liquide'), alcool: avant("Comme l'alcool"), souffle: avant('souffle dessus'), plein: avant('Mais maintenant'), jeter: avant('et il doit'), jamais: avant("La chaleur n'ira"), moteur: avant('Alors un moteur'), ecrase: quand('écrase ce gaz'), comp: quand('compresseur, celui'), ronronne: avant('celui qui ronronne'), ecrase2: avant('Écrasé, le gaz'), grille: avant('Et la chaleur'), tiede: avant('Mais le liquide'), force: avant('Alors on le'), derriere: avant('Derrière, la pression'), glace: quand('redevient glacé'), reparti: avant("Et c'est reparti"), donc: avant('Donc, porte ouverte'), rejette: avant('et la rejette'), piece: avant('Dans la même pièce'), avec: avant('Avec celle du'), clim: avant("C'est pour ça"), rue: avant('lui, il jette'), ferme: avant('Ferme la porte'), fin: avant('Tes yaourts restent')};
/** Instants de la voix. Chaque langue donne les siens (versions.ts) ; plans et scènes les suivent. */
export type Instants = typeof S;

const vu = (pos: V3, cible: V3, fov: number, nettete: number, flou: number): Vue => ({pos, cible, fov, nettete, flou});
const plan = (debut: number, p0: V3, c0: V3, p1: V3, c1: V3, fov = 45, nettete = 27, flou = 0, o: Partial<Plan> & {fov1?: number; net1?: number} = {}): Plan => ({debut, de: vu(p0, c0, fov, nettete, flou), a: vu(p1, c1, o.fov1 ?? fov, o.net1 ?? nettete, flou), ...o});
const G: Partial<Plan> = {coupe: [-1, 0]}, D: Partial<Plan> = {coupe: [1, 0]}, H: Partial<Plan> = {coupe: [0, 1]}, B: Partial<Plan> = {coupe: [0, -1]};
/** Place du frigo contre le mur du fond (le dos reste à 1,2 unité du mur), et au milieu de la cuisine. */
export const PLACE: V3 = [0, 0, -2.6], MILIEU: V3 = [0, 0, 10];

export const planifier = (S: Instants): Plan[] => [
	plan(0, [1.25, 13.75, -4.35], [0.0, 14.75, 3], [1.05, 13.85, -4.05], [0.0, 14.85, 3], 74, 6.4, 0.4),
	plan(S.essai, [9.5, 20, 23], [-0.8, 9, 0], [8, 18.5, 20.5], [-0.8, 9.4, 0], 52, 24, 0.12, D),
	plan(S.air, [8.8, 14.6, 5.4], [0.2, 14.7, 1.7], [8.2, 14.9, 4.8], [0.2, 14.9, 1.7], 50, 8.6, 0.3, G),
	plan(S.marche, [0.2, 14.2, -4.2], [0.05, 15.3, 3], [-0.2, 14.4, -3.6], [0.05, 15.5, 3], 50, 6.3, 0.4, H),
	plan(S.puis, [3.4, 9.3, 24.2], [1.5, 8.15, 20.6], [2.8, 9.0, 23.6], [1.5, 8.05, 20.6], 40, 4.1, 0.55, B),
	plan(S.chaude, [4.4, 17.4, 14.5], [5.6, 18.5, 28], [4.7, 17.8, 17], [5.75, 18.6, 28], 36, 12, 0.3, D),
	plan(S.froid, [3.4, 1.5, 13.2], [0, 9.6, 0], [2.6, 1.7, 12.2], [0, 9.8, 0], 60, 13.5, 0.15, G),
	plan(S.deplace, [2.5, 13.5, 35], [0.4, 9.4, 10], [3.6, 12.8, 33.5], [1.2, 9.6, 10], 47, 23, 0.15, D),
	plan(S.parois, [5.5, 15.2, 37], [0.3, 10.4, 9], [2.0, 13.8, 37.5], [0.3, 10.4, 9], 56, 28, 0.12, H),
	plan(S.yaourts, [2.3, 11.7, 4.6], [-0.4, 9.6, -4], [1.7, 11.0, 3.2], [-0.5, 9.7, -4], 45, 7.4, 0.3, G),
	plan(S.vole, [1.6, 10.9, 3.0], [-0.55, 9.65, -4], [1.1, 10.6, 2.3], [-0.6, 9.75, -4], 45, 5.6, 0.35),
	plan(S.alcool, [-7.4, 14.3, -0.6], [-8.45, 11.5, -5], [-7.8, 13.9, -1.4], [-8.5, 11.5, -5], 40, 5.2, 0.5, D),
	plan(S.souffle, [-9.6, 12.9, -2.7], [-8.5, 11.55, -5], [-9.2, 12.75, -2.9], [-8.45, 11.6, -5], 42, 2.9, 0.4),
	plan(S.plein, [5.4, 3.6, 18.4], [1.5, 4.6, 12.0], [4.6, 3.2, 17.4], [1.4, 3.2, 12.0], 50, 6.6, 0.3, B),
	plan(S.jeter, [6.4, 12.5, 34], [0.2, 10.4, 12], [5.0, 13.5, 32.5], [0.2, 10.4, 12], 52, 21, 0.12, H),
	plan(S.jamais, [3.4, 9.2, 21.5], [0.4, 9.8, 14], [2.4, 9.6, 20.6], [0.3, 9.8, 14], 44, 7.4, 0.35),
	plan(S.moteur, [4.2, 4.2, 17.0], [0.45, 2.75, 11.9], [3.8, 4.0, 16.8], [0.45, 2.75, 11.9], 53, 6.0, 0.35, B),
	plan(S.ronronne, [-2.6, 3.6, 16.6], [0.4, 2.3, 11.9], [-1.8, 3.4, 16.2], [0.4, 2.2, 11.9], 46, 5.3, 0.35),
	plan(S.ecrase2, [1.6, 2.9, 15.0], [0.45, 2.1, 11.9], [1.2, 2.75, 14.5], [0.35, 2.1, 11.9], 46, 2.95, 0.4),
	plan(S.grille, [4.8, 5.5, 25], [0.1, 12.0, 13], [3.4, 6.6, 24], [0.1, 12.6, 13], 54, 12.6, 0.2, H),
	plan(S.tiede, [-1.6, 6.2, 19.6], [0.0, 5.9, 14], [3.0, 5.9, 18.9], [1.7, 5.9, 14], 42, 5.3, 0.35, D),
	plan(S.force, [5.2, 6.0, 17.6], [2.75, 6.7, 13.9], [5.0, 13.4, 17.0], [2.75, 14.8, 13.8], 27, 4.5, 0.3),
	plan(S.derriere, [0.2, 19.6, 15.8], [2.0, 16.0, 12.4], [0.9, 19.2, 15.3], [1.7, 15.8, 12.3], 40, 5.0, 0.35),
	plan(S.reparti, [-3.5, 13.5, 37], [0, 10.4, 9], [3.5, 14.2, 37], [0.3, 10.4, 9], 56, 28, 0.12, G),
	plan(S.donc, [-7.0, 13.2, 32], [-3.4, 9.8, 10], [-5.4, 12.6, 30.5], [-2.8, 9.8, 10], 50, 21, 0.15, D),
	plan(S.rejette, [7.5, 12.8, 31], [3.4, 10.4, 10], [6.6, 13.4, 30], [3.6, 10.8, 10], 50, 21, 0.15),
	plan(S.piece, [0, 68, 9.5], [0, 0, 7.4], [0, 62, 9.0], [0, 0, 7.0], 38, 58, 0, H),
	plan(S.avec, [4.4, 3.4, 20], [0.3, 4.4, 12], [3.4, 3.7, 19.2], [0.3, 4.8, 12], 52, 8.6, 0.25, B),
	plan(S.clim, [9.5, 0.2, 17], [4.6, 3.0, -4], [8.6, 0.8, 16], [4.6, 3.2, -4], 52, 18, 0.12, D),
	plan(S.rue, [-2.5, 5.0, 35], [0.3, 3.4, 0], [2.5, 4.2, 34], [0.5, 3.4, 0], 42, 33, 0.1, G),
	plan(S.ferme, [1.25, 13.75, -4.35], [0.0, 14.75, 3], [1.2, 13.8, -4.3], [0.0, 14.8, 3], 74, 6.4, 0.4, B),
	plan(S.fin, [-4.2, 12.3, 24.8], [-5.4, 12.5, 11], [-4.5, 12.5, 23.9], [-5.4, 12.7, 11], 58, 16, 0.28, H),
];

export type Etat = {lieu: 'cuisine' | 'mur'; porte: number; lampe?: number; eclate: number; coupe: boolean; ouvreComp?: boolean; profil?: boolean; verre?: boolean; givre?: number; frigo: {position: V3; tour: number}; perso?: {position: V3; tour: number; pose: PoseHumain; sueur?: number}; vapeur?: number; contreJour?: number; billes?: 'yaourts' | 'ronde' | 'traverse' | 'bute' | 'grille'; moteurChaud?: boolean; glacon?: number; main?: number; table: boolean; ouvert?: boolean; degres?: number; petitThermo?: boolean};
const borne = (x: number) => Math.max(0, Math.min(1, x)), doux = (x: number) => { const k = borne(x); return k * k * (3 - 2 * k); };
const pose = (o: {epaule?: number; coude?: number; ecart?: number; tete?: V3} = {}): PoseHumain => ({tete: o.tete ?? [0.16, 0.10, 0.07], gauche: {epaule: [o.epaule ?? 0.35, 0, o.ecart ?? 0.62], coude: [o.coude ?? 1.35, 0.3, 0.1]}, droite: {epaule: [o.epaule ?? 0.30, 0, o.ecart ?? 0.70], coude: [o.coude ?? 1.45, 0.3, 0.1]}});
export const etat = (t: number, S: Instants): Etat => {
	const e: Etat = {lieu: 'cuisine', porte: 0, eclate: 0, coupe: false, frigo: {position: PLACE, tour: 0}, table: true, degres: 30}, resp = Math.sin(t * 1.5), entre = (a: number, b: number) => t >= a && t < b;
	const devant = (o: Partial<Etat> = {}): Etat => ({...e, porte: 1, vapeur: 1, contreJour: 0.6, lampe: 0.5, perso: {position: [0.0, -0.1, 2.5], tour: 0, pose: pose({tete: [0.16 + 0.02 * resp, 0.10, 0.07]})}, ...o});
	const milieu = (tour: number, o: Partial<Etat> = {}): Etat => ({...e, frigo: {position: MILIEU, tour}, table: false, ouvert: true, ...o});
	if (t < S.essai) return devant({porte: 0.86 + 0.14 * (1 - (1 - borne(t / 0.4)) ** 3), degres: 28 + 2 * doux(t / 3)});
	if (t < S.puis) return t < S.marche ? devant({contreJour: 0, vapeur: t < S.air ? 0 : 0.8}) : devant();
	if (t < S.chaude) return {...e, porte: 1, glacon: 0.15 + 0.6 * borne((t - S.puis) / (S.chaude - S.puis))};
	if (t < S.froid) return {...e, porte: 1, contreJour: 0.25, degres: 30 + 2 * doux((t - S.chaude) / 1.5)};
	if (t < S.deplace) return e;
	if (t < S.parois) return milieu(-Math.PI / 2, {profil: true, lampe: 0.6, billes: 'traverse'});
	if (t < S.yaourts) return milieu(-2.72, {eclate: 1 - (1 - borne((t - S.parois - 0.2) / 0.9)) ** 3 * (1 - 0.6 * borne((t - S.parois - 0.2) / 0.9))});
	if (t < S.alcool) return {...e, porte: 1, coupe: true, billes: t >= S.vole ? 'yaourts' : undefined};
	if (t < S.plein) return {...e, main: borne((t - S.alcool) / (S.plein - S.alcool))};
	if (t < S.moteur) return milieu(t < S.jeter ? Math.PI : Math.PI, {verre: true, billes: t >= S.jamais ? 'bute' : undefined});
	if (t < S.grille) return milieu(Math.PI, {ouvreComp: true});
	if (t < S.tiede) return milieu(Math.PI, {verre: true, billes: 'grille'});
	if (t < S.reparti) return milieu(Math.PI, {verre: true, givre: doux((t - S.glace + 0.7) / 1.6)});
	if (t < S.donc) return milieu(-2.72, {eclate: 1, verre: true, givre: 1});
	if (t < S.piece) return milieu(-Math.PI / 2, {profil: true, porte: 1, lampe: 0.6, billes: 'traverse'});
	if (t >= S.avec && t < S.clim) return milieu(Math.PI, {verre: true, billes: 'grille', moteurChaud: true});
	if (t < S.clim) return {...e, porte: 1, billes: 'ronde', perso: {position: [6.2, 0, 12.5], tour: 0.5, pose: {tete: [0.2, 0, 0], gauche: {epaule: [0.5, 0, 0.3], coude: [1.6 + 0.2 * Math.sin(t * 6), 0, 0]}, droite: {epaule: [0.2, 0, 0.2], coude: [0.3, 0, 0]}}}};
	if (entre(S.clim, S.ferme)) return {...e, lieu: 'mur'};
	if (t < S.fin) { const p = 1 - doux((t - S.ferme - 0.36) / 0.72), r = doux((t - S.ferme) / 0.5); return devant({porte: p, lampe: 0.5, vapeur: p, degres: 32, perso: {position: [0.3 * r, -0.1, 2.5 + 6.6 * r], tour: 0, pose: pose({epaule: 0.33 * (1 - r) + 0.03, coude: 1.35 * (1 - r) + 0.15, ecart: 0.64 - 0.4 * r})}}); }
	return {...e, contreJour: 0, degres: 32 - 3 * doux((t - S.fin) / 2.4), petitThermo: true, perso: {position: [-5.7, 0, 9.4], tour: Math.PI, sueur: 0, pose: pose({epaule: 0.15, coude: 0.35, ecart: 0.35, tete: [0.12 + 0.02 * resp, -0.06, 0.05 * Math.sin(t * 0.9)]})}};
};
