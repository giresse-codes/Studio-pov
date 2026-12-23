import {useThree} from '@react-three/fiber';
import {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {bruit2, hasard} from '../monde/bruit';
import {construire, LAC} from './ville';

/** Cercle dessiné par la lumière sur les toits et les rues. `k` : part tracée (0→1). */
export type Cercle = {x: number; z: number; r: number; k: number; force?: number};
export const SOLEIL_VILLE = new THREE.Vector3(-0.86, 0.62, 0.34).normalize();
const BRUME = new THREE.Color(0.66, 0.52, 0.40);

const U = {cer: {value: new Array(4).fill(0).map(() => new THREE.Vector4())}, cf: {value: new THREE.Vector4()}};
const CERCLES = `uniform vec4 cer[4]; uniform vec4 cf; varying vec3 vMonde;
vec3 cercles(){ vec3 s=vec3(0.); for(int i=0;i<4;i++){ if(cer[i].w<=0.) continue; vec2 d=vMonde.xz-cer[i].xy; float r=length(d), e=abs(r-cer[i].z);
 float a=fract(atan(d.y,d.x)/6.2831853+.5); float on=step(a,cer[i].w); float aa=max(fwidth(r),.01); float pl=mix(.16,1.,smoothstep(.25,.75,abs(normalize(cross(dFdx(vMonde),dFdy(vMonde))).y)));
 s+=(vec3(1.55,.36,.012)*smoothstep(.40+aa,.40-aa,e)*pl+vec3(1.0,.20,.008)*exp(-e*1.5)*.30*(.4+.6*pl))*on*cf[i]; } return s; }`;
const eclairer = (m: THREE.MeshPhysicalMaterial, tete = '', couleur = '', attribut = false) => {
	m.onBeforeCompile = (s) => {
		Object.assign(s.uniforms, U);
		s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vMonde; ${attribut ? 'attribute vec4 aW; varying vec4 vW;' : ''}`)
			.replace('#include <fog_vertex>', `#include <fog_vertex>\n{ vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvMonde=(modelMatrix*q).xyz; ${attribut ? 'vW=aW;' : ''} }`);
		s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${CERCLES}\n${attribut ? 'varying vec4 vW;' : ''}\nfloat vh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }\nfloat vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(vh(i),vh(i+vec2(1,0)),f.x),mix(vh(i+vec2(0,1)),vh(i+vec2(1,1)),f.x),f.y); }\n${tete}`)
			.replace('#include <color_fragment>', `#include <color_fragment>\nfloat rugo=roughness; vec3 lueur=vec3(0.);\n${couleur}`)
			.replace('#include <roughnessmap_fragment>', 'float roughnessFactor=rugo;')
			.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=cercles()+lueur;');
	};
	m.customProgramCacheKey = () => tete + couleur + attribut;
	return m;
};
const FACADE = `
 float g=vW.z, u=vW.x, v=vW.y; float ow=max(fwidth(u),fwidth(v));
 if(g>.5&&g<1.5){ // façade : travées de 2,3 m, étages de 3,1 m, boutiques au rez-de-chaussée
  float et=floor(v/3.1), tr=floor(u/2.3); vec2 q=vec2(fract(u/2.3)-.5,fract(v/3.1)); float e=ow/2.3+.015;
  float f=smoothstep(.235+e,.235-e,abs(q.x))*smoothstep(.16-e,.16+e,q.y)*smoothstep(.80+e,.80-e,q.y);
  float cadre=smoothstep(.29+e,.29-e,abs(q.x))*smoothstep(.12-e,.12+e,q.y)*smoothstep(.86+e,.86-e,q.y);
  float bas=step(et,.5); f=mix(f,smoothstep(.42+e,.42-e,abs(q.x))*smoothstep(.80+e,.80-e,q.y),bas); float net=smoothstep(1.6,.5,ow);
  float hz=vh(vec2(tr,et)+vW.w*91.); vec3 vit=mix(vec3(.030,.040,.055),vec3(.075,.085,.10),hz);
  float corn=smoothstep(.07,.0,abs(q.y-.02))*(1.-bas);
  vec3 mur=diffuseColor.rgb*(.90+.16*vn(vec2(u,v)*.6))*(1.-.16*corn)*mix(1.,.62+.3*vh(vec2(floor(u/7.),vW.w)),bas);
  mur=mix(mur,mur*1.22,(cadre-f)*net*(1.-bas)); float lum=step(.90,hz)*(1.-bas);
  diffuseColor.rgb=mix(mur,vit,f*mix(.45,1.,net)); rugo=mix(.85,.16,f*net); lueur+=vec3(1.0,.52,.18)*f*lum*.45*net;
 } else if(g>1.5&&g<2.5){ float l=abs(fract(u*.9)-.5); diffuseColor.rgb*=.86+.22*vn(vec2(u,v)*.9)+.10*smoothstep(.42,.48,l)*smoothstep(1.2,.3,ow); rugo=.55; }
 else if(g>3.5&&g<4.5){ // brisis avec lucarnes
  float e=ow/2.6+.02; vec2 q=vec2(fract(u/2.6)-.5,v/4.); float f=smoothstep(.17+e,.17-e,abs(q.x))*smoothstep(.12,.2,q.y)*smoothstep(.72,.62,q.y); float c=smoothstep(.25+e,.25-e,abs(q.x))*smoothstep(.05,.12,q.y)*smoothstep(.84,.76,q.y);
  diffuseColor.rgb*=.88+.2*vn(vec2(u,v)*.9); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.58,.52),c*smoothstep(1.4,.5,ow)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.04,.055),f); rugo=mix(.5,.15,f); }
 else diffuseColor.rgb*=.85+.3*vn(vMonde.xz*3.);`;
const SOL = `
 float g=vW.z; vec2 p=vMonde.xz; float n=vn(p*.35)*.5+vn(p*2.3)*.3+vn(p*9.)*.2;
 if(g>4.5&&g<5.5){ diffuseColor.rgb*=.75+.5*n; float hu=smoothstep(.42,.62,vn(p*.8)*.6+vn(p*3.1)*.4); rugo=mix(.62,.16,hu); diffuseColor.rgb*=mix(1.,.62,hu); }
 else if(g>5.5&&g<6.5){ vec2 d=abs(fract(p*3.)-.5); float j=smoothstep(.45,.49,max(d.x,d.y))*smoothstep(.30,.08,fwidth(p.x)*3.); diffuseColor.rgb*=(.80+.38*n)*(1.-.25*j); rugo=.6; }
 else if(g>6.5){ diffuseColor.rgb*=.6+.8*n; rugo=.95; }`;

/** Voiture simple : caisse, habitacle vitré, roues. Longueur 4,3 m. */
const geoAuto = () => {
	const p: number[] = [], c: number[] = [], prof = (pts: [number, number][], w: number, w2: number, col: number[]) => {
		const n = pts.length;
		for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], wa = a[1] > 0.1 ? w2 : w, wb = b[1] > 0.1 ? w2 : w;
			p.push(a[0], a[1], wa, a[0], a[1], -wa, b[0], b[1], -wb, a[0], a[1], wa, b[0], b[1], -wb, b[0], b[1], wb);
			[1, -1].forEach((s) => { const m = [0, 0.07]; const q = [[a[0], a[1], s * wa], [b[0], b[1], s * wb], [m[0], m[1], s * w]]; (s > 0 ? q : [q[1], q[0], q[2]]).forEach((v) => p.push(...v)); });
			for (let k = 0; k < 12; k++) c.push(...col); }
	};
	prof([[-0.215, 0.03], [-0.215, 0.085], [-0.13, 0.1], [0.10, 0.1], [0.205, 0.08], [0.215, 0.03]].reverse() as [number, number][], 0.088, 0.088, [1, 1, 1]);
	prof([[-0.18, 0.095], [-0.12, 0.146], [0.03, 0.146], [0.10, 0.095]].reverse() as [number, number][], 0.082, 0.066, [0.05, 0.06, 0.08]);
	const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
};
const geoArbre = () => {
	const g = mergeVertices(new THREE.IcosahedronGeometry(0.5, 3).deleteAttribute('uv').deleteAttribute('normal')), P = g.attributes.position, c: number[] = [];
	for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), n = bruit2(x * 7 + 9, z * 7 + y * 6) * 0.6 + bruit2(x * 15 + y * 9, z * 15) * 0.4, k = 0.72 + 0.55 * n; P.setXYZ(i, x * k, 0.62 + y * k * 1.05, z * k); const o = (0.45 + 0.55 * (y + 0.5)) * (0.55 + 0.75 * n); c.push(o, o, o); }
	g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
};

/** Ville vue du ciel, maquette réaliste au petit matin. */
export const Ville: React.FC<{cercles?: Cercle[]; centre?: [number, number]; rayon?: number}> = ({cercles = [], centre = [0, 0], rayon = 62}) => {
	const {gl, scene} = useThree();
	const R = useMemo(() => {
		const v = construire(), al = hasard(3), o = new THREE.Object3D(), col = new THREE.Color();
		const mA = eclairer(new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: 0.9}));
		const ia = new THREE.InstancedMesh(geoArbre(), mA, v.arbres.length / 4);
		for (let i = 0; i < ia.count; i++) { const [x, z, s, h] = v.arbres.subarray(i * 4, i * 4 + 4); o.position.set(x, 0.05, z); o.rotation.set(0, h * 40, 0); o.scale.set(s, s * (1 + 0.35 * h), s); o.updateMatrix(); ia.setMatrixAt(i, o.matrix); ia.setColorAt(i, col.setRGB(0.10 + 0.10 * h, 0.19 + 0.05 * al(), 0.045)); }
		const mV = eclairer(new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08}));
		const iv = new THREE.InstancedMesh(geoAuto(), mV, v.autos.length / 4), pal = [[0.7, 0.7, 0.7], [0.5, 0.52, 0.54], [0.05, 0.05, 0.06], [0.16, 0.17, 0.19], [0.45, 0.04, 0.03], [0.04, 0.10, 0.30], [0.72, 0.71, 0.66], [0.55, 0.42, 0.08]];
		for (let i = 0; i < iv.count; i++) { const [x, z, a, h] = v.autos.subarray(i * 4, i * 4 + 4); o.position.set(x, 0.0, z); o.rotation.set(0, a, 0); o.scale.setScalar(1); o.updateMatrix(); iv.setMatrixAt(i, o.matrix); const q = pal[Math.floor(h * pal.length)]; iv.setColorAt(i, col.setRGB(q[0], q[1], q[2])); }
		[ia, iv].forEach((x) => { x.castShadow = x.receiveShadow = true; x.frustumCulled = false; });
		// ciel du matin : ambiance et reflets
		const sc = new THREE.Scene();
		sc.add(new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), new THREE.ShaderMaterial({side: THREE.BackSide, uniforms: {s: {value: SOLEIL_VILLE}},
			vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
			fragmentShader: 'varying vec3 d; uniform vec3 s; void main(){ vec3 v=normalize(d); float m=max(0.,dot(v,s)); vec3 c=mix(vec3(.85,.66,.50),vec3(.26,.42,.72),smoothstep(-.02,.55,v.y)); c+=vec3(1.6,.95,.42)*pow(m,6.)*.6; if(v.y<0.) c=vec3(.20,.17,.14); gl_FragColor=vec4(c,1.); }'})));
		const pg = new THREE.PMREMGenerator(gl), env = pg.fromScene(sc, 0, 0.1, 50).texture; pg.dispose();
		const rive = new THREE.CircleGeometry(1, 96).rotateX(-Math.PI / 2);
		return {v, ia, iv, env, rive,
			bati: eclairer(new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: 0.85}), '', FACADE, true),
			sol: eclairer(new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: 0.8}), '', SOL, true),
			berge: eclairer(new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.36, 0.32, 0.25), roughness: 0.95}), '', 'diffuseColor.rgb*=.75+.5*vn(vMonde.xz*1.3);'),
			eau: eclairer(new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.012, 0.05, 0.075), roughness: 0.08}), '', 'rugo=.05+.10*vn(vMonde.xz*1.5);')};
	}, []);
	U.cer.value.forEach((c, i) => { const q = cercles[i]; c.set(q?.x ?? 0, q?.z ?? 0, q?.r ?? 0, q?.k ?? 0); U.cf.value.setComponent(i, q?.force ?? 1); });
	useLayoutEffect(() => { scene.environment = R.env; scene.environmentIntensity = 0.62; scene.fog = new THREE.Fog(BRUME, 120, 270); scene.background = BRUME; return () => { scene.fog = null; scene.background = null; }; }, []);
	const cible = useMemo(() => new THREE.Object3D(), []);
	cible.position.set(centre[0], 0, centre[1]); cible.updateMatrixWorld();
	return (
		<>
			<primitive object={cible} />
			<directionalLight target={cible} color={new THREE.Color(1, 0.76, 0.50)} intensity={5.4} castShadow position={[centre[0] + SOLEIL_VILLE.x * 160, SOLEIL_VILLE.y * 160, centre[1] + SOLEIL_VILLE.z * 160]}
				shadow-mapSize={[4096, 4096]} shadow-bias={-0.0004} shadow-normalBias={0.03} shadow-radius={2} shadow-camera-left={-rayon} shadow-camera-right={rayon} shadow-camera-top={rayon} shadow-camera-bottom={-rayon} shadow-camera-near={5} shadow-camera-far={330} />
			<mesh geometry={R.v.bati} material={R.bati} castShadow receiveShadow />
			<mesh geometry={R.v.sol} material={R.sol} receiveShadow />
			<mesh geometry={R.rive} material={R.eau} position={[LAC.x, 0.03, LAC.z]} scale={[LAC.a, 1, LAC.b]} receiveShadow />
			<mesh geometry={R.rive} material={R.berge} position={[LAC.x, 0.024, LAC.z]} scale={[LAC.a * 1.12, 1, LAC.b * 1.12]} receiveShadow />
			<primitive object={R.ia} /><primitive object={R.iv} />
		</>
	);
};
