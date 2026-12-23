import {useThree} from '@react-three/fiber';
import {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {Billes, hasard} from '../objets/Billes';
import type {TexEte} from './CuisineEte';

type V3 = [number, number, number];
/** Un mur d'immeuble en coupe (x=0) : salon à gauche, rue à droite, climatiseur en deux parties. */
export const Clim: React.FC<{tex: TexEte; rue: THREE.Texture; t: number}> = ({tex, rue, t}) => {
	const {gl, scene} = useThree();
	const R = useMemo(() => {
		const P = (o: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(o), pm = new THREE.PMREMGenerator(gl), env = pm.fromEquirectangular(rue).texture; pm.dispose(); const vus = new Map<string, THREE.BufferGeometry>();
		const bois = tex.bois.diff.clone(); bois.repeat.set(2, 3); bois.needsUpdate = true; const rel = tex.carreaux.relief;
		return {env, B: (x: number, y: number, z: number, r = 0.08) => { const k = [x, y, z, r].join(); if (!vus.has(k)) vus.set(k, new RoundedBoxGeometry(x, y, z, 4, Math.min(r, x / 2.1, y / 2.1, z / 2.1))); return vus.get(k)!; },
			facade: P({color: new THREE.Color(0.72, 0.58, 0.42), roughness: 0.95, bumpMap: rel, bumpScale: 0.4}), brique: P({color: new THREE.Color(0.50, 0.19, 0.10), roughness: 0.9}), joint: P({color: new THREE.Color(0.55, 0.50, 0.44), roughness: 0.95}), dedans: P({color: new THREE.Color(0.74, 0.70, 0.60), roughness: 0.92}), isolant: P({color: new THREE.Color(0.86, 0.72, 0.36), roughness: 1}), blanc: P({color: new THREE.Color(0.82, 0.82, 0.80), roughness: 0.32, clearcoat: 0.6}), gris: P({color: 0x3a3f44, roughness: 0.4, metalness: 0.5}), noir: P({color: 0x101214, roughness: 0.5}), cuivre: P({color: new THREE.Color(1, 0.5, 0.29), metalness: 1, roughness: 0.18}), sol: P({map: bois, color: new THREE.Color(1.7, 1.55, 1.3), roughness: 0.5, clearcoat: 0.3}), trottoir: P({color: new THREE.Color(0.42, 0.41, 0.39), roughness: 0.95}), tissu: P({color: new THREE.Color(0.14, 0.26, 0.25), roughness: 0.95, sheen: 0.6}), coussin: P({color: new THREE.Color(0.75, 0.42, 0.16), roughness: 0.95}), volet: P({color: new THREE.Color(0.255, 0.335, 0.235), roughness: 0.5}), vitre: P({color: 0x9fb8c0, metalness: 0.7, roughness: 0.05}),
			pale: (() => { const g = new THREE.PlaneGeometry(1.1, 1.9, 8, 8), Q = g.attributes.position; for (let i = 0; i < Q.count; i++) { const x = Q.getX(i), y = Q.getY(i); Q.setXYZ(i, x * (0.6 + 0.3 * (y + 1)), y + 1.2, x * 0.5); } g.computeVertexNormals(); return g; })()};
	}, []);
	useLayoutEffect(() => { rue.mapping = THREE.EquirectangularReflectionMapping; scene.environment = R.env; scene.environmentIntensity = 0.55; scene.background = rue; scene.backgroundBlurriness = 0.035; scene.backgroundIntensity = 1.0; scene.backgroundRotation.set(0, 2.9, 0); return () => { scene.background = null; scene.backgroundBlurriness = 0; scene.backgroundIntensity = 1; }; });
	const M = (g: THREE.BufferGeometry, m: THREE.Material, position: V3, k: string | number, rotation: V3 = [0, 0, 0]) => <mesh key={k} geometry={g} material={m} position={position} rotation={rotation} castShadow receiveShadow />;
	const plante = useMemo(() => { const g = tex.objets.plante.clone(true); g.traverse((o) => { o.castShadow = o.receiveShadow = true; }); return g; }, []);
	const tuyau = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-1.6, 8.2, 1.7], [-0.7, 7.9, 2.35], [0.4, 7.6, 2.45], [1.6, 7.2, 2.4], [1.9, 5.6, 2.35], [2.0, 4.6, 2.0]].map((p) => new THREE.Vector3(...(p as V3))), false, 'centripetal'), 120, 0.2, 20), []);
	const trajet = useMemo(() => [0, 1, 2, 3].map((q) => new THREE.CatmullRomCurve3(([[-9 + q, -1 + 2.2 * q, 0.5 - q], [-6, 3 + q, 1], [-3.8, 8.0, 1.2], [-1.6, 8.3, 1.8], [0.4, 7.6, 2.45], [1.8, 6.6, 2.45], [2.2, 4.0, 1.6], [4.2, 2.2 + 0.5 * q, -1 + 0.6 * q], [8, 3.6 + q, 0.2 * q], [14, 7 + 2.4 * q, 1 - q]] as V3[]).map((p) => new THREE.Vector3(...p)), false, 'centripetal')), []);
	const billes = new Array(260).fill(0).map((_, i) => { const u = (hasard(i) + t * 0.13) % 1, v = trajet[i % 4].getPointAt(u), s = Math.min(1, Math.max(0, Math.abs(u - 0.50) * 7 - 0.4)); v.x += (hasard(i, 1) - 0.5) * 1.5 * s; v.y += (hasard(i, 2) - 0.5) * 1.8 * s; v.z += (hasard(i, 3) - 0.5) * 1.5 * s; return {v, r: 0.17 * Math.min(1, u * 14, (1 - u) * 10)}; });
	return (
		<>
			<directionalLight color={new THREE.Color(1, 0.90, 0.74)} intensity={5} castShadow position={[34, 38, 30]} shadow-mapSize={[2048, 2048]} shadow-bias={-0.0005} shadow-normalBias={0.05} shadow-radius={3} shadow-camera-left={-24} shadow-camera-right={24} shadow-camera-top={24} shadow-camera-bottom={-24} shadow-camera-far={120} />
			<pointLight position={[-7, 9, 9]} color={new THREE.Color(1, 0.85, 0.66)} intensity={190} decay={2} />
			{/* mur en coupe : enduit, brique, isolant, plâtre */}
			{M(R.B(0.25, 40, 24, 0.02), R.facade, [1.12, 4, -9.1], 'fa')}{M(R.B(0.2, 40, 24, 0.02), R.dedans, [-1.15, 4, -9.1], 'pl')}{M(R.B(0.5, 40, 23.9, 0.01), R.isolant, [-0.8, 4, -9.1], 'is')}{M(R.B(1.5, 40, 23.7, 0.01), R.joint, [0.22, 4, -9.1], 'jo')}
			{new Array(34).fill(0).map((_, i) => M(R.B(i % 2 ? 0.68 : 1.46, 0.98, 0.5, 0.06), R.brique, [i % 2 ? 0.6 : 0.22, -14.4 + i * 1.12, 2.62], `br${i}`))}{new Array(17).fill(0).map((_, i) => M(R.B(0.68, 0.98, 0.5, 0.06), R.brique, [-0.18, -13.28 + i * 2.24, 2.62], `bs${i}`))}
			{/* salon */}
			<mesh material={R.dedans} position={[-14, 4, -12]} receiveShadow><planeGeometry args={[26, 40]} /></mesh>{M(R.B(24, 0.8, 16, 0.05), R.sol, [-13.2, -7.4, -4.6], 'so')}{M(R.B(24, 1.2, 16, 0.05), R.blanc, [-13.2, 15.4, -4.6], 'pf')}
			{M(R.B(7, 2.4, 6.5, 0.6), R.tissu, [-7.0, -5.4, -5.5], 'c1')}{M(R.B(7, 5.2, 1.8, 0.7), R.tissu, [-7.0, -3.2, -8.2], 'c2')}{[-10.4, -3.6].map((x) => M(R.B(1.4, 3.6, 6.5, 0.6), R.tissu, [x, -4.8, -5.5], `c${x}`))}{M(R.B(2.4, 2.4, 0.9, 0.42), R.coussin, [-5.4, -3.0, -6.8], 'cs', [-0.3, 0, 0.15])}{M(R.B(3.4, 4.4, 0.2, 0.05), R.coussin, [-7, 4.4, -11.8], 'ta')}{M(R.B(3.9, 4.9, 0.15, 0.05), R.sol, [-7, 4.4, -11.9], 'tb')}
			{/* partie intérieure */}
			{M(R.B(2.1, 2.9, 8.4, 0.5), R.blanc, [-2.35, 8.6, -2.4], 'u1')}{M(R.B(1.2, 0.5, 7.4, 0.1), R.noir, [-3.0, 7.25, -2.4], 'u2')}{M(R.B(0.12, 0.7, 7.4, 0.05), R.blanc, [-3.35, 7.05, -2.4], 'u3', [0, 0, 0.5])}
			{/* tuyau et partie extérieure */}
			<mesh geometry={tuyau} material={R.cuivre} castShadow receiveShadow />
			<group position={[3.2, 2.2, -2.2]}>
				{M(R.B(3.0, 5.8, 8.2, 0.25), R.blanc, [0, 0, 0], 'e1')}<mesh material={R.noir} position={[1.52, 0, -0.9]} rotation-y={Math.PI / 2}><circleGeometry args={[2.45, 64]} /></mesh>
				<group position={[1.62, 0, -0.9]} rotation-y={Math.PI / 2}><group rotation-z={-t * 14}>{[0, 1, 2].map((i) => <mesh key={i} geometry={R.pale} material={R.gris} rotation-z={(i / 3) * Math.PI * 2} />)}<mesh material={R.gris} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.45, 0.45, 0.3, 32]} /></mesh></group>{[0.7, 1.15, 1.6, 2.05, 2.5].map((r) => <mesh key={r} material={R.blanc} position-z={0.32} castShadow><torusGeometry args={[r, 0.045, 10, 72]} /></mesh>)}{[0, 1, 2, 3].map((i) => <mesh key={i} material={R.blanc} position-z={0.34} rotation-z={(i * Math.PI) / 4}><boxGeometry args={[5, 0.09, 0.06]} /></mesh>)}</group>
				{[-3, 3].map((z) => M(R.B(4.4, 0.3, 0.4, 0.05), R.gris, [-0.4, -3.1, z], `s${z}`))}
			</group>
			{/* fenêtre voisine, volets */}
			{M(R.B(0.6, 9, 6, 0.1), R.blanc, [1.2, 3, -13], 'f1')}{M(R.B(0.5, 8, 5, 0.05), R.vitre, [1.35, 3, -13], 'f2')}{M(R.B(0.6, 8.2, 0.3, 0.05), R.blanc, [1.45, 3, -13], 'f3')}{[-17.8, -8.4].map((z) => M(R.B(0.35, 9, 3, 0.05), R.volet, [1.5, 3, z], `v${z}`))}
			<mesh material={R.trottoir} position={[16, -14, -4]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[30, 60]} /></mesh>
			<group position={[-11.6, -7, -9.5]} scale={9}><primitive object={plante} /></group>
			<Billes p={billes} max={260} />
		</>
	);
};
