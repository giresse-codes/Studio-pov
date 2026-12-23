import {useEffect, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import type {TexEte} from '../../lieux/CuisineEte';
import type {Matiere} from '../../lieux/Lieu';
import type {GeoHumain} from '../../objets/Humain';
import {ouvrirMain} from '../../objets/Mains';
import {POLICE} from '../../ui/SousTitres';

export type Tex3 = {rue: THREE.Texture; cuisine: TexEte; humain: GeoHumain};
const OBJETS = {bol: 'wooden_bowl_01', pomme: 'food_apple_01', citron: 'lemon', vert: 'food_lime_01', chaise: 'painted_wooden_chair_01', marmite: 'pot_enamel_01', planche: 'wooden_cutting_board', panier: 'wicker_basket_01', plante: 'potted_plant_01', vase: 'ceramic_vase_02', pot: 'potted_plant_04', cruche: 'jug_01'};
export const useEp3 = () => {
	const [r, setR] = useState<Tex3 | null>(null);
	const [h] = useState(() => delayRender("ressources de l'épisode 3", {timeoutInMilliseconds: 180000}));
	useEffect(() => {
		(async () => {
			const L = new THREE.TextureLoader(), G = new GLTFLoader(), im = async (f: string) => { const t = await L.loadAsync(staticFile(f)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; return t; };
			const police = new FontFace(POLICE, `url(${staticFile('polices/BarlowCondensed-ExtraBold.ttf')})`);
			(document.fonts as unknown as Set<FontFace>).add(await police.load());
			const bin = async (f: string) => ouvrirMain(await (await fetch(staticFile(`objets/humain-${f}.bin`))).arrayBuffer());
			const matiere = async (n: string): Promise<Matiere> => { const [diff, relief, rug] = await Promise.all(['diff', 'nor_gl', 'rough'].map((k) => im(`matieres/${n}_${k}.jpg`))); diff.colorSpace = THREE.SRGBColorSpace; return {diff, relief, rug}; };
			const [tete, corps, bras, avant, sol, bois, carreaux, ciel, gouttes, objets] = await Promise.all([bin('tete'), bin('corps'), bin('bras'), bin('avant'), matiere('carrelage'), matiere('bureau'), matiere('carreaux'), L.loadAsync(staticFile('ciels/beau.jpg')), fetch(staticFile('objets/humain-gouttes.json')).then((x) => x.json() as Promise<number[][]>),
				Promise.all(Object.entries(OBJETS).map(async ([k, n]) => [k, (await G.loadAsync(staticFile(`objets/${n}/${n}.gltf`))).scene] as const))]);
			const rue = await L.loadAsync(staticFile('decors/rue.jpg')); rue.colorSpace = THREE.SRGBColorSpace; rue.mapping = THREE.EquirectangularReflectionMapping;
			ciel.colorSpace = THREE.SRGBColorSpace; ciel.repeat.set(0.35, 0.42); ciel.offset.set(0.3, 0.52);
			setR({rue, cuisine: {sol, bois, carreaux, ciel, objets: Object.fromEntries(objets) as unknown as TexEte['objets']}, humain: {tete, corps, bras, avant, gouttes}}); continueRender(h);
		})().catch(cancelRender);
	}, []);
	return r;
};
