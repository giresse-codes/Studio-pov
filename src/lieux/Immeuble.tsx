import {useThree} from '@react-three/fiber';
import {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {boite, inoxBrosse} from '../objets/Ascenseur';
import type {Matiere} from './Lieu';

type V3 = [number, number, number];
export type TexImmeuble = {beton: Matiere; pierre: Matiere; parquet: Matiere; hall: THREE.Texture; ciel: THREE.Texture; objets: Record<string, THREE.Object3D>};
/** Immeuble ouvert comme une maison de poupée. Gaine : |x| < GAINE.x, fond en z = GAINE.fond ; paliers à gauche, appartements à droite. */
export const ETAGE = 34, GAINE = {x: 10.6, fond: -9.2, devant: 9}, MUR = 1.5;
const mat = (m: Matiere, c: [number, number, number], o: THREE.MeshPhysicalMaterialParameters = {}) => new THREE.MeshPhysicalMaterial({map: m.diff, normalMap: m.relief, roughnessMap: m.rug, color: new THREE.Color(...c), ...o});
/** Panneau dont la texture garde la même échelle partout (`t` = taille d'un carreau en unités). */
const Pan: React.FC<{m: THREE.Material; l: number; h: number; p: V3; r?: V3; t: number}> = ({m, l, h, p, r = [0, 0, 0], t}) => {
	const g = useMemo(() => { const q = new THREE.PlaneGeometry(l, h), u = q.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (u.getX(i) * l + p[0] + p[2]) / t, (u.getY(i) * h + p[1]) / t); return q; }, [l, h, t]);
	return <mesh geometry={g} material={m} position={p} rotation={r} receiveShadow castShadow />;
};
export const Immeuble: React.FC<{tex: TexImmeuble; etages: number[]; bas: number; haut: number}> = ({tex, etages, bas, haut}) => {
	const {gl, scene} = useThree();
	const R = useMemo(() => {
		const P = (o: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(o), pm = new THREE.PMREMGenerator(gl), env = pm.fromEquirectangular(tex.hall).texture; pm.dispose();
		return {env, beton: mat(tex.beton, [2.05, 2.08, 2.35], {normalScale: new THREE.Vector2(1.3, 1.3)}), coupe: P({color: new THREE.Color(0.56, 0.54, 0.50), roughness: 0.95}), pierre: mat(tex.pierre, [1.10, 1.10, 1.12], {clearcoat: 0.15}), solPierre: mat(tex.pierre, [1.16, 1.14, 1.12], {clearcoat: 0.7, clearcoatRoughness: 0.12}), parquet: mat(tex.parquet, [1.35, 1.25, 1.1], {clearcoat: 0.25}),
			murs: ([[0.70, 0.40, 0.27], [0.42, 0.50, 0.40], [0.76, 0.66, 0.50], [0.36, 0.46, 0.55]] as V3[]).map((c) => P({color: new THREE.Color(...c), roughness: 0.92})), blanc: P({color: new THREE.Color(0.82, 0.80, 0.75), roughness: 0.6}), inox: inoxBrosse('y'), poli: P({color: new THREE.Color(0.78, 0.76, 0.72), metalness: 1, roughness: 0.18}), lampe: P({color: 0xffffff, emissive: new THREE.Color(1, 0.62, 0.30), emissiveIntensity: 3.4}), soir: P({map: tex.ciel, color: 0x000000, emissive: new THREE.Color(1.6, 0.74, 0.26), emissiveMap: tex.ciel, emissiveIntensity: 1.5}), appel: P({color: 0x331505, emissive: new THREE.Color(1, 0.42, 0.08), emissiveIntensity: 2.4}), tapis: P({color: new THREE.Color(0.48, 0.15, 0.09), roughness: 1, sheen: 0.7}), rideau: P({color: new THREE.Color(0.74, 0.60, 0.42), roughness: 0.95, side: THREE.DoubleSide})};
	}, []);
	useLayoutEffect(() => { scene.environment = R.env; scene.environmentIntensity = 0.55; scene.environmentRotation.set(0, 2.2, 0); scene.background = new THREE.Color(0.75, 0.60, 0.45); });
	const objet = (n: string, p: V3, tour = 0, e = 10, k = 0, dec = 0) => <group key={`${n}${p.join()}`} position={p} rotation-y={tour} scale={e}><primitive object={useClone(tex.objets[n], n + p.join() + k + dec)} /></group>;
	const {x: X, fond: F, devant: Z} = GAINE, h = haut - bas, c = (haut + bas) / 2, L = 34, xc = X + MUR + L / 2, prof = Z - F + 4;
	const pli = useMemo(() => { const g = new THREE.PlaneGeometry(3.4, 24, 60, 1), q = g.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, 0.35 * Math.sin(q.getX(i) * 7)); g.computeVertexNormals(); return g; }, []);
	return (
		<>
			<directionalLight color={new THREE.Color(1, 0.70, 0.42)} intensity={4.6} castShadow position={[-62, 74, 98]} shadow-mapSize={[4096, 4096]} shadow-bias={-0.0005} shadow-normalBias={0.05} shadow-radius={3} shadow-camera-left={-70} shadow-camera-right={70} shadow-camera-top={85} shadow-camera-bottom={-85} shadow-camera-far={320} />
			<directionalLight color={new THREE.Color(0.80, 0.88, 1)} intensity={0.75} position={[60, 20, 80]} />
			{/* gaine */}
			<Pan m={R.beton} l={2 * X} h={h} p={[0, c, F]} t={26} /><Pan m={R.beton} l={Z - F} h={h} p={[-X, c, (Z + F) / 2]} r={[0, Math.PI / 2, 0]} t={26} /><Pan m={R.beton} l={Z - F} h={h} p={[X, c, (Z + F) / 2]} r={[0, -Math.PI / 2, 0]} t={26} />
			{[-1, 1].map((s) => <mesh key={s} geometry={boite(MUR, h, Z - F, 0.04)} material={R.coupe} position={[s * (X + MUR / 2 + 0.02), c, (Z + F) / 2 - 0.02]} castShadow receiveShadow />)}
			{etages.map((n) => {
				const y = n * ETAGE, mur = R.murs[((n % 4) + 4) % 4];
				return (
					<group key={n} position={[0, y, 0]}>
						{/* porte palière vue de la gaine */}
						<mesh geometry={boite(9.6, 21.8, 0.5, 0.05)} material={R.poli} position={[0, 10.9, F + 0.1]} receiveShadow /><mesh geometry={boite(4.1, 20.8, 0.3, 0.05)} material={R.inox} position={[-2.08, 10.5, F + 0.35]} receiveShadow castShadow /><mesh geometry={boite(4.1, 20.8, 0.3, 0.05)} material={R.inox} position={[2.08, 10.5, F + 0.35]} receiveShadow castShadow /><mesh geometry={boite(10.4, 0.7, 1.2, 0.08)} material={R.poli} position={[0, -0.35, F + 0.7]} receiveShadow castShadow />
						{[-1, 1].map((s) => <group key={s}>
							<mesh geometry={boite(L, 2.6, prof, 0.05)} material={R.coupe} position={[s * xc, -1.32, Z - prof / 2]} castShadow receiveShadow />
							<Pan m={s < 0 ? R.solPierre : R.parquet} l={L} h={prof} p={[s * xc, 0.02, Z - prof / 2]} r={[-Math.PI / 2, 0, 0]} t={s < 0 ? 20 : 13} />
							<mesh geometry={boite(L, 0.2, prof, 0.05)} material={R.blanc} position={[s * xc, ETAGE - 2.72, Z - prof / 2]} receiveShadow />
							{s < 0 ? <Pan m={R.pierre} l={L} h={ETAGE - 2.6} p={[s * xc, (ETAGE - 2.6) / 2, Z - prof + 0.05]} t={17} /> : <mesh material={mur} position={[s * xc, (ETAGE - 2.6) / 2, Z - prof + 0.05]} receiveShadow><planeGeometry args={[L, ETAGE - 2.6]} /></mesh>}
							<mesh material={s < 0 ? R.blanc : mur} position={[s * (X + MUR + 0.06), (ETAGE - 2.6) / 2, Z - prof / 2]} rotation-y={(s * Math.PI) / 2} receiveShadow><planeGeometry args={[prof, ETAGE - 2.6]} /></mesh>
							<mesh geometry={boite(L, 1.1, 0.25, 0.05)} material={R.blanc} position={[s * xc, 0.55, Z - prof + 0.2]} receiveShadow castShadow />
						</group>)}
						{/* palier : portes d'ascenseur inox, bouton, applique, plante */}
						<group position={[-23.5, 0, Z - prof + 0.2]}>
							<mesh geometry={boite(10.4, 22.4, 0.7, 0.1)} material={R.poli} position={[0, 11.2, 0]} castShadow receiveShadow />{[-2.1, 2.1].map((x) => <mesh key={x} geometry={boite(4.12, 21, 0.3, 0.05)} material={R.inox} position={[x, 10.55, 0.32]} castShadow receiveShadow />)}
							<mesh geometry={boite(1.1, 2.6, 0.25, 0.1)} material={R.inox} position={[7.2, 11, 0.1]} castShadow /><mesh material={R.appel} position={[7.2, 11.4, 0.28]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.3, 0.3, 0.15, 28]} /></mesh>
							<mesh geometry={boite(1.0, 3.6, 0.9, 0.3)} material={R.lampe} position={[7.2, 20.5, 0.4]} /><mesh geometry={boite(1.3, 0.3, 1.2, 0.1)} material={R.poli} position={[7.2, 18.5, 0.4]} />
						</group>
						{objet('plante', [-14.6, 0, -8.5], n * 1.3, 9, n)}
						{/* appartement */}
						<group position={[27.5, 17.5, Z - prof + 0.25]}><mesh geometry={boite(12.6, 15, 0.7, 0.1)} material={R.blanc} castShadow receiveShadow /><mesh material={R.soir} position-z={0.38}><planeGeometry args={[11.4, 13.8]} /></mesh><mesh geometry={boite(0.4, 13.8, 0.4, 0.05)} material={R.blanc} position-z={0.45} /><mesh geometry={boite(11.4, 0.4, 0.4, 0.05)} material={R.blanc} position={[0, 1.5, 0.45]} />{[-7.4, 7.4].map((x) => <mesh key={x} geometry={pli} material={R.rideau} position={[x, -2.6, 1.0]} castShadow receiveShadow />)}</group>
						{((n % 2) + 2) % 2 ? <>{<Canape R={R} n={n} />}{objet('table', [24.5, 0, 1.5], Math.PI / 2, 10, n)}<Tableau n={n} R={R} z={Z - prof + 0.3} /></> : <>{objet('meuble', [23.5, 0, -10.2], 0, 7.5, n)}{objet('fauteuil', [17.6, 0, -4.5], 0.75, 10, n)}<Tableau n={n} R={R} z={Z - prof + 0.3} />{objet('plante', [36, 0, -5], 2 + n, 8, n)}</>}
						<mesh geometry={boite(20, 0.12, 13, 0.05)} material={R.tapis} position={[24.5, 0.1, -1]} receiveShadow />
						{objet('lampe', [22.5, ETAGE - 14.6, -2], 0, 10, n)}
					</group>
				);
			})}
			{etages.map((n) => <group key={n}><pointLight position={[-20, n * ETAGE + 24, 3]} color={new THREE.Color(1, 0.74, 0.46)} intensity={210} distance={42} decay={2} /><pointLight position={[24, n * ETAGE + 22, 3]} color={new THREE.Color(1, 0.72, 0.44)} intensity={210} distance={42} decay={2} /></group>)}
		</>
	);
};
const Tableau: React.FC<{n: number; R: {blanc: THREE.Material; tapis: THREE.Material; murs: THREE.Material[]; poli: THREE.Material}; z: number}> = ({n, R, z}) => <group position={[16, 19, z]}><mesh geometry={boite(5.2, 6.8, 0.3, 0.08)} material={R.poli} castShadow /><mesh geometry={boite(4.6, 6.2, 0.36, 0.03)} material={R.blanc} /><mesh material={R.tapis} position={[-0.5, 0.8, 0.2]}><circleGeometry args={[1.35, 40]} /></mesh><mesh material={R.murs[((n % 4) + 6) % 4]} position={[0.5, -1.1, 0.21]}><circleGeometry args={[1.5, 40, 0, Math.PI]} /></mesh></group>;
const Canape: React.FC<{R: {murs: THREE.Material[]; tapis: THREE.Material}; n: number}> = ({R, n}) => { const m = R.murs[((n % 4) + 7) % 4]; return <group position={[22.5, 0, -6.5]}>{([[16, 2.6, 7, 0, 2.2, 0], [16, 5, 2, 0, 5, -3], [2, 5.4, 7.6, -8.6, 2.9, 0], [2, 5.4, 7.6, 8.6, 2.9, 0], [7.6, 1.5, 6.2, -3.9, 4.0, 0.4], [7.6, 1.5, 6.2, 3.9, 4.0, 0.4]] as number[][]).map((q, i) => <mesh key={i} geometry={boite(q[0], q[1], q[2], 0.55)} material={m} position={[q[3], q[4], q[5]]} castShadow receiveShadow />)}<mesh geometry={boite(3.4, 3.4, 1.2, 0.5)} material={R.tapis} position={[-5.6, 6.2, -1.2]} rotation={[-0.25, 0.1, 0.12]} castShadow receiveShadow /></group>; };
const clones = new Map<string, THREE.Object3D>();
const useClone = (o: THREE.Object3D, k: string) => { if (!clones.has(k)) { const c = o.clone(true); c.traverse((x) => { x.castShadow = x.receiveShadow = true; }); clones.set(k, c); } return clones.get(k)!; };
