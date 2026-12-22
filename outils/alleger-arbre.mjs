// Allège un arbre glTF CC0 (Poly Haven) : node outils/alleger-arbre.mjs dossier nom sortie.bin
import fs from 'node:fs';
import {MeshoptSimplifier as MS} from 'meshoptimizer';
await MS.ready;
const [dir, nom, sortie] = process.argv.slice(2);
const g = JSON.parse(fs.readFileSync(`${dir}/${nom}.gltf`)), bin = fs.readFileSync(`${dir}/${nom}.bin`);
const lire = (i) => {
	const a = g.accessors[i], v = g.bufferViews[a.bufferView], n = {SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4}[a.type];
	const T = {5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array}[a.componentType], o = (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
	return new T(bin.buffer.slice(bin.byteOffset + o, bin.byteOffset + o + a.count * n * T.BYTES_PER_ELEMENT));
};
let graine = 7; const al = () => ((graine = (graine * 16807) % 2147483647) / 2147483647);
const P = [], N = [], U = [], A = [], parts = [];
const pr = g.meshes[0].primitives.map((p) => ({p: lire(p.attributes.POSITION), n: lire(p.attributes.NORMAL), u: lire(p.attributes.TEXCOORD_0), i: Uint32Array.from(lire(p.indices))}));
let H = 0; for (let k = 1; k < pr[1].p.length; k += 3) H = Math.max(H, pr[1].p[k]);
// centre du houppier
const c = [0, 0, 0]; for (let k = 0; k < pr[1].p.length; k++) c[k % 3] += pr[1].p[k] / (pr[1].p.length / 3);
let R = 0; for (let k = 0; k < pr[1].p.length; k += 3) R = Math.max(R, Math.hypot(pr[1].p[k] - c[0], pr[1].p[k + 1] - c[1], pr[1].p[k + 2] - c[2]));
const ajout = (x, y, z, n, u, a) => { P.push(x / H, y / H, z / H); N.push(...n); U.push(...u); A.push(a); return A.length - 1; };
const bois = (m, cible) => {
	const [r] = MS.simplify(m.i, m.p, 3, cible * 3, 0.05, []);
	const carte = new Map(), idx = [];
	for (const v of r) {
		if (!carte.has(v)) carte.set(v, ajout(m.p[v * 3], m.p[v * 3 + 1], m.p[v * 3 + 2], [m.n[v * 3], m.n[v * 3 + 1], m.n[v * 3 + 2]], [m.u[v * 2], m.u[v * 2 + 1]], 1));
		idx.push(carte.get(v));
	}
	parts.push(idx); console.log('bois', m.i.length / 3, '->', idx.length / 3);
};
bois(pr[0], 5000); bois(pr[2], 14000);
// feuilles : composantes connexes -> un losange plié de 4 sommets
const m = pr[1], nb = m.p.length / 3, pere = Int32Array.from({length: nb}, (_, i) => i);
const f = (x) => { while (pere[x] !== x) x = pere[x] = pere[pere[x]]; return x; };
for (let k = 0; k < m.i.length; k += 3) { const a = f(m.i[k]); pere[f(m.i[k + 1])] = a; pere[f(m.i[k + 2])] = a; }
const lots = new Map(); for (let v = 0; v < nb; v++) { const r = f(v); if (!lots.has(r)) lots.set(r, []); lots.get(r).push(v); }
const garde = 17000 / lots.size, gros = Math.min(1.9, 1.05 / Math.sqrt(garde)), idx = [];
const V = (v) => [m.p[v * 3], m.p[v * 3 + 1], m.p[v * 3 + 2]], D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
for (const l of lots.values()) {
	if (l.length < 4 || al() > garde) continue;
	const pts = l.map(V); let a = 0, b = 0;
	pts.forEach((p, i) => { if (D(p, pts[0]) > D(pts[a], pts[0])) a = i; });
	pts.forEach((p, i) => { if (D(p, pts[a]) > D(pts[b], pts[a])) b = i; });
	const L = D(pts[a], pts[b]), ax = pts[b].map((x, k) => (x - pts[a][k]) / L);
	const ec = (p) => { const d = p.map((x, k) => x - pts[a][k]), s = d[0] * ax[0] + d[1] * ax[1] + d[2] * ax[2]; return d.map((x, k) => x - s * ax[k]); };
	let e1 = 0, m1 = 0; pts.forEach((p, i) => { const q = Math.hypot(...ec(p)); if (q > m1) { m1 = q; e1 = i; } });
	const d1 = ec(pts[e1]); let e2 = a, m2 = 0; pts.forEach((p, i) => { const d = ec(p), q = -(d[0] * d1[0] + d[1] * d1[1] + d[2] * d1[2]); if (q > m2) { m2 = q; e2 = i; } });
	if (e2 === a) continue;
	const o = [0, 1, 2].map((k) => (pts[a][k] + pts[b][k]) / 2), rad = [0, 1, 2].map((k) => (o[k] - c[k]) / R), r = Math.hypot(...rad);
	const dir = rad.map((x) => x / (r || 1));
	const ao = (0.35 + 0.65 * Math.min(1, r * 1.25) ** 1.4) * (0.62 + 0.38 * Math.min(1, Math.max(0, dir[1] + 0.7)));
	const nf = [m.n[l[a] * 3], m.n[l[a] * 3 + 1], m.n[l[a] * 3 + 2]], sg = nf[0] * dir[0] + nf[1] * dir[1] + nf[2] * dir[2] < 0 ? -1 : 1;
	let nn = [0, 1, 2].map((k) => nf[k] * sg * 0.55 + dir[k] * 0.7 + (k === 1 ? 0.25 : 0)); const q = Math.hypot(...nn); nn = nn.map((x) => x / q);
	const s = [a, e1, b, e2].map((i) => ajout(...pts[i].map((x, k) => o[k] + (x - o[k]) * gros), nn, [m.u[l[i] * 2], m.u[l[i] * 2 + 1]], ao * (0.85 + 0.3 * al())));
	idx.push(s[0], s[1], s[2], s[0], s[2], s[3]);
}
parts.push(idx); console.log('feuilles', lots.size, '->', idx.length / 6, 'x', gros.toFixed(2));
const nv = A.length, tete = Buffer.from(JSON.stringify({nv, parts: parts.map((p) => p.length)}).padEnd(128));
const i8 = (t, k) => Buffer.from(Int8Array.from(t, (x) => Math.max(-127, Math.min(127, Math.round(x * k)))).buffer);
fs.writeFileSync(sortie, Buffer.concat([tete, Buffer.from(Float32Array.from(P).buffer), Buffer.from(Float32Array.from(U).buffer), Buffer.from(Uint32Array.from(parts.flat()).buffer), i8(N, 127), i8(A, 100)]));
console.log(sortie, nv, 'sommets', fs.statSync(sortie).size / 1e6, 'Mo');
