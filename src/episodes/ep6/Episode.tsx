import {ThreeCanvas} from '@remotion/three';
import {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import {objetCamera, projeter, vueA} from '../../camera/camera';
import {Cadrage, Dessin} from '../../camera/Dessin';
import {CuisineSoir, FOND} from '../../lieux/CuisineSoir';
import {Rendu} from '../../monde/Rendu';
import {Horloge} from '../../objets/Horloge';
import {Bloc, CAV, champ, COIN, Fumee, MicroOnde, Onde, rebonds, Taches} from '../../objets/MicroOnde';
import {alea, Assiette, Basilic, Fourchette, Pates, Penne, Sauce, Tranche, type Temp} from '../../objets/Pates';
import {Perso4} from '../../objets/Perso4';
import {Croix} from '../../ui/Croix';
import {Etiquette} from '../../ui/Etiquette';
import {Question} from '../../ui/Question';
import {grouper, SousTitres} from '../../ui/SousTitres';
import {useEp6, type Tex6} from './ressources';
import {AS, borne, doux, heros, imageTas, milieu, MO, plans, rampe, type Corps6, type Plan6, type V3} from './scenes';
import {instants, VERSIONS6, type Cle} from './versions';

type Zs = Record<Cle, number>;
const Fork: React.FC<{f: NonNullable<Corps6['fourche']>}> = ({f}) => {
	const z = new THREE.Vector3(...f.a).normalize(), y = new THREE.Vector3(...(f.haut ?? [0, 1, 0])); y.addScaledVector(z, -y.dot(z)).normalize(); const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(y.clone().cross(z), y, z));
	return <group position={f.p} quaternion={q}><Fourchette />{f.temp !== undefined ? <>{[[0, 1.5], [0.1, 2.7]].map(([x, d], i) => <group key={i} position={[x, -0.15 + 0.1 * i, d]} rotation={[0.2 * i, 0.5 * i - 0.2, Math.PI / 2 + 0.2 * i]}><Penne temp={f.temp!} graine={i + 3} /></group>)}</> : null}</group>;
};
const Heros: React.FC<{res: Tex6; c: Corps6}> = ({res, c}) => <><group position={c.position} rotation-y={c.tour}><Perso4 key={c.tete} geo={res.heros} tete={res.tetes[c.tete]} pose={c.pose} regard={c.regard} iris={[0.055, 0.026, 0.012]} pupille={0.25} poils={[[0.006, 0.005, 0.004], [0.050, 0.036, 0.028]]} /></group>{c.fourche ? <Fork f={c.fourche} /> : null}</>;
const bordChaud: Temp = (p) => -1 + 2 * doux((Math.hypot(p.x, p.z) - 3.0) / 4.4);
/** Trajets fixes des ondes dans la cavité ; elles sortent de la plaque beige, à droite. */
const SOURCE: V3 = [CAV.x - 0.4, 9.5, -1], RAYONS = [rebonds(SOURCE, [-1, 0.42, -0.45], 8), rebonds(SOURCE, [-1, -0.20, 0.30], 8), rebonds(SOURCE, [-0.9, 0.75, -0.7], 8), rebonds(SOURCE, [-1, 0.10, -0.20], 8)];
const Plat: React.FC<{res: Tex6; im?: number; temp: Temp; tour?: number; ajuste?: React.ComponentProps<typeof Pates>['ajuste']; basilic?: boolean}> = ({res, im = 0, temp, tour = 0, ajuste, basilic = true}) => <group rotation-y={tour}><Assiette /><group position-y={0.28}><Sauce trou={borne(im / 50)} h={3.0} /><Pates tas={res.pates} image={im} temp={temp} ajuste={ajuste} />{basilic ? <Basilic tas={res.pates} image={im} /> : null}</group></group>;
/** Température lue à un endroit fixe du four pendant que l'assiette tourne. */
const fixe = (tour: number, f: (x: number, z: number) => number): Temp => (p) => f(p.x * Math.cos(tour) + p.z * Math.sin(tour), -p.x * Math.sin(tour) + p.z * Math.cos(tour));
const net = (x: number) => Math.sign(x) * Math.min(1, 1.5 * doux((Math.abs(x) - 0.12) / 0.5));

const Four: React.FC<{nom: string; a: number; t: number; S: Zs; res: Tex6; cam: THREE.PerspectiveCamera}> = ({nom, a, t, S, res, cam}) => {
	const mil = useMemo(() => milieu(res.pates), [res]), T = t * 0.9;
	switch (nom) {
		case 'met': { const g = 1 - doux(a / 0.55), f = doux((a - 0.60) / 0.42); return <><MicroOnde ouvert={1 - f} lum={f < 1 ? 0.75 : 1} heure="3:00" /><group position={[-3 * g, 9 * Math.sin(Math.PI * Math.min(1, g)) * 0.5 + 3 * g, 46 * g]}><Plat res={res} temp={() => 0} tour={Math.max(0, a - 1.05) * 0.9} /></group></>; }
		case 'compte': { const s = Math.max(0, Math.ceil((S.bip - t) / 0.3)); return <><MicroOnde heure={t > S.bip && Math.floor((t - S.bip) / 0.14) % 2 ? '' : `0:0${Math.min(9, s)}`} lum={t < S.bip ? 1 : 0} tour={T} /><Plat res={res} temp={() => 0.3} tour={T} /></>; }
		case 'quoi': return <><MicroOnde tour={T} heure="3:00" /><Plat res={res} temp={() => 0} tour={T} /></>;
		case 'envoie': return <><MicroOnde sans={['porte', 'cadre', 'gauche']} /><Plat res={res} temp={() => 0} />{RAYONS.map((r, i) => <Onde key={i} pts={r} t={t} u={borne((a - 0.12 - i * 0.12) * 0.16)} phase={i * 1.7} />)}</>;
		case 'rebond': return <><MicroOnde sans={['porte', 'cadre']} /><Plat res={res} temp={() => 0} />{RAYONS.map((r, i) => <Onde key={i} pts={r} t={t} u={borne(0.12 + a * 0.42 - i * 0.03)} queue={Math.max(0, a * 0.42 - 0.62)} phase={i * 1.7} alpha={0.85} />)}</>;
		case 'croise': { const k = doux((t - S.boost + 0.5) / 0.4), X: V3 = [-6, 4.6, 0]; return <><MicroOnde sans={['porte', 'cadre', 'gauche']} /><Plat res={res} temp={(p) => k * Math.max(0, 1.2 - Math.hypot(p.x + 6, p.z) / 3)} basilic={false} />
			{([[[15.6, 15, -5], [1, 0, 0]], [[-15.6, 17, 6], [1, 0, 0]]] as [V3, V3][]).map(([d], i) => <Onde key={i} pts={[d, X]} t={t} u={borne(0.2 + a * 0.75)} amp={1.5 + 0.9 * k} phase={i ? 0.4 : 0} large={1.3} />)}{k > 0 ? <Onde pts={[X, [-6, 15.5, 0.2]]} t={t} amp={2.6 * k} large={1.7} alpha={0.75 * k} fin={7} sens={-1} /> : null}<pointLight color="#ff9a30" intensity={90 * k} position={[-6, 8, 1]} distance={16} decay={2} /></>; }
		case 'crame': return <><MicroOnde sans={['porte', 'cadre', 'gauche', 'toit']} /><Plat res={res} temp={(p) => net(champ(p.x, p.z)) * (champ(p.x, p.z) > 0 ? 1 : 0)} basilic={false} ajuste={(i, c) => { if (Math.hypot(c.x + 6, c.z) < 2.6) c.y += 0.10 * Math.abs(Math.sin(t * 13 + i * 2)); }} /><Fumee t={t} p={[-6, 5, 0]} cam={cam} n={9} haut={8} taille={3.2} force={0.55} vitesse={0.9} etale={2} /><pointLight color="#ff7a20" intensity={60 + 20 * Math.sin(t * 17)} position={[-6, 8, 1]} distance={14} decay={2} /></>;
		case 'six': { const k = doux(a / 0.3); return <><MicroOnde sans={['porte', 'toit', 'cadre']} /><Plat res={res} temp={(p) => k * net(champ(p.x, p.z))} basilic={false} /><Taches y={6.4} force={0.8 * k} />{a > 0.25 ? <group position={[0, 7.2, 0]}>{[[3, 0, 6 * doux((a - 0.25) / 0.25), 0.22], [0, 0, 0.26, 1.5], [6, 0, 0.26, 1.5]].map(([x, z, w, h], i) => <mesh key={i} position={[i ? x : x - 3 + w / 2, 0, z]}><boxGeometry args={[w, 0.12, h]} /><meshBasicMaterial color={[3, 3, 3]} /></mesh>)}</group> : null}</>; }
		case 'rien': { const k = doux(a / 0.7); return <><MicroOnde sans={['porte', 'cadre', 'toit']} /><Plat res={res} temp={(p) => net(champ(p.x, p.z)) * (champ(p.x, p.z) > 0 ? 0 : 1)} basilic={false} />{[0, 1].map((i) => <Onde key={i} pts={[i ? [-15, 13, 4] : [15, 13, -4], [0, 5.4, 0]]} t={t} amp={1.6 * (1 - k)} alpha={1 - 0.55 * k} phase={i * Math.PI} large={1.2} fin={5} />)}</>; }
		case 'tourne': return <><MicroOnde sans={['porte']} tour={T * 1.3} /><Plat res={res} temp={fixe(T * 1.3, (x, z) => 0.85 * net(champ(x, z)))} tour={T * 1.3} /></>;
		case 'joli': return <><MicroOnde sans={['porte', 'cadre']} tour={T * 1.3} /><Plat res={res} temp={fixe(T * 1.3, (x, z) => 0.85 * net(champ(x, z)))} tour={T * 1.3} /></>;
		case 'chaque': return <><MicroOnde sans={['porte', 'toit', 'cadre']} tour={T * 1.5} /><Plat res={res} temp={fixe(T * 1.5, (x, z) => net(champ(x, z)))} tour={T * 1.5} basilic={false} /><Taches y={6.4} force={0.75} /></>;
		case 'centre': case 'avance': case 'miskine': { const u = T * 1.6; return <><MicroOnde sans={nom === 'miskine' ? ['fond'] : ['porte', 'toit', 'cadre']} tour={u} grille={nom === 'miskine' ? 0 : 1} />{nom === 'miskine' ? <pointLight color="#ffd2a0" intensity={420} position={[5, 14, 19.5]} decay={2} distance={60} /> : null}<Plat res={res} tour={u} basilic={false} temp={(p, i) => i === mil ? -1 : 0.15 + 0.85 * doux((Math.hypot(p.x, p.z) - 2.0) / 3)} ajuste={(i, c, q) => { if (i === mil) { c.set(0, 4.75, 0); q.setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)); return 1.15; } if (Math.hypot(c.x, c.z) < 2.3 && c.y > 4.1) c.y -= 1.1; }} /></>; }
		case 'epais': case 'verite': { const e = nom === 'verite' ? 9 : t - S.rentrent, k = doux((e + 0.4) / 0.6); return <><MicroOnde sans={['porte', 'cadre']} /><Assiette /><Pates tas={res.montagne} coupe temp={() => 0.9 * k} /><Tranche u={1} chaud={k} bleu={doux((e - 0.2) / 0.6)} />
			{([[[-15.6, 13, 1.4], [-6.3, 7.4, 1.4]], [[-7, 18.2, 1.4], [-2.6, 9.0, 1.4]], [[7, 18.2, 1.4], [2.6, 9.0, 1.4]], [[15.6, 13, 1.4], [6.3, 7.4, 1.4]], [[-15.6, 4.5, 1.4], [-8.2, 2.9, 1.4]], [[15.6, 4.5, 1.4], [8.2, 2.9, 1.4]]] as V3[][]).map((p, i) => <Onde key={i} pts={p} t={t} u={nom === 'verite' ? 1 : borne(a * 0.9 - 0.1 * (i % 3))} amp={1.15} lambda={7} phase={i * 1.3} fin={3.4} large={1.4} axe={[0.3, 0.6, 0.8]} />)}</>; }
		case 'montagne': return <><MicroOnde sans={['porte', 'cadre']} tour={T * 0.5} /><group rotation-y={T * 0.5}><Assiette /><group position-y={0.28}><Pates tas={res.montagne} temp={() => 0} /></group></group><Fumee t={t} p={[0, 8, 0]} cam={cam} n={5} haut={8} taille={5} force={0.2} /></>;
		case 'plus': return <><MicroOnde sans={['porte', 'cadre']} tour={T} /><Plat res={res} im={62} temp={() => 0.35 + 0.45 * doux(a / 0.8)} tour={T} basilic={false} />{[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z], i) => <Onde key={i} pts={[[x * 15.4, 15, z * 7], [x * 7.2, 2.4, z * 1.5]]} t={t} u={borne(0.3 + a * 1.2)} phase={i} amp={1.3} lambda={9} fin={2} />)}{[-1, 1].map((x) => <Onde key={x} pts={[[x * 9, 18, -x * 9], [x * 2.6, 2.8, -x * 5]]} t={t} u={borne(a * 1.2)} phase={x} amp={1.2} lambda={9} fin={2} />)}</>;
		case 'congele': return <><MicroOnde sans={['porte', 'cadre', 'gauche']} tour={T * 0.5} /><group rotation-y={T * 0.5 % 0.5 - 0.2}><Assiette /><Bloc /></group><Fumee t={t} p={[0, 4, 3]} cam={cam} n={7} haut={5} dir={[0, -0.35, 0.8]} taille={5} force={0.32} etale={12} /></>;
		case 'glace': return <><MicroOnde sans={['porte', 'cadre']} /><Assiette /><Bloc />{([[[15.6, 11, 2], [-15.6, 0.6, 1]], [[-15.6, 13, -2], [15.6, 1.4, 2]], [[-9, 18.3, 3], [8, -1.2, 3]], [[10, 18.3, 0], [-6, -1.2, 4]]] as V3[][]).map((p, i) => <Onde key={i} pts={p} t={t} u={borne(a * 0.8 - i * 0.1)} phase={i * 2} alpha={0.8} />)}</>;
		case 'coin': { const f = 0.25 + 0.75 * doux(a / 1.3), k = doux((t - S.tout + 0.25) / 0.3); return <><MicroOnde sans={['porte', 'cadre', 'droite', 'toit']} /><Assiette /><Bloc fonte={f} />{([[15.4, 15, -4], [6, 18.2, -7], [-4, 18.2, 0], [-13, 17, 8]] as V3[]).map((d, i) => <Onde key={i} pts={[d, [COIN[0], 2.6, COIN[2]]]} t={t} u={k} phase={i} amp={1.2} lambda={9} fin={1.5} />)}<Fumee t={t} p={[COIN[0], 3, COIN[2]]} cam={cam} n={7} haut={9} taille={3.4} force={0.5 * f} vitesse={0.8} etale={2} /><pointLight color="#ff6a20" intensity={90 * f} position={[8, 7, 8]} distance={14} decay={2} /></>; }
		case 'decong': { const on = !(t < S.marche || (t > S.arret1 && t < S.repart) || t > S.arret2), n = Math.max(0, Math.ceil(8 - a * 1.4)); return <><MicroOnde lum={on ? 1 : 0} heure={`0:0${n}`} tour={on ? T : 0} /><Assiette /><Bloc fonte={0.75} repand={0.25 * doux(a / 3)} />{on ? <pointLight color="#ffb050" intensity={300} position={[0, 10, 12]} distance={30} decay={2} /> : null}</>; }
		case 'balade': return <><MicroOnde sans={['porte', 'cadre', 'droite', 'toit']} lum={0.15} /><Assiette /><Bloc fonte={0.8} repand={0.25 + 0.75 * doux(a / 1.3)} /><Fumee t={t} p={[1, 5, 0]} cam={cam} n={7} haut={9} taille={4.5} force={0.35} etale={10} /></>;
		default: return <><MicroOnde /><Plat res={res} temp={() => 0} /></>;
	}
};
const SURTABLE = ['mord', 'bord', 'faim', 'b1', 'b2', 'glacon', 'serieux', 'alors', 'trou', 'anneau', 'donc', 'remue', 'attends', 'pile', 'carre'];
const Scene: React.FC<{res: Tex6; t: number; S: Zs; P: Plan6[]; cam: THREE.PerspectiveCamera}> = ({res, t, S, P, cam}) => {
	let i = P.length - 1; while (i > 0 && t < P[i].debut) i--; const {nom, lieu, debut} = P[i], a = t - debut, H = heros(nom, a, t, S, res.pates), four = lieu === 'four', im = imageTas(nom, a, t, S);
	const chaud = nom === 'faim' ? 0 : nom === 'trou' ? 0 : nom === 'anneau' || nom === 'donc' || nom === 'remue' ? 0.62 : nom === 'attends' || nom === 'carre' ? 0.40 * (nom === 'carre' ? 0.6 : 1) : nom === 'alors' ? 0 : null;
	const dessus = ['six', 'chaque', 'centre', 'avance', 'crame', 'rien', 'coin', 'balade'].includes(nom);
	return <>
		<group position={four ? [-MO[0], -MO[1], -MO[2]] : [0, 0, 0]}>
			<CuisineSoir tex={res.cuisine} sansTable={four && nom !== 'miskine'} sansHaut={dessus} /><group position={[-32, 111, FOND + 2]} scale={8.4}><Horloge tours={nom === 'pile' ? 0.55 + 0.45 * doux(a / 0.85) : 0.2} heure={0.68} or /></group>
		</group>
		{four ? <Four nom={nom} a={a} t={t} S={S} res={res} cam={cam} /> : <group position={MO}><MicroOnde heure={nom === 'faim' ? '3:00' : ''} lum={nom === 'faim' ? 1 : 0.55} ouvert={0} /></group>}
		{!four && SURTABLE.includes(nom) ? <group position={AS}><Plat res={res} im={im} temp={chaud === null ? bordChaud : nom === 'anneau' ? () => 0.62 * doux(a / 0.35) : () => chaud} /></group> : null}
		{H ? <Heros res={res} c={H} /> : null}
		{nom === 'mord' ? <Fumee t={t + 3} p={[-5, 33, -34]} cam={cam} n={6} haut={9} taille={4} force={0.42} etale={2} vitesse={0.8} /> : null}
		{nom === 'bord' ? <Fumee t={t} p={[0, 5, -12]} cam={cam} n={8} haut={13} taille={5} force={0.24} etale={19} /> : null}
		{nom === 'b1' && t > S.langue - 0.1 ? <Fumee t={t} p={[0.2, 37, -36]} cam={cam} n={10} haut={11} dir={[-0.15, 0.55, 0.85]} taille={4} force={0.6} etale={1.2} vitesse={1.1} graine={4} /> : null}
		{['b2', 'glacon'].includes(nom) && t < S.indigne ? <Glace t={t} a={a} nom={nom} c={H} /> : null}
		{['donc', 'remue', 'attends', 'anneau'].includes(nom) ? <Fumee t={t} p={[0, 4, -12]} cam={cam} n={7} haut={16} taille={5} force={0.24} etale={14} graine={2} /> : null}
		{nom === 'carre' ? <Fumee t={t} p={[0, 5, -12]} cam={cam} n={7} haut={20} taille={5.5} force={0.20} etale={12} graine={2} /> : null}
	</>;
};
/** Éclats de glace : givre qui tombe de la bouchée, puis miettes quand ça croque. */
const Glace: React.FC<{t: number; a: number; nom: string; c: Corps6 | null}> = ({t, a, nom, c}) => {
	const m = useMemo(() => new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.72, 0.88, 1), roughness: 0.1, clearcoat: 1, emissive: new THREE.Color(0.10, 0.20, 0.32)}), []), g = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);
	return <>{new Array(nom === 'b2' ? 26 : 22).fill(0).map((_, i) => { const d = nom === 'b2' ? 0 : 0.18 * Math.floor(i / 6), u = nom === 'b2' ? (t * 1.4 + alea(i)) % 1 : a - 0.08 - d; if (u < 0 || u > 0.8) return null; const an = alea(i + 7) * 6.28, o = nom === 'b2' ? (c?.fourche?.p ?? [0, 0, 0]) : [0, 36.6, -39], f = c?.fourche?.a ?? [0, 0, 1];
		const p: V3 = nom === 'b2' ? [o[0] + f[0] * 2.4 + 1.6 * (alea(i + 3) - 0.5) * 2, o[1] - 0.6 - 7 * u * u, o[2] + f[2] * 2.4 + 1.6 * (alea(i + 5) - 0.5) * 2] : [o[0] + Math.cos(an) * 9 * u, o[1] + 5 * alea(i + 2) * u - 26 * u * u, o[2] + (5 + 9 * alea(i + 4)) * u]; return <mesh key={i} geometry={g} material={m} position={p} rotation={[an + t * 9, an, 0]} scale={(nom === 'b2' ? 0.07 : 0.15) + 0.16 * alea(i + 1)} castShadow />; })}</>;
};
export const Episode6: React.FC<{images?: number[]; langue?: keyof typeof VERSIONS6}> = ({images, langue = 'fr'}) => {
	const res = useEp6(), im = useCurrentFrame(), {width, height, fps} = useVideoConfig();
	const V = VERSIONS6[langue], {S, P, groupes} = useMemo(() => { const S = instants(V); return {S, P: plans(S), groupes: grouper(V.mots)}; }, [V]);
	const attente = useMemo(() => delayRender('dessin', {timeoutInMilliseconds: 180000}), [im]);
	const t = (images ? images[im] : im) / fps, v = vueA(P, t, V.duree), cam = objetCamera(v, width / height);
	const E = [{texte: V.textes.ecart, debut: S.six + 0.5, fin: S.rien - 0.12, x: 700, y: 560, vise: [3, 7.2, 0] as V3, taille: 100}];
	return (
		<AbsoluteFill style={{background: '#5a4632'}}>
			{res ? <ThreeCanvas frameloop="never" width={width} height={height} dpr={1} gl={{antialias: false, preserveDrawingBuffer: true}} shadows>
				<Cadrage c={cam} /><Scene res={res} t={t} S={S} P={P} cam={cam} /><Rendu nettete={v.nettete} flou={v.flou} mouvement={v.mouvement} dirMouvement={v.dir} /><Dessin attente={attente} largeur={width} />
			</ThreeCanvas> : null}
			{E.filter((q) => t >= q.debut && t < q.fin).map((q) => { const p = projeter(cam, q.vise); return <Etiquette key={q.texte} texte={q.texte} x={q.x} y={q.y} px={p.x} py={p.y} age={t - q.debut} taille={q.taille} />; })}
			{t >= S.faim ? <SousTitres groupes={groupes} t={t} langue={langue} /> : null}
			{t >= S.chance && t < S.alors - 0.05 ? <Croix age={t - S.chance} /> : null}
			<Question lignes={V.question} t={t} fin={S.faim} haut={130} />
		</AbsoluteFill>
	);
};
void rampe;
