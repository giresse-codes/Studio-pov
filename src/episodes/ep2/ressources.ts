import {useEffect, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {ouvrirMain} from '../../objets/Mains';
import type {TexOrbite} from '../../orbite/Orbite';
import {POLICE} from '../../ui/SousTitres';

export type Tex2 = {orbite: TexOrbite; rue: THREE.Texture; mainTel: THREE.BufferGeometry};
export const useEp2 = () => {
	const [r, setR] = useState<Tex2 | null>(null);
	const [h] = useState(() => delayRender("ressources de l'épisode 2", {timeoutInMilliseconds: 180000}));
	useEffect(() => {
		(async () => {
			const L = new THREE.TextureLoader(), im = async (f: string, boucle = true) => { const t = await L.loadAsync(staticFile(f)); t.wrapS = THREE.RepeatWrapping; if (boucle) t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; return t; };
			const police = new FontFace(POLICE, `url(${staticFile('polices/BarlowCondensed-ExtraBold.ttf')})`);
			(document.fonts as unknown as Set<FontFace>).add(await police.load());
			const [terre, eau, nuages, froisse, rue, mainTel] = await Promise.all([im('orbite/terre.jpg', false), im('orbite/eau.jpg', false), im('orbite/nuages.jpg', false), im('orbite/froisse.jpg'), im('decors/rue.jpg', false),
				fetch(staticFile('objets/main-tel.bin')).then((x) => x.arrayBuffer()).then(ouvrirMain)]);
			rue.generateMipmaps = false; rue.minFilter = THREE.LinearFilter;
			setR({orbite: {terre, eau, nuages, froisse}, rue, mainTel}); continueRender(h);
		})().catch(cancelRender);
	}, []);
	return r;
};
