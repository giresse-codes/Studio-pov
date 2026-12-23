import {useThree} from '@react-three/fiber';
import {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';

export const SOLEIL_RUE = new THREE.Vector3(-0.78, 0.50, 0.42).normalize();
/** Rue d'immeubles clairs à l'aube (photo CC0 réétalonnée), chaussée humide. `cap` : direction regardée ; `zoom` > 1 : montre plus de rue dans le cadre. */
export const Rue: React.FC<{tex: THREE.Texture; cap?: number; zoom?: number}> = ({tex, cap = 0.652, zoom = 2.3}) => {
	const {gl, scene} = useThree();
	const {fond, env} = useMemo(() => {
		const mk = (e: number) => new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, uniforms: {s: {value: tex}, cap: {value: cap}, z: {value: e ? 1 : zoom}, e: {value: e}, so: {value: SOLEIL_RUE}},
			vertexShader: e ? 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }'
				: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
			fragmentShader: `varying vec3 d; uniform sampler2D s; uniform float cap,z,e; uniform vec3 so;
				float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
				vec3 lire(float a, float el){ vec2 u=vec2(fract(cap+a*z/6.2831853),clamp(.5+el*z/3.14159265,.002,.998)); vec3 c=textureLod(s,u,0.).rgb; c=.155*c/(1.035-min(c,vec3(.975)));
					float l=dot(c,vec3(.21,.72,.07)); c=mix(vec3(l),c,.80);
					float haut=clamp(el*z/1.2,0.,1.); vec3 aube=mix(vec3(1.34,1.00,.68),vec3(.50,.60,.84),smoothstep(.18,.62,haut)); c*=aube;
					// lueur dorée au bout de la rue
					c+=vec3(1.0,.50,.18)*exp(-pow((a*z+.13)/.42,2.)-pow((el*z-.10)/.22,2.))*.20; return c; }
				void main(){ vec3 v=normalize(d); float a=atan(v.x,-v.z), el=asin(clamp(v.y,-1.,1.)); vec3 c=lire(a,el);
				if(el<0.){ // flaques et bitume humide : la rue se reflète dans le sol
					float dist=1./max(.02,-tan(el*z)); vec2 p=vec2(sin(a*z),cos(a*z))*dist; float o=n(p*1.1)*.6+n(p*3.3)*.4; float pr=smoothstep(.17,.34,-el*z); float m=smoothstep(.30,.62,o)*pr; float gr=n(p*42.)*.6+n(p*90.)*.4;
					vec3 r=lire(a+(gr-.5)*.012,-el*.92+(n(p*vec2(9.,30.))-.5)*.03*(1.2-m)); float fr=mix(.16,.62,m)*mix(1.,.45,smoothstep(.0,.7,-el*z))*pr; c=c*mix(.92,.55,m)+r*fr; }
				if(e>.5) c+=vec3(1.,.70,.40)*pow(max(0.,dot(v,so)),24.)*2.2;
				gl_FragColor=vec4(c*.86,1.); }`});
		const sc = new THREE.Scene(); sc.add(new THREE.Mesh(new THREE.SphereGeometry(10, 64, 40), mk(1)));
		const p = new THREE.PMREMGenerator(gl), env = p.fromScene(sc, 0, 0.1, 50).texture; p.dispose();
		return {fond: mk(0), env};
	}, [tex, cap, zoom]);
	useLayoutEffect(() => { scene.environment = env; scene.environmentIntensity = 0.95; }, [env]);
	return (
		<>
			<mesh material={fond} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[100, 96, 64]} /></mesh>
			<directionalLight color={new THREE.Color(1, 0.80, 0.56)} intensity={4.2} castShadow position={SOLEIL_RUE.clone().multiplyScalar(80)} shadow-mapSize={[4096, 4096]} shadow-bias={-0.0003} shadow-normalBias={0.02} shadow-radius={3}
				shadow-camera-left={-22} shadow-camera-right={22} shadow-camera-top={22} shadow-camera-bottom={-22} shadow-camera-near={5} shadow-camera-far={170} />
		</>
	);
};
