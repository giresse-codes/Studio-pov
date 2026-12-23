import {useThree} from '@react-three/fiber';
import {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type {Matiere} from './Lieu';

export type TexCuisine = {brique: Matiere; carreaux: Matiere; bois: Matiere; objets: Record<'pot' | 'bol' | 'pomme' | 'cruche' | 'poire' | 'plante', THREE.Group>};
const SOLEIL = new THREE.Vector3(-0.42, 0.50, 0.76).normalize();
type V3 = [number, number, number];
/** Cuisine d'appartement, 1 unité = 10 cm. Sol y=0, mur du fond z=−8, fenêtre ouverte à z=14. `porte` : ouverture du frigo (0→1). */
export const Cuisine: React.FC<{tex: TexCuisine; porte: number}> = ({tex, porte}) => {
	const {gl, scene} = useThree();
	const R = useMemo(() => {
		const mat = (m: Matiere, rx: number, ry: number, c = 0xffffff, o: THREE.MeshPhysicalMaterialParameters = {}) => { const k = (t: THREE.Texture) => { const u = t.clone(); u.repeat.set(rx, ry); u.needsUpdate = true; return u; };
			return new THREE.MeshPhysicalMaterial({map: k(m.diff), normalMap: k(m.relief), roughnessMap: k(m.rug), color: c, ...o}); };
		const P = (o: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(o);
		const sc = new THREE.Scene();
		sc.add(new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), new THREE.ShaderMaterial({side: THREE.BackSide, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
			fragmentShader: `varying vec3 d; void main(){ vec3 v=normalize(d); vec3 c=mix(vec3(.30,.22,.15),vec3(.62,.56,.48),smoothstep(-.5,.7,v.y)); float f=smoothstep(.45,.62,v.z)*smoothstep(-.35,-.2,v.y)*smoothstep(.62,.5,v.y)*smoothstep(.5,.4,abs(v.x)); c=mix(c,vec3(3.2,3.1,3.0),f*step(.03,abs(v.x))); gl_FragColor=vec4(c,1.); }`})));
		const p = new THREE.PMREMGenerator(gl), env = p.fromScene(sc, 0, 0.1, 50).texture; p.dispose();
		const vus = new Map<string, THREE.BufferGeometry>();
		return {env, B: (x: number, y: number, z: number, r = 0.08) => { const k = [x, y, z, r].join(); if (!vus.has(k)) vus.set(k, new RoundedBoxGeometry(x, y, z, 3, Math.min(r, x / 2.1, y / 2.1, z / 2.1))); return vus.get(k)!; },
			brique: mat(tex.brique, 3, 3), carreaux: mat(tex.carreaux, 3.2, 2.2, 0xffffff, {roughness: 0.6, clearcoat: 0.5, clearcoatRoughness: 0.15}), sol: mat(tex.bois, 5, 5, 0xc9a27c, {clearcoat: 0.3, clearcoatRoughness: 0.3}), plan: mat(tex.bois, 2, 0.6, 0xe8c79c, {clearcoat: 0.4, clearcoatRoughness: 0.25}),
			mur: P({color: new THREE.Color(0.66, 0.60, 0.50), roughness: 0.9}), meuble: P({color: new THREE.Color(0.10, 0.19, 0.17), roughness: 0.5, clearcoat: 0.25}), blanc: P({color: new THREE.Color(0.74, 0.73, 0.70), roughness: 0.42, clearcoat: 0.3}),
			frigo: P({color: new THREE.Color(0.52, 0.66, 0.66), roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.08}), chrome: P({color: 0xd8dade, metalness: 1, roughness: 0.16}), laiton: P({color: new THREE.Color(0.86, 0.60, 0.26), metalness: 1, roughness: 0.28}), noir: P({color: 0x16181a, roughness: 0.4}),
			dedans: new THREE.MeshPhysicalMaterial({color: 0xf4f8fa, roughness: 0.4, emissive: new THREE.Color(0.72, 0.86, 1), emissiveIntensity: 0}), lampe: new THREE.MeshBasicMaterial({color: 0xffffff}),
			joint: P({color: 0xb9c0c4, roughness: 0.7}), verre: P({color: 0xcfe6ea, roughness: 0.05, transparent: true, opacity: 0.35, clearcoat: 1}), lait: P({color: 0xf3f1ea, roughness: 0.3, clearcoat: 0.6}), rouge: P({color: new THREE.Color(0.72, 0.05, 0.03), roughness: 0.3, clearcoat: 0.7}), vert: P({color: new THREE.Color(0.10, 0.34, 0.06), roughness: 0.6}), jaune: P({color: new THREE.Color(0.9, 0.55, 0.06), roughness: 0.4, clearcoat: 0.4}),
			salade: (() => { const g = mergeVertices(new THREE.IcosahedronGeometry(1, 5).deleteAttribute('uv').deleteAttribute('normal')), Q = g.attributes.position; for (let i = 0; i < Q.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(Q, i), k = 0.86 + 0.16 * Math.abs(Math.sin(v.x * 7 + Math.sin(v.y * 9) * 1.5) * Math.cos(v.z * 6 + v.y * 5)); Q.setXYZ(i, v.x * k, v.y * k * 0.85, v.z * k); } g.computeVertexNormals(); return g; })(),
			bouteille: new THREE.LatheGeometry([[0, 0], [0.42, 0], [0.46, 0.06], [0.46, 1.5], [0.40, 1.75], [0.2, 2.05], [0.18, 2.35], [0.21, 2.37], [0.21, 2.5], [0, 2.5]].map(([a, b]) => new THREE.Vector2(a, b)), 40),
			bocal: new THREE.LatheGeometry([[0, 0], [0.5, 0], [0.54, 0.06], [0.54, 0.9], [0.45, 1.0], [0, 1.0]].map(([a, b]) => new THREE.Vector2(a, b)), 40),
			abat: new THREE.LatheGeometry([[0.12, 0.9], [0.3, 0.85], [1.5, 0.05], [1.55, 0], [1.46, 0.02], [0.26, 0.78]].map(([a, b]) => new THREE.Vector2(a, b)), 64)};
	}, []);
	const obj = useMemo(() => Object.fromEntries(Object.entries(tex.objets).map(([n, g]) => { const c = g.clone(true); c.traverse((o) => { o.castShadow = o.receiveShadow = true; }); const b = new THREE.Box3().setFromObject(c); c.position.set(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); const w = new THREE.Group(); w.add(c); return [n, w]; })) as unknown as TexCuisine['objets'], []);
	useLayoutEffect(() => { scene.environment = R.env; scene.environmentIntensity = 0.55; }, []);
	const lum = Math.min(1, porte * 3.5); R.dedans.emissiveIntensity = 0.30 * lum; R.lampe.color.setRGB(2.6 * lum + 0.3, 3.0 * lum + 0.3, 3.3 * lum + 0.3);
	const M = (g: THREE.BufferGeometry, m: THREE.Material, position: V3, k: string | number, rotation: V3 = [0, 0, 0], ombre = true) => <mesh key={k} geometry={g} material={m} position={position} rotation={rotation} castShadow={ombre} receiveShadow />;
	const fx = 0.6, W = 6.6, H = 18, D = 6.2, ep = 0.45;
	const etagere = (y: number) => M(R.B(W - 2 * ep, 0.08, D - 1.4, 0.03), R.verre, [0, y, -0.4], `e${y}`, [0, 0, 0], false);
	const pose = (o: THREE.Group, position: V3, s = 10, ry = 0, k = 0) => <group key={k} position={position} rotation-y={ry} scale={s}><primitive object={k ? o.clone() : o} /></group>;
	return (
		<>
			<directionalLight color={new THREE.Color(1, 0.84, 0.62)} intensity={4.6} castShadow position={SOLEIL.clone().multiplyScalar(70)} shadow-mapSize={[4096, 4096]} shadow-bias={-0.0004} shadow-normalBias={0.03} shadow-radius={3} shadow-camera-left={-24} shadow-camera-right={24} shadow-camera-top={26} shadow-camera-bottom={-22} shadow-camera-near={5} shadow-camera-far={140} />
			<color attach="background" args={['#b9a58c']} />
			{/* pièce */}
			<mesh material={R.sol} rotation-x={-Math.PI / 2} position-z={3} receiveShadow><planeGeometry args={[60, 23]} /></mesh>
			<mesh material={R.mur} position={[0, 14, -8]} receiveShadow><planeGeometry args={[60, 28]} /></mesh>
			<mesh material={R.carreaux} position={[0, 13, -7.95]} receiveShadow><planeGeometry args={[40, 9.4]} /></mesh>
			<mesh material={R.mur} position={[-15, 14, 3]} rotation-y={Math.PI / 2} receiveShadow><planeGeometry args={[24, 28]} /></mesh><mesh material={R.mur} position={[15, 14, 3]} rotation-y={-Math.PI / 2} receiveShadow><planeGeometry args={[24, 28]} /></mesh>
			<mesh material={R.blanc} position={[0, 27, 3]} rotation-x={Math.PI / 2}><planeGeometry args={[40, 24]} /></mesh>
			{M(R.B(60, 1, 0.3), R.blanc, [0, 0.5, -7.85], 'pl')}
			{/* meubles bas et plan de travail, de part et d'autre du frigo */}
			{[[-8.0, 9.4], [9.0, 9.4]].map(([x, w], n) => (
				<group key={n}>
					{M(R.B(w, 7.6, 5.8), R.meuble, [x, 4.6, -5], 'c')}{M(R.B(w, 0.8, 5.2), R.noir, [x, 0.4, -5.2], 's')}{M(R.B(w + 0.2, 0.45, 6.3), R.plan, [x, 8.65, -4.9], 'p')}
					{[-1, 1].map((s) => <group key={s}>{M(R.B(w / 2 - 0.3, 6.9, 0.22), R.meuble, [x + (s * w) / 4, 4.6, -2.05], 'f')}{M(new THREE.CapsuleGeometry(0.1, 1.4, 6, 16), R.laiton, [x + s * 0.7, 6.4, -1.75], 'g')}</group>)}
				</group>
			))}
			{/* étagères murales et objets */}
			{[-8.6, 9.4].map((x) => M(R.B(8, 0.35, 2.6), R.plan, [x, 17.6, -6.6], `m${x}`))}
			{pose(obj.pot, [-9.6, 8.9, -5], 10, 0.6)}{pose(obj.bol, [7.0, 8.9, -4.2], 10)}
			{[[0, 0.55, 0], [0.75, 0.5, 0.3], [-0.6, 0.5, 0.45]].map(([a, b, c], i) => pose(obj.pomme, [7.0 + a, 8.9 + b * 0.9, -4.2 + c], 10, i * 2, i + 1))}
			{pose(obj.cruche, [11.0, 8.9, -5.2], 10, 0.5)}{pose(obj.poire, [-5.4, 8.9, -3.6], 10, 1)}{pose(obj.plante, [-7.4, 17.8, -6.4], 8, 0.4)}
			{[8, 9.3, 10.6].map((x, i) => M(R.bocal, [R.verre, R.lait, R.jaune][i], [x, 17.78, -6.4], `b${i}`))}
			{/* suspension */}
			<group position={[-6.4, 20.4, 0.5]}>{M(R.abat, R.laiton, [0, 0, 0], 'a')}<mesh material={R.noir} position-y={4}><cylinderGeometry args={[0.05, 0.05, 6.4, 8]} /></mesh></group>
			{/* frigo */}
			<group position={[fx, 0.4, -4.6]}>
				{M(R.B(W, H, ep), R.frigo, [0, H / 2, -D / 2 + ep / 2], 'd')}{[-1, 1].map((s) => M(R.B(ep, H, D, 0.16), R.frigo, [s * (W / 2 - ep / 2), H / 2, 0], `l${s}`))}
				{M(R.B(W, ep, D, 0.16), R.frigo, [0, H - ep / 2, 0], 'h')}{M(R.B(W, 1.1, D, 0.16), R.frigo, [0, 0.55, 0], 'b')}
				{M(R.B(W - 2 * ep, H - 1.5, 0.1), R.dedans, [0, H / 2 + 0.4, -D / 2 + ep + 0.06], 'if')}{[-1, 1].map((s) => M(R.B(0.1, H - 1.5, D - 0.7), R.dedans, [s * (W / 2 - ep - 0.05), H / 2 + 0.4, 0], `ic${s}`))}
				<mesh material={R.lampe} position={[0, H - 0.75, 0.6]}><boxGeometry args={[3.2, 0.12, 0.9]} /></mesh>
				{[5.2, 8.6, 12.0].map(etagere)}{M(R.B(W - 1.3, 2.7, D - 1.6, 0.2), R.verre, [0, 2.7, -0.3], 'bac', [0, 0, 0], false)}
				<group position={[0, 5.25, 0]}>{M(R.bouteille, R.lait, [-1.9, 0, 0.5], 1)}{M(R.bouteille, R.verre, [-0.8, 0, -0.4], 2)}{M(R.bocal, R.rouge, [0.5, 0, 0.6], 3)}{M(R.bocal, R.jaune, [1.8, 0, 0.3], 4)}</group>
				<group position={[0, 8.65, 0]}><mesh geometry={R.salade} material={R.vert} position={[-1.5, 0.95, 0.3]} scale={1.15} castShadow />{[[0.4, 0.5], [1.4, 0.7], [0.9, -0.3], [2.1, 0]].map(([x, z], i) => <mesh key={i} material={R.rouge} position={[x, 0.42, z]} scale={[1, 0.86, 1]} castShadow><sphereGeometry args={[0.48, 32, 24]} /></mesh>)}</group>
				<group position={[0, 12.05, 0]}>{M(R.B(2.4, 0.9, 1.6, 0.2), R.blanc, [-1.3, 0.45, 0.3], 1)}{M(R.bocal, R.lait, [0.8, 0, 0.5], 2)}{M(R.bocal, R.verre, [2, 0, 0], 3)}</group>
				{/* pieds */}{[-1, 1].map((s) => M(new THREE.CylinderGeometry(0.22, 0.18, 0.5, 20), R.chrome, [s * 2.7, -0.2, 2.5], `p${s}`))}
				{/* porte, charnière à gauche */}
				<group position={[-W / 2 + 0.1, 0, D / 2 + 0.05]} rotation-y={-porte * 1.5}>
					{M(R.B(W, H - 0.1, 0.75, 0.3), R.frigo, [W / 2 - 0.1, H / 2, 0.45], 'po')}{M(R.B(W - 0.7, H - 0.9, 0.16), R.joint, [W / 2 - 0.1, H / 2, 0.03], 'jo')}
					{M(R.B(W - 1.4, H - 1.8, 0.2), R.dedans, [W / 2 - 0.1, H / 2, -0.04], 'di')}{[4, 9, 13].map((y) => M(R.B(W - 1.6, 1.1, 0.9, 0.12), R.verre, [W / 2 - 0.1, y, -0.5], y, [0, 0, 0], false))}
					{M(new THREE.CapsuleGeometry(0.16, 4.2, 8, 20), R.chrome, [W - 0.9, 10.5, 1.35], 'poi')}{[-1, 1].map((s) => M(new THREE.CylinderGeometry(0.13, 0.13, 0.6, 16), R.chrome, [W - 0.9, 10.5 + s * 1.8, 1.05], `t${s}`, [Math.PI / 2, 0, 0]))}
				</group>
				<pointLight position={[0, H * 0.72, 1.4]} color={new THREE.Color(0.78, 0.9, 1)} intensity={120 * lum} distance={60} decay={2} /><pointLight position={[0.6, H * 0.4, 1.6]} color={new THREE.Color(0.78, 0.9, 1)} intensity={70 * lum} distance={50} decay={2} />
			</group>
			{/* fenêtre ouverte : on entre par là */}
			{[[0, 33, 70, 18], [0, -9, 70, 26], [-22, 14, 28, 20], [22, 14, 28, 20]].map(([x, y, w, h], i) => <mesh key={i} material={R.brique} position={[x, y, 15]} castShadow receiveShadow><boxGeometry args={[w, h, 1.6]} /></mesh>)}
			{M(R.B(16.8, 0.6, 2.6), R.blanc, [0, 4.2, 15.2], 'ap')}{M(R.B(16.8, 0.6, 1.8), R.blanc, [0, 23.8, 15], 'li')}{[-1, 1].map((s) => M(R.B(0.6, 20, 1.8), R.blanc, [s * 8, 14, 15], `mo${s}`))}
			{[-1, 1].map((s) => <group key={s} position={[s * 7.7, 14, 14.4]} rotation-y={s * 1.25}>{M(R.B(0.5, 19, 0.5), R.blanc, [0, 0, 0], 1)}{M(R.B(0.5, 19, 0.5), R.blanc, [-s * 7, 0, 0], 2)}{[-9.3, 0, 9.3].map((y) => M(R.B(7, 0.5, 0.5), R.blanc, [-s * 3.5, y, 0], y))}<mesh material={R.verre} position-x={-s * 3.5}><planeGeometry args={[7, 19]} /></mesh></group>)}
		</>
	);
};
