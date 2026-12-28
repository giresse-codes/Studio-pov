import {useMemo} from 'react';
import * as THREE from 'three';
import {avecRelief} from './Mains';

type V3 = [number, number, number];
export type GeoPerso = {corps: THREE.BufferGeometry; bras: THREE.BufferGeometry; avant: THREE.BufferGeometry; poing?: THREE.BufferGeometry};
export type Membre = {epaule: V3; coude: V3; /** main fermée sur une barre */ serre?: boolean; /** autre avant-bras (main qui tient quelque chose) */ main?: THREE.BufferGeometry};
export type Pose4 = {gauche: Membre; droite: Membre; tete: V3; penche?: V3};
/** Bras qui va saisir une barre (axe z) : cible en cm dans le repère du corps, côté `s`. Deux segments, coude vers l'extérieur. */
export const saisir = (s: number, x: number, y: number): Membre => {
	const L1 = 27, L2 = Math.hypot(2.2, 35.5), d = Math.atan2(-2.2, 35.5), dx = s * x - 19, dy = y - 137.5, D = Math.min(L1 + L2 - 0.05, Math.hypot(dx, dy));
	const b = -Math.acos(Math.max(-1, Math.min(1, (D * D - L1 * L1 - L2 * L2) / (2 * L1 * L2))));
	return {epaule: [0, 0, Math.atan2(dx, -dy) - Math.atan2(L2 * Math.sin(b), L1 + L2 * Math.cos(b))], coude: [0, 0, b - d], serre: true};
};
/** Oeil : sphère au regard mobile. `large` : pupille. */
export const matOeil = (iris: THREE.Color, pupille: number) => {
	const m = new THREE.MeshPhysicalMaterial({color: 0xffffff, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 0.9});
	m.onBeforeCompile = (s) => {
		s.uniforms.ir = {value: iris}; s.uniforms.pu = {value: pupille};
		s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vE;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvE=normalize(position);');
		s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vE; uniform vec3 ir; uniform float pu;').replace('#include <color_fragment>', `#include <color_fragment>
			vec3 e=normalize(vE); float r=length(e.xy), a=atan(e.y,e.x); vec3 c=mix(vec3(.80,.76,.72),vec3(.62,.36,.30),smoothstep(.62,1.,r)*.55);
			float f=.85+.12*sin(a*31.+sin(a*7.)*2.)*smoothstep(.12,.40,r); vec3 i=ir*f*(1.25-.6*smoothstep(.30,.45,r)); i=mix(i,ir*1.9,.35*smoothstep(.30,.16,r));
			if(e.z<0.){ c=mix(c,i*.55,smoothstep(.56,.52,r)); c=mix(c,i,smoothstep(.52,.46,r)); c=mix(c,vec3(.006),smoothstep(pu+.02,pu-.01,r)); }
			diffuseColor.rgb=c;`);
	};
	m.customProgramCacheKey = () => 'oeil4'; return m;
};
const PEAU = {vertexColors: true, roughness: 0.50, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color(0.9, 0.42, 0.3), clearcoat: 0.18, clearcoatRoughness: 0.42};
/** Tête : peau, et poils là où la couleur est négative (creux et mèches). */
export const matTete = (poils: [V3, V3]) => { const m = avecRelief(new THREE.MeshPhysicalMaterial(PEAU), 'if(vT<0.){ return .5*n3(p*vec3(9.,3.5,3.5))+.5*n3(p*vec3(24.,7.,7.)); } return .5*n3(p*8.)+.5*n3(p*17.);', 0.005,
				`if(vT<0.||diffuseColor.b<0.){ diffuseColor.rgb=mix(vec3(${poils[0].map((x) => x.toFixed(4)).join()}),vec3(${poils[1].map((x) => x.toFixed(4)).join()}),rl*rl)*(.35+.65*(vT<0.?abs(vT):.9)); } else diffuseColor.rgb*=.94+.14*n3(vO*1.6);`, 'if(vT<0.){ material.clearcoat=0.; material.sheenColor*=.10; material.roughness=.74; material.specularColor*=.2; }', true); m.shadowSide = THREE.FrontSide; return m; };
export const Perso4: React.FC<{geo: GeoPerso; tete: THREE.BufferGeometry; pose: Pose4; /** droite-gauche, haut-bas (radians) */ regard?: [number, number]; iris?: V3; pupille?: number; lunettes?: boolean; /** chapeau, dans le repère de la tête */ coiffe?: React.ReactNode; /** cheveux : creux et mèches */ poils?: [V3, V3]}> = ({geo, tete, pose, regard = [0, 0], iris = [0.10, 0.045, 0.018], pupille = 0.23, lunettes, coiffe, poils = [[0.020, 0.010, 0.005], [0.115, 0.055, 0.024]]}) => {
	const R = useMemo(() => {
		const peau = PEAU;
		const o = (m: THREE.MeshPhysicalMaterial) => { m.shadowSide = THREE.FrontSide; return m; };
		const tissu = 'vec3 k=vec3(atan(p.x,p.z)*11.,p.y*1.15,0.); return .35*n3(p*1.1)+.30*n3(p*5.)+.35*n3(p*14.);';
		return {
			tete: matTete(poils),
			peau: o(avecRelief(new THREE.MeshPhysicalMaterial({...peau, clearcoat: 0.1}), 'return .4*n3(p*1.6)+.3*n3(p*5.)+.3*n3(p*12.);', 0.008, 'diffuseColor.rgb*=.90+.18*n3(vO*.9);', 'if(vO.y>-26.9){ material.clearcoat=0.; material.roughness=.86; }', true)),
			corps: o(avecRelief(new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: 0.84, sheen: 0.45, sheenRoughness: 0.6, sheenColor: new THREE.Color(0.45, 0.36, 0.28)}), tissu, 0.022, 'diffuseColor.rgb*=.88+.20*n3(vO*.6);', '', true)),
			oeil: matOeil(new THREE.Color(...iris), pupille), globe: new THREE.SphereGeometry(1.42, 48, 32),
		};
	}, []);
	const lun = useMemo(() => ({cercle: new THREE.TorusGeometry(2.25, 0.16, 14, 64), verre: new THREE.CircleGeometry(2.2, 48), pont: new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-1.05, 0.25, 0.1], [-0.4, 0.75, -0.45], [0.4, 0.75, -0.45], [1.05, 0.25, 0.1]].map((p) => new THREE.Vector3(...(p as V3)))), 24, 0.14, 10), branche: new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[5.4, 0.5, 0.5], [7.0, 0.55, 2.4], [7.9, 0.5, 6.5], [7.9, 0.2, 9.4], [7.5, -1.4, 10.8]].map((p) => new THREE.Vector3(...(p as V3)))), 40, 0.14, 10), m: new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.10, 0.045, 0.02), roughness: 0.25, clearcoat: 1}), v: new THREE.MeshPhysicalMaterial({color: 0xffffff, transparent: true, opacity: 0.07, roughness: 0.02, clearcoat: 1, envMapIntensity: 0.6, depthWrite: false, side: THREE.DoubleSide})}), []);
	const bras = (s: number, a: Membre) => (
		<group position={[s * 19, 137.5, 0.5]} scale={[s, 1, 1]}>
			<group rotation={a.epaule}>
				<mesh geometry={geo.bras} material={R.corps} castShadow receiveShadow />
				<group position={[0, -27, 0]} rotation={a.coude}><mesh geometry={a.main ? a.main : a.serre && geo.poing ? geo.poing : geo.avant} material={R.peau} castShadow receiveShadow /></group>
			</group>
		</group>
	);
	return (
		<group rotation={pose.penche ?? [0, 0, 0]}>
			<mesh geometry={geo.corps} material={R.corps} castShadow receiveShadow />
			{bras(-1, pose.gauche)}{bras(1, pose.droite)}
			<group position={[0, 145, 1.5]} rotation={pose.tete}><group position={[0, 15.4, -3.2]}>
				<mesh geometry={tete} material={R.tete} castShadow receiveShadow />
				{[-3.2, 3.2].map((x) => <mesh key={x} geometry={R.globe} material={R.oeil} position={[x, -0.15, -6.35]} rotation={[regard[1], -regard[0], 0]} />)}
				{coiffe}
				{lunettes ? <group position={[0, -0.25, -8.9]}>{[-1, 1].map((s) => <group key={s} scale={[s, 1, 1]}><group position={[3.25, 0, 0.25]} rotation-y={-0.14}><mesh geometry={lun.cercle} material={lun.m} castShadow /><mesh geometry={lun.verre} material={lun.v} renderOrder={3} /></group><mesh geometry={lun.branche} material={lun.m} castShadow /></group>)}<mesh geometry={lun.pont} material={lun.m} castShadow /></group> : null}
			</group></group>
		</group>
	);
};
