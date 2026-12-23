import {useMemo} from 'react';
import * as THREE from 'three';
import {avecRelief} from './Mains';
import {matierePerle} from './perles';

export type GeoHumain = {tete: THREE.BufferGeometry; corps: THREE.BufferGeometry; bras: THREE.BufferGeometry; avant: THREE.BufferGeometry; gouttes: number[][]};
type V3 = [number, number, number];
export type PoseHumain = {gauche: {epaule: V3; coude: V3}; droite: {epaule: V3; coude: V3}; tete: V3; penche?: V3};
/** Personnage (outils/humain.py), en cm, pieds à y=0, visage vers −z. `droite` = son bras du côté +x. */
export const Humain: React.FC<{geo: GeoHumain; pose: PoseHumain; sueur?: number}> = ({geo, pose, sueur = 1}) => {
	const R = useMemo(() => {
		const peau = {vertexColors: true, roughness: 0.46, sheen: 0.4, sheenRoughness: 0.5, sheenColor: new THREE.Color(0.9, 0.42, 0.3), clearcoat: 0.45, clearcoatRoughness: 0.34};
		const ombre = (m: THREE.MeshPhysicalMaterial) => { m.shadowSide = THREE.FrontSide; return m; };
		return {
			tete: ombre(avecRelief(new THREE.MeshPhysicalMaterial(peau), `if(vT<0.){ return .5*n3(p*vec3(9.,3.5,3.5))+.5*n3(p*vec3(24.,7.,7.)); } return .5*n3(p*8.)+.5*n3(p*17.);`, 0.005,
				`if(vT<0.){ diffuseColor.rgb=mix(vec3(.018,.0095,.005),vec3(.085,.043,.021),rl*rl); } else diffuseColor.rgb*=(.94+.16*n3(vO*1.6))*vec3(1.10,.95,.87);`, 'if(vT<0.){ material.clearcoat=0.; material.sheenColor*=.12; material.roughness=.78; material.specularColor*=.15; }', true)),
			peau: ombre(avecRelief(new THREE.MeshPhysicalMaterial(peau), 'return .5*n3(p*5.)+.5*n3(p*12.);', 0.005, 'diffuseColor.rgb*=(.92+.16*n3(vO*.9))*(vT>.5&&vT<.7?vec3(1.10,.95,.87):vec3(1.));', '', true)),
			corps: ombre(avecRelief(new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: 0.82, sheen: 0.25, sheenRoughness: 0.7, sheenColor: new THREE.Color(0.7, 0.6, 0.5)}), 'return .55*n3(p*1.1)+.25*n3(p*6.)+.2*n3(p*15.);', 0.022, 'diffuseColor.rgb*=.93+.12*n3(vO*.7); if(vT>.7){ float ra=fract(vO.y/4.6+.015*sin(vO.x*.5)); ra=smoothstep(0.,.03,ra)*smoothstep(.31,.28,ra)*smoothstep(137.,136.4,vO.y); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.035,.055,.10),ra); float hu=smoothstep(.40,.62,.62*n3(vO*.32+3.)+.55*exp(-pow((vO.y-134.)/9.,2.)-pow(vO.x/7.,2.))); diffuseColor.rgb*=mix(vec3(1.),vec3(.72,.72,.74),hu); }', '', true)),
			eau: matierePerle([0.62, 0.56, 0.52], 0.34, 0.03),
		};
	}, []);
	const gouttes = useMemo(() => {
		const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 20, 14), R.eau, geo.gouttes.length), o = new THREE.Object3D(); im.frustumCulled = false;
		geo.gouttes.forEach(([x, y, z, a, b, c, r], i) => { o.position.set(x, y, z); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(a, b, c)); const q = r * (i % 3 ? 1.5 : 2.9); o.scale.set(q, q * 1.3, q * 0.6); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); return im;
	}, []);
	const bras = (s: number, a: {epaule: V3; coude: V3}) => (
		<group position={[s * 19, 137.5, 0.5]} scale={[s, 1, 1]}>
			<group rotation={a.epaule}>
				<mesh geometry={geo.bras} material={R.peau} castShadow receiveShadow />
				<group position={[0, -27, 0]} rotation={a.coude}><mesh geometry={geo.avant} material={R.peau} castShadow receiveShadow /></group>
			</group>
		</group>
	);
	return (
		<group rotation={pose.penche ?? [0, 0, 0]}>
			<mesh geometry={geo.corps} material={R.corps} castShadow receiveShadow />
			{bras(-1, pose.gauche)}{bras(1, pose.droite)}
			<group position={[0, 145, 1.5]} rotation={pose.tete}><group position={[0, 15.4, -3.2]}><mesh geometry={geo.tete} material={R.tete} castShadow receiveShadow />{sueur > 0 ? <primitive object={gouttes} /> : null}</group></group>
		</group>
	);
};
