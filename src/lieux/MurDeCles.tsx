import {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {geoCle, haut, RB, type MatSerrure} from '../objets/Serrure';
import {avecRelief} from '../objets/Mains';
import type {MatPalier} from './Palier';
import {boite} from './CuisineSoir';

/** 108 × 72 = 7 776 clés, toutes différentes : une par combinaison de cinq goupilles à six hauteurs. En cm. */
const NX = 108, NY = 72, PX = 2.9, PY = 7.7, Y0 = 34, FORMES = 36;
const h = (n: number) => { const v = Math.sin(n * 91.7 + 3.1) * 24634.6345; return v - Math.floor(v); };
export const MurDeCles: React.FC<{R: MatPalier; m: MatSerrure; t: number; depuis: number}> = ({R}) => {
	const refs = useRef<(THREE.InstancedMesh | null)[]>([]), N = (NX * NY) / FORMES;
	const {G, mat} = useMemo(() => ({G: new Array(FORMES).fill(0).map((_, f) => { const c = (f * 217 + 31) % 7776; return geoCle([0, 1, 2, 3, 4].map((i) => RB - haut(Math.floor(c / 6 ** i) % 6)), true); }),
		mat: avecRelief(new THREE.MeshPhysicalMaterial({color: 0xffffff, metalness: 1, roughness: 0.28}), 'return .5*n3(p*vec3(2.2,2.2,.5))+.5*n3(p*vec3(9.,9.,1.4));', 0.02, 'diffuseColor.rgb*=.86+.24*rl;', '', true)}), []);
	useLayoutEffect(() => { const M = new THREE.Matrix4(), B = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0)), Z = new THREE.Matrix4(), c = new THREE.Color(), n = new Array(FORMES).fill(0);
		for (let k = 0; k < NX * NY; k++) { const f = (k * 7 + Math.floor(k / 36) * 5) % FORMES, r = refs.current[f]; if (!r || n[f] >= N) continue; const i = k % NX, j = Math.floor(k / NX); M.makeTranslation((i - (NX - 1) / 2) * PX, Y0 + j * PY + 4.6, 1.1).multiply(Z.makeRotationZ(0.10 * (h(k) - 0.5))).multiply(Z.makeRotationY(0.3 * (h(k + 0.5) - 0.5))).multiply(B).multiply(Z.makeScale(0.1, 0.1, 0.1)); r.setMatrixAt(n[f], M);
			const q = h(k * 1.7); q < 0.5 ? c.setRGB(1, 0.72 + 0.06 * h(k), 0.28) : q < 0.82 ? c.setRGB(0.80, 0.83, 0.87) : c.setRGB(0.86, 0.50, 0.30); r.setColorAt(n[f]++, c); }
		refs.current.forEach((r) => { if (r) { r.instanceMatrix.needsUpdate = true; if (r.instanceColor) r.instanceColor.needsUpdate = true; } }); }, []);
	const L = NX * PX + 8, H = NY * PY + 8;
	return <>
		{G.map((g, f) => <instancedMesh key={f} ref={(r) => { refs.current[f] = r; }} args={[g, mat, N]} castShadow receiveShadow frustumCulled={false} />)}
		<mesh material={R.planche} position={[0, Y0 + (NY * PY) / 2, -0.6]} receiveShadow><planeGeometry args={[L, H]} /></mesh>
		{new Array(NY).fill(0).map((_, j) => <mesh key={j} geometry={boite(L, 0.5, 0.7, 0.15)} material={R.laiton} position={[0, Y0 + j * PY + 7.2, 0]} castShadow receiveShadow />)}
		{[-1, 1].map((s) => <mesh key={s} geometry={boite(9, H + 14, 7, 1)} material={R.bois} position={[s * (L / 2 + 4), Y0 + (NY * PY) / 2, 1]} castShadow receiveShadow />)}{[-1, 1].map((s) => <mesh key={s} geometry={boite(L + 24, 10, 9, 1.5)} material={R.bois} position={[0, Y0 + (NY * PY) / 2 + s * (H / 2 + 5), 2]} castShadow receiveShadow />)}
		<mesh material={R.mur} position={[0, 400, -2]} receiveShadow><planeGeometry args={[1400, 800]} /></mesh>{[-1, 0, 1].flatMap((i) => [0, 1, 2].map((j) => <mesh key={`${i}${j}`} material={R.sol} rotation-x={-Math.PI / 2} position={[i * 362, 0, 103 + j * 210]} receiveShadow><planeGeometry args={[362, 210]} /></mesh>))}
	</>;
};
