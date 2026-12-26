import {useMemo} from 'react';
import * as THREE from 'three';
import {avecRelief} from './Mains';

/** Hublot en cm : centre à l'origine, cabine vers +z, dehors vers -z. En coupe (`demi`), il ne reste que x <= 0. */
export type V3 = [number, number, number];
export const A = 12.8, B = 18.8, TROU: V3 = [0, -14.5, -4.45], RT = 0.30;
/** Faces des vitres, de la cabine vers dehors : [épaisseur, z intérieur, z extérieur]. */
export const VITRES = [{z1: 0.35, z0: 0, d: 0.6}, {z1: -4.0, z0: -4.9, d: 1.2}, {z1: -8.2, z0: -9.7, d: 1.7}] as const;
const pt = (a: number, off: number): [number, number] => { const c = Math.cos(a), s = Math.sin(a), f = (x: number) => Math.sign(x) * Math.abs(x) ** 0.62; return [(A + off) * f(c), (B + off) * f(s)]; };
export const contour = (off: number, demi = false, n = 120) => { const o: THREE.Vector2[] = [], [a, b] = demi ? [Math.PI / 2, Math.PI * 1.5] : [0, Math.PI * 2]; for (let i = 0; i < (demi ? n + 1 : n); i++) { const [x, y] = pt(a + ((b - a) * i) / n, off); o.push(new THREE.Vector2(demi && (i === 0 || i === n) ? 0 : x, y)); } return o; };
/** Bord de la vitre dans la direction `a` depuis le point `c`. */
const bord = (cx: number, cy: number, a: number, off: number): [number, number] => { let l = 0, h = 60; for (let i = 0; i < 40; i++) { const m = (l + h) / 2, x = Math.abs(cx + m * Math.cos(a)) / (A + off), y = Math.abs(cy + m * Math.sin(a)) / (B + off); if (x ** (1 / 0.31) + y ** (1 / 0.31) < 1) l = m; else h = m; } return [l * Math.cos(a), l * Math.sin(a)]; };
const extr = (s: THREE.Shape, z0: number, z1: number, biseau = 0) => { const g = new THREE.ExtrudeGeometry(s, {depth: z1 - z0 - 2 * biseau, bevelEnabled: biseau > 0, bevelSize: biseau, bevelThickness: biseau, bevelOffset: -biseau, bevelSegments: 3, curveSegments: 40}); g.translate(0, 0, z0 + biseau); return g; };
/** Paroi percée d'un ou plusieurs hublots. */
export const paroi = (off: number, z0: number, z1: number, [x0, x1, y0, y1]: [number, number, number, number], xs: number[] = [0]) => {
	const demi = x1 === 0, s = new THREE.Shape();
	if (demi) { s.moveTo(0, y1); s.lineTo(x0, y1); s.lineTo(x0, y0); s.lineTo(0, y0); contour(off, true).reverse().forEach((p) => s.lineTo(p.x, p.y)); s.closePath(); }
	else { s.moveTo(x0, y0); s.lineTo(x1, y0); s.lineTo(x1, y1); s.lineTo(x0, y1); s.closePath(); }
	xs.forEach((x) => { if (demi && x === 0) return; s.holes.push(new THREE.Path(contour(off).map((p) => new THREE.Vector2(p.x + x, p.y)))); });
	return extr(s, z0, z1);
};
/** Anneau de section fermée `profil` (débord, z) autour du hublot ; bouché aux extrémités quand il est coupé. */
export const anneau = (profil: [number, number][], demi: boolean, n = 120) => {
	const N = profil.length, p: number[] = [], id: number[] = [], [a, b] = demi ? [Math.PI / 2, Math.PI * 1.5] : [0, Math.PI * 2];
	for (let i = 0; i <= n; i++) for (const [o, z] of profil) { const [x, y] = pt(a + ((b - a) * i) / n, o); p.push(demi && (i === 0 || i === n) ? 0 : x, y, z); }
	for (let i = 0; i < n; i++) for (let j = 0; j < N; j++) { const q = i * N + j, r = i * N + ((j + 1) % N); id.push(q, q + N, r, r, q + N, r + N); }
	if (demi) { const T = THREE.ShapeUtils.triangulateShape(profil.map(([o, z]) => new THREE.Vector2(o, z)), []); for (const i of [0, n]) { const k = p.length / 3; for (const [o, z] of profil) { const [, y] = pt(a + ((b - a) * i) / n, o); p.push(0.01, y, z); } T.forEach((t) => id.push(k + t[0], k + t[1], k + t[2])); } }
	const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); return g;
};
/** Vitre, avec ou sans le petit trou. */
export const vitre = (k: number, demi: boolean, trou: boolean) => {
	const {z0, z1, d} = VITRES[k], s = new THREE.Shape(), c = contour(d, demi), b = Math.min(0.1, (z1 - z0) * 0.25);
	if (demi) { c.forEach((p, i) => i ? s.lineTo(p.x, p.y) : s.moveTo(p.x, p.y)); if (trou) { s.lineTo(0, TROU[1] - RT); s.absarc(0, TROU[1], RT, -Math.PI / 2, Math.PI / 2, true); } s.closePath(); const g = extr(s, z0, z1, 0); g.translate(0.015, 0, 0); return g; }
	s.setFromPoints(c); if (trou) { const h = new THREE.Path(); h.absarc(0, TROU[1], RT, 0, Math.PI * 2, true); s.holes.push(h); } return extr(s, z0, z1, trou ? 0 : b);
};
export const ORANGE = new THREE.Color(0.80, 0.105, 0.004), VERT = new THREE.Color(0.03, 0.42, 0.09), CLAIR = new THREE.Color(0.70, 0.86, 0.92), TRANCHE = new THREE.Color(0.22, 0.52, 0.58);
/** `teinte` : 1 = sous pression (orange), -1 = au repos (vert). */
export const Vitre: React.FC<{k: number; demi?: boolean; trou?: boolean; teinte?: number; decal?: V3; bombe?: number; alpha?: number}> = ({k, demi = false, trou = false, teinte = 0, decal = [0, 0, 0], bombe = 0, alpha = 1}) => {
	const geo = useMemo(() => vitre(k, demi, trou), [k, demi, trou]);
	const m = useMemo(() => [new THREE.MeshPhysicalMaterial({transparent: true, roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0.02, depthWrite: false}), new THREE.MeshPhysicalMaterial({transparent: true, roughness: 0.16, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide})], []);
	const c = teinte >= 0 ? ORANGE : VERT, u = Math.min(1, Math.abs(teinte));
	m[0].color.copy(CLAIR).lerp(c, u); m[0].opacity = (0.10 + 0.40 * u) * alpha; m[0].emissive.copy(c).multiplyScalar(0.22 * u);
	m[1].color.copy(TRANCHE).lerp(c, u); m[1].opacity = (0.72 + 0.23 * u) * alpha; m[1].emissive.copy(c).multiplyScalar(0.30 * u);
	const {z0, z1} = VITRES[k], z = (z0 + z1) / 2;
	return <group position={[decal[0], decal[1], decal[2] + z - bombe]} ><mesh geometry={geo} material={m} position-z={-z} renderOrder={4 - k} /></group>;
};
export type MatHublot = ReturnType<typeof matHublot>;
export const matHublot = () => {
	const p = (c: V3, r: number, o: THREE.MeshPhysicalMaterialParameters = {}) => new THREE.MeshPhysicalMaterial({color: new THREE.Color(...c), roughness: r, side: THREE.DoubleSide, ...o});
	return {
		creme: avecRelief(p([0.74, 0.67, 0.56], 0.52, {clearcoat: 0.15, clearcoatRoughness: 0.5}), 'return .5*n3(p*7.)+.5*n3(p*15.);', 0.012, '', '', true),
		peau: p([0.80, 0.81, 0.82], 0.28, {clearcoat: 0.8, clearcoatRoughness: 0.12}), alu: avecRelief(p([0.50, 0.53, 0.50], 0.42, {metalness: 0.75}), 'return n3(p*vec3(2.,30.,2.));', 0.01, 'diffuseColor.rgb*=.85+.25*rl;', '', true),
		joint: p([0.022, 0.023, 0.026], 0.62), isolant: avecRelief(p([0.95, 0.70, 0.24], 0.95), 'return .5*n3(p*1.3)+.3*n3(p*4.)+.2*n3(p*11.);', 0.10, 'diffuseColor.rgb*=.75+.4*rl;', '', true),
		rivet: p([0.72, 0.73, 0.75], 0.3, {metalness: 0.6}),
	};
};
const LEVRE: [number, number][] = [[7.0, 4.6], [7.0, 5.4], [5.4, 6.4], [3.9, 6.7], [2.9, 6.3], [2.1, 5.0], [1.3, 2.8], [0.5, 0.9], [-0.1, 0.45], [-0.1, -0.2], [0.7, -0.2], [2.2, 2.2], [3.2, 4.4], [4.0, 5.2], [5.2, 4.9]];
/** Le mur de l'avion autour du hublot : peau, cadre, joint, isolant, habillage crème. */
export const Mur: React.FC<{m: MatHublot; demi?: boolean; etendue?: [number, number, number, number]; xs?: number[]; joints?: boolean}> = ({m, demi = false, etendue = demi ? [-230, 0, -70, 62] : [-300, 300, -70, 62], xs = demi ? [0, -52, -104, -156] : [-208, -156, -104, -52, 0, 52, 104, 156, 208]}) => {
	const g = useMemo(() => ({
		peau: paroi(1.0, -11.2, -10.1, etendue, xs), isol: paroi(6.4, -9.9, 3.6, etendue, xs), pan: paroi(6.0, 4.0, 5.2, etendue, xs),
		joint: [true, false].map((d) => anneau([[0.35, -10.1], [0.35, -3.3], [2.3, -3.3], [2.3, -10.1]], d)), cadre: [true, false].map((d) => anneau([[2.3, -10.1], [2.3, -2.4], [3.4, -2.4], [3.4, -8.6], [6.3, -8.6], [6.3, -10.1]], d)), levre: [true, false].map((d) => anneau(LEVRE, d)),
		glace: new THREE.ShapeGeometry(new THREE.Shape(contour(0.6))), rivet: new THREE.SphereGeometry(0.42, 14, 8),
	}), [demi]);
	const rivets = useMemo(() => { const M: THREE.Matrix4[] = []; xs.forEach((x) => { for (let i = 0; i < 34; i++) { const [a, b] = pt((i / 34) * Math.PI * 2, 4.4); if (!demi || x + a < -0.5) M.push(new THREE.Matrix4().compose(new THREE.Vector3(x + a, b, -11.15), new THREE.Quaternion(), new THREE.Vector3(1, 1, 0.35))); } }); const i = new THREE.InstancedMesh(g.rivet, m.rivet, M.length); M.forEach((q, k) => i.setMatrixAt(k, q)); i.castShadow = true; i.frustumCulled = false; return i; }, [demi]);
	return <>
		<mesh geometry={g.peau} material={m.peau} castShadow receiveShadow /><mesh geometry={g.isol} material={m.isolant} castShadow receiveShadow /><mesh geometry={g.pan} material={m.creme} castShadow receiveShadow /><primitive object={rivets} />
		{xs.map((x) => { const d = demi && x === 0 ? 0 : 1; return <group key={x} position-x={x}><mesh geometry={g.joint[d]} material={m.joint} receiveShadow /><mesh geometry={g.cadre[d]} material={m.alu} castShadow receiveShadow /><mesh geometry={g.levre[d]} material={m.creme} castShadow receiveShadow />
			{x !== 0 ? <mesh geometry={g.glace} position-z={-8.4} renderOrder={1}><meshPhysicalMaterial color="#cfe3ea" transparent opacity={0.10} roughness={0.03} clearcoat={1} depthWrite={false} side={THREE.DoubleSide} /></mesh> : null}</group>; })}
	</>;
};
/* ---- fissures et éclats : les mêmes cellules servent aux deux */
const alea = (n: number) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const cellules = (k: number, cx: number, cy: number, g0: number) => {
	const R = 15, F = [0, 0.10, 0.27, 0.50, 0.76, 1], P: [number, number][][] = [];
	for (let i = 0; i < R; i++) { const a = ((i + 0.55 * (alea(i + g0) - 0.5)) / R) * Math.PI * 2; P.push(F.map((f, j) => { const w = a + (j > 0 && j < 5 ? 0.16 * (alea(i * 7 + j * 13 + g0) - 0.5) : 0), [x, y] = bord(cx, cy, w, VITRES[k].d), q = j > 0 && j < 5 ? f * (0.8 + 0.4 * alea(i * 3 + j * 5 + g0)) : f; return [cx + x * q, cy + y * q]; })); }
	return P;
};
export const Fissure: React.FC<{k: number; c: [number, number]; u: number; graine?: number; anneaux?: boolean; decal?: V3; demi?: boolean}> = ({k, c, u, graine = 1, anneaux = true, decal = [0, 0, 0], demi = false}) => {
	const geo = useMemo(() => {
		const P = cellules(k, c[0], c[1], graine), p: number[] = [], d: number[] = [], id: number[] = [], z = VITRES[k];
		const trait = (a: [number, number], b: [number, number], e: number) => { const n = 7, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L; let q = -1; for (let i = 0; i <= n; i++) { const s = i / n, w = i && i < n ? (alea(p.length + i) - 0.5) * L * 0.09 : 0, x = a[0] + (b[0] - a[0]) * s + nx * w, y = a[1] + (b[1] - a[1]) * s + ny * w, r = Math.hypot(x - c[0], y - c[1]) / 34, h = e * (1 - r * 0.7); const o = p.length / 3; p.push(x + nx * h, y + ny * h, z.z0 - 0.03, x - nx * h, y - ny * h, z.z0 - 0.03, x + nx * h * 0.6, y + ny * h * 0.6, z.z1 + 0.03, x - nx * h * 0.6, y - ny * h * 0.6, z.z1 + 0.03); d.push(r, r, r, r); if (q >= 0) id.push(q, q + 1, o, o, q + 1, o + 1, q + 2, q + 3, o + 2, o + 2, q + 3, o + 3); q = o; } };
		P.forEach((r, i) => { for (let j = 0; j < 5; j++) trait(r[j], r[j + 1], 0.055); if (anneaux) for (let j = 1; j < 5; j++) if (alea(i * 5 + j * 3 + graine) < 0.72) trait(r[j], P[(i + 1) % P.length][j], 0.032); });
		const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('dist', new THREE.Float32BufferAttribute(d, 1)); g.setIndex(id); return g;
	}, [k, c[0], c[1], graine, anneaux]);
	const m = useMemo(() => new THREE.ShaderMaterial({transparent: true, side: THREE.DoubleSide, depthWrite: false, uniforms: {u: {value: 0}, dm: {value: demi ? 1 : 0}}, vertexShader: 'attribute float dist; varying float r,vx; void main(){ r=dist; vx=position.x; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying float r,vx; uniform float u,dm; void main(){ if(r>u||(dm>.5&&vx>0.)) discard; gl_FragColor=vec4(1.5,1.6,1.7,.92); }'}), []);
	m.uniforms.u.value = u; return u > 0 ? <mesh geometry={geo} material={m} position={decal} renderOrder={6} /> : null;
};
/** `age` : temps depuis l'éclatement ; `garde` : part des morceaux qui restent en place. */
export const Eclats: React.FC<{k: number; c: [number, number]; age: number; graine?: number; garde?: number; demi?: boolean}> = ({k, c, age, graine = 1, garde = 0, demi = false}) => {
	const P = useMemo(() => {
		const C = cellules(k, c[0], c[1], graine), {z0, z1} = VITRES[k], o: {g: THREE.BufferGeometry; x: number; y: number; r: number; a: number; tient: boolean}[] = [];
		C.forEach((r, i) => { const s = C[(i + 1) % C.length]; for (let j = 0; j < 5; j++) { const q = j ? [r[j], r[j + 1], s[j + 1], s[j]] : [r[0], r[1], s[1]], x = q.reduce((v, w) => v + w[0], 0) / q.length, y = q.reduce((v, w) => v + w[1], 0) / q.length, f = new THREE.Shape(q.map((w) => new THREE.Vector2(w[0] - x, w[1] - y))), n = i * 5 + j; o.push({g: extr(f, z0, z1), x, y, r: Math.hypot(x - c[0], y - c[1]), a: n, tient: j >= 2 && alea(n * 3 + 1) < garde || (garde > 0 && j >= 3)}); } });
		return o;
	}, [k, c[0], c[1], graine, garde]);
	const m = useMemo(() => [new THREE.MeshPhysicalMaterial({color: CLAIR, transparent: true, opacity: 0.17, roughness: 0.04, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false}), new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.5, 0.80, 0.86), transparent: true, opacity: 0.6, roughness: 0.15, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false})], []);
	return <>{P.map((e, i) => { const a = e.tient ? 0 : Math.max(0, age - e.r * 0.008), v = 95 * (1 - Math.exp(-a * 1.5)) * (0.65 + 0.7 * alea(e.a + 5)), w = (s: number) => (alea(e.a * 3 + s) - 0.5) * 9 * a; if ((!e.tient && a > 2) || (demi && e.x > -1.5)) return null; return <mesh key={i} geometry={e.g} material={m} renderOrder={5} position={[e.x + (e.x - c[0]) * a * 0.9, e.y + (e.y - c[1]) * a * 0.9 - 22 * a * a, -v]} rotation={[w(1), w(2), w(3)]} castShadow />; })}</>;
};
/* ---- givre, étoile de glace */
const givreMat = (t: THREE.Texture) => new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: {t: {value: t}, u: {value: 0}, libre: {value: 0}, px: {value: 1 / 832}}, vertexShader: 'varying vec2 w; void main(){ w=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
	fragmentShader: 'varying vec2 w; uniform sampler2D t; uniform float u,px,libre; void main(){ if(length(w-.5)<libre) discard; vec2 s=texture2D(t,w).rg; float a=1.-smoothstep(u-.05,u+.012,s.r); vec2 g=vec2(texture2D(t,w+vec2(px,0.)).g-texture2D(t,w-vec2(px,0.)).g,texture2D(t,w+vec2(0.,px)).g-texture2D(t,w-vec2(0.,px)).g); float l=.62+.9*dot(g,vec2(.7,.55))+.35*s.g; float d=clamp(s.g*1.15,0.,1.); a*=step(s.r,.992); gl_FragColor=vec4(vec3(.62,.76,.92)*l*1.15,a*(.30*step(.02,s.g)+.66*d)); }'});
export const Givre: React.FC<{tex: THREE.Texture; u: number; z: number; off?: number}> = ({tex, u, z, off = 1}) => {
	const g = useMemo(() => { const q = new THREE.ShapeGeometry(new THREE.Shape(contour(off))), p = q.attributes.position, v = q.attributes.uv; for (let i = 0; i < p.count; i++) v.setXY(i, p.getX(i) / (2 * (A + off)) + 0.5, p.getY(i) / (2 * (B + off)) + 0.5); return q; }, []), m = useMemo(() => givreMat(tex), [tex]);
	m.uniforms.u.value = u; return u > 0 ? <mesh geometry={g} material={m} position-z={z} renderOrder={3} /> : null;
};
export const Etoile: React.FC<{tex: THREE.Texture; u: number; taille?: number; z?: number}> = ({tex, u, taille = 4.2, z = VITRES[1].z1 + 0.03}) => { const m = useMemo(() => givreMat(tex), [tex]); m.uniforms.u.value = u; m.uniforms.px.value = 1 / 768; m.uniforms.libre.value = (RT + 0.03) / taille; return u > 0 ? <mesh material={m} position={[TROU[0], TROU[1], z]} renderOrder={5}><planeGeometry args={[taille, taille]} /></mesh> : null; };
/** Chanfrein brillant du trou, vu de très près. */
export const BordTrou: React.FC = () => { const g = useMemo(() => new THREE.LatheGeometry([[RT, -0.45], [RT, 0.36], [RT + 0.035, 0.425], [RT + 0.10, 0.462], [RT + 0.115, 0.455]].map(([x, y]) => new THREE.Vector2(x, y)), 96), []); return <mesh geometry={g} position={TROU} rotation-x={Math.PI / 2} renderOrder={5}><meshPhysicalMaterial color="#b9d6dd" roughness={0.16} metalness={0.25} clearcoat={1} transparent opacity={0.86} side={THREE.DoubleSide} envMapIntensity={1.5} /></mesh>; };
/* ---- flèches de pression et air */
const FL = (() => { const s = new THREE.Shape(); ([[0, 1.15], [0, 2.6], [-4.4, 0], [0, -2.6], [0, -1.15], [6.2, -1.15], [6.2, 1.15]] as [number, number][]).forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); const g = new THREE.ExtrudeGeometry(s, {depth: 0.9, bevelEnabled: true, bevelSize: 0.28, bevelThickness: 0.28, bevelSegments: 4}); g.translate(4.4, 0, -0.45); g.rotateY(-Math.PI / 2); return g; })();
/** Flèche dont la pointe est en `p`, dirigée vers -z (`sens` = 1) ou +z (-1). */
export const Fleche: React.FC<{p: V3; sens?: number; taille?: number; k?: number; vert?: boolean; tour?: V3}> = ({p, sens = 1, taille = 1, k = 1, vert, tour}) => k <= 0.01 ? null : <mesh geometry={FL} position={p} rotation={tour ?? [0, sens > 0 ? 0 : Math.PI, 0]} scale={[taille * k, taille * k, taille * k]} castShadow><meshPhysicalMaterial color={vert ? VERT : ORANGE} emissive={vert ? VERT : ORANGE} emissiveIntensity={0.28} roughness={0.35} clearcoat={0.7} /></mesh>;
export const Grains: React.FC<{pts: V3[]; r?: number; couleur?: string; alpha?: number; etire?: V3}> = ({pts, r = 0.3, couleur = '#ffe2bd', alpha = 0.85, etire = [1, 1, 1]}) => {
	const i = useMemo(() => { const q = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshStandardMaterial({color: couleur, emissive: couleur, emissiveIntensity: 0.35, transparent: true, opacity: alpha, roughness: 0.4}), 900); q.frustumCulled = false; q.renderOrder = 6; return q; }, [couleur, alpha]);
	i.count = Math.min(900, pts.length); const M = new THREE.Matrix4(); pts.slice(0, 900).forEach((p, k) => i.setMatrixAt(k, M.makeScale(r * etire[0], r * etire[1], r * etire[2]).setPosition(...p))); i.instanceMatrix.needsUpdate = true; return <primitive object={i} />;
};
/** Mèche hélicoïdale (axe z, pointe vers -z à l'origine) et son mandrin. */
export const Meche: React.FC<{angle: number}> = ({angle}) => {
	const g = useMemo(() => { const NA = 72, NZ = 260, L = 9, p: number[] = [], id: number[] = []; for (let i = 0; i <= NZ; i++) for (let j = 0; j <= NA; j++) { const z = (i / NZ) * L, a = (j / NA) * Math.PI * 2, f = Math.cos(2 * (a - z * 2.3)), fl = z < 7.4 ? Math.max(0, 1 - ((f + 1) / 0.95) ** 2) : 0, r = Math.min(RT * 0.97, 0.012 + z * 0.62) * (1 - 0.52 * fl); p.push(r * Math.cos(a), r * Math.sin(a), z); } for (let i = 0; i < NZ; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; id.push(a, a + 1, b, b, a + 1, b + 1); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setIndex(id); q.computeVertexNormals(); return q; }, []);
	const man = useMemo(() => new THREE.LatheGeometry([[0.32, 7.6], [0.75, 7.8], [1.5, 9.2], [1.75, 9.6], [1.75, 13], [1.6, 13.2], [2.2, 13.4], [2.2, 30]].map(([x, y]) => new THREE.Vector2(x, y)), 48), []);
	return <group rotation-z={angle}><mesh geometry={g} castShadow><meshPhysicalMaterial color="#c9ccd2" metalness={0.9} roughness={0.2} side={THREE.DoubleSide} /></mesh><mesh geometry={man} rotation-x={Math.PI / 2} castShadow><meshPhysicalMaterial color="#3a3f47" metalness={0.8} roughness={0.32} side={THREE.DoubleSide} /></mesh>{[0, 1, 2].map((i) => <mesh key={i} position={[1.7 * Math.cos(i * 2.094), 1.7 * Math.sin(i * 2.094), 11.3]} rotation-z={i * 2.094}><boxGeometry args={[0.2, 0.7, 2.6]} /><meshPhysicalMaterial color="#15171a" roughness={0.5} /></mesh>)}</group>;
};
