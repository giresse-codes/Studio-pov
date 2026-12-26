import * as THREE from 'three';
import {POLICE} from '../ui/SousTitres';

const W = 1024, H = 2048;
type C = CanvasRenderingContext2D;
const rr = (x: C, a: number, b: number, w: number, h: number, r: number) => { x.beginPath(); x.roundRect(a, b, w, h, r); };

const fond = (x: C, nuit = false) => {
	const g = x.createLinearGradient(0, 0, W * 0.6, H);
	g.addColorStop(0, '#1b2f7a'); g.addColorStop(0.38, '#7a3fa8'); g.addColorStop(0.7, '#ef6a5a'); g.addColorStop(1, '#ffb84d');
	if (nuit) { // fond bleu nuit : fait ressortir la charge électrique
		const n = x.createLinearGradient(0, 0, W, H);
		n.addColorStop(0, '#2b4a8f'); n.addColorStop(0.5, '#1c2f6b'); n.addColorStop(1, '#141f4a');
		x.fillStyle = n; x.fillRect(0, 0, W, H); return;
	}
	x.fillStyle = g;
	x.fillRect(0, 0, W, H);
	const v = (y: number, a: number, c: string) => {
		x.fillStyle = c; x.beginPath(); x.moveTo(0, H);
		for (let i = 0; i <= W; i += 8) x.lineTo(i, y + Math.sin(i / 190 + a) * 70 + Math.sin(i / 83 + a * 2) * 22);
		x.lineTo(W, H); x.fill();
	};
	v(1250, 0.4, 'rgba(255,190,120,.30)'); v(1450, 2.2, 'rgba(190,50,110,.38)'); v(1680, 4.1, 'rgba(70,24,110,.50)');
};
const barre = (x: C) => {
	x.fillStyle = '#fff'; x.font = `44px ${POLICE}`; x.textAlign = 'left'; x.fillText('10:24', 74, 92);
	x.lineWidth = 5; x.strokeStyle = '#fff'; rr(x, 872, 58, 62, 32, 9); x.stroke(); x.fillRect(880, 66, 38, 16); x.fillRect(938, 67, 6, 14);
	[14, 21, 28, 35].forEach((h, i) => x.fillRect(800 + i * 13, 91 - h, 8, h));
};
const tr = (x: C, f: (x: C) => void, plein = false) => { x.beginPath(); f(x); plein ? x.fill() : x.stroke(); };

/** Icônes inventées : aucune marque. */
const GLYPHES: [string, string, (x: C) => void][] = [
	['#ffb52e', '#ff7a1a', (x) => { tr(x, (c) => c.arc(0, 0, 26, 0, 7), true); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; tr(x, (c) => { c.moveTo(Math.cos(a) * 38, Math.sin(a) * 38); c.lineTo(Math.cos(a) * 52, Math.sin(a) * 52); }); } }],
	['#38d07f', '#0b9a68', (x) => tr(x, (c) => { c.moveTo(-42, 42); c.bezierCurveTo(-50, -20, -10, -52, 46, -46); c.bezierCurveTo(52, 10, 20, 50, -42, 42); c.moveTo(-42, 42); c.lineTo(12, -12); })],
	['#4aa3ff', '#2462e8', (x) => [-22, 4, 30].forEach((y) => tr(x, (c) => { c.moveTo(-50, y); c.bezierCurveTo(-25, y - 28, 0, y + 28, 50, y - 8); }))],
	['#ff6b8b', '#e0245e', (x) => tr(x, (c) => { c.moveTo(0, 46); c.bezierCurveTo(-80, -10, -40, -60, 0, -22); c.bezierCurveTo(40, -60, 80, -10, 0, 46); }, true)],
	['#a77bff', '#6a3be0', (x) => { tr(x, (c) => c.arc(-24, 30, 17, 0, 7), true); tr(x, (c) => c.arc(32, 20, 17, 0, 7), true); tr(x, (c) => { c.moveTo(-8, 30); c.lineTo(-8, -36); c.lineTo(48, -46); c.lineTo(48, 20); }); }],
	['#fdfdfd', '#dfe6ee', (x) => { x.strokeStyle = '#39424c'; [-26, 0, 26].forEach((y, i) => tr(x, (c) => { c.moveTo(-42, y); c.lineTo(i === 2 ? 10 : 42, y); })); }],
	['#20c7d9', '#0b8aa5', (x) => { tr(x, (c) => c.arc(0, 0, 46, 0, 7)); tr(x, (c) => { c.moveTo(0, -26); c.lineTo(0, 0); c.lineTo(20, 14); }); }],
	['#ffd84a', '#f2a900', (x) => { x.fillStyle = '#5a3b00'; tr(x, (c) => { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 22 : 52; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); }, true); }],
	['#5c6b7a', '#323d49', (x) => { x.beginPath(); x.roundRect(-52, -32, 104, 72, 16); x.stroke(); tr(x, (c) => c.arc(0, 4, 20, 0, 7)); }],
	['#ff8a5c', '#d8431f', (x) => tr(x, (c) => { c.moveTo(0, -52); c.bezierCurveTo(50, -10, 44, 48, 0, 50); c.bezierCurveTo(-44, 48, -46, 4, -20, -8); c.bezierCurveTo(-10, 10, 6, -20, 0, -52); }, true)],
	['#7ed957', '#3a9d23', (x) => { tr(x, (c) => { c.moveTo(-50, 40); c.lineTo(-14, -20); c.lineTo(8, 14); c.lineTo(22, -8); c.lineTo(52, 40); c.closePath(); }, true); tr(x, (c) => c.arc(30, -34, 11, 0, 7), true); }],
	['#3b4cca', '#1f2a80', (x) => tr(x, (c) => { c.arc(0, 0, 44, 0.5, 4.6); c.bezierCurveTo(-16, -4, 6, 28, 38, 21); }, true)],
	['#ff5fa2', '#c22f86', (x) => { tr(x, (c) => c.arc(0, -8, 34, 0, 7)); tr(x, (c) => { c.moveTo(0, 26); c.lineTo(0, 52); }); }],
	['#19b5a5', '#0c7f78', (x) => { [[-24, -24], [24, -24], [-24, 24], [24, 24]].forEach(([a, b]) => { x.beginPath(); x.roundRect(a - 17, b - 17, 34, 34, 8); x.fill(); }); }],
	['#f7f2e8', '#e4d6ba', (x) => { x.strokeStyle = '#b3541e'; x.fillStyle = '#b3541e'; tr(x, (c) => c.arc(0, 0, 44, 0, 7)); tr(x, (c) => { c.moveTo(-16, 16); c.lineTo(24, -24); c.lineTo(8, 24); c.closePath(); }, true); }],
	['#ff4d4d', '#b81d2c', (x) => tr(x, (c) => { c.moveTo(-26, -40); c.lineTo(44, 0); c.lineTo(-26, 40); c.closePath(); }, true)],
];
const icone = (x: C, i: number, cx: number, cy: number, s = 1) => {
	const [a, b, f] = GLYPHES[i % GLYPHES.length];
	x.save(); x.translate(cx, cy); x.scale(s, s);
	x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 24; x.shadowOffsetY = 10;
	const g = x.createLinearGradient(-60, -80, 60, 80); g.addColorStop(0, a); g.addColorStop(1, b);
	x.fillStyle = g; rr(x, -82, -82, 164, 164, 46); x.fill();
	x.shadowColor = 'transparent';
	x.fillStyle = x.strokeStyle = '#fff'; x.lineWidth = 11; x.lineCap = x.lineJoin = 'round'; f(x);
	x.restore();
};

/** Plan de ville inventé pour la scène GPS. */
const carte = (x: C) => {
	x.fillStyle = '#e9ecdf'; x.fillRect(0, 0, W, H);
	x.save(); x.translate(W / 2, H / 2); x.rotate(0.22); x.translate(-W, -H * 0.75);
	const pate = ['#f4f1e8', '#efe9dc', '#f7f4ec', '#e6eadb'];
	for (let i = 0; i < 12; i++) for (let j = 0; j < 17; j++) { x.fillStyle = (i * 5 + j * 3) % 11 === 0 ? '#a9d99a' : pate[(i * 7 + j) % 4]; rr(x, i * 178 + 14, j * 184 + 14, 150, 156, 14); x.fill();
		if ((i * 5 + j * 3) % 11) { x.fillStyle = 'rgba(120,115,100,.16)'; rr(x, i * 178 + 28, j * 184 + 30, 52 + ((i * j) % 3) * 18, 48, 6); x.fill(); rr(x, i * 178 + 34, j * 184 + 98, 106, 52, 6); x.fill(); } }
	x.strokeStyle = '#ffd36b'; x.lineWidth = 52; x.beginPath(); x.moveTo(5 * 178, -50); x.lineTo(5 * 178, H * 1.6); x.moveTo(-50, 9 * 184); x.lineTo(W * 2.2, 9 * 184); x.stroke();
	x.strokeStyle = '#7cc3ea'; x.lineWidth = 150; x.beginPath(); x.moveTo(-60, 480); x.bezierCurveTo(700, 700, 1100, 260, 2300, 760); x.stroke();
	x.restore();
	x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.25)'; x.shadowBlur = 30; rr(x, 70, 110, W - 140, 130, 65); x.fill(); x.shadowColor = 'transparent';
	x.strokeStyle = '#7a848e'; x.lineWidth = 11; x.beginPath(); x.arc(150, 170, 24, 0, 7); x.moveTo(168, 188); x.lineTo(190, 210); x.stroke();
	x.fillStyle = '#d5dbe1'; rr(x, 230, 158, 420, 32, 16); x.fill();
};
export type Ecran = 'verrou' | 'accueil' | 'fou' | 'fond' | 'deverrouille' | 'glisse' | 'carte';
/** Texte de l'écran verrouillé : la date change avec la langue de l'épisode. */
export const DATE_FR = 'LUNDI 12 JUIN';
const toile = (e: Ecran, k = 1, date = DATE_FR) => {
	const c = document.createElement('canvas'); c.width = W; c.height = H;
	const x = c.getContext('2d')!;
	if (e === 'deverrouille') { // l'écran verrouillé file vers le haut et découvre l'accueil
		x.drawImage(toile('accueil'), 0, 0);
		const d = k * k * (3 - 2 * k);
		if (k < 1) { x.save(); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 60; x.drawImage(toile('verrou', 1, date), 0, -H * d); x.restore(); }
		return c;
	}
	if (e === 'carte') { carte(x); return c; }
	fond(x, e === 'fond');
	if (e !== 'fond') barre(x);
	if (e === 'verrou') {
		x.fillStyle = 'rgba(10,8,40,.30)'; x.fillRect(0, 0, W, H);
		x.fillStyle = '#fff'; x.textAlign = 'center';
		x.font = `330px ${POLICE}`; x.fillText('10:24', W / 2, 660);
		x.font = `74px ${POLICE}`; x.fillText(date, W / 2, 780);
		x.lineWidth = 20; x.strokeStyle = '#fff'; x.beginPath(); x.arc(W / 2, 1040, 62, Math.PI, 0); x.lineTo(W / 2 + 62, 1090); x.moveTo(W / 2 - 62, 1040); x.lineTo(W / 2 - 62, 1090); x.stroke();
		rr(x, W / 2 - 100, 1080, 200, 160, 34); x.fill();
		x.fillStyle = '#7a3a80'; x.beginPath(); x.arc(W / 2, 1148, 20, 0, 7); x.fill(); x.fillRect(W / 2 - 8, 1148, 16, 48);
	} else if (e !== 'fond') {
		const dec = e === 'glisse' ? k : 0; // pages qui défilent sous la saucisse
		[-1, 0, 1].forEach((pg) => { for (let l = 0; l < 6; l++) for (let j = 0; j < 4; j++) { const px = 152 + j * 240 + (pg - dec) * W; if (px > -90 && px < W + 90) icone(x, l * 4 + j + (pg + 1) * 7 + 9, px, 300 + l * 236); } });
		x.fillStyle = 'rgba(255,255,255,.28)'; rr(x, 44, 1730, W - 88, 236, 70); x.fill();
		[2, 9, 5, 15].forEach((g, j) => icone(x, g, 152 + j * 240, 1848));
	}
	if (e === 'fou') {
		// applications qui s'ouvrent toutes seules : fenêtres empilées
		const f = (a: number, b: number, w: number, h: number, t: string, ic: number, s: number) => {
			if (s <= 0) return;
			x.save(); x.translate(a + w / 2, b + h / 2); x.scale(s, s); x.translate(-w / 2, -h / 2);
			x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 50; x.shadowOffsetY = 20;
			x.fillStyle = '#f6f8fb'; rr(x, 0, 0, w, h, 54); x.fill(); x.shadowColor = 'transparent';
			x.save(); rr(x, 0, 0, w, h, 54); x.clip(); x.fillStyle = t; x.fillRect(0, 0, w, 150); x.restore();
			icone(x, ic, 90, 76, 0.55);
			x.strokeStyle = '#fff'; x.lineWidth = 12; x.lineCap = 'round'; x.beginPath(); x.moveTo(w - 100, 52); x.lineTo(w - 54, 98); x.moveTo(w - 54, 52); x.lineTo(w - 100, 98); x.stroke();
			for (let i = 0; i < 9; i++) { const y = 200 + i * 96; if (y + 70 > h) break; x.fillStyle = i % 3 === 0 ? t : '#cfd7e0'; rr(x, 54, y, 70, 60, 16); x.fill(); x.fillStyle = '#d9e0e8'; rr(x, 150, y + 4, (w - 230) * (0.55 + 0.45 * Math.abs(Math.sin(i * 2.3 + w))), 22, 11); x.fill(); rr(x, 150, y + 36, (w - 230) * 0.5, 16, 8); x.fill(); }
			x.restore();
		};
		const o = (d: number) => Math.max(0, Math.min(1, (k - d) * 6));
		f(70, 210, 620, 700, '#e0245e', 3, o(0.0)); f(360, 640, 610, 640, '#0b9a68', 1, o(0.2));
		f(90, 1080, 640, 720, '#2462e8', 2, o(0.4)); f(430, 1330, 540, 520, '#f2a900', 7, o(0.6)); f(500, 150, 460, 430, '#6a3be0', 4, o(0.8));
	}
	return c;
};
export const dessinerEcran = (e: Ecran, k = 1, date = DATE_FR) => {
	const t = new THREE.CanvasTexture(toile(e, k, date));
	t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.generateMipmaps = true;
	return t;
};
