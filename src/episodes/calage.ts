import type {Mot} from '../ui/SousTitres';

/** Calage d'une 2e langue : les scènes sont écrites dans le temps de la voix française, des repères disent à quel instant chaque action tombe dans l'autre voix. */
const net = (s: string) => s.toLowerCase().replace(/[^\w']/g, '');
/** `quand(texte)` : instant où la voix prononce `texte` (début du premier mot). `avant` : juste avant, pour changer de plan. */
export const calerSur = (mots: Mot[]) => {
	const quand = (texte: string) => {
		const q = texte.split(' ').map(net), i = mots.findIndex((_, k) => q.every((w, j) => net(mots[k + j]?.m ?? '') === w));
		if (i < 0) throw new Error(`« ${texte} » absent de la voix`);
		return mots[i].t;
	};
	return {quand, avant: (texte: string) => quand(texte) - 0.08};
};
/** [instant dans la nouvelle voix, instant français de la même action] */
export type Repere = [number, number];
/** Temps de la nouvelle voix → temps français. Entre deux repères, la scène s'étire ou se resserre. */
export const lire = (r: Repere[], x: number) => {
	const i = Math.min(r.length - 2, Math.max(0, r.findIndex((p, k) => k === r.length - 1 || x < r[k + 1][0]))), [a, u] = r[i], [b, v] = r[i + 1];
	return u + ((x - a) / (b - a)) * (v - u);
};
export const inverse = (r: Repere[]): Repere[] => r.map(([a, b]) => [b, a]);
