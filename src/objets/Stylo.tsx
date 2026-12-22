import {useMemo} from 'react';
import * as THREE from 'three';
import {grain} from './Telephone';

/** Stylo à bille bleu générique, 11,5 m de haut, pointe à l'origine. */
export const Stylo: React.FC<{position: [number, number, number]; rotation: [number, number, number]}> = ({position, rotation}) => {
	const G = useMemo(() => {
		const L = (p: [number, number][]) => new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), 48);
		const grip: [number, number][] = [[0.33, 1.5]];
		for (let i = 0; i < 9; i++) { const y = 1.55 + i * 0.22; grip.push([0.4, y], [0.425, y + 0.05], [0.425, y + 0.13], [0.4, y + 0.18]); }
		grip.push([0.4, 3.56], [0.36, 3.6]);
		return {
			bille: new THREE.SphereGeometry(0.055, 24, 16),
			pointe: L([[0.05, 0.04], [0.075, 0.1], [0.085, 0.36], [0.13, 0.42], [0.15, 0.5], [0.3, 1.32], [0.345, 1.4], [0.345, 1.52], [0.3, 1.54]]),
			grip: L(grip),
			corps: L([[0.36, 3.56], [0.4, 3.6], [0.41, 3.7], [0.41, 8.9], [0.4, 8.98], [0.36, 9.0]]),
			bague: L([[0.36, 8.98], [0.425, 9.0], [0.43, 9.05], [0.43, 9.2], [0.425, 9.25], [0.36, 9.27]]),
			haut: L([[0.36, 9.25], [0.405, 9.28], [0.405, 10.35], [0.38, 10.5], [0.3, 10.56], [0.2, 10.57]]),
			poussoir: L([[0.19, 10.5], [0.19, 11.3], [0.17, 11.42], [0.1, 11.48], [0, 11.5]]),
			clip: (() => {
				const s = new THREE.Shape(); s.moveTo(-0.15, 0); s.lineTo(0.15, 0); s.lineTo(0.12, -3); s.absarc(0, -3, 0.12, 0, Math.PI, true); s.closePath();
				return new THREE.ExtrudeGeometry(s, {depth: 0.07, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4});
			})(),
		};
	}, []);
	const M = useMemo(() => {
		const g = grain(6, 0.4, 8);
		return {
			bleu: new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.008, 0.075, 0.52), roughness: 0.27, clearcoat: 0.7, clearcoatRoughness: 0.12, roughnessMap: g}),
			gomme: new THREE.MeshStandardMaterial({color: new THREE.Color(0.012, 0.022, 0.06), roughness: 0.75, bumpMap: g, bumpScale: 0.8}),
			metal: new THREE.MeshStandardMaterial({color: 0xd3d8dc, metalness: 0.75, roughness: 0.28}),
		};
	}, []);
	return (
		<group position={position} rotation={rotation}>
			<mesh geometry={G.bille} material={M.metal} position-y={0.05} castShadow />
			<mesh geometry={G.pointe} material={M.metal} castShadow receiveShadow />
			<mesh geometry={G.grip} material={M.gomme} castShadow receiveShadow />
			<mesh geometry={G.corps} material={M.bleu} castShadow receiveShadow />
			<mesh geometry={G.bague} material={M.metal} castShadow receiveShadow />
			<mesh geometry={G.haut} material={M.bleu} castShadow receiveShadow />
			<mesh geometry={G.poussoir} material={M.metal} castShadow receiveShadow />
			<group rotation-y={0.5}>
				<mesh geometry={G.clip} material={M.metal} position={[0, 10.2, 0.5]} castShadow />
				<mesh material={M.metal} position={[0, 10.1, 0.45]} castShadow><boxGeometry args={[0.28, 0.25, 0.2]} /></mesh>
			</group>
		</group>
	);
};
