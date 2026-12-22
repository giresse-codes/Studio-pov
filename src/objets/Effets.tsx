import {useMemo} from 'react';
import * as THREE from 'three';
import {grain, HAUT, LARG, NH, NV, xV, Y, zH} from './Telephone';

const CYAN = new THREE.Color(0.02, 0.72, 0.95);

const HAUT_ = new THREE.Color(0.03, 0.62, 0.82), BAS = new THREE.Color(1, 0.24, 0.03);
/** Empreinte du doigt : zone chaude, douce, posée sur la grille. */
export const Empreinte: React.FC<{x: number; z: number; force: number}> = ({x, z, force}) => {
	const m = useMemo(() => new THREE.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {f: {value: 0}},
		vertexShader: 'varying vec2 v; void main(){ v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
		fragmentShader: 'varying vec2 v; uniform float f; void main(){ float r=length(v); float a=smoothstep(1.,.75,r)*.42+smoothstep(.07,.02,abs(r-.88))*.5; gl_FragColor=vec4(1.2,.36,.06,a*f); }'}), []);
	m.uniforms.f.value = force;
	return <mesh material={m} position={[x, Y.lignesH + 0.06, z]} rotation-x={-Math.PI / 2} renderOrder={10}><planeGeometry args={[1.95, 2.35]} /></mesh>;
};

/** Colonnes de lumière : hauteur = charge restante à chaque croisement. */
export const Colonnes: React.FC<{hauteur: (i: number, j: number) => number; max: number}> = ({hauteur, max}) => {
	const im = useMemo(() => {
		const g = new THREE.CylinderGeometry(0.115, 0.115, 1, 24).translate(0, 0.5, 0);
		const m = new THREE.MeshPhysicalMaterial({color: 0xffffff, roughness: 0.15, clearcoat: 1, transparent: true, opacity: 0.82});
		const x = new THREE.InstancedMesh(g, m, NH * NV); x.frustumCulled = false; x.castShadow = true; x.renderOrder = 9; return x;
	}, []);
	const o = new THREE.Object3D();
	for (let i = 0; i < NH; i++) for (let j = 0; j < NV; j++) {
		const h = hauteur(i, j);
		o.position.set(xV(j), Y.lignesH + 0.03, zH(i)); o.scale.set(h > 0.01 ? 1 : 0.0001, Math.max(0.0001, h), h > 0.01 ? 1 : 0.0001); o.updateMatrix(); im.setMatrixAt(i * NV + j, o.matrix);
		im.setColorAt(i * NV + j, BAS.clone().lerp(HAUT_, Math.min(1, Math.max(0, h / max - 0.25) / 0.5)));
	}
	im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
	return <primitive object={im} />;
};

/** Impulsion : perle qui part de la puce, longe le bord puis parcourt une ligne. `k` de 0 à 1. */
export const Impulsion: React.FC<{ligne: number; k: number; faible?: number; bord?: number; xb?: number}> = ({ligne, k, faible = 0, bord = 0.25, xb = 0}) => {
	const z = zH(ligne), y = Y.lignesH + 0.05, a = Math.min(1, k / bord), b = Math.max(0, (k - bord) / (1 - bord));
	const G = useMemo(() => ({s: new THREE.SphereGeometry(0.13, 24, 16), b: new THREE.BoxGeometry(1, 1, 1)}), []);
		const x0 = -2.62, x = x0 + b * 5.24, passe = faible > 0 && x > xb, xm = passe ? xb : x;
	const vif = CYAN.clone().multiplyScalar(1.7), c = passe ? new THREE.Color(1.3, 0.3, 0.03) : vif;
	const zd = -3.3 + (z + 3.3) * a;
	return (
		<group renderOrder={9}>
			{bord > 0 ? <mesh geometry={G.b} position={[x0, y - 0.03, (-3.3 + zd) / 2]} scale={[0.07, 0.03, Math.abs(zd + 3.3) + 0.05]}><meshBasicMaterial color={CYAN} /></mesh> : null}
			{bord > 0 ? <mesh geometry={G.b} position={[(x0 + 0.35) / 2, y - 0.2, -3.3]} scale={[0.35 - x0, 0.03, 0.07]}><meshBasicMaterial color={CYAN} /></mesh> : null}
			{b > 0 ? <mesh geometry={G.b} position={[(x0 + xm) / 2, y, z]} scale={[xm - x0, 0.05, 0.12]}><meshBasicMaterial color={vif} /></mesh> : null}
			{passe ? <mesh geometry={G.b} position={[(xb + x) / 2, y, z]} scale={[x - xb, 0.03, 0.05]}><meshBasicMaterial color={c} /></mesh> : null}
			<mesh geometry={G.s} position={[x, y + 0.03, b > 0 ? z : zd]} scale={passe ? 0.62 : 1}><meshBasicMaterial color={c.clone().multiplyScalar(1.6)} /></mesh>
		</group>
	);
};

/** Barre de balayage : une ligne entière s'allume. */
export const Balayage: React.FC<{lignes: {i: number; f: number}[]}> = ({lignes}) => (
	<>{lignes.map(({i, f}, n) => (
		<mesh key={n} position={[0, Y.lignesH + 0.05, zH(0) + i * 0.55]} renderOrder={8}><boxGeometry args={[5.24, 0.05, 0.13]} /><meshBasicMaterial color={CYAN.clone().multiplyScalar(1.6)} transparent opacity={f} /></mesh>
	))}</>
);

/** Repère planté dans l'écran (vert : centre calculé ; bleu : position GPS). */
export const Repere: React.FC<{x: number; z: number; y: number; h: number; couleur: 'vert' | 'bleu'; taille?: number}> = ({x, z, y, h, couleur, taille = 1}) => {
	const c = couleur === 'vert' ? new THREE.Color(0.03, 0.55, 0.12) : new THREE.Color(0.015, 0.19, 0.85);
	const g = useMemo(() => {
		const pt: THREE.Vector2[] = [];
		// goutte : pointe en bas, boule en haut
		for (let i = 0; i <= 50; i++) { const a = -Math.PI / 2 + (i / 50) * Math.PI, yy = 1.55 + 0.55 * Math.sin(a); pt.push(new THREE.Vector2(0.55 * Math.cos(a), yy)); }
		const bas = pt.filter((q) => q.y > 1.36);
		return new THREE.LatheGeometry([new THREE.Vector2(0.001, 0), new THREE.Vector2(0.05, 0.12), ...bas], 48);
	}, []);
	return (
		<group position={[x, y + h, z]} scale={taille}>
			<mesh geometry={g} castShadow><meshPhysicalMaterial color={c} roughness={0.22} clearcoat={1} clearcoatRoughness={0.06} emissive={c} emissiveIntensity={0.25} /></mesh>
		</group>
	);
};

/** Point bleu de position, avec son cercle de précision qui respire. */
export const PointGPS: React.FC<{y: number; x: number; z: number; h: number; t: number}> = ({x, z, y, h, t}) => (
	<group position={[x, y, z]}>
		<mesh position-y={0.32 + h} castShadow><sphereGeometry args={[0.72, 48, 32]} /><meshPhysicalMaterial color={new THREE.Color(0.012, 0.2, 0.92)} roughness={0.16} clearcoat={1} clearcoatRoughness={0.04} emissive={new THREE.Color(0.01, 0.16, 0.8)} emissiveIntensity={0.35} /></mesh>
		<mesh position-y={0.1 + h} castShadow><cylinderGeometry args={[0.98, 1.02, 0.18, 64]} /><meshPhysicalMaterial color="#ffffff" roughness={0.25} clearcoat={0.7} /></mesh>
		{h < 0.05 ? [0, 0.5].map((d) => { const k = (t * 0.9 + d) % 1; return (
			<mesh key={d} position-y={0.02 + d * 0.004} rotation-x={-Math.PI / 2} renderOrder={9}><ringGeometry args={[0.9 + k * 1.5, 1.0 + k * 1.6, 72]} /><meshBasicMaterial color={new THREE.Color(0.05, 0.4, 1.3)} transparent opacity={0.7 * (1 - k)} depthWrite={false} /></mesh>
		); }) : null}
	</group>
);

/** Face de coupe du téléphone au plan z = zc, avec les lignes de champ. `prise(x)` : part de charge détournée (0→1). */
export const Coupe: React.FC<{zc: number; dy: {verre: number; lignesH: number; isolant: number}; t: number; prise: (x: number) => number; apparition?: number}> = ({zc, dy, t, prise, apparition = 1}) => {
	const M = useMemo(() => {
		const g = grain(4, 0.4, 3);
		const s = (c: THREE.Color, rough: number, metal = 0) => new THREE.MeshStandardMaterial({color: c, roughness: rough, metalness: metal, bumpMap: g, bumpScale: 0.2});
		return {
			alu: s(new THREE.Color(0.42, 0.49, 0.58), 0.4, 0.5), pile: s(new THREE.Color(0.035, 0.04, 0.05), 0.6), carte: s(new THREE.Color(0.02, 0.16, 0.11), 0.5),
			ecran: s(new THREE.Color(0.02, 0.025, 0.05), 0.3), pixels: new THREE.MeshBasicMaterial({color: new THREE.Color(0.25, 0.12, 0.5)}),
			verre: new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.35, 0.72, 0.68), roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.55}),
			film: new THREE.MeshStandardMaterial({color: 0xdfe6ee, roughness: 0.4, transparent: true, opacity: 0.7}),
			h: s(new THREE.Color(0.85, 0.5, 0.2), 0.3, 0.6), v: s(new THREE.Color(0.65, 0.85, 0.95), 0.3, 0.5),
		};
	}, []);
	const yv = Y.lignesV, yh = Y.lignesH + dy.lignesH, dessus = Y.verre + dy.verre + 0.21;
	const B = (m: THREE.Material, x: number, y0: number, y1: number, w: number, d = 0.03, k = 0) => (
		<mesh key={`${x}${y0}${k}`} material={m} position={[x, (y0 + y1) / 2, zc + d / 2]} receiveShadow><boxGeometry args={[w, y1 - y0, d]} /></mesh>
	);
	const arcs = useMemo(() => {
		const l: {g: THREE.TubeGeometry; x: number; monte: boolean; n: number}[] = [];
		for (let j = 0; j < NV; j++) {
			const x = xV(j);
			[-1, 1].forEach((s) => [0.24, 0.42, 0.62].forEach((h, n) => {
				const w = 0.09 + n * 0.055;
				const c = new THREE.CatmullRomCurve3([new THREE.Vector3(x + s * 0.03, yv, 0), new THREE.Vector3(x + s * w * 0.7, yv + h * 0.7, 0), new THREE.Vector3(x + s * w * 1.25, yv + h, 0), new THREE.Vector3(x + s * w * 1.55, yv + h * 0.6, 0), new THREE.Vector3(x + s * (w + 0.09), yh, 0)]);
				l.push({g: new THREE.TubeGeometry(c, 28, 0.0085, 6), x, monte: false, n});
			}));
			[-0.10, 0, 0.10].forEach((s, n) => {
				const c = new THREE.CatmullRomCurve3([new THREE.Vector3(x + s * 0.3, yv, 0), new THREE.Vector3(x + s, (yv + dessus) / 2, 0), new THREE.Vector3(x * 0.72 + s * 0.8, dessus + 0.12, 0), new THREE.Vector3(x * 0.4 + s * 0.6, dessus + 0.62, 0)]);
				l.push({g: new THREE.TubeGeometry(c, 30, 0.012, 6), x, monte: true, n});
			});
		}
		return l;
	}, [yh, dessus]);
	const mats = useMemo(() => arcs.map(() => new THREE.ShaderMaterial({
		transparent: true, depthWrite: false, uniforms: {t: {value: 0}, a: {value: 1}, d: {value: 0}, m: {value: 0}},
		vertexShader: 'varying float u; void main(){ u=uv.x; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
		fragmentShader: 'varying float u; uniform float t,a,d,m; void main(){ float p=.55+.45*pow(.5+.5*sin(6.283*(u*2.-t*1.3+d)),2.); gl_FragColor=vec4(vec3(.03,.85,1.15)*(.6+p),a*p*(1.-m*smoothstep(.62,1.,u))); }',
	})), [arcs]);
	const halo = useMemo(() => {
		const c = document.createElement('canvas'); c.width = c.height = 128;
		const x = c.getContext('2d')!, g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
		g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)');
		x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
	}, []);
	return (
		<group>
			{B(M.alu, 0, 0, 0.27, LARG - 0.1)}{B(M.alu, -2.86, 0.27, 0.83, 0.26)}{B(M.alu, 2.86, 0.27, 0.83, 0.26)}
			{B(M.pile, -0.75, 0.29, 0.53, 3.6)}{B(M.carte, 1.95, 0.29, 0.38, 1.05)}
			{B(M.ecran, 0, 0.6, 0.72, LARG - 0.64)}{B(M.pixels, 0, 0.695, 0.72, LARG - 0.8, 0.04)}
			{new Array(NV).fill(0).map((_, j) => B(M.v, xV(j), yv - 0.024, yv + 0.024, 0.11, 0.05, j))}
			{B(M.film, 0, Y.isolant + dy.isolant, Y.isolant + dy.isolant + 0.02, LARG - 0.64)}
			{B(M.h, 0, yh - 0.024, yh + 0.024, LARG - 0.76, 0.03)}
			<mesh material={M.verre} position={[0, Y.verre + dy.verre + 0.112, zc + 0.012]} renderOrder={11}><boxGeometry args={[LARG - 0.1, 0.185, 0.02]} /></mesh>
			{new Array(NV).fill(0).map((_, j) => { const f = prise(xV(j)); return (
				<mesh key={`h${j}`} position={[xV(j), (yv + yh) / 2 + 0.03, zc + 0.07]} renderOrder={12}><planeGeometry args={[0.62, 0.62]} /><meshBasicMaterial map={halo} color={new THREE.Color(0.03, 0.8, 1).multiplyScalar(apparition * (1 - 0.8 * f))} transparent blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>
			); })}
			{arcs.map((a, n) => {
				const f = prise(a.x), al = apparition * (a.monte ? f : 1 - 0.85 * f);
				mats[n].uniforms.t.value = t; mats[n].uniforms.a.value = al * (a.monte ? 1 : 0.9 - a.n * 0.13); mats[n].uniforms.d.value = a.n * 0.33; mats[n].uniforms.m.value = a.monte ? 1 : 0;
				return al > 0.02 ? <mesh key={n} geometry={a.g} material={mats[n]} position-z={zc + 0.08} renderOrder={13} /> : null;
			})}
		</group>
	);
};
export const DESSUS = HAUT + 0.03;
