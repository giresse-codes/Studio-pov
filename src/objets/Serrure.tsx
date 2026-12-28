import {useMemo} from 'react';
import * as THREE from 'three';
import {avecRelief} from './Mains';

type V3 = [number, number, number];
/** Serrure à goupilles, en millimètres. Axe z : la clé entre vers −z, porte en z = 0. On voit la coupe depuis −x (moitié x < 0 retirée). */
export const ZG = [-6, -12, -18, -24, -30], RB = 6.5, REPOS = -3.4, HAUTB = 27, FOND = -36, NEZ = 5, HS = 7, TETE_Z = 18.5;
const RG = 2, T = 2.7, BAS = -4.7;
/** Longueur des goupilles du bas : six hauteurs possibles. */
export const LB = [3, 1, 4, 2, 5].map((k) => 4.5 + 0.9 * k), haut = (k: number) => 4.5 + 0.9 * k;
export const COUPES_TOI = LB.map((l) => RB - l), COUPES_VOISIN = COUPES_TOI.map((c, i) => i === 4 ? c + 0.9 : c);
/** Hauteur du haut de la clé à l'abscisse z (clé enfoncée à fond). */
const profil = (C: number[], z: number) => { if (z < -34.6) return -99; let h = Math.min(T, -2.6 + (z + 34.6) * 1.25); C.forEach((c, i) => { h = Math.min(h, c + Math.max(0, Math.abs(z - ZG[i]) - 0.85) * 1.15); }); return h; };
/** Hauteur du bas de chaque goupille quand la clé est sortie de `d` mm. */
export const levee = (C: number[] | null, d: number) => ZG.map((z) => { let h = REPOS; if (C) for (let e = -0.6; e <= 0.61; e += 0.2) h = Math.max(h, profil(C, z - d + e) - Math.abs(e) * 0.2); return h; });

const M = (r: number, g: number, b: number, rough: number, o: THREE.MeshPhysicalMaterialParameters = {}) => new THREE.MeshPhysicalMaterial({color: new THREE.Color(r, g, b), roughness: rough, ...o});
const metal = (r: number, g: number, b: number, rough: number, relief = 'return .5*n3(p*vec3(2.2,2.2,.5))+.5*n3(p*vec3(9.,9.,1.4));', f = 0.05, o: THREE.MeshPhysicalMaterialParameters = {}) => avecRelief(M(r, g, b, rough, {metalness: 1, side: THREE.DoubleSide, ...o}), relief, f, 'diffuseColor.rgb*=.86+.24*rl;', '', true);
export const useMatSerrure = () => useMemo(() => ({
	bloc: metal(0.66, 0.45, 0.22, 0.36), coupeB: metal(0.70, 0.40, 0.14, 0.34, 'return .5*n3(p*vec3(1.,14.,1.2))+.5*n3(p*vec3(1.,30.,3.));', 0.012, {metalness: 0.95}), cyl: metal(1.0, 0.74, 0.32, 0.28), coupeC: metal(1.0, 0.72, 0.28, 0.30, 'return .5*n3(p*vec3(1.,14.,1.2))+.5*n3(p*vec3(1.,30.,3.));', 0.012, {metalness: 0.95}),
	creux: metal(0.40, 0.27, 0.13, 0.6), or: metal(1.0, 0.70, 0.22, 0.20, undefined, 0.02), bas: metal(1.0, 0.55, 0.10, 0.24, 'return n3(p*vec3(1.,8.,1.));', 0.014), acier: metal(0.78, 0.81, 0.85, 0.24, 'return n3(p*vec3(1.,8.,1.));', 0.014), argent: metal(0.84, 0.86, 0.89, 0.22, undefined, 0.02), ressort: metal(0.72, 0.75, 0.80, 0.3), noir: M(0.012, 0.010, 0.008, 0.9), came: metal(0.62, 0.65, 0.70, 0.34),
	manche: M(0.72, 0.11, 0.03, 0.32, {clearcoat: 0.8, clearcoatRoughness: 0.15}), noirc: M(0.02, 0.022, 0.026, 0.5),
}), []);
export type MatSerrure = ReturnType<typeof useMatSerrure>;
/** Couleurs de la ligne de séparation. */
export const CYAN: V3 = [0.05, 1.5, 2.1], VERT: V3 = [0.10, 1.9, 0.45], ROUGE: V3 = [2.6, 0.12, 0.06];
const lueur = new Map<string, THREE.MeshBasicMaterial>(); export const lumi = (c: V3, a = 1) => { const k = c.map((x) => x.toFixed(2)).join() + a.toFixed(2); if (!lueur.has(k)) lueur.set(k, new THREE.MeshBasicMaterial({color: new THREE.Color(...c), transparent: a < 1, opacity: a, depthWrite: a >= 1})); return lueur.get(k)!; };

const ruban = (P: [number, number][], z0: number, z1: number) => { const p: number[] = [], I: number[] = []; P.forEach(([x, y]) => p.push(x, y, z0, x, y, z1)); for (let i = 0; i < P.length - 1; i++) { const q = i * 2; I.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
const arc = (cx: number, cy: number, r: number, a: number, b: number, n = 30): [number, number][] => new Array(n + 1).fill(0).map((_, i) => { const t = a + ((b - a) * i) / n; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; });
const forme = (P: [number, number][], trous: [number, number][][] = []) => { const s = new THREE.Shape(P.map(([x, y]) => new THREE.Vector2(x, y))); trous.forEach((t) => s.holes.push(new THREE.Path(t.map(([x, y]) => new THREE.Vector2(x, y))))); return s; };
/** Plan (z, y) posé en x : la face regarde −x. */
const face = (S: THREE.Shape[], x = 0) => new THREE.ShapeGeometry(S, 24).rotateY(-Math.PI / 2).translate(x, 0, 0);
const rect = (a: number, b: number, c: number, d: number) => forme([[a, c], [b, c], [b, d], [a, d]]);
const H = Math.PI / 2;
const contour = (): [number, number][] => [...arc(0, 0, 11, -H, 0), [11, 10], ...arc(6, HAUTB - 5, 5, 0, H, 14), [0, HAUTB]];
const O: React.FC<{g: THREE.BufferGeometry; m: THREE.Material; p?: V3; r?: V3; s?: V3 | number; o?: boolean}> = ({g, m, p = [0, 0, 0], r = [0, 0, 0], s = 1, o = true}) => <mesh geometry={g} material={m} position={p} rotation={r} scale={s} castShadow={o} receiveShadow />;

const useGeo = () => useMemo(() => {
	const peigne = (y0: number, y1: number, yt: number) => { const P: [number, number][] = [[FOND, y0]]; [...ZG].reverse().forEach((z) => P.push([z - RG, y0], [z - RG, yt], [z + RG, yt], [z + RG, y0])); P.push([NEZ < 0 ? 0 : 0, y0], [0, y1], [FOND, y1]); return forme(P); };
	const C = contour(), blocAv = forme([...C, [0, RB], ...arc(0, 0, RB, H, -H)]);
	const dents: THREE.Shape[] = []; let a = NEZ; ZG.forEach((z) => { dents.push(rect(z + RG, a, T + 0.1, RB - 0.1)); a = z - RG; }); dents.push(rect(FOND, a, T + 0.1, RB - 0.1), rect(FOND, NEZ, -RB + 0.1, BAS - 0.2));
	const fond: THREE.Shape[] = [rect(FOND, NEZ, BAS - 0.2, REPOS)]; a = NEZ; ZG.forEach((z) => { const w = 1.6; fond.push(rect(z + w, a, REPOS, T + 0.1)); a = z - w; }); fond.push(rect(FOND, a, REPOS, T + 0.1));
	const r = RB - 0.1, fente: [number, number][] = [[1.2, BAS - 0.2], [1.2, T + 0.1]];
	const trouCle: [number, number][] = [[-1.2, BAS - 0.2], [1.2, BAS - 0.2], [1.2, T + 0.1], [-1.2, T + 0.1]];
	const nez = new THREE.ExtrudeGeometry(forme(arc(0, 0, r, 0, 2 * Math.PI, 60), [trouCle]), {depth: 2.4, bevelEnabled: true, bevelSize: 0.25, bevelThickness: 0.25, bevelOffset: -0.25, bevelSegments: 3, curveSegments: 40}).translate(0, 0, NEZ - 2.4);
	const nezD = new THREE.ShapeGeometry(forme([[0, -r], ...arc(0, 0, r, -H, H), [0, T + 0.1], [1.2, T + 0.1], [1.2, BAS - 0.2], [0, BAS - 0.2]])).translate(0, 0, NEZ);
	const rosP = (trou: number) => [[trou, 0], [trou, 4.2], [trou + 0.6, 4.9], [21, 4.9], [22.6, 4.2], [23.6, 2.6], [24, 0]].map(([x, y]) => new THREE.Vector2(x, y));
	return {
		coque: ruban(C, FOND, 0), blocAv: new THREE.ShapeGeometry(blocAv, 30), coupeB: face([peigne(RB, HAUTB, HAUTB - 2.4), rect(FOND, 0, -11, -RB)]), alesage: ruban(arc(0, 0, RB, -H, H), FOND, 0),
		puits: new THREE.CylinderGeometry(RG, RG, HAUTB - 2.4 - RB, 28, 1, true, 0, Math.PI).translate(0, (HAUTB - 2.4 + RB) / 2, 0), puitsC: new THREE.CylinderGeometry(RG, RG, RB - REPOS, 28, 1, true, 0, Math.PI).translate(0, (RB + REPOS) / 2, 0),
		demi: ruban(arc(0, 0, r, -H, H, 40), FOND, NEZ), coupeC: face(dents), paroi: face(fond, 1.2), plancher: ruban([[0, BAS - 0.2], [1.2, BAS - 0.2]], FOND, NEZ), plafond: ruban([[0, T + 0.1], [1.2, T + 0.1]], FOND, NEZ), nezD, nez, fente,
		ros: new THREE.LatheGeometry(rosP(RB + 0.2), 90).rotateX(H), rosD: new THREE.LatheGeometry(rosP(RB + 0.2), 60, 0, Math.PI).rotateX(H), rosTrou: new THREE.LatheGeometry(rosP(7.4), 90).rotateX(H),
		rosC: face([rect(0, 4.6, RB + 0.2, 23), rect(0, 4.6, -23, -RB - 0.2)]), cylPlein: new THREE.CylinderGeometry(r, r, -FOND + 2, 60).rotateX(H).translate(0, 0, FOND / 2 + 1), dos: new THREE.CircleGeometry(r, 50).rotateY(Math.PI).translate(0, 0, FOND),
	};
}, []);
const gb = new Map<string, THREE.BufferGeometry>();
const tige = (l: number, pointe: number) => { const k = `${l.toFixed(3)}/${pointe}`; if (!gb.has(k)) { const r = 1.8, P = pointe ? [[0, 0], [0.55, 0], [r, 1.15], [r, l - 0.22], [r - 0.22, l], [0, l]] : [[0, 0], [r - 0.22, 0], [r, 0.22], [r, l - 0.4], [r - 0.4, l], [0, l]]; gb.set(k, new THREE.LatheGeometry(P.map(([x, y]) => new THREE.Vector2(x, y)), 36)); } return gb.get(k)!; };
const RESS = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(new Array(141).fill(0).map((_, i) => { const u = i / 140, a = u * Math.PI * 2 * 6.5; return new THREE.Vector3(1.42 * Math.cos(a), u * 10, 1.42 * Math.sin(a)); })), 280, 0.24, 7);
export type EtatG = {/** bas de chaque goupille */ y: number[]; /** longueur du bas */ l?: number[]; /** 0 : d'un seul tenant, 1 : coupée */ coupe?: number[]; /** hauteur de chute, au-dessus de sa place */ chute?: number[]; ressorts?: boolean; /** couleur de la coupure */ anneau?: (V3 | null)[]; /** goupille entière éclairée */ eclat?: number[]};
/** Une goupille : bas doré, haut acier, ressort. `part` : ce qui tourne avec le cylindre. */
const Goupilles: React.FC<{e: EtatG; m: MatSerrure; part: 'bas' | 'haut'}> = ({e, m, part}) => <>{ZG.map((z, i) => { const l = e.l?.[i] ?? LB[i], c = e.coupe?.[i] ?? 1, y = e.y[i] + (e.chute?.[i] ?? 0), h = y + l + (c > 0 ? 0.10 : -0.25), an = e.anneau?.[i], dans = y < HAUTB + 60; if (!dans) return null;
	return part === 'bas' ? <group key={i} position={[0, y, z]}><O g={tige(c > 0 ? l : l + HS - 0.25, 1)} m={m.bas} />{an ? <O g={new THREE.CylinderGeometry(1.86, 1.86, 0.42, 36)} m={lumi(an)} p={[0, l - 0.16, 0]} o={false} /> : null}</group>
		: <group key={i} position={[0, 0, z]}>{c > 0 ? <O g={tige(HS, 0)} m={m.acier} p={[0, h, 0]} /> : null}{e.ressorts !== false && c >= 0 ? <O g={RESS} m={m.ressort} p={[0, h + HS, 0]} s={[1, Math.max(0.05, (HAUTB - 2.4 - h - HS) / 10), 1]} /> : null}</group>; })}</>;
/** La serrure. `coupe` : moitié avant retirée ; `ecarte` : cette moitié s'en va (0→1) ; `phi` : rotation du cylindre. */
export const Serrure: React.FC<{m: MatSerrure; e: EtatG; phi?: number; coupe?: boolean; ecarte?: number; verrou?: number; ligne?: V3 | null; /** longueur allumée de la ligne, 0→1 */ long?: number; bloc?: number; cylindre?: number; rosace?: boolean; children?: React.ReactNode; interieur?: boolean}> = ({m, e, phi = 0, coupe, ecarte = 1, verrou = 0, ligne, long = 1, bloc = 0, cylindre = 0, rosace = true, children, interieur = true}) => {
	const G = useGeo(), plein = !coupe, moitie = coupe && ecarte < 1;
	const demiBloc = <><O g={G.coque} m={m.bloc} /><O g={G.blocAv} m={m.bloc} /><O g={G.blocAv} m={m.bloc} p={[0, 0, FOND]} /><O g={G.alesage} m={m.creux} />{ZG.map((z) => <O key={z} g={G.puits} m={m.creux} p={[0, 0, z]} />)}<O g={G.coupeB} m={m.coupeB} /></>;
	const demiCyl = <><O g={G.demi} m={m.cyl} /><O g={G.coupeC} m={m.coupeC} /><O g={G.paroi} m={m.creux} /><O g={G.plancher} m={m.cyl} /><O g={G.plafond} m={m.cyl} />{ZG.map((z) => <O key={z} g={G.puitsC} m={m.creux} p={[0, 0, z]} />)}<O g={G.nezD} m={m.cyl} /></>;
	return <>
		<group position-y={bloc}>{interieur ? demiBloc : null}{plein || moitie ? <group scale={[-1, 1, 1]} position-x={moitie ? -90 * ecarte ** 2 : 0}>{interieur ? demiBloc : null}</group> : null}
			{rosace ? (coupe && ecarte > 0 ? <><O g={G.rosD} m={m.cyl} /><O g={G.rosC} m={m.coupeC} /></> : <O g={G.ros} m={m.cyl} />) : null}</group>
		<group rotation-z={phi} position-z={cylindre}>
			{interieur ? demiCyl : null}{plein ? <>{interieur ? <group scale={[-1, 1, 1]}>{demiCyl}</group> : null}<O g={G.nez} m={m.cyl} /><mesh material={m.noir} position={[0, -1, NEZ - 2.5]}><planeGeometry args={[2.6, 8]} /></mesh></> : null}
			{interieur ? <><Goupilles e={e} m={m} part="bas" /><Came m={m} /></> : null}{children}
		</group>
		{interieur ? <Goupilles e={e} m={m} part="haut" /> : null}
		{interieur ? <Verrou m={m} k={verrou} /> : null}
		{ligne ? <mesh position={[-0.12, RB, NEZ - ((NEZ - FOND) * long) / 2]} material={lumi(ligne)}><boxGeometry args={[0.3, 0.36, (NEZ - FOND) * long]} /></mesh> : null}
	</>;
};
const CAME = (() => { const s = new THREE.Shape(); s.absarc(0, 0, 7, -0.35 - H + 0.9, -0.9 - H + 0.35 + 2 * Math.PI, false); s.lineTo(-3.2, -13.5); s.absarc(0, -13.5, 3.2, Math.PI, 2 * Math.PI, false); return new THREE.ExtrudeGeometry(s, {depth: 4, bevelEnabled: true, bevelSize: 0.4, bevelThickness: 0.4, bevelSegments: 3}).translate(0, 0, FOND - 5); })();
const Came: React.FC<{m: MatSerrure}> = ({m}) => <O g={CAME} m={m.came} />;
const VER = (() => { const s = forme([[8, -30], [112, -30], [116, -26], [116, -16], [112, -12], [22, -12], [22, -19], [8, -19]]); return new THREE.ExtrudeGeometry(s, {depth: 7, bevelEnabled: true, bevelSize: 0.6, bevelThickness: 0.6, bevelSegments: 3}).translate(0, 0, FOND - 6.5); })();
/** Verrou : k = 0 sorti (fermé), 1 rentré. */
export const Verrou: React.FC<{m: MatSerrure; k: number}> = ({m, k}) => <O g={VER} m={m.acier} p={[-30 * k, 0, 0]} />;

/* ---- clés */
const cles = new Map<string, THREE.BufferGeometry>();
export const geoCle = (C: number[], simple = false) => {
	const k = C.join() + simple; if (cles.has(k)) return cles.get(k)!; const P: [number, number][] = [[NEZ + 0.6, BAS], [NEZ + 0.6, -5.8], [NEZ + 4, -5.8]], c = -1, R = 12.5; const a0 = Math.asin((-5.8 - c) / R), a1 = Math.asin((4.2 - c) / R); // tête ronde
	arc(TETE_Z, c, R, Math.PI - a0 - 2 * Math.PI, Math.PI - a1, simple ? 14 : 60).forEach((q) => P.push(q)); P.push([NEZ + 0.6, 4.2], [NEZ + 0.6, T]);
	const n = simple ? 40 : 190; for (let i = 0; i <= n; i++) { const z = NEZ + 0.4 - ((NEZ + 35) * i) / n; P.push([z, profil(C, Math.max(-34.59, z))]); } P.push([-34.6, -3.0], [-33, BAS]);
	const trou = arc(TETE_Z + 6.5, c, 2.6, 0, -2 * Math.PI, simple ? 8 : 30).slice(0, -1); const e = 1.05;
	const g = new THREE.ExtrudeGeometry(forme(P, [trou]), {depth: 2 * e - 0.4, bevelEnabled: !simple, bevelSize: 0.2, bevelThickness: 0.2, bevelOffset: -0.2, bevelSegments: 2, curveSegments: 8}).translate(0, 0, -e + 0.2).rotateY(-Math.PI / 2); cles.set(k, g); return g;
};
const RAIN = new THREE.CapsuleGeometry(0.42, 34, 6, 12).rotateX(H), LIS = new THREE.TorusGeometry(9.4, 0.42, 10, 70).rotateY(H);
/** Clé dans le repère de la serrure ; `d` : distance sortie (mm). */
export const Cle: React.FC<{C: number[]; m: THREE.Material; d?: number}> = ({C, m, d = 0}) => <group position-z={d}><O g={geoCle(C)} m={m} />{[-1, 1].map((s) => <group key={s}><O g={RAIN} m={m} p={[s * 1.0, -3.3, -12]} s={[0.5, 1, 1]} o={false} /><O g={LIS} m={m} p={[s * 1.05, -1, TETE_Z]} s={[0.7, 1, 1]} o={false} /></group>)}</group>;
/** Main qui pince la clé (repère de la serrure, mm). */
export const REP_MAIN = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0)), PRISE = new THREE.Vector3(-3.2, -38.6, -4.05);
const Q = new THREE.Quaternion().setFromRotationMatrix(REP_MAIN), DEC = PRISE.clone().multiplyScalar(10).applyQuaternion(Q);
export const MainCle: React.FC<{geo: THREE.BufferGeometry; peau: THREE.Material; d?: number}> = ({geo, peau, d = 0}) => <mesh geometry={geo} material={peau} quaternion={Q} scale={10} position={[-DEC.x, -1 - DEC.y, TETE_Z + d - DEC.z]} castShadow receiveShadow />;

/** Serrure imaginaire : un simple trou rond. */
export const Trou: React.FC<{m: MatSerrure; verrou: number}> = ({m, verrou}) => { const G = useGeo(); return <><O g={G.rosTrou} m={m.cyl} /><mesh material={m.noir} position-z={-22}><cylinderGeometry args={[7.4, 7.4, 1, 40]} /></mesh><mesh rotation-x={H} position-z={-8} material={m.creux} receiveShadow><cylinderGeometry args={[7.4, 7.4, 25, 50, 1, true]} /></mesh><Verrou m={m} k={verrou} /></>; };
export const Tournevis: React.FC<{m: MatSerrure}> = ({m}) => { const g = useMemo(() => ({lame: new THREE.CylinderGeometry(3, 3, 92, 30).rotateX(H).translate(0, 0, 32), plat: new THREE.BoxGeometry(9, 1.6, 16).translate(0, 0, -20), manche: new THREE.LatheGeometry([[0, 78], [8, 78], [11, 82], [11.5, 88], [10, 96], [13, 104], [14, 125], [14, 155], [12, 168], [7, 174], [0, 175]].map(([a, b]) => new THREE.Vector2(a, b)), 50).rotateX(H)}), []); return <><O g={g.lame} m={m.acier} /><O g={g.plat} m={m.acier} /><O g={g.manche} m={m.manche} />{new Array(8).fill(0).map((_, i) => <mesh key={i} material={m.noirc} position={[13.2 * Math.cos(i * 0.785), 13.2 * Math.sin(i * 0.785), 138]} rotation-x={H} castShadow><capsuleGeometry args={[1.6, 38, 6, 10]} /></mesh>)}</>; };
/** Petite cuillère : le manche entre dans la serrure, le cuilleron dépasse. */
export const Cuillere: React.FC<{m: MatSerrure}> = ({m}) => { const g = useMemo(() => { const n = 60, w = 14, p: number[] = [], I: number[] = []; for (let i = 0; i <= n; i++) { const u = i / n, z = -20 + 140 * u, k = Math.max(0, (z - 78) / 42), l = z < 78 ? 4.2 - 1.6 * Math.sin(Math.max(0, Math.min(1, (z + 10) / 88)) * Math.PI) + (z > 70 ? (z - 70) * 0.05 : 0) : 3 + 12.5 * Math.sqrt(Math.max(0, 1 - (2 * k - 1) ** 2)) * Math.min(1, 0.35 + k * 1.2), cr = z < 78 ? 0 : 7 * Math.sin(Math.min(1, k) * Math.PI); for (let j = 0; j <= w; j++) { const v = (j / w) * 2 - 1; p.push(v * l, -cr * (1 - v * v) + 0.3 * (1 - v * v), z); } } for (let i = 0; i < n; i++) for (let j = 0; j < w; j++) { const q = i * (w + 1) + j; I.push(q, q + w + 1, q + 1, q + 1, q + w + 1, q + w + 2); } const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); b.setIndex(I); b.computeVertexNormals(); return b; }, []); return <><O g={g} m={m.argent} /><O g={g} m={m.argent} p={[0, -0.9, 0]} /></>; };

/** Coupe de face : la goupille du haut et deux goupilles sur les côtés. `k` : arrivée de chaque côté (0→1). */
export const CoupeFace: React.FC<{m: MatSerrure; k: number[]; t: number}> = ({m, k}) => {
	const g = useMemo(() => { const R = 27, w = RG, bl: [number, number][] = arc(0, 0, R, 0, 2 * Math.PI, 90).slice(0, -1), al: [number, number][] = []; [H, 0, Math.PI].map((a) => a).sort((a, b) => a - b).forEach(() => 0);
		const dirs = [0, H, Math.PI], e = Math.asin(w / RB), P: [number, number][] = []; for (let i = 0; i < 3; i++) { const a = dirs[i], c = Math.cos(a), s = Math.sin(a), q = (r: number, o: number): [number, number] => [c * r - s * o, s * r + c * o]; P.push(q(RB * Math.cos(e), -w), q(24.5, -w), q(24.5, w), q(RB * Math.cos(e), w)); const b = i < 2 ? dirs[i + 1] : 2 * Math.PI; arc(0, 0, RB, a + e, b - e, i < 2 ? 16 : 40).forEach((x) => P.push(x)); } void al;
		const r = RB - 0.12, e2 = Math.asin(w / r), Z: [number, number][] = []; const cle: [number, number][] = [[-1.2, 1.0], [-1.2, BAS - 0.2], [1.2, BAS - 0.2], [1.2, 1.0]]; void cle;
		for (let i = 0; i < 3; i++) { const a = dirs[i], c = Math.cos(a), s = Math.sin(a), q = (l: number, o: number): [number, number] => [c * l - s * o, s * l + c * o]; Z.push(q(r * Math.cos(e2), -w), q(2.6, -w), q(2.6, w), q(r * Math.cos(e2), w)); const b = i < 2 ? dirs[i + 1] : 2 * Math.PI; arc(0, 0, r, a + e2, b - e2, i < 2 ? 16 : 40).forEach((x) => Z.push(x)); }
		const ex = (s: THREE.Shape) => new THREE.ExtrudeGeometry(s, {depth: 9, bevelEnabled: true, bevelSize: 0.15, bevelThickness: 0.15, bevelOffset: -0.15, bevelSegments: 2, curveSegments: 60}).translate(0, 0, -9); return {bloc: ex(forme(bl, [P.slice().reverse()])), cyl: ex(forme(Z, [[[-1.25, 2.0], [1.25, 2.0], [1.25, BAS - 0.2], [-1.25, BAS - 0.2]]])), cle: new THREE.BoxGeometry(2.1, 6.4, 8.4).translate(0, -1.35, -4.4)}; }, []);
	return <><O g={g.bloc} m={m.coupeC} /><O g={g.cyl} m={m.coupeB} /><O g={g.cle} m={m.or} /><mesh material={m.noir} position-z={-9.2}><circleGeometry args={[26, 60]} /></mesh>
		{[0, 1, 2].map((i) => { const v = i === 0 ? 1 : k[i - 1]; if (v <= 0) return null; const l = RB - 2.0; return <group key={i} rotation-z={i === 0 ? 0 : i === 1 ? H : -H} position-z={-2.1}><group position-y={2.0 + 46 * (1 - v)}><O g={tige(l, 1)} m={m.bas} /><O g={tige(HS, 0)} m={m.acier} p={[0, l + 0.12, 0]} /><O g={RESS} m={m.ressort} p={[0, l + HS + 0.1, 0]} s={[1, 0.92, 1]} /></group>{v >= 1 ? <mesh position={[0, RB, 0]} material={lumi(VERT)}><cylinderGeometry args={[1.88, 1.88, 0.4, 30]} /></mesh> : null}</group>; })}
		<mesh position-z={0.2} material={lumi(CYAN)}><torusGeometry args={[RB, 0.13, 8, 90]} /></mesh></>;
};
