import {useMemo} from 'react';
import * as THREE from 'three';

/** Petites billes orange : la chaleur transportée. */
export const Billes: React.FC<{p: {v: THREE.Vector3; r: number}[]; max?: number; /** dessinées par-dessus un tuyau transparent */ dessus?: boolean}> = ({p, max = 700, dessus = false}) => {
	const im = useMemo(() => {
		const m = new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.62, 0.085, 0.004), emissive: new THREE.Color(1, 0.13, 0.002), emissiveIntensity: 0.42, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15, transparent: dessus});
		const x = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 24, 16), m, max); x.frustumCulled = false; x.castShadow = !dessus; x.renderOrder = dessus ? 6 : 0; return x;
	}, []);
	const o = new THREE.Object3D(); im.count = Math.min(max, p.length);
	p.slice(0, max).forEach((b, i) => { o.position.copy(b.v); o.scale.setScalar(Math.max(1e-4, b.r)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
	im.instanceMatrix.needsUpdate = true;
	return <primitive object={im} />;
};
export const hasard = (i: number, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
