import {ThreeCanvas} from '@remotion/three';
import {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import {objetCamera, projeter, vueA} from '../../camera/camera';
import {Cadrage, Dessin} from '../../camera/Dessin';
import {Lumieres, Palier, SER, usePalier, type V3} from '../../lieux/Palier';
import {MurDeCles} from '../../lieux/MurDeCles';
import {Rendu} from '../../monde/Rendu';
import {avecRelief} from '../../objets/Mains';
import {Perso4} from '../../objets/Perso4';
import {bras, LIBRE} from '../../objets/Pose';
import {Cle, COUPES_VOISIN, CoupeFace, Cuillere, MainCle, PRISE, Serrure, TETE_Z, lumi, ROUGE, Tournevis, Trou, VERT, useMatSerrure, type MatSerrure} from '../../objets/Serrure';
import {Croix} from '../../ui/Croix';
import {Etiquette} from '../../ui/Etiquette';
import {Question} from '../../ui/Question';
import {grouper, SousTitres} from '../../ui/SousTitres';
import {useEp8, type Tex8} from './ressources';
import {borne, doux, etat, plans, rebond, voisin, type Corps8, type Plan8, type Zs} from './scenes';
import {instants, VERSIONS8} from './versions';

const Voisin: React.FC<{res: Tex8; m: MatSerrure; c: Corps8}> = ({res, m, c}) => {
	const X: V3 = c.dans ? [1, 0, 0] : [0.9, 0.2, -0.3], d = c.cle ? {...bras(c.position, c.tour, c.penche, 1, c.cle, X, false, [0.9, -1, 0.3], PRISE.toArray() as V3), main: res.pinceVoisin} : LIBRE;
	// la clé hors de la serrure suit la main ; sinon elle reste dans l'axe
	const y = new THREE.Vector3(...c.axe).normalize().negate(), x = new THREE.Vector3(...X); x.addScaledVector(y, -x.dot(y)).normalize(); const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y.clone().cross(x), y));
	return <><group position={c.position} rotation-y={c.tour}><Perso4 key={c.tete} geo={res.voisin} tete={res.tetes[c.tete]} pose={{tete: c.inclTete, penche: c.penche, droite: d, gauche: LIBRE}} regard={c.regard} iris={[0.06, 0.10, 0.13]} poils={[[0.16, 0.155, 0.145], [0.52, 0.50, 0.47]]} /></group>
		{c.cle && !c.dans ? <group position={c.cle} quaternion={q} scale={0.1}><group position-z={-TETE_Z}><Cle C={COUPES_VOISIN} m={m.argent} /></group></group> : null}</>;
};
const Scene: React.FC<{res: Tex8; t: number; S: Zs; P: Plan8[]}> = ({res, t, S, P}) => {
	const R = usePalier(res.palier), m = useMatSerrure(); let i = P.length - 1; while (i > 0 && t < P[i].debut) i--; const {nom, lieu, debut} = P[i], a = t - debut, E = etat(nom, a, t, S), V = voisin(nom, a, t, S);
	const peau = useMemo(() => { const k = avecRelief(new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: 0.5, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color(0.9, 0.42, 0.3), clearcoat: 0.1, clearcoatRoughness: 0.42}), 'if(p.y>-26.9){ return .5+.5*sin(atan(p.x,p.z)*60.)*sin(p.y*9.); } return .35*n3(p*3.)+.35*n3(p*9.)+.3*n3(p*vec3(22.,18.,22.));', 0.010, 'diffuseColor.rgb*=.90+.18*n3(vO*.9);', 'if(vO.y>-26.9){ material.clearcoat=0.; material.roughness=.86; }', true); k.shadowSide = THREE.FrontSide; return k; }, []);
	const tenue = (perso: boolean) => E.cle ? <><Cle C={E.C} m={E.cle === 'toi' ? m.or : m.argent} d={E.d} />{perso && E.main ? <MainCle geo={E.cle === 'toi' ? res.pinceToi : res.pinceVoisin} peau={peau} d={E.d} /> : null}</> : null;
	const fermee = <Serrure m={m} e={E.e} interieur={false} />;
	if (lieu === 'mur') return <><color attach="background" args={['#2a211a']} /><Lumieres R={R} c={[0, 230, 0]} rayon={320} dir={[-0.5, 0.62, 0.72]} env={0.75} applique={false} /><MurDeCles R={R} m={m} t={t} depuis={debut} />{V ? <Voisin res={res} m={m} c={V} /> : null}</>;
	if (lieu === 'palier') { const ouvre = nom === 'claque' ? 1.05 * (1 - Math.min(1, Math.max(0, (a - 0.25) / 0.3)) ** 2) : 0;
		return <><color attach="background" args={['#3a2d20']} /><Lumieres R={R} c={[10, 110, 40]} rayon={190} /><Palier R={R} tex={res.palier} ouvre={ouvre} serrure={<Serrure m={m} e={E.e} phi={E.phi} interieur={false}>{tenue(false)}</Serrure>} serrure2={fermee} />{V ? <Voisin res={res} m={m} c={V} /> : null}</>; }
	const o: V3 = [-SER.x * 10, -SER.y * 10, 0]; let s: React.ReactNode;
	if (nom === 'trou' || nom === 'derriere') s = <Trou m={m} verrou={0} />;
	else if (nom === 'cuillere') { const e = doux((a - 0.05) / 0.5), k = doux((a - 0.65) / 0.4); s = <><Trou m={m} verrou={k} /><group position-z={95 * (1 - e) + 10} rotation-z={-1.4 * k}><Cuillere m={m} /></group></>; }
	else if (nom === 'tournevis') { const e = doux(a / 0.34), k = doux((a - 0.36) / 0.4); s = <><Trou m={m} verrou={k} /><group position-z={90 * (1 - e) + 6} rotation-z={-1.5 * k}><Tournevis m={m} /></group></>; }
	else if (nom === 'serieuse' || nom === 'cotes') s = <group position-z={12}><CoupeFace m={m} t={t} k={[rebond((t - S.cotes - 0.05) / 0.55), rebond((t - S.cotes - 0.45) / 0.55)]} /></group>;
	else { const lum = nom === 'pene1' ? VERT : nom === 'pene' ? ROUGE : null; s = <group position-z={nom === 'cylindre' ? 62 * (1 - doux((a - 1.25) / 0.4)) : 0}><Serrure m={m} e={E.e} phi={E.phi} coupe={lieu === 'coupe' || nom === 'cylindre'} ecarte={E.ecarte} verrou={E.verrou} ligne={E.ligne} long={E.long} cylindre={E.cylindre}>{tenue(true)}</Serrure>{lum ? <mesh material={lumi(lum)} position={[-30 * E.verrou + 62, -21, -35]}><boxGeometry args={[104, 2.2, 0.8]} /></mesh> : null}</group>; }
	const mode = lieu === 'porte' ? 'plein' : lieu === 'verre' ? 'verre' : 'coupe';
	return <><color attach="background" args={['#3a2d20']} /><Lumieres R={R} k={10} o={o} c={[0, 0, -10]} rayon={150} env={lieu === 'coupe' ? 0.95 : 0.8} dir={lieu === 'coupe' ? [-0.85, 0.62, 0.42] : [-0.5, 0.62, 0.78]} />
		<group position={o} scale={10}><Palier R={R} tex={res.palier} mode={mode} serrure={s} serrure2={fermee} poignee={lieu !== 'coupe'} escalier={false} /></group></>;
};
export const Episode8: React.FC<{images?: number[]; langue?: keyof typeof VERSIONS8}> = ({images, langue = 'fr'}) => {
	const res = useEp8(), im = useCurrentFrame(), {width, height, fps} = useVideoConfig();
	const V = VERSIONS8[langue], {S, P, groupes} = useMemo(() => { const S = instants(V); return {S, P: plans(S), groupes: grouper(V.mots)}; }, [V]);
	const attente = useMemo(() => delayRender('dessin', {timeoutInMilliseconds: 180000}), [im]);
	const t = (images ? images[im] : im) / fps, v = vueA(P, t, V.duree), cam = objetCamera(v, width / height);
	let ip = P.length - 1; while (ip > 0 && t < P[ip].debut) ip--; const mm = !['palier', 'mur'].includes(P[ip].lieu); cam.near = mm ? 2 : 1; cam.far = mm ? 6000 : 1500; cam.updateProjectionMatrix();
	const E = [{texte: V.textes.cylindre, debut: S.tourne1 + 0.15, fin: S.cloue - 0.14, x: 330, y: 1130, vise: [-2, -5.5, -20] as V3, taille: 88}, {texte: V.textes.bloc, debut: S.bloc, fin: S.cloue - 0.14, x: 660, y: 480, vise: [-1, 20, -9] as V3, taille: 88}, {texte: V.textes.goupilles, debut: S.goupilles + 0.3, fin: S.traversent - 0.14, x: 540, y: 430, vise: [-1, 9, -18] as V3, taille: 92}, {texte: V.textes.nombre, debut: S.mille, fin: S.serieuse - 0.14, x: 540, y: 420, vise: [10, 300, 0] as V3, taille: 170}];
	return (
		<AbsoluteFill style={{background: '#3a2d20'}}>
			{res ? <ThreeCanvas frameloop="never" width={width} height={height} dpr={1} gl={{antialias: false, preserveDrawingBuffer: true}} shadows>
				<Cadrage c={cam} /><Scene res={res} t={t} S={S} P={P} /><Rendu nettete={v.nettete} flou={v.flou} mouvement={v.mouvement} dirMouvement={v.dir} /><Dessin attente={attente} largeur={width} />
			</ThreeCanvas> : null}
			{E.filter((q) => t >= q.debut && t < q.fin).map((q) => { const p = projeter(cam, q.vise); return <Etiquette key={q.texte} texte={q.texte} x={q.x} y={q.y} px={p.x} py={p.y} age={t - q.debut} taille={q.taille} />; })}
			{t >= S.trou ? <SousTitres groupes={groupes} t={t} /> : null}
			{t >= S.tournevis + 0.72 && t < S.cylindre - 0.10 ? <Croix age={t - S.tournevis - 0.72} /> : null}
			<Question lignes={V.question} t={t} fin={S.trou} haut={130} />
		</AbsoluteFill>
	);
};
void borne;
