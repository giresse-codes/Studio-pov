import {useMemo} from 'react';
import * as THREE from 'three';
import {BRUIT} from './Mains';

type V3 = [number, number, number];
export const alea = (n: number) => { const x = Math.sin(n * 91.7 + 3.1) * 24634.6345; return x - Math.floor(x); };
/** Fichier de outils/pates6.py : positions des deux bouts de chaque penne, image par image, et chemin de la fourchette. */
export type Tas = {n: number; images: number; trou: number; pts: Float32Array; fourche: Float32Array};
export const ouvrirTas = (b: ArrayBuffer): Tas => { const h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 0, 512))), k = h.n * h.images * 6; return {...h, pts: new Float32Array(b, 512, k), fourche: new Float32Array(b, 512 + k * 4, h.images * 3)}; };
/** Penne `i` à l'image `f` (fraction admise) : centre et direction. */
export const penne = (T: Tas, i: number, f: number) => { const a = Math.max(0, Math.min(T.images - 1, f)), k = Math.floor(a), q = a - k, l = Math.min(T.images - 1, k + 1), v = (e: number, c: number) => T.pts[(k * T.n + i) * 6 + e * 3 + c] * (1 - q) + T.pts[(l * T.n + i) * 6 + e * 3 + c] * q;
	const A = new THREE.Vector3(v(0, 0), v(0, 1), v(0, 2)), B = new THREE.Vector3(v(1, 0), v(1, 1), v(1, 2)); return {c: A.clone().add(B).multiplyScalar(0.5), d: B.sub(A).normalize()}; };
export const geoPenne = (() => { let g: THREE.BufferGeometry | null = null; return () => { if (g) return g;
	// tube creux, bouts coupés en biais, longueur 4,1 selon y
	const NR = 28, prof: [number, number][] = [[0.36, -1], [0.44, -1], [0.52, -0.965], [0.52, -0.5], [0.52, 0], [0.52, 0.5], [0.52, 0.965], [0.44, 1], [0.36, 1], [0.36, 0], [0.36, -1]], p: number[] = [], idx: number[] = [];
	prof.forEach(([r, y]) => { for (let j = 0; j <= NR; j++) { const a = (j / NR) * 6.28318, x = Math.cos(a) * r, z = Math.sin(a) * r; p.push(x, y * 1.72 + 0.62 * x * Math.sign(y) * Math.min(1, Math.abs(y) * 1.2), z); } });
	for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < NR; j++) { const a = i * (NR + 1) + j, b = a + NR + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
	g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }; })();
/** Teinte « température » : −1 bleu glacé, 0 couleur naturelle, 1 orange brûlant. */
const CHALEUR = `vec3 chaleur(vec3 c, float t){ float l=dot(c,vec3(.35,.5,.15)); c=mix(c,vec3(1.0,.155,.004)*(.40+1.05*l),clamp(t,0.,1.)*.92); return mix(c,vec3(.015,.13,.72)*(.38+1.5*l),clamp(-t,0.,1.)*.95); }`;
const PATE = `float ma=smoothstep(.36,.66,.6*n3(vO*.85+vG*17.)+.4*n3(vO*2.6+vG*5.));
	vec3 pa=mix(vec3(.80,.53,.20),vec3(.62,.36,.10),n3(vO*1.4+vG*9.)*.6), sa=mix(vec3(.60,.075,.018),vec3(.42,.035,.010),n3(vO*3.+vG)); diffuseColor.rgb=chaleur(mix(pa,sa,ma*.92),vT6);`;
export const matPate = () => {
	const m = new THREE.MeshPhysicalMaterial({color: 0xffffff, roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.22, envMapIntensity: 0.8, side: THREE.DoubleSide});
	m.onBeforeCompile = (s) => {
		s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aT; varying vec3 vO; varying float vT6,vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position; vT6=aT.x; vG=aT.y;');
		s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vO; varying float vT6,vG; ${BRUIT}\n${CHALEUR}`).replace('#include <color_fragment>', `#include <color_fragment>\n${PATE}`)
			.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*(max(0.,vT6)*.42+max(0.,-vT6)*.18);')
			.replace('#include <normal_fragment_maps>', `{ float r=length(vO.xz), a=atan(vO.z,vO.x); float st=sin(a*20.)*step(.47,r)*(1.-.7*ma); vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition); float h=st*.030+ma*.05*n3(vO*4.), hx=dFdx(h),hy=dFdy(h); vec3 r1=cross(dy,normal),r2=cross(normal,dx); float dt=dot(dx,r1); normal=normalize(abs(dt)*normal-sign(dt)*(hx*r1+hy*r2)); }`);
	};
	m.customProgramCacheKey = () => 'penne6'; return m;
};
export type Temp = (p: THREE.Vector3, i: number) => number;
const HAUT = new THREE.Vector3(0, 1, 0);
export const Pates: React.FC<{tas: Tas; image?: number; temp: Temp; /** coupe : ne garde que z < 0 */ coupe?: boolean; /** pose propre à certaines pâtes */ ajuste?: (i: number, c: THREE.Vector3, q: THREE.Quaternion) => number | void}> = ({tas, image = 0, temp, coupe, ajuste}) => {
	const im = useMemo(() => { const g = geoPenne().clone(); g.setAttribute('aT', new THREE.InstancedBufferAttribute(new Float32Array(tas.n * 2), 2)); const m = matPate(); if (coupe) m.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 0, -1), 0)]; const x = new THREE.InstancedMesh(g, m, tas.n); x.frustumCulled = false; x.castShadow = x.receiveShadow = true; return x; }, [tas, coupe]);
	const at = im.geometry.attributes.aT as THREE.InstancedBufferAttribute, M = new THREE.Matrix4(), U = new THREE.Vector3(1, 1, 1);
	for (let i = 0; i < tas.n; i++) { const {c, d} = penne(tas, i, image), q = new THREE.Quaternion().setFromUnitVectors(HAUT, d).multiply(new THREE.Quaternion().setFromAxisAngle(HAUT, alea(i) * 6.283)); const T = temp(c, i), e = ajuste?.(i, c, q); M.compose(c, q, U.setScalar(typeof e === 'number' ? e : 1)); im.setMatrixAt(i, M); at.setXY(i, T, alea(i + 500)); }
	im.instanceMatrix.needsUpdate = at.needsUpdate = true;
	return <primitive object={im} />;
};
/** Une penne seule (au bout de la fourchette). */
export const Penne: React.FC<{temp: number; graine?: number}> = ({temp, graine = 3}) => {
	const im = useMemo(() => { const g = geoPenne().clone(); g.setAttribute('aT', new THREE.InstancedBufferAttribute(new Float32Array(2), 2)); const x = new THREE.InstancedMesh(g, matPate(), 1); x.frustumCulled = false; x.castShadow = x.receiveShadow = true; x.setMatrixAt(0, new THREE.Matrix4()); return x; }, []);
	const at = im.geometry.attributes.aT as THREE.InstancedBufferAttribute; at.setXY(0, temp, alea(graine)); at.needsUpdate = true;
	return <primitive object={im} />;
};
/** Sauce sous les pâtes : nappe épaisse, bosselée. `trou` 0→1 : le centre se vide. */
export const Sauce: React.FC<{h?: number; trou?: number; coupe?: boolean}> = ({h = 3.1, trou = 0, coupe}) => {
	const g = useMemo(() => new THREE.CircleGeometry(1, 96, 0, 6.2832), []), geo = useMemo(() => { const a = new THREE.BufferGeometry(), p: number[] = [], id: number[] = [], NR = 40, NA = 96; for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) p.push(i / NR, 0, (j / NA) * 6.28318); for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const q = i * (NA + 1) + j; id.push(q, q + 1, q + NA + 1, q + 1, q + NA + 2, q + NA + 1); } a.userData.o = p.slice(); a.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); a.setIndex(id); return a; }, []);
	void g; const o = geo.userData.o as number[], P = geo.attributes.position as THREE.BufferAttribute;
	for (let k = 0; k < P.count; k++) { const u = o[k * 3], a = o[k * 3 + 2], r = u * (10.2 + 0.5 * Math.sin(a * 5) + 0.3 * Math.sin(a * 11 + 1)), plein = h * (1 - u ** 2.4), anneau = 1.5 * Math.exp(-(((r - 7.4) / 2.0) ** 2)) + 0.10 * (r > 3.2 ? 1 : 0.6); P.setXYZ(k, r * Math.cos(a), 0.56 + 0.46 * Math.max(0, r - 7.8) + (plein * (1 - trou) + anneau * trou) * (1 + 0.10 * Math.min(1, u * 2) ** 2 * Math.sin(r * 2.1 + a * 3) * Math.cos(a * 7)) + (u > 0.94 ? -0.1 : 0), r * Math.sin(a)); }
	P.needsUpdate = true; geo.computeVertexNormals();
	const m = useMemo(() => { const x = new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.42, 0.045, 0.012), roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15, side: THREE.DoubleSide}); if (coupe) x.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 0, -1), 0)]; return x; }, [coupe]);
	return <mesh geometry={geo} material={m} receiveShadow castShadow />;
};
export const Assiette: React.FC<{coupe?: boolean}> = ({coupe}) => {
	const g = useMemo(() => new THREE.LatheGeometry([[0, 0.12], [6.2, 0.12], [6.4, 0], [7.0, 0], [7.2, 0.2], [10.8, 1.1], [13.6, 2.35], [13.9, 2.62], [13.6, 2.78], [13.2, 2.68], [10.6, 1.55], [8.4, 0.62], [7.0, 0.46], [0, 0.44]].map(([a, b]) => new THREE.Vector2(a, b)), 128), []);
	const m = useMemo(() => { const x = new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.78, 0.76, 0.71), roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.06, side: THREE.DoubleSide}); if (coupe) x.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 0, -1), 0)]; return x; }, []);
	return <mesh geometry={g} material={m} castShadow receiveShadow />;
};
export const feuilles = (n = 5): {i: number}[] => new Array(n).fill(0).map((_, k) => ({i: k}));
/** Feuilles de basilic posées sur les pâtes du dessus. */
export const Basilic: React.FC<{tas: Tas; image?: number}> = ({tas, image = 0}) => {
	const R = useMemo(() => { const g = new THREE.PlaneGeometry(1.5, 2.7, 10, 16), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), l = Math.sqrt(Math.max(0, 1 - (y / 1.35) ** 2)) * (1 - 0.18 * y); P.setXYZ(i, x * l, y, 0.32 * (x * l) ** 2 * 1.2 - 0.10 * y * y - 0.12 * Math.abs(x * l) ** 0.5); } g.computeVertexNormals(); return {g, m: new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.075, 0.24, 0.035), roughness: 0.42, clearcoat: 0.35, side: THREE.DoubleSide}), v: (() => { const l: number[] = []; const o = new Array(tas.n).fill(0).map((_, i) => ({i, p: penne(tas, i, 0).c})).sort((a, b) => b.p.y - a.p.y); for (const q of o) { if (l.length >= 5) break; if (l.every((k) => penne(tas, k, 0).c.distanceTo(q.p) > 3.2)) l.push(q.i); } return l; })()}; }, [tas]);
	return <>{R.v.map((i, k) => { const {c} = penne(tas, i, image); return <mesh key={i} geometry={R.g} material={R.m} position={[c.x, c.y + 0.75, c.z]} rotation={[-1.35 + 0.3 * alea(k), 0.25 * alea(k + 4), alea(k + 9) * 6.28]} castShadow receiveShadow />; })}</>;
};
/** Fourchette : pointe des dents à l'origine, manche vers +z, creux vers +y. */
export const Fourchette: React.FC = () => {
	const g = useMemo(() => {
		const s = new THREE.Shape(), L = 19.5, d = (x: number) => 0.0 + x; s.moveTo(-0.16 - 0.98, 0.1);
		const xs = [-0.98, -0.33, 0.33, 0.98]; s.moveTo(xs[0] - 0.13, 0.25);
		xs.forEach((x, i) => { s.lineTo(x - 0.05, 0); s.lineTo(x + 0.05, 0); s.lineTo(x + 0.15, 0.6); s.lineTo(x + 0.17, 4.2); if (i < 3) s.quadraticCurveTo(x + 0.325, 4.75, xs[i + 1] - 0.17, 4.2), s.lineTo(xs[i + 1] - 0.15, 0.6); });
		s.lineTo(1.2, 5.4); s.quadraticCurveTo(1.1, 6.9, 0.36, 7.6); s.lineTo(0.30, 11); s.lineTo(0.62, L - 1); s.quadraticCurveTo(0.6, L, 0, L); s.quadraticCurveTo(-0.6, L, -0.62, L - 1); s.lineTo(-0.30, 11); s.lineTo(-0.36, 7.6); s.quadraticCurveTo(-1.1, 6.9, -1.2, 5.4); s.closePath(); void d;
		const G = new THREE.ExtrudeGeometry(s, {depth: 0.10, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 10}), q = G.attributes.position;
		// découpe régulière en longueur impossible ici : la courbure reste douce, les facettes sont lissées par les normales
		for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getY(i), e = q.getZ(i); q.setXYZ(i, x, e + 0.55 * Math.sin(Math.min(1, z / 7.6) * Math.PI) * -1 + 0.012 * Math.max(0, z - 7.6) ** 1.6, z); } G.computeVertexNormals(); return G;
	}, []);
	const m = useMemo(() => new THREE.MeshPhysicalMaterial({color: 0xdfe0e2, metalness: 1, roughness: 0.17, side: THREE.DoubleSide}), []);
	return <mesh geometry={g} material={m} castShadow receiveShadow />;
};
/** Face tranchée de la montagne : pâtes coupées en rond dans la sauce, teintées selon la profondeur. */
export const Tranche: React.FC<{u: number; /** 0→1 : couche chaude */ chaud: number; bleu: number}> = ({u, chaud, bleu}) => {
	const R = useMemo(() => { const s = new THREE.Shape(), N = 90; s.moveTo(-10.9, 0.5); for (let i = 0; i <= N; i++) { const a = Math.PI * (1 - i / N), r = 1 + 0.018 * Math.sin(a * 17) + 0.012 * Math.sin(a * 31 + 1); s.lineTo(10.9 * Math.cos(a) * r, 0.9 + 10.4 * Math.sin(a) * r); } s.lineTo(10.9, 0.5); s.closePath();
		return {g: new THREE.ShapeGeometry(s, 1), m: (() => { const m = new THREE.MeshPhysicalMaterial({roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: 0.2}), un = {ch: {value: 0}, bl: {value: 0}}; m.userData.un = un; m.onBeforeCompile = (s) => { Object.assign(s.uniforms, un); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;');
			s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vO; uniform float ch,bl; float hT; ${BRUIT}\n${CHALEUR}
				vec2 h2(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453); }`).replace('#include <color_fragment>', `#include <color_fragment>
				vec2 q=vO.xy*.86; vec2 ip=floor(q),fp=fract(q); float md=9.; vec2 id=vec2(0.),mv=vec2(0.); for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 b=vec2(i,j),r=b+.5+.30*(h2(ip+b)-.5)-fp; float d=dot(r,r); if(d<md){ md=d; id=ip+b; mv=r; } }
				vec2 hh=h2(id+7.); float an=hh.x*3.14; mv=mat2(cos(an),-sin(an),sin(an),cos(an))*mv; mv.x*=.62+.38*hh.y; float r=length(mv);
				float an1=smoothstep(.47,.43,r)*smoothstep(.27,.31,r), tr=smoothstep(.31,.27,r); vec3 c=mix(vec3(.45,.05,.014),vec3(.84,.58,.24)*(.85+.3*hh.y),an1); c=mix(c,vec3(.16,.02,.008),tr);
				float dp=(1.-length(vec2(vO.x/10.9,(vO.y-.9)/10.4)))*10.4+.5*(n3(vO*.7)-.5); hT=ch*(1.-smoothstep(1.7,3.2,dp))-bl*smoothstep(2.4,4.0,dp); diffuseColor.rgb=chaleur(c,hT);`)
				.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*(max(0.,hT)*.55+max(0.,-hT)*.25);'); }; m.customProgramCacheKey = () => 'tranche6'; return m; })()}; }, []);
	void u; R.m.userData.un.ch.value = chaud; R.m.userData.un.bl.value = bleu;
	return <mesh geometry={R.g} material={R.m} position-z={0.02} receiveShadow />;
};
export type {V3};
