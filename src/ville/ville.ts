import * as THREE from 'three';
import {bruit2, hasard} from '../monde/bruit';

/** Ville inventée, 1 unité = 10 m. Le même plan sert à la maquette 3D et à la carte du téléphone. Origine = carrefour du passant. */
type P2 = [number, number];
const N = 38, C0 = 19;
const al0 = hasard(5);
const axe = () => {
	const l: number[] = [], p: number[] = []; let x = 0;
	for (let i = 0; i <= N; i++) { l.push(i % 6 === C0 % 6 ? 2.7 : 1.35); p.push(x); x += 7.2 + al0() * 3.4; }
	return {l, p: p.map((v) => v - p[C0])};
};
export const AX = axe(), AZ = axe();
/** Rues légèrement courbes, comme une vraie ville ; pas de déformation au carrefour central. */
export const tordre = (x: number, z: number): P2 => {
	const k = Math.min(1, Math.hypot(x, z) / 30);
	return [x + k * (3.4 * Math.sin(z * 0.031 + 0.4) + 1.5 * Math.sin(z * 0.075)), z + k * (3.0 * Math.sin(x * 0.034 + 1.1) + 1.2 * Math.sin(x * 0.082 + 2))];
};
export const LAC = {x: 88, z: -70, a: 34, b: 23};
const dansLac = (x: number, z: number, m = 1) => ((x - LAC.x) / (LAC.a * m)) ** 2 + ((z - LAC.z) / (LAC.b * m)) ** 2 < 1;
export type Ilot = {q: P2[]; parc: boolean; g: number};
export const ILOTS: Ilot[] = (() => {
	const r: Ilot[] = [], al = hasard(21);
	for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
		const x0 = AX.p[i] + AX.l[i] / 2, x1 = AX.p[i + 1] - AX.l[i + 1] / 2, z0 = AZ.p[j] + AZ.l[j] / 2, z1 = AZ.p[j + 1] - AZ.l[j + 1] / 2;
		const q: P2[] = [tordre(x0, z0), tordre(x1, z0), tordre(x1, z1), tordre(x0, z1)];
		const cx = (q[0][0] + q[2][0]) / 2, cz = (q[0][1] + q[2][1]) / 2, g = al();
		if (dansLac(cx, cz, 1.12)) continue;
		r.push({q, parc: dansLac(cx, cz, 1.42) || (g < 0.05 && Math.hypot(cx, cz) > 14), g});
	}
	return r;
})();

const MURS = [[0.62, 0.55, 0.44], [0.68, 0.62, 0.52], [0.56, 0.48, 0.38], [0.70, 0.66, 0.60], [0.50, 0.30, 0.21], [0.60, 0.50, 0.42], [0.66, 0.58, 0.44], [0.44, 0.41, 0.38]];
const TOITS = [[0.20, 0.23, 0.27], [0.25, 0.28, 0.32], [0.36, 0.17, 0.10], [0.42, 0.21, 0.12], [0.17, 0.18, 0.21], [0.30, 0.29, 0.28]];

class Tas {
	p: number[] = []; n: number[] = []; c: number[] = []; w: number[] = []; i: number[] = [];
	quad(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, col: number[], uv: number[], genre: number, h: number) {
		const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(d, a)).normalize(), k = this.p.length / 3;
		[a, b, c, d].forEach((v, m) => { this.p.push(v.x, v.y, v.z); this.n.push(n.x, n.y, n.z); this.c.push(...col); this.w.push(uv[m * 2], uv[m * 2 + 1], genre, h); });
		this.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
	}
	geo() {
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
		g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('aW', new THREE.Float32BufferAttribute(this.w, 4)); g.setIndex(this.i); return g;
	}
}
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const uvm = (l: number, h0: number, h1: number, d = 0) => [d, h0 * 10, d + l * 10, h0 * 10, d + l * 10, h1 * 10, d, h1 * 10];

export type Maquette = {bati: THREE.BufferGeometry; sol: THREE.BufferGeometry; arbres: Float32Array; autos: Float32Array};
let cache: Maquette | null = null;
export const construire = (): Maquette => {
	if (cache) return cache;
	const B = new Tas(), G = new Tas(), al = hasard(77), arbres: number[] = [], autos: number[] = [];
	const arbre = (x: number, z: number, s: number) => arbres.push(x, z, s * (0.8 + al() * 0.5), al());
	/** Immeuble : base (a,b côté rue ; c,d côté cour), murs à fenêtres, toit brisé ou terrasse, cheminées. */
	const immeuble = (a: P2, b: P2, c: P2, d: P2, h: number) => {
		const s = [a, b, c, d], mur = MURS[Math.floor(al() * MURS.length)].map((v) => v * (0.92 + al() * 0.16)), toit = TOITS[Math.floor(al() * TOITS.length)], gr = al(), terrasse = al() < 0.24;
		const mx = (a[0] + b[0] + c[0] + d[0]) / 4, mz = (a[1] + b[1] + c[1] + d[1]) / 4;
		for (let k = 0; k < 4; k++) {
			const p = s[k], q = s[(k + 1) % 4], l = Math.hypot(p[0] - q[0], p[1] - q[1]);
			B.quad(V(q[0], 0.06, q[1]), V(p[0], 0.06, p[1]), V(p[0], h, p[1]), V(q[0], h, q[1]), mur, uvm(l, 0, h - 0.06, gr * 7), k % 2 ? 0 : 1, gr);
		}
		const dans = (f: number, y: number) => s.map((p) => V(mx + (p[0] - mx) * f, y, mz + (p[1] - mz) * f));
		if (terrasse) {
			const e = dans(1, h), i2 = dans(0.9, h), f = dans(0.9, h - 0.08);
			for (let k = 0; k < 4; k++) { const m = (k + 1) % 4; B.quad(e[m], e[k], i2[k], i2[m], mur, uvm(1, 0, 0.1), 0, gr); B.quad(i2[m], i2[k], f[k], f[m], mur, uvm(1, 0, 0.1), 0, gr); }
			B.quad(f[3], f[2], f[1], f[0], [0.36, 0.34, 0.32], uvm(1, 0, 1), 3, gr);
			for (let k = 0; k < 2; k++) boite(mx + (al() - 0.5) * 0.7, mz + (al() - 0.5) * 0.5, h - 0.08, 0.22, 0.16, 0.2, [0.46, 0.47, 0.47]);
		} else {
			const co = dans(1.04, h), hm = 0.26 + al() * 0.1, m1 = dans(0.80, h + hm), m2 = dans(0.35, h + hm + 0.13);
			for (let k = 0; k < 4; k++) {
				const m = (k + 1) % 4, l = co[k].distanceTo(co[m]);
				B.quad(co[m], co[k], m1[k], m1[m], toit, uvm(l, 0, 0.4, gr * 5), k % 2 ? 2 : 4, gr); B.quad(m1[m], m1[k], m2[k], m2[m], toit.map((v) => v * 1.12), uvm(l, 0, 0.5), 2, gr);
			}
			B.quad(m2[3], m2[2], m2[1], m2[0], toit, uvm(1, 0, 1), 2, gr);
			for (let k = 0; k < 2; k++) { const e = k ? 0.42 : -0.42, ux = b[0] - a[0], uz = b[1] - a[1]; boite(mx + ux * e, mz + uz * e, h + 0.05, 0.1, 0.34, hm + 0.3, [0.50, 0.36, 0.28], Math.atan2(-uz, ux)); }
		}
	};
	const boite = (x: number, z: number, y: number, w: number, d: number, h: number, col: number[], tour = 0) => {
		const co = Math.cos(tour), si = Math.sin(tour), s = [[-w, -d], [w, -d], [w, d], [-w, d]].map(([u, v]) => [x + (u * co + v * si) / 2, z + (-u * si + v * co) / 2] as P2);
		for (let k = 0; k < 4; k++) { const p = s[k], q = s[(k + 1) % 4]; B.quad(V(q[0], y, q[1]), V(p[0], y, p[1]), V(p[0], y + h, p[1]), V(q[0], y + h, q[1]), col, uvm(1, 0, 0.1), 0, 0); }
		B.quad(V(s[3][0], y + h, s[3][1]), V(s[2][0], y + h, s[2][1]), V(s[1][0], y + h, s[1][1]), V(s[0][0], y + h, s[0][1]), col, uvm(1, 0, 1), 0, 0);
	};
	const plat = (q: P2[], y: number, col: number[], genre: number) => G.quad(V(q[3][0], y, q[3][1]), V(q[2][0], y, q[2][1]), V(q[1][0], y, q[1][1]), V(q[0][0], y, q[0][1]), col, [q[3][0], q[3][1], q[2][0], q[2][1], q[1][0], q[1][1], q[0][0], q[0][1]], genre, 0);
	const rentrer = (q: P2[], e: number): P2[] => { const cx = (q[0][0] + q[2][0]) / 2, cz = (q[0][1] + q[2][1]) / 2; return q.map(([x, z]) => { const dx = cx - x, dz = cz - z, l = Math.hypot(dx, dz); return [x + (dx / l) * e * 1.414, z + (dz / l) * e * 1.414]; }); };
	plat([[-400, -400], [400, -400], [400, 400], [-400, 400]], 0, [0.075, 0.077, 0.082], 5);
	ILOTS.forEach(({q, parc, g}) => {
		// trottoir en relief
		plat(q, 0.05, [0.33, 0.32, 0.30], 6);
		for (let k = 0; k < 4; k++) { const p = q[k], r = q[(k + 1) % 4]; G.quad(V(r[0], 0, r[1]), V(p[0], 0, p[1]), V(p[0], 0.05, p[1]), V(r[0], 0.05, r[1]), [0.45, 0.44, 0.42], [0, 0, 1, 0, 1, 1, 0, 1], 0, 0); }
		const i2 = rentrer(q, parc ? 0.3 : 0.36);
		if (parc) {
			plat(i2, 0.07, [0.075, 0.13, 0.035], 7);
			for (let k = 0; k < 26; k++) { const u = al(), v = al(), x = (i2[0][0] * (1 - u) + i2[1][0] * u) * (1 - v) + (i2[3][0] * (1 - u) + i2[2][0] * u) * v, z = (i2[0][1] * (1 - u) + i2[1][1] * u) * (1 - v) + (i2[3][1] * (1 - u) + i2[2][1] * u) * v; if (Math.abs(u - 0.5) > 0.07 && Math.abs(v - 0.5) > 0.07) arbre(x, z, 0.62); }
			return;
		}
		const pr = 1.25, H = 1.55 + g * 0.75;
		plat(rentrer(i2, pr), 0.07, g > 0.45 ? [0.08, 0.13, 0.045] : [0.27, 0.25, 0.22], g > 0.45 ? 7 : 6);
		for (let k = 0; k < 4; k++) {
			const a = i2[k], b = i2[(k + 1) % 4], c = i2[(k + 2) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
			const u: P2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], s = Math.sign(u[0] * (c[1] - b[1]) - u[1] * (c[0] - b[0])), n: P2 = [-u[1] * s, u[0] * s];
			const fin = L - pr - 0.02, nb = Math.max(1, Math.round(fin / (1.35 + al() * 0.5)));
			for (let m = 0; m < nb; m++) {
				if (al() < 0.035) continue;
				const e0 = (m / nb) * fin, e1 = ((m + 1) / nb) * fin, p = (e: number, d: number): P2 => [a[0] + u[0] * e + n[0] * d, a[1] + u[1] * e + n[1] * d], dp = pr * (0.86 + al() * 0.14);
				immeuble(p(e0, 0), p(e1, 0), p(e1, dp), p(e0, dp), H * (0.86 + al() * 0.3));
			}
			// autos garées et arbres d'alignement
			for (let e = 0.9; e < L - 0.9; e += 0.56) if (al() < 0.62) autos.push(a[0] + u[0] * e - n[0] * 0.52, a[1] + u[1] * e - n[1] * 0.52, Math.atan2(-u[1], u[0]) + (al() < 0.5 ? 0 : Math.PI), al());
			if (al() < 0.55) for (let e = 0.8; e < L - 0.6; e += 1.15) arbre(a[0] + u[0] * e - n[0] * 0.2, a[1] + u[1] * e - n[1] * 0.2, 0.40);
		}
		if (g > 0.45) for (let k = 0; k < 5; k++) { const c = rentrer(i2, pr + 0.7), t = al(), m = Math.floor(al() * 4), p = c[m], r = c[(m + 1) % 4]; arbre(p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t, 0.55); }
	});
	// marquages : axes en pointillés, passages piétons
	const bande = (p: P2, u: P2, l: number, w: number, y = 0.022) => { const n: P2 = [-u[1], u[0]]; plat([[p[0] - u[0] * l + n[0] * w, p[1] - u[1] * l + n[1] * w], [p[0] - u[0] * l - n[0] * w, p[1] - u[1] * l - n[1] * w], [p[0] + u[0] * l - n[0] * w, p[1] + u[1] * l - n[1] * w], [p[0] + u[0] * l + n[0] * w, p[1] + u[1] * l + n[1] * w]].reverse() as P2[], y, [0.62, 0.61, 0.58], 0); };
	const suivre = (F: (e: number) => P2, a: number, b: number, larg: number) => {
		for (let e = a + 1.1; e < b - 1.1; e += 0.6) { const p = F(e), q = F(e + 0.05), l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (!dansLac(p[0], p[1], 1.2)) { bande(p, [(q[0] - p[0]) / l, (q[1] - p[1]) / l], 0.15, 0.014); if (al() < 0.05) autos.push(p[0] + (q[1] - p[1]) / l * larg * 0.13, p[1] - (q[0] - p[0]) / l * larg * 0.13, Math.atan2(-(q[1] - p[1]), q[0] - p[0]), al()); } }
		[a + 0.42, b - 0.42].forEach((e) => { const p = F(e), q = F(e + 0.05), l = Math.hypot(q[0] - p[0], q[1] - p[1]), u: P2 = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; if (!dansLac(p[0], p[1], 1.2)) for (let k = -larg / 2 + 0.12; k < larg / 2 - 0.05; k += 0.13) bande([p[0] - u[1] * k, p[1] + u[0] * k], u, 0.16, 0.032); });
	};
	for (let i = 0; i <= N; i++) for (let j = 0; j < N; j++) {
		suivre((e) => tordre(AX.p[i], e), AZ.p[j] + AZ.l[j] / 2, AZ.p[j + 1] - AZ.l[j + 1] / 2, AX.l[i]);
		suivre((e) => tordre(e, AZ.p[i]), AX.p[j] + AX.l[j] / 2, AX.p[j + 1] - AX.l[j + 1] / 2, AZ.l[i]);
	}
	return (cache = {bati: B.geo(), sol: G.geo(), arbres: new Float32Array(arbres), autos: new Float32Array(autos)});
};

/** Carte du téléphone, dessinée à partir du même plan. `cx, cz` : centre de la vue ; `z` : unités visibles en largeur. */
export const dessinerCarte = (cx: number, cz: number, larg: number, W = 1080, H = 2160) => {
	const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d')!, k = W / larg;
	const X = (p: P2): P2 => [W / 2 + (p[0] - cx) * k, H / 2 + (p[1] - cz) * k];
	const tracer = (q: P2[]) => { x.beginPath(); q.forEach((p, i) => { const [a, b] = X(p); if (i) x.lineTo(a, b); else x.moveTo(a, b); }); x.closePath(); };
	x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H);
	// avenues en jaune
	x.strokeStyle = '#ffc233'; x.lineWidth = 2.0 * k; x.lineJoin = 'round';
	for (let i = 0; i <= N; i++) { if (AX.l[i] > 2) { x.beginPath(); for (let e = -220; e < 220; e += 3) x.lineTo(...X(tordre(AX.p[i], e))); x.stroke(); } if (AZ.l[i] > 2) { x.beginPath(); for (let e = -220; e < 220; e += 3) x.lineTo(...X(tordre(e, AZ.p[i]))); x.stroke(); } }
	ILOTS.forEach(({q, parc, g}) => { tracer(q); x.fillStyle = parc ? '#a9dc98' : ['#ddd4c2', '#d8cfbe', '#e0d8c6'][Math.floor(g * 3)]; x.fill(); if (!parc) { const m = q.map((p, i) => { const o = q[(i + 2) % 4]; return [p[0] + (o[0] - p[0]) * 0.13, p[1] + (o[1] - p[1]) * 0.13] as P2; }), n = q.map((p, i) => { const o = q[(i + 2) % 4]; return [p[0] + (o[0] - p[0]) * 0.32, p[1] + (o[1] - p[1]) * 0.32] as P2; }); tracer(m); x.fillStyle = '#bfb49e'; x.fill(); tracer(n); x.fillStyle = g > 0.45 ? '#bfdcae' : '#ddd4c2'; x.fill(); x.strokeStyle = '#e6dfd0'; x.lineWidth = 0.07 * k; for (let e = 0; e < 4; e++) for (let u = 1; u < 4; u++) { const f = u / 4 + (g - 0.5) * 0.08, l = (a: P2, b: P2): P2 => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; x.beginPath(); x.moveTo(...X(l(m[e], m[(e + 1) % 4]))); x.lineTo(...X(l(n[e], n[(e + 1) % 4]))); x.stroke(); } } });
	const [lx, lz] = X([LAC.x, LAC.z]); x.fillStyle = '#86c8ee'; x.beginPath(); x.ellipse(lx, lz, LAC.a * k, LAC.b * k, 0, 0, 7); x.fill();
	x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.25)'; x.shadowBlur = 30; x.beginPath(); x.roundRect(70, 110, W - 140, 130, 65); x.fill(); x.shadowColor = 'transparent';
	x.strokeStyle = '#7a848e'; x.lineWidth = 11; x.beginPath(); x.arc(150, 170, 24, 0, 7); x.moveTo(168, 188); x.lineTo(190, 210); x.stroke(); x.fillStyle = '#d5dbe1'; x.beginPath(); x.roundRect(230, 158, 420, 32, 16); x.fill();
	return c;
};
export const relief = bruit2;
