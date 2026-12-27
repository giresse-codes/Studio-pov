import {useMemo} from 'react';
import * as THREE from 'three';
import {COL, RIC, ROC, Tuyau, vertical} from '../objets/Siphon';
import {boite} from './CuisineSoir';
import {anneaux, cyl, L, O, poser, type MatBain, type TexBain, type V3} from './SalleDeBain';

/** Au-dessus de la salle de bain : l'étage (toilettes du dessus), puis les combles. Mêmes unités (cm). */
export const E1 = 274, E2 = 548, PROF = 105;
const rebond = (u: number) => u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-6 * u) * Math.cos(9 * u);
/** Colonne : ce qui existe déjà (sous l'étage), puis les morceaux de ventilation qui se posent un par un. `pose` : 0→3. */
export const Colonne: React.FC<{R: MatBain; pose?: number; coupe?: boolean}> = ({R, pose = 0, coupe = true}) => {
	const T = useMemo(() => [vertical(COL, E1 + 16, -190), vertical(COL, E1 + 130, E1 + 16), vertical(COL, E1 + 250, E1 + 130), vertical(COL, E2 + 190, E1 + 250)], []);
	return <group position-z={24}>{T.map((q, i) => { const u = i ? pose - (i - 1) : 1; return u <= 0 ? null : <group key={i} position-y={i ? 170 * (1 - rebond(u)) : 0}><Tuyau T={q} ro={ROC} ri={RIC} coupe={coupe} m={R.pvc} dedans={R.pvcD} tranche={R.pvcT} />{i ? <O g={cyl(ROC + 1.3, ROC + 1.3, 9)} m={R.pvcD} p={[COL, q.y[q.n - 1] + 2, coupe ? -ROC - 1.6 : 0]} s={coupe ? [1, 1, 0.15] : 1} /> : null}</group>; })}</group>;
};
/** Toilettes de l'étage, reliées à la colonne. */
export const Etage: React.FC<{R: MatBain; tex: TexBain; abattant?: number}> = ({R, tex}) => {
	const obj = useMemo(() => ({plante: poser(tex.objets.plante), lampe: poser(tex.objets.lampe), meuble: poser(tex.objets.meuble), fauteuil: poser(tex.objets.fauteuil), panier: poser(tex.objets.panier)}), []);
	const B = useMemo(() => ({rose: new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.78, 0.50, 0.38), roughness: 0.9}), parquet: R.mat(tex.parquet, 3, 1.2, [1.5, 1.35, 1.15], {clearcoat: 0.3}), brique: R.mat(tex.brique, 3, 2, [1.1, 1.05, 1.0]), carton: new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.50, 0.33, 0.18), roughness: 0.9}), poutre: R.mat(tex.bois, 2, 0.4, [0.9, 0.72, 0.52]), bas: R.faience(2 * L, 110)}), []);
	const dalle = (y: number) => <><mesh material={R.dalle} position={[0, y - 12, PROF / 2]} castShadow receiveShadow><boxGeometry args={[2 * L, 22, PROF]} /></mesh><mesh material={B.parquet} position={[0, y, PROF / 2]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[2 * L, PROF]} /></mesh></>;
	const pose = (g: THREE.Group, p: V3, s: number, ry = 0) => <group position={p} scale={s} rotation-y={ry}><primitive object={g} /></group>;
	return <>
		{dalle(E1)}{dalle(E2)}
		{[E1, E2].map((y, i) => <group key={y}><mesh material={i ? B.brique : B.rose} position={[0, y + 126, 0]} receiveShadow><planeGeometry args={[2 * L, 252]} /></mesh>{[-1, 1].map((s) => <mesh key={s} material={B.rose} position={[s * L, y + 126, PROF / 2]} rotation-y={-s * Math.PI / 2} receiveShadow><planeGeometry args={[PROF, 252]} /></mesh>)}</group>)}
		<mesh material={B.bas} position={[0, E1 + 55, 0.5]} receiveShadow><planeGeometry args={[2 * L, 110]} /></mesh><O g={boite(2 * L, 3, 2, 0.4)} m={R.vert} p={[0, E1 + 111, 1]} />
		<Toilettes R={R} p={[34, E1, 0]} />{pose(obj.plante, [118, E1, 40], 85, 1)}{pose(obj.panier, [-14, E1, 30], 70)}<O g={boite(46, 60, 3, 0.8)} m={R.laiton} p={[36, E1 + 166, 2]} /><O g={boite(40, 54, 3.6, 0.3)} m={R.serv[0]} p={[36, E1 + 166, 2.2]} /><O g={cyl(11, 11, 0.6)} m={R.serv[1]} p={[36, E1 + 172, 4.2]} r={[Math.PI / 2, 0, 0]} />
		{/* tuyau des toilettes vers la colonne */}
		<O g={cyl(5.4, 5.4, COL - 44)} m={R.pvc} p={[(COL + 44) / 2, E1 + 12, 20]} r={[0, 0, Math.PI / 2]} />
		{/* combles : charpente, cartons, vieux fauteuil */}
		{[-110, -20, 70, 132].map((x) => <O key={x} g={boite(10, 150, 12, 0.8)} m={B.poutre} p={[x, E2 + 74, 9]} />)}<O g={boite(2 * L, 12, 12, 0.8)} m={B.poutre} p={[0, E2 + 140, 14]} />
		{([[30, 34, 40, 28, 46, 0.1], [36, 30, 34, 2, 40, -0.15], [26, 24, 28, 24, 44, 0.3]] as number[][]).map(([a, b, c, x, z, r], i) => <O key={i} g={boite(a, b, c, 0.8)} m={B.carton} p={[x, E2 + b / 2 + (i === 2 ? 34 : 0), z]} r={[0, r, 0]} />)}{pose(obj.fauteuil, [-60, E2, 50], 100, 0.5)}{pose(obj.lampe, [-20, E1 + 170, 50], 100)}
	</>;
};
export const Toilettes: React.FC<{R: MatBain; p: V3}> = ({R, p}) => <group position={p}><O g={R.cuvette} m={R.ceram} /><O g={boite(38, 36, 16, 3)} m={R.ceram} p={[0, 60, 9.5]} /><O g={boite(40, 4, 18, 1.6)} m={R.ceram} p={[0, 79.5, 9.8]} /><O g={cyl(2.6, 2.6, 1.6)} m={R.chrome} p={[0, 82, 9.8]} /></group>;

/** Le toit, dehors : tuiles canal, tuyau de ventilation, toits du quartier. Construit en cm puis réduit au dixième. */
const hz = (i: number) => { const v = Math.sin(i * 12.9 + 4.1) * 43758.5; return v - Math.floor(v); };
export const Toit: React.FC<{R: MatBain; tex: TexBain; sort: number; arbres?: React.ReactNode}> = ({R, tex, sort}) => {
	const G = useMemo(() => {
		const g = (sens: number) => { const q = new THREE.CylinderGeometry(9.6, 11.2, 46, 18, 1, true, -Math.PI / 2, Math.PI); q.rotateX(Math.PI / 2); if (sens < 0) q.rotateZ(Math.PI); return q; };
		const m = new THREE.MeshPhysicalMaterial({color: 0xffffff, roughness: 0.82, side: THREE.DoubleSide, normalMap: tex.brique.relief, normalScale: new THREE.Vector2(0.4, 0.4)}); const faire = (dessus: boolean) => { const M = new THREE.InstancedMesh(g(dessus ? 1 : -1), m, 40 * 22), o = new THREE.Object3D(), c = new THREE.Color(); let k = 0; for (let i = 0; i < 40; i++) for (let j = 0; j < 22; j++) { const x = (i - 20 + (dessus ? 0.5 : 0)) * 21, z = (j - 11) * 34; o.position.set(x + 0.8 * (hz(k) - 0.5), (dessus ? 5.5 : 7) + 0.6 * hz(k + 3), z); o.rotation.set(-0.045, 0.03 * (hz(k + 9) - 0.5), 0); o.updateMatrix(); if (dessus && Math.abs(x) < 16 && Math.abs(z) < 22) o.matrix.makeScale(0.001, 0.001, 0.001); M.setMatrixAt(k, o.matrix); const v = hz(k * 1.7 + 5); c.setRGB(0.52 + 0.24 * v, 0.185 + 0.13 * v * hz(k + 2), 0.085 + 0.07 * v * hz(k + 8)); if (hz(k + 21) > 0.9) c.multiplyScalar(0.62); M.setColorAt(k++, c); } M.castShadow = M.receiveShadow = true; M.frustumCulled = false; return M; };
		const loin = new THREE.Group(), mu = [[0.80, 0.72, 0.58], [0.85, 0.80, 0.70], [0.74, 0.56, 0.42], [0.82, 0.76, 0.66]].map((c) => new THREE.MeshPhysicalMaterial({color: new THREE.Color(...(c as V3)), roughness: 0.95})), tu = [[0.55, 0.22, 0.11], [0.46, 0.17, 0.09], [0.60, 0.29, 0.16]].map((c) => new THREE.MeshPhysicalMaterial({color: new THREE.Color(...(c as V3)), roughness: 0.9})), fe = new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.10, 0.16, 0.18), roughness: 0.2, clearcoat: 1}), feuille = [0, 1, 2].map((i) => new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.05 + 0.03 * i, 0.15 + 0.04 * i, 0.03), roughness: 1}));
		const pignon = new THREE.Shape([[-0.5, 0], [0.5, 0], [0, 0.5]].map(([a, b]) => new THREE.Vector2(a, b))), pr = new THREE.ExtrudeGeometry(pignon, {depth: 1, bevelEnabled: false}).translate(0, 0, -0.5), cu = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), bo = new THREE.IcosahedronGeometry(1, 3); { const q = bo.attributes.position; for (let i = 0; i < q.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(q, i), n = 1 + 0.16 * Math.sin(v.x * 7 + v.y * 3) * Math.sin(v.z * 8 + 1) + 0.10 * Math.sin(v.y * 15 + v.x * 11); q.setXYZ(i, v.x * n, v.y * n, v.z * n); } bo.computeVertexNormals(); }
		for (let i = 0; i < 90; i++) { const a = (i * 2.39996) % 6.283, d = 1700 + 9500 * Math.sqrt(hz(i + 40)), x = Math.cos(a) * d, z = Math.sin(a) * d, y = -760 - 40 * hz(i), w = 750 + 500 * hz(i + 1), p = 650 + 300 * hz(i + 2), e = 460 + 260 * hz(i + 3), H = new THREE.Group(); H.position.set(x, y, z); H.rotation.y = 0.5 * Math.round(hz(i + 4) * 6);
			const c = new THREE.Mesh(cu, mu[i % 4]); c.scale.set(w, e, p); const t = new THREE.Mesh(pr, tu[i % 3]); t.scale.set(w * 1.1, p * 0.55, p * 1.1); t.position.y = e; H.add(c, t); for (let k = 0; k < 6; k++) for (const s of [-1, 1]) { const f = new THREE.Mesh(cu, fe); f.scale.set(85, 125, 8); f.position.set((-0.33 + 0.33 * (k % 3)) * w, 60 + 230 * Math.floor(k / 3), s * p * 0.5); if (f.position.y + 125 < e) H.add(f); } loin.add(H);
			for (let k = 0; k < 2; k++) { const b = new THREE.Mesh(bo, feuille[(i + k) % 3]), r = 190 + 170 * hz(i * 3 + k); b.scale.set(r, r * 1.15, r); b.position.set(x + 900 * (hz(i + k * 7 + 1) - 0.5) * 2, y + r * 0.95 + 60, z + 900 * (hz(i + k * 5 + 2) - 0.5) * 2); loin.add(b); } }
		loin.traverse((o) => { o.castShadow = o.receiveShadow = true; });
		return {a: faire(true), b: faire(false), loin, sol: new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.13, 0.22, 0.05), roughness: 1}), sous: new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.20, 0.09, 0.05), roughness: 1}), plomb: new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.30, 0.32, 0.34), metalness: 0.6, roughness: 0.55}), bavette: anneaux([[26, 24, 9, 0, 6], [25, 23, 11, 0, 6], [14, 13, 14, 0, 3], [10.5, 10.5, 22, 0, 2], [9.4, 9.4, 25, 0, 2]])};
	}, []);
	return <group scale={0.1}><primitive object={G.loin} /><mesh material={G.sol} rotation-x={-Math.PI / 2} position-y={-790} receiveShadow><circleGeometry args={[14000, 80]} /></mesh>
		<group rotation-x={0.42}><primitive object={G.a} /><primitive object={G.b} /><mesh material={G.sous} position-y={0} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[850, 760]} /></mesh><O g={G.bavette} m={G.plomb} /></group>
		<O g={boite(850, 520, 640, 1)} m={R.mur} p={[0, -440, 0]} /><O g={boite(70, 150, 52, 1.5)} m={R.mur} p={[-175, 70, -90]} /><O g={boite(82, 12, 64, 2)} m={G.plomb} p={[-175, 148, -90]} />{[-16, 16].map((x) => <O key={x} g={cyl(9, 12, 34)} m={G.plomb} p={[-175 + x, 168, -90]} />)}
		<group position={[0, -170 * (1 - sort), 0]}><mesh material={R.pvc} position-y={30} castShadow receiveShadow><cylinderGeometry args={[ROC, ROC, 130, 48, 1, true]} /></mesh><mesh material={R.pvcD} position-y={94} rotation-x={Math.PI / 2} castShadow><torusGeometry args={[ROC - 0.2, 0.9, 14, 60]} /></mesh><mesh material={R.noir} position-y={86} rotation-x={-Math.PI / 2}><circleGeometry args={[ROC - 0.8, 40]} /></mesh></group>
	</group>;
};
