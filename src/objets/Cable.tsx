import {useMemo} from 'react';
import * as THREE from 'three';
import {hasard} from './Billes';
import {avecRelief} from './Mains';

type V3 = [number, number, number];
/** Acier de câble : clair, un peu gras. */
export const acierCable = () => new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.60, 0.58, 0.55), metalness: 1, roughness: 0.34, envMapIntensity: 1.25});
/** Câble droit (axe y, sur place) : torons dessinés par le relief, assez fin pour être vu de loin. */
export const matCableDroit = (r: number) => avecRelief(acierCable(), `float a=atan(p.z,p.x)/6.28318*6.+p.y*${(0.55 / r / 2.6).toFixed(3)}; return abs(sin(a*3.14159));`, r * 0.55, 'diffuseColor.rgb*=.32+.78*rl;', '', true);

type Brin = {pts: THREE.Vector3[]; r: number};
/** Tubes fusionnés en une seule géométrie. */
const fusion = (brins: Brin[], cotes: number) => {
	const p: number[] = [], n: number[] = [], idx: number[] = [], T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3(), q = new THREE.Vector3();
	for (const {pts, r} of brins) {
		const base = p.length / 3; N.set(0.31, 0.77, 0.55);
		pts.forEach((c, i) => {
			T.copy(pts[Math.min(i + 1, pts.length - 1)]).sub(pts[Math.max(0, i - 1)]).normalize(); N.addScaledVector(T, -N.dot(T)).normalize(); B.crossVectors(T, N);
			for (let j = 0; j <= cotes; j++) { const a = (j / cotes) * Math.PI * 2; q.copy(N).multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a)); p.push(c.x + q.x * r, c.y + q.y * r, c.z + q.z * r); n.push(q.x, q.y, q.z); }
		});
		for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < cotes; j++) { const a = base + i * (cotes + 1) + j, b = a + cotes + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
	}
	const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(idx); return g;
};
/** Vrai câble torsadé le long d'une courbe ; `rompu` : le bout s'ouvre en gerbe de fils. */
export const Cable: React.FC<{points: V3[]; r?: number; rompu?: number; graine?: number}> = ({points, r = 0.16, rompu = 0, graine = 1}) => {
	const cle = points.flat().map((x) => x.toFixed(3)).join() + r + rompu;
	const g = useMemo(() => {
		const c = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'centripetal'); c.arcLengthDivisions = 600;
		const L = c.getLength(), n = Math.min(900, Math.ceil(L / (r * 1.5))), F = c.computeFrenetFrames(n, false), P = c.getSpacedPoints(n), brins: Brin[] = [], ouvert = rompu * 3.2;
		const ecart = (s: number) => { const u = Math.max(0, 1 - (L - s) / Math.max(1e-3, ouvert)); return rompu > 0 ? u * u : 0; };
		for (let k = 0; k < 6; k++) {
			const phi = (k / 6) * Math.PI * 2, pts: THREE.Vector3[] = [], ax = (hasard(k, graine) - 0.5) * 1.3, coupe = rompu > 0 ? Math.floor(n * (1 - (0.35 * hasard(k, graine + 9) * ouvert) / L)) : n;
			const place = (i: number, fi: number, d: number) => { const a = phi + (i * L) / n / (r * 8) * Math.PI * 2 * (1 - 0) + fi, e = ecart((i * L) / n), R = r * 0.62 + d + e * (0.75 + 0.5 * hasard(k, graine + 3)); return P[i].clone().addScaledVector(F.normals[i], Math.cos(a + ax * e) * R).addScaledVector(F.binormals[i], Math.sin(a + ax * e) * R); };
			for (let i = 0; i <= coupe; i++) pts.push(place(i, 0, 0));
			brins.push({pts, r: r * 0.40});
			if (rompu > 0) for (let w = 0; w < 9; w++) { // fils du toron
				const fin = pts[pts.length - 1], dir = fin.clone().sub(pts[Math.max(0, pts.length - 6)]).normalize(), lat = new THREE.Vector3(hasard(w, k + graine) - 0.5, hasard(w, k + 20) - 0.5, hasard(w, k + 40) - 0.5), l = 0.5 + 1.1 * hasard(w, k + 60), f: THREE.Vector3[] = [];
				for (let i = 0; i <= 10; i++) { const u = i / 10; f.push(fin.clone().addScaledVector(dir, (u - 0.15) * l).addScaledVector(lat, 1.15 * u * u * l + r * 0.5 * (1 - u))); }
				brins.push({pts: f, r: r * 0.085});
			}
		}
		if (rompu < 0.01) brins.push({pts: P, r: r * 0.4});
		return fusion(brins, 8);
	}, [cle]);
	const m = useMemo(acierCable, []);
	return <mesh geometry={g} material={m} castShadow receiveShadow frustumCulled={false} />;
};
