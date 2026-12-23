import {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {bruit2, hasard, lisse} from '../monde/bruit';

const LX = 4.4, LY = 5, LZ = 4.2; // corps ; 1 unité = 0,6 m environ
type V3 = [number, number, number];

/** Panneau d'isolant : feuille dorée gonflée, froissée, cousue sur ses bords. */
const matelas = (w: number, h: number, graine: number) => {
	const g = new THREE.PlaneGeometry(w, h, 64, Math.round((64 * h) / w)), P = g.attributes.position, U = g.attributes.uv;
	for (let i = 0; i < P.count; i++) {
		const x = P.getX(i), y = P.getY(i), b = Math.min(w / 2 - Math.abs(x), h / 2 - Math.abs(y));
		// points d'attache réguliers : la feuille se creuse autour
		const ax = (x / 1.1 - Math.round(x / 1.1)) * 1.1, ay = (y / 1.1 - Math.round(y / 1.1)) * 1.1, creux = Math.exp(-(ax * ax + ay * ay) / 0.05);
		P.setZ(i, 0.075 + lisse(0, 0.28, b) * (0.07 + 0.10 * bruit2(x * 1.5 + graine * 9, y * 1.5) + 0.05 * bruit2(x * 4.2, y * 4.2 + graine * 5)) - 0.05 * creux * lisse(0, 0.2, b));
		U.setXY(i, x / 2.3 + graine * 0.37, y / 2.3 + graine * 0.61);
	}
	g.computeVertexNormals(); return g;
};
const Panneau: React.FC<{w: number; h: number; graine: number; M: Mat; position: V3; rotation?: V3}> = ({w, h, graine, M, position, rotation = [0, 0, 0]}) => {
	const G = useMemo(() => ({f: matelas(w - 0.02, h - 0.02, graine), d: new RoundedBoxGeometry(w - 0.02, h - 0.02, 0.09, 3, 0.035),
		b: new RoundedBoxGeometry(1, 1, 1, 1, 0.02), r: new THREE.CylinderGeometry(0.035, 0.04, 0.03, 12).rotateX(Math.PI / 2)}), [w, h]);
	const riv: V3[] = [];
	for (let x = -w / 2 + 0.16; x < w / 2 - 0.1; x += (w - 0.32) / Math.round(w / 0.55)) [-1, 1].forEach((s) => riv.push([x, s * (h / 2 - 0.07), 0.105]));
	for (let y = -h / 2 + 0.6; y < h / 2 - 0.5; y += (h - 1.2) / Math.round(h / 0.6)) [-1, 1].forEach((s) => riv.push([s * (w / 2 - 0.07), y, 0.105]));
	return (
		<group position={position} rotation={rotation}>
			<mesh geometry={G.d} material={M.argent} position-z={0.03} castShadow receiveShadow />
			<mesh geometry={G.f} material={M.or} castShadow receiveShadow />
			{[-1, 1].map((s) => <mesh key={s} geometry={G.b} material={M.bande} position={[0, s * (h / 2 - 0.07), 0.085]} scale={[w - 0.04, 0.13, 0.03]} castShadow receiveShadow />)}
			{[-1, 1].map((s) => <mesh key={`v${s}`} geometry={G.b} material={M.bande} position={[s * (w / 2 - 0.07), 0, 0.083]} scale={[0.13, h - 0.04, 0.03]} castShadow receiveShadow />)}
			{riv.map((p, i) => <mesh key={i} geometry={G.r} material={M.alu} position={p} />)}
		</group>
	);
};
type Mat = ReturnType<typeof matieres>;
const matieres = (froisse: THREE.Texture) => {
	const pan = (() => {
		const c = document.createElement('canvas'); c.width = 1024; c.height = 768; const x = c.getContext('2d')!, al = hasard(8), nx = 12, ny = 8, w = 1024 / nx, h = 768 / ny;
		x.fillStyle = '#b9bcc2'; x.fillRect(0, 0, 1024, 768);
		for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
			const k = al(), g = x.createLinearGradient(i * w, j * h, (i + 1) * w, (j + 1) * h); g.addColorStop(0, `rgb(${16 + k * 8},${26 + k * 12},${72 + k * 26})`); g.addColorStop(1, `rgb(${8 + k * 6},${14 + k * 8},${46 + k * 18})`);
			x.fillStyle = g; const m = 2.4, q = 9; x.beginPath(); x.moveTo(i * w + m + q, j * h + m); x.lineTo((i + 1) * w - m - q, j * h + m); x.lineTo((i + 1) * w - m, j * h + m + q); x.lineTo((i + 1) * w - m, (j + 1) * h - m - q); x.lineTo((i + 1) * w - m - q, (j + 1) * h - m); x.lineTo(i * w + m + q, (j + 1) * h - m); x.lineTo(i * w + m, (j + 1) * h - m - q); x.lineTo(i * w + m, j * h + m + q); x.fill();
			x.fillStyle = 'rgba(190,205,235,.42)'; for (let l = 1; l < 12; l++) x.fillRect(i * w + m, j * h + (l * h) / 12, w - 2 * m, 0.9); x.fillStyle = 'rgba(215,222,235,.8)'; [0.33, 0.67].forEach((l) => x.fillRect(i * w + l * w - 1.4, j * h + m, 2.8, h - 2 * m));
		}
		const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t;
	})();
	const brosse = (() => {
		const n = 512, d = new Uint8Array(n * 16 * 4), al = hasard(2); for (let j = 0; j < 16; j++) for (let i = 0; i < n; i++) { const v = 120 + al() * 110; d.set([v, v, v, 255], (j * n + i) * 4); }
		const t = new THREE.DataTexture(d, 16, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 16; t.needsUpdate = true; return t;
	})();
	const nid = (() => { // plaque alvéolée
		const c = document.createElement('canvas'); c.width = 128; c.height = 222; const x = c.getContext('2d')!; x.fillStyle = '#888'; x.fillRect(0, 0, 128, 222); x.fillStyle = '#1c1c1c';
		const hex = (a: number, b: number) => { x.beginPath(); for (let k = 0; k < 6; k++) x.lineTo(a + 56 * Math.sin((k * Math.PI) / 3), b + 56 * Math.cos((k * Math.PI) / 3)); x.fill(); };
		[[0, 0], [128, 0], [64, 111], [0, 222], [128, 222]].forEach(([a, b]) => hex(a, b)); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 1.8); t.anisotropy = 8; return t;
	})();
	const P = (o: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(o);
	const M = {
		or: P({color: new THREE.Color(1.0, 0.60, 0.17), metalness: 1, roughness: 0.24, normalMap: froisse, normalScale: new THREE.Vector2(0.95, 0.95), side: THREE.DoubleSide}),
		bande: P({color: new THREE.Color(0.95, 0.52, 0.13), metalness: 0.9, roughness: 0.38, normalMap: froisse, normalScale: new THREE.Vector2(0.3, 0.3)}),
		argent: P({color: 0xd5d8dc, metalness: 1, roughness: 0.3, normalMap: froisse, normalScale: new THREE.Vector2(0.35, 0.35)}),
		alu: P({color: 0xb9bec4, metalness: 0.85, roughness: 0.36}), nid: P({color: 0xaab0b6, metalness: 0.7, roughness: 0.45, map: nid, bumpMap: nid, bumpScale: 1.5, side: THREE.DoubleSide}),
		brosse: P({color: 0xd9dbde, metalness: 1, roughness: 0.42, roughnessMap: brosse, bumpMap: brosse, bumpScale: 0.35}),
		gris: P({color: 0x9aa1a8, metalness: 0.15, roughness: 0.5}), clair: P({color: 0xd4d6d6, roughness: 0.55, clearcoat: 0.3}), noir: P({side: THREE.DoubleSide, color: 0x17191c, roughness: 0.5, metalness: 0.3}),
		vert: P({color: new THREE.Color(0.03, 0.16, 0.11), roughness: 0.45, clearcoat: 0.5}), pan: P({map: pan, roughness: 0.22, metalness: 0.25, clearcoat: 1, clearcoatRoughness: 0.06}),
		dos: P({color: 0x2a2c30, roughness: 0.6}), cuivre: P({color: new THREE.Color(0.9, 0.42, 0.2), metalness: 1, roughness: 0.3}),
		cR: P({color: new THREE.Color(0.75, 0.10, 0.04), roughness: 0.4, clearcoat: 0.6}), cB: P({color: new THREE.Color(0.75, 0.74, 0.7), roughness: 0.4, clearcoat: 0.6}), cN: P({color: 0x14161a, roughness: 0.4, clearcoat: 0.6}), cJ: P({color: new THREE.Color(0.85, 0.5, 0.04), roughness: 0.4, clearcoat: 0.6}),
	};
	// l'or garde sa teinte même en vue rasante
	[M.or, M.bande].forEach((m) => { m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularF90=.25; material.specularColor*=mix(vec3(1.),vec3(1.06,.92,.62),.7);'); }; });
	return M;
};

/** Satellite de navigation générique (aucune marque). `ouvre` 0→1 : les panneaux dorés se détachent. Antennes vers −Y (la Terre). */
export const Satellite: React.FC<{froisse: THREE.Texture; ouvre?: number; ailes?: number}> = ({froisse, ouvre = 0, ailes = 0.5}) => {
	const M = useMemo(() => matieres(froisse), [froisse]);
	const G = useMemo(() => {
		const tube = (p: V3[], r = 0.07) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(...q))), 60, r, 12);
		const helice = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(new Array(90).fill(0).map((_, i) => { const a = (i / 89) * Math.PI * 2 * 5; return new THREE.Vector3(Math.cos(a) * 0.235, -0.1 - (i / 89) * 1.15, Math.sin(a) * 0.235); })), 240, 0.02, 6);
		const bras: [V3, V3][] = [], x = LX / 2 - 0.09, y = LY / 2 - 0.09, z = LZ / 2 - 0.09;
		[-1, 1].forEach((a) => [-1, 1].forEach((b) => { bras.push([[0, a * y, b * z], [LX - 0.1, 0.17, 0.17]], [[a * x, 0, b * z], [0.17, LY - 0.1, 0.17]], [[a * x, b * y, 0], [0.17, 0.17, LZ - 0.1]]); }));
		return {bras: bras.map(([p, s]) => ({p, g: new RoundedBoxGeometry(...s, 2, 0.03)})), helice,
			corne: new THREE.LatheGeometry([[0.0, -1.36], [0.14, -1.34], [0.21, -1.26], [0.225, -1.1], [0.225, -0.1], [0.3, -0.04], [0.3, 0]].map(([r, h]) => new THREE.Vector2(r, h)), 32),
			tuyere: new THREE.LatheGeometry([[0.12, 0], [0.13, 0.12], [0.22, 0.32], [0.34, 0.62], [0.36, 0.62], [0.24, 0.3], [0.15, 0.1], [0.15, 0]].map(([r, h]) => new THREE.Vector2(r, h)), 40),
			horloge: new THREE.LatheGeometry([[0, -1.25], [1.02, -1.25], [1.08, -1.2], [1.08, -1.04], [1.02, -1.0], [0.9, -1.0], [0.9, -0.36], [0.94, -0.33], [0.94, -0.24], [0.9, -0.21], [0.9, 0.5], [0.94, 0.53], [0.94, 0.62], [0.9, 0.65], [0.9, 1.0], [1.02, 1.0], [1.08, 1.04], [1.08, 1.2], [1.02, 1.25], [0.55, 1.25], [0.52, 1.42], [0, 1.42]].map(([r, h]) => new THREE.Vector2(r, h)), 96),
			boite: new RoundedBoxGeometry(1, 1, 1, 3, 0.03), vis: new THREE.CylinderGeometry(0.05, 0.05, 0.06, 6), prise: new THREE.CylinderGeometry(0.11, 0.13, 0.2, 20),
			cables: [
				{g: tube([[0.45, -1.1, 1.35], [0.5, -1.5, 1.62], [0.95, -1.75, 1.6], [1.15, -2.05, 1.3], [1.1, -2.42, 1.15]], 0.075), m: 'cR' as const},
				{g: tube([[0.15, -1.1, 1.45], [0.12, -1.55, 1.75], [0.3, -1.95, 1.72], [0.42, -2.42, 1.5]], 0.075), m: 'cJ' as const},
				{g: tube([[-0.2, -1.1, 1.45], [-0.3, -1.6, 1.8], [-0.6, -1.9, 1.7], [-0.5, -2.42, 1.5]], 0.075), m: 'cB' as const},
				{g: tube([[-0.5, -1.1, 1.3], [-0.8, -1.5, 1.6], [-1.3, -1.8, 1.5], [-1.25, -2.42, 1.2]], 0.075), m: 'cN' as const},
				{g: tube([[0.3, 1.5, 0.5], [0.5, 1.95, 0.6], [1.2, 1.9, 0.4], [1.62, 1.4, 0.3]], 0.055), m: 'cB' as const}, {g: tube([[-0.3, 1.5, 0.5], [-0.6, 2.0, 0.5], [-1.3, 1.85, 0.2], [-1.62, 1.3, 0.2]], 0.055), m: 'cR' as const},
			]};
	}, []);
	const o = ouvre, cor: [number, number][] = [];
	for (let i = 0; i < 8; i++) cor.push([Math.cos((i / 8) * 6.283 + 0.39) * 1.5, Math.sin((i / 8) * 6.283 + 0.39) * 1.42]);
	for (let i = 0; i < 4; i++) cor.push([Math.cos((i / 4) * 6.283) * 0.62, Math.sin((i / 4) * 6.283) * 0.62]);
	const dm = LY / 2;
	return (
		<group>
			{/* isolant doré */}
			<Panneau w={LX} h={LY} graine={1} M={M} position={[-1.1 * o, 0.5 * o, LZ / 2 + 4.6 * o]} rotation={[-0.35 * o, -0.75 * o, 0.12 * o]} />
			<Panneau w={LX} h={LY} graine={2} M={M} position={[0, 0.6 * o, -LZ / 2 - 3.4 * o]} rotation={[0.1 * o, Math.PI, 0]} />
			<Panneau w={LX} h={LZ} graine={3} M={M} position={[0.4 * o, LY / 2 + 2.1 * o, -0.6 * o]} rotation={[-Math.PI / 2 + 0.28 * o, 0, 0.1 * o]} />
			{[-1, 1].map((s) => [-1, 1].map((v) => (
				<Panneau key={`${s}${v}`} w={LZ} h={dm} graine={4 + s + v * 2} M={M} position={[s * (LX / 2 + 0.95 * o), v * (dm / 2 + 1.25 * o), -0.3 * o]} rotation={[0, (s * Math.PI) / 2, s * v * 0.16 * o]} />
			)))}
			{/* structure et intérieur */}
			{G.bras.map((b, i) => <mesh key={i} geometry={b.g} material={M.alu} position={b.p} castShadow receiveShadow />)}
			{o > 0.001 ? <>
				<mesh geometry={G.boite} material={M.nid} position={[0, 0, -1.75]} scale={[LX - 0.3, LY - 0.3, 0.09]} castShadow receiveShadow />
				<mesh geometry={G.boite} material={M.nid} position={[0, -1.0, 0]} scale={[LX - 0.3, 0.09, LZ - 0.4]} castShadow receiveShadow />
				<group position={[0, 0.32, 0.55]}>
					<mesh geometry={G.horloge} material={M.brosse} castShadow receiveShadow />
					{new Array(16).fill(0).map((_, i) => { const a = (i / 16) * 6.283; return <group key={i}><mesh geometry={G.vis} material={M.alu} position={[Math.cos(a) * 0.98, 1.27, Math.sin(a) * 0.98]} /></group>; })}
					<mesh geometry={G.prise} material={M.cuivre} position={[0.3, 1.5, 0]} castShadow /><mesh geometry={G.prise} material={M.cuivre} position={[-0.3, 1.5, 0]} castShadow />
					<mesh geometry={G.boite} material={M.noir} position={[0, 0.12, 0.9]} scale={[0.62, 0.42, 0.12]} castShadow />
					<mesh position={[-0.16, 0.12, 0.968]}><circleGeometry args={[0.055, 24]} /><meshBasicMaterial color={new THREE.Color(0.1, 2.2, 0.5)} /></mesh>
				</group>
				{([[-1.62, 0.7, -0.4, 0.75, 1.1, 1.2, 'gris'], [-1.62, -0.35, -0.4, 0.75, 0.75, 1.2, 'noir'], [1.62, 0.9, -0.3, 0.75, 0.85, 1.4, 'noir'], [1.62, -0.15, -0.3, 0.75, 1.0, 1.4, 'gris'], [0, 1.9, -1.2, 1.7, 0.5, 0.8, 'vert'], [-1.0, -1.75, -0.7, 1.2, 0.8, 1.0, 'gris'], [0.8, -1.7, -0.8, 1.4, 0.7, 0.9, 'vert']] as [number, number, number, number, number, number, 'gris' | 'noir' | 'vert'][]).map(([x, y, z, a, b, c, m], i) => (
					<group key={i} position={[x, y, z]}><mesh geometry={G.boite} material={M[m]} scale={[a, b, c]} castShadow receiveShadow />
						{[-0.3, 0, 0.3].map((k) => <mesh key={k} geometry={G.boite} material={M.alu} position={[0, k * b, c / 2 + 0.02]} scale={[a * 0.86, 0.05, 0.05]} castShadow />)}</group>
				))}
				{G.cables.map((c, i) => <mesh key={i} geometry={c.g} material={M[c.m]} castShadow receiveShadow />)}
				{[[1.1, 1.15], [0.42, 1.5], [-0.5, 1.5], [-1.25, 1.2]].map(([x, z]) => <mesh key={x} geometry={G.prise} material={M.cuivre} position={[x, -2.38, z]} castShadow />)}
			</> : null}
			{/* plateau d'antennes, tourné vers la Terre */}
			<mesh geometry={G.boite} material={M.clair} position={[0, -LY / 2 - 0.1, 0]} scale={[LX + 0.1, 0.2, LZ + 0.1]} castShadow receiveShadow />
			{cor.map(([x, z], i) => <group key={i} position={[x, -LY / 2 - 0.2, z]}><mesh geometry={G.corne} material={M.gris} castShadow receiveShadow /><mesh geometry={G.helice} material={M.alu} /></group>)}
			{/* dessus : tuyère, viseurs, petite antenne ; suit le panneau du haut */}
			<group position={[0.4 * o, LY / 2 + 0.14 + 2.1 * o, -0.6 * o]} rotation-x={0.28 * o}>
				<mesh geometry={G.tuyere} material={M.noir} castShadow receiveShadow />
				{[[1.3, 1.1, 0.25], [1.3, 0.4, -0.2]].map(([x, z, r]) => <group key={z} position={[x, 0.3, z]} rotation-z={-0.5 + r}><mesh material={M.noir} castShadow><cylinderGeometry args={[0.24, 0.18, 0.62, 28, 1, true]} /></mesh><mesh material={M.gris} position-y={-0.2}><cylinderGeometry args={[0.2, 0.2, 0.3, 28]} /></mesh></group>)}
				<mesh material={M.clair} position={[-1.4, 0.55, 1.1]} castShadow><cylinderGeometry args={[0.035, 0.05, 1.1, 12]} /></mesh><mesh material={M.gris} position={[-1.4, 1.15, 1.1]} castShadow><sphereGeometry args={[0.13, 20, 14]} /></mesh>
			</group>
			{/* ailes solaires */}
			{[-1, 1].map((s) => (
				<group key={s} position={[s * (LX / 2 + 0.05), 0, 0]} scale-x={s} rotation-x={ailes}>
					<mesh material={M.alu} position-x={0.35} rotation-z={Math.PI / 2} castShadow><cylinderGeometry args={[0.24, 0.3, 0.55, 28]} /></mesh>
					<mesh material={M.gris} position-x={0.95} rotation-z={Math.PI / 2} castShadow><cylinderGeometry args={[0.09, 0.09, 1.1, 16]} /></mesh>
					{[-1, 1].map((v) => <mesh key={v} material={M.gris} position={[1.95, v * 0.62, 0]} rotation-z={Math.PI / 2 + v * 0.86} castShadow><cylinderGeometry args={[0.055, 0.055, 1.85, 12]} /></mesh>)}
					{[0, 1, 2].map((k) => (
						<group key={k} position-x={2.6 + 1.95 + k * 4.02}>
							<mesh geometry={G.boite} material={M.dos} scale={[3.9, 3.1, 0.09]} castShadow receiveShadow />
							<mesh material={M.pan} position-z={0.05} receiveShadow><planeGeometry args={[3.78, 2.98]} /></mesh>
							{[-1, 1].map((v) => <mesh key={v} geometry={G.boite} material={M.alu} position={[0, v * 1.53, 0.02]} scale={[3.92, 0.07, 0.15]} castShadow />)}
							{[-1, 1].map((v) => <mesh key={`x${v}`} geometry={G.boite} material={M.alu} position={[v * 1.93, 0, 0.02]} scale={[0.07, 3.1, 0.15]} castShadow />)}
							{k < 2 ? [-0.9, 0.9].map((v) => <mesh key={v} material={M.alu} position={[2.01, v, 0]} castShadow><cylinderGeometry args={[0.07, 0.07, 0.34, 16]} /></mesh>) : null}
						</group>
					))}
				</group>
			))}
		</group>
	);
};
