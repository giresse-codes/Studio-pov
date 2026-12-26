import {useMemo} from 'react';
import * as THREE from 'three';

/** Fichiers produits par outils/mains.py (unités : cm). */
export const ouvrirMain = (b: ArrayBuffer) => {
	const {nv, ni} = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 0, 128))) as {nv: number; ni: number};
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(b, 128, nv * 3), 3));
	g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(b, 128 + nv * 12, nv * 3), 3));
	g.setIndex(new THREE.BufferAttribute(new Uint32Array(b, 128 + nv * 24, ni), 1));
	g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(b, 128 + nv * 24 + ni * 4, nv * 3), 3, true));
	return g;
};
export const BRUIT = `float h3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float n3(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }`;
/** Ajoute un relief calculé `float relief(vec3 p, vec3 n)` à une matière. */
export const avecRelief = (m: THREE.MeshPhysicalMaterial, corps: string, force: number, couleur = '', matiere = '', /** le relief s'efface quand il devient plus fin que les pixels */ loin = false) => {
	m.onBeforeCompile = (s) => {
		s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO,vNO; varying float vT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position; vNO=normal; vT=1.;\n#ifdef USE_COLOR\nvT=color.r;\n#endif');
		s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vO,vNO; varying float vT; ${BRUIT}\nfloat relief(vec3 p, vec3 n){ ${corps} }`)
			.replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>\n${matiere}`)
			.replace('#include <color_fragment>', `#include <color_fragment>\nfloat rl=relief(vO,normalize(vNO)); ${couleur}`)
			.replace('#include <normal_fragment_maps>', `{ vec3 dx=dFdx(-vViewPosition), dy=dFdy(-vViewPosition); float a=dFdx(rl), b=dFdy(rl);
				vec3 r1=cross(dy,normal), r2=cross(normal,dx); float dt=dot(dx,r1);
				vec3 gr=sign(dt)*(a*r1+b*r2)*${force.toFixed(3)}${loin ? '*(1.-smoothstep(.03,.16,length(fwidth(vO))))' : ''}; normal=normalize(abs(dt)*normal-gr); }`);
	};
	m.customProgramCacheKey = () => corps + couleur + matiere + loin;
	return m;
};
export const ECH_CM = 0.8;

/** Main qui pointe. `contact` : point touché par la pulpe ; `angle` : inclinaison (0 = doigt vertical) ; `cap` : d'où vient la main. */
export const Main: React.FC<{geo: THREE.BufferGeometry; contact: [number, number, number]; angle?: number; cap?: number; /** main gauche */ miroir?: boolean; /** couleur de peau */ teint?: [number, number, number]}> = ({geo, contact, angle = 0.8, cap = 0, miroir, teint = [0.56, 0.31, 0.205]}) => {
	const m = useMemo(() => avecRelief(new THREE.MeshPhysicalMaterial({color: new THREE.Color(...teint), vertexColors: true, roughness: 0.5, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color(0.9, 0.45, 0.32), clearcoat: 0.12, clearcoatRoughness: 0.45}),
		'return .6*n3(p*9.)+.4*n3(p*22.);', 0.0045, 'diffuseColor.rgb*=.94+.12*n3(vO*2.3);'), []);
	const c = 0.78 * ECH_CM;
	return (
		<group position={contact} rotation-y={cap}>
			<group position={[0, 0.70 * ECH_CM - c * Math.cos(angle), -c * Math.sin(angle)]} rotation-x={angle}>
				<mesh geometry={geo} material={m} rotation-y={Math.PI} scale={[miroir ? -ECH_CM : ECH_CM, ECH_CM, ECH_CM]} castShadow receiveShadow />
			</group>
		</group>
	);
};

/** Main gauche qui tient le téléphone par derrière ; à placer dans le repère du téléphone. Manche de veste comprise. */
export const MainTel: React.FC<{geo: THREE.BufferGeometry}> = ({geo}) => {
	const m = useMemo(() => avecRelief(new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.56, 0.31, 0.205), vertexColors: true, roughness: 0.5, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color(0.9, 0.45, 0.32), clearcoat: 0.10, clearcoatRoughness: 0.45}),
		// peau : grain fin et petites rides ; tissu : armure en biais
		`if(vT<0.){ vec2 q=vec2(atan(p.x+4.,p.z+7.)*5.,p.y)*4.2; return .5+.5*sin((q.x+q.y)*6.283)*(.6+.4*n3(p*20.)); }
		 return .45*n3(p*11.)+.35*n3(p*vec3(26.,30.,26.))+.2*n3(p*vec3(4.,16.,4.));`, 0.0075,
		'if(vT<0.){ diffuseColor.rgb=vec3(.030,.052,.085)*(.55+.6*rl)*(.7+.6*n3(vO*.8)); } else diffuseColor.rgb*=.90+.20*n3(vO*1.7);'), []);
	return <mesh geometry={geo} material={m} position-y={0.5} rotation-x={-Math.PI / 2} scale={ECH_CM} castShadow receiveShadow />;
};

/** Saucisse de 15 cm, brillante, bout à l'origine, axe +Y. */
export const Saucisse: React.FC<{reflet?: number}> = ({reflet = 0.75}) => {
	const {corps, bout} = useMemo(() => {
		const R = 1.13, L = 12, NS = 120, NR = 40, p: number[] = [], idx: number[] = [];
		for (let i = 0; i <= NS; i++) {
			const y = (i / NS) * L, d = Math.min(y, L - y);
			const r = R * Math.sqrt(Math.max(0, 1 - Math.max(0, 1 - d / 1.25) ** 2)) * (1 + 0.012 * Math.sin(y * 3.1));
			const cx = 0.45 * Math.sin((Math.PI * y) / L);
			for (let j = 0; j <= NR; j++) { const a = (j / NR) * Math.PI * 2; p.push(cx + Math.cos(a) * r, y, Math.sin(a) * r); }
		}
		for (let i = 0; i < NS; i++) for (let j = 0; j < NR; j++) { const a = i * (NR + 1) + j, b = a + NR + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals();
		return {corps: g, bout: new THREE.LatheGeometry([[0.0, 0], [0.2, 0.03], [0.24, 0.2], [0.13, 0.42], [0.2, 0.62]].map(([r, y]) => new THREE.Vector2(r, y)), 20)};
	}, []);
	const m = useMemo(() => avecRelief(new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.43, 0.085, 0.032), roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.13, envMapIntensity: 0.75}),
		'return .7*n3(p*vec3(5.,1.6,5.))+.3*n3(p*14.);', 0.010, 'diffuseColor.rgb*=.72+.62*n3(vO*vec3(2.2,1.1,2.2)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.035,.014),smoothstep(.62,.85,n3(vO*vec3(1.2,.5,1.2)+4.))*.6);'), []);
	m.envMapIntensity = reflet;
	return (
		<>
			<mesh geometry={corps} material={m} castShadow receiveShadow />
			<mesh geometry={bout} material={m} position={[0, 11.85, 0]} castShadow />
		</>
	);
};

/** Gant de laine qui tient la saucisse (dans le repère de la saucisse). */
export const Gant: React.FC<{geo: THREE.BufferGeometry; tour?: number}> = ({geo, tour = 0}) => {
	const m = useMemo(() => avecRelief(new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: 0.95, sheen: 0.3, sheenRoughness: 0.8, sheenColor: new THREE.Color(0.4, 0.12, 0.1), envMapIntensity: 0.6}),
		`float s=p.y*.55+p.z*.83; if(s>13.1) return .35*n3(p*3.);
		 vec3 w=pow(abs(n),vec3(3.)); w/=w.x+w.y+w.z; float r=0.;
		 for(int k=0;k<3;k++){ vec2 q=k==0?p.zy:(k==1?p.xz:p.xy); q*=vec2(2.6,2.6); float c=abs(fract(q.x)-.5);
		  float v=abs(fract(q.y+c*1.1)-.5)*2.; r+=(k==0?w.x:(k==1?w.y:w.z))*(1.-v*v)*smoothstep(.0,.12,c)*smoothstep(.5,.40,c); }
		 return r+.15*n3(p*16.);`, 0.11, 'if(vO.y*.55+vO.z*.83<13.1) diffuseColor.rgb*=.42+.8*rl;'), []);
	return <group position={[0.4, 7.4, 0]} rotation={[0, tour, Math.PI / 2, 'YXZ']}><mesh geometry={geo} material={m} scale={ECH_CM} castShadow receiveShadow /></group>;
};
