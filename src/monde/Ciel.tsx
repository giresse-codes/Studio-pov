import {useThree} from '@react-three/fiber';
import {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';

/** Direction du soleil (grand soleil latéral, venant de la gauche de la vue drone). */
export const SOLEIL = new THREE.Vector3(-0.9, 0.86, 0.12).normalize();
export const BRUME = new THREE.Color(0.44, 0.53, 0.60);
export const BRUME_PLUIE = new THREE.Color(0.50, 0.54, 0.56);

export type TexCiel = {beau: THREE.Texture; gris: THREE.Texture; rotBeau: number; rotGris: number};

/** Dôme : photo de ciel CC0, tournée très lentement pour que les nuages avancent. `pluie` 0→1 : ciel gris clair. */
export const Ciel: React.FC<{t: number; tex: TexCiel; pluie?: number}> = ({t, tex, pluie = 0}) => {
	const {gl, scene} = useThree();
	const derive = t * 0.0035;
	const mat = useMemo(() => new THREE.ShaderMaterial({
		side: THREE.BackSide, depthWrite: false, fog: false,
		uniforms: {
			a: {value: tex.beau}, b: {value: tex.gris}, ra: {value: 0}, rb: {value: 0}, k: {value: 0},
			hz: {value: BRUME.clone()}, env: {value: 0},
		},
		vertexShader: `varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }`,
		fragmentShader: `varying vec3 d; uniform sampler2D a,b; uniform float ra,rb,k,env; uniform vec3 hz;
			vec3 lire(sampler2D s, vec3 v, float r){
				float u=atan(v.z,v.x)/6.2831853+.5+r; vec2 uv=vec2(fract(u), asin(clamp(v.y,0.,1.))/1.5707963);
				vec3 c=textureLod(s,uv,0.).rgb;                         // image affichable
				return .155*c/(1.035-min(c,vec3(.985)));               // inverse de la courbe de rendu finale
			}
			void main(){ vec3 v=normalize(d); vec3 w=vec3(v.x,max(v.y,.004),v.z); w=normalize(w);
				vec3 c=mix(lire(a,w,ra),lire(b,w,rb)*1.7,k);
				c=mix(c,hz,(1.-smoothstep(-.01,.085,v.y))*.72);
				if(env>.5){ c=min(c,vec3(3.)); c=mix(vec3(.085,.125,.045),c,smoothstep(-.03,.03,v.y)); }
				gl_FragColor=vec4(c,1.); }`,
	}), [tex]);
	const u = mat.uniforms;
	u.ra.value = tex.rotBeau + derive;
	u.rb.value = tex.rotGris + derive;
	u.k.value = pluie;
	u.hz.value.copy(BRUME).lerp(BRUME_PLUIE, pluie);

	// lumière d'ambiance et reflets : calculés depuis ce même ciel
	const cle = Math.round(pluie * 8);
	const env = useMemo(() => {
		const s = new THREE.Scene();
		const m = mat.clone();
		m.uniforms = THREE.UniformsUtils.clone(mat.uniforms);
		m.uniforms.a.value = tex.beau; m.uniforms.b.value = tex.gris; m.uniforms.env.value = 1;
		m.uniforms.ra.value = tex.rotBeau; m.uniforms.rb.value = tex.rotGris; m.uniforms.k.value = cle / 8;
		m.vertexShader = `varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
		s.add(new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), m));
		const p = new THREE.PMREMGenerator(gl);
		const rt = p.fromScene(s, 0, 0.1, 50);
		p.dispose();
		return rt.texture;
	}, [cle, tex]);
	useLayoutEffect(() => {
		scene.environment = env;
	}, [env]);
	scene.environmentRotation.set(0, derive * Math.PI * 2, 0);
	scene.environmentIntensity = 0.85 + 0.55 * pluie;
	return <mesh material={mat} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[100, 64, 40]} /></mesh>;
};

export const Lumiere: React.FC<{pluie?: number; centre?: [number, number, number]; rayon?: number}> = ({pluie = 0, centre = [0, 0, 0], rayon = 48}) => {
	const cible = useMemo(() => new THREE.Object3D(), []);
	cible.position.set(...centre);
	cible.updateMatrixWorld();
	return (
		<>
			<primitive object={cible} />
			<directionalLight
				color={new THREE.Color(1, 0.945, 0.85)} intensity={4.3 * (1 - 0.62 * pluie)} target={cible} castShadow
				position={[centre[0] + SOLEIL.x * 120, centre[1] + SOLEIL.y * 120, centre[2] + SOLEIL.z * 120]}
				shadow-mapSize={[8192, 8192]} shadow-bias={-0.0002} shadow-normalBias={0.03} shadow-radius={2 + 5 * pluie}
				shadow-camera-left={-rayon} shadow-camera-right={rayon} shadow-camera-top={rayon} shadow-camera-bottom={-rayon}
				shadow-camera-near={10} shadow-camera-far={260}
			/>
			<fogExp2 attach="fog" args={[new THREE.Color().copy(BRUME).lerp(BRUME_PLUIE, pluie), 0.0025 + 0.0012 * pluie]} />
		</>
	);
};
