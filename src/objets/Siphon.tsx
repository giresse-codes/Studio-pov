import {useMemo} from 'react';
import * as THREE from 'three';
import {BRUIT} from './Mains';

type V3 = [number, number, number];
/** Tuyau d'évacuation d'un lavabo, dans le plan z = Z0, 1 unité = 1 cm. RO/RI : rayons dehors et dedans ; RC : rayon des coudes. */
export const RO = 3.5, RI = 2.95, RC = 8, HAUT = 71, BAS = -50, COL = 92, ROC = 7.4, RIC = 6.6;
/** Niveau normal (déversoir) et niveau sous lequel l'air passe. */
export const PLEIN = 54 + RC - RI, OUVERT = 46 - RC + RI, FOND = 46 - RC - RI;
export type Trace = {n: number; ds: number; x: Float32Array; y: Float32Array; h: Float32Array; /** abscisses : bas du U, sommet, passage du sol, fin */ bas: number; sommet: number; sol: number; fin: number};
/** Trajet du tuyau ; `k` 0 = tout droit, 1 = plié en U. Les coudes gardent leur longueur. */
export const tracer = (k: number, xf = COL, y0 = HAUT, yb = BAS): Trace => {
	const ds = 0.35, x: number[] = [], y: number[] = [], H: number[] = []; let X = 0, Y = y0, h = -Math.PI / 2, s = 0, sol = 0;
	const pas = (c: number) => { x.push(X); y.push(Y); H.push(h); const m = h + (c * ds) / 2; X += Math.cos(m) * ds; const Y1 = Y + Math.sin(m) * ds; if (Y > 0 && Y1 <= 0) sol = s; Y = Y1; h += c * ds; s += ds; };
	const seg = (l: number, c: number) => { const e = s + l; while (s < e - 1e-6) pas(c); }, A = Math.PI * RC;
	seg(y0 - 46, 0); const b = s + A / 2; seg(A, k / RC); seg(8, 0); const d = s + A / 2; seg(A, -k / RC); h = -Math.PI / 2; while (Y > yb + RC) pas(0); seg(A / 2, 1 / RC); h = 0; while (X < xf) pas(0); x.push(X); y.push(Y); H.push(h);
	return {n: x.length, ds, x: new Float32Array(x), y: new Float32Array(y), h: new Float32Array(H), bas: b, sommet: d, sol, fin: s};
};
/** Trajet droit vertical (colonne). */
export const vertical = (x0: number, haut: number, bas: number): Trace => { const n = Math.max(2, Math.round((haut - bas) / 2)), ds = (haut - bas) / (n - 1), a = new Float32Array(n).fill(x0), y = new Float32Array(n).map((_, i) => haut - i * ds); return {n, ds, x: a, y, h: new Float32Array(n).fill(-Math.PI / 2), bas: 0, sommet: 0, sol: 0, fin: haut - bas}; };
/** Peau balayée le long du trajet : `prof` = points (n, z) avec leurs normales, dans la section. Attributs : ab = (abscisse, position dans le profil). */
const balayer = (T: Trace, s0: number, s1: number, profils: [number, number, number, number][][]) => {
	const a = Math.max(0, Math.floor(s0 / T.ds)), b = Math.min(T.n - 1, Math.ceil(s1 / T.ds)), P: number[] = [], N: number[] = [], U: number[] = [], I: number[] = [];
	for (const pr of profils) { const o = P.length / 3, m = pr.length; for (let i = a; i <= b; i++) { const c = Math.cos(T.h[i]), s = Math.sin(T.h[i]); pr.forEach(([n, z, nn, nz], j) => { P.push(T.x[i] - s * n, T.y[i] + c * n, z); N.push(-s * nn, c * nn, nz); U.push(i * T.ds, j / (m - 1) * 2 - 1); }); }
		for (let i = 0; i < b - a; i++) for (let j = 0; j < m - 1; j++) { const q = o + i * m + j; I.push(q, q + m, q + 1, q + 1, q + m, q + m + 1); }
		{ const k = I.length - 6 * (b - a) * (m - 1), v = (i: number) => new THREE.Vector3(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]), A = v(I[k]), n = v(I[k + 1]).sub(A).cross(v(I[k + 2]).sub(A)); if (n.x * N[I[k] * 3] + n.y * N[I[k] * 3 + 1] + n.z * N[I[k] * 3 + 2] < 0) for (let i = k; i < I.length; i += 3) { const x = I[i]; I[i] = I[i + 1]; I[i + 1] = x; } } }
	const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('ab', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
};
const arcp = (r: number, a0: number, a1: number, m: number, sens = 1) => new Array(m + 1).fill(0).map((_, i) => { const a = a0 + ((a1 - a0) * i) / m; return [r * Math.cos(a), r * Math.sin(a), sens * Math.cos(a), sens * Math.sin(a)] as [number, number, number, number]; });
/** Tuyau : entier, ou coupé en deux (moitié arrière, tranche vers la caméra). */
export const Tuyau: React.FC<{T: Trace; s0?: number; s1?: number; ro?: number; ri?: number; coupe?: boolean; m: THREE.Material; tranche?: THREE.Material; dedans?: THREE.Material}> = ({T, s0 = 0, s1 = T.fin, ro = RO, ri = RI, coupe = true, m, tranche, dedans}) => {
	const G = useMemo(() => coupe ? [balayer(T, s0, s1, [arcp(ro, 0, -Math.PI, 20)]), balayer(T, s0, s1, [arcp(ri, 0, -Math.PI, 20, -1)]), balayer(T, s0, s1, [[[ri, 0, 0, 1], [ro, 0, 0, 1]], [[-ro, 0, 0, 1], [-ri, 0, 0, 1]]])] : [balayer(T, s0, s1, [arcp(ro, 0, Math.PI * 2, 40)])], [T, s0, s1, ro, ri, coupe]);
	return <>{G.map((g, i) => <mesh key={i} geometry={g} material={i === 2 ? tranche ?? m : i === 1 ? dedans ?? m : m} castShadow={i === 0} receiveShadow />)}</>;
};
const VS = 'attribute vec2 ab; varying vec2 vS; varying vec3 vL;';
/** Eau claire : matière commune. Les uniformes règlent ce qui reste visible. */
const matEau = (code: string, un: Record<string, THREE.IUniform>, vert = '', o: THREE.MeshPhysicalMaterialParameters = {}) => {
	const m = new THREE.MeshPhysicalMaterial({color: 0xffffff, roughness: 0.06, clearcoat: 0.5, clearcoatRoughness: 0.05, transparent: true, opacity: 0.94, side: THREE.DoubleSide, depthWrite: true, envMapIntensity: 0.32, ...o});
	m.onBeforeCompile = (s) => { Object.assign(s.uniforms, un); const d = Object.keys(un).map((k) => `uniform float ${k};`).join('');
		s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${VS} ${d} ${BRUIT}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvS=ab; vL=position; ${vert}`);
		s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vS; varying vec3 vL; ${d} ${BRUIT}`).replace('#include <color_fragment>', `#include <color_fragment>\nvec3 bl=vec3(.012,.13,.42), cl=vec3(.09,.42,.86); float lu=0.; ${code}`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*(.30+lu);'); };
	m.customProgramCacheKey = () => code + vert; return m;
};
/** Bouchon d'eau dans le U. `g`/`d` : hauteur de l'eau à gauche et à droite (cm) ; `eclat` : il s'allume. */
export const Bouchon: React.FC<{T: Trace; t: number; g: number; d: number; eclat?: number; agite?: number; trouble?: number}> = ({T, t, g, d, eclat = 0, agite = 0.12}) => {
	const R = useMemo(() => { const un = {ng: {value: 0}, nd: {value: 0}, t: {value: 0}, ec: {value: 0}, sb: {value: T.bas}, ss: {value: T.sommet}, ag: {value: 0}}, r = RI - 0.04;
		const code = `float niv=(vS.x<sb?ng:nd)+ag*sin(vL.x*1.9+t*7.)*.5; if(vL.y>niv||vS.x>ss) discard;
			float c1=n3(vec3(vL.xy*.42+vec2(0.,t*.25),t*.5)), c2; { vec2 w=mat2(.80,.60,-.60,.80)*vL.xy; w+=vec2(sin(w.y*.55+t*.9),cos(w.x*.6-t*.7))*.9; float q1=1.-abs(2.*n3(vec3(w*.42,t*.45))-1.), q2=1.-abs(2.*n3(vec3(mat2(.6,-.8,.8,.6)*w*.55+5.,t*.55))-1.); c2=pow(.5*(q1+q2),7.)*2.2; } float bo=smoothstep(.72,1.,abs(vS.y)); float ht=smoothstep(9.,0.,niv-vL.y);
			diffuseColor.rgb=mix(bl,cl,.18+.45*c1*ht+.35*bo)+.16*c2; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.75,.92,1.),smoothstep(.45,.15,niv-vL.y)*.7); lu=ec*(.55+.35*sin(t*5.));`;
		const cap = `float x=vL.x, n=x<${RC.toFixed(1)}?ng:nd; float ds=n>46.?min(abs(x),abs(x-${(2 * RC).toFixed(1)})):abs(length(vec2(x-${RC.toFixed(1)},n-46.))-${RC.toFixed(1)}); if(ds*ds+vL.z*vL.z>${(r * r).toFixed(3)}||n<${(FOND + 0.05).toFixed(2)}) discard; diffuseColor.rgb=mix(cl,vec3(.95,1.,1.),.5+.4*sin(x*3.+t*6.+vL.z*4.)*.4); lu=ec*.5;`;
		const p = new THREE.PlaneGeometry(2 * RC + 2 * RI + 1, RI, 120, 6).rotateX(-Math.PI / 2).translate(RC, 0, -RI / 2); p.setAttribute('ab', new THREE.Float32BufferAttribute(new Float32Array(p.attributes.position.count * 2), 2));
		return {un, corps: balayer(T, 0, T.sommet, [arcp(r, 0, -Math.PI, 18), [[r, -0.04, 0, 1], [r / 2, -0.04, 0, 1], [0, -0.04, 0, 1], [-r / 2, -0.04, 0, 1], [-r, -0.04, 0, 1]]]), m: matEau(code, un), p, mc: matEau(cap, un, `{ float n=position.x<${RC.toFixed(1)}?ng:nd; transformed.y=n+ag*.5*sin(position.x*1.9+t*7.); }`)}; }, [T]);
	const u = R.un; u.ng.value = g; u.nd.value = d; u.t.value = t; u.ec.value = eclat; u.ag.value = agite;
	return <><mesh geometry={R.corps} material={R.m} renderOrder={3} receiveShadow /><mesh geometry={R.p} material={R.mc} renderOrder={4} frustumCulled={false} /></>;
};
/** Filet d'eau qui court dans le tuyau, de l'abscisse `a` à `b`. `niveau` : il se fond dans l'eau déjà là. */
export const Filet: React.FC<{T: Trace; t: number; a?: number; b: number; r?: number; niveau?: number; vite?: number; alpha?: number; mousse?: number}> = ({T, t, a = -9, b, r = 1.7, niveau = -999, vite = 60, alpha = 1, mousse = 0}) => {
	const R = useMemo(() => { const un = {a: {value: 0}, b: {value: 0}, t: {value: 0}, ni: {value: 0}, al: {value: 1}, v: {value: 1}, r0: {value: r}, mo: {value: 0}, sm: {value: T.sommet || 1e9}};
		return {un, g: balayer(T, 0, T.fin, [arcp(1, 0, Math.PI * 2, 22)]), m: matEau(`if(vS.x<a||vS.x>b) discard; float st=n3(vec3(vS.x*.16-t*v*.16,vS.y*5.,3.)), fi=pow(n3(vec3(vS.x*.05-t*v*.05,vS.y*9.,7.)),2.); float pl=(vL.y<ni&&vS.x<sm)?1.:0.; diffuseColor.rgb=mix(bl,cl,.35+.6*st)+.5*fi; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.99,1.),mo*smoothstep(.42,.70,n3(vec3(vS.x*.35-t*v*.35,vS.y*7.,1.)))); diffuseColor.a*=al*mix(1.,.10,pl); lu=.12;`, un,
			`{ float w=n3(vec3(ab.x*.22-t*v*.22,ab.y*2.5,t)); float ph=.65+.75*w; float bo=smoothstep(0.,3.,b-ab.x)*smoothstep(0.,2.,ab.x-a); vec3 ax=position-normal; transformed=ax+normal*r0*ph*mix(.35,1.,bo); transformed.z-=.25; }`, {depthWrite: false})}; }, [T]);
	const u = R.un; u.a.value = a; u.b.value = b; u.t.value = t; u.ni.value = niveau; u.al.value = alpha; u.v.value = vite; u.r0.value = r; u.mo.value = mousse;
	return <mesh geometry={R.g} material={R.m} renderOrder={5} frustumCulled={false} />;
};
export const ODEUR = [0.125, 0.118, 0.026] as V3;
/** Filet de brume le long d'une courbe, tourné vers la caméra. `a`→`b` : portion visible (0→1) ; `libre` : il ondule. */
export const Volute: React.FC<{pts: V3[]; t: number; cam: THREE.Camera; a?: number; b?: number; large?: number; /** largeur au bout */ large2?: number; force?: number; libre?: number; graine?: number; vite?: number; teinte?: V3; droit?: boolean; ordre?: number}> = ({pts, t, cam, a = 0, b = 1, large = 5, large2 = large, force = 0.8, libre = 1, graine = 0, vite = 1, teinte = ODEUR, droit, ordre = 7}) => {
	const N = 160, cle = pts.map((p) => p.map((x) => x.toFixed(2)).join()).join('|');
	const L = useMemo(() => { const c = droit ? null : new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'centripetal'); return new Array(N + 1).fill(0).map((_, i) => c ? c.getPointAt(i / N) : new THREE.Vector3(...pts[Math.round((i / N) * (pts.length - 1))])); }, [cle]);
	const R = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N + 1) * 15), 3)); g.setAttribute('ab', new THREE.BufferAttribute(new Float32Array((N + 1) * 10), 2)); const I: number[] = []; for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const q = i * 5 + j; I.push(q, q + 5, q + 1, q + 1, q + 5, q + 6); } g.setIndex(I);
		return {g, m: new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: {a: {value: 0}, b: {value: 1}, t: {value: 0}, f: {value: 1}, g: {value: 0}, k: {value: new THREE.Vector3()}, bo: {value: 0}}, vertexShader: 'attribute vec2 ab; varying vec2 v; varying float l; uniform float a,b; void main(){ v=ab; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
			fragmentShader: `varying vec2 v; uniform float a,b,t,f,g,bo; uniform vec3 k; ${BRUIT} void main(){ float s=v.x, w=v.y+.35*(n3(vec3(s*.10-t*1.1,g,t*.4))-.5)*(1.-bo); float n=.55*n3(vec3(s*.16-t*2.2,w*2.2+g,t*.5))+.30*n3(vec3(s*.4-t*3.4,w*4.5-g,t*.8))+.15*n3(vec3(s*.9-t*5.,w*9.,g));
				float e=mix(smoothstep(1.,.15,abs(w)),smoothstep(1.02,.80,abs(v.y)),bo); float q=smoothstep(a,a+4.,s)*smoothstep(b,b-7.,s+3.*n); float al=e*q*smoothstep(mix(.24,-.05,bo),mix(.66,.52,bo),n)*f; vec3 c=k*mix(.65,1.75,smoothstep(.35,.75,n)); gl_FragColor=vec4(c,min(al,.96)); }`})}; }, []);
	const P = R.g.attributes.position as THREE.BufferAttribute, A = R.g.attributes.ab as THREE.BufferAttribute, d = new THREE.Vector3(), w = new THREE.Vector3(), o = new THREE.Vector3(), q = new THREE.Vector3(); let s = 0;
	for (let i = 0; i <= N; i++) { const p = L[i]; d.copy(L[Math.min(N, i + 1)]).sub(L[Math.max(0, i - 1)]).normalize(); if (i) s += p.distanceTo(L[i - 1]); w.crossVectors(d, droit ? o.set(0, 0, 1) : o.copy(cam.position).sub(p)).normalize(); const u = i / N, la = (large + (large2 - large) * u) / 2, on = droit ? 0 : libre * Math.min(1, u * 5) * (1.2 + 0.05 * s) * Math.sin(s * 0.13 - t * 3.1 * vite + graine);
		for (let j = 0; j < 5; j++) { const z = (j - 2) / 2; q.copy(p).addScaledVector(w, z * la + on); P.setXYZ(i * 5 + j, q.x, q.y, q.z); A.setXY(i * 5 + j, s, z); } }
	P.needsUpdate = A.needsUpdate = true; const u = R.m.uniforms; u.a.value = a <= 0 ? -9 : a * s; u.b.value = b >= 1 ? s + 9 : b * (s + 7); u.t.value = t * vite; u.f.value = force; u.g.value = graine * 3.7; u.k.value.set(...teinte); u.bo.value = droit ? 1 : 0;
	return <mesh geometry={R.g} material={R.m} renderOrder={ordre} frustumCulled={false} />;
};
/** Points du trajet entre deux abscisses, pour faire courir la brume dans le tuyau. */
export const dansTuyau = (T: Trace, s0: number, s1: number, z = -0.5): V3[] => new Array(161).fill(0).map((_, i) => { const j = Math.max(0, Math.min(T.n - 1, Math.round((s0 + ((s1 - s0) * i) / 160) / T.ds))); return [T.x[j], T.y[j], z]; });
const alea = (i: number) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
/** Nappe d'odeur : grosses bouffées douces dans une boîte (centre, demi-tailles). */
export const Nappe: React.FC<{t: number; cam: THREE.Camera; c: V3; d: V3; n?: number; taille?: number; force?: number; graine?: number; teinte?: V3; vite?: number}> = ({t, cam, c, d, n = 16, taille = 40, force = 0.5, graine = 0, teinte = ODEUR, vite = 1}) => {
	const R = useMemo(() => new Array(n).fill(0).map(() => new THREE.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {f: {value: 0}, g: {value: 0}, k: {value: new THREE.Vector3(...teinte)}}, vertexShader: 'varying vec2 v; void main(){ v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 v; uniform float f,g; uniform vec3 k; ${BRUIT} void main(){ float r=length(v); float m=.5*n3(vec3(v*1.5+g,g))+.3*n3(vec3(v.x*2.2,v.y*5.-g,g*1.7))+.2*n3(vec3(v*8.,g*2.)); float a=smoothstep(1.,.05,r)*smoothstep(.30,.70,m); gl_FragColor=vec4(k*mix(.7,1.7,m),a*f); }`})), [n]);
	return <>{R.map((m, i) => { const a = alea(i + graine), b = alea(i * 3.3 + graine), e = alea(i * 7.1 + graine); m.uniforms.f.value = force * (0.6 + 0.4 * Math.sin(t * vite * 1.1 + i * 2)); m.uniforms.g.value = i * 3.7 + t * vite * 0.35 + graine; const s = taille * (0.7 + 0.6 * e);
		return <mesh key={i} material={m} renderOrder={8} quaternion={cam.quaternion} scale={[s, s * 0.62, 1]} position={[c[0] + d[0] * (2 * a - 1) + 4 * Math.sin(t * vite * 0.7 + i), c[1] + d[1] * (2 * b - 1) + 2.5 * Math.sin(t * vite * 0.9 + i * 1.7), c[2] + d[2] * (2 * e - 1)]}><planeGeometry args={[2, 2]} /></mesh>; })}</>;
};
/** Bulle d'air. */
export const Bulle: React.FC<{p: V3; r: number; e?: V3}> = ({p, r, e = [1, 1, 1]}) => { const m = useMemo(() => new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.85, 0.96, 1), roughness: 0.02, clearcoat: 1, transparent: true, opacity: 0.42, emissive: new THREE.Color(0.10, 0.20, 0.28), envMapIntensity: 2.2}), []); return <mesh material={m} position={p} scale={[r * e[0], r * e[1], r * e[2]]} renderOrder={6}><sphereGeometry args={[1, 40, 28]} /></mesh>; };
/** Petites flèches d'air bleu clair qui suivent un trajet (le sens de l'air se lit tout de suite). `b` : portion déjà atteinte. */
export const Fleches: React.FC<{pts: V3[]; t: number; n?: number; b?: number; taille?: number; vite?: number}> = ({pts, t, n = 3, b = 1, taille = 1, vite = 0.5}) => {
	const R = useMemo(() => { const s = new THREE.Shape(); ([[-0.32, 1.5], [0.32, 1.5], [0.32, 0], [0.95, 0], [0, -1.35], [-0.95, 0], [-0.32, 0]] as [number, number][]).forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); return {g: new THREE.ExtrudeGeometry(s, {depth: 0.3, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 4}).translate(0, 0, -0.15), m: new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.10, 0.46, 0.92), roughness: 0.35, clearcoat: 0.6, emissive: new THREE.Color(0.02, 0.10, 0.22)})}; }, []);
	const c = useMemo(() => new THREE.CatmullRomCurve3(pts.filter((_, i) => pts.length < 30 || i % 8 === 0).map((p) => new THREE.Vector3(...p)), false, 'centripetal'), [pts.map((p) => p.map((x) => x.toFixed(1)).join()).join('|')]);
	return <>{new Array(n).fill(0).map((_, i) => { const u = (i / n + t * vite) % 1; if (u > b) return null; const p = c.getPointAt(u), d = c.getTangentAt(u), k = taille * Math.min(1, u * 7, (1 - u) * 7, (b - u) * 12); return k < 0.02 ? null : <mesh key={i} geometry={R.g} material={R.m} position={p} rotation-z={Math.atan2(d.x, -d.y)} scale={k} renderOrder={9} castShadow />; })}</>;
};
