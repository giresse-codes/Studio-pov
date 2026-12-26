import {useEffect, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import type {Matiere} from '../../lieux/Lieu';
import type {TexVol} from '../../monde/Altitude';
import {ouvrirMain} from '../../objets/Mains';
import type {GeoPerso} from '../../objets/Perso4';
import {POLICE} from '../../ui/SousTitres';

const TETES = {ecarquille: 'p5-ecarquille', calme: 'p5-calme', sourire: 'p5-sourire', dort: 'p5-dort', voisin: 'p4-voisin', voisinParle: 'p4-voisin-parle'};
export type NomTete = keyof typeof TETES;
export type Tex5 = {vol: TexVol; givre: THREE.Texture; etoile: THREE.Texture; laine: Matiere; heros: GeoPerso; voisin: GeoPerso; main: THREE.BufferGeometry; tetes: Record<NomTete, THREE.BufferGeometry>};
export const useEp5 = () => {
	const [r, setR] = useState<Tex5 | null>(null), [h] = useState(() => delayRender("ressources de l'épisode 5", {timeoutInMilliseconds: 180000}));
	useEffect(() => { (async () => {
		const L = new THREE.TextureLoader(), im = async (f: string) => { const t = await L.loadAsync(staticFile(f)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; return t; }, bin = async (f: string) => ouvrirMain(await (await fetch(staticFile(`objets/${f}.bin`))).arrayBuffer());
		(document.fonts as unknown as Set<FontFace>).add(await new FontFace(POLICE, `url(${staticFile('polices/BarlowCondensed-ExtraBold.ttf')})`).load());
		const [nuages, relief, givre, etoile, d, n, u, hc, hb, ha, vc, vb, va, main, tetes] = await Promise.all([im('vol/nuages.jpg'), im('vol/nuages-h.png'), im('vol/givre.png'), im('vol/etoile.png'), im('matieres/laine_diff.jpg'), im('matieres/laine_nor_gl.jpg'), im('matieres/laine_rough.jpg'),
			bin('p5-heros-corps'), bin('p5-heros-bras'), bin('p5-heros-avant'), bin('p5-voisin-corps'), bin('p4-voisin-bras'), bin('p4-voisin-avant'), bin('main'), Promise.all(Object.entries(TETES).map(async ([k, f]) => [k, await bin(f)] as const))]);
		nuages.colorSpace = d.colorSpace = THREE.SRGBColorSpace; for (const t of [givre, etoile]) { t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.generateMipmaps = true; }
		setR({vol: {nuages, relief}, givre, etoile, laine: {diff: d, relief: n, rug: u}, heros: {corps: hc, bras: hb, avant: ha}, voisin: {corps: vc, bras: vb, avant: va}, main, tetes: Object.fromEntries(tetes) as Tex5['tetes']}); continueRender(h);
	})().catch(cancelRender); }, []);
	return r;
};
