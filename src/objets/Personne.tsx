import {useMemo} from 'react';
import * as THREE from 'three';

export type GeoPersonne = {corps: THREE.BufferGeometry; bras: THREE.BufferGeometry; avant: THREE.BufferGeometry};
type V3 = [number, number, number];
/** Passant vu de dos (regarde vers −z). Taille en cm ; `bras` : angles [écart, vers l'avant] à l'épaule et pli du coude, pour chaque bras. */
export const Personne: React.FC<{geo: GeoPersonne; gauche: {epaule: V3; coude: V3}; droite: {epaule: V3; coude: V3}; penche?: number}> = ({geo, gauche, droite, penche = 0}) => {
	const m = useMemo(() => new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: 0.78, sheen: 0.3, sheenRoughness: 0.6, sheenColor: new THREE.Color(0.8, 0.6, 0.45)}), []);
	const bras = (s: number, a: {epaule: V3; coude: V3}) => (
		<group position={[s * 19.5, 138, 0]} scale={[s, 1, 1]}>
			<group rotation={a.epaule}>
				<mesh geometry={geo.bras} material={m} castShadow receiveShadow />
				<group position={[0, -27, 0]} rotation={a.coude}><mesh geometry={geo.avant} material={m} castShadow receiveShadow /></group>
			</group>
		</group>
	);
	return <group rotation-z={penche}><mesh geometry={geo.corps} material={m} castShadow receiveShadow />{bras(-1, gauche)}{bras(1, droite)}</group>;
};
