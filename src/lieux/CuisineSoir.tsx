import {useThree} from '@react-three/fiber';
import {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type {Matiere} from './Lieu';

type V3 = [number, number, number];
export type TexSoir = {sol: Matiere; bois: Matiere; carreaux: Matiere; objets: Record<'plante' | 'pot' | 'marmite' | 'chaise' | 'planche' | 'citron' | 'cruche' | 'bol', THREE.Group>};
export const SOL = -74, PLAN = 16, FOND = -155;
const vus = new Map<string, THREE.BufferGeometry>();
export const boite = (x: number, y: number, z: number, r = 0.6) => { const k = [x, y, z, r].join(); if (!vus.has(k)) vus.set(k, new RoundedBoxGeometry(x, y, z, 3, Math.min(r, x / 2.1, y / 2.1, z / 2.1))); return vus.get(k)!; };
/** Vue du soir par la fenêtre : ciel bleu nuit, immeubles et fenêtres allumées, calculée. */
const nuit = () => {
	const c = document.createElement('canvas'); c.width = 768; c.height = 1024; const x = c.getContext('2d')!, h = (n: number) => { const v = Math.sin(n * 91.7 + 3.1) * 24634.6345; return v - Math.floor(v); };
	const g = x.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, '#16264e'); g.addColorStop(0.45, '#3b5688'); g.addColorStop(0.72, '#c98a63'); g.addColorStop(1, '#e8b27a'); x.fillStyle = g; x.fillRect(0, 0, 768, 1024);
	for (let k = 0; k < 2; k++) for (let i = 0; i < 6; i++) { const w = 130 + 60 * h(i + k * 9), X = i * 140 - 40 + 50 * h(i * 3 + k), H = (k ? 330 : 520) + 190 * h(i * 7 + k * 5); x.fillStyle = k ? '#1b2236' : '#33405f'; x.fillRect(X, 1024 - H, w, H);
		for (let a = 0; a < Math.floor(w / 30); a++) for (let b = 0; b < H / 44; b++) { const q = h(a * 13 + b * 7 + i * 31 + k * 77); x.fillStyle = q > 0.52 ? (q > 0.8 ? '#ffd58a' : '#f2b765') : (k ? '#262f48' : '#3f4d70'); x.fillRect(X + 10 + a * 30, 1024 - H + 16 + b * 44, 16, 24); } }
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
export const useSoir = (tex: TexSoir) => {
	const {gl} = useThree();
	return useMemo(() => {
		const mat = (m: Matiere, rx: number, ry: number, c: THREE.ColorRepresentation = 0xffffff, o: THREE.MeshPhysicalMaterialParameters = {}) => { const k = (t: THREE.Texture) => { const u = t.clone(); u.repeat.set(rx, ry); u.needsUpdate = true; return u; }; return new THREE.MeshPhysicalMaterial({map: k(m.diff), normalMap: k(m.relief), roughnessMap: k(m.rug), color: c, ...o}); };
		const P = (r: number, g: number, b: number, rough = 0.5, o: THREE.MeshPhysicalMaterialParameters = {}) => new THREE.MeshPhysicalMaterial({color: new THREE.Color(r, g, b), roughness: rough, ...o});
		const sc = new THREE.Scene();
		sc.add(new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), new THREE.ShaderMaterial({side: THREE.BackSide, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
			fragmentShader: `varying vec3 d; void main(){ vec3 v=normalize(d); vec3 c=mix(vec3(.24,.16,.10),vec3(.62,.50,.36),smoothstep(-.5,.8,v.y));
				c+=vec3(4.,3.0,1.9)*smoothstep(.93,.97,dot(v,normalize(vec3(.1,.9,.35)))); c+=vec3(1.8,1.5,1.1)*smoothstep(.06,.02,abs(v.y-.38))*smoothstep(.6,.4,abs(v.x-.1))*step(v.z,0.); vec2 w=abs(v.xy-vec2(-.52,.30))-vec2(.17,.22); if(v.z<0.&&max(w.x,w.y)<0.) c=vec3(.35,.55,1.1); gl_FragColor=vec4(c,1.); }`})));
		const p = new THREE.PMREMGenerator(gl), env = p.fromScene(sc, 0, 0.1, 50).texture; p.dispose();
		return {env, sol: mat(tex.sol, 5, 5, 0xd9b48c, {clearcoat: 0.3, clearcoatRoughness: 0.35}), table: mat(tex.bois, 1.6, 1.1, 0xe2b98a, {clearcoat: 0.45, clearcoatRoughness: 0.28}), plan: mat(tex.bois, 3.4, 0.7, 0xf0d6b0, {clearcoat: 0.4, clearcoatRoughness: 0.25}), carreaux: mat(tex.carreaux, 4.4, 1.5, 0xffffff, {roughness: 0.6, clearcoat: 0.6, clearcoatRoughness: 0.12}),
			mur: P(0.70, 0.60, 0.46, 0.92), meuble: P(0.13, 0.25, 0.22, 0.45, {clearcoat: 0.3}), blanc: P(0.76, 0.73, 0.68, 0.45, {clearcoat: 0.3}), noir: P(0.02, 0.022, 0.025, 0.35, {clearcoat: 0.5}), laiton: P(0.86, 0.60, 0.26, 0.28, {metalness: 1}), chrome: P(0.72, 0.73, 0.75, 0.18, {metalness: 1}),
			frigo: P(0.70, 0.30, 0.20, 0.28, {clearcoat: 1, clearcoatRoughness: 0.08}), led: new THREE.MeshBasicMaterial({color: new THREE.Color(5, 3.8, 2.3)}), ampoule: new THREE.MeshBasicMaterial({color: new THREE.Color(9, 6.6, 3.8)}), nuit: new THREE.MeshBasicMaterial({map: nuit()}), verre: P(0.7, 0.85, 0.9, 0.04, {transparent: true, opacity: 0.16, clearcoat: 1}),
			abat: new THREE.LatheGeometry([[2.2, 15], [3.2, 14.6], [17.5, 1.2], [18, 0], [17, 0.3], [2.6, 13.6]].map(([a, b]) => new THREE.Vector2(a, b)), 64), abatM: P(0.80, 0.42, 0.12, 0.35, {side: THREE.DoubleSide, clearcoat: 0.6}),
			sac: P(0.05, 0.085, 0.16, 0.85, {sheen: 0.4, sheenColor: new THREE.Color(0.3, 0.4, 0.6)}), sac2: P(0.11, 0.17, 0.28, 0.8), bocal: new THREE.LatheGeometry([[0, 0], [4, 0], [4.4, 0.5], [4.4, 9], [3.8, 10.4], [0, 10.6]].map(([a, b]) => new THREE.Vector2(a, b)), 40), jaune: P(0.85, 0.52, 0.12, 0.5), rouge: P(0.62, 0.10, 0.05, 0.4, {clearcoat: 0.6}), vert: P(0.16, 0.34, 0.12, 0.6)};
	}, []);
};
/** Petite cuisine d'appartement le soir. 1 unité = 1 cm ; dessus de la table y=0, sol y=−74, plan de travail y=16, mur du fond z=−155. */
export const CuisineSoir: React.FC<{tex: TexSoir; /** retire ce qui gêne la caméra */ sansTable?: boolean; sansHaut?: boolean}> = ({tex, sansTable, sansHaut}) => {
	const {scene} = useThree(), R = useSoir(tex);
	const obj = useMemo(() => Object.fromEntries(Object.entries(tex.objets).map(([n, g]) => { const c = g.clone(true); c.traverse((o) => { o.castShadow = o.receiveShadow = true; }); const b = new THREE.Box3().setFromObject(c); c.position.set(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); const w = new THREE.Group(); w.add(c); return [n, w]; })) as unknown as TexSoir['objets'], []);
	useLayoutEffect(() => { scene.environment = R.env; scene.environmentIntensity = 0.36; }, []);
	const M = (g: THREE.BufferGeometry, m: THREE.Material, position: V3, k: string | number, rotation: V3 = [0, 0, 0]) => <mesh key={k} geometry={g} material={m} position={position} rotation={rotation} castShadow receiveShadow />;
	const pose = (o: THREE.Group, position: V3, s = 100, ry = 0) => <group position={position} rotation-y={ry} scale={s}><primitive object={o} /></group>;
	return (
		<>
			<color attach="background" args={['#5a4632']} />
			<mesh material={R.sol} rotation-x={-Math.PI / 2} position={[0, SOL, 30]} receiveShadow><planeGeometry args={[420, 380]} /></mesh>
			<mesh material={R.mur} position={[0, 60, FOND]} receiveShadow><planeGeometry args={[420, 270]} /></mesh>
			<mesh material={R.carreaux} position={[45, 47, FOND + 0.4]} receiveShadow><planeGeometry args={[190, 62]} /></mesh>
			<mesh material={R.mur} position={[-150, 60, 20]} rotation-y={Math.PI / 2} receiveShadow><planeGeometry args={[360, 270]} /></mesh><mesh material={R.mur} position={[165, 60, 20]} rotation-y={-Math.PI / 2} receiveShadow><planeGeometry args={[360, 270]} /></mesh>
			<mesh material={R.blanc} position={[0, 176, 20]} rotation-x={Math.PI / 2}><planeGeometry args={[420, 380]} /></mesh>
			<mesh material={R.mur} position={[0, 60, 208]} rotation-y={Math.PI} receiveShadow><planeGeometry args={[420, 270]} /></mesh>{M(boite(92, 214, 4), R.blanc, [-60, SOL + 105, 206], 'pe')}{M(boite(80, 204, 6), R.meuble, [-60, SOL + 102, 205.5], 'pf')}{M(boite(60, 80, 3), R.laiton, [60, 70, 206], 'ca')}{M(boite(54, 74, 4), R.rouge, [60, 70, 205.6], 'cb')}
			{/* meubles bas, plan de travail, meubles hauts et réglette */}
			{M(boite(250, 78, 56), R.meuble, [-22, -28, FOND + 29], 'mb')}{M(boite(252, 8, 50), R.noir, [-22, SOL + 4, FOND + 26], 'so')}{M(boite(254, 4, 61, 0.8), R.plan, [-22, PLAN - 2, FOND + 31], 'pt')}
			{[-119, -71, -23, 25, 73].map((x) => <group key={x}>{M(boite(46, 70, 2), R.meuble, [x, -27, FOND + 58], 'f')}{M(new THREE.CapsuleGeometry(0.7, 14, 6, 16), R.laiton, [x + 17, -4, FOND + 60.5], 'g', [0, 0, Math.PI / 2])}</group>)}
			{(sansHaut ? [] : [2, 50]).map((x) => <group key={x}>{M(boite(47.4, 66, 32), R.meuble, [x, 113, FOND + 17], 'h')}{M(new THREE.CapsuleGeometry(0.7, 12, 6, 16), R.laiton, [x + 18, 86, FOND + 34.5], 'g')}</group>)}
			<mesh material={R.led} position={[26, 79.2, FOND + 24]}><boxGeometry args={[92, 0.8, 2.4]} /></mesh>
			{/* frigo */}
			{M(boite(62, 176, 62, 4), R.frigo, [136, SOL + 90, FOND + 33], 'fr')}{M(boite(60, 0.8, 1), R.noir, [136, 44, FOND + 64], 'fj')}{M(new THREE.CapsuleGeometry(1.2, 26, 8, 16), R.chrome, [112, 66, FOND + 67.5], 'fp')}
			{/* fenêtre */}
			<mesh material={R.nuit} position={[-86, 74, FOND + 1]}><planeGeometry args={[78, 100]} /></mesh>
			{[-1, 1].map((s) => M(boite(5, 106, 6), R.blanc, [-86 + s * 40, 74, FOND + 3], `v${s}`))}{[24, 124].map((y) => M(boite(86, 5, y < 50 ? 12 : 6), R.blanc, [-86, y, FOND + 4], `w${y}`))}{M(boite(4, 100, 4), R.blanc, [-86, 74, FOND + 3], 'mi')}{M(boite(80, 3, 4), R.blanc, [-86, 90, FOND + 3], 'tr')}
			<mesh material={R.verre} position={[-86, 74, FOND + 3]}><planeGeometry args={[78, 100]} /></mesh>
			{pose(obj.plante, [-108, 26.5, FOND + 9], 80, 0.4)}{pose(obj.marmite, [-34, PLAN, FOND + 30], 100, 0.8)}{pose(obj.planche, [76, PLAN + 0.5, FOND + 12], 90, 0.2)}{pose(obj.cruche, [-78, PLAN, FOND + 26], 90, 1)}
			{[70, 80, 90].map((x, i) => <group key={x} position={[x, PLAN, FOND + 14 + 2 * i]} scale={[1, 1 + 0.25 * i, 1]}>{M(R.bocal, [R.jaune, R.rouge, R.vert][i], [0, 0, 0], 'b')}{M(new THREE.CylinderGeometry(4.1, 4.1, 1.6, 32), R.laiton, [0, 11, 0], 'c')}</group>)}
			{/* table, suspension */}{sansTable ? null : <>
			{M(boite(100, 3.6, 78, 1.2), R.table, [0, -1.8, 2], 'ta')}{[[-44, -30], [44, -30], [-44, 34], [44, 34]].map(([x, z], i) => M(new THREE.CylinderGeometry(2.4, 1.6, 70, 20), R.table, [x, -38.6, z], `p${i}`))}
			<group position={[10, 98, 12]}>{M(R.abat, R.abatM, [0, 0, 0], 'a')}<mesh material={R.ampoule} position-y={4}><sphereGeometry args={[4, 24, 16]} /></mesh><mesh material={R.noir} position-y={48}><cylinderGeometry args={[0.35, 0.35, 66, 8]} /></mesh></group>
			{pose(obj.chaise, [0, SOL, -58], 100, 0)}
			{/* sac de cours posé par terre */}
			<group position={[-80, SOL, -56]} rotation={[-0.10, 0.35, 0.05]} scale={1.15}>
				{M(boite(32, 42, 17, 6), R.sac, [0, 21, 0], 's')}{M(boite(25, 20, 6, 3), R.sac2, [0, 13, 10], 'po')}{M(boite(22, 1, 0.8, 0.3), R.laiton, [0, 21, 13], 'z')}{M(boite(29, 1, 1, 0.4), R.laiton, [0, 34, 8.4], 'z2')}
				{M(new THREE.TorusGeometry(4.5, 0.9, 10, 32, Math.PI), R.sac2, [0, 41, -4], 'an')}{[-1, 1].map((s) => M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[s * 7, 39, -7], [s * 9, 30, -15], [s * 11, 12, -14], [s * 12, 3, -7]].map((p) => new THREE.Vector3(...(p as V3)))), 24, 1.3, 8), R.sac2, [0, 0, 0], `b${s}`))}
				{M(boite(20, 27, 2.4, 0.4), R.rouge, [2, 33, -2], 'c1', [0, 0, 0.06])}{M(boite(19, 27, 1.6, 0.4), R.blanc, [1, 34, 1.2], 'c2', [0, 0, -0.04])}
			</group>
			</>}
			{/* lumières : suspension (ombres), réglette, fenêtre */}
			<spotLight color={new THREE.Color(1, 0.80, 0.56)} intensity={17000} position={[26, 120, 78]} target-position={[0, 0, -12]} angle={0.95} penumbra={0.6} decay={2} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.5} shadow-radius={5} shadow-camera-near={20} shadow-camera-far={420} />
			<pointLight color={new THREE.Color(1, 0.78, 0.50)} intensity={3600} position={[26, 72, FOND + 34]} decay={2} /><pointLight color={new THREE.Color(1, 0.80, 0.58)} intensity={3600} position={[-40, 120, 10]} decay={2} /><directionalLight color={new THREE.Color(0.50, 0.66, 1)} intensity={0.7} position={[-86, 90, -150]} />
		</>
	);
};
