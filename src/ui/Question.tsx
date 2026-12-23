import {interpolate} from 'remotion';
import {POLICE} from './SousTitres';

/** La question de l'épisode, affichée en gros dès la 1re image. Les mots entre *étoiles* sont en orange. */
export const Question: React.FC<{lignes: string[]; t: number; fin: number; haut?: number}> = ({lignes, t, fin, haut = 150}) => {
	if (t >= fin) return null;
	const k = interpolate(t, [fin - 0.18, fin], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<div style={{position: 'absolute', top: haut, left: 0, right: 0, textAlign: 'center', fontFamily: POLICE, fontSize: 98, lineHeight: 0.98, letterSpacing: 0.5, whiteSpace: 'nowrap', transform: `translateY(${(1 - k) * -520}px)`}}>
			{lignes.map((l) => <div key={l}>{l.split('*').map((m, i) => <span key={i} style={{color: i % 2 ? '#F58A3C' : '#fff', WebkitTextStroke: '18px #000', paintOrder: 'stroke fill', textShadow: '0 7px 0 rgba(0,0,0,.5)'}}>{m}</span>)}</div>)}
		</div>
	);
};
