import {interpolate} from 'remotion';
import {POLICE} from './SousTitres';

/** Pilule blanche + trait fin vers la pièce. `x,y` : pilule ; `px,py` : point visé (repère 1080x1920). */
export const Etiquette: React.FC<{texte: string; x: number; y: number; px: number; py: number; age: number; /** trait rouge en travers, à partir de cet âge */ barre?: number; taille?: number}> = ({texte, x, y, px, py, age, barre, taille = 50}) => {
	if (age < 0) return null;
	const k = interpolate(age, [0, 0.13, 0.22], [0, 1.06, 1], {extrapolateRight: 'clamp'});
	return (
		<>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<line x1={x} y1={y} x2={x + (px - x) * k} y2={y + (py - y) * k} stroke="#fff" strokeWidth={4} />
				<circle cx={px} cy={py} r={9 * Math.min(1, k)} fill="#fff" stroke="#26323a" strokeWidth={3} />
			</svg>
			<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${k})`, background: '#fff', color: '#1d2529',
				borderRadius: 60, padding: '12px 32px 14px', fontFamily: POLICE, fontSize: taille, lineHeight: 1, letterSpacing: 1, whiteSpace: 'nowrap',
				boxShadow: '0 6px 18px rgba(0,0,0,.28)'}}>{texte}{barre !== undefined && age > barre ? <div style={{position: 'absolute', left: -14, top: '50%', width: `calc((100% + 28px) * ${Math.min(1, (age - barre) / 0.16)})`, height: 12, marginTop: -6, borderRadius: 6, background: '#e02a1c', transform: 'rotate(-9deg)', transformOrigin: 'center'}} /> : null}</div>
		</>
	);
};
