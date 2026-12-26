import {ThreeCanvas} from '@remotion/three';
import {useMemo} from 'react';
import {AbsoluteFill, Audio, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {Cadrage, Dessin} from '../../camera/Dessin';
import {objetCamera, projeter, vueA} from '../../camera/camera';
import {Lieu} from '../../lieux/Lieu';
import {useLieux} from '../../lieux/ressources';
import {Flocons, Nuages, Orbite} from '../../lieux/Exterieurs';
import {Balayage, Colonnes, Coupe, Empreinte, Impulsion, PointGPS, Repere} from '../../objets/Effets';
import {Gant, Main, Saucisse} from '../../objets/Mains';
import {Pluie} from '../../monde/Pluie';
import {Rendu} from '../../monde/Rendu';
import {Reflet} from '../../objets/Reflet';
import {Stylo} from '../../objets/Stylo';
import {LARG, LONG, Telephone} from '../../objets/Telephone';
import {Etiquette} from '../../ui/Etiquette';
import {Question} from '../../ui/Question';
import {grouper, SousTitres} from '../../ui/SousTitres';
import {H_COL} from './scenes';
import {VERSIONS} from './versions';

const GANT = -0.6; // orientation du poignet autour de la saucisse

/** `langue` : mots, question, étiquettes et repères viennent de versions.ts ; les scènes 3D sont communes.
 *  `images` : liste d'images à rendre à la suite (planche de contrôle) ; absent = lecture normale. */
export const Episode1: React.FC<{images?: number[]; langue?: 'fr' | 'en'}> = ({images, langue = 'fr'}) => {
	const V = VERSIONS[langue];
	const {fps, width, height} = useVideoConfig();
	const f = useCurrentFrame();
	const t = (images ? images[f] : f) / fps;
	const attente = useMemo(() => delayRender(`dessin de l'image ${f}`, {timeoutInMilliseconds: 240000}), [f]);
	const res = useLieux();
	const groupes = useMemo(() => grouper(V.mots), [V]);
	const v = vueA(V.plans, t, V.duree), e = V.etat(t), cam = objetCamera(v, width / height);
	const objets = res ? [
		e.stylo ? <Stylo key="stylo" {...e.stylo} /> : null,
		e.saucisse ? <group key="saucisse" position={e.saucisse.position} rotation={e.saucisse.rotation}><Saucisse reflet={e.lieu === 'hiver' ? 0.28 : 0.75} />{e.saucisse.gant ? <Gant geo={res.gant} tour={GANT} /> : null}</group> : null,
		e.main ? <Main key="main" geo={res.main} {...e.main} /> : null,
	].filter((x) => x !== null) : [];
	return (
		<AbsoluteFill style={{background: '#b9a68c'}}>
			{images || !V.son ? null : <Audio src={staticFile(V.son)} />}
			{res ? (
				<ThreeCanvas frameloop="never" width={width} height={height} dpr={1} gl={{antialias: false, preserveDrawingBuffer: true}} shadows>
					<Cadrage c={cam} />
					{e.lieu === 'nuages' ? <Nuages k={e.k} /> : e.lieu === 'orbite' ? <Orbite t={t} /> : (
						<>
							<Lieu nom={e.lieu} tex={res} mouille={e.pluie} />
							<Telephone date={V.date} ecran={e.ecran} avancee={e.avancee} allume={e.allume} eclate={e.eclate} inclinaisonVerre={e.inclinaison}
								sansVerre={e.sansVerre} sansIsolant={e.sansIsolant} sansAffichage={e.sansAffichage} lignes={e.lignes} deroule={e.deroule} voileIsolant={e.voileIsolant}
								poseH={e.poseH} poseV={e.poseV} coupe={e.coupe} charge={e.charge} mouille={e.pluie} ombreVerre={1 - 0.8 * e.pluie} />
							{e.coupe !== undefined ? <Coupe zc={e.coupe} dy={e.eclate} t={t} prise={e.prise} apparition={e.apparition} /> : null}
							{objets}
							{objets.length && e.coupe === undefined && !e.sansVerre && e.eclate.verre < 0.05 ? <Reflet>{objets}</Reflet> : null}
							{e.colonnes ? <Colonnes hauteur={e.colonnes} max={H_COL} /> : null}
							{e.impulsions.map((p) => <Impulsion key={p.ligne} {...p} />)}
							{e.balayage.length ? <Balayage lignes={e.balayage} /> : null}
							{e.empreinte && e.empreinte.force > 0 ? <Empreinte {...e.empreinte} /> : null}
							{e.repere ? <Repere x={e.repere.x} z={e.repere.z} y={0.84} h={e.repere.h} couleur="vert" taille={0.95} /> : null}
							{e.gps ? <PointGPS {...e.gps} y={1.03} t={t} /> : null}
							{e.neige ? <Flocons t={t} camera={cam.position} /> : null}
							{e.pluie > 0 ? <>
								<Pluie t={t} force={e.pluie} camera={cam.position} surface={{largeur: LARG - 0.3, longueur: LONG - 0.3, y: 1.02}} />
								<Pluie t={t + 40} force={e.pluie} camera={cam.position} surface={{largeur: 34, longueur: 44, y: 0.01, z: -4}} sansTrainees />
							</> : null}
						</>
					)}
					<Rendu nettete={v.nettete} flou={v.flou} mouvement={v.mouvement} dirMouvement={v.dir} />
					<Dessin attente={attente} largeur={width} />
				</ThreeCanvas>
			) : null}
			{V.etiquettes.filter((q) => t >= q.debut && t < q.fin).map((q) => {
				const p = projeter(cam, q.ancre);
				return <Etiquette key={q.texte + q.debut} texte={q.texte} x={q.x} y={q.y} px={p.x} py={p.y} age={t - q.debut} />;
			})}
			{V.question ? <Question {...V.question} t={t} /> : null}
			<SousTitres groupes={groupes} t={t} langue={langue} />
		</AbsoluteFill>
	);
};
