import {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {anneau, contour, type MatHublot} from '../objets/Hublot';
import {avecRelief} from '../objets/Mains';
import type {Matiere} from './Lieu';

export const SOL = -114, ASSISE = -77;
const bt = new Map<string, THREE.BufferGeometry>();
const boite = (x: number, y: number, z: number, r = 1) => { const k = [x, y, z, r].join(); if (!bt.has(k)) bt.set(k, new RoundedBoxGeometry(x, y, z, 5, Math.min(r, x / 2.01, y / 2.01, z / 2.01))); return bt.get(k)!; };
export const useMatCabine = (laine: Matiere) => useMemo(() => {
	const [a, b, c] = [laine.diff, laine.relief, laine.rug].map((t) => { const q = t.clone(); q.wrapS = q.wrapT = THREE.RepeatWrapping; q.repeat.set(2.2, 2.6); q.needsUpdate = true; return q; });
	const s = (r: number, v: number, u: number) => new THREE.MeshPhysicalMaterial({map: a, normalMap: b, roughnessMap: c, normalScale: new THREE.Vector2(1.3, 1.3), color: new THREE.Color(r, v, u), sheen: 0.5, sheenRoughness: 0.6, sheenColor: new THREE.Color(0.35, 0.45, 0.6)});
	return {siege: s(0.42, 0.66, 1.02), clair: s(0.95, 1.12, 1.35), coque: new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.44, 0.46, 0.48), roughness: 0.42, clearcoat: 0.3}), sombre: new THREE.MeshPhysicalMaterial({color: '#23272c', roughness: 0.5}), tetiere: new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.80, 0.78, 0.72), roughness: 0.85}),
		moquette: avecRelief(new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.10, 0.14, 0.20), roughness: 1}), 'return .6*n3(p*2.)+.4*n3(p*5.);', 0.09, 'diffuseColor.rgb*=.5+.9*rl;', '', true), plafond: new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.80, 0.78, 0.73), roughness: 0.5, clearcoat: 0.2, side: THREE.DoubleSide}), lampe: new THREE.MeshStandardMaterial({color: '#fff', emissive: new THREE.Color(1, 0.93, 0.80), emissiveIntensity: 2.2})};
}, [laine]);
export type MatCabine = ReturnType<typeof useMatCabine>;
/** Fauteuil tourné vers -x ; `x` : dos du passager. */
export const Siege: React.FC<{m: MatCabine; x: number; z: number; accoudoirs?: boolean}> = ({m, x, z}) => <group position={[x, 0, z]}>
	<mesh geometry={boite(50, 15, 43, 5)} material={m.siege} position={[-15, ASSISE - 7, 0]} castShadow receiveShadow />
	<group position={[12, ASSISE - 6, 0]} rotation-z={-0.12}>
		<mesh geometry={boite(11, 72, 43, 5)} material={m.siege} position={[5, 36, 0]} castShadow receiveShadow />{[-1, 1].map((s) => <mesh key={s} geometry={boite(8, 60, 7, 3.4)} material={m.siege} position={[0.5, 34, s * 17.6]} castShadow receiveShadow />)}
		<mesh geometry={boite(4.6, 74, 40, 2)} material={m.coque} position={[11, 35, 0]} castShadow receiveShadow />
		<mesh geometry={boite(11, 23, 34, 4.5)} material={m.clair} position={[3.4, 76, 0]} castShadow receiveShadow /><mesh geometry={boite(11.6, 13, 27, 3)} material={m.tetiere} position={[3.2, 81, 0]} castShadow receiveShadow />
		<mesh geometry={boite(1.6, 21, 34, 0.7)} material={m.coque} position={[14, 44, 0]} castShadow receiveShadow /><mesh geometry={boite(1.0, 3.4, 5, 0.5)} material={m.sombre} position={[15, 55.5, 0]} />
	</group>
	{[-1, 1].map((s) => <group key={s} position={[-8, ASSISE + 16, s * 22.5]}><mesh geometry={boite(38, 3.6, 4.6, 1.7)} material={m.sombre} castShadow receiveShadow /><mesh geometry={boite(5, 22, 3, 1)} material={m.coque} position={[14, -11, 0]} castShadow /></group>)}
	{[-14, 8].map((q) => <mesh key={q} geometry={boite(3.4, 24, 32, 1)} material={m.sombre} position={[q - 6, SOL + 12, 0]} castShadow />)}
</group>;
/** Coffres à bagages, plafond, bandeau lumineux, sol. */
export const Cabine: React.FC<{m: MatCabine; h: MatHublot; rangs: number[]; places?: number[]; sauf?: [number, number][]; long?: [number, number]; fond?: boolean}> = ({m, h, rangs, places = [32, 77, 122, 248, 293, 338], sauf = [], long = [-420, 420], fond = true}) => {
	const L = long[1] - long[0], g = useMemo(() => {
		const prof = (pts: [number, number][]) => { const s = new THREE.Shape(); pts.forEach(([z, y], i) => i ? s.lineTo(z, y) : s.moveTo(z, y)); s.closePath(); const q = new THREE.ExtrudeGeometry(s, {depth: L, bevelEnabled: false}); q.rotateY(-Math.PI / 2); q.translate(long[1], 0, 0); return q; };
		const arc = (z: number, y: number, r: number, a: number, b: number): [number, number][] => new Array(9).fill(0).map((_, i) => { const u = a + ((b - a) * i) / 8; return [z + r * Math.cos(u), y + r * Math.sin(u)]; });
		return {levre: anneau([[7, 0], [7, 1.5], [4, 3], [1.5, 2], [0, 0.2], [0, 0]], false), verre: new THREE.ShapeGeometry(new THREE.Shape(contour(0.5))), coffre: prof([[4, 60], ...arc(80, 70, 10, -Math.PI / 2, 0.15), ...arc(76, 92, 10, 0.15, 1.3), [40, 108], [4, 108]]), bas: prof([[4, -62], [4, -70], [7, -72], [7, SOL], [2, SOL], [2, -62]]), plafond: prof([[78, 103], [120, 112], [250, 112], [292, 103], [292, 105], [250, 114.5], [120, 114.5], [78, 105]])};
	}, [L]);
	return <>
		{[0, 1].map((s) => <group key={s} position-z={s ? 370 : 0} scale={[1, 1, s ? -1 : 1]}><mesh geometry={g.coffre} material={m.plafond} castShadow receiveShadow />{fond || !s ? <mesh geometry={g.bas} material={h.creme} receiveShadow /> : null}
			{new Array(Math.ceil(L / 104)).fill(0).map((_, i) => <group key={i} position={[long[0] + 52 + i * 104, 0, 0]}><mesh geometry={boite(0.5, 36, 1, 0.2)} material={m.sombre} position={[0, 78, 89.6]} rotation-x={0.1} /><mesh geometry={boite(9, 2.4, 1.6, 0.8)} material={m.coque} position={[46, 68, 89.6]} castShadow /></group>)}
			<mesh geometry={boite(L, 1.6, 5, 0.6)} material={m.lampe} position={[(long[0] + long[1]) / 2, 107, 74]} /></group>)}
		{fond ? <group position={[0, 0, 366]}><mesh geometry={boite(L, 124, 2, 0.4)} material={h.creme} position={[(long[0] + long[1]) / 2, -1, 0]} receiveShadow />{new Array(Math.floor(L / 52)).fill(0).map((_, i) => <group key={i} position={[long[0] + 26 + i * 52, 0, -1.2]} rotation-y={Math.PI}><mesh geometry={g.levre} material={h.creme} /><mesh geometry={g.verre} position-z={0.3}><meshBasicMaterial color={new THREE.Color(0.40, 0.55, 0.78)} /></mesh></group>)}</group> : null}
		<mesh geometry={g.plafond} material={m.plafond} receiveShadow />
		<mesh geometry={boite(L, 6, 372, 0.5)} material={m.moquette} position={[(long[0] + long[1]) / 2, SOL - 3, 185]} receiveShadow />
		{rangs.flatMap((x) => places.filter((z) => !sauf.some((q) => q[0] === x && q[1] === z)).map((z) => <Siege key={`${x} ${z}`} m={m} x={x} z={z} />))}
	</>;
};
/** Buse d'air et liseuses au-dessus des sièges. */
export const Buses: React.FC<{m: MatCabine; x: number}> = ({m, x}) => <group position={[x, 59, 48]}><mesh geometry={boite(34, 3, 26, 1.2)} material={m.coque} castShadow />{[-8, 0, 8].map((z) => <group key={z} position={[-6, -1.6, z]}><mesh rotation-x={Math.PI / 2}><torusGeometry args={[2.0, 0.55, 14, 32]} /><meshPhysicalMaterial color="#d9dcde" roughness={0.3} metalness={0.4} /></mesh><mesh position-y={-0.4}><sphereGeometry args={[1.35, 24, 14]} /><meshPhysicalMaterial color="#5a6066" roughness={0.35} /></mesh></group>)}{[-6, 6].map((z) => <mesh key={z} position={[8, -1.5, z]} rotation-x={Math.PI / 2}><circleGeometry args={[1.7, 30]} /><meshStandardMaterial color="#fff" emissive="#fff1d2" emissiveIntensity={1.6} side={THREE.DoubleSide} /></mesh>)}</group>;
/** Fuselage coupé en travers : l'anneau, la peau, et la cabine derrière. */
export const Tronc: React.FC<{h: MatHublot; gonfle?: number}> = ({h, gonfle = 0}) => {
	const g = useMemo(() => {
		const an = (R: number, r: number, d: number) => { const s = new THREE.Shape(); s.absarc(0, 0, R, 0, Math.PI * 2); const t = new THREE.Path(); t.absarc(0, 0, r, 0, Math.PI * 2, true); s.holes.push(t); const q = new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: false, curveSegments: 120}); q.rotateY(-Math.PI / 2); return q; };
		return {peau: an(203, 200.5, 600), isol: an(200.4, 189, 599), pan: an(189, 186.5, 600), cadre: an(200, 192, 5), levre: anneau([[7, 0], [7, 3], [4, 5], [1.5, 3], [0, -1], [0, -3], [3, -2]], false), verre: new THREE.ShapeGeometry(new THREE.Shape(contour(0.5)))};
	}, []);
	return <group position={[0, -22, 185]} scale={[1, 1 + gonfle, 1 + gonfle]}><mesh geometry={g.peau} material={h.peau} castShadow receiveShadow /><mesh geometry={g.isol} material={h.isolant} receiveShadow /><mesh geometry={g.pan} material={h.creme} receiveShadow /><mesh geometry={g.cadre} material={h.alu} position-x={1.5} castShadow />
		{[1, -1].flatMap((s) => [0, 1, 2, 3, 4, 5].map((i) => <group key={`${s}${i}`} position={[-24 - i * 52, 22, -s * 184]} rotation-y={s > 0 ? 0 : Math.PI}><mesh geometry={g.levre} material={h.creme} /><mesh geometry={g.verre} position-z={0.5}><meshBasicMaterial color={new THREE.Color(0.62, 0.80, 1.05)} /></mesh></group>))}</group>;
};
