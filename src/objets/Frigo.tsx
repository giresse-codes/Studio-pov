import {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {CircuitVerre} from './CircuitVerre';
import {matierePerle} from './perles';
import {COMP, FRIGO, RANGS_EVAP, tubeCircuit, Z_COND, Z_EVAP} from './circuit';

type V3 = [number, number, number];
const {W, H, D, ep} = FRIGO;
export const ETAGERES = [5.0, 8.35, 11.7];
/** Fenêtre découpée dans la paroi du fond pour montrer le tuyau. */
export const FENETRE = {x: 2.35, y0: 9.25, y1: 11.05};
const lathe = (p: number[][], n = 48) => new THREE.LatheGeometry(p.map(([a, b]) => new THREE.Vector2(a, b)), n);
const etiquetteYaourt = (teinte: string, fruit: string, sorte: number) => {
	const c = document.createElement('canvas'); c.width = 1024; c.height = 352; const x = c.getContext('2d')!;
	x.fillStyle = '#f7f4ec'; x.fillRect(0, 0, 1024, 352); x.fillStyle = teinte; x.beginPath(); x.moveTo(0, 352); for (let i = 0; i <= 64; i++) x.lineTo(i * 16, 250 + 24 * Math.sin((i / 64) * Math.PI * 8)); x.lineTo(1024, 352); x.fill();
	const rond = (u: number, v: number, r: number, c: string) => { const g = x.createRadialGradient(u - r * 0.3, v - r * 0.35, r * 0.1, u, v, r); g.addColorStop(0, '#fff8'); g.addColorStop(0.25, c); g.addColorStop(1, c); x.fillStyle = c; x.beginPath(); x.arc(u, v, r, 0, 7); x.fill(); x.fillStyle = g; x.fill(); };
	const feuille = (u: number, v: number, a: number) => { x.fillStyle = '#4c8f3a'; x.beginPath(); x.ellipse(u, v, 8, 20, a, 0, 7); x.fill(); };
	for (let k = 0; k < 4; k++) { const u = 128 + k * 256, v = 138;
		if (sorte === 0) { x.fillStyle = fruit; x.beginPath(); x.moveTo(u, v + 58); x.bezierCurveTo(u - 70, v + 10, u - 52, v - 44, u, v - 30); x.bezierCurveTo(u + 52, v - 44, u + 70, v + 10, u, v + 58); x.fill();
			x.fillStyle = '#f7dca0'; for (const [a, b] of [[-22, -8], [0, -12], [22, -8], [-12, 10], [12, 10], [0, 30]]) { x.beginPath(); x.ellipse(u + a, v + b, 3, 5, 0, 0, 7); x.fill(); } for (let j = -2; j <= 2; j++) feuille(u + j * 11, v - 36, j * 0.5); }
		else if (sorte === 1) { feuille(u + 34, v - 34, 0.9); feuille(u - 34, v - 34, -0.9); for (const [a, b] of [[-27, 6], [27, 6], [0, -22], [0, 34]]) { rond(u + a, v + b, 27, fruit); x.fillStyle = '#23265f'; x.beginPath(); x.arc(u + a, v + b - 6, 7, 0, 7); x.fill(); } }
		else { feuille(u + 16, v - 50, 0.8); rond(u, v + 6, 48, fruit); x.strokeStyle = '#b8651a'; x.lineWidth = 4; x.beginPath(); x.arc(u + 46, v, 52, 2.4, 3.9); x.stroke(); } }
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t;
};

export type EtatFrigo = {/** porte 0→1 */ porte?: number; /** parois écartées 0→1 */ eclate?: number; /** lumière intérieure (suit la porte par défaut) */ lampe?: number; /** paroi du fond découpée */ coupe?: boolean; /** vue de l'intérieur : la porte s'efface */ fluide?: number; t?: number; /** compresseur remplacé par sa version en coupe */ ouvreComp?: boolean; /** retire le flanc +x : vue de profil */ profil?: boolean; /** retire la paroi arrière et rend le tuyau transparent */ verre?: boolean; givre?: number};
export const Frigo: React.FC<EtatFrigo> = ({porte = 0, eclate = 0, lampe, coupe = false, t = 0, ouvreComp = false, profil = false, verre = false, givre = 0}) => {
	const R = useMemo(() => {
		const P = (o: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(o), vus = new Map<string, THREE.BufferGeometry>();
		const fond = (trou: boolean) => { const s = new THREE.Shape(), a = W / 2 - ep, y0 = 3.5, y1 = H - 0.6, r = 0.25; s.moveTo(-a, y0); s.lineTo(a, y0); s.lineTo(a, y1); s.lineTo(-a, y1); s.closePath();
			if (trou) { const h = new THREE.Path(), {x, y0: b, y1: c} = FENETRE; h.moveTo(-x + r, b); h.lineTo(x - r, b); h.quadraticCurveTo(x, b, x, b + r); h.lineTo(x, c - r); h.quadraticCurveTo(x, c, x - r, c); h.lineTo(-x + r, c); h.quadraticCurveTo(-x, c, -x, c - r); h.lineTo(-x, b + r); h.quadraticCurveTo(-x, b, -x + r, b); s.holes.push(h); }
			return new THREE.ExtrudeGeometry(s, {depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 12}); };
		return {
			B: (x: number, y: number, z: number, r = 0.08) => { const k = [x, y, z, r].join(); if (!vus.has(k)) vus.set(k, new RoundedBoxGeometry(x, y, z, 4, Math.min(r, x / 2.1, y / 2.1, z / 2.1))); return vus.get(k)!; },
			fondPlein: fond(false), fondCoupe: fond(true), tube: tubeCircuit(), tubeComp: tubeCircuit((p) => p.distanceTo(new THREE.Vector3(...COMP)) < 1.16), tubeCoupe: tubeCircuit((p, n) => n === 'evap' && Math.abs(p.x) < FENETRE.x - 0.12 && p.y > FENETRE.y0 && p.y < FENETRE.y1),
			coque: P({color: new THREE.Color(0.80, 0.77, 0.69), roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.07}), joint: P({color: new THREE.Color(0.25, 0.26, 0.27), roughness: 0.75}),
			dedans: P({color: new THREE.Color(0.74, 0.86, 0.95), roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.2, emissive: new THREE.Color(0.55, 0.78, 1), emissiveIntensity: 0}), lampe: new THREE.MeshBasicMaterial({color: 0xffffff}),
			mousse: P({color: new THREE.Color(0.95, 0.88, 0.68), roughness: 0.95}), chrome: P({color: 0xd9dbde, metalness: 1, roughness: 0.17}), noir: P({color: 0x101214, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.3}), fil: P({color: 0x0d0f11, roughness: 0.45, clearcoat: 0.4}),
			verre: P({color: 0xd6efef, roughness: 0.04, transparent: true, opacity: 0.40, clearcoat: 1, clearcoatRoughness: 0.03, depthWrite: false}), chant: P({color: new THREE.Color(0.22, 0.52, 0.46), roughness: 0.1, transparent: true, opacity: 0.75, clearcoat: 1}),
			cuivre: P({color: new THREE.Color(1.0, 0.50, 0.29), metalness: 1, roughness: 0.15, clearcoat: 0.6, clearcoatRoughness: 0.06, envMapIntensity: 2.6}),
			blanc: P({color: 0xf4f1e8, roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.15}), alu: P({color: 0xf4f6f8, metalness: 0.35, roughness: 0.3, side: THREE.DoubleSide}), tomate: P({color: new THREE.Color(0.66, 0.035, 0.018), roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08}), tige: P({color: new THREE.Color(0.08, 0.24, 0.035), roughness: 0.6}),
			eau: P({color: new THREE.Color(0.50, 0.80, 0.95), roughness: 0.03, transparent: true, opacity: 0.38, clearcoat: 1, clearcoatRoughness: 0.02, side: THREE.DoubleSide, depthWrite: false}), bleu: P({color: new THREE.Color(0.03, 0.20, 0.55), roughness: 0.4, clearcoat: 0.5}), salade: P({color: new THREE.Color(0.14, 0.38, 0.06), roughness: 0.55, clearcoat: 0.2}), oeuf: P({color: new THREE.Color(0.72, 0.46, 0.28), roughness: 0.55}),
			yaourts: [['#e58aa0', '#c8202c'], ['#8fa3dc', '#3a3f96'], ['#f0c06a', '#e08a1e']].map(([a, b], i) => P({map: etiquetteYaourt(a, b, i), roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.2})), aimants: [P({color: new THREE.Color(0.75, 0.05, 0.04), roughness: 0.3, clearcoat: 1}), P({color: new THREE.Color(0.02, 0.22, 0.50), roughness: 0.3, clearcoat: 1})],
			pot: lathe([[0.27, 0.02], [0.335, 0.68]]), fondPot: lathe([[0, 0], [0.25, 0], [0.27, 0.02]]), bord: lathe([[0.335, 0.66], [0.375, 0.665], [0.38, 0.69], [0.375, 0.715], [0.335, 0.72]]), opercule: lathe([[0.392, 0.70], [0.385, 0.728], [0.33, 0.738], [0.31, 0.726], [0, 0.726]]), languette: new THREE.BoxGeometry(0.2, 0.012, 0.22),
			bouteille: lathe([[0, 0], [0.36, 0], [0.42, 0.06], [0.42, 0.5], [0.39, 0.6], [0.42, 0.7], [0.42, 1.0], [0.39, 1.1], [0.42, 1.2], [0.42, 1.65], [0.36, 1.95], [0.19, 2.3], [0.16, 2.5], [0.16, 2.62]]), bouchon: lathe([[0, 2.86], [0.17, 2.86], [0.19, 2.83], [0.19, 2.6], [0.16, 2.6]]), laitue: (() => { const g = mergeVertices(new THREE.IcosahedronGeometry(1, 24).deleteAttribute('uv').deleteAttribute('normal')), Q = g.attributes.position; for (let i = 0; i < Q.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(Q, i), a = Math.atan2(v.z, v.x), k = 0.84 + 0.13 * Math.abs(Math.sin(a * 4 + 2 * Math.sin(v.y * 4))) + 0.05 * Math.sin(v.y * 19 + a * 11) * Math.sin(a * 17); Q.setXYZ(i, v.x * k, v.y * k * 0.8, v.z * k); } g.computeVertexNormals(); return g; })(),
			comp: lathe([...new Array(24).fill(0).map((_, i) => { const a = (i / 24) * Math.PI / 2; return [1.18 * Math.sin(a), -1.0 * Math.cos(a)]; }), [1.19, 0], [1.26, 0.02], [1.27, 0.06], [1.26, 0.10], [1.19, 0.12], ...new Array(25).fill(0).map((_, i) => { const a = (i / 24) * Math.PI / 2; return [1.18 * Math.cos(a), 0.12 + 1.08 * Math.sin(a)]; })], 96), tomateG: (() => { const g = new THREE.SphereGeometry(0.40, 40, 28), Q = g.attributes.position; for (let i = 0; i < Q.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(Q, i), a = Math.atan2(v.z, v.x), h = v.y / 0.4, l = 1 + 0.035 * Math.cos(a * 5) * Math.max(0, h); Q.setXYZ(i, v.x * l, v.y * 0.86 - 0.07 * Math.exp(-(v.x * v.x + v.z * v.z) / 0.012) * (h > 0 ? 1 : 0), v.z * l); } g.computeVertexNormals(); return g; })(),
		};
	}, []);
	const M = (g: THREE.BufferGeometry, m: THREE.Material, position: V3, k: string | number, rotation: V3 = [0, 0, 0], ombre = true, scale: number | V3 = 1) => <mesh key={k} geometry={g} material={m} position={position} rotation={rotation} scale={scale} castShadow={ombre} receiveShadow />;
	const lum = lampe ?? Math.min(1, porte * 4), e = eclate; R.dedans.emissiveIntensity = 0.07 * lum; R.lampe.color.setRGB(2.4 * lum + 0.25, 2.9 * lum + 0.25, 3.3 * lum + 0.25);
	const yaourt = (x: number, z: number, i: number, y = 0, tour = 0) => <group key={`y${i}${x}`} position={[x, y, z]} rotation-y={tour}>{M(R.pot, R.yaourts[i % 3], [0, 0, 0], 1)}{M(R.fondPot, R.blanc, [0, 0, 0], 2)}{M(R.bord, R.blanc, [0, 0, 0], 3)}{M(R.opercule, R.alu, [0, 0, 0], 4)}{M(R.languette, R.alu, [0, 0.715, 0.42], 5, [0.25, 0, 0])}</group>;
	const etagere = (y: number) => <group key={y}>{M(R.B(W - 2 * ep - 0.1, 0.09, D - 1.75, 0.03), R.verre, [0, y, 0.12], 'v', [0, 0, 0], false)}{M(R.B(W - 2 * ep - 0.1, 0.11, 0.07, 0.03), R.chant, [0, y, D / 2 - 0.75], 'c', [0, 0, 0], false)}</group>;
	const contenu = (
		<>
			{ETAGERES.map(etagere)}
			<group position={[0, ETAGERES[1] + 0.05, 0]}>{yaourt(-1.75, 0.9, 0, 0, 0.3)}{yaourt(-0.86, 1.15, 0, 0, -0.5)}{yaourt(-1.3, 0.05, 1, 0, 1)}{yaourt(0.05, 0.75, 1, 0, 0.4)}{yaourt(-0.4, 0.0, 2, 0, 0.2)}{[[1.35, 0.9], [2.1, 0.55], [1.55, -0.1]].map(([x, z], i) => <group key={i} position={[x, 0.33, z]} rotation-y={i * 2}>{M(R.tomateG, R.tomate, [0, 0, 0], 1)}{[0, 1, 2, 3, 4].map((k) => <mesh key={k} material={R.tige} position={[Math.cos(k * 1.257) * 0.11, 0.30, Math.sin(k * 1.257) * 0.11]} rotation={[0, -k * 1.257, -0.25]} scale={[1, 0.16, 0.34]} castShadow><sphereGeometry args={[0.12, 12, 8]} /></mesh>)}<mesh material={R.tige} position-y={0.36}><cylinderGeometry args={[0.022, 0.03, 0.14, 10]} /></mesh></group>)}</group>
			<group position={[0, ETAGERES[0] + 0.05, 0]}>{M(R.bouteille, R.eau, [-1.8, 0, 0.7], 'b', [0, 0, 0], false)}{M(R.bouchon, R.bleu, [-1.8, 0, 0.7], 'bc')}{M(R.laitue, R.salade, [0.1, 0.72, 0.3], 'l', [0, 0, 0], true, 0.92)}{M(R.B(1.7, 0.85, 1.4, 0.18), R.blanc, [1.75, 0.43, 0.3], 'bo')}{M(R.B(1.8, 0.14, 1.5, 0.06), R.bleu, [1.75, 0.92, 0.3], 'co')}</group>
			<group position={[0, ETAGERES[2] + 0.05, 0]}>{yaourt(1.9, 0.9, 2, 0, 0.4)}{yaourt(1.05, 1.2, 0, 0, -0.3)}{M(R.B(2.3, 0.35, 1.3, 0.1), R.blanc, [-1.25, 0.18, 0.4], 'oe')}{[0, 1, 2, 3].flatMap((i) => [0, 1].map((j) => <mesh key={`${i}${j}`} material={R.oeuf} position={[-2.05 + i * 0.53, 0.47, 0.12 + j * 0.55]} scale={[1, 1.28, 1]} castShadow><sphereGeometry args={[0.215, 24, 18]} /></mesh>))}</group>
		</>
	);
	return (
		<group>
			{/* coque : deux côtés, dessus, dessous ; le dos reste ouvert sur la grille */}
			{(profil ? [-1] : [-1, 1]).map((s) => <group key={s} position={[s * 4.3 * e, 0.4 * e, 0]} rotation-y={0}>{M(R.B(ep, H, D, 0.16), R.coque, [s * (W / 2 - ep / 2), H / 2 + 0.25, 0], 'c')}{M(R.B(0.08, H - 4.2, D - 1.0), R.dedans, [s * (W / 2 - ep - 0.05), H / 2 + 2, 0.35], 'i')}</group>)}
			<group position={[0, 2.6 * e, 0]} rotation-z={0.05 * e}>{M(R.B(W, ep, D, 0.16), R.coque, [0, H + 0.25 - ep / 2, 0], 'h')}{M(R.B(W - 1.1, 0.08, D - 1.1), R.dedans, [0, H - 0.32, 0.3], 'hi')}<mesh material={R.lampe} position={[0, H - 0.42, 0.8]}><boxGeometry args={[2.8, 0.1, 0.8]} /></mesh></group>
			<group position={[0, 0, 0]}>{M(R.B(W, 0.5, D, 0.16), R.coque, [0, 0.5, 0], 'b')}{[-1, 1].flatMap((s) => [-1, 1].map((q) => M(new THREE.CylinderGeometry(0.24, 0.2, 0.3, 24), R.noir, [s * 2.6, 0.15, q * 2.5], `p${s}${q}`)))}</group>
			{/* cuve intérieure et étagères */}
			<group position={[0, 0, 5.4 * e]}>
				{M(coupe ? R.fondCoupe : R.fondPlein, R.dedans, [0, 0, -1.95], 'f')}
				{M(R.B(W - 2 * ep, 0.35, 4.9, 0.1), R.dedans, [0, 3.45, 0.55], 'pl')}{e < 0.01 ? M(R.B(W - 2 * ep, 2.7, 0.3, 0.1), R.coque, [0, 2.0, 0.0], 'so') : null}
				{contenu}
			</group>
			{e < 0.01 && !verre ? M(R.B(W - 2 * ep, H - 4, 0.14), coupe ? R.mousse : R.coque, [0, H / 2 + 1.6, -2.62], 'dos') : null}
			{/* circuit */}
			{verre ? <CircuitVerre t={t} givre={givre} /> : <mesh geometry={ouvreComp ? R.tubeComp : coupe ? R.tubeCoupe : R.tube} material={R.cuivre} castShadow receiveShadow />}
			{new Array(19).fill(0).map((_, i) => <mesh key={i} material={R.fil} position={[-2.25 + i * 0.25, 10.5, Z_COND + (i % 2 ? 0.17 : -0.17)]} castShadow><cylinderGeometry args={[0.028, 0.028, 12.1, 8]} /></mesh>)}
			{ouvreComp ? null : M(R.comp, R.noir, COMP, 'co')}{M(R.B(2.6, 0.12, 1.5, 0.05), R.noir, [COMP[0], 0.72, COMP[2]], 'su')}{ouvreComp ? null : M(R.B(0.5, 0.6, 0.35, 0.08), R.noir, [COMP[0] + 0.3, 1.9, COMP[2] - 1.2], 'bt')}
			<mesh material={R.cuivre} position={[-2.95, 6.6, -3.93]} castShadow><capsuleGeometry args={[0.17, 0.9, 8, 24]} /></mesh>
			{/* porte, charnière à gauche */}
			<group position={[-W / 2, 0.25, D / 2 + 0.05 + 9.5 * e]} rotation-y={-porte * 1.92}>
				{M(R.B(W, H - 0.55, 0.75, 0.3), R.coque, [W / 2, H / 2 + 0.25, 0.5], 'po')}{M(R.B(W - 0.35, H - 0.95, 0.16, 0.06), R.joint, [W / 2, H / 2 + 0.25, 0.05], 'jo')}{M(R.B(W - 1.0, H - 1.7, 0.24, 0.1), R.dedans, [W / 2, H / 2 + 0.25, -0.03], 'di')}
				{[4.3, 8.8, 13.0].map((y) => <group key={y} position={[W / 2, y, -0.55]}>{M(R.B(W - 1.3, 0.12, 0.95, 0.05), R.dedans, [0, 0, 0], 1)}{M(R.B(W - 1.3, 0.85, 0.08, 0.03), R.verre, [0, 0.45, -0.46], 2, [0, 0, 0], false)}</group>)}
				<group position={[W / 2, 4.36, -0.55]}>{M(R.bouteille, R.eau, [-1.5, 0, 0], 'e', [0, 0, 0], false)}{M(R.bouchon, R.bleu, [-1.5, 0, 0], 'eb')}{M(R.bouteille, R.blanc, [-0.5, 0, 0], 'l')}{M(R.bouchon, R.aimants[0], [-0.5, 0, 0], 'lb')}</group><group position={[W / 2, 8.86, -0.55]}>{[-1.6, -0.75].map((x, i) => yaourt(x, 0, i))}{M(R.B(1.5, 0.7, 0.6, 0.1), R.yaourts[2], [1, 0.35, 0], 'be')}</group>
				{M(new THREE.CapsuleGeometry(0.17, 4.4, 10, 24), R.chrome, [W - 0.75, 10.6, 1.5], 'poi')}{[-1, 1].map((s) => M(new THREE.CylinderGeometry(0.13, 0.15, 0.62, 20), R.chrome, [W - 0.75, 10.6 + s * 1.9, 1.15], `t${s}`, [Math.PI / 2, 0, 0]))}
				<mesh material={R.aimants[0]} position={[1.5, 14.4, 0.95]} rotation-x={Math.PI / 2} castShadow><cylinderGeometry args={[0.32, 0.35, 0.16, 32]} /></mesh>{M(R.B(0.6, 0.6, 0.16, 0.07), R.aimants[1], [2.5, 13.7, 0.95], 'a2', [0, 0, 0.35])}
			</group>
			{lum > 0 ? <><pointLight position={[0, H - 1.2, 1.6 + 5.4 * e]} color={new THREE.Color(0.72, 0.88, 1)} intensity={95 * lum} distance={50} decay={2} castShadow={coupe || (lampe !== undefined && lum > 0)} shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} shadow-normalBias={0.03} shadow-radius={5} /><pointLight position={[0, 8, 2.3 + 5.4 * e]} color={new THREE.Color(0.72, 0.88, 1)} intensity={17 * lum} distance={40} decay={2} /></> : null}
		</group>
	);
};

/** Le tuyau de l'évaporateur ouvert en long : demi-coque de cuivre, liquide bleu qui bout, bulles. Dans le repère du frigo. */
export const TuyauOuvert: React.FC<{t: number; ebullition?: number}> = ({t, ebullition = 1}) => {
	const R = useMemo(() => ({
		coque: new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.95, 0.47, 0.27), metalness: 1, roughness: 0.2, side: THREE.DoubleSide}),
		liquide: new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.004, 0.10, 0.60), emissive: new THREE.Color(0.0, 0.05, 0.4), emissiveIntensity: 0.35, roughness: 0.35, transparent: true, opacity: 0.9, clearcoat: 0.5, clearcoatRoughness: 0.12}),
		bulle: matierePerle([0.62, 0.85, 1.0], 0.75, 0.10),
		im: null as THREE.InstancedMesh | null,
	}), []);
	const rangs = RANGS_EVAP.filter((y) => y > FENETRE.y0 && y < FENETRE.y1), L = 2 * (FENETRE.x - 0.12), N = 300;
	if (!R.im) { R.im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), R.bulle, N * rangs.length); R.im.frustumCulled = false; }
	const o = new THREE.Object3D(), h = (i: number, k: number) => { const x = Math.sin(i * 91.7 + k * 47.3) * 9731.7; return x - Math.floor(x); };
	rangs.forEach((y, j) => { const s = RANGS_EVAP.indexOf(y) % 2 ? -1 : 1; for (let i = 0; i < N; i++) { const u = (h(i, j) + t * (0.10 + 0.06 * h(i, 7))) % 1, m = (h(i, 9) + t * (0.9 + h(i, 5))) % 1, r = (0.012 + 0.055 * h(i, 3) ** 3) * ebullition * Math.min(1, m * 4); o.position.set(s * (u - 0.5) * L, y - 0.20 + 0.39 * m, Z_EVAP + 0.13 + 0.15 * h(i, 4)); o.scale.setScalar(Math.max(1e-4, r)); o.updateMatrix(); R.im!.setMatrixAt(j * N + i, o.matrix); } });
	R.im.instanceMatrix.needsUpdate = true;
	return <>{rangs.map((y) => <group key={y} position={[0, y, Z_EVAP]} rotation-z={Math.PI / 2}><mesh material={R.coque} castShadow receiveShadow><cylinderGeometry args={[0.29, 0.29, L, 48, 1, true, Math.PI * 0.30, Math.PI * 1.40]} /></mesh><mesh material={R.liquide}><cylinderGeometry args={[0.245, 0.245, L, 48]} /></mesh></group>)}<primitive object={R.im} /></>;
};
