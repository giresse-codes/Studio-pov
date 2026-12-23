import {useThree} from '@react-three/fiber';
import {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {hasard} from '../monde/bruit';

export type TexOrbite = {terre: THREE.Texture; eau: THREE.Texture; nuages: THREE.Texture; froisse: THREE.Texture};
export const SOLEIL_ORBITE = new THREE.Vector3(-0.62, 0.42, 0.66).normalize();

/** Terre vue de l'espace, éclairée par le soleil. `tour`, `penche` : ce que l'on voit au centre. */
export const Terre: React.FC<{tex: TexOrbite; position: [number, number, number]; rayon: number; tour?: number; penche?: number; derive?: number}> = ({tex, position, rayon, tour = 0, penche = 0, derive = 0}) => {
	const M = useMemo(() => {
		const vs = 'varying vec3 n,w; varying vec2 u; void main(){ u=uv; n=normalize(mat3(modelMatrix)*normal); vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }';
		const s = {value: SOLEIL_ORBITE};
		return {
			sol: new THREE.ShaderMaterial({uniforms: {s, j: {value: tex.terre}, e: {value: tex.eau}, c: {value: tex.nuages}, d: {value: 0}}, vertexShader: vs,
				fragmentShader: `varying vec3 n,w; varying vec2 u; uniform vec3 s; uniform sampler2D j,e,c; uniform float d; float bh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float bn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(bh(i),bh(i+vec2(1,0)),f.x),mix(bh(i+vec2(0,1)),bh(i+vec2(1,1)),f.x),f.y); }
					void main(){ vec3 N=normalize(n), V=normalize(cameraPosition-w); float ns=dot(N,s), l=smoothstep(-.06,.9,ns)*1.05; float nv=max(0.,dot(N,V));
					vec3 b=pow(texture2D(j,u).rgb,vec3(2.2)); float o=smoothstep(.3,.7,texture2D(e,u).r);
					b=mix(b*1.9,b*.9+vec3(.004,.022,.066),o); b=mix(vec3(dot(b,vec3(.2,.7,.1))),b,1.18);
					vec2 uc=vec2(fract(u.x+d),u.y); float nu=texture2D(c,uc).r; { vec2 q=u*vec2(2400.,1200.); float g=.55*bn(q*.35)+.3*bn(q)+.15*bn(q*2.3); nu=smoothstep(.06,.98,nu*1.12-(1.-nu)*.55*g); } float om=texture2D(c,uc+vec2(.0022,-.0022)).r;
					float sp=pow(max(0.,dot(reflect(-s,N),V)),26.)*o*.55; b=b*(1.-.6*om)+vec3(1.,.93,.80)*sp*(1.-nu);
					vec3 col=mix(b,vec3(.90,.92,.95),nu*.92)*l*1.18; float f=pow(1.-nv,2.6);
					col=mix(col,vec3(.16,.42,1.)*1.15*smoothstep(-.12,.5,ns),clamp(f*.85+.05,0.,1.)); gl_FragColor=vec4(col,1.); }`}),
			air: new THREE.ShaderMaterial({side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: {s}, vertexShader: vs,
				fragmentShader: `varying vec3 n,w; uniform vec3 s; void main(){ vec3 V=normalize(cameraPosition-w), N=normalize(n); float k=max(0.,dot(-N,V)); float f=pow(clamp(k*3.0,0.,1.),2.6); gl_FragColor=vec4(vec3(.16,.42,1.)*f*1.1*smoothstep(-.25,.45,dot(N,s)),1.); }`}),
			g: new THREE.SphereGeometry(1, 192, 128),
		};
	}, []);
	M.sol.uniforms.d.value = derive;
	return (
		<group position={position}>
			<group rotation-x={penche}><mesh geometry={M.g} material={M.sol} rotation-y={tour} scale={rayon} /></group>
			<mesh geometry={M.g} material={M.air} scale={rayon * 1.045} />
		</group>
	);
};

/** Soleil, reflets et étoiles discrètes. La lumière bleue renvoyée par la Terre éclaire le dessous. */
export const Espace: React.FC<{ombre?: number}> = ({ombre = 15}) => {
	const {gl, scene} = useThree();
	const R = useMemo(() => {
		const sc = new THREE.Scene();
		sc.add(new THREE.Mesh(new THREE.SphereGeometry(10, 64, 48), new THREE.ShaderMaterial({side: THREE.BackSide, uniforms: {s: {value: SOLEIL_ORBITE}},
			vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
			fragmentShader: `varying vec3 d; uniform vec3 s; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5); }
				void main(){ vec3 v=normalize(d); float m=max(0.,dot(v,s)); vec3 c=vec3(.085,.080,.082);
				float t=smoothstep(-.05,-.75,v.y); vec2 q=v.xz*3.; float n=.5+.5*sin(q.x*3.+sin(q.y*4.))*sin(q.y*3.7+sin(q.x*2.3)); c=mix(c,mix(vec3(.30,.33,.40),vec3(.62,.60,.57),n*n)*(.45+.55*smoothstep(-1.,-.2,v.y)),t);
				c+=vec3(.20,.26,.36)*exp(-pow((v.y+.18)*6.,2.));
				c+=vec3(1.,.93,.82)*(pow(m,900.)*160.+pow(m,40.)*2.6+pow(m,5.)*.42); gl_FragColor=vec4(c,1.); }`})));
		const p = new THREE.PMREMGenerator(gl), env = p.fromScene(sc, 0, 0.1, 50).texture; p.dispose();
		const al = hasard(4), P: number[] = [], C: number[] = [];
		for (let i = 0; i < 1500; i++) { const v = new THREE.Vector3(al() * 2 - 1, al() * 2 - 1, al() * 2 - 1).normalize().multiplyScalar(1300); P.push(v.x, v.y, v.z); const b = 0.05 + al() ** 7 * 0.8; C.push(b, b, b * 1.1); }
		const et = new THREE.BufferGeometry(); et.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); et.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
		return {env, et};
	}, []);
	useLayoutEffect(() => { scene.environment = R.env; scene.environmentIntensity = 1; scene.background = new THREE.Color(0.0025, 0.004, 0.009); return () => { scene.background = null; }; }, []);
	return (
		<>
			<directionalLight color={new THREE.Color(1, 0.96, 0.9)} position={SOLEIL_ORBITE.clone().multiplyScalar(60)} intensity={6.2} castShadow shadow-mapSize={[4096, 4096]} shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-radius={1.5}
				shadow-camera-left={-ombre} shadow-camera-right={ombre} shadow-camera-top={ombre} shadow-camera-bottom={-ombre} shadow-camera-near={5} shadow-camera-far={140} />
			<points geometry={R.et} frustumCulled={false}><pointsMaterial size={2.1} sizeAttenuation={false} vertexColors transparent depthWrite={false} /></points>
		</>
	);
};
