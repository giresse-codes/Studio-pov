import {useThree} from '@react-three/fiber';
import {useLayoutEffect} from 'react';
import {continueRender} from 'remotion';
import * as THREE from 'three';

/** Un seul dessin par image, une fois la scène à jour ; la capture attend la fin du dessin. */
export const Dessin: React.FC<{attente: number; largeur: number}> = ({attente, largeur}) => {
	const {gl, advance, size} = useThree();
	useLayoutEffect(() => {
		if (size.width !== largeur) return;
		const a = performance.now();
		advance(a);
		const c = gl.getContext(); c.readPixels(0, 0, 1, 1, c.RGBA, c.UNSIGNED_BYTE, new Uint8Array(4)); // attend la carte graphique
		if ((window as unknown as {mesure?: boolean}).mesure !== false) console.log(`dessin ${Math.round(performance.now() - a)} ms`);
		continueRender(attente);
	}, [attente, size.width]);
	return null;
};

export const Cadrage: React.FC<{c: THREE.PerspectiveCamera}> = ({c}) => {
	const {camera} = useThree();
	const k = camera as THREE.PerspectiveCamera;
	const pose = () => {
		k.position.copy(c.position); k.quaternion.copy(c.quaternion);
		k.fov = c.fov; k.near = c.near; k.far = c.far; k.aspect = c.aspect;
		k.updateProjectionMatrix(); k.updateMatrixWorld();
	};
	pose();
	useLayoutEffect(pose);
	return null;
};
