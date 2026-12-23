import {useMemo} from 'react';
import * as THREE from 'three';

let cadran: THREE.CanvasTexture | null = null;
const dessin = () => {
	if (cadran) return cadran;
	const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d')!;
	const g = x.createRadialGradient(512, 440, 60, 512, 512, 520); g.addColorStop(0, '#fdfcf8'); g.addColorStop(1, '#e6e3da'); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024);
	x.translate(512, 512);
	for (let i = 0; i < 60; i++) { x.save(); x.rotate((i * Math.PI) / 30); x.fillStyle = '#20262b'; const gros = i % 5 === 0; x.fillRect(gros ? -9 : -3, -468, gros ? 18 : 6, gros ? 82 : 38); x.restore(); }
	cadran = new THREE.CanvasTexture(c); cadran.colorSpace = THREE.SRGBColorSpace; cadran.anisotropy = 16; return cadran;
};
/** Horloge ronde en métal, face vers +z, rayon 1. `tours` : position de l'aiguille ; `ecart` : part de tour colorée en orange derrière l'aiguille. */
export const Horloge: React.FC<{tours: number; ecart?: number; or?: boolean; heure?: number}> = ({tours, ecart = 0, or, heure = 0.14}) => {
	const R = useMemo(() => ({
		cercle: new THREE.LatheGeometry([[0, -0.2], [0.94, -0.2], [1.04, -0.14], [1.08, 0], [1.07, 0.11], [1.0, 0.16], [0.93, 0.13], [0.91, 0.04]].map(([r, h]) => new THREE.Vector2(r, h)), 96).rotateX(Math.PI / 2),
		aig: new THREE.ExtrudeGeometry(new THREE.Shape([[-0.035, -0.2], [0.035, -0.2], [0.022, 0.8], [0, 0.86], [-0.022, 0.8]].map(([a, b]) => new THREE.Vector2(a, b))), {depth: 0.018, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2}),
		pet: new THREE.ExtrudeGeometry(new THREE.Shape([[-0.045, -0.1], [0.045, -0.1], [0.035, 0.46], [0, 0.52], [-0.035, 0.46]].map(([a, b]) => new THREE.Vector2(a, b))), {depth: 0.018, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2}),
		face: new THREE.MeshPhysicalMaterial({map: dessin(), roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.1}),
		metal: new THREE.MeshPhysicalMaterial({color: or ? new THREE.Color(1, 0.62, 0.2) : new THREE.Color(0.34, 0.44, 0.56), metalness: 1, roughness: 0.24}),
		noir: new THREE.MeshPhysicalMaterial({color: 0x15191d, roughness: 0.35, clearcoat: 0.6}), orange: new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.92, 0.22, 0.03), roughness: 0.35, clearcoat: 0.6}),
	}), [or]);
	const a = -tours * Math.PI * 2, e = Math.min(0.999, Math.max(0, ecart)) * Math.PI * 2;
	return (
		<group>
			<mesh geometry={R.cercle} material={R.metal} castShadow receiveShadow />
			<mesh material={R.face} position-z={0.03} receiveShadow><circleGeometry args={[0.93, 96]} /></mesh>
			{e > 0.01 ? <mesh position-z={0.036}><ringGeometry args={[0.12, 0.8, 64, 1, Math.PI / 2 + a, e]} /><meshStandardMaterial color={new THREE.Color(0.95, 0.30, 0.05)} roughness={0.5} transparent opacity={0.62} depthWrite={false} /></mesh> : null}
			<mesh geometry={R.pet} material={R.noir} position-z={0.045} rotation-z={-heure * Math.PI * 2} castShadow />
			<mesh geometry={R.aig} material={R.orange} position-z={0.085} rotation-z={a} castShadow />
			<mesh material={R.noir} position-z={0.1} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.075, 0.075, 0.06, 32]} /></mesh>
		</group>
	);
};
