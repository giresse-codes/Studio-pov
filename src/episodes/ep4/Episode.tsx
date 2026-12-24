import {ThreeCanvas} from '@remotion/three';
import {useMemo} from 'react';
import {AbsoluteFill, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import mots from '../../../videos/4/mots.json';
import {objetCamera, projeter, vueA} from '../../camera/camera';
import {Cadrage, Dessin} from '../../camera/Dessin';
import {GAINE, Immeuble} from '../../lieux/Immeuble';
import {Rendu} from '../../monde/Rendu';
import {Cabine, Cable, Cables, CABLES, Contrepoids, Etincelles, LAME, MACH, Rail, RAIL, useMatAsc} from '../../objets/Ascenseur';
import {Perso4} from '../../objets/Perso4';
import {grouper, SousTitres} from '../../ui/SousTitres';
import {Etiquette} from '../../ui/Etiquette';
import {Question} from '../../ui/Question';
import {useEp4, type Tex4} from './ressources';
import {etat, PLANS, S} from './scenes';

export const DUREE4 = 62.8;
type V3 = [number, number, number];
const ETIQUETTES: {texte: string; debut: number; fin: number; x: number; y: number; vise: V3; taille?: number}[] = [
	{texte: 'RAILS', debut: S.rails + 1.2, fin: S.comment, x: 850, y: 560, vise: [8.6, 31, 0]},
	{texte: 'MÂCHOIRES', debut: S.machoires + 0.8, fin: S.comment, x: 760, y: 1480, vise: [RAIL, MACH, 0]},
	{texte: 'STOP', debut: S.stop - 0.05, fin: S.stop + 0.9, x: 290, y: 420, vise: [RAIL, MACH + 0.6, -0.8], taille: 110},
];
const Scene: React.FC<{res: Tex4; t: number}> = ({res, t}) => {
	const m = useMatAsc(res.immeuble.parquet), e = etat(t), H = 23 + 4.6, h = e.heros, v = e.voisin;
	return (
		<>
			<Immeuble tex={res.immeuble} etages={[-2, -1, 0, 1, 2]} bas={-80} haut={130} />
			<group position-y={0}><Rail s={1} y0={-80} y1={130} mur={GAINE.x} m={m} /><Rail s={-1} y0={-80} y1={130} mur={GAINE.x} m={m} /></group>
			<Cabine m={m} serre={e.serre} frontal={t < S.donc} />
			<Cables m={m} y0={H} y1={H + 100} sauf={e.rompu ? [4] : []} />
			{e.rompu ? <><Cable points={[[1.2, 128, 0], [1.2, 80, 0], [1.8, 58, 1.5], [6.2, 46, 6], [6.6, 38, 11.5], [3.2, 34.0, 15.5], [-1.0, 33.6, 17.5], [-3.9, 35.6, 18.5]]} r={0.17} rompu={1} /><Cable points={[[1.2, H - 0.2, 0], [1.3, H + 1.6, 0.1], [2.2, H + 3.6, 1.0], [3.9, H + 4.1, 2.3]]} r={0.17} rompu={0.7} graine={4} /></> : null}
			<Contrepoids m={m} y={42} />
			{[3.6, 5.0].map((z) => <mesh key={z} material={m.cordelette} position={[9.3, 25, z]} castShadow><cylinderGeometry args={[0.09, 0.09, 210, 10]} /></mesh>)}
			{e.etincelles !== undefined ? <><Etincelles age={e.etincelles} origines={[[RAIL + 0.1, MACH + 0.9, LAME + 0.05], [RAIL + 0.1, MACH + 0.9, -LAME - 0.05]]} /><pointLight position={[RAIL - 2.6, MACH + 0.6, 0]} color="#ff9a3c" intensity={9} distance={14} decay={2} /></> : null}
			<group position={h.position} rotation-y={h.tour} scale={0.1}><Perso4 geo={res.heros} tete={res.tetes[h.tete]} pose={h.pose} regard={h.regard} /></group>
			{v ? <group position={v.position} rotation-y={v.tour} scale={0.1}><Perso4 geo={res.voisin} tete={res.tetes['voisin-parle']} pose={v.pose} regard={v.regard} iris={[0.05, 0.12, 0.16]} lunettes poils={[[0.10, 0.098, 0.092], [0.60, 0.58, 0.54]]} /></group> : null}
		</>
	);
};
void CABLES;
export const Episode4: React.FC<{images?: number[]}> = ({images}) => {
	const {fps, width, height} = useVideoConfig(), f = useCurrentFrame(), t = (images ? images[f] : f) / fps;
	const attente = useMemo(() => delayRender(`dessin de l'image ${f}`, {timeoutInMilliseconds: 240000}), [f]);
	const res = useEp4(), groupes = useMemo(() => grouper(mots), []), v = vueA(PLANS, t, DUREE4), cam = objetCamera(v, width / height);
	return (
		<AbsoluteFill style={{background: '#cdb999'}}>
			{res ? <ThreeCanvas frameloop="never" width={width} height={height} dpr={1} gl={{antialias: false, preserveDrawingBuffer: true}} shadows>
				<Cadrage c={cam} />
				<Scene res={res} t={t} />
				<Rendu nettete={v.nettete} flou={v.flou} mouvement={v.mouvement} dirMouvement={v.dir} />
				<Dessin attente={attente} largeur={width} />
			</ThreeCanvas> : null}
			{ETIQUETTES.filter((q) => t >= q.debut && t < q.fin).map((q) => { const p = projeter(cam, q.vise); return <Etiquette key={q.texte} texte={q.texte} x={q.x} y={q.y} px={p.x} py={p.y} age={t - q.debut} taille={q.taille} />; })}
			{t >= S.fil ? <SousTitres groupes={groupes} t={t} /> : null}
			<Question lignes={['POURQUOI TU *NE TOMBES PAS*', 'QUAND LE CÂBLE DE', "L'ASCENSEUR *CASSE* ?"]} t={t} fin={S.fil} haut={120} />
		</AbsoluteFill>
	);
};
