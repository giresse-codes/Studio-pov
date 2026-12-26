export type Mot = {t: number; f: number; m: string};
export const POLICE = 'BarlowCondensedXB';

/** Groupes de 2 à 3 mots ; une fin de phrase ou une pause ferme le groupe. */
export const grouper = (mots: Mot[]) => {
	const g: Mot[][] = [];
	let c: Mot[] = [];
	mots.forEach((m, i) => {
		c.push(m);
		const suivant = mots[i + 1];
		const long = c.reduce((s, x) => s + x.m.length + 1, 0);
		if (!suivant || c.length >= 3 || /[.?!,:]$/.test(m.m) || suivant.t - m.f > 0.45 || long + suivant.m.length > 19) { g.push(c); c = []; }
	});
	return g;
};

export const SousTitres: React.FC<{groupes: Mot[][]; t: number; /** pas d'espace avant « ? » en anglais */ langue?: 'fr' | 'en'}> = ({groupes, t, langue = 'fr'}) => {
	const i = groupes.findIndex((g, k) => t >= g[0].t && t < Math.min(groupes[k + 1]?.[0].t ?? 1e9, g[g.length - 1].f + 0.5));
	if (i < 0) return null;
	const g = groupes[i];
	return (
		<div style={{position: 'absolute', top: '66%', left: 60, right: 60, transform: 'translateY(-50%)', textAlign: 'center',
			fontFamily: POLICE, fontSize: 58, lineHeight: 1, letterSpacing: 0.5, whiteSpace: 'nowrap'}}>
			{g.map((m, k) => {
				const actif = t >= m.t && (k === g.length - 1 || t < g[k + 1].t);
				return (
					<span key={k} style={{
						color: actif ? '#F58A3C' : '#fff', WebkitTextStroke: '11px #000', paintOrder: 'stroke fill',
						textShadow: '0 5px 0 rgba(0,0,0,.55)', marginRight: k < g.length - 1 ? 16 : 0,
					}}>{m.m.replace(/[.,!:]+$/g, '').replace(/\s*\?$/, langue === 'en' ? '?' : ' ?').toUpperCase()}</span>
				);
			})}
		</div>
	);
};
