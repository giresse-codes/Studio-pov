import {useMemo} from 'react';
import * as THREE from 'three';
import {boite} from '../lieux/CuisineSoir';
import {BRUIT} from './Mains';
import {alea} from './Pates';

type V3 = [number, number, number];
/** Cavité (cm) autour du centre du plateau : x ±16, y −1.6→18.6, z −16→16. */
export const CAV = {x: 16, y0: -1.6, y1: 18.6, z: 16};
const ecrans = new Map<string, THREE.CanvasTexture>(), SEG: Record<string, string> = {0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', E: 'afged', n: 'ceg', d: 'bcdeg'};
const ecran = (s: string) => {
	if (ecrans.has(s)) return ecrans.get(s)!;
	const c = document.createElement('canvas'); c.width = 512; c.height = 224; const x = c.getContext('2d')!; x.fillStyle = '#05080a'; x.fillRect(0, 0, 512, 224); x.transform(1, 0, -0.08, 1, 14, 0);
	const L = 92, H = 74, seg = (X: number, k: string, on: boolean) => { x.fillStyle = on ? '#ffb14a' : '#17120b'; const e = 17, y0 = 34, B: Record<string, number[]> = {a: [X + e, y0, L - 2 * e, e], g: [X + e, y0 + H, L - 2 * e, e], d: [X + e, y0 + 2 * H, L - 2 * e, e], f: [X, y0 + e, e, H - e], b: [X + L - e, y0 + e, e, H - e], e: [X, y0 + H + e, e, H - e], c: [X + L - e, y0 + H + e, e, H - e]}; const [p, q, r, t] = B[k]; x.beginPath(); x.roundRect(p, q, r, t, 7); x.fill(); };
	const [m, r] = s.split(':'); 'abcdefg'.split('').forEach((k) => seg(30, k, false)); [m, ...(r ?? '').split('')].forEach((ch, i) => 'abcdefg'.split('').forEach((k) => seg([50, 210, 338][i], k, (SEG[ch] ?? '').includes(k)))); x.fillStyle = '#ffb14a'; if (r) { x.fillRect(166, 78, 18, 18); x.fillRect(166, 138, 18, 18); }
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; ecrans.set(s, t); return t;
};
const trous = (n: number, r: number, fond: string, vide: boolean) => { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d')!; x.fillStyle = fond; x.fillRect(0, 0, 512, 512); const p = 512 / n; if (vide) x.globalCompositeOperation = 'destination-out'; else x.fillStyle = '#0c0c0d';
	for (let j = -1; j <= n; j++) for (let i = -1; i <= n; i++) { x.beginPath(); x.arc((i + 0.5 + (j % 2 ? 0.5 : 0)) * p, (j + 0.5) * p, p * r, 0, 6.3); x.fill(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; t.colorSpace = THREE.SRGBColorSpace; return t; };
/** Micro-ondes gris clair. Origine : centre du plateau. `ouvert` 0→1 ; `lum` lampe ; `sans` : parois retirées pour laisser passer la caméra. */
export const MicroOnde: React.FC<{ouvert?: number; lum?: number; heure?: string; tour?: number; sans?: ('porte' | 'toit' | 'gauche' | 'droite' | 'fond' | 'cadre')[]; grille?: number}> = ({ouvert = 0, lum = 1, heure = '3:00', tour = 0, sans = [], grille = 1}) => {
	const R = useMemo(() => {
		const P = (r: number, g: number, b: number, rough = 0.5, o: THREE.MeshPhysicalMaterialParameters = {}) => new THREE.MeshPhysicalMaterial({color: new THREE.Color(r, g, b), roughness: rough, ...o});
		const gr = trous(16, 0.36, '#151617', true); gr.repeat.set(3.6, 2.4); const ev = trous(12, 0.30, '#b9b7b1', false); const po = trous(34, 0, '#0a0b0c', false); void po;
		return {gris: P(0.60, 0.60, 0.58, 0.36, {clearcoat: 0.5, clearcoatRoughness: 0.2}), dedans: P(0.80, 0.79, 0.77, 0.38, {metalness: 0.65, clearcoat: 0.2, clearcoatRoughness: 0.45}), noir: P(0.018, 0.019, 0.021, 0.12, {clearcoat: 1, clearcoatRoughness: 0.04}), joint: P(0.10, 0.10, 0.105, 0.5), chrome: P(0.78, 0.78, 0.78, 0.2, {metalness: 1}),
			mica: P(0.50, 0.38, 0.24, 0.45, {clearcoat: 0.3}), event: new THREE.MeshPhysicalMaterial({map: ev, roughness: 0.4}), grille: new THREE.MeshStandardMaterial({map: gr, transparent: true, roughness: 0.6, side: THREE.DoubleSide, depthWrite: false}), vitre: P(0.6, 0.7, 0.7, 0.03, {transparent: true, opacity: 0.10, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide}),
			verre: P(0.72, 0.88, 0.86, 0.05, {transparent: true, opacity: 0.34, clearcoat: 1, side: THREE.DoubleSide}), plateau: new THREE.LatheGeometry([[0, -0.75], [13.6, -0.75], [14.6, -0.55], [15.2, 0.0], [15.2, 0.22], [14.9, 0.25], [14.4, -0.15], [13.6, -0.28], [0, -0.28]].map(([a, b]) => new THREE.Vector2(a, b)), 128), anneau: new THREE.TorusGeometry(8, 0.28, 10, 96), lampe: new THREE.MeshBasicMaterial({color: 0xffffff}), eteint: P(0.12, 0.12, 0.12, 0.4)};
	}, []);
	const o = (k: 'porte' | 'toit' | 'gauche' | 'droite' | 'fond' | 'cadre') => !sans.includes(k), M = (g: THREE.BufferGeometry, m: THREE.Material, p: V3, k: string, r: V3 = [0, 0, 0], ombre = true) => <mesh key={k} geometry={g} material={m} position={p} rotation={r} castShadow={ombre} receiveShadow />;
	R.lampe.color.setRGB(0.25 + 7 * lum, 0.22 + 5.4 * lum, 0.18 + 3.4 * lum);
	const pl = (w: number, h: number, p: V3, r: V3, k: string, m: THREE.Material = R.dedans) => <mesh key={k} material={m} position={p} rotation={r} receiveShadow><planeGeometry args={[w, h]} /></mesh>;
	const W = 2 * CAV.x, H = CAV.y1 - CAV.y0, Y = (CAV.y1 + CAV.y0) / 2, Q = Math.PI / 2;
	return (
		<group>
			{/* carrosserie */}
			{o('toit') ? M(boite(52, 1.6, 36, 0.8), R.gris, [6, CAV.y1 + 2, -0.6], 'ct') : null}{M(boite(52, 1.6, 36, 0.8), R.gris, [6, CAV.y0 - 1.4, -0.6], 'cb')}{o('gauche') ? M(boite(1.6, H + 5, 36, 0.8), R.gris, [-19.2, Y + 0.3, -0.6], 'cg') : null}{o('droite') ? M(boite(12.4, H + 5, 35.4, 0.8), R.gris, [25.8, Y + 0.3, -0.9], 'cd') : null}{o('fond') ? M(boite(50, H + 4, 1, 0.4), R.gris, [6, Y + 0.3, -18.2], 'cf') : null}
			{[-14, 26].map((x) => M(new THREE.CylinderGeometry(1.3, 1.5, 1.4, 20), R.joint, [x, CAV.y0 - 2.8, 12], `pi${x}`))}
			{/* cavité */}
			{pl(W, 2 * CAV.z, [0, CAV.y0, 0], [-Q, 0, 0], 'sol')}{o('toit') ? pl(W, 2 * CAV.z, [0, CAV.y1, 0], [Q, 0, 0], 'toit') : null}{o('fond') ? pl(W, H, [0, Y, -CAV.z], [0, 0, 0], 'fond') : null}{o('gauche') ? pl(2 * CAV.z, H, [-CAV.x, Y, 0], [0, Q, 0], 'g') : null}
			{o('droite') ? <>{pl(2 * CAV.z, H, [CAV.x, Y, 0], [0, -Q, 0], 'd')}{M(boite(0.3, 8.5, 10.5, 0.1), R.mica, [CAV.x - 0.12, 9.5, -1], 'mi', [0, 0, 0], false)}{[[14, 4.6], [14, -6.6], [5, 4.6], [5, -6.6]].map(([y, z], i) => M(new THREE.CylinderGeometry(0.35, 0.35, 0.3, 16), R.chrome, [CAV.x - 0.3, y - 0.1, z], `vi${i}`, [0, 0, Q], false))}{pl(5, 4, [CAV.x - 0.05, 14.4, 10], [0, -Q, 0], 'ev', R.event)}<mesh material={R.lampe} position={[CAV.x - 0.08, 14.4, 10]} rotation-y={-Q}><circleGeometry args={[1.5, 32]} /></mesh></> : null}
			{o('fond') ? pl(9, 5, [-6, 12.5, -CAV.z + 0.05], [0, 0, 0], 'ev2', R.event) : null}
			{/* cadre avant */}
			{o('cadre') ? <>{M(boite(38, 2.6, 1.2, 0.4), R.gris, [0, CAV.y1 + 1.4, 17.2], 'h')}{M(boite(38, 2.0, 1.2, 0.4), R.gris, [0, CAV.y0 - 1.1, 17.2], 'b')}{[-1, 1].map((s) => M(boite(2.8, H + 3, 1.2, 0.4), R.gris, [s * 17.5, Y, 17.2], `v${s}`))}</> : null}
			{/* plateau tournant */}
			{M(R.anneau, R.joint, [0, -1.25, 0], 'an', [Q, 0, 0], false)}{[0, 1, 2].map((i) => { const a = i * 2.094 + tour * 0.5; return M(new THREE.CylinderGeometry(0.5, 0.5, 0.7, 20), R.joint, [8 * Math.cos(a), -1.1, 8 * Math.sin(a)], `ro${i}`, [0, -a, Q], false); })}
			<group rotation-y={tour}><mesh geometry={R.plateau} material={R.verre} receiveShadow />{[0, 1, 2].map((i) => M(boite(5, 0.3, 1.2, 0.12), R.verre, [2.6 * Math.cos(i * 2.094), -0.9, -2.6 * Math.sin(i * 2.094)], `cr${i}`, [0, i * 2.094, 0], false))}</group>
			{/* tableau de commande */}
			{o('droite') ? <group position={[25.8, Y, 17.2]}>{M(boite(11.6, H + 4.6, 1.4, 0.5), R.gris, [0, 0.3, 0.2], 'tb')}{M(boite(9.6, 5.2, 0.4, 0.3), R.noir, [0, 6.9, 0.9], 'ec')}<mesh position={[0, 6.9, 1.13]}><planeGeometry args={[8.6, 3.76]} /><meshBasicMaterial map={ecran(heure)} color={new THREE.Color(1.9, 1.9, 1.9)} /></mesh>
				{[1.0, -5.6].map((y) => <group key={y} position={[0, y, 1.6]}>{M(new THREE.CylinderGeometry(2.35, 2.5, 1.8, 48), R.chrome, [0, 0, 0], 'bo', [Q, 0, 0])}{M(boite(0.4, 1.6, 0.3, 0.1), R.joint, [0.6, 1.0, 0.9], 'tr', [0, 0, -0.5])}</group>)}</group> : null}
			{/* porte, charnière à gauche */}
			{o('porte') ? <group position={[-19.4, Y + 0.3, 18]} rotation-y={-ouvert * 1.85}>
				{[[19.4, H / 2 + 0.6, 39, 3.4], [19.4, -H / 2 - 0.5, 39, 3.6]].map(([x, y, w, h], i) => M(boite(w, h, 2, 0.6), R.gris, [x, y, 1], `ph${i}`))}{[2.6, 36.0].map((x, i) => M(boite(i ? 5.8 : 5.2, H + 2, 2, 0.6), R.gris, [x, 0, 1], `pv${i}`))}
				<mesh material={R.vitre} position={[19, 0, 1.7]}><planeGeometry args={[29, H]} /></mesh>{grille > 0 ? <mesh material={R.grille} position={[19, 0, 1.0]}><planeGeometry args={[29, H]} /></mesh> : null}
				{M(new THREE.CapsuleGeometry(0.75, 14, 8, 20), R.chrome, [36.3, 0, 4.0], 'po')}{[-6.4, 6.4].map((y) => M(new THREE.CylinderGeometry(0.5, 0.5, 2.4, 16), R.chrome, [36.3, y, 2.8], `pp${y}`, [Q, 0, 0]))}
			</group> : null}
			<pointLight color={new THREE.Color(1, 0.80, 0.52)} intensity={190 * lum} position={[9, 14.5, 6]} decay={2} distance={70} /><pointLight color={new THREE.Color(1, 0.84, 0.62)} intensity={105 * lum} position={[-9, 15, 4]} decay={2} distance={60} />
		</group>
	);
};

/* ---- ondes */
/** Trajet d'un rayon qui rebondit sur les parois. */
export const rebonds = (p: V3, d: V3, n: number, bas = CAV.y0 + 0.4): V3[] => {
	const B = [[-CAV.x + 0.3, CAV.x - 0.3], [bas, CAV.y1 - 0.4], [-CAV.z + 0.3, CAV.z - 0.3]], P = [...p] as V3, D = new THREE.Vector3(...d).normalize().toArray() as V3, o: V3[] = [[...P]];
	for (let k = 0; k < n; k++) { let t = 1e9, a = 0; for (let i = 0; i < 3; i++) if (Math.abs(D[i]) > 1e-5) { const u = ((D[i] > 0 ? B[i][1] : B[i][0]) - P[i]) / D[i]; if (u > 1e-4 && u < t) { t = u; a = i; } } for (let i = 0; i < 3; i++) P[i] += D[i] * t; D[a] *= -1; o.push([...P]); }
	return o;
};
/** Ruban jaune translucide qui ondule le long d'un trajet (12 cm de longueur d'onde). `u` : part déjà parcourue ; `queue` : début du ruban. */
export const Onde: React.FC<{pts: V3[]; t: number; u?: number; queue?: number; amp?: number; large?: number; lambda?: number; phase?: number; alpha?: number; axe?: V3; /** s'éteint au bout */ fin?: number; sens?: number}> = ({pts, t, u = 1, queue = 0, amp = 1.5, large = 1.1, lambda = 12, phase = 0, alpha = 1, axe = [0, 1, 0], fin = 0, sens = 1}) => {
	const N = 420, R = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N + 1) * 6), 3)); g.setAttribute('a', new THREE.BufferAttribute(new Float32Array((N + 1) * 4), 2)); const id: number[] = []; for (let i = 0; i < N; i++) id.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); g.setIndex(id);
		return {g, m: new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: {al: {value: 1}, t: {value: 0}}, vertexShader: 'attribute vec2 a; varying vec2 v; varying vec3 p; void main(){ v=a; vec4 q=modelViewMatrix*vec4(position,1.); p=q.xyz; gl_Position=projectionMatrix*q; }',
			fragmentShader: 'varying vec2 v; varying vec3 p; uniform float al,t; void main(){ vec3 n=normalize(cross(dFdx(p),dFdy(p))); float f=abs(dot(n,normalize(p))), b=smoothstep(.60,.96,abs(v.x)); vec3 c=mix(vec3(1.25,.62,.02),vec3(2.4,1.60,.25),max(b,.55*pow(1.-f,2.))); gl_FragColor=vec4(c,al*v.y*mix(.62,.95,b)); }'})}; }, []);
	const L: number[] = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
	const tot = L[L.length - 1], P = R.g.attributes.position as THREE.BufferAttribute, A = R.g.attributes.a as THREE.BufferAttribute, up = new THREE.Vector3(...axe), a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), n = new THREE.Vector3(), w = new THREE.Vector3(), c = new THREE.Vector3();
	for (let i = 0; i <= N; i++) { const s = tot * (queue + (Math.max(queue, u) - queue) * (i / N)); let k = L.findIndex((x, j) => j > 0 && s <= x + 1e-6); if (k < 1) k = pts.length - 1; a.set(...pts[k - 1]); b.set(...pts[k]); const l = L[k] - L[k - 1], q = s - L[k - 1]; d.copy(b).sub(a).divideScalar(l); n.copy(up).addScaledVector(d, -up.dot(d)); if (n.lengthSq() < 1e-3) n.set(1, 0, 0).addScaledVector(d, -d.x); n.normalize(); w.crossVectors(d, n);
		const e = Math.min(1, q / 2.6, (l - q) / 2.6), bout = Math.min(1, (s - tot * queue) / 2, (tot * u - s) / 2 + 0.001), y = amp * Math.max(0, e) * Math.sin((s / lambda) * 6.283 - sens * t * 15 + phase); c.copy(a).addScaledVector(d, q).addScaledVector(n, y);
		const f = Math.max(0, bout) * (fin ? Math.min(1, (tot - s) / fin) : 1); for (const z of [-1, 1]) { const j = 2 * i + (z + 1) / 2; P.setXYZ(j, c.x + w.x * z * large * 0.5, c.y + w.y * z * large * 0.5, c.z + w.z * z * large * 0.5); A.setXY(j, z, f); } }
	P.needsUpdate = A.needsUpdate = true; R.m.uniforms.al.value = alpha; R.m.uniforms.t.value = t;
	return <mesh geometry={R.g} material={R.m} frustumCulled={false} renderOrder={6} />;
};
/** Vapeur : bouffées douces qui montent. */
export const Fumee: React.FC<{t: number; p: V3; n?: number; haut?: number; taille?: number; force?: number; dir?: V3; vitesse?: number; etale?: number; cam: THREE.Camera; graine?: number}> = ({t, p, n = 7, haut = 18, taille = 7, force = 0.35, dir = [0, 1, 0], vitesse = 0.45, etale = 4, cam, graine = 0}) => {
	const R = useMemo(() => new Array(n).fill(0).map(() => new THREE.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {f: {value: 0}, g: {value: 0}}, vertexShader: 'varying vec2 v; void main(){ v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
		fragmentShader: `varying vec2 v; uniform float f,g; ${BRUIT} void main(){ float r=length(v); float m=.55*n3(vec3(v*1.7+g,g))+.3*n3(vec3(v*3.6-g,g*1.7))+.15*n3(vec3(v*8.,g*3.)); float a=smoothstep(1.,.1,r)*smoothstep(.30,.72,m); gl_FragColor=vec4(vec3(1.05,1.02,.98),a*f); }`})), [n]);
	return <>{R.map((m, i) => { const u = (t * vitesse + i / n + alea(i + graine) * 0.1) % 1, a = alea(i * 3 + graine) * 6.28; m.uniforms.f.value = force * Math.sin(Math.PI * Math.min(1, u * 1.02)) ** 0.8; m.uniforms.g.value = i * 3.7 + t * 0.5 + graine; const k = taille * (0.45 + 0.9 * u);
		return <mesh key={i} material={m} renderOrder={8} quaternion={cam.quaternion} scale={[k, k, 1]} position={[p[0] + dir[0] * haut * u + etale * 0.5 * Math.cos(a) * (0.4 + u) + Math.sin(t * 1.3 + i * 2) * u * 1.2, p[1] + dir[1] * haut * u, p[2] + dir[2] * haut * u + etale * 0.5 * Math.sin(a) * (0.4 + u)]}><planeGeometry args={[2, 2]} /></mesh>; })}</>;
};
/** Taches de champ (fixes) : colonnes de lumière douce au-dessus de l'assiette ; orange où ça chauffe, bleu où il n'y a rien. */
export const Taches: React.FC<{y: number; force?: number; r?: number}> = ({y, force = 1, r = 11}) => {
	const m = useMemo(() => new THREE.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {f: {value: 1}}, vertexShader: 'varying vec2 v; void main(){ v=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; uniform float f; void main(){ float c=-cos(3.14159*v.x/6.)*cos(3.14159*v.y/6.), a=smoothstep(.22,.42,abs(c)), b=smoothstep(.10,.0,abs(abs(c)-.36)); vec3 k=c>0.?vec3(1.6,.50,.04):vec3(.06,.36,1.5); gl_FragColor=vec4(k*(1.+b*.7),f*(a*.20+b*.42)); }'}), []);
	m.uniforms.f.value = force; return <mesh material={m} position-y={y} rotation-x={-Math.PI / 2} renderOrder={5}><circleGeometry args={[r, 72]} /></mesh>;
};
export const champ = (x: number, z: number) => -Math.cos((Math.PI * x) / 6) * Math.cos((Math.PI * z) / 6);

/** Bloc de pâtes congelé : glace givrée ; un coin (`fonte` 0→1) fond et rougit ; `repand` 0→1 : la chaleur gagne tout le bloc. */
export const COIN: V3 = [6.2, 3.6, 4.6];
export const Bloc: React.FC<{fonte?: number; repand?: number}> = ({fonte = 0, repand = 0}) => {
	const R = useMemo(() => { const g = new THREE.BoxGeometry(15, 5.6, 11.5, 60, 26, 46), P = g.attributes.position, rr = 1.5; for (let i = 0; i < P.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(P, i), c = new THREE.Vector3(Math.max(-7.5 + rr, Math.min(7.5 - rr, v.x)), Math.max(-2.8 + rr, Math.min(2.8 - rr, v.y)), Math.max(-5.75 + rr, Math.min(5.75 - rr, v.z))), d = v.clone().sub(c).normalize().multiplyScalar(rr); const b = 0.10 * Math.sin(v.x * 1.7 + v.z) * Math.sin(v.z * 1.9 + v.y); v.copy(c).add(d).addScaledVector(d, b); P.setXYZ(i, v.x, v.y + 2.8, v.z); } g.computeVertexNormals();
		const un = {fo: {value: 0}, re: {value: 0}}, m = new THREE.MeshPhysicalMaterial({color: 0xffffff, roughness: 0.5, clearcoat: 0.6, clearcoatRoughness: 0.25});
		m.onBeforeCompile = (s) => { Object.assign(s.uniforms, un); const f = `uniform float fo,re; varying vec3 vO; ${BRUIT}`;
			s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${f}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvO=position; { float d=length(position-vec3(${COIN.join('.0,').replace(/(\d+\.\d+)\.0/g, '$1')})); float k=smoothstep(5.2*fo+.01,0.,d)*fo; transformed.y=mix(transformed.y,transformed.y*.34,k); transformed.xz+=normalize(position.xz)*k*.9*(1.-position.y/6.); }`);
			s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${f}\nfloat hC;`).replace('#include <color_fragment>', `#include <color_fragment>
				float d=length(vO-vec3(${COIN.map((x) => x.toFixed(2)).join()}))+1.1*(n3(vO*.9)-.5); float g1=n3(vO*2.2)*.5+n3(vO*6.)*.3+n3(vO*16.)*.2; vec3 q=vO*vec3(.9,1.1,.9)+.6*n3(vO*.8); float pt=smoothstep(.50,.62,n3(q*1.25)*.7+n3(q*2.6)*.3);
				vec3 ice=mix(vec3(.20,.42,.70),vec3(.84,.92,.98),smoothstep(.30,.62,g1)); ice=mix(ice,vec3(.62,.22,.12),pt*.42); hC=max(smoothstep(4.9*fo+.02,1.6*fo,d)*step(.01,fo),re*smoothstep(19.*re+.5,19.*re-7.,d)*.92);
				vec3 mo=mix(vec3(.70,.10,.02),vec3(1.05,.36,.05),n3(vO*1.7)); diffuseColor.rgb=mix(ice,mo,hC);`)
				.replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness+.25*g1,.2,hC);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*mix(.16,.62,hC);')
				.replace('#include <normal_fragment_maps>', '{ vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition); float h=.16*n3(vO*2.2)+.05*n3(vO*7.)+.16*pt, hx=dFdx(h),hy=dFdy(h); vec3 r1=cross(dy,normal),r2=cross(normal,dx); float dt=dot(dx,r1); normal=normalize(abs(dt)*normal-sign(dt)*(hx*r1+hy*r2)); }'); };
		return {g, m, un, eau: new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.62, 0.16, 0.05), roughness: 0.06, clearcoat: 1, transparent: true, opacity: 0.72})}; }, []);
	R.un.fo.value = fonte; R.un.re.value = repand;
	return <><mesh geometry={R.g} material={R.m} position-y={0.45} castShadow receiveShadow />{fonte > 0.1 ? <mesh material={R.eau} position={[COIN[0] - 0.7, 0.74, COIN[2] - 0.2]} rotation-x={-Math.PI / 2} scale={[2.7 * fonte, 2.1 * fonte, 1]}><circleGeometry args={[1, 48]} /></mesh> : null}</>;
};
