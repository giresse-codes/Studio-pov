import {useThree} from '@react-three/fiber';
import {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {boite} from '../objets/Ascenseur';
import {hasard} from '../objets/Billes';
import {avecRelief} from '../objets/Mains';
import {matOeil, matTete} from '../objets/Perso4';
import type {TexImmeuble} from './Immeuble';

type V3 = [number, number, number];
export type Foule = Record<'f-manteau' | 'f-manteau-leve' | 'f-robe' | 'f-robe-leve' | 'f-tete' | 'o-poing', THREE.BufferGeometry>;
/** Hall d'exposition de verre et de fer, 1854. 1 unité = 10 cm. Nef le long de z ; tour de démonstration en z = 0. */
const R0 = 78, NAISS = 46, PAS = 24, Z0 = -168, Z1 = 144, TOUR = {x: 15, h: 84};
export const PF = {bas: 1.2, haut: 38};
const geos = new Map<string, THREE.BufferGeometry>();
const g_ = (k: string, f: () => THREE.BufferGeometry) => { if (!geos.has(k)) geos.set(k, f()); return geos.get(k)!; };
const cyl = (a: number, b: number, h: number, n = 24) => g_(`c${[a, b, h, n]}`, () => new THREE.CylinderGeometry(a, b, h, n));
const M: React.FC<{g: THREE.BufferGeometry; m: THREE.Material; p?: V3; r?: V3; ombre?: boolean}> = ({g, m, p = [0, 0, 0], r = [0, 0, 0], ombre = true}) => <mesh geometry={g} material={m} position={p} rotation={r} castShadow={ombre} receiveShadow />;
const useMat = (tex: TexImmeuble) => useMemo(() => {
	const P = (o: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(o), sol = tex.parquet.diff.clone(), rel = tex.parquet.relief.clone(); for (const x of [sol, rel]) { x.repeat.set(12, 24); x.needsUpdate = true; }
	const bois = (c: V3, f: string) => avecRelief(P({color: new THREE.Color(...c), roughness: 0.62, clearcoat: 0.12}), `return .6*n3(p*${f})+.4*n3(p*${f}*3.1);`, 0.02, 'diffuseColor.rgb*=.62+.62*rl;', '', true);
	return {fer: P({color: new THREE.Color(0.80, 0.80, 0.74), roughness: 0.42, clearcoat: 0.3}), bleu: P({color: new THREE.Color(0.20, 0.36, 0.42), roughness: 0.5, clearcoat: 0.3}), verre: P({color: new THREE.Color(0.75, 0.90, 0.95), transparent: true, opacity: 0.10, roughness: 0.06, envMapIntensity: 0.8, depthWrite: false, side: THREE.DoubleSide}),
		sol: P({map: sol, normalMap: rel, color: new THREE.Color(1.15, 0.98, 0.80), roughness: 0.55, clearcoat: 0.2}), boisY: bois([0.42, 0.235, 0.105], 'vec3(5.,.35,5.)'), boisX: bois([0.46, 0.26, 0.12], 'vec3(.35,5.,5.)'), acier: P({color: new THREE.Color(0.34, 0.34, 0.35), metalness: 1, roughness: 0.36}), manche: new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: 0.7, sheen: 0.3}), laiton: P({color: new THREE.Color(0.78, 0.50, 0.17), metalness: 1, roughness: 0.25}), tissu: P({color: new THREE.Color(0.50, 0.045, 0.035), roughness: 0.9, sheen: 0.6, side: THREE.DoubleSide}),
		corde: avecRelief(P({color: new THREE.Color(0.62, 0.44, 0.24), roughness: 0.95}), 'float a=atan(p.z,p.x)/6.28318*3.+p.y*.62; return abs(sin(a*3.14159));', 0.25, 'diffuseColor.rgb*=.45+.65*rl;', '', true), ciel: new THREE.MeshBasicMaterial({map: (() => { const c = tex.ciel.clone(); c.repeat.set(1, 1); c.offset.set(0, 0); c.needsUpdate = true; return c; })(), side: THREE.BackSide, color: new THREE.Color(1.5, 1.5, 1.5), fog: false})};
}, []);
/* ---- la foule */
type Pers = {x: number; z: number; femme: boolean; tour: number; e: number; teinte: THREE.Color; chapeau: THREE.Color; melon: boolean; k: number};
const TEINTES: V3[] = [[0.045, 0.05, 0.07], [0.12, 0.075, 0.045], [0.05, 0.085, 0.075], [0.16, 0.13, 0.10], [0.035, 0.035, 0.04], [0.10, 0.045, 0.045]], ROBES: V3[] = [[0.36, 0.07, 0.085], [0.10, 0.20, 0.34], [0.52, 0.36, 0.13], [0.16, 0.27, 0.17], [0.42, 0.22, 0.34], [0.60, 0.50, 0.38]];
const PEAUX = ([[1, 1, 1], [0.92, 0.88, 0.85], [1.05, 1.02, 1], [0.62, 0.50, 0.44], [0.85, 0.76, 0.70]] as V3[]).map((c) => new THREE.Color(...c));
const PERS: Pers[] = (() => { const l: Pers[] = []; let k = 0;
	for (const [z0, rangs, sens] of [[30, 5, 1], [-34, 4, -1]] as number[][]) for (let r = 0; r < rangs; r++) for (let i = 0; i < 9; i++) { k++; const x = (i - 4) * 8.6 + (r % 2 ? 4.2 : 0) + (hasard(k, 1) - 0.5) * 2, z = z0 + sens * (r * 9.4 + (hasard(k, 2) - 0.5) * 2); if (sens > 0 && r > 2 && Math.abs(x) < 7) continue; const femme = hasard(k, 3) < 0.42; l.push({x, z, femme, tour: Math.atan2(-x, -z) + Math.PI, e: 0.1 * (femme ? 0.93 : 1) * (0.96 + 0.09 * hasard(k, 4)), teinte: new THREE.Color(...(femme ? ROBES : TEINTES)[k % 6]), chapeau: new THREE.Color(...(femme ? ([[0.75, 0.62, 0.40], [0.80, 0.74, 0.62], [0.40, 0.10, 0.12]] as V3[])[k % 3] : ([[0.02, 0.02, 0.024], [0.06, 0.035, 0.02], [0.05, 0.05, 0.055]] as V3[])[k % 3])), melon: hasard(k, 5) < 0.3, k}); }
	return l; })();
const tourne = (k: string, pts: number[][]) => g_(k, () => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(60), 48));
const HAUT = () => tourne('haut', [[0.01, 19], [8.4, 18.8], [8.9, 18.2], [8.3, 12], [8.4, 3], [8.6, 0.8], [12.6, 0.9], [13.6, 1.8], [13.5, 1.2], [12, 0.1], [8, -0.2]]), MELON = () => tourne('melon', [[0.01, 12.5], [5, 11.6], [8.4, 7.5], [9, 2], [9.2, 0.8], [12, 0.9], [13, 2.2], [12.8, 1.2], [11, 0], [8, -0.2]]), PAILLE = () => tourne('paille', [[0.01, 8.2], [6, 7.8], [8.6, 4], [9.2, 1], [14, 0.4], [18, -1.6], [18.2, -2.1], [13, -0.6], [8, -0.4]]);
/** La teinte ne colore que le tissu : la peau et la chemise gardent leur couleur. */
const PAREIL = 'if(vT>1.) diffuseColor.rgb=vec3(.80,.78,.72); else if(vT>.90) diffuseColor.rgb=vec3(.64,.36,.26); diffuseColor.rgb*=.84+.28*rl;';
const RUBAN = () => g_('ruban', () => new THREE.CylinderGeometry(8.55, 8.75, 3, 40, 1, true).translate(0, 2.6, 0));
/** `joie` 0→1 : la foule lève les bras ; `lance` : temps depuis le lancer des chapeaux (négatif avant). */
const FouleHall: React.FC<{geo: Foule; t: number; lance: number}> = ({geo, t, lance}) => {
	const R = useMemo(() => {
		const tissu = avecRelief(new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: 0.82, sheen: 0.4, sheenRoughness: 0.6, sheenColor: new THREE.Color(0.35, 0.32, 0.3)}), 'return .5*n3(p*1.1)+.5*n3(p*5.);', 0.03, PAREIL, '', true);
		const inst = (g: THREE.BufferGeometry, m: THREE.Material, n = 90) => { const x = new THREE.InstancedMesh(g, m, n); x.frustumCulled = false; x.castShadow = x.receiveShadow = true; return x; }, feutre = new THREE.MeshPhysicalMaterial({roughness: 0.75, sheen: 0.5, side: THREE.DoubleSide}), oeil = new THREE.SphereGeometry(1.42, 20, 14);
		const teinter = (g: THREE.BufferGeometry) => { const q = g.clone(), c = q.attributes.color.clone(); q.setAttribute('color', c); return q; };
		return {corps: (['f-manteau', 'f-manteau-leve', 'f-robe', 'f-robe-leve'] as const).map((k) => inst(teinter(geo[k]), tissu)), tetes: inst(geo['f-tete'], matTete([[0.020, 0.010, 0.005], [0.115, 0.055, 0.024]])), yeux: [inst(oeil, matOeil(new THREE.Color(0.07, 0.05, 0.03), 0.23)), inst(oeil, matOeil(new THREE.Color(0.07, 0.05, 0.03), 0.23))], chap: [inst(HAUT(), feutre), inst(MELON(), feutre), inst(PAILLE(), feutre)], ruban: inst(RUBAN(), new THREE.MeshPhysicalMaterial({color: 0x120c0c, roughness: 0.5}))};
	}, []);
	const n = [0, 0, 0, 0], c = [0, 0, 0], O = new THREE.Object3D(), T = new THREE.Object3D(), Q = new THREE.Object3D(); O.add(T); T.add(Q);
	PERS.forEach((p, i) => {
		const u = lance - 0.25 * hasard(p.k, 6), leve = u > 0 && hasard(p.k, 7) < 0.78, saut = u > 0 ? Math.abs(Math.sin(u * 7 + p.k)) * 1.3 * Math.exp(-u * 0.5) : 0;
		O.position.set(p.x, saut, p.z); O.rotation.set(0, p.tour + 0.06 * Math.sin(t * 1.3 + p.k), 0.012 * Math.sin(t * 1.7 + p.k * 2)); O.scale.setScalar(p.e);
		T.position.set(0, 145, 1.5); T.rotation.set(0.24 + 0.05 * Math.sin(t * 1.1 + p.k), 0.10 * Math.sin(t * 0.8 + p.k * 3), 0); Q.position.set(0, 15.4, -3.2); Q.rotation.set(0, 0, 0); O.updateMatrixWorld(true);
		const j = (p.femme ? 2 : 0) + (leve ? 1 : 0); R.corps[j].setMatrixAt(n[j], O.matrixWorld); R.corps[j].setColorAt(n[j]++, p.teinte); R.tetes.setMatrixAt(i, Q.matrixWorld); R.tetes.setColorAt(i, PEAUX[p.k % 5]);
		[-3.2, 3.2].forEach((x, k) => { Q.position.set(x, 15.4 - 0.15, -3.2 - 6.35); Q.updateMatrixWorld(); R.yeux[k].setMatrixAt(i, Q.matrixWorld); });
		// chapeau : sur la tête, puis en l'air
		Q.position.set(0, 15.4 + 7.4, -2.2); Q.rotation.set(0.05, 0, 0); Q.scale.set(1.10, 1.05, 1.17); Q.updateMatrixWorld(); Q.scale.set(1, 1, 1); let W = Q.matrixWorld.clone();
		if (u > 0 && hasard(p.k, 8) < 0.72) { const v = 62 + 38 * hasard(p.k, 9), pos = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); W.decompose(pos, q, s); pos.add(new THREE.Vector3((hasard(p.k, 10) - 0.5) * 16 * u, v * u - 0.5 * 78 * u * u, (hasard(p.k, 11) - 0.5) * 16 * u)); q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(u * (3 + 4 * hasard(p.k, 12)), u * 5, u * 3))); W = new THREE.Matrix4().compose(pos, q, s); }
		const h = p.femme ? 2 : p.melon ? 1 : 0; R.chap[h].setMatrixAt(c[h], W); R.chap[h].setColorAt(c[h]++, p.chapeau); R.ruban.setMatrixAt(i, W);
	});
	R.corps.forEach((x, i) => { x.count = n[i]; }); R.chap.forEach((x, i) => { x.count = c[i]; }); [R.tetes, ...R.yeux, R.ruban].forEach((x) => { x.count = PERS.length; });
	[...R.corps, ...R.chap, R.tetes, ...R.yeux, R.ruban].forEach((x) => { x.instanceMatrix.needsUpdate = true; if (x.instanceColor) x.instanceColor.needsUpdate = true; });
	return <>{[...R.corps, R.tetes, ...R.yeux, ...R.chap, R.ruban].map((x) => <primitive key={x.uuid} object={x} />)}</>;
};
/** `y` : hauteur de la plateforme ; `coupe` : temps depuis la coupe (négatif avant) ; `hache` : angle de la hache (0 = dans la corde). */
export const Hall1854: React.FC<{tex: TexImmeuble; geo: Foule; hacheObjet: THREE.Object3D; t: number; y: number; coupe: number; hache: number; joie: number; /** gros plan : le bras qui coupe */ bras: boolean}> = ({tex, geo, hacheObjet, t, y, coupe, hache, joie, bras}) => {
	const {gl, scene} = useThree(), m = useMat(tex), env = useMemo(() => { const pm = new THREE.PMREMGenerator(gl), e = pm.fromEquirectangular(tex.hall).texture; pm.dispose(); return e; }, []);
	useLayoutEffect(() => { scene.environment = env; scene.environmentIntensity = 0.75; scene.background = new THREE.Color(0.62, 0.78, 0.92); });
	const arc = g_('arc', () => new THREE.TorusGeometry(R0, 0.85, 8, 72, Math.PI)), arc2 = g_('arc2', () => new THREE.TorusGeometry(R0 - 5, 0.45, 8, 72, Math.PI)), petit = g_('petit', () => new THREE.TorusGeometry(R0, 0.28, 6, 72, Math.PI)), voute = g_('voute', () => new THREE.CylinderGeometry(R0 + 0.5, R0 + 0.5, Z1 - Z0, 72, 1, true, 0, Math.PI));
	const zs: number[] = []; for (let z = Z0; z <= Z1; z += PAS) zs.push(z); const L = Z1 - Z0, zc = (Z0 + Z1) / 2, tombe = Math.max(0, coupe);
	const hache2 = useMemo(() => { const c = hacheObjet.clone(true); c.traverse((o) => { o.castShadow = true; }); return c; }, []), dents: number[] = []; for (let q = 4; q < TOUR.h - 6; q += 1.7) dents.push(q);
	const dent = g_('dent', () => { const s = new THREE.Shape([[0, 0], [0.95, 0.25], [0, 1.5]].map(([a, b]) => new THREE.Vector2(a, b))); return new THREE.ExtrudeGeometry(s, {depth: 1.2, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 1}).translate(0, 0, -0.6); });
	const detente = coupe < 0 ? 0 : Math.min(1, coupe / 0.06), poutre = TOUR.h + 1, attache = y + 28.8, Y = poutre - 8; // la hache frappe à hauteur Y
	const bout: V3[] = [[0, attache, 0], [0.2 + 0.4 * Math.sin(tombe * 9), attache + 4, 0.3], [1.8 * Math.min(1, tombe * 3) + 0.2, attache + 7 - 3 * Math.min(1, tombe * 2.5), 1.2], [4.5 * Math.min(1, tombe * 3) + 0.2, attache + 9 - 7 * Math.min(1, tombe * 2.5), 2.4]];
	return (
		<>
			<directionalLight color={new THREE.Color(1, 0.93, 0.80)} intensity={4.3} castShadow position={[95, 150, 85]} shadow-mapSize={[4096, 4096]} shadow-bias={-0.0005} shadow-normalBias={0.06} shadow-radius={3} shadow-camera-left={-120} shadow-camera-right={120} shadow-camera-top={120} shadow-camera-bottom={-120} shadow-camera-far={420} />
			<hemisphereLight args={[new THREE.Color(0.72, 0.86, 1), new THREE.Color(0.62, 0.45, 0.30), 0.9]} />
			<mesh material={m.ciel} position={[0, -40, 0]} rotation-y={1.2}><sphereGeometry args={[900, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
			<mesh material={m.sol} rotation-x={-Math.PI / 2} position={[0, 0, zc]} receiveShadow><planeGeometry args={[R0 * 2 + 60, L + 40]} /></mesh>
			{/* nef */}
			<mesh geometry={voute} material={m.verre} position={[0, NAISS, zc]} rotation={[Math.PI / 2, Math.PI / 2, 0]} renderOrder={3} />
			{zs.map((z) => <group key={z} position={[0, 0, z]}><M g={arc} m={m.fer} p={[0, NAISS, 0]} /><M g={arc2} m={m.bleu} p={[0, NAISS, 0]} />{new Array(23).fill(0).map((_, i) => { const a = ((i + 1) / 24) * Math.PI; return <M key={i} g={boite(5, 0.4, 0.4, 0.1)} m={m.fer} p={[Math.cos(a) * (R0 - 2.5), NAISS + Math.sin(a) * (R0 - 2.5), 0]} r={[0, 0, a]} />; })}
				{[-1, 1].map((s) => <group key={s} position={[s * (R0 - 2), 0, 0]}><M g={cyl(1.15, 1.35, NAISS, 20)} m={m.fer} p={[0, NAISS / 2, 0]} /><M g={cyl(2.4, 1.3, 2.4, 20)} m={m.bleu} p={[0, NAISS - 1.2, 0]} /><M g={cyl(1.5, 2.2, 3, 20)} m={m.bleu} p={[0, 1.5, 0]} /></group>)}</group>)}
			{zs.slice(0, -1).map((z) => [1, 2].map((k) => <M key={`${z}${k}`} g={petit} m={m.fer} p={[0, NAISS, z + (k * PAS) / 3]} />))}
			{new Array(19).fill(0).map((_, i) => { const a = ((i + 1) / 20) * Math.PI; return <M key={i} g={boite(0.45, 0.45, L, 0.05)} m={m.fer} p={[Math.cos(a) * R0, NAISS + Math.sin(a) * R0, zc]} />; })}
			{/* galeries et façades latérales */}
			{[-1, 1].map((s) => <group key={s}><M g={boite(16, 1.4, L, 0.1)} m={m.boisX} p={[s * (R0 + 5), 27, zc]} /><M g={boite(0.8, 2.6, L, 0.1)} m={m.bleu} p={[s * (R0 - 3), 26.6, zc]} />{[33.5, 30.6].map((q) => <M key={q} g={boite(0.4, 0.4, L, 0.1)} m={m.fer} p={[s * (R0 - 3), q, zc]} />)}<M g={boite(1.4, 1.6, L, 0.1)} m={m.fer} p={[s * (R0 - 1), NAISS, zc]} />
				<mesh material={m.verre} position={[s * (R0 + 12), NAISS / 2 + 4, zc]} rotation-y={Math.PI / 2} renderOrder={2}><planeGeometry args={[L, NAISS + 8]} /></mesh>{new Array(26).fill(0).map((_, i) => <M key={i} g={boite(0.5, NAISS + 8, 0.5, 0.05)} m={m.fer} p={[s * (R0 + 12), NAISS / 2 + 4, Z0 + i * 12]} />)}{[14, 40].map((q) => <M key={q} g={boite(0.5, 0.5, L, 0.05)} m={m.fer} p={[s * (R0 + 12), q, zc]} />)}
				{zs.filter((_, i) => i % 2 === 0).map((z) => <mesh key={z} material={m.tissu} position={[s * (R0 - 4), 18, z + 12]} rotation-y={Math.PI / 2} castShadow receiveShadow><planeGeometry args={[8, 15]} /></mesh>)}</group>)}
			{/* pignon en éventail */}
			{[Z0, Z1].map((zp) => <group key={zp}>
				<group position={[0, NAISS, zp]}><mesh material={m.verre} renderOrder={2}><circleGeometry args={[R0, 64, 0, Math.PI]} /></mesh>{new Array(15).fill(0).map((_, i) => { const a = ((i + 1) / 16) * Math.PI; return <M key={i} g={boite(R0 - 14, 0.6, 0.6, 0.1)} m={m.fer} p={[Math.cos(a) * (R0 + 14) / 2, Math.sin(a) * (R0 + 14) / 2, 0]} r={[0, 0, a]} />; })}{[14, 34, 56].map((r) => <mesh key={r} material={m.fer}><torusGeometry args={[r, 0.5, 8, 60, Math.PI]} /></mesh>)}<M g={boite(R0 * 2, 1.6, 1.4, 0.1)} m={m.bleu} /></group>
			{new Array(14).fill(0).map((_, i) => <M key={i} g={boite(0.8, NAISS, 0.8, 0.1)} m={m.fer} p={[-R0 + 6 + i * 11, NAISS / 2, zp]} />)}
			</group>)}
			{/* tour de démonstration */}
			{[-1, 1].map((s) => <group key={s}><M g={boite(2.2, TOUR.h, 2.2, 0.12)} m={m.boisY} p={[s * (TOUR.x + 1.1), TOUR.h / 2, 0]} /><M g={boite(0.35, TOUR.h - 4, 1.5, 0.05)} m={m.acier} p={[s * (TOUR.x - 0.1), TOUR.h / 2, 0]} />{dents.map((q) => <M key={q} g={dent} m={m.acier} p={[s * (TOUR.x - 0.25), q, 0]} r={[0, s > 0 ? Math.PI : 0, 0]} />)}
				{[-1, 1].map((k) => <M key={k} g={boite(1.3, 32, 1.3, 0.1)} m={m.boisY} p={[s * (TOUR.x + 1.1), 14, k * 8]} r={[-k * 0.52, 0, 0]} />)}<M g={boite(3.4, 1.4, 22, 0.1)} m={m.boisY} p={[s * (TOUR.x + 1.1), 0.7, 0]} /></group>)}
			<M g={boite(TOUR.x * 2 + 9, 2.6, 2.8, 0.12)} m={m.boisX} p={[0, poutre, 0]} />{[-1, 1].map((s) => <M key={s} g={boite(1.2, 12, 1.2, 0.1)} m={m.boisY} p={[s * (TOUR.x - 3), poutre - 5, 0]} r={[0, 0, s * -0.8]} />)}
			<M g={cyl(2.1, 2.1, 0.9, 40)} m={m.laiton} p={[0, poutre - 3.4, 0]} r={[0, 0, Math.PI / 2]} /><M g={boite(1.6, 3, 0.5, 0.1)} m={m.acier} p={[0, poutre - 2, 0]} />
			{/* plateforme, ressort à lames, cliquets */}
			<group position={[0, y, 0]}>
				<M g={boite(TOUR.x * 2 - 1.6, 1.1, 20, 0.12)} m={m.boisX} p={[0, -0.55, 0]} />{[-7, 0, 7].map((z) => <M key={z} g={boite(TOUR.x * 2 - 1.8, 1.4, 1.5, 0.1)} m={m.boisX} p={[0, -1.7, z]} />)}
				{[-1, 1].map((s) => <group key={s}><M g={boite(1.3, 26, 1.5, 0.1)} m={m.boisY} p={[s * (TOUR.x - 1.9), 12.8, 0]} />{[-9.4, 9.4].map((z) => <M key={z} g={boite(0.7, 9, 0.7, 0.1)} m={m.boisY} p={[s * (TOUR.x - 1.9), 4.4, z]} />)}<M g={boite(0.6, 0.6, 19, 0.1)} m={m.boisY} p={[s * (TOUR.x - 1.9), 8.8, 0]} />
					<group position={[s * (TOUR.x - 3.2), 24.6, 0]}><M g={boite(3.6, 0.7, 1.1, 0.1)} m={m.laiton} p={[s * (0.15 + 0.75 * detente), 0, 0]} /></group></group>)}
				<M g={boite(0.6, 0.6, 9, 0.1)} m={m.boisX} p={[-3, 8.8, -9.4]} r={[0, Math.PI / 2, 0]} /><M g={boite(TOUR.x * 2 - 3, 1.5, 1.7, 0.1)} m={m.boisX} p={[0, 25.6, 0]} />
				{/* lames de voiture à cheval : tendues par la corde, elles s'ouvrent quand elle casse */}
				{[0, 1, 2].map((i) => { const w = 10.5 - i * 2.6, h = 2.3 * (1 - 0.8 * detente); return <mesh key={i} material={m.acier} castShadow><tubeGeometry args={[new THREE.CatmullRomCurve3([[-w, 26.6 + i * 0.35, 0], [-w / 2, 26.6 + h * 0.75 + i * 0.35, 0], [0, 26.6 + h + i * 0.35, 0], [w / 2, 26.6 + h * 0.75 + i * 0.35, 0], [w, 26.6 + i * 0.35, 0]].map((p) => new THREE.Vector3(...(p as V3)))), 40, 0.2, 8]} /></mesh>; })}
			</group>
			{/* corde */}
			{coupe < 0 ? <M g={cyl(0.38, 0.38, poutre - 4 - attache, 16)} m={m.corde} p={[0, (poutre - 4 + attache) / 2, 0]} /> : <><M g={cyl(0.38, 0.38, poutre - 4 - Y, 16)} m={m.corde} p={[0.25 * Math.sin(tombe * 14), (poutre - 4 + Y) / 2, 0]} /><mesh material={m.corde} castShadow><tubeGeometry args={[new THREE.CatmullRomCurve3(bout.map((p) => new THREE.Vector3(...p))), 40, 0.38, 12]} /></mesh></>}
			{/* le bras qui tient la hache : tourne autour du coude, hors champ */}
			{bras ? <group position={[5.5, Y - 5.4, 0.1]} rotation-z={-hache}><mesh geometry={geo['o-poing']} material={m.manche} rotation={[0, Math.PI / 2, -Math.PI / 2, 'ZYX']} scale={0.1} castShadow receiveShadow /><group position={[-3.55, 1.5, 0.22]} rotation-y={-Math.PI / 2} scale={12}><primitive object={hache2} /></group></group> : null}
			<FouleHall geo={geo} t={t} lance={joie} />
			{/* l'homme de la plateforme */}
			<HommeSeul geo={geo} y={y} t={t} salut={joie} />
		</>
	);
};
const HommeSeul: React.FC<{geo: Foule; y: number; t: number; salut: number}> = ({geo, y, t, salut}) => {
	const R = useMemo(() => ({corps: avecRelief(new THREE.MeshPhysicalMaterial({vertexColors: true, color: new THREE.Color(0.07, 0.065, 0.08), roughness: 0.8, sheen: 0.4}), 'return .5*n3(p*1.1)+.5*n3(p*5.);', 0.03, PAREIL, '', true), tete: matTete([[0.02, 0.012, 0.008], [0.08, 0.05, 0.03]]), oeil: matOeil(new THREE.Color(0.07, 0.05, 0.03), 0.23), globe: new THREE.SphereGeometry(1.42, 24, 16), feutre: new THREE.MeshPhysicalMaterial({color: 0x0a0a0c, roughness: 0.6, sheen: 0.6, side: THREE.DoubleSide})}), []);
	const u = Math.max(0, salut);
	return <group position={[0, y, 1]} rotation-y={Math.PI + 0.12 * Math.sin(t * 0.9)} scale={0.1}><mesh geometry={geo[u > 0.1 ? 'f-manteau-leve' : 'f-manteau']} material={R.corps} castShadow receiveShadow /><group position={[0, 145, 1.5]} rotation-x={-0.12}><group position={[0, 15.4, -3.2]}><mesh geometry={geo['f-tete']} material={R.tete} castShadow receiveShadow />{[-3.2, 3.2].map((x) => <mesh key={x} geometry={R.globe} material={R.oeil} position={[x, -0.15, -6.35]} />)}{u > 0.1 ? null : <mesh geometry={HAUT()} material={R.feutre} position={[0, 7.4, 1.0]} scale={[1.10, 1.05, 1.17]} castShadow />}</group></group>{u > 0.1 ? <mesh geometry={HAUT()} material={R.feutre} position={[24, 196, -9]} rotation-z={-0.3} castShadow /> : null}</group>;
};
