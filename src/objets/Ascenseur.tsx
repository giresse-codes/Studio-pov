import {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type {Matiere} from '../lieux/Lieu';
import {avecRelief} from './Mains';
import {Cable, matCableDroit} from './Cable';
import {hasard} from './Billes';

type V3 = [number, number, number];
/** 1 unité = 10 cm. Cabine : sol intérieur à y=0 ; 13 x 11 x 23. Rails en x = ±RAIL, lame tournée vers la cabine. */
export const RAIL = 8.15, CAB = {x: 6.5, z: 5.5, h: 23}, BARRE = {x: 5.62, y: 9.0}, CABLES = [-2, -1.2, -0.4, 0.4, 1.2, 2], MACH = -5.0, LAME = 0.26;
const P = (o: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(o);
const vus = new Map<string, THREE.BufferGeometry>();
export const boite = (x: number, y: number, z: number, r = 0.06) => { const k = [x, y, z, r].join(); if (!vus.has(k)) vus.set(k, new RoundedBoxGeometry(x, y, z, 3, Math.min(r, x / 2.1, y / 2.1, z / 2.1))); return vus.get(k)!; };
export const inoxBrosse = (sens: 'y' | 'x' = 'y') => avecRelief(P({color: new THREE.Color(0.66, 0.64, 0.61), metalness: 1, roughness: 0.34, envMapIntensity: 1.2}), sens === 'y' ? 'return .6*n3(p*vec3(26.,.7,26.))+.4*n3(p*vec3(60.,1.6,60.));' : 'return .6*n3(p*vec3(.7,26.,26.))+.4*n3(p*vec3(1.6,60.,60.));', 0.0009, 'diffuseColor.rgb*=.955+.07*rl;', 'material.roughness+=.06*(rl-.5);', true);
/** Touches de la cabine, rangée par rangée ; la troisième est allumée (étage 3). */
const BOUTONS = ['5', '6', '3', '4', '1', '2', '0', '-1'];
export const useMatAsc = (parquet: Matiere, boutons = BOUTONS) => useMemo(() => {
	const sol = parquet.diff.clone(); sol.repeat.set(1.1, 0.95); sol.needsUpdate = true; const rel = parquet.relief.clone(); rel.repeat.copy(sol.repeat); rel.needsUpdate = true;
	const pastille = (texte: string, allume: boolean) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d')!; x.fillStyle = allume ? '#ffb057' : '#d9d5cc'; x.fillRect(0, 0, 128, 128); x.fillStyle = allume ? '#4a2203' : '#2b2e31'; x.font = '700 74px BarlowCondensedXB'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(texte, 64, 68); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return P({map: t, roughness: 0.35, clearcoat: 0.6, emissive: allume ? new THREE.Color(1, 0.45, 0.1) : new THREE.Color(0), emissiveMap: t, emissiveIntensity: allume ? 0.8 : 0}); };
	const ecran = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d')!; x.fillStyle = '#0b0c0e'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#ff9a3c'; x.font = '700 104px BarlowCondensedXB'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('3', 88, 70); x.beginPath(); x.moveTo(150, 44); x.lineTo(206, 44); x.lineTo(178, 92); x.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return P({map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 1.3, roughness: 0.15}); })();
	return {
		inox: inoxBrosse('y'), inoxH: inoxBrosse('x'), miroir: P({color: new THREE.Color(0.86, 0.87, 0.87), metalness: 1, roughness: 0.03, envMapIntensity: 1.1}), poli: P({color: new THREE.Color(0.80, 0.78, 0.75), metalness: 1, roughness: 0.14, envMapIntensity: 1.2}),
		sol: P({map: sol, normalMap: rel, roughness: 0.42, color: new THREE.Color(1.75, 1.62, 1.42), clearcoat: 0.35, clearcoatRoughness: 0.3}),
		verre: P({color: new THREE.Color(0.02, 0.03, 0.03), transparent: true, opacity: 0.06, roughness: 0.04, clearcoat: 0.35, clearcoatRoughness: 0.02, envMapIntensity: 0.25, depthWrite: false, side: THREE.DoubleSide}), tranche: P({color: new THREE.Color(0.30, 0.52, 0.48), roughness: 0.1, transparent: true, opacity: 0.75, clearcoat: 1}),
		peint: avecRelief(P({color: new THREE.Color(0.15, 0.19, 0.225), roughness: 0.46, metalness: 0.25, clearcoat: 0.25, clearcoatRoughness: 0.4}), 'return n3(p*9.);', 0.010, 'diffuseColor.rgb*=.86+.24*n3(vO*.8);', '', true),
		jaune: avecRelief(P({color: new THREE.Color(0.80, 0.30, 0.018), roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.25}), 'return .5*n3(p*7.)+.5*n3(p*20.);', 0.008, 'diffuseColor.rgb*=.86+.22*n3(vO*1.3);', '', true),
		fer: avecRelief(P({color: new THREE.Color(0.62, 0.61, 0.60), metalness: 1, roughness: 0.32}), 'return .7*n3(p*vec3(5.,1.6,5.))+.3*n3(p*vec3(14.,4.,14.));', 0.005, 'diffuseColor.rgb*=.80+.34*n3(vO*1.6);', '', true),
		rail: avecRelief(P({color: new THREE.Color(0.74, 0.73, 0.71), metalness: 1, roughness: 0.20, envMapIntensity: 1.35}), 'return .7*n3(p*vec3(30.,.5,30.))+.3*n3(p*vec3(70.,1.5,70.));', 0.0012, 'diffuseColor.rgb*=.92+.12*rl;', '', true),
		plafond: P({color: new THREE.Color(0.86, 0.84, 0.80), roughness: 0.5}), lampe: P({color: 0xffffff, emissive: new THREE.Color(1, 0.80, 0.55), emissiveIntensity: 3.2}), noir: P({color: 0x15181b, roughness: 0.5}), caoutchouc: P({color: 0x1b1c1e, roughness: 0.85}),
		fonte: avecRelief(P({color: new THREE.Color(0.115, 0.118, 0.125), roughness: 0.62, metalness: 0.55}), 'return .5*n3(p*6.)+.5*n3(p*15.);', 0.030, 'diffuseColor.rgb*=.8+.5*n3(vO*1.7);', '', true),
		boutons: boutons.map((b) => pastille(b, b === '3')), ecran, cable: matCableDroit(0.15), cordelette: matCableDroit(0.09), ressort: P({color: new THREE.Color(0.62, 0.10, 0.03), roughness: 0.4, clearcoat: 0.6}),
	};
}, [parquet, boutons]);
export type MatAsc = ReturnType<typeof useMatAsc>;
const M: React.FC<{g: THREE.BufferGeometry; m: THREE.Material; p?: V3; r?: V3; ombre?: boolean}> = ({g, m, p = [0, 0, 0], r = [0, 0, 0], ombre = true}) => <mesh geometry={g} material={m} position={p} rotation={r} castShadow={ombre} receiveShadow />;
const cyl = (a: number, b: number, h: number, n = 32) => { const k = `c${[a, b, h, n].join()}`; if (!vus.has(k)) vus.set(k, new THREE.CylinderGeometry(a, b, h, n)); return vus.get(k)!; };
const profil = (pts: [number, number][], prof: number, nom: string, biseau = 0.05) => { const k = `p${nom}`; if (!vus.has(k)) { const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), g = new THREE.ExtrudeGeometry(s, {depth: prof - 2 * biseau, bevelEnabled: biseau > 0, bevelSize: biseau, bevelThickness: biseau, bevelSegments: 2, curveSegments: 8}); g.translate(0, 0, -prof / 2 + biseau); vus.set(k, g); } return vus.get(k)!; };

/** Rail en T le long de y (côté s = ±1), avec ses attaches au mur. */
export const Rail: React.FC<{s: number; y0: number; y1: number; mur: number; m: MatAsc}> = ({s, y0, y1, mur, m}) => {
	const h = y1 - y0, c = (y0 + y1) / 2, att: number[] = []; for (let y = Math.ceil(y0 / 17) * 17 + 6; y < y1; y += 17) att.push(y);
	return (
		<group scale={[s, 1, 1]}>
			<M g={boite(1.35, h, LAME * 2, 0.05)} m={m.rail} p={[RAIL + 0.68, c, 0]} /><M g={boite(0.32, h, 2.5, 0.06)} m={m.rail} p={[RAIL + 1.45, c, 0]} />
			{att.map((y) => <group key={y} position={[0, y, 0]}><M g={boite(mur - RAIL - 1.6, 1.5, 0.3, 0.05)} m={m.peint} p={[(mur + RAIL + 1.6) / 2, 0, 1.7]} /><M g={boite(0.3, 1.5, 4.2, 0.05)} m={m.peint} p={[RAIL + 1.78, 0, 0]} /><M g={boite(0.3, 2.6, 4.6, 0.05)} m={m.peint} p={[mur - 0.15, 0, 0]} />{[-0.85, 0.85].map((z) => <M key={z} g={cyl(0.24, 0.24, 0.5, 6)} m={m.fer} p={[RAIL + 1.2, 0, z]} r={[0, 0, Math.PI / 2]} />)}</group>)}
		</group>
	);
};
/** Une paire de mâchoires (côté s) ; `serre` 0→1 : les coins montent et mordent la lame. Origine : milieu de la lame, sous la cabine. */
export const PENTE = 0.17, JEU = 0.24;
export const Machoire: React.FC<{s: number; serre: number; m: MatAsc}> = ({s, serre, m}) => {
	const h = (JEU / PENTE) * serre, joue: [number, number][] = [[1.62, -2.0], [2.55, -2.0], [2.7, -1.8], [2.7, 1.8], [2.5, 2.0], [1.62 - 4 * PENTE, 2.0]], b = LAME + JEU;
	const coin: [number, number][] = [[b, -1.35]]; for (let i = 0; i < 9; i++) { const y = -1.35 + i * 0.3; coin.push([b, y + 0.04], [b + 0.10, y + 0.17], [b, y + 0.30]); } coin.push([1.62 - (1.35 + 2.0) * PENTE - 0.02, 1.35], [1.62 - (-1.35 + 2.0) * PENTE - 0.02, -1.35]);
	return (
		<group position={[s * (RAIL + 0.62), MACH, 0]} scale={[s, 1, 1]}>
			{[1, -1].map((k) => <group key={k} rotation-y={k > 0 ? -Math.PI / 2 : Math.PI / 2}>
				<M g={profil(joue, 2.0, 'joue', 0.07)} m={m.jaune} />
				<group position={[-PENTE * h, h - 0.35, 0]}><M g={profil(coin, 1.5, 'coin', 0.02)} m={m.fer} /><M g={cyl(0.16, 0.16, 2.4, 16)} m={m.poli} p={[b + 0.55, -2.4, 0]} /><M g={cyl(0.30, 0.30, 0.3, 6)} m={m.fer} p={[b + 0.55, -3.5, 0]} /></group>
				{[-1.2, 0, 1.2].map((y) => <group key={y}><M g={cyl(0.27, 0.27, 0.22, 6)} m={m.poli} p={[2.2, y, 1.05]} r={[Math.PI / 2, 0, 0]} /><M g={cyl(0.27, 0.27, 0.22, 6)} m={m.poli} p={[2.2, y, -1.05]} r={[Math.PI / 2, 0, 0]} /></group>)}
			</group>)}
			{/* étrier qui soulève les deux coins ensemble */}
			<M g={boite(0.7, 0.32, 2.9, 0.08)} m={m.peint} p={[-0.55, h - 3.75, 0]} />
			{[1, -1].map((k) => <M key={k} g={boite(2.2, 0.55, 1.9, 0.1)} m={m.jaune} p={[0, 2.25, k * 1.7]} />)}
		</group>
	);
};
/** Cabine complète : panneaux transparents, portes inox au fond, étrier, plancher et mâchoires. */
export const Cabine: React.FC<{m: MatAsc; serre?: number; frontal?: boolean; /** câbles attachés */ attaches?: boolean[]}> = ({m, serre = 0, frontal = true, attaches}) => {
	const {x: X, z: Z, h: H} = CAB, ress = useMemo(() => { const p: THREE.Vector3[] = []; for (let i = 0; i <= 160; i++) { const a = (i / 160) * Math.PI * 12; p.push(new THREE.Vector3(Math.cos(a) * 0.24, (i / 160) * 1.5, Math.sin(a) * 0.24)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 260, 0.06, 8); }, []);
	return (
		<>
			{/* plancher */}
			<mesh material={m.sol} position={[0, 0.005, 0]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[2 * X - 0.1, 2 * Z - 0.1]} /></mesh>
			<M g={boite(2 * X + 0.5, 0.7, 2 * Z + 0.5, 0.08)} m={m.inoxH} p={[0, -0.36, 0]} />{[-3.8, 3.8].map((z) => <M key={z} g={boite(2 * X, 0.8, 0.5, 0.05)} m={m.peint} p={[0, -1.1, z]} />)}
			{[-1.5, 1.5].map((z) => <M key={z} g={boite(2 * RAIL - 0.5, 1.7, 0.4, 0.06)} m={m.peint} p={[0, -1.55, z]} />)}{[-1.05, 1.05].map((z) => [-0.78, -2.32].map((y) => <M key={`${z}${y}`} g={boite(2 * RAIL - 0.5, 0.18, 1.1, 0.04)} m={m.peint} p={[0, y, z]} />))}
			{/* barre de liaison des mâchoires */}<M g={cyl(0.17, 0.17, 2 * RAIL - 1.2, 16)} m={m.poli} p={[0, MACH - 3.5 + (JEU / PENTE) * serre, 0]} r={[0, 0, Math.PI / 2]} />
			<Machoire s={1} serre={serre} m={m} /><Machoire s={-1} serre={serre} m={m} />
			{/* étrier : montants, traverse haute, patins */}
			{[-1, 1].map((s) => <group key={s}>{[-1.1, 1.1].map((z) => <M key={z} g={boite(0.3, H + 6.2, 0.9, 0.05)} m={m.peint} p={[s * (X + 0.62), H / 2 + 0.6, z]} />)}{[H + 2.4].map((y) => <group key={y} position={[s * (RAIL + 0.35), y, 0]}><M g={boite(1.4, 1.8, 0.45, 0.1)} m={m.fer} p={[0, 0, 0.55]} /><M g={boite(1.4, 1.8, 0.45, 0.1)} m={m.fer} p={[0, 0, -0.55]} /><M g={boite(0.9, 1.1, 2.4, 0.1)} m={m.jaune} p={[-0.75, 0, 0]} /></group>)}</group>)}
			{[-1.3, 1.3].map((z) => <M key={z} g={boite(2 * X + 1.9, 1.9, 0.4, 0.06)} m={m.peint} p={[0, H + 2.6, z]} />)}<M g={boite(6.2, 0.5, 2.9, 0.08)} m={m.fer} p={[0, H + 1.9, 0]} />
			{CABLES.map((x, i) => attaches && !attaches[i] ? null : <group key={x} position={[x, H + 2.15, 0]}><mesh geometry={ress} material={m.ressort} castShadow /><M g={cyl(0.30, 0.30, 0.22, 6)} m={m.poli} p={[0, 1.62, 0]} /><M g={cyl(0.13, 0.26, 1.3, 20)} m={m.poli} p={[0, 2.3, 0]} /></group>)}
			{/* plafond et lumières */}
			<M g={boite(2 * X + 0.5, 0.35, 2 * Z + 0.5, 0.06)} m={m.inoxH} p={[0, H + 0.45, 0]} /><M g={boite(2 * X, 0.25, 2 * Z, 0.05)} m={m.plafond} p={[0, H + 0.14, 0]} />
			{[-3.4, 0, 3.4].map((x) => [-2.7, 2.7].map((z) => <group key={`${x}${z}`} position={[x, H, z]}><mesh material={m.lampe} rotation-x={Math.PI / 2}><circleGeometry args={[0.62, 40]} /></mesh><mesh material={m.poli} rotation-x={Math.PI / 2}><torusGeometry args={[0.70, 0.09, 12, 48]} /></mesh></group>))}
			{/* arêtes */}
			{[-X - 0.1, X + 0.1].map((x) => [-Z - 0.1, Z + 0.1].map((z) => <M key={`${x}${z}`} g={boite(0.34, H, 0.34, 0.08)} m={m.inox} p={[x, H / 2, z]} />))}
			{/* parois transparentes et plinthes */}
			{[-1, 1].map((s) => <group key={s}><mesh geometry={boite(0.14, H - 0.6, 2 * Z - 0.4, 0.02)} material={m.verre} position={[s * (X + 0.1), H / 2, 0]} renderOrder={4} /><M g={boite(0.2, 1.1, 2 * Z, 0.04)} m={m.inoxH} p={[s * (X + 0.06), 0.55, 0]} />
				<M g={cyl(0.19, 0.19, 9.4, 28)} m={m.poli} p={[s * BARRE.x, BARRE.y, 0]} r={[Math.PI / 2, 0, 0]} />{[-4, 4].map((z) => <group key={z}><M g={cyl(0.12, 0.12, 0.9, 16)} m={m.poli} p={[s * (BARRE.x + 0.45), BARRE.y, z]} r={[0, 0, Math.PI / 2]} /><M g={cyl(0.36, 0.36, 0.12, 28)} m={m.poli} p={[s * (X - 0.05), BARRE.y, z]} r={[0, 0, Math.PI / 2]} /></group>)}{[-4.7, 4.7].map((z) => <mesh key={z} material={m.poli} position={[s * BARRE.x, BARRE.y, z]}><sphereGeometry args={[0.24, 20, 14]} /></mesh>)}</group>)}
			{frontal ? <><mesh geometry={boite(2 * X, H - 0.6, 0.12, 0.02)} material={m.verre} position={[0, H / 2, Z + 0.1]} renderOrder={5} /><M g={boite(2 * X, 0.14, 0.2, 0.03)} m={m.tranche} p={[0, 0.1, Z + 0.12]} /></> : null}
			{/* fond : miroir, portes, tableau */}
			<group position={[0, 0, -Z]}>
				<M g={boite(2 * X, H, 0.3, 0.03)} m={m.inox} p={[0, H / 2, -0.35]} />
				{[-1, 1].map((s) => <M key={s} g={boite(3.92, 20.6, 0.25, 0.05)} m={m.inox} p={[s * 1.98, 10.35, -0.02]} />)}<M g={boite(0.05, 20.6, 0.1, 0.01)} m={m.noir} p={[0, 10.35, 0.06]} />
				{[-4.2, 4.2].map((x) => <M key={x} g={boite(0.42, 21.2, 0.6, 0.08)} m={m.poli} p={[x, 10.6, 0.1]} />)}<M g={boite(8.8, 0.45, 0.6, 0.08)} m={m.poli} p={[0, 21.0, 0.1]} /><M g={boite(2.4, 1.15, 0.14, 0.06)} m={m.ecran} p={[0, 22.05, 0.12]} />
				<M g={boite(1.8, 13.5, 0.16, 0.05)} m={m.miroir} p={[-5.45, 13.4, 0]} /><M g={boite(1.75, 13.5, 0.2, 0.08)} m={m.inox} p={[5.45, 12.6, 0.02]} />
				{m.boutons.map((b, i) => <group key={i} position={[5.08 + (i % 2) * 0.76, 15.4 - Math.floor(i / 2) * 0.98, 0.14]} rotation-x={Math.PI / 2}><M g={cyl(0.32, 0.32, 0.16, 32)} m={m.poli} /><mesh geometry={cyl(0.255, 0.255, 0.22, 32)} material={[m.poli, b, m.poli]} rotation-y={Math.PI / 2} /></group>)}
				<M g={cyl(0.30, 0.30, 0.2, 32)} m={m.ressort} p={[5.45, 10.9, 0.16]} r={[Math.PI / 2, 0, 0]} />
			</group>
			<pointLight position={[0, H - 2.4, 1.5]} color={new THREE.Color(1, 0.84, 0.64)} intensity={135} distance={34} decay={2} />
		</>
	);
};
/** Câbles porteurs tendus, de la traverse (repère de la cabine) jusqu'à `haut`. */
export const Cables: React.FC<{m: MatAsc; y0: number; y1: number; sauf?: number[]}> = ({m, y0, y1, sauf = []}) => <>{CABLES.map((x, i) => sauf.includes(i) ? null : <M key={x} g={cyl(0.15, 0.15, 100, 14)} m={m.cable} p={[x, (y0 + y1) / 2, 0]} />)}</>;
export const Contrepoids: React.FC<{m: MatAsc; y: number}> = ({m, y}) => (
	<group position={[0, y, -7.5]}>{new Array(9).fill(0).map((_, i) => <M key={i} g={boite(8.6, 1.7, 1.5, 0.14)} m={m.fonte} p={[(hasard(i) - 0.5) * 0.12, -7 + i * 1.75, 0]} />)}{[-4.6, 4.6].map((x) => <M key={x} g={boite(0.5, 19, 1.7, 0.06)} m={m.peint} p={[x, 0, 0]} />)}{[-9.2, 9.2].map((yy) => <M key={yy} g={boite(9.7, 0.9, 1.7, 0.06)} m={m.peint} p={[0, yy, 0]} />)}</group>
);
/** Étincelles : traits de lumière qui partent des coins. `age` en secondes depuis le contact. */
export const Etincelles: React.FC<{origines: V3[]; age: number; n?: number; force?: number; /** épaisseur, pour les plans larges */ gros?: number}> = ({origines, age, n = 420, force = 1, gros = 1}) => {
	const im = useMemo(() => { const x = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 10).scale(1, 0.5, 1), new THREE.MeshBasicMaterial({toneMapped: false}), 900); x.frustumCulled = false; return x; }, []);
	const o = new THREE.Object3D(), h = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), c = new THREE.Color(); im.count = age > 0 ? n : 0;
	for (let i = 0; i < im.count; i++) {
		const vie = 0.12 + 0.30 * hasard(i, 1), a = age + hasard(i, 2) * vie, tour = Math.floor(a / vie), u = (a % vie) / vie, k = i + tour * 37, [x, y, z] = origines[i % origines.length], dz = Math.sign(z) || 1;
		const an = (hasard(k, 3) - 0.35) * 2.2, q = (9 + 34 * hasard(k, 4) ** 1.7) * force; v.set((hasard(k, 6) - 0.75) * 0.9, Math.sin(an) * 1.0 + 0.25, dz * Math.cos(an) * 0.9).normalize().multiplyScalar(q);
		const T = u * vie; o.position.set(x + v.x * T, y + (hasard(k, 5) - 0.5) * 2.2 + v.y * T - 45 * T * T, z + v.z * T); v.y -= 90 * T; const l = v.length() * 0.026 * (1 - 0.6 * u); o.quaternion.setFromUnitVectors(h, v.clone().normalize()); o.scale.set(0.024 * gros * (1 - 0.6 * u), l, 0.024 * gros * (1 - 0.6 * u)); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
		im.setColorAt(i, c.setRGB(9, 5.2 - 3.4 * u, 1.9 - 1.75 * u).multiplyScalar(1.1 - 0.75 * u));
	}
	im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
	return <primitive object={im} />;
};
export {Cable};
