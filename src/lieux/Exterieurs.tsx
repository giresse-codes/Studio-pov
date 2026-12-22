import {useThree} from '@react-three/fiber';
import {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {bruit2, hasard, lisse} from '../monde/bruit';
import {LARG, LONG} from '../objets/Telephone';

/** Couche de neige sur la table, dégagée autour du téléphone. */
export const NeigeTable: React.FC = () => {
	const g = useMemo(() => {
		const p = new THREE.PlaneGeometry(95, 61, 380, 244).rotateX(-Math.PI / 2), P = p.attributes.position;
		for (let i = 0; i < P.count; i++) {
			const x = P.getX(i), z = P.getZ(i) - 8;
			const d = Math.hypot(Math.max(Math.abs(x) - LARG / 2, 0), Math.max(Math.abs(z) - LONG / 2, 0));
			const b = lisse(47.5, 44, Math.abs(x)) * lisse(30.5, 27.5, Math.abs(z + 8));
			const h = (1 - 0.72 * lisse(3, 10, z)) * (1.7 + 1.1 * bruit2(x * 0.13, z * 0.13) + 0.3 * bruit2(x * 0.7, z * 0.7) + 0.08 * bruit2(x * 3, z * 3));
			P.setXYZ(i, x, h * lisse(0.5, 3.6 + 1.6 * bruit2(x * 0.5 + 3, z * 0.5), d) * b - 0.06 + 0.05 * bruit2(x * 2.2, z * 2.2), z);
		}
		p.computeVertexNormals(); return p;
	}, []);
	return <mesh geometry={g} castShadow receiveShadow><meshPhysicalMaterial color={new THREE.Color(0.93, 0.89, 0.83)} roughness={0.75} /></mesh>;
};

/** Flocons à plusieurs profondeurs. */
export const Flocons: React.FC<{t: number; camera: THREE.Vector3}> = ({t, camera}) => {
	const {g, m} = useMemo(() => {
		const N = 1500, al = hasard(12), a = new Float32Array(N * 4);
		for (let i = 0; i < N; i++) a.set([al(), al(), al(), al()], i * 4);
		const g = new THREE.InstancedBufferGeometry();
		g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
		g.setAttribute('iR', new THREE.InstancedBufferAttribute(a, 4));
		const m = new THREE.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {uT: {value: 0}, uC: {value: new THREE.Vector3()}},
			vertexShader: `attribute vec4 iR; uniform float uT; uniform vec3 uC; varying vec2 v; varying float a;
				void main(){ vec3 B=vec3(56.,40.,56.); vec3 q=iR.xyz*B; q.y-=uT*(6.+4.*iR.w); q.x+=sin(uT*1.3+iR.w*30.)*.9+uT*1.6; q.z+=cos(uT+iR.x*30.)*.7;
				q=mod(q-uC+B*.5,B)+uC-B*.5; vec4 p=viewMatrix*vec4(q,1.); float d=-p.z; p.xy+=position.xy*(.05+.09*iR.w); v=position.xy; a=smoothstep(2.,5.,d)*smoothstep(-.1,.4,q.y); gl_Position=projectionMatrix*p; }`,
			fragmentShader: 'varying vec2 v; varying float a; void main(){ float r=length(v); gl_FragColor=vec4(vec3(1.15),a*smoothstep(1.,.35,r)*.92); }'});
		return {g, m};
	}, []);
	m.uniforms.uT.value = t; m.uniforms.uC.value.copy(camera);
	return <mesh geometry={g} material={m} frustumCulled={false} renderOrder={20} />;
};

const FB = `float h3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float n3(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fb(vec3 p){ float s=0.,a=.5; for(int i=0;i<7;i++){ s+=a*n3(p); p=p*2.03+vec3(1.7,9.2,3.1); a*=.5; } return s; }`;

/** Nuages traversés à toute vitesse. `k` 0→1 : du bas des nuages au ciel bleu profond. */
export const Nuages: React.FC<{k: number}> = ({k}) => {
	const m = useMemo(() => new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, uniforms: {k: {value: 0}},
		vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
		fragmentShader: `varying vec3 d; uniform float k; ${FB}
			void main(){ vec3 v=normalize(d); vec3 ciel=mix(vec3(.16,.33,.72),vec3(.01,.03,.12),smoothstep(.45,1.,k)); vec3 c=ciel;
			for(int i=0;i<7;i++){ float e=(float(i)+1.)*1.5; vec3 p=v*e+vec3(0.,k*11.,0.); float n=fb(p*.75); float s=fb(p*.75+vec3(-.22,.2,0.));
			 float a=smoothstep(.46,.62,n)*(1.-smoothstep(.55,.95,k)); vec3 col=mix(vec3(.36,.43,.54),vec3(1.15,1.12,1.06),smoothstep(-.06,.10,n-s+.03)); c=mix(col,c,1.-a*(.75-.07*float(i))); }
			gl_FragColor=vec4(c,1.); }`}), []);
	m.uniforms.k.value = k;
	return <mesh material={m} frustumCulled={false} renderOrder={-10}><sphereGeometry args={[100, 48, 32]} /></mesh>;
};

/** Orbite : la Terre, le Soleil rasant et un satellite de navigation générique à l'origine. */
export const Orbite: React.FC<{t: number}> = ({t}) => {
	const {scene} = useThree();
	useLayoutEffect(() => { scene.environment = null; });
	const S = useMemo(() => new THREE.Vector3(-0.75, 0.5, 0.55).normalize(), []);
	const R = useMemo(() => {
		const terre = new THREE.ShaderMaterial({uniforms: {s: {value: S}, r: {value: 0}},
			vertexShader: 'varying vec3 n,w,o; void main(){ o=normalize(position); n=normalize(mat3(modelMatrix)*normal); vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }',
			fragmentShader: `varying vec3 n,w,o; uniform vec3 s; uniform float r; ${FB}
				void main(){ vec3 N=normalize(n), V=normalize(cameraPosition-w); float l=max(0.,dot(N,s));
				float c=fb(o*8.+3.); float terre=smoothstep(.50,.53,c); float al=fb(o*46.);
				vec3 mer=mix(vec3(.006,.035,.12),vec3(.012,.10,.20),smoothstep(.42,.5,c));
				vec3 sol=mix(vec3(.030,.052,.022),vec3(.15,.115,.07),smoothstep(.42,.6,al)); vec3 b=mix(mer,sol,terre);
				float sp=pow(max(0.,dot(reflect(-s,N),V)),60.)*(1.-terre);
				vec3 q=o*15.; q+=.8*vec3(fb(o*14.),fb(o*14.+5.),fb(o*14.+9.)); float nu=smoothstep(.45,.72,fb(q*1.6)); float om=smoothstep(.45,.72,fb((q+s*.05)*1.6));
				b*=1.-.55*om; vec3 col=mix(b,vec3(.62),nu)*l*1.9+sp*.8*(1.-nu);
				float f=pow(1.-max(0.,dot(N,V)),3.); col+=vec3(.10,.30,.85)*f*1.5*smoothstep(-.1,.4,l+.1); gl_FragColor=vec4(col,1.); }`});
		const halo = new THREE.ShaderMaterial({side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: {s: {value: S}},
			vertexShader: 'varying vec3 n,w; void main(){ n=normalize(mat3(modelMatrix)*normal); vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }',
			fragmentShader: 'varying vec3 n,w; uniform vec3 s; void main(){ vec3 V=normalize(cameraPosition-w); float f=pow(max(0.,dot(-normalize(n),V))*2.6,3.); gl_FragColor=vec4(vec3(.10,.32,.95)*min(f,1.2)*smoothstep(-.2,.5,dot(normalize(n),s)),1.); }'});
		const al = hasard(4), p: number[] = [], c: number[] = [];
		for (let i = 0; i < 1800; i++) { const v = new THREE.Vector3(al() * 2 - 1, al() * 2 - 1, al() * 2 - 1).normalize().multiplyScalar(1200); p.push(v.x, v.y, v.z); const b = 0.15 + al() ** 6 * 1.6; c.push(b, b, b * 1.1); }
		const et = new THREE.BufferGeometry(); et.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); et.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
		const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const x = cv.getContext('2d')!;
		x.fillStyle = '#c9ced6'; x.fillRect(0, 0, 1024, 512);
		for (let i = 0; i < 16; i++) for (let j = 0; j < 8; j++) { const g = x.createLinearGradient(i * 64, j * 64, i * 64 + 64, j * 64 + 64); g.addColorStop(0, '#152a6b'); g.addColorStop(1, '#0a1540'); x.fillStyle = g; x.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); x.fillStyle = 'rgba(200,215,240,.45)'; for (let k = 1; k < 4; k++) x.fillRect(i * 64 + 2, j * 64 + k * 16, 60, 1.2); }
		const pan = new THREE.CanvasTexture(cv); pan.colorSpace = THREE.SRGBColorSpace; pan.anisotropy = 8;
		const n = 96, d = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { const v = 255 * bruit2((i % n) * 0.22, Math.floor(i / n) * 0.22); d.set([v, v, v, 255], i * 4); }
		const froisse = new THREE.DataTexture(d, n, n); froisse.wrapS = froisse.wrapT = THREE.RepeatWrapping; froisse.magFilter = froisse.minFilter = THREE.LinearFilter; froisse.needsUpdate = true;
		return {terre, halo, et,
			or: new THREE.MeshStandardMaterial({color: new THREE.Color(0.95, 0.58, 0.16), metalness: 0.4, roughness: 0.34, bumpMap: froisse, bumpScale: 9}),
			blanc: new THREE.MeshStandardMaterial({color: 0xe9ecef, roughness: 0.45, side: THREE.DoubleSide}), gris: new THREE.MeshStandardMaterial({color: 0x8d959d, metalness: 0.3, roughness: 0.35}),
			pan: new THREE.MeshPhysicalMaterial({map: pan, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08, metalness: 0.2}),
			parabole: new THREE.LatheGeometry(new Array(16).fill(0).map((_, i) => new THREE.Vector2((i / 15) * 1.5, 0.32 * (i / 15) ** 2)), 48)};
	}, []);
	return (
		<>
			<color attach="background" args={['#010208']} />
			<directionalLight position={S.clone().multiplyScalar(60)} intensity={5.5} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} shadow-camera-near={10} shadow-camera-far={120} />
			<hemisphereLight args={[new THREE.Color(0.05, 0.07, 0.12), new THREE.Color(0.25, 0.45, 0.8), 1.1]} />
			<points geometry={R.et} frustumCulled={false}><pointsMaterial size={2.2} sizeAttenuation={false} vertexColors transparent depthWrite={false} /></points>
			<group position={[60, -470, -330]}>
				<mesh material={R.terre} rotation-y={t * 0.02}><sphereGeometry args={[440, 160, 100]} /></mesh>
				<mesh material={R.halo}><sphereGeometry args={[456, 120, 80]} /></mesh>
			</group>
			<group rotation={[0.35, 0.5 + (t - 77) * 0.12, 0.22]}>
				<mesh material={R.or} castShadow receiveShadow><boxGeometry args={[2.4, 2.8, 2.2]} /></mesh>
				{[-1, 1].map((s) => (
					<group key={s}>
						<mesh material={R.gris} position={[s * 1.7, 0, 0]} rotation-z={Math.PI / 2} castShadow><cylinderGeometry args={[0.09, 0.09, 1.2, 16]} /></mesh>
						{[0, 1].map((k) => <mesh key={k} position={[s * (4 + k * 3.65), 0, 0]} rotation-x={-0.5} material={R.pan} castShadow receiveShadow><boxGeometry args={[3.5, 2.3, 0.07]} /></mesh>)}
					</group>
				))}
				{/* antennes tournées vers la Terre */}
				<mesh material={R.blanc} position-y={-1.5} castShadow><cylinderGeometry args={[1.05, 1.05, 0.16, 48]} /></mesh>
				{new Array(9).fill(0).map((_, i) => { const a = (i / 8) * 6.283, r = i === 8 ? 0 : 0.68; return <mesh key={i} material={R.blanc} position={[Math.cos(a) * r, -1.9, Math.sin(a) * r]} castShadow><coneGeometry args={[0.17, 0.75, 20]} /></mesh>; })}
				<mesh geometry={R.parabole} material={R.blanc} position={[0.2, 2.35, 0.2]} rotation={[0.5, 0, -0.4]} castShadow />
				<mesh material={R.gris} position={[0.2, 1.9, 0.15]} castShadow><cylinderGeometry args={[0.09, 0.09, 1.1, 12]} /></mesh>
			</group>
		</>
	);
};
