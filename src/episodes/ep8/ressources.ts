import {useEffect, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import type {Matiere} from '../../lieux/Lieu';
import type {TexPalier} from '../../lieux/Palier';
import {ouvrirMain} from '../../objets/Mains';
import type {GeoPerso} from '../../objets/Perso4';
import {POLICE} from '../../ui/SousTitres';

const TETES = ['sur', 'fronce', 'surpris', 'gene'] as const;
export type NomTete = (typeof TETES)[number];
export type Tex8 = {palier: TexPalier; voisin: GeoPerso; pinceVoisin: THREE.BufferGeometry; pinceToi: THREE.BufferGeometry; tetes: Record<NomTete, THREE.BufferGeometry>};
const OBJETS = {plante: 'potted_plant_04', vase: 'ceramic_vase_02', meuble: 'modern_wooden_cabinet'};
export const useEp8 = () => {
	const [r, setR] = useState<Tex8 | null>(null), [h] = useState(() => delayRender("ressources de l'épisode 8", {timeoutInMilliseconds: 180000}));
	useEffect(() => { (async () => {
		const T = new THREE.TextureLoader(), G = new GLTFLoader(), im = async (f: string) => { const t = await T.loadAsync(staticFile(f)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; return t; }, bin = async (f: string) => ouvrirMain(await (await fetch(staticFile(`objets/${f}.bin`))).arrayBuffer());
		(document.fonts as unknown as Set<FontFace>).add(await new FontFace(POLICE, `url(${staticFile('polices/BarlowCondensed-ExtraBold.ttf')})`).load());
		const matiere = async (n: string): Promise<Matiere> => { const [diff, relief, rug] = await Promise.all(['diff', 'nor_gl', 'rough'].map((k) => im(`matieres/${n}_${k}.jpg`))); diff.colorSpace = THREE.SRGBColorSpace; return {diff, relief, rug}; };
		const [bois, parquet, beton, corps, bras, avant, poing, pinceVoisin, pinceToi, tetes, objets] = await Promise.all([matiere('bureau'), matiere('parquet'), matiere('beton'), bin('p8-corps'), bin('p4-voisin-bras'), bin('p4-voisin-avant'), bin('p8-poing'), bin('p8-pince-voisin'), bin('p8-pince-toi'), Promise.all(TETES.map(async (k) => [k, await bin(`p8-${k}`)] as const)),
			Promise.all(Object.entries(OBJETS).map(async ([k, n]) => [k, (await G.loadAsync(staticFile(`objets/${n}/${n}.gltf`))).scene] as const))]);
		setR({palier: {bois, parquet, beton, objets: Object.fromEntries(objets) as unknown as TexPalier['objets']}, voisin: {corps, bras, avant, poing}, pinceVoisin, pinceToi, tetes: Object.fromEntries(tetes) as Tex8['tetes']}); continueRender(h);
	})().catch(cancelRender); }, []);
	return r;
};
