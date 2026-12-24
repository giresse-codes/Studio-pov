import {useEffect, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import type {Foule} from '../../lieux/Hall1854';
import type {TexImmeuble} from '../../lieux/Immeuble';
import type {Matiere} from '../../lieux/Lieu';
import {ouvrirMain} from '../../objets/Mains';
import type {GeoPerso} from '../../objets/Perso4';
import {POLICE} from '../../ui/SousTitres';

const OBJETS = {plante: 'pachira_aquatica_01', fauteuil: 'modern_arm_chair_01', lampe: 'modern_ceiling_lamp_01', meuble: 'modern_wooden_cabinet', table: 'modern_coffee_table_01', hache: 'wooden_axe'};
const FOULE = ['f-manteau', 'f-manteau-leve', 'f-robe', 'f-robe-leve', 'f-tete', 'o-poing'] as const;
const TETES = ['heros-peur', 'heros-calme', 'heros-ouf', 'voisin', 'voisin-parle'] as const;
export type Tex4 = {immeuble: TexImmeuble; heros: GeoPerso; voisin: GeoPerso; foule: Foule; tetes: Record<(typeof TETES)[number], THREE.BufferGeometry>};
export const useEp4 = () => {
	const [r, setR] = useState<Tex4 | null>(null);
	const [h] = useState(() => delayRender("ressources de l'épisode 4", {timeoutInMilliseconds: 180000}));
	useEffect(() => {
		(async () => {
			const L = new THREE.TextureLoader(), G = new GLTFLoader(), im = async (f: string) => { const t = await L.loadAsync(staticFile(f)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; return t; };
			(document.fonts as unknown as Set<FontFace>).add(await new FontFace(POLICE, `url(${staticFile('polices/BarlowCondensed-ExtraBold.ttf')})`).load());
			const bin = async (f: string) => ouvrirMain(await (await fetch(staticFile(`objets/p4-${f}.bin`))).arrayBuffer());
			const matiere = async (n: string): Promise<Matiere> => { const [diff, relief, rug] = await Promise.all(['diff', 'nor_gl', 'rough'].map((k) => im(`matieres/${n}_${k}.jpg`))); diff.colorSpace = THREE.SRGBColorSpace; return {diff, relief, rug}; };
			const perso = async (n: string, poing = false): Promise<GeoPerso> => { const [corps, bras, avant, p] = await Promise.all([bin(`${n}-corps`), bin(`${n}-bras`), bin(`${n}-avant`), poing ? bin(`${n}-poing`) : undefined]); return {corps, bras, avant, poing: p}; };
			const [beton, pierre, parquet, hall, ciel, heros, voisin, tetes, foule, objets] = await Promise.all([matiere('beton'), matiere('pierre'), matiere('parquet'), L.loadAsync(staticFile('decors/hall.jpg')), L.loadAsync(staticFile('ciels/beau.jpg')), perso('heros', true), perso('voisin'), Promise.all(TETES.map(async (k) => [k, await bin(k)] as const)), Promise.all(FOULE.map(async (k) => [k, await bin(k)] as const)),
				Promise.all(Object.entries(OBJETS).map(async ([k, n]) => [k, (await G.loadAsync(staticFile(`objets/${n}/${n}.gltf`))).scene] as const))]);
			{ const pl = objets.find(([k]) => k === 'plante')![1], sup: THREE.Object3D[] = []; pl.traverse((o) => { if (/_[acd]$/.test(o.name)) sup.push(o); }); sup.forEach((o) => o.removeFromParent()); } // le fichier contient 4 plantes côte à côte
			hall.colorSpace = THREE.SRGBColorSpace; hall.mapping = THREE.EquirectangularReflectionMapping; ciel.colorSpace = THREE.SRGBColorSpace; ciel.repeat.set(0.16, 0.30); ciel.offset.set(0.3, 0.52);
			setR({immeuble: {beton, pierre, parquet, hall, ciel, objets: Object.fromEntries(objets)}, heros, voisin, foule: Object.fromEntries(foule) as Foule, tetes: Object.fromEntries(tetes) as Tex4['tetes']}); continueRender(h);
		})().catch(cancelRender);
	}, []);
	return r;
};
