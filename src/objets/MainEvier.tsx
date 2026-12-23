import {useMemo} from 'react';
import * as THREE from 'three';
import {avecRelief} from './Mains';
import {matierePerle} from './perles';

/** Main ouverte, paume vers le haut, avec une goutte d'alcool qui s'étale puis disparaît (`k` 0→1). Repère monde : coude en `position`, doigts vers −x. */
export const MainEvier: React.FC<{geo: THREE.BufferGeometry; position: [number, number, number]; k: number}> = ({geo, position, k}) => {
	const R = useMemo(() => {
		const Q = geo.attributes.position; let x = 9; for (let i = 0; i < Q.count; i++) if (Math.abs(Q.getY(i) + 31) < 0.5 && Math.abs(Q.getZ(i)) < 0.5) x = Math.min(x, Q.getX(i));
		const g = new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2);
		return {x, g, peau: avecRelief(new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: 0.46, sheen: 0.4, sheenRoughness: 0.5, sheenColor: new THREE.Color(0.9, 0.42, 0.3), clearcoat: 0.35, clearcoatRoughness: 0.4}), 'return .5*n3(p*7.)+.3*n3(p*vec3(9.,3.,24.))+.2*n3(p*22.);', 0.014, 'diffuseColor.rgb*=(.90+.20*n3(vO*1.3))*vec3(1.55,1.40,1.30);', '', true),
			eau: new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.55, 0.80, 0.95), roughness: 0.12, transparent: true, opacity: 0.13, clearcoat: 1, clearcoatRoughness: 0.01, envMapIntensity: 0.7, depthWrite: false}), perle: matierePerle([0.85, 0.95, 1], 0.5, 0.05)};
	}, []);
	const a = Math.min(1, k * 5), e = Math.max(0, 1 - Math.max(0, k - 0.45) / 0.45), r = (0.9 + 0.9 * a + 0.5 * k) * (0.35 + 0.65 * e), h = (1.0 - 0.72 * a) * e, chute = k < 0.06 ? (1 - k / 0.06) * 16 : 0;
	return (
		<group position={position} scale={0.1} rotation={[0, 0, -Math.PI / 2]}>
			<mesh geometry={geo} material={R.peau} castShadow receiveShadow />
			{e > 0.01 ? <group position={[R.x - 0.02 - chute, -31, 0]} rotation-z={Math.PI / 2} scale={[r, Math.max(0.02, h), r * 0.9]}><mesh geometry={R.g} material={R.eau} /></group> : null}
		</group>
	);
};

/** Glaçon qui fond dans sa flaque. `k` : 0 = entier, 1 = fondu. */
export const Glacon: React.FC<{position: [number, number, number]; k: number}> = ({position, k}) => {
	const R = useMemo(() => {
		const g = new THREE.BoxGeometry(1, 1, 1, 24, 24, 24), Q = g.attributes.position, v = new THREE.Vector3(), a = new THREE.Vector3(); for (let i = 0; i < Q.count; i++) { v.fromBufferAttribute(Q, i); a.copy(v).clampScalar(-0.30, 0.30); v.sub(a).normalize().multiplyScalar(0.20).add(a); const b = 0.012 * Math.sin(v.x * 17 + v.y * 9) + 0.012 * Math.sin(v.z * 15 - v.y * 11); Q.setXYZ(i, v.x * (1 + b), v.y * (1 + b), v.z * (1 + b)); } g.computeVertexNormals();
		return {g, flaque: new THREE.SphereGeometry(1, 64, 20, 0, Math.PI * 2, 0, Math.PI / 2), glace: new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.40, 0.62, 0.72), roughness: 0.05, transparent: true, opacity: 0.20, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 0.9, depthWrite: false}), perle: matierePerle([0.80, 0.93, 1], 0.42, 0.02), eau: new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.60, 0.74, 0.80), roughness: 0.02, transparent: true, opacity: 0.16, clearcoat: 1, clearcoatRoughness: 0.01, envMapIntensity: 0.9, depthWrite: false})};
	}, []);
	const h = 1 - 0.62 * k, l = 1 - 0.30 * k, cubes: [number, number, number, number][] = [[0, 0, 0.3, 1], [0.78, -0.35, 1.1, 0.82]];
	return <group position={position}>
		<mesh geometry={R.flaque} material={R.eau} position={[0.3, 0, 0]} scale={[0.55 + 1.15 * k, 0.05, 0.5 + 0.75 * k]} receiveShadow />
		{cubes.map(([x, z, r, s], i) => <group key={i} position={[x, 0.03 + 0.5 * h * s * 0.72, z]} rotation={[0.03, r, 0.06 * (i ? -1 : 1)]} scale={[l * s * 0.72, h * s * 0.72, l * s * 0.72]}><mesh geometry={R.g} material={R.glace} castShadow /><mesh geometry={R.g} material={R.perle} scale={1.004} /></group>)}
	</group>;
};
