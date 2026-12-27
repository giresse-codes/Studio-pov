import {useEffect, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import type {TexSoir} from '../../lieux/CuisineSoir';
import type {Matiere} from '../../lieux/Lieu';
import {ouvrirMain} from '../../objets/Mains';
import {ouvrirTas, type Tas} from '../../objets/Pates';
import type {GeoPerso} from '../../objets/Perso4';
import {POLICE} from '../../ui/SousTitres';

const TETES = ['mange', 'brule', 'croque', 'blase', 'indigne', 'calme', 'malin', 'sourire'] as const;
export type NomTete = (typeof TETES)[number];
export type Tex6 = {cuisine: TexSoir; heros: GeoPerso; tetes: Record<NomTete, THREE.BufferGeometry>; pates: Tas; montagne: Tas};
const OBJETS = {plante: 'potted_plant_04', pot: 'brass_pot_01', marmite: 'pot_enamel_01', chaise: 'painted_wooden_chair_01', planche: 'wooden_cutting_board', citron: 'lemon', cruche: 'jug_01', bol: 'wooden_bowl_01'};
export const useEp6 = () => {
	const [r, setR] = useState<Tex6 | null>(null), [h] = useState(() => delayRender("ressources de l'épisode 6", {timeoutInMilliseconds: 180000}));
	useEffect(() => { (async () => {
		const L = new THREE.TextureLoader(), G = new GLTFLoader(), im = async (f: string) => { const t = await L.loadAsync(staticFile(f)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; return t; }, buf = async (f: string) => (await fetch(staticFile(`objets/p6-${f}.bin`))).arrayBuffer(), bin = async (f: string) => ouvrirMain(await buf(f));
		(document.fonts as unknown as Set<FontFace>).add(await new FontFace(POLICE, `url(${staticFile('polices/BarlowCondensed-ExtraBold.ttf')})`).load());
		const matiere = async (n: string): Promise<Matiere> => { const [diff, relief, rug] = await Promise.all(['diff', 'nor_gl', 'rough'].map((k) => im(`matieres/${n}_${k}.jpg`))); diff.colorSpace = THREE.SRGBColorSpace; return {diff, relief, rug}; };
		const [sol, bois, carreaux, corps, bras, avant, poing, pates, montagne, tetes, objets] = await Promise.all([matiere('parquet'), matiere('bureau'), matiere('carreaux'), bin('corps'), bin('bras'), bin('avant'), bin('poing'), buf('pates').then(ouvrirTas), buf('montagne').then(ouvrirTas), Promise.all(TETES.map(async (k) => [k, await bin(k)] as const)),
			Promise.all(Object.entries(OBJETS).map(async ([k, n]) => [k, (await G.loadAsync(staticFile(`objets/${n}/${n}.gltf`))).scene] as const))]);
		setR({cuisine: {sol, bois, carreaux, objets: Object.fromEntries(objets) as unknown as TexSoir['objets']}, heros: {corps, bras, avant, poing}, tetes: Object.fromEntries(tetes) as Tex6['tetes'], pates, montagne}); continueRender(h);
	})().catch(cancelRender); }, []);
	return r;
};
