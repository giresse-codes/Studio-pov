import {useEffect, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import type {Matiere} from '../../lieux/Lieu';
import type {TexBain} from '../../lieux/SalleDeBain';
import type {TexCiel} from '../../monde/Ciel';
import {ouvrirMain} from '../../objets/Mains';
import type {GeoPerso} from '../../objets/Perso4';
import {POLICE} from '../../ui/SousTitres';

const TETES = ['joie', 'tombe', 'degout', 'blase', 'calme', 'respire', 'malin'] as const;
export type NomTete = (typeof TETES)[number];
export type Tex7 = {bain: TexBain; ciel: TexCiel; heros: GeoPerso; tetes: Record<NomTete, THREE.BufferGeometry>};
const OBJETS = {plante: 'potted_plant_04', plante2: 'pachira_aquatica_01', panier: 'wicker_basket_01', vase: 'ceramic_vase_02', meuble: 'modern_wooden_cabinet', fauteuil: 'modern_arm_chair_01', lampe: 'modern_ceiling_lamp_01', cruche: 'jug_01', bol: 'wooden_bowl_01'};
export const useEp7 = () => {
	const [r, setR] = useState<Tex7 | null>(null), [h] = useState(() => delayRender("ressources de l'épisode 7", {timeoutInMilliseconds: 180000}));
	useEffect(() => { (async () => {
		const T = new THREE.TextureLoader(), G = new GLTFLoader(), im = async (f: string) => { const t = await T.loadAsync(staticFile(f)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; return t; }, bin = async (f: string) => ouvrirMain(await (await fetch(staticFile(`objets/p7-${f}.bin`))).arrayBuffer());
		const ciel = async (f: string) => { const t = await T.loadAsync(staticFile(f)); t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t; };
		(document.fonts as unknown as Set<FontFace>).add(await new FontFace(POLICE, `url(${staticFile('polices/BarlowCondensed-ExtraBold.ttf')})`).load());
		const matiere = async (n: string): Promise<Matiere> => { const [diff, relief, rug] = await Promise.all(['diff', 'nor_gl', 'rough'].map((k) => im(`matieres/${n}_${k}.jpg`))); diff.colorSpace = THREE.SRGBColorSpace; return {diff, relief, rug}; };
		const [bois, parquet, beton, brique, corps, bras, avant, poing, beau, gris, tetes, objets] = await Promise.all([matiere('bureau'), matiere('parquet'), matiere('beton'), matiere('brique'), bin('corps'), bin('bras'), bin('avant'), bin('poing'), ciel('ciels/beau.jpg'), ciel('ciels/gris.jpg'), Promise.all(TETES.map(async (k) => [k, await bin(k)] as const)),
			Promise.all(Object.entries(OBJETS).map(async ([k, n]) => [k, (await G.loadAsync(staticFile(`objets/${n}/${n}.gltf`))).scene] as const))]);
		setR({bain: {bois, parquet, beton, terre: beton, brique, objets: Object.fromEntries(objets) as unknown as TexBain['objets']}, ciel: {beau, gris, rotBeau: 0.616, rotGris: 0.1}, heros: {corps, bras, avant, poing}, tetes: Object.fromEntries(tetes) as Tex7['tetes']}); continueRender(h);
	})().catch(cancelRender); }, []);
	return r;
};
