import * as THREE from 'three';

/** Circuit du frigo : un seul tuyau continu, dans l'ordre du fluide. Repère du frigo (1 unité = 10 cm), dos vers −z. */
export const FRIGO = {W: 6.4, H: 18, D: 6.4, ep: 0.5};
export const COMP: [number, number, number] = [-0.5, 1.75, -1.9];
export const Z_EVAP = -2.28, Z_COND = -4.0;
export const RANGS_EVAP = new Array(10).fill(0).map((_, i) => 15.6 - i * 1.02);
type P = [number, number, number];
const EVAP: P[] = RANGS_EVAP.flatMap((y, i) => (i % 2 ? [[2.3, y, Z_EVAP], [-2.3, y, Z_EVAP]] : [[-2.3, y, Z_EVAP], [2.3, y, Z_EVAP]]) as P[]);
const COND: P[] = new Array(13).fill(0).flatMap((_, i) => { const y = 16.2 - i * 0.95; return (i % 2 ? [[-2.5, y, Z_COND], [2.5, y, Z_COND]] : [[2.5, y, Z_COND], [-2.5, y, Z_COND]]) as P[]; });
const TRONCONS: {n: 'evap' | 'aspire' | 'comp' | 'refoule' | 'cond' | 'fin'; p: P[]}[] = [
	{n: 'evap', p: EVAP},
	{n: 'aspire', p: [[-2.3, 4.6, Z_EVAP], [-2.3, 4.6, -1.5], [-2.3, 1.9, -1.7], [-0.9, 1.9, -1.9]]},
	{n: 'comp', p: [[0.0, 1.9, -1.9]]},
	{n: 'refoule', p: [[2.1, 1.9, -1.9], [2.1, 1.9, -3.4], [2.95, 2.6, Z_COND], [2.95, 16.2, Z_COND]]},
	{n: 'cond', p: COND},
	{n: 'fin', p: [[-2.95, 4.8, Z_COND], [-2.95, 10.2, -3.75], [-2.95, 16.4, -3.6], [-2.95, 16.4, Z_EVAP], [-2.3, 16.4, Z_EVAP]]},
];
export type Troncon = (typeof TRONCONS)[number]['n'];
const construire = () => {
	const pts: {v: THREE.Vector3; n: Troncon}[] = TRONCONS.flatMap((k) => k.p.map((p) => ({v: new THREE.Vector3(...p), n: k.n})));
	const N = pts.length, brut: {v: THREE.Vector3; n: Troncon}[] = [];
	for (let i = 0; i < N; i++) { // coins arrondis
		const a = pts[(i + N - 1) % N].v, b = pts[i].v, c = pts[(i + 1) % N].v, l1 = a.distanceTo(b), l2 = b.distanceTo(c), r = Math.min(0.5, l1 * 0.499, l2 * 0.499);
		const e = b.clone().lerp(a, r / l1), s = b.clone().lerp(c, r / l2);
		for (let k = 0; k <= 10; k++) { const u = k / 10; brut.push({v: e.clone().multiplyScalar((1 - u) ** 2).add(b.clone().multiplyScalar(2 * u * (1 - u))).add(s.clone().multiplyScalar(u * u)), n: pts[i].n}); }
	}
	const cum = [0]; for (let i = 1; i <= brut.length; i++) cum.push(cum[i - 1] + brut[i % brut.length].v.distanceTo(brut[i - 1].v));
	const L = cum[cum.length - 1], M = 2600, v: THREE.Vector3[] = [], n: Troncon[] = []; let j = 0;
	for (let i = 0; i < M; i++) { const s = (i / M) * L; while (cum[j + 1] < s) j++; const f = (s - cum[j]) / Math.max(1e-6, cum[j + 1] - cum[j]); v.push(brut[j].v.clone().lerp(brut[(j + 1) % brut.length].v, f)); n.push(brut[(j + 1) % brut.length].n); }
	return {v, n, L, M};
};
export const CIRCUIT = construire();
/** Point du circuit à la fraction `u` (0→1), toujours dans le sens du fluide. */
export const surCircuit = (u: number) => { const x = ((u % 1) + 1) % 1 * CIRCUIT.M, i = Math.floor(x); return CIRCUIT.v[i].clone().lerp(CIRCUIT.v[(i + 1) % CIRCUIT.M], x - i); };
export const debutTroncon = (n: Troncon) => CIRCUIT.n.indexOf(n) / CIRCUIT.M;
const rayon = (n: Troncon) => (n === 'fin' ? 0.055 : 0.155);
/** Tube le long du circuit ; attributs `u` (fraction) et `cote`. `saute` : morceaux à ne pas dessiner. */
export const tubeCircuit = (saute?: (p: THREE.Vector3, n: Troncon) => boolean) => {
	const {v, n, M} = CIRCUIT, NR = 18, pos: number[] = [], nor: number[] = [], uu: number[] = [], idx: number[] = [];
	let q = new THREE.Vector3(0, 0, 1);
	const r = v.map((_, i) => { let s = 0; for (let k = -6; k <= 6; k++) s += rayon(n[(i + k + M) % M]); return s / 13; });
	for (let i = 0; i <= M; i++) {
		const a = v[(i + M - 1) % M], b = v[i % M], c = v[(i + 1) % M], t = c.clone().sub(a).normalize();
		q = q.clone().sub(t.clone().multiplyScalar(q.dot(t))).normalize(); const w = t.clone().cross(q);
		for (let k = 0; k <= NR; k++) { const an = (k / NR) * Math.PI * 2, d = q.clone().multiplyScalar(Math.cos(an)).add(w.clone().multiplyScalar(Math.sin(an))), p = b.clone().add(d.clone().multiplyScalar(r[i % M])); pos.push(p.x, p.y, p.z); nor.push(d.x, d.y, d.z); uu.push(i / M); }
		if (i < M && n[i] !== 'comp' && !saute?.(b, n[i])) for (let k = 0; k < NR; k++) { const x = i * (NR + 1) + k, y = x + NR + 1; idx.push(x, x + 1, y, y, x + 1, y + 1); }
	}
	const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('u', new THREE.Float32BufferAttribute(uu, 1)); g.setIndex(idx); return g;
};
