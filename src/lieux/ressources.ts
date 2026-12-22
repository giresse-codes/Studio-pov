import {useEffect, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {POLICE} from '../ui/SousTitres';
import {ouvrirMain} from '../objets/Mains';
import type {Matiere, TexLieux} from './Lieu';

/** Charge police, décors, matières et objets avant la première image. */
export const useLieux = () => {
	const [r, setR] = useState<TexLieux | null>(null);
	const [h] = useState(() => delayRender('ressources des lieux', {timeoutInMilliseconds: 180000}));
	useEffect(() => {
		(async () => {
			const L = new THREE.TextureLoader(), G = new GLTFLoader();
			const decor = async (f: string) => {
				const t = await L.loadAsync(staticFile(`decors/${f}.jpg`));
				t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter;
				return t;
			};
			const tuile = async (f: string, srgb = false) => {
				const t = await L.loadAsync(staticFile(`matieres/${f}.jpg`));
				t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16;
				if (srgb) t.colorSpace = THREE.SRGBColorSpace;
				return t;
			};
			const matiere = async (n: string): Promise<Matiere> => {
				const [diff, relief, rug] = await Promise.all([tuile(`${n}_diff`, true), tuile(`${n}_nor_gl`), tuile(`${n}_rough`)]);
				return {diff, relief, rug};
			};
			const objet = (n: string) => G.loadAsync(staticFile(`objets/${n}/${n}.gltf`));
			const police = new FontFace(POLICE, `url(${staticFile('polices/BarlowCondensed-ExtraBold.ttf')})`);
			(document.fonts as unknown as Set<FontFace>).add(await police.load());
			const bin = async (f: string) => ouvrirMain(await (await fetch(staticFile(`objets/${f}.bin`))).arrayBuffer());
			const [salon, place, parc, main, gant, bois, planches, livres, plante] = await Promise.all([
				decor('salon'), decor('place'), decor('parc'), bin('main'), bin('gant'), matiere('bureau'), matiere('terrasse'),
				objet('book_encyclopedia_set_01'), objet('potted_plant_04'),
			]);
			setR({salon, place, parc, main, gant, bois, planches, livres, plante});
			continueRender(h);
		})().catch(cancelRender);
	}, []);
	return r;
};
