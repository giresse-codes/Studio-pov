import {useEffect, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import type {TexCuisine} from '../../lieux/Cuisine';
import type {Matiere} from '../../lieux/Lieu';
import {ouvrirMain} from '../../objets/Mains';
import type {GeoPersonne} from '../../objets/Personne';
import type {TexOrbite} from '../../orbite/Orbite';
import {POLICE} from '../../ui/SousTitres';

export type Tex2 = {orbite: TexOrbite; rue: THREE.Texture; mainTel: THREE.BufferGeometry; personne: GeoPersonne; cuisine: TexCuisine};
export const useEp2 = () => {
	const [r, setR] = useState<Tex2 | null>(null);
	const [h] = useState(() => delayRender("ressources de l'épisode 2", {timeoutInMilliseconds: 180000}));
	useEffect(() => {
		(async () => {
			const L = new THREE.TextureLoader(), im = async (f: string, boucle = true) => { const t = await L.loadAsync(staticFile(f)); t.wrapS = THREE.RepeatWrapping; if (boucle) t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; return t; };
			const police = new FontFace(POLICE, `url(${staticFile('polices/BarlowCondensed-ExtraBold.ttf')})`);
			(document.fonts as unknown as Set<FontFace>).add(await police.load());
			const bin = async (f: string) => ouvrirMain(await (await fetch(staticFile(`objets/${f}.bin`))).arrayBuffer()), G = new GLTFLoader();
			const objet = async (n: string) => (await G.loadAsync(staticFile(`objets/${n}/${n}.gltf`))).scene;
			const matiere = async (n: string): Promise<Matiere> => { const [diff, relief, rug] = await Promise.all(['diff', 'nor_gl', 'rough'].map((k) => im(`matieres/${n}_${k}.jpg`))); diff.colorSpace = THREE.SRGBColorSpace; return {diff, relief, rug}; };
			const [corps, bras, avant, brique, carreaux, bois, pot, bol, pomme, cruche, poire, plante] = await Promise.all([bin('personne-corps'), bin('personne-bras'), bin('personne-avantbras'), matiere('brique'), matiere('carreaux'), matiere('bureau'),
				objet('brass_pot_01'), objet('wooden_bowl_01'), objet('food_apple_01'), objet('jug_01'), objet('food_pears_asian_01'), objet('potted_plant_04')]);
			const [terre, eau, nuages, froisse, rue, mainTel] = await Promise.all([im('orbite/terre.jpg', false), im('orbite/eau.jpg', false), im('orbite/nuages.jpg', false), im('orbite/froisse.jpg'), im('decors/rue.jpg', false),
				bin('main-tel')]);
			rue.generateMipmaps = false; rue.minFilter = THREE.LinearFilter;
			setR({orbite: {terre, eau, nuages, froisse}, rue, mainTel, personne: {corps, bras, avant}, cuisine: {brique, carreaux, bois, objets: {pot, bol, pomme, cruche, poire, plante}}}); continueRender(h);
		})().catch(cancelRender);
	}, []);
	return r;
};
