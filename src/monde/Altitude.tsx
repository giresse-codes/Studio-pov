import {useThree} from '@react-three/fiber';
import {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';

type V3 = [number, number, number];
/** Vers le soleil : il entre par les hublots (côté -z). */
export const SOLEIL5 = new THREE.Vector3(0.52, 0.50, -0.69).normalize();
export type TexVol = {nuages: THREE.Texture; relief: THREE.Texture};
const CIEL = `uniform vec3 so; vec3 ciel(vec3 v){ float h=clamp(v.y,0.,1.); vec3 c=mix(vec3(.20,.36,.62),vec3(.035,.115,.34),smoothstep(0.,.40,h)); c=mix(c,vec3(.014,.050,.19),smoothstep(.35,1.,h));
	c=mix(c,vec3(.56,.68,.80),exp(-max(v.y,0.)*30.)*.85); float s=max(dot(v,so),0.); return c+vec3(1.,.86,.62)*(pow(s,9.)*.16+pow(s,90.)*.5); }`;

/** Ciel de haute altitude et ambiance : `dedans` = reflets d'une cabine claire. */
export const CielAltitude: React.FC<{dedans?: boolean; force?: number}> = ({dedans = false, force = 1}) => {
	const {gl, scene} = useThree();
	const {mat, envs} = useMemo(() => {
		const mk = (e: number) => new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, fog: false, uniforms: {so: {value: SOLEIL5}, e: {value: e}},
			vertexShader: e ? 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }' : 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
			fragmentShader: `varying vec3 d; uniform float e; ${CIEL} void main(){ vec3 v=normalize(d), c=ciel(v);
				if(e>.5) c=mix(vec3(.62,.66,.70),c,smoothstep(-.10,.04,v.y));
				if(e>1.5){ vec3 k=mix(vec3(.24,.25,.27),vec3(.60,.565,.51),smoothstep(-.5,.25,v.y)); k+=vec3(1.9,1.8,1.6)*smoothstep(.05,.0,abs(v.y-.62))*step(.1,v.z); k=mix(k,k*.7,smoothstep(.8,1.,v.y)); c=mix(c*1.1,k,smoothstep(-.55,-.35,v.z)); }
				gl_FragColor=vec4(c,1.); }`});
		const p = new THREE.PMREMGenerator(gl), env = (e: number) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.SphereGeometry(10, 64, 40), mk(e))); return p.fromScene(s, 0, 0.1, 50).texture; };
		const r = {mat: mk(0), envs: [env(1), env(2)]}; p.dispose(); return r;
	}, []);
	useLayoutEffect(() => { scene.environment = envs[dedans ? 1 : 0]; scene.environmentRotation.set(0, 0, 0); scene.environmentIntensity = force; }, [dedans, force]);
	return <mesh material={mat} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[100, 64, 40]} /></mesh>;
};
/** Mer de nuages en vrai relief qui défile sous l'avion. `y` : altitude du creux, `tuile` : taille d'un motif, `haut` : hauteur des bosses. */
export const MerDeNuages: React.FC<{tex: TexVol; avance: number; y?: number; tuile?: number; haut?: number; /** rien au-delà de ce z : la mer ne rentre pas dans la cabine */ zmax?: number}> = ({tex, avance, y = -300, tuile = 700, haut = 80, zmax = 1e5}) => {
	const geo = useMemo(() => { // grille en éventail : fine près de la caméra
		const NR = 230, NA = 300, p: number[] = [], id: number[] = [];
		for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) { const r = 4 + 1440 * (i / NR) ** 1.9, a = (j / NA) * Math.PI * 2; p.push(r * Math.cos(a), 0, r * Math.sin(a)); }
		for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; id.push(a, a + 1, b, b, a + 1, b + 1); }
		const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); return g;
	}, []);
	const m = useMemo(() => new THREE.ShaderMaterial({fog: false, side: THREE.DoubleSide, uniforms: {c: {value: tex.nuages}, h: {value: tex.relief}, so: {value: SOLEIL5}, av: {value: 0}, tu: {value: 1}, ha: {value: 1}, zm: {value: 1e5}},
		vertexShader: 'uniform sampler2D h; uniform float av,tu,ha; varying vec2 u; varying vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.); u=vec2(p.x-av,p.z)/tu; float r=length(position.xz); p.y+=ha*(textureLod(h,u,1.).r+.45*textureLod(h,u*.37+.3,2.).r)*(1.-.35*smoothstep(600.,1400.,r)); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
		fragmentShader: `uniform sampler2D c; uniform float zm; varying vec2 u; varying vec3 w; ${CIEL} void main(){ if(w.z>zm) discard; vec3 a=texture2D(c,u).rgb, b=texture2D(c,u*.37+.3).rgb; vec3 k=a*mix(vec3(.62),vec3(1.12),smoothstep(.35,.85,b)); k=pow(k,vec3(1.75,1.62,1.42))*1.45;
			vec3 v=w-cameraPosition; float d=length(v); v/=d; float br=1.-exp(-pow(d/760.,2.2)); k=mix(k,ciel(vec3(v.x,0.,v.z))*1.02,br); gl_FragColor=vec4(k,1.); }`}), [tex]);
	m.uniforms.av.value = avance; m.uniforms.tu.value = tuile; m.uniforms.ha.value = haut; m.uniforms.zm.value = zmax;
	return <mesh geometry={geo} material={m} position-y={y} frustumCulled={false} renderOrder={-5} />;
};
export const Soleil5: React.FC<{centre: V3; rayon: number; force?: number; dir?: THREE.Vector3}> = ({centre, rayon, force = 4.2, dir = SOLEIL5}) => {
	const cible = useMemo(() => new THREE.Object3D(), []); cible.position.set(...centre); cible.updateMatrixWorld();
	const L = Math.max(420, rayon * 2.2);
	return <><primitive object={cible} /><directionalLight key={rayon} color={new THREE.Color(1, 0.93, 0.80)} intensity={force} target={cible} castShadow position={[centre[0] + dir.x * L, centre[1] + dir.y * L, centre[2] + dir.z * L]}
		shadow-mapSize={[4096, 4096]} shadow-bias={-0.0004} shadow-normalBias={rayon * 0.0009} shadow-radius={2.5} shadow-camera-left={-rayon} shadow-camera-right={rayon} shadow-camera-top={rayon} shadow-camera-bottom={-rayon} shadow-camera-near={5} shadow-camera-far={L * 2} /></>;
};
