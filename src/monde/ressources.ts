import {useEffect, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {POLICE} from '../ui/SousTitres';
import type {TexArbres} from './Arbres';
import type {TexCiel} from './Ciel';

export type Ressources = {ciel: TexCiel; arbres: TexArbres};

/** Charge police, ciels et arbres avant la première image. */
export const useRessources = () => {
	const [r, setR] = useState<Ressources | null>(null);
	const [h] = useState(() => delayRender('ressources du monde', {timeoutInMilliseconds: 180000}));
	useEffect(() => {
		(async () => {
			const L = new THREE.TextureLoader();
			const img = async (f: string, srgb: boolean, ciel = false) => {
				const t = await L.loadAsync(staticFile(f));
				t.wrapS = THREE.RepeatWrapping;
				if (srgb) t.colorSpace = THREE.SRGBColorSpace;
				if (ciel) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; } else { t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.flipY = false; }
				return t;
			};
			const bin = async (f: string) => (await fetch(staticFile(f))).arrayBuffer();
			const police = new FontFace(POLICE, `url(${staticFile('polices/BarlowCondensed-ExtraBold.ttf')})`);
			(document.fonts as unknown as Set<FontFace>).add(await police.load());
			const [beau, gris, tronc, relief, branches, feuilles, a, b] = await Promise.all([
				img('ciels/beau.jpg', false, true), img('ciels/gris.jpg', false, true),
				img('arbres/tronc.jpg', true), img('arbres/tronc-relief.jpg', false), img('arbres/branches.jpg', true), img('arbres/feuilles.jpg', true),
				bin('arbres/arbre1.bin'), bin('arbres/arbre2.bin'),
			]);
			// rotation : le soleil de la photo est aligné avec la lumière de la scène
			setR({ciel: {beau, gris, rotBeau: 0.616, rotGris: 0.1}, arbres: {modeles: [a, b], tronc, relief, branches, feuilles}});
			continueRender(h);
		})().catch(cancelRender);
	}, []);
	return r;
};
