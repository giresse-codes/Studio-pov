import {interpolate} from 'remotion';
import {POLICE} from './SousTitres';

/** Pilule blanche + trait fin vers la pièce. `x,y` : pilule ; `px,py` : point visé (repère 1080x1920). */
export const Etiquette: React.FC<{texte: string; x: number; y: number; px: number; py: number; age: number}> = ({texte, x, y, px, py, age}) => {
	if (age < 0) return null;
	const k = interpolate(age, [0, 0.13, 0.22], [0, 1.06, 1], {extrapolateRight: 'clamp'});
	return (
		<>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<line x1={x} y1={y} x2={x + (px - x) * k} y2={y + (py - y) * k} stroke="#fff" strokeWidth={4} />
				<circle cx={px} cy={py} r={9 * Math.min(1, k)} fill="#fff" stroke="#26323a" strokeWidth={3} />
			</svg>
			<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${k})`, background: '#fff', color: '#1d2529',
				borderRadius: 60, padding: '12px 32px 14px', fontFamily: POLICE, fontSize: 50, lineHeight: 1, letterSpacing: 1, whiteSpace: 'nowrap',
				boxShadow: '0 6px 18px rgba(0,0,0,.28)'}}>{texte}</div>
		</>
	);
};
