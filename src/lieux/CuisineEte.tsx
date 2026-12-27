import {useThree} from '@react-three/fiber';
import {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type {Matiere} from './Lieu';

type Noms = 'bol' | 'pomme' | 'citron' | 'vert' | 'chaise' | 'marmite' | 'planche' | 'panier' | 'plante' | 'vase' | 'pot' | 'cruche';
export type TexEte = {sol: Matiere; bois: Matiere; carreaux: Matiere; ciel: THREE.Texture; objets: Record<Noms, THREE.Group>};
type V3 = [number, number, number];
/** Pièce : x −13→13, z −8→28, 1 unité = 10 cm. Fenêtre ouverte dans le mur x=−13 (z 2→14, y 9→22). Pas de plafond vu d'en haut. */
export const PIECE = {x: 13, z0: -8, z1: 28, h: 26};
const SOLEIL = new THREE.Vector3(-0.80, 0.56, 0.20).normalize();

/** Ventilateur de table ; `t` fait tourner l'hélice. */
const Ventilo: React.FC<{t: number}> = ({t}) => {
	const R = useMemo(() => ({
		corps: new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.60, 0.74, 0.70), roughness: 0.28, clearcoat: 0.8}), fil: new THREE.MeshPhysicalMaterial({color: 0xe3e5e6, metalness: 1, roughness: 0.22}), pale: new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.60, 0.74, 0.70), roughness: 0.25, transparent: true, opacity: 0.8, side: THREE.DoubleSide, clearcoat: 1}),
		socle: new THREE.LatheGeometry([[0, 0], [1.05, 0], [1.1, 0.1], [0.95, 0.28], [0.25, 0.42], [0.18, 0.6], [0.16, 2.2], [0, 2.2]].map(([a, b]) => new THREE.Vector2(a, b)), 48),
		lame: (() => { const g = new THREE.PlaneGeometry(1.05, 1.2, 12, 12), Q = g.attributes.position; for (let i = 0; i < Q.count; i++) { const x = Q.getX(i), y = Q.getY(i), v = (y + 0.6) / 1.2, w = 0.45 + 0.55 * Math.sin(Math.PI * (0.18 + 0.72 * v)); Q.setXYZ(i, x * w + 0.25 * v, 0.28 + v * 1.12, x * 0.42); } g.computeVertexNormals(); return g; })(),
		rayon: (() => { const c = new THREE.CatmullRomCurve3([[0.25, 0.62], [0.9, 0.58], [1.45, 0.36], [1.62, 0]].map(([r, z]) => new THREE.Vector3(r, 0, z))); return new THREE.TubeGeometry(c, 20, 0.016, 6); })(),
	}), []);
	return (
		<group>
			<mesh geometry={R.socle} material={R.corps} castShadow receiveShadow />
			<group position={[0, 3.6, 0.1]} rotation-x={-0.12}>
				<mesh material={R.corps} rotation-x={Math.PI / 2} position-z={-0.7} castShadow><capsuleGeometry args={[0.42, 0.7, 10, 28]} /></mesh>
				<group rotation-z={t * 38}>{[0, 1, 2, 3].map((i) => <mesh key={i} geometry={R.lame} material={R.pale} rotation-z={(i * Math.PI) / 2} castShadow />)}</group>
				<mesh material={R.corps} rotation-x={Math.PI / 2} position-z={0.12}><cylinderGeometry args={[0.24, 0.28, 0.3, 32]} /></mesh>
				{[1, -1].map((s) => <group key={s} scale={[1, 1, s]}>{new Array(44).fill(0).map((_, i) => <mesh key={i} geometry={R.rayon} material={R.fil} rotation-z={(i / 44) * Math.PI * 2} />)}<mesh material={R.fil} position-z={0.45}><torusGeometry args={[1.27, 0.022, 8, 80]} /></mesh></group>)}
				<mesh material={R.corps} castShadow><torusGeometry args={[1.64, 0.055, 12, 96]} /></mesh><mesh material={R.corps} position-z={0.62} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.30, 0.30, 0.06, 32]} /></mesh>
			</group>
		</group>
	);
};

export const CuisineEte: React.FC<{tex: TexEte; t: number; /** centre x du passage laissé au frigo dans le meuble */ niche?: number; /** table et chaises */ table?: boolean; /** mur côté couloir retiré, pour reculer la caméra */ ouvert?: boolean; /** lumière chaude au fond, quand on regarde depuis le frigo */ contreJour?: number; /** thermomètre mural, en °C */ degres?: number; /** graduer le thermomètre en °F */ fahrenheit?: boolean}> = ({tex, t, niche = 0, table = true, ouvert = false, contreJour = 0, degres = 30, fahrenheit}) => {
	const {gl, scene} = useThree();
	const R = useMemo(() => {
		const mat = (m: Matiere, rx: number, ry: number, c: THREE.ColorRepresentation = 0xffffff, o: THREE.MeshPhysicalMaterialParameters = {}) => { const k = (q: THREE.Texture) => { const u = q.clone(); u.repeat.set(rx, ry); u.needsUpdate = true; return u; }; return new THREE.MeshPhysicalMaterial({map: k(m.diff), normalMap: k(m.relief), roughnessMap: k(m.rug), color: c, ...o}); };
		const P = (o: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(o), sc = new THREE.Scene();
		sc.add(new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), new THREE.ShaderMaterial({side: THREE.BackSide, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
			fragmentShader: `varying vec3 d; void main(){ vec3 v=normalize(d); vec3 c=mix(vec3(.40,.33,.25),vec3(.86,.80,.70),smoothstep(-.6,.6,v.y));
				float f=smoothstep(.45,.6,-v.x)*smoothstep(-.22,-.12,v.y)*smoothstep(.55,.46,v.y)*smoothstep(.62,.5,abs(v.z-.15)); c=mix(c,vec3(4.6,4.4,4.0),f*step(.025,abs(v.z-.15)));
				float g=smoothstep(.6,.7,v.z)*smoothstep(.25,.2,abs(v.x-.2))*smoothstep(.5,.42,abs(v.y)); c=mix(c,vec3(1.5,1.3,1.05),g); gl_FragColor=vec4(c,1.); }`})));
		const p = new THREE.PMREMGenerator(gl), env = p.fromScene(sc, 0, 0.1, 50).texture; p.dispose(); const vus = new Map<string, THREE.BufferGeometry>();
		const uv = (g: THREE.BufferGeometry, k: number) => { const Q = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv; for (let i = 0; i < Q.count; i++) { const nx = Math.abs(N.getX(i)), ny = Math.abs(N.getY(i)); if (ny > 0.7) U.setXY(i, Q.getX(i) * k, Q.getZ(i) * k); else if (nx > 0.7) U.setXY(i, Q.getZ(i) * k, Q.getY(i) * k); else U.setXY(i, Q.getX(i) * k, Q.getY(i) * k); } return g; };
		return {env, B: (x: number, y: number, z: number, r = 0.08, k = 0) => { const n = [x, y, z, r, k].join(); if (!vus.has(n)) { const g = new RoundedBoxGeometry(x, y, z, 3, Math.min(r, x / 2.1, y / 2.1, z / 2.1)); vus.set(n, k ? uv(g, k) : g); } return vus.get(n)!; },
			sol: mat(tex.sol, 3.25, 4.5, new THREE.Color(2.2, 2.35, 2.6), {roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.22}), plan: mat(tex.bois, 1, 1, new THREE.Color(1.75, 1.62, 1.35), {clearcoat: 0.35, clearcoatRoughness: 0.28}), bois: mat(tex.bois, 1, 1, new THREE.Color(2.0, 1.85, 1.55), {clearcoat: 0.3, clearcoatRoughness: 0.3}), credence: mat(tex.carreaux, 2.6, 1.5, 0xffffff, {roughness: 0.5, clearcoat: 0.6, clearcoatRoughness: 0.15}),
			mur: P({color: new THREE.Color(0.74, 0.66, 0.53), roughness: 0.92}), tranche: P({color: new THREE.Color(0.50, 0.46, 0.40), roughness: 0.95}), blanc: P({color: new THREE.Color(0.80, 0.78, 0.73), roughness: 0.4, clearcoat: 0.3}), sauge: P({color: new THREE.Color(0.255, 0.335, 0.235), roughness: 0.46, clearcoat: 0.3, clearcoatRoughness: 0.35}), noir: P({color: 0x15171a, roughness: 0.35, clearcoat: 0.5}),
			laiton: P({color: new THREE.Color(0.86, 0.62, 0.30), metalness: 1, roughness: 0.26}), inox: P({color: 0xcfd2d4, metalness: 1, roughness: 0.24}), verre: P({color: 0xe8f4f4, roughness: 0.03, transparent: true, opacity: 0.18, clearcoat: 1, depthWrite: false}), lait: P({color: 0xf3f1ea, roughness: 0.3, clearcoat: 0.6}),
			rideau: P({color: new THREE.Color(0.90, 0.86, 0.76), roughness: 0.95, side: THREE.DoubleSide, transparent: true, opacity: 0.90, emissive: new THREE.Color(0.95, 0.75, 0.48), emissiveIntensity: 0.10}),
			ciel: (() => { const m = new THREE.MeshBasicMaterial({map: tex.ciel}); m.color.setRGB(1.2, 1.25, 1.3); return m; })(), livres: [[0.42, 0.12, 0.07], [0.09, 0.19, 0.24], [0.66, 0.48, 0.20], [0.60, 0.55, 0.45], [0.16, 0.24, 0.13]].map((c) => P({color: new THREE.Color(...(c as V3)), roughness: 0.7})), rideauG: new THREE.PlaneGeometry(3.4, 14.5, 90, 30),
			torchon: P({color: new THREE.Color(0.72, 0.30, 0.18), roughness: 0.95, side: THREE.DoubleSide})};
	}, []);
	const obj = useMemo(() => Object.fromEntries(Object.entries(tex.objets).map(([n, g]) => { const c = g.clone(true); c.traverse((o) => { o.castShadow = o.receiveShadow = true; }); const b = new THREE.Box3().setFromObject(c); c.position.set(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); const w = new THREE.Group(); w.add(c); return [n, w]; })) as unknown as TexEte['objets'], []);
	const pose = (n: Noms, position: V3, ry = 0, k: string | number = n, s = 10, r: V3 = [0, 0, 0]) => <group key={k} position={position} rotation={[r[0], ry, r[2]]} scale={s}><primitive object={obj[n].clone()} /></group>;
	useLayoutEffect(() => { scene.environment = R.env; scene.environmentIntensity = 0.27; });
	const Q = R.rideauG.attributes.position; for (let i = 0; i < Q.count; i++) { const u = (i % 91) / 90, v = 1 - Math.floor(i / 91) / 30, f = 1 - v; Q.setXYZ(i, (u - 0.5) * 3.4 * (1 - 0.12 * Math.sin(v * 3)) + 0.25 * f * f * Math.sin(t * 0.9), -f * 14.5, 0.34 * Math.sin(u * 34 + 0.6 * f) * (0.7 + 0.3 * f) + 0.35 * f * f * Math.sin(t * 0.9 + u * 2)); } Q.needsUpdate = true; R.rideauG.computeVertexNormals();
	const M = (g: THREE.BufferGeometry, m: THREE.Material, position: V3, k: string | number, rotation: V3 = [0, 0, 0], ombre = true) => <mesh key={k} geometry={g} material={m} position={position} rotation={rotation} castShadow={ombre} receiveShadow />;
	const {x: X, z0, z1, h: HP} = PIECE, ep = 1.2, mur = (x: number, y: number, z: number, a: number, b: number, c: number, k: string) => <mesh key={k} material={[R.mur, R.mur, R.tranche, R.mur, R.mur, R.mur]} position={[x, y, z]} castShadow receiveShadow><boxGeometry args={[a, b, c]} /></mesh>;
	const bas = (x0: number, x1: number, n: number, k: string) => { const L = x1 - x0, c = (x0 + x1) / 2, w = L / n; return (
		<group key={k}>{M(R.B(L, 7.7, 5.7), R.sauge, [c, 4.7, z0 + 2.95], 'c')}{M(R.B(L, 0.85, 5.1), R.noir, [c, 0.42, z0 + 2.7], 's')}{M(R.B(L + 0.12, 0.42, 6.3, 0.07, 0.09), R.plan, [c, 8.75, z0 + 3.15], 'p')}
			{new Array(n).fill(0).map((_, i) => { const x = x0 + w * (i + 0.5); return <group key={i}>{M(R.B(w - 0.14, 5.0, 0.2, 0.05), R.sauge, [x, 3.55, z0 + 5.9], 'f')}{M(R.B(w - 1.0, 4.1, 0.1, 0.04), R.sauge, [x, 3.55, z0 + 6.0], 'f2')}{M(R.B(w - 0.14, 2.0, 0.2, 0.05), R.sauge, [x, 7.2, z0 + 5.9], 't')}{M(new THREE.CapsuleGeometry(0.075, 1.1, 6, 16), R.laiton, [x, 7.3, z0 + 6.25], 'g', [0, 0, Math.PI / 2])}{M(new THREE.CapsuleGeometry(0.075, 1.1, 6, 16), R.laiton, [x + (i % 2 ? -1 : 1) * (w / 2 - 0.45), 5.0, z0 + 6.25], 'g2')}</group>; })}</group>); };
	const g = niche - 3.65, d = niche + 3.65;
	return (
		<>
			<directionalLight color={new THREE.Color(1, 0.80, 0.55)} intensity={5.2} castShadow position={SOLEIL.clone().multiplyScalar(80).add(new THREE.Vector3(0, 0, 10))} target-position={[0, 0, 10]} shadow-mapSize={[4096, 4096]} shadow-bias={-0.0004} shadow-normalBias={0.07} shadow-radius={3} shadow-camera-left={-26} shadow-camera-right={26} shadow-camera-top={26} shadow-camera-bottom={-24} shadow-camera-near={5} shadow-camera-far={150} />
			<hemisphereLight args={[new THREE.Color(1, 0.90, 0.74), new THREE.Color(0.62, 0.48, 0.34), 0.20]} />
			<color attach="background" args={['#cdb999']} />
			<mesh material={R.sol} rotation-x={-Math.PI / 2} position={[0, 0, 10]} receiveShadow><planeGeometry args={[26, 36]} /></mesh>
			{mur(0, HP / 2, z0 - ep / 2, 2 * X + 2 * ep, HP, ep, 'fond')}{mur(X + ep / 2, HP / 2, 10, ep, HP, 36, 'droite')}
			{mur(-X - ep / 2, 4.5, 10, ep, 9, 36, 'g1')}{mur(-X - ep / 2, 24, 10, ep, 4, 36, 'g2')}{mur(-X - ep / 2, 15.5, -3, ep, 13, 10, 'g3')}{mur(-X - ep / 2, 15.5, 21, ep, 13, 14, 'g4')}
			{ouvert ? null : <>{mur(-8, HP / 2, z1 + ep / 2, 12.4, HP, ep, 'a1')}{mur(9, HP / 2, z1 + ep / 2, 10.4, HP, ep, 'a2')}{mur(1, 23.6, z1 + ep / 2, 5.7, 4.8, ep, 'a3')}
			<mesh material={R.blanc} position={[0, HP, 10]} rotation-x={Math.PI / 2}><planeGeometry args={[26, 36]} /></mesh>
			<mesh material={R.mur} position={[1, 13, z1 + 9]} rotation-y={Math.PI}><planeGeometry args={[26, 26]} /></mesh><mesh material={R.bois} position={[1, 0, z1 + 5]} rotation-x={-Math.PI / 2}><planeGeometry args={[10, 10]} /></mesh>
			{[-1.95, 3.95].map((x) => M(R.B(0.6, 21.4, 1.6), R.blanc, [x, 10.7, z1 + 0.4], `dp${x}`))}{M(R.B(6.5, 0.6, 1.6), R.blanc, [1, 21.4, z1 + 0.4], 'dph')}</>}
			{contreJour ? <><pointLight position={[-7, 19, 17]} color={new THREE.Color(1, 0.66, 0.34)} intensity={520 * contreJour} decay={2} /><pointLight position={[6, 17, 11]} color={new THREE.Color(1, 0.62, 0.30)} intensity={300 * contreJour} decay={2} /></> : null}
			{ouvert ? <><pointLight position={[7, 15, 24]} color={new THREE.Color(1, 0.88, 0.70)} intensity={420} decay={2} /><pointLight position={[-7, 9, 22]} color={new THREE.Color(1, 0.9, 0.76)} intensity={150} decay={2} /></> : null}
			{/* mur du couloir : vaisselier sauge, cadres */}
			{ouvert ? null : <group position={[-7.6, 0, z1 - 1.5]}>
				{M(R.B(8.4, 8, 3), R.sauge, [0, 4, 0], 'b')}{M(R.B(8.7, 0.4, 3.2, 0.08, 0.09), R.plan, [0, 8.2, 0], 'p')}{M(R.B(8.2, 12, 0.3), R.sauge, [0, 14.2, 1.2], 'd')}{[-4, 4].map((x) => M(R.B(0.35, 12.3, 2), R.sauge, [x, 14.3, 0.4], `m${x}`))}{[12.2, 16.2, 20.4].map((y) => M(R.B(8.3, 0.35, 2.1), y > 20 ? R.sauge : R.plan, [0, y, 0.4], y))}
				{[-2, 2].map((x) => <group key={x}>{M(R.B(3.8, 6.6, 0.2), R.sauge, [x, 4.2, -1.55], 'po')}{M(R.B(2.9, 5.6, 0.12), R.sauge, [x, 4.2, -1.66], 'p2')}{M(new THREE.CapsuleGeometry(0.09, 0.9, 6, 16), R.laiton, [x * 0.2, 5, -1.85], 'gg')}</group>)}
				{[-2.7, -0.6, 1.5].map((x) => <mesh key={x} material={R.lait} position={[x, 13.5, 0.75]} rotation-x={Math.PI / 2 + 0.16} castShadow><cylinderGeometry args={[1.05, 0.8, 0.12, 48]} /></mesh>)}{pose('cruche', [3, 12.4, 0.3], 2)}{pose('vase', [-2.6, 16.4, 0.3], 0, 'vv', 9)}{[-0.6, 0.1, 0.9, 1.6].map((x, i) => M(R.B(0.6, 2.2 + 0.3 * (i % 2), 1.4, 0.05), R.livres[i], [x, 17.6, 0.3], `li${x}`))}{pose('pot', [3, 16.4, 0.3], 1, 'pp', 7)}{pose('marmite', [2.4, 8.4, 0], 2, 'ma')}{pose('panier', [-1.8, 8.4, 0], 0, 'pa')}
			</group>}
			{ouvert ? null : [[10.6, 15.4, 2.2, 2.9, 1]].map(([x, y, a, b, i]) => <group key={x} position={[x, y, z1 - 0.12]}>{M(R.B(a, b, 0.2, 0.04), R.bois, [0, 0, 0], 'c')}{M(R.B(a - 0.4, b - 0.4, 0.1, 0.02), R.lait, [0, 0, -0.08], 'f')}{M(R.B(a - 1.3, b - 1.5, 0.05, 0.02), R.livres[i ? 1 : 2], [0, 0.1, -0.13], 'i')}</group>)}
			{ouvert ? null : <Thermometre degres={degres} fahrenheit={fahrenheit} position={[5.9, 18.8, z1 - 0.1]} />}
			{/* fenêtre et dehors */}
			<mesh material={R.ciel} position={[-46, 14, 8]} rotation-y={Math.PI / 2}><planeGeometry args={[90, 45]} /></mesh>
			{M(R.B(2.2, 0.5, 13), R.blanc, [-X - 0.3, 9, 8], 'ap')}{M(R.B(1.7, 0.5, 13), R.blanc, [-X - 0.4, 22, 8], 'li')}{[1.9, 14.1].map((z) => M(R.B(1.7, 13.4, 0.5), R.blanc, [-X - 0.4, 15.5, z], `mo${z}`))}
			{[[2.2, -1.15], [13.8, 1.15]].map(([z, r], i) => <group key={i} position={[-X + 0.3, 15.5, z]} rotation-y={r + Math.PI / 2}>{[0.25, 5.65].map((x) => M(R.B(0.42, 12.4, 0.35), R.blanc, [i ? x : -x, 0, 0], x))}{[-6, 0, 6].map((y) => M(R.B(5.6, 0.4, 0.35), R.blanc, [i ? 2.95 : -2.95, y, 0], `h${y}`))}<mesh material={R.verre} position-x={i ? 2.95 : -2.95}><planeGeometry args={[5.2, 12]} /></mesh></group>)}
			{M(new THREE.CylinderGeometry(0.09, 0.09, 17, 12), R.laiton, [-X + 1.15, 23.2, 8], 'tr', [Math.PI / 2, 0, 0])}
			{[1.4, 14.6].map((z) => <mesh key={z} geometry={R.rideauG} material={R.rideau} position={[-X + 1.15, 23.1, z]} rotation-y={Math.PI / 2} castShadow receiveShadow />)}
			{/* meubles sauge, plan en bois, crédence */}
			{bas(-X, g, 3, 'mg')}{bas(d, X, 3, 'md')}
			{[[-X, g], [d, X]].map(([a, b], i) => <mesh key={i} material={R.credence} position={[(a + b) / 2, 11.9, z0 + 0.04]} receiveShadow><planeGeometry args={[b - a, 5.9]} /></mesh>)}
			{[[-X + 0.4, g - 0.6], [d + 0.6, X - 0.4]].map(([a, b], i) => <group key={i}>{M(R.B(b - a, 0.38, 2.5, 0.06, 0.09), R.plan, [(a + b) / 2, 15.4, z0 + 1.35], 'e')}{[a + 0.9, b - 0.9].map((x) => M(R.B(0.14, 0.9, 1.8, 0.04), R.laiton, [x, 14.9, z0 + 1.0], x))}</group>)}
			{pose('vase', [-10.6, 15.6, z0 + 1.4])}{pose('pot', [-7.2, 15.6, z0 + 1.4], 0.4, 'pot', 8)}{[5.2, 6.1, 7.0, 7.8].map((x, i) => <group key={x} position={[x, 15.6, z0 + 1.4]}>{M(R.B(0.62, 2.0 + 0.3 * (i % 2), 1.6, 0.05), R.livres[i], [0, 1 + 0.15 * (i % 2), 0], 'l', [0, 0, i === 3 ? 0.13 : 0])}</group>)}{pose('cruche', [10.4, 15.6, z0 + 1.4], 0.8)}
			{pose('marmite', [9.6, 9.0, z0 + 2.7], 0.6)}{pose('planche', [-5.6, 11.05, z0 + 0.75], 0, 'pl', 10, [Math.PI / 2 - 0.16, 0, 0])}{pose('panier', [5.9, 8.96, z0 + 3.0], 0.2)}{pose('citron', [5.3, 9.9, z0 + 3.0], 0.5, 'c1')}{pose('citron', [6.2, 9.9, z0 + 3.3], 1.8, 'c2')}{pose('vert', [5.9, 9.9, z0 + 2.4], 1, 'c3')}{pose('citron', [6.7, 9.8, z0 + 2.6], 3, 'c4')}
			{/* évier */}
			{M(R.B(4.4, 0.16, 3.5, 0.06), R.inox, [-9.6, 8.94, z0 + 3.1], 'ev')}{M(R.B(3.8, 0.1, 2.9, 0.04), R.noir, [-9.6, 9.0, z0 + 3.1], 'ev2')}<mesh material={R.laiton} position={[-9.6, 9.0, z0 + 0.95]} castShadow><cylinderGeometry args={[0.16, 0.2, 2.4, 24]} /></mesh><mesh material={R.laiton} position={[-9.6, 10.2, z0 + 1.65]} rotation={[0, Math.PI / 2, 0]} castShadow><torusGeometry args={[0.7, 0.13, 16, 40, Math.PI]} /></mesh>
			{/* mur de droite : étagère basse, plante */}
			{pose('plante', [10.2, 0, 23.6], 0.7)}
			{M(R.B(2.6, 0.4, 9, 0.06, 0.09), R.plan, [X - 1.3, 15, 9], 'er')}{[[0.5, 5.6], [1.2, 6.4], [2.4, 7.2], [3.0, 8.0]].map(([a, z], i) => <group key={i}>{M(R.B(1.7, 1.9 + a * 0.12, 0.6, 0.05), R.livres[(i + 1) % 5], [X - 1.3, 16.2 + a * 0.06, z], 'lv')}</group>)}{pose('vase', [X - 1.3, 15.2, 11.4], 1, 'v2', 7)}
			{/* table, ventilateur, fruits */}
			{table ? <group position={[-3.4, 0, 18]}>
				{M(R.B(13, 0.5, 8, 0.12, 0.08), R.bois, [0, 7.4, 0], 't')}{M(R.B(12, 0.9, 7, 0.08, 0.08), R.bois, [0, 6.75, 0], 'ce')}{[-1, 1].flatMap((s) => [-1, 1].map((q) => M(R.B(0.75, 7.2, 0.75, 0.1, 0.1), R.bois, [s * 5.8, 3.6, q * 3.3], `${s}${q}`)))}
				<group position={[-3.6, 7.65, 0.6]} rotation-y={2.75} scale={1.12}><Ventilo t={t} /></group>
				{pose('bol', [0.6, 7.65, 0], 0)}{[[0, 0.5, 0], [0.8, 0.45, 0.35], [-0.65, 0.45, 0.5], [0.1, 0.45, -0.8]].map(([a, b, c], i) => pose('pomme', [0.6 + a, 7.65 + b, c], i * 2, `p${i}`))}{pose('citron', [1.35, 8.35, -0.35], 2, 'cb')}
				<group position={[3.9, 7.65, 1.6]}><mesh material={R.verre} position-y={0.6}><cylinderGeometry args={[0.38, 0.33, 1.2, 40]} /></mesh></group>
				{pose('chaise', [-3.2, 0, -5.6], 0.1, 'ch1')}{pose('chaise', [3.0, 0, -5.4], -0.25, 'ch2')}{pose('chaise', [-0.6, 0, 6.0], Math.PI + 0.12, 'ch3')}
			</group> : null}
		</>
	);
};

/** Vapeur froide : nappes de brume qui coulent. `u` : dérive. */
export const Vapeur: React.FC<{t: number; position: V3; taille: [number, number]; rotation?: V3; force?: number; graine?: number}> = ({t, position, taille, rotation = [0, 0, 0], force = 0.5, graine = 0}) => {
	const m = useMemo(() => new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: {t: {value: 0}, f: {value: 1}, g: {value: graine}},
		vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
		fragmentShader: `varying vec2 v; uniform float t,f,g; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p),q=fract(p); q=q*q*(3.-2.*q); return mix(mix(h(i),h(i+vec2(1,0)),q.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),q.x),q.y); }
			float fb(vec2 p){ float s=0.,a=.5; for(int i=0;i<6;i++){ s+=a*n(p); p=p*2.03+vec2(3.1,1.7); a*=.5; } return s; }
			void main(){ vec2 p=v*vec2(2.2,3.)+g; p.y+=t*.55; vec2 w=vec2(fb(p+vec2(0.,t*.2)),fb(p+7.)); float d=fb(p*1.2+w*1.6); float b=smoothstep(0.,.3,v.x)*smoothstep(1.,.7,v.x)*smoothstep(0.,.25,v.y)*smoothstep(1.,.45,v.y);
			gl_FragColor=vec4(vec3(1.0,1.12,1.22),smoothstep(.46,.80,d)*b*f); }`}), []);
	m.uniforms.t.value = t; m.uniforms.f.value = force;
	return <mesh material={m} position={position} rotation={rotation} renderOrder={20}><planeGeometry args={taille} /></mesh>;
};

/** Grand thermomètre mural, tourné vers −z. 10 à 40 °C ; `degres` reste en °C, `fahrenheit` ne change que la face (50 à 104 °F). */
export const Thermometre: React.FC<{degres: number; position: V3; fahrenheit?: boolean}> = ({degres, position, fahrenheit = false}) => {
	const R = useMemo(() => {
		const c = document.createElement('canvas'); c.width = 512; c.height = 1280; const x = c.getContext('2d')!; x.fillStyle = '#fbf7ec'; x.fillRect(0, 0, 512, 1280); x.fillStyle = x.strokeStyle = '#22303a'; x.font = '700 92px sans-serif'; x.textBaseline = 'middle'; x.textAlign = 'right';
		x.font = '700 80px sans-serif'; x.fillText(fahrenheit ? '°F' : '°C', 450, 90); if (fahrenheit) x.font = '700 64px sans-serif';
		if (fahrenheit) for (let d = 50; d <= 104; d += 2) { const y = 1010 - ((d - 32) / 1.8 - 10) * 28; x.lineWidth = d % 10 ? 5 : 12; x.beginPath(); x.moveTo(300, y); x.lineTo(d % 10 ? 335 : 362, y); x.stroke(); if (d % 10 === 0) x.fillText(String(d), 486, y); }
		else for (let d = 10; d <= 40; d += 2) { const y = 1010 - (d - 10) * 28; x.lineWidth = d % 10 ? 7 : 12; x.beginPath(); x.moveTo(300, y); x.lineTo(d % 10 ? 340 : 370, y); x.stroke(); if (d % 10 === 0) x.fillText(String(d), 482, y); }
		const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
		return {face: new THREE.MeshPhysicalMaterial({map: t, roughness: 0.4, clearcoat: 0.6}), bois: new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.42, 0.22, 0.09), roughness: 0.5}), rouge: new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.75, 0.02, 0.01), roughness: 0.2, clearcoat: 1}), tube: new THREE.MeshPhysicalMaterial({color: 0xdfe8ea, roughness: 0.1, clearcoat: 1}), cadre: new RoundedBoxGeometry(2.7, 6.3, 0.3, 4, 0.14)};
	}, [fahrenheit]);
	const Y = (d: number) => 3 - (1010 - (d - 10) * 28) * (6 / 1280), y0 = Y(4), h = Y(degres) - y0;
	return <group position={position} rotation-y={Math.PI}><mesh geometry={R.cadre} material={R.bois} castShadow /><mesh material={R.face} position-z={0.17}><planeGeometry args={[2.4, 6]} /></mesh><mesh material={R.tube} position={[-0.2, (y0 + Y(41)) / 2, 0.2]}><capsuleGeometry args={[0.15, Y(41) - y0, 8, 20]} /></mesh><mesh material={R.rouge} position={[-0.2, y0 + h / 2, 0.3]}><cylinderGeometry args={[0.10, 0.10, h, 20]} /></mesh><mesh material={R.rouge} position={[-0.2, y0 - 0.1, 0.25]}><sphereGeometry args={[0.32, 28, 20]} /></mesh></group>;
};
