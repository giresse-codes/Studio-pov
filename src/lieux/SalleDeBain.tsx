import {useThree} from '@react-three/fiber';
import {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {BRUIT} from '../objets/Mains';
import {Horloge} from '../objets/Horloge';
import {boite} from './CuisineSoir';
import type {Matiere} from './Lieu';

export type V3 = [number, number, number];
export type NomObjet = 'plante' | 'plante2' | 'panier' | 'vase' | 'meuble' | 'fauteuil' | 'lampe' | 'cruche' | 'bol';
export type TexBain = {bois: Matiere; parquet: Matiere; beton: Matiere; terre: Matiere; brique: Matiere; objets: Record<NomObjet, THREE.Group>};
/** Pièce : x −140→140, z 0→240, sol y = 0, plafond 250. Lavabo au mur du fond, en x = 0 ; porte à gauche ; fenêtre et volets à droite. 1 unité = 1 cm. */
export const L = 140, P = 240, H = 250, PORTE = {z: 160, l: 86, h: 208}, FEN = {z: 82, l: 92, y0: 98, y1: 206}, ZC = 24;
const h = (n: number) => { const v = Math.sin(n * 91.7 + 3.1) * 24634.6345; return v - Math.floor(v); };
/** Carrelage calculé : couleur, relief et brillance. `f(i, j)` donne la couleur du carreau. */
const carrelage = (n: number, f: (i: number, j: number) => [number, number, number], joint = '#b9b6ac') => {
	const T = 1024, c = document.createElement('canvas'), d = document.createElement('canvas'); c.width = c.height = d.width = d.height = T; const x = c.getContext('2d')!, y = d.getContext('2d')!, p = T / n, e = Math.max(2, p * 0.022);
	x.fillStyle = joint; x.fillRect(0, 0, T, T); y.fillStyle = 'rgb(128,128,255)'; y.fillRect(0, 0, T, T);
	for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = 0.955 + 0.075 * h(i * 17 + j * 5.3), [r, g, b] = f(i, j), X = i * p + e, Y = j * p + e, w = p - 2 * e; const gr = x.createLinearGradient(X, Y, X + w, Y + w); gr.addColorStop(0, `rgb(${r * v * 1.02},${g * v * 1.02},${b * v * 1.02})`); gr.addColorStop(1, `rgb(${r * v * 0.97},${g * v * 0.97},${b * v * 0.97})`); x.fillStyle = gr; x.fillRect(X, Y, w, w);
		const tx = 128 + 9 * (h(i * 3 + j * 19) - 0.5), ty = 128 + 9 * (h(i * 23 + j * 7) - 0.5); y.fillStyle = `rgb(${tx},${ty},255)`; y.fillRect(X, Y, w, w); const q = e * 1.3; y.fillStyle = 'rgb(60,128,225)'; y.fillRect(X, Y, q, w); y.fillStyle = 'rgb(196,128,225)'; y.fillRect(X + w - q, Y, q, w); y.fillStyle = 'rgb(128,196,225)'; y.fillRect(X, Y, w, q); y.fillStyle = 'rgb(128,60,225)'; y.fillRect(X, Y + w - q, w, q); }
	return [c, d].map((k, i) => { const t = new THREE.CanvasTexture(k); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; if (!i) t.colorSpace = THREE.SRGBColorSpace; return t; }) as unknown as [THREE.Texture, THREE.Texture];
};
/** Volume lissé par anneaux superelliptiques : [demi-largeur, demi-profondeur, hauteur, centre z, exposant]. */
export const anneaux = (A: number[][], m = 96) => {
	const p: number[] = [], I: number[] = [], n = A.length; A.forEach(([a, b, y, cz = 0, e = 2.6]) => { for (let i = 0; i <= m; i++) { const t = (i / m) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); p.push(a * Math.sign(c) * Math.abs(c) ** (2 / e), y, cz + b * Math.sign(s) * Math.abs(s) ** (2 / e)); } });
	for (let j = 0; j < n - 1; j++) for (let i = 0; i < m; i++) { const q = j * (m + 1) + i; I.push(q, q + m + 1, q + 1, q + 1, q + m + 1, q + m + 2); }
	const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(I); g.computeVertexNormals(); const N = g.attributes.normal; for (let j = 0; j < n; j++) { const a = j * (m + 1), b = a + m, v = new THREE.Vector3(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); } return g;
};
/** Resserre une liste d'anneaux par courbe lisse. */
const lisse = (A: number[][], k = 6) => { const o: number[][] = []; for (let i = 0; i < A.length - 1; i++) for (let j = 0; j < k; j++) { const u = j / k, a = A[Math.max(0, i - 1)], b = A[i], c = A[i + 1], d = A[Math.min(A.length - 1, i + 2)]; o.push(b.map((_, q) => { const [w, x, y, z] = [a[q], b[q], c[q], d[q]]; return x + 0.5 * u * (y - w + u * (2 * w - 5 * x + 4 * y - z + u * (3 * (x - y) + z - w))); })); } o.push(A[A.length - 1]); return o; };
const LAVABO = lisse([[3, 3, 70.6, 24, 2], [9, 8, 70.8, 24, 2.2], [18, 14.5, 73, 24, 2.6], [25, 19.5, 78, 24, 3.2], [28.4, 21.6, 84, 24, 3.8], [29, 22, 87.2, 24, 4], [28.4, 21.5, 88.2, 24, 4], [26.6, 18.6, 88.1, 25.6, 3.6], [25.2, 15.6, 87, 27, 3.2], [23, 13.8, 82, 27, 2.8], [18, 11, 76.6, 26, 2.5], [9.5, 7, 73.6, 24.6, 2.2], [3, 3, 72.9, 24, 2], [2.4, 2.4, 71.5, 24, 2]]);
const CUVETTE = lisse([[11, 17, 0, 36, 2.8], [11.5, 17.5, 3, 36, 2.8], [10, 15.5, 12, 36, 2.6], [12.5, 18, 24, 38, 2.3], [17.5, 23, 34, 42, 2.2], [18.8, 24.5, 39.5, 43, 2.2], [18.4, 24, 41, 43, 2.2], [15.2, 20.6, 40.6, 43, 2.2], [14.2, 19.4, 37, 43, 2.2], [11.5, 14.5, 27, 41, 2.1], [7, 8, 19, 38, 2], [4, 4.4, 13, 36, 2]]);
/** Matières et lumière communes aux scènes de l'épisode. */
export const useBain = (tex: TexBain) => {
	const {gl} = useThree();
	return useMemo(() => {
		const M = (r: number, g: number, b: number, rough = 0.5, o: THREE.MeshPhysicalMaterialParameters = {}) => new THREE.MeshPhysicalMaterial({color: new THREE.Color(r, g, b), roughness: rough, ...o});
		const mat = (m: Matiere, rx: number, ry: number, c: V3 = [1, 1, 1], o: THREE.MeshPhysicalMaterialParameters = {}) => { const k = (t: THREE.Texture) => { const u = t.clone(); u.repeat.set(rx, ry); u.needsUpdate = true; return u; }; return new THREE.MeshPhysicalMaterial({map: k(m.diff), normalMap: k(m.relief), roughnessMap: k(m.rug), color: new THREE.Color(...c), ...o}); };
		const sc = new THREE.Scene(); sc.add(new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), new THREE.ShaderMaterial({side: THREE.BackSide, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
			fragmentShader: `varying vec3 d; void main(){ vec3 v=normalize(d); vec3 c=mix(vec3(.34,.36,.32),vec3(.90,.90,.86),smoothstep(-.6,.5,v.y)); c*=mix(.62,1.,smoothstep(-.2,.6,v.x+.5*v.z)); vec2 w=abs(vec2(v.z-.05,v.y-.20))-vec2(.30,.28); if(v.x>0.&&max(w.x,w.y)<0.) c=vec3(5.4,5.2,4.8)*step(.012,abs(v.z-.05));
				vec2 q=abs(vec2(v.x+.30,v.y-.55))-vec2(.34,.10); if(v.z>0.&&max(q.x,q.y)<0.) c=vec3(2.6,2.55,2.4); c=mix(c,vec3(.10,.14,.12),smoothstep(.05,.0,abs(v.y+.02))*step(v.x,.3)*.6); gl_FragColor=vec4(c,1.); }`})));
		const pm = new THREE.PMREMGenerator(gl), env = pm.fromScene(sc, 0, 0.1, 50).texture; pm.dispose();
		const blanc = (): [number, number, number] => [226, 225, 214], vert = (i: number, j: number): [number, number, number] => h(i * 7 + j * 3) > 0.5 ? [34, 88, 66] : [44, 102, 76];
		const [mc, mn] = carrelage(10, (i, j) => j === 4 || (j === 5 && (i % 2 === 0)) ? vert(i, j) : blanc()), [sc_, sn] = carrelage(8, (i, j) => (i + j) % 2 ? [48, 100, 78] : [222, 219, 206]);
		const faience = (l: number, ha: number, x0 = 0, y0 = 0) => { const r = (t: THREE.Texture) => { const u = t.clone(); u.repeat.set(l / 100, ha / 100); u.offset.set(x0 / 100, y0 / 100); u.needsUpdate = true; return u; }; return new THREE.MeshPhysicalMaterial({map: r(mc), normalMap: r(mn), normalScale: new THREE.Vector2(0.8, 0.8), roughness: 0.22, clearcoat: 0.7, clearcoatRoughness: 0.08}); };
		const solT = (l: number, p: number) => { const r = (t: THREE.Texture) => { const u = t.clone(); u.repeat.set(l / 160, p / 160); u.needsUpdate = true; return u; }; return new THREE.MeshPhysicalMaterial({map: r(sc_), normalMap: r(sn), normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.34, clearcoat: 0.45, clearcoatRoughness: 0.2}); };
		const eponge = (r: number, g: number, b: number) => M(r, g, b, 0.95, {sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color(r, g, b)});
		const drap = (l: number, ha: number) => { const g = new THREE.PlaneGeometry(l, ha, 40, 50), Q = g.attributes.position; for (let i = 0; i < Q.count; i++) { const x = Q.getX(i), y = Q.getY(i); Q.setZ(i, 1.5 * Math.sin(x * 0.55 + y * 0.03) * (0.35 + (ha / 2 - y) / ha) + 1.2 * Math.cos((x / l) * 3)); } g.computeVertexNormals(); return g; };
		return {env, mat, faience, solT, mur: M(0.80, 0.80, 0.75, 0.92), plafond: M(0.88, 0.88, 0.84, 0.95), ceram: M(0.86, 0.86, 0.84, 0.10, {clearcoat: 1, clearcoatRoughness: 0.03, side: THREE.DoubleSide}), chrome: M(0.78, 0.80, 0.82, 0.12, {metalness: 1}), chrome2: M(0.80, 0.82, 0.84, 0.30, {metalness: 0.85}), tranche: M(0.96, 0.97, 0.98, 0.35), pvc: M(0.44, 0.47, 0.50, 0.42, {clearcoat: 0.3}), pvcD: M(0.56, 0.59, 0.61, 0.5), pvcT: M(0.74, 0.76, 0.77, 0.45),
			vert: M(0.085, 0.27, 0.19, 0.42, {clearcoat: 0.4, clearcoatRoughness: 0.25}), blanc: M(0.84, 0.84, 0.80, 0.45, {clearcoat: 0.3}), laiton: M(0.86, 0.62, 0.30, 0.25, {metalness: 1}), noir: M(0.02, 0.022, 0.024, 0.4, {clearcoat: 0.4}), miroir: M(0.50, 0.57, 0.56, 0.45, {envMapIntensity: 0.55, clearcoat: 0.15, clearcoatRoughness: 0.5}), verre: M(0.80, 0.93, 0.90, 0.03, {transparent: true, opacity: 0.20, clearcoat: 1, depthWrite: false}),
			serv: [eponge(0.10, 0.33, 0.23), eponge(0.86, 0.85, 0.78), eponge(0.70, 0.40, 0.14)], drap: drap(38, 62), lavabo: anneaux(LAVABO), cuvette: anneaux(CUVETTE), bois: mat(tex.bois, 1, 1, [1.5, 1.35, 1.1], {clearcoat: 0.3, clearcoatRoughness: 0.3}), dalle: mat(tex.beton, 3, 0.25, [1.5, 1.48, 1.42]), terre: mat(tex.terre, 3.2, 1.6, [0.40, 0.24, 0.14], {roughness: 1}), ciel: new THREE.MeshBasicMaterial({color: new THREE.Color(1.7, 2.1, 2.5)}), feu: new THREE.MeshBasicMaterial({color: new THREE.Color(2.2, 2.0, 1.6)}),
			bec: new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 88, 9], [0, 98, 9], [0, 103.5, 10.4], [0, 106, 14.5], [0, 105, 19.5], [0, 101.5, 22.6]].map((p) => new THREE.Vector3(...(p as V3)))), 60, 1.35, 20), lampe: new THREE.MeshBasicMaterial({color: new THREE.Color(3.6, 3.4, 3.0)})};
	}, []);
};
export type MatBain = ReturnType<typeof useBain>;
const O: React.FC<{g: THREE.BufferGeometry; m: THREE.Material; p?: V3; r?: V3; s?: V3 | number; o?: boolean}> = ({g, m, p = [0, 0, 0], r = [0, 0, 0], s = 1, o = true}) => <mesh geometry={g} material={m} position={p} rotation={r} scale={s} castShadow={o} receiveShadow />;
export const cyl = (() => { const v = new Map<string, THREE.BufferGeometry>(); return (a: number, b: number, l: number) => { const k = [a, b, l].join(); if (!v.has(k)) v.set(k, new THREE.CylinderGeometry(a, b, l, 40)); return v.get(k)!; }; })();
/** Eau du robinet : filet vertical qui frise. `h` : longueur. */
export const Jet: React.FC<{p: V3; l: number; t: number; r?: number}> = ({p, l, t, r = 0.95}) => {
	const R = useMemo(() => { const un = {t: {value: 0}}, m = new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.55, 0.82, 1), roughness: 0.04, clearcoat: 1, transparent: true, opacity: 0.78, emissive: new THREE.Color(0.10, 0.20, 0.30), envMapIntensity: 1.6});
		m.onBeforeCompile = (s) => { Object.assign(s.uniforms, un); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float t; varying vec3 vL; ${BRUIT}`).replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position; { float w=n3(vec3(position.xz*1.4,position.y*.28+t*13.)); transformed.xz*=.70+.55*w; }'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float t; varying vec3 vL; ${BRUIT}`).replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb+=.45*pow(n3(vec3(vL.x*3.,vL.y*.22+t*10.,vL.z*3.)),2.);'); };
		return {un, m, g: new THREE.CylinderGeometry(r, r * 0.8, l, 24, 60, true)}; }, [l, r]);
	R.un.t.value = t; return l > 0.5 ? <mesh geometry={R.g} material={R.m} position={[p[0], p[1] - l / 2, p[2]]} renderOrder={4} /> : null;
};
export const Lavabo: React.FC<{R: MatBain; t: number; /** ouverture du robinet 0→1 */ ouvert?: number; flotte?: number}> = ({R, t, ouvert = 0, flotte = 0}) => <>
	<O g={R.lavabo} m={R.ceram} />{flotte > 0 ? <mesh material={R.verre} position={[0, 74.2 + 3 * flotte, 25]} rotation-x={-Math.PI / 2} scale={[9 + 6 * flotte, 7 + 3 * flotte, 1]}><circleGeometry args={[1, 48]} /></mesh> : null}
	<O g={cyl(2.6, 2.9, 1.6)} m={R.chrome} p={[0, 88.7, 9]} /><O g={R.bec} m={R.chrome} /><O g={cyl(1.55, 1.55, 1.4)} m={R.chrome} p={[0, 101.2, 22.7]} r={[-0.25, 0, 0]} />
	<O g={cyl(1.9, 1.9, 4)} m={R.chrome} p={[7.5, 90.2, 9]} /><group position={[7.5, 92.6, 9]} rotation-y={-ouvert * 1.4}><O g={cyl(1.3, 1.6, 1.4)} m={R.chrome} /><O g={boite(9.5, 1.3, 2.0, 0.6)} m={R.chrome} p={[3.6, 0.7, 0]} /></group>
	<O g={new THREE.TorusGeometry(2.7, 0.35, 10, 40)} m={R.chrome} p={[0, 73.1, 24]} r={[Math.PI / 2, 0, 0]} />{ouvert > 0.15 ? <Jet p={[0, 101, 23]} l={27.5} t={t} r={0.55 + 0.5 * ouvert} /> : null}
</>;
const Mur: React.FC<{R: MatBain; l: number; p: V3; r: V3; x0?: number; haut?: number; y0?: number}> = ({R, l, p, r, x0 = 0, haut = H, y0 = 0}) => { const m = useMemo(() => R.faience(l, haut, x0, y0), [l, haut, x0, y0]); return <mesh material={m} position={p} rotation={r} receiveShadow castShadow><planeGeometry args={[l, haut]} /></mesh>; };
/** Lumière du jour : soleil par la fenêtre (passe entre les volets), ciel et rebond. `heure` tourne le soleil. */
export const Jour: React.FC<{R: MatBain; heure?: number; centre?: V3; force?: number; rayon?: number; env?: number}> = ({R, heure = 0, centre = [0, 70, 80], force = 1, rayon = 230, env = 0.5}) => {
	const {scene} = useThree(), c = useMemo(() => new THREE.Object3D(), []); c.position.set(...centre); c.updateMatrixWorld(); useLayoutEffect(() => { scene.environment = R.env; scene.environmentIntensity = env; scene.fog = null; });
	return <><primitive object={c} /><directionalLight target={c} color={new THREE.Color(1, 0.93, 0.80)} intensity={4.4 * force} position={[centre[0] + 420, centre[1] + 260 + 120 * heure, centre[2] + 60 - 260 * heure]} castShadow shadow-mapSize={[4096, 4096]} shadow-bias={-0.0004} shadow-normalBias={0.4} shadow-radius={3} shadow-camera-left={-rayon} shadow-camera-right={rayon} shadow-camera-top={rayon} shadow-camera-bottom={-rayon} shadow-camera-near={20} shadow-camera-far={900} />
		<directionalLight color={new THREE.Color(0.86, 0.94, 1)} intensity={0.85} position={[60, 160, 300]} /></>;
};
/** La salle de bain. `coupe` : sol tranché au droit du tuyau, dessous visible. */
export const SalleDeBain: React.FC<{R: MatBain; tex: TexBain; t: number; coupe?: boolean; porte?: number; robinet?: number; flotte?: number; heure?: number; plafond?: boolean; cal?: React.ReactNode; horloge?: number; douche?: boolean; abattant?: number; voletD?: number; lavabo?: boolean}> = ({R, tex, t, coupe, porte = 0, robinet = 0, flotte = 0, plafond = true, cal, horloge = 0.1, douche, abattant = 1, voletD = 0.5, lavabo = true}) => {
	const obj = useMemo(() => Object.fromEntries((['plante', 'plante2', 'panier', 'vase'] as NomObjet[]).map((n) => [n, poser(tex.objets[n])])), []), sol = useMemo(() => R.solT(2 * L, coupe ? ZC : P), [coupe]);
	const pose = (n: NomObjet, p: V3, s = 100, ry = 0) => <group position={p} rotation-y={ry} scale={s}><primitive object={obj[n]} /></group>, PZ = PORTE.z, prof = coupe ? ZC : P;
	return <>
		<mesh material={sol} rotation-x={-Math.PI / 2} position={[0, 0, prof / 2]} receiveShadow><planeGeometry args={[2 * L, prof]} /></mesh>
		<Mur R={R} l={2 * L} p={[0, H / 2, 0]} r={[0, 0, 0]} />
		{coupe ? null : <Mur R={R} l={2 * L} p={[0, H / 2, P]} r={[0, Math.PI, 0]} />}
		{/* mur de gauche avec la porte */}
		<Mur R={R} l={PZ - PORTE.l / 2} p={[-L, H / 2, (PZ - PORTE.l / 2) / 2]} r={[0, Math.PI / 2, 0]} x0={0} /><Mur R={R} l={P - PZ - PORTE.l / 2} p={[-L, H / 2, (P + PZ + PORTE.l / 2) / 2]} r={[0, Math.PI / 2, 0]} /><Mur R={R} l={PORTE.l} haut={H - PORTE.h} y0={PORTE.h} p={[-L, (H + PORTE.h) / 2, PZ]} r={[0, Math.PI / 2, 0]} />
		{[-1, 1].map((s) => <O key={s} g={boite(18, PORTE.h + 6, 7, 1)} m={R.blanc} p={[-L - 5, PORTE.h / 2, PZ + s * (PORTE.l / 2 + 2)]} />)}<O g={boite(18, 7, PORTE.l + 11, 1)} m={R.blanc} p={[-L - 5, PORTE.h + 2, PZ]} />
		<group position={[-L + 2, 0, PZ - PORTE.l / 2 + 1]} rotation-y={porte * 1.75}><O g={boite(4, PORTE.h - 2, PORTE.l - 3, 0.6)} m={R.vert} p={[0, PORTE.h / 2, PORTE.l / 2 - 1]} />{[[60, 74], [146, 78]].map(([y, a]) => <O key={y} g={boite(1.2, a, PORTE.l - 30, 0.5)} m={R.vert} p={[2.1, y, PORTE.l / 2 - 1]} />)}<O g={cyl(1.1, 1.1, 7)} m={R.laiton} p={[4, 100, PORTE.l - 10]} r={[0, 0, Math.PI / 2]} /><O g={new THREE.CapsuleGeometry(1.0, 10, 8, 16)} m={R.laiton} p={[7, 100, PORTE.l - 15]} r={[Math.PI / 2, 0, 0]} /></group>
		{/* couloir ensoleillé derrière la porte */}
		<mesh material={R.mur} position={[-L - 150, 125, PZ]} rotation-y={Math.PI / 2}><planeGeometry args={[420, 260]} /></mesh><mesh material={R.bois} position={[-L - 80, -0.3, PZ]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[160, 420]} /></mesh><O g={boite(3, 62, 48, 0.8)} m={R.laiton} p={[-L - 148, 142, PZ - 6]} /><O g={boite(3.4, 55, 41, 0.3)} m={R.serv[2]} p={[-L - 147.6, 142, PZ - 6]} /><pointLight position={[-L - 60, 190, PZ + 40]} color={new THREE.Color(1, 0.88, 0.70)} intensity={9000} decay={2} />
		{/* mur de droite : fenêtre, volets entrouverts */}
		{([[FEN.z / 2 - FEN.l / 4, FEN.z - FEN.l / 2, 0, H], [(P + FEN.z + FEN.l / 2) / 2, P - FEN.z - FEN.l / 2, 0, H], [FEN.z, FEN.l, 0, FEN.y0], [FEN.z, FEN.l, FEN.y1, H]] as number[][]).map(([z, l, y0, y1], i) => <group key={i}><Mur R={R} l={l} haut={y1 - y0} y0={y0} p={[L, (y0 + y1) / 2, z]} r={[0, -Math.PI / 2, 0]} /><O g={boite(14, y1 - y0, l, 0.1)} m={R.mur} p={[L + 7.4, (y0 + y1) / 2, z]} /></group>)}
		{[-1, 1].map((s) => <O key={s} g={boite(9, FEN.y1 - FEN.y0, 5, 0.6)} m={R.blanc} p={[L + 6, (FEN.y0 + FEN.y1) / 2, FEN.z + s * (FEN.l / 2 - 2)]} />)}{[FEN.y0, FEN.y1 - 3].map((y) => <O key={y} g={boite(y < 150 ? 20 : 9, 4, FEN.l, 0.6)} m={R.blanc} p={[L + 3, y + 1, FEN.z]} />)}<O g={boite(5, FEN.y1 - FEN.y0, 4, 0.5)} m={R.blanc} p={[L + 6, (FEN.y0 + FEN.y1) / 2, FEN.z]} />
		{[-1, 1].map((s) => <group key={s} position={[L + 15, FEN.y0, FEN.z + s * FEN.l / 2]} rotation-y={s * (s > 0 ? voletD : voletD * 0.7)}><group position-z={-s * FEN.l / 4}>{[-1, 1].map((q) => <O key={q} g={boite(3, FEN.y1 - FEN.y0, 5, 0.5)} m={R.vert} p={[0, (FEN.y1 - FEN.y0) / 2, q * (FEN.l / 4 - 2.5)]} />)}{new Array(15).fill(0).map((_, i) => <O key={i} g={boite(1, 6.2, FEN.l / 2 - 8, 0.3)} m={R.vert} p={[0, 4 + i * 7.1, 0]} r={[0, 0, 0.75]} />)}</group></group>)}
		<mesh material={R.ciel} position={[L + 120, 150, FEN.z]} rotation-y={-Math.PI / 2}><planeGeometry args={[500, 420]} /></mesh>
		{plafond ? <mesh material={R.plafond} position={[0, H, prof / 2]} rotation-x={Math.PI / 2} receiveShadow castShadow><planeGeometry args={[2 * L, prof]} /></mesh> : null}
		{lavabo ? <Lavabo R={R} t={t} ouvert={robinet} flotte={flotte} /> : null}
		{/* miroir, étagère, savon, brosses */}
		<O g={cyl(29, 29, 1.6)} m={R.laiton} p={[0, 154, 1.2]} r={[Math.PI / 2, 0, 0]} /><mesh material={R.miroir} position={[0, 154, 2.2]}><circleGeometry args={[27.4, 80]} /></mesh><O g={boite(58, 2, 11, 0.6)} m={R.bois} p={[0, 117, 6]} />
		<O g={cyl(3.4, 3, 9)} m={R.ceram} p={[-18, 122.5, 6]} />{[[-19, 0.22, 0], [-17, -0.25, 2]].map(([x, a, c]) => <group key={x} position={[x, 124, 6]} rotation-z={a}><O g={boite(0.9, 15, 0.7, 0.3)} m={R.serv[c]} p={[0, 5, 0]} /><O g={boite(1.2, 3, 1.4, 0.3)} m={R.blanc} p={[0, 13, 0.5]} /></group>)}<O g={cyl(2.6, 2.8, 11)} m={R.serv[2]} p={[15, 123.5, 6]} /><O g={cyl(0.8, 0.8, 4)} m={R.noir} p={[15, 131, 6]} />{pose('vase', [23, 118, 6], 45)}
		{/* serviettes */}
		<O g={cyl(0.8, 0.8, 52)} m={R.laiton} p={[58, 128, 6]} r={[0, 0, Math.PI / 2]} />{[34, 82].map((x) => <O key={x} g={cyl(0.8, 0.8, 6)} m={R.laiton} p={[x, 128, 3]} r={[Math.PI / 2, 0, 0]} />)}<O g={R.drap} m={R.serv[0]} p={[58, 97.5, 7]} /><O g={R.drap} m={R.serv[1]} p={[58, 108, 11.5]} s={[0.62, 0.65, 0.6]} />
		{/* toilettes */}
		<group position={[-78, 0, 0]}><O g={R.cuvette} m={R.ceram} /><O g={boite(38, 36, 16, 3)} m={R.ceram} p={[0, 60, 9.5]} /><O g={boite(40, 4, 18, 1.6)} m={R.ceram} p={[0, 79.5, 9.8]} /><O g={cyl(2.6, 2.6, 1.6)} m={R.chrome} p={[0, 82, 9.8]} />{abattant > 0 ? <group position={[0, 41.5, 20]} rotation-x={-(1 - abattant) * 1.75}><mesh geometry={ABATTANT} material={R.blanc} rotation-x={Math.PI / 2} position={[0, 2.6, 23]} castShadow receiveShadow /></group> : null}</group>
		{/* coffrage de la colonne, bac, plante, tapis */}
		{coupe ? null : <><O g={boite(26, H, 36, 0.6)} m={R.blanc} p={[94, H / 2, 17]} />{pose('panier', [58, 0, 28], 72, 0.4)}{pose('plante2', [112, 0, 58], 80, 1)}<O g={boite(74, 1.6, 48, 0.8)} m={R.serv[1]} p={[0, 0.9, 72]} /><O g={boite(66, 1.8, 40, 0.8)} m={R.serv[0]} p={[0, 0.95, 72]} /></>}
		{pose('plante', [L - 8, FEN.y0 + 3, FEN.z - 34], 62, 0.6)}
		{cal}<group position={[-60, 178, 2]} scale={12}><Horloge tours={horloge} heure={0.30} /></group>
		{/* douche : angle au fond à droite de la caméra */}
		{douche ? <group position={[L, 0, 190]}><O g={cyl(1.1, 1.1, 90)} m={R.chrome} p={[-7, 165, 0]} /><O g={cyl(1.1, 1.1, 26)} m={R.chrome} p={[-18, 210, 0]} r={[0, 0, Math.PI / 2]} /><O g={cyl(12, 11, 1.6)} m={R.chrome} p={[-34, 207, 0]} /><O g={cyl(1.4, 2.4, 4)} m={R.chrome} p={[-34, 209.5, 0]} /><O g={boite(7, 6, 26, 2)} m={R.chrome} p={[-7, 118, 0]} />{[-15, 15].map((z) => <O key={z} g={cyl(3, 3, 5)} m={R.chrome} p={[-7, 118, z]} r={[Math.PI / 2, 0, 0]} />)}</group> : null}
		{coupe ? <Dessous R={R} /> : null}
	</>;
};
const ABATTANT = new THREE.ExtrudeGeometry(new THREE.Shape(new Array(64).fill(0).map((_, i) => { const a = (i / 64) * Math.PI * 2; return new THREE.Vector2(18.4 * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.9, 23.6 * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.9); })), {depth: 1.6, bevelEnabled: true, bevelSize: 0.8, bevelThickness: 0.8, bevelSegments: 4});
export const poser = (g: THREE.Group) => { const c = g.clone(true); c.traverse((o) => { o.castShadow = o.receiveShadow = true; }); const b = new THREE.Box3().setFromObject(c); c.position.set(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); const w = new THREE.Group(); w.add(c); return w; };
/** Sous le sol : dalle tranchée et terre. */
const Dessous: React.FC<{R: MatBain}> = ({R}) => <><mesh material={R.dalle} position={[0, -9, ZC / 2 - 0.05]} receiveShadow castShadow><boxGeometry args={[2 * L, 16, ZC]} /></mesh><mesh material={R.tranche} position={[0, -0.6, ZC / 2]}><boxGeometry args={[2 * L, 1.1, ZC + 0.1]} /></mesh><mesh material={R.terre} position={[0, -117, 2]} receiveShadow><planeGeometry args={[2 * L + 200, 200]} /></mesh></>;
export {O};
