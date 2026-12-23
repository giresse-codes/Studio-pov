import {useMemo} from 'react';
import * as THREE from 'three';
import {Billes, hasard} from './Billes';

const ROUGE = new THREE.Color(1, 0.13, 0), VIOLET = new THREE.Color(0.10, 0.22, 0.80);
/** Compresseur ouvert vers −z : bielle, piston, gaz. Origine : centre de la boule. `angle` : vilebrequin (π = détendu, 2π = écrasé). */
export const CompresseurCoupe: React.FC<{angle: number; t: number}> = ({angle, t}) => {
	const R = useMemo(() => {
		const P = (o: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(o), arc = (r: number, h: number, n = 40) => new Array(n + 1).fill(0).map((_, i) => { const a = (i / n) * Math.PI; return new THREE.Vector2(r * Math.sin(a), 0.06 - h * Math.cos(a)); });
		const O = Math.PI * 0.92, p0 = Math.PI + O / 2, pl = 2 * Math.PI - O, ext = arc(1.2, 1.07), int = arc(1.09, 0.96);
		const s = new THREE.Shape([...ext, ...int.slice().reverse()]);
		const demi = (r0: number, r1: number, L: number) => { const q = new THREE.Shape(); q.absarc(0, 0, r1, -Math.PI * 0.5, Math.PI * 0.5, false); q.absarc(0, 0, r0, Math.PI * 0.5, -Math.PI * 0.5, true); return new THREE.ExtrudeGeometry(q, {depth: L, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 40}).translate(0, 0, -L / 2); };
		return {ext: new THREE.LatheGeometry(ext, 96, p0, pl), int: new THREE.LatheGeometry(int, 96, p0, pl), chant: new THREE.ShapeGeometry(s), phis: [p0, p0 + pl], cyl: demi(0.345, 0.47, 0.98), fond: new THREE.CylinderGeometry(0.345, 0.345, 0.07, 48, 1, false, 0, Math.PI),
			noir: P({color: 0x101214, roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: 0.3, side: THREE.DoubleSide}), dedans: P({color: 0x4a4f55, metalness: 0.7, roughness: 0.5, side: THREE.DoubleSide}), coupe: P({color: 0xb9c0c6, metalness: 0.85, roughness: 0.34, side: THREE.DoubleSide}),
			acier: P({color: 0xd6dbe0, metalness: 1, roughness: 0.2}), fonte: P({color: 0x7f878e, metalness: 0.9, roughness: 0.4}), cuivre: P({color: new THREE.Color(1, 0.5, 0.29), metalness: 1, roughness: 0.22, envMapIntensity: 2}), segment: P({color: 0x24282c, metalness: 0.7, roughness: 0.4}),
			tole: new THREE.CylinderGeometry(0.76, 0.76, 0.03, 64), gaz: P({roughness: 0.3, transparent: true, opacity: 0.5, depthWrite: false, clearcoat: 0.6}), chaud: P({color: new THREE.Color(1, 0.36, 0.14), metalness: 0.8, roughness: 0.25, emissive: new THREE.Color(1, 0.13, 0.01), emissiveIntensity: 0.55})};
	}, []);
	const X = -0.60, YC = 0.36, B = 0.50, m = 0.20, px = X + m * Math.cos(angle), pz = 0.12 + m * Math.sin(angle), dz = pz - 0.12, pist = px + Math.sqrt(B * B - dz * dz), face = pist + 0.14, tete = 0.47, L = tete - face;
	const serre = THREE.MathUtils.clamp(1 - (L - 0.23) / 0.38, 0, 1), chaud = Math.min(1, serre * 1.6) ** 0.5, c = VIOLET.clone().lerp(ROUGE, chaud); R.gaz.color.copy(c); R.gaz.emissive.copy(c); R.gaz.emissiveIntensity = 0.2 + 0.25 * serre; R.gaz.opacity = 0.38 + 0.3 * serre;
	const billes = new Array(64).fill(0).map((_, i) => { const a = Math.PI * (0.5 + (hasard(i, 1) - 0.5) * 1.75), r = 0.29 * Math.sqrt(hasard(i, 2)), k = 1.2 * (1 - serre) + 0.35; return {v: new THREE.Vector3(face + 0.04 + (L - 0.08) * hasard(i) + 0.012 * Math.sin(t * 9 + i) * k, YC + r * Math.cos(a) + 0.02 * Math.sin(t * 7 + i * 2) * k, 0.10 - r * 0.72 * Math.sin(a)), r: 0.040}; });
	const sortie = new Array(12).fill(0).map((_, i) => { const u = (i / 12 + t * 0.7) % 1; return {v: new THREE.Vector3(0.56 + 0.62 * u, YC - 0.21 * u * u, 0.0 - 0.16), r: 0.032 * Math.min(1, (1 - u) * 6)}; });
	const barre = (x0: number, z0: number, x1: number, z1: number) => <group position={[(x0 + x1) / 2, YC, (z0 + z1) / 2]} rotation-y={-Math.atan2(z1 - z0, x1 - x0)}><mesh material={R.acier} castShadow receiveShadow scale={[1, 1, 0.55]} rotation-z={Math.PI / 2}><capsuleGeometry args={[0.075, Math.hypot(x1 - x0, z1 - z0) - 0.05, 8, 20]} /></mesh></group>;
	return (
		<group>
			<mesh geometry={R.ext} material={R.noir} castShadow receiveShadow /><mesh geometry={R.int} material={R.dedans} receiveShadow />{R.phis.map((p) => <mesh key={p} geometry={R.chant} material={R.coupe} rotation-y={p - Math.PI / 2} />)}
			{/* moteur : tôles empilées et bobinage */}
			{new Array(12).fill(0).map((_, i) => <mesh key={i} geometry={R.tole} material={R.fonte} position={[0, -0.62 + i * 0.036, 0.1]} castShadow receiveShadow />)}
			{new Array(34).fill(0).map((_, i) => { const a = (i / 34) * Math.PI * 2; return <mesh key={i} material={R.cuivre} position={[0.52 * Math.cos(a), -0.17, 0.1 + 0.52 * Math.sin(a)]} rotation={[0, -a, 0]} castShadow><torusGeometry args={[0.11, 0.034, 10, 24]} /></mesh>; })}
			{/* vilebrequin, bielle, piston */}
			<mesh material={R.acier} position={[X, -0.02, 0.12]} castShadow><cylinderGeometry args={[0.10, 0.10, 0.52, 32]} /></mesh><mesh material={R.fonte} position={[X, 0.21, 0.12]} castShadow receiveShadow><cylinderGeometry args={[0.31, 0.31, 0.09, 48]} /></mesh><mesh material={R.acier} position={[px, YC, pz]} castShadow><cylinderGeometry args={[0.095, 0.095, 0.27, 28]} /></mesh>
			{barre(px, pz, pist, 0.12)}
			<group position={[pist, YC, 0.12]} rotation-z={Math.PI / 2}><mesh material={R.acier} castShadow receiveShadow><cylinderGeometry args={[0.33, 0.33, 0.28, 48]} /></mesh>{[-0.09, -0.04].map((y) => <mesh key={y} material={R.segment} position-y={y}><cylinderGeometry args={[0.336, 0.336, 0.022, 48]} /></mesh>)}</group>
			{/* cylindre ouvert, gaz, sortie */}
			<mesh geometry={R.cyl} material={R.fonte} position={[0.0, YC, 0.12]} rotation-y={-Math.PI / 2} castShadow receiveShadow />
			<mesh material={R.fonte} position={[tete + 0.05, YC, 0.12]} rotation-z={Math.PI / 2} castShadow receiveShadow><cylinderGeometry args={[0.47, 0.47, 0.09, 56]} /></mesh>
			<mesh material={R.gaz} position={[(face + tete) / 2, YC, 0.12]} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.33, 0.33, L, 48]} /></mesh>
			<Billes p={[...billes, ...sortie]} max={90} />
			<pointLight position={[(face + tete) / 2, YC, -0.45]} color={c} intensity={0.8 + 0.9 * serre} distance={3} decay={2} />
		</group>
	);
};
