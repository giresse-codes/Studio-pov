import {useMemo} from 'react';
import * as THREE from 'three';
import {avecRelief} from './Mains';
import {boite, MACH, RAIL, type MatAsc} from './Ascenseur';
import {Cable} from './Cable';
import {hasard} from './Billes';

type V3 = [number, number, number];
/** Roue rouge du limiteur de vitesse : axe selon x, face tournée vers la cabine (-x). La cordelette descend de part et d'autre. */
export const ROUE: V3 = [9.0, 100, 5.4], RR = 2.6, CORDE = {x: 9.0, z0: ROUE[2] - RR, z1: ROUE[2] + RR};
const cache = new Map<string, THREE.BufferGeometry>();
const g_ = (k: string, f: () => THREE.BufferGeometry) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k)!; };
const cyl = (a: number, b: number, h: number, n = 40) => g_(`c${[a, b, h, n]}`, () => new THREE.CylinderGeometry(a, b, h, n));
const plaque = (k: string, s: () => THREE.Shape, e: number, b = 0.04) => g_(k, () => { const g = new THREE.ExtrudeGeometry(s(), {depth: e - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 48}); g.translate(0, 0, -e / 2 + b); return g; });
const M: React.FC<{g: THREE.BufferGeometry; m: THREE.Material; p?: V3; r?: V3}> = ({g, m, p = [0, 0, 0], r = [0, 0, 0]}) => <mesh geometry={g} material={m} position={p} rotation={r} castShadow receiveShadow />;
const forme = (pts: [number, number][]) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
export const useMatRouge = () => useMemo(() => avecRelief(new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.60, 0.030, 0.016), roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.18}), 'return .5*n3(p*6.)+.5*n3(p*18.);', 0.006, 'diffuseColor.rgb*=.86+.24*n3(vO*1.4);', '', true), []);
const DENTS = 14;
/** `angle` : rotation ; `ecart` 0→1 : les masses s'écartent et accrochent la couronne dentée. */
export const Roue: React.FC<{m: MatAsc; angle: number; ecart: number}> = ({m, angle, ecart}) => {
	const rouge = useMatRouge();
	const jante = plaque('jante', () => { const s = new THREE.Shape(); s.absarc(0, 0, RR + 0.26, 0, Math.PI * 2); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2, h = new THREE.Path(); h.absarc(Math.cos(a) * 1.42, Math.sin(a) * 1.42, 0.60, 0, Math.PI * 2, true); s.holes.push(h); } return s; }, 0.30);
	const flasque = plaque('flasque', () => { const s = new THREE.Shape(); s.absarc(0, 0, RR + 0.26, 0, Math.PI * 2); const h = new THREE.Path(); h.absarc(0, 0, RR - 0.35, 0, Math.PI * 2, true); s.holes.push(h); return s; }, 0.12, 0.03);
	const couronne = plaque('couronne', () => { const s = new THREE.Shape(); s.absarc(0, 0, 3.75, 0, Math.PI * 2); const p: THREE.Vector2[] = []; for (let i = 0; i < DENTS; i++) { const a = (i / DENTS) * Math.PI * 2, b = ((i + 0.82) / DENTS) * Math.PI * 2; p.push(new THREE.Vector2(Math.cos(a) * 3.38, Math.sin(a) * 3.38), new THREE.Vector2(Math.cos(b) * 3.02, Math.sin(b) * 3.02)); } s.holes.push(new THREE.Path(p.reverse())); return s; }, 0.36);
	const masse = plaque('masse', () => { const s = new THREE.Shape(); s.absarc(0, 0, 2.45, -0.22, 1.75); s.absarc(0, 0, 1.25, 1.75, -0.22, true); return s; }, 0.55, 0.09);
	return (
		<group position={ROUE} rotation-y={-Math.PI / 2}>
			{/* support : platine sur le mur, paliers */}
			<M g={boite(9.4, 0.5, 2.6, 0.08)} m={m.peint} p={[0, -4.35, -0.35]} /><M g={boite(7.6, 9.6, 0.3, 0.1)} m={m.peint} p={[0, 0.2, -1.42]} />{[-3.3, 3.3].map((x) => [-3.9, 4.3].map((y) => <M key={`${x}${y}`} g={cyl(0.28, 0.28, 0.3, 6)} m={m.poli} p={[x, y, -1.2]} r={[Math.PI / 2, 0, 0]} />))}
			<M g={couronne} m={m.fer} p={[0, 0, 0.32]} />{[0, 1, 2, 3].map((i) => { const a = (i / 4) * Math.PI * 2 + Math.PI / 4; return <M key={i} g={cyl(0.22, 0.22, 1.5, 20)} m={m.poli} p={[Math.cos(a) * 3.57, Math.sin(a) * 3.57, -0.5]} r={[Math.PI / 2, 0, 0]} />; })}
			<M g={cyl(0.42, 0.42, 2.6)} m={m.poli} r={[Math.PI / 2, 0, 0]} />
			<group rotation-z={angle}>
				<M g={jante} m={rouge} /><M g={flasque} m={rouge} p={[0, 0, -0.42]} /><M g={cyl(RR, RR, 0.36, 72)} m={m.fer} p={[0, 0, -0.24]} r={[Math.PI / 2, 0, 0]} />
				<M g={cyl(0.78, 0.78, 0.5)} m={m.poli} p={[0, 0, 0.25]} r={[Math.PI / 2, 0, 0]} /><M g={cyl(0.36, 0.36, 0.3, 6)} m={m.fer} p={[0, 0, 0.62]} r={[Math.PI / 2, 0, 0]} />
				{[0, Math.PI].map((a) => <group key={a} rotation-z={a}>
					{/* masse : pivote autour de son axe et sort de la roue */}
					<group position={[1.85, -0.35, 0.58]} rotation-z={-0.36 * ecart}><group position={[-1.85, 0.35, 0]}><M g={masse} m={m.jaune} /><M g={boite(0.62, 0.42, 0.5, 0.06)} m={m.poli} p={[-0.42, 2.42, 0]} r={[0, 0, 0.17]} /></group><M g={cyl(0.2, 0.2, 0.75, 24)} m={m.poli} r={[Math.PI / 2, 0, 0]} /></group>
					<M g={cyl(0.11, 0.11, 1.5 + 0.35 * ecart, 12)} m={m.ressort} p={[-0.75, 0.55, 0.55]} r={[0, 0, 0.62]} />{new Array(9).fill(0).map((_, i) => { const u = (i / 8 - 0.5) * (1.3 + 0.3 * ecart); return <mesh key={i} geometry={g_('spire', () => new THREE.TorusGeometry(0.2, 0.05, 8, 24))} material={m.poli} position={[-0.75 - u * Math.sin(0.62), 0.55 + u * Math.cos(0.62), 0.55]} rotation={[Math.PI / 2 + 0.2, 0.62, 0]} />; })}
				</group>)}
				<M g={cyl(0.24, 0.24, 0.12, 24)} m={m.plafond} p={[0, RR - 0.18, 0.2]} r={[Math.PI / 2, 0, 0]} />
			</group>
		</group>
	);
};
/** Les deux brins de la cordelette ; `course` : longueur déjà déroulée (le brin côté cabine descend avec elle). */
export const Cordelette: React.FC<{m: MatAsc; course: number; bas: number}> = ({m, course, bas}) => {
	const h = ROUE[1] - bas, pas = (0.09 * 2.6) / 0.55, c = ((course % pas) + pas) % pas, demi = g_('demi', () => new THREE.TorusGeometry(RR + 0.03, 0.09, 10, 60, Math.PI)); // le motif torsadé se répète tous les `pas`
	return <>{[[CORDE.z0, -c], [CORDE.z1, c - pas]].map(([z, d]) => <M key={z} g={cyl(0.10, 0.10, h, 10)} m={m.cordelette} p={[CORDE.x + 0.24, bas + h / 2 + d, z]} />)}<mesh geometry={demi} material={m.cordelette} position={[ROUE[0] + 0.24, ROUE[1], ROUE[2]]} rotation-y={Math.PI / 2} castShadow /></>;
};
/** Levier (repère cabine) : relie la cordelette à l'étrier des mâchoires. `h` : montée de l'étrier. */
export const Levier: React.FC<{m: MatAsc; h: number}> = ({m, h}) => {
	const y = MACH - 3.75 + h, x = RAIL - 0.2, rouge = useMatRouge();
	return <group position={[0, y, 0]}><M g={boite(0.42, 0.42, CORDE.z0 - 0.5, 0.08)} m={rouge} p={[x, 0, (CORDE.z0 + 0.9) / 2]} /><M g={boite(CORDE.x - x + 0.7, 0.42, 0.5, 0.08)} m={rouge} p={[(CORDE.x + x) / 2, 0, CORDE.z0]} />
		<M g={cyl(0.27, 0.27, 1.5, 24)} m={m.poli} p={[CORDE.x, 0, CORDE.z0]} />{[-0.62, 0.62].map((q) => <M key={q} g={cyl(0.36, 0.36, 0.26, 6)} m={m.fer} p={[CORDE.x, q, CORDE.z0]} />)}</group>;
};
/** Pince coupe-câble géante. Origine : point de coupe ; manches vers +x ; `ferme` 0→1. */
export const Pince: React.FC<{m: MatAsc; ferme: number}> = ({m, ferme}) => {
	const a = 0.34 * (1 - ferme), rouge = useMatRouge();
	const bec = plaque('bec', () => forme([[-0.9, 0.03], [0.7, 0.03], [1.5, -0.35], [2.9, -0.55], [3.3, 0.35], [2.5, 0.95], [1.1, 1.0], [-0.2, 0.72]]), 0.62, 0.05);
	return <group>{[1, -1].map((s) => <group key={s} position={[2.1, 0, 0]} rotation-z={-s * a}><group position={[-2.1, 0, s * 0.02]} scale={[1, s, 1]}>
		<M g={bec} m={m.fer} /><M g={boite(3.2, 0.72, 0.8, 0.12)} m={m.peint} p={[4.1, 0.55, 0]} r={[0, 0, 0.10]} /><M g={cyl(0.34, 0.42, 13, 28)} m={rouge} p={[11.6, 1.75, 0]} r={[0, 0, Math.PI / 2 + 0.12]} /><M g={cyl(0.52, 0.52, 5, 28)} m={m.caoutchouc} p={[17.6, 2.47, 0]} r={[0, 0, Math.PI / 2 + 0.12]} />
	</group></group>)}<M g={cyl(0.42, 0.42, 1.0, 32)} m={m.poli} p={[2.1, 0, 0]} r={[Math.PI / 2, 0, 0]} /><M g={cyl(0.26, 0.26, 1.2, 6)} m={m.fer} p={[2.1, 0, 0]} r={[Math.PI / 2, 0, 0]} /></group>;
};
/** Amortisseur du fond : piston poli, gros ressort. `y` = hauteur actuelle du plateau ; pied à 0. */
export const Amortisseur: React.FC<{m: MatAsc; y: number}> = ({m, y}) => {
	const N = 6.5, cle = y.toFixed(3), rouge = useMatRouge();
	const res = useMemo(() => { const p: THREE.Vector3[] = [], a0 = 0.75, h = y - 0.55 - a0; for (let i = 0; i <= 240; i++) { const u = i / 240, a = u * Math.PI * 2 * N; p.push(new THREE.Vector3(Math.cos(a) * 1.12, a0 + 0.2 + u * (h - 0.4), Math.sin(a) * 1.12)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 420, 0.24, 14); }, [cle]);
	return <group><M g={boite(3.6, 0.5, 3.6, 0.1)} m={m.peint} p={[0, 0.25, 0]} />{[-1.4, 1.4].map((x) => [-1.4, 1.4].map((z) => <M key={`${x}${z}`} g={cyl(0.24, 0.24, 0.3, 6)} m={m.poli} p={[x, 0.6, z]} />))}<M g={cyl(1.5, 1.6, 0.35)} m={m.peint} p={[0, 0.62, 0]} />
		<M g={cyl(0.72, 0.72, 3.6)} m={m.jaune} p={[0, 2.4, 0]} /><M g={cyl(0.46, 0.46, y - 2, 32)} m={m.poli} p={[0, (y + 2) / 2 - 0.2, 0]} /><mesh geometry={res} material={rouge} castShadow receiveShadow /><M g={cyl(1.5, 1.5, 0.3)} m={m.peint} p={[0, y - 0.42, 0]} /><M g={cyl(1.35, 1.45, 0.3)} m={m.caoutchouc} p={[0, y - 0.14, 0]} /></group>;
};
/** Câble qui s'effiloche en `y` : `u` 0 = presque entier, 1 = plus qu'un fil. */
export const CableUse: React.FC<{x: number; y: number; y0: number; y1: number; u: number; t: number; r?: number}> = ({x, y, y0, y1, u, t, r = 0.17}) => {
	const e = 0.25 + 0.75 * u, v = 0.02 * Math.sin(t * 60) * u, fils = Math.max(1, Math.round(7 * (1 - u)));
	return <><Cable points={[[x, y1, 0], [x, (y + y1) / 2, 0], [x, y + 3, 0], [x + v, y + e, 0]]} r={r} rompu={0.25 + 0.55 * u} graine={2} /><Cable points={[[x, y0, 0], [x, (y0 + y) / 2, 0], [x, y - 3, 0], [x + v, y - e, 0]]} r={r} rompu={0.25 + 0.55 * u} graine={6} />
		{new Array(fils).fill(0).map((_, i) => { const a = (i / fils) * 6.28 + 1, q = fils > 1 ? r * 0.55 : 0; return <Cable key={i} points={[[x + q * Math.cos(a), y - e - 1.6, q * Math.sin(a)], [x + q * Math.cos(a) + v * (1 + hasard(i)), y, q * Math.sin(a)], [x + q * Math.cos(a), y + e + 1.6, q * Math.sin(a)]]} r={r * 0.36} />; })}</>;
};
