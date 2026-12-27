import {ThreeCanvas} from '@remotion/three';
import {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import {objetCamera, projeter, vueA} from '../../camera/camera';
import {Cadrage, Dessin} from '../../camera/Dessin';
import {Colonne, E1, Etage, Toit} from '../../lieux/Maison';
import {Jet, Jour, poser, SalleDeBain, useBain, type MatBain, type V3} from '../../lieux/SalleDeBain';
import {Ciel, Lumiere} from '../../monde/Ciel';
import {Rendu} from '../../monde/Rendu';
import {Araignee, Calendrier, Chapeau, Cle, Evier, Telephone7, Valise, Ventouse} from '../../objets/Accessoires7';
import {BRUIT} from '../../objets/Mains';
import {Perso4} from '../../objets/Perso4';
import {visage} from '../../objets/Pose';
import {Fleches, Bouchon, Bulle, COL, dansTuyau, Filet, FOND, Nappe, OUVERT, PLEIN, tracer, Tuyau, vertical, Volute, type Trace} from '../../objets/Siphon';
import {Croix} from '../../ui/Croix';
import {Etiquette} from '../../ui/Etiquette';
import {Question} from '../../ui/Question';
import {grouper, SousTitres} from '../../ui/SousTitres';
import {useEp7, type Tex7} from './ressources';
import {borne, doux, heros, ouvre, plans, rebond, type Corps7, type Objet7, type Plan7, type Zs} from './scenes';
import {instants, VERSIONS7} from './versions';

const AIR: V3 = [1.5, 1.6, 1.7], VAPEUR: V3 = [0.9, 1.0, 1.05];
const Tenu: React.FC<{o: Objet7; R: MatBain}> = ({o, R}) => {
	if (o.n === 'valise') return <Valise R={R} p={o.p} ry={o.ry} />;
	const y = new THREE.Vector3(...(o.axe ?? [0, 1, 0])).normalize(), z = new THREE.Vector3(...(o.haut ?? [0, 0, 1])); z.addScaledVector(y, -z.dot(y)).normalize(); const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(y.clone().cross(z), y, z));
	return <group position={o.p} quaternion={q}>{o.n === 'ventouse' ? <Ventouse R={R} /> : o.n === 'cle' ? <Cle R={R} /> : <Telephone7 R={R} />}</group>;
};
const Heros: React.FC<{res: Tex7; R: MatBain; c: Corps7}> = ({res, R, c}) => <><group position={c.position} rotation-y={c.couche ? undefined : c.tour} quaternion={c.couche}><Perso4 key={c.tete} geo={res.heros} tete={res.tetes[c.tete]} pose={c.pose} regard={c.regard} iris={[0.10, 0.055, 0.020]} pupille={0.24} coiffe={c.chapeau ? <Chapeau /> : undefined} poils={[[0.022, 0.010, 0.004], [0.13, 0.062, 0.026]]} /></group>{c.objets?.map((o) => <Tenu key={o.n} o={o} R={R} />)}</>;
/** Eau qui tourne dans la cuvette. */
const Chasse: React.FC<{p: V3; t: number; k: number}> = ({p, t, k}) => {
	const m = useMemo(() => new THREE.ShaderMaterial({transparent: true, uniforms: {t: {value: 0}, k: {value: 0}}, vertexShader: `varying vec2 v; uniform float k; void main(){ v=uv*2.-1.; vec3 q=position; q.z-=5.*k*exp(-dot(v,v)*5.); gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.); }`,
		fragmentShader: `varying vec2 v; uniform float t,k; ${BRUIT} void main(){ float r=length(v), a=atan(v.y,v.x); if(r>1.) discard; float s=a+(3.2*k)*log(r+.12)-t*7.*k; vec2 q=vec2(cos(s),sin(s)); float n=n3(vec3(q*2.4,r*3.-t)), f=n3(vec3(q*6.,r*9.-t*2.)); vec3 c=mix(vec3(.05,.26,.50),vec3(.22,.60,.86),n); c=mix(c,vec3(1.15,1.25,1.3),k*smoothstep(.50,.72,.6*n+.5*f)*.9+smoothstep(.9,1.,r)*.5); c*=mix(.45,1.,smoothstep(0.,.35,r)); gl_FragColor=vec4(c,.93); }`}), []);
	m.uniforms.t.value = t; m.uniforms.k.value = k; return <mesh material={m} position={p} rotation-x={-Math.PI / 2} scale={[13.2, 17, 1]}><circleGeometry args={[1, 64]} /></mesh>;
};
/** Abscisse de la surface de l'eau dans la branche droite. */
const surf = (T: Trace, y: number) => T.bas + 4 * Math.PI + (y - 46);
const TD = tracer(0, 86), TU = tracer(1, 86), CO = vertical(COL, E1 + 14, -190);
/** Tuyau, eau et odeur vus en coupe, dans le plan z = 24. */
const Coupe: React.FC<{nom: string; a: number; t: number; S: Zs; R: MatBain; cam: THREE.PerspectiveCamera}> = ({nom, a, t, S, R, cam}) => {
	const kp = nom === 'plie' ? Math.max(0, rebond((t - S.plie2 - 0.05) / 1.05)) : 1, q = Math.round(kp * 400) / 400;
	const T = useMemo(() => q === 0 ? TD : q === 1 ? TU : tracer(q, 86), [q]), droit = ['droit', 'descend', 'remonte'].includes(nom), X = droit ? TD : T;
	const chute = nom === 'droit' ? 1 - rebond((t - S.droit - 0.12) / 0.7) : 0, sol = X.sol + 1;
	let n: [number, number] | null = null, ec = 0, ag = 0.12; const E: React.ReactNode[] = [];
	const gaz = (k: string, s0: number, s1: number, b: number, f = 0.95, a0 = 0) => <Volute key={k} droit pts={dansTuyau(X, s0, s1)} t={t} cam={cam} a={a0} b={b} large={5.7} force={f} vite={1.2} />;
	const goutte = 1 - doux((t - S.goutte2 - 0.2) / 0.3);
	switch (nom) {
		case 'descend': E.push(<Filet key="f" T={X} t={t} b={(t - S.descend - 0.08) * 170} r={1.6} />); break;
		case 'remonte': { const u = (t - S.remonte - 0.05) / 0.8; E.push(<Filet key="f" T={X} t={t} a={a * 260} b={a < 0.6 ? 400 : -9} r={1.6} />, gaz('g', X.fin, 0, u)); break; }
		case 'plie': break;
		case 'coule': { const b = (t - S.coule - 0.05) * 95, v = doux((b - T.bas) / 26); n = b > T.bas ? [FOND + (PLEIN - FOND) * v, FOND + (PLEIN - FOND) * v] : null; ag = 0.9; E.push(<Filet key="f" T={X} t={t} b={b} r={1.5} niveau={n ? n[0] : -99} />); break; }
		case 'fond': { const e = Math.exp(-a * 2.6) * Math.sin(a * 15) * 5; n = [PLEIN - 2.5 + e, PLEIN - 2.5 - e]; ag = 0.7 * Math.exp(-a * 2); E.push(<Filet key="f" T={X} t={t} a={T.sommet + a * 90} b={T.fin + 20} r={1.2} alpha={1 - a / 1.2} />); break; }
		case 'bouchon': n = [PLEIN + 0.6, PLEIN]; ag = 0.55; ec = 0.75 * doux(a / 0.3) * (1 - doux((t - S.bouchon - 0.95) / 0.3)); E.push(<Filet key="f" T={X} t={t} b={(t - S.bouchon - 0.62) * 150} r={1.5} niveau={PLEIN} />); break;
		case 'gaz': { n = [PLEIN - 5, PLEIN - 5]; const c = Math.max(0, a - 0.42), rec = a < 0.42 ? doux(a / 0.42) : 1 - 0.30 * Math.abs(Math.sin(c * 5.2)) * Math.exp(-c * 0.35), s = surf(T, PLEIN - 5); ec = 0.45 * Math.exp(-(((c % 0.604) - 0.02) ** 2) * 260); ag = 0.12 + 0.5 * ec; E.push(gaz('g', T.sol + 30, s, rec)); E.push(<Volute key="r" droit pts={dansTuyau(X, s, T.sommet + 16)} t={-t} cam={cam} b={borne(c * 2.2)} a={borne(c * 1.2 - 0.3)} large={5.4} force={0.55} />); break; }
		case 'aspire': { n = [PLEIN - 6 * doux((a - 0.5) / 1), PLEIN + 0.5]; ag = 0.5; const y = E1 - 330 * a; E.push(<Filet key="m" T={CO} t={t} a={E1 + 14 - y - 105} b={E1 + 14 - y} r={5.7} mousse={1} vite={150} />, <Volute key="a1" droit pts={[...dansTuyau(CO, 0, 460)]} t={t} cam={cam} a={borne((a - 0.05) * 0.9 - 0.2)} b={borne(a * 1.0)} large={10} force={0.8} teinte={AIR} vite={2.4} />, <Fleches key="f2" pts={dansTuyau(TU, TU.sommet, TU.fin, 1.5)} t={t} n={6} b={borne((a - 0.4) * 1.6)} taille={2.3} vite={0.6} />, <Volute key="a2" droit pts={dansTuyau(TU, TU.sommet, TU.fin)} t={t} cam={cam} a={0} b={borne((a - 0.4) * 1.6)} large={5.6} force={0.75} teinte={AIR} vite={2.4} />); break; }
		case 'vide': { const u = (t - S.slurp + 0.25) / 0.85, g = PLEIN - 6 - (PLEIN - 6 - FOND - 1.3) * doux(u), d = u < 0.8 ? PLEIN + 0.5 : PLEIN - (PLEIN - FOND - 1.3) * doux((u - 0.8) / 0.4); n = [g, Math.max(FOND + 1.3, d)]; ag = 1.1 * (1 - borne(u - 0.8)); E.push(<Filet key="f" T={X} t={t} a={u < 0.95 ? T.bas + 14 : T.sommet - 6 + (u - 0.95) * 150} b={T.sommet + Math.max(0, u + 0.05) * 160} r={2.5} mousse={0.8} vite={110} />); if (u > 1.25) E.push(gaz('g', T.sol + 25, 0, (u - 1.25) * 1.3)); break; }
		case 'air': { n = [PLEIN + 0.3 * Math.sin(t * 9), PLEIN]; ag = 0.4; const y = E1 + 40 - 360 * Math.max(0, a - 0.05); E.push(<Volute key="a1" droit pts={dansTuyau(CO, 0, 460)} t={t} cam={cam} b={borne(a * 1.7)} large={11} force={0.95} teinte={AIR} vite={1.8} />, <Fleches key="f1" pts={dansTuyau(CO, 0, 460, 3)} t={t} n={9} b={borne(a * 1.7)} taille={4.6} vite={0.42} />, <Fleches key="f2" pts={dansTuyau(TU, TU.fin, TU.sommet, 1.5)} t={t} n={6} b={borne((a - 0.35) * 2)} taille={2.3} vite={0.5} />, <Volute key="a2" droit pts={dansTuyau(TU, TU.fin, TU.sommet)} t={t} cam={cam} b={borne((a - 0.35) * 2)} large={5.4} force={0.75} teinte={AIR} vite={1.6} />, <Filet key="m" T={CO} t={t} a={E1 + 14 - y - 70} b={E1 + 14 - y} r={5.2} mousse={1} vite={150} />); break; }
		case 'manque': n = [PLEIN - 3 + 0.8 * Math.sin(t * 11), PLEIN - 0.5]; ag = 0.7; E.push(...[0, 1, 2, 3, 4, 5].map((i) => { const u = (a - 0.05 - i * 0.24) / 0.62; if (u < 0 || u > 1) return null; const s = T.bas - 20 + 44 * u, j = Math.min(T.n - 1, Math.round(s / T.ds)), r = 0.75 + 0.55 * Math.abs(Math.sin(i * 2.7)); return <Bulle key={`b${i}`} p={[T.x[j] + 0.8 * Math.sin(t * 13 + i), T.y[j] + 0.5, -0.4]} r={r} e={[1, 1.15, 0.7]} />; })); break;
		case 'ennemi': n = [PLEIN + 0.6 - 0.4 * a, PLEIN + 0.2 - 0.25 * a]; E.push(...[0, 1, 2].map((i) => <Volute key={i} pts={[[-1.6 + 1.6 * i, PLEIN, -0.4], [-1 + 1.2 * i, 64, -0.4], [-1.4 + 1.4 * i, 72, 0], [-5 + 5 * i, 84, 4]]} t={t * 0.4 + i * 3} cam={cam} b={borne((a - 0.3 - 0.15 * i) * 0.45)} large={2} large2={4.5} libre={0.10} force={0.6} teinte={VAPEUR} graine={i} />)); break;
		case 'evap': n = [PLEIN - 0.4 - 1.4 * a, PLEIN - 0.4 - 1.4 * a]; E.push(...[0, 1, 2].map((i) => <Volute key={i} pts={[[-1.6 + 1.6 * i, PLEIN - 1, -0.4], [-1 + 1.4 * i, 64, -0.4], [-1.4 + 1.4 * i, 72, 0], [-6 + 6 * i, 84, 4], [-4 + 5 * i, 100, 8]]} t={t * 0.45 + i * 3} cam={cam} b={borne(0.35 + a * 0.6)} large={1.8} large2={5} libre={0.10} force={0.55} teinte={VAPEUR} graine={i} />)); break;
		case 'disparait': { const m = doux(borne((a) / 1.55)) * 0.55 + 0.20 * doux((t - S.goutte) / 0.2) + 0.25 * doux((t - S.goutte2 + 0.05) / 0.3), y = PLEIN - 2 - (PLEIN - 2 - OUVERT - 0.9) * m; n = [y, y]; ag = 0.05; E.push(...[0, 1].map((i) => <Volute key={i} pts={[[-1 + 2 * i, y, -0.4], [0.5 * i, y + 7, -0.4], [-0.6 + i, 72, 0], [-5 + 10 * i, 92, 6]]} t={t * 0.6 + i * 3} cam={cam} large={1.8} large2={5} libre={0.08} force={0.45 * goutte} teinte={VAPEUR} graine={i} />)); break; }
		case 'porte': { const y = OUVERT + 0.9 - 1.5 * doux(a / 0.4), u = (a - 0.28) / 0.95; n = [y, y]; ag = 0.05 + 0.25 * borne(u * 4); E.push(gaz('g', T.sol + 25, 0, a < 0.28 ? 0.36 : 0.36 + 0.64 * doux(u) + (u >= 1 ? 1 : 0))); break; }
		case 'revient': { const v = doux((a - 0.2) / 0.85); n = [FOND + 1.4 + (PLEIN - FOND - 1.4) * v, FOND + 1.4 + (PLEIN - FOND - 1.4) * v]; ag = 0.8; ec = 0.5 * doux((a - 0.9) / 0.2); E.push(<Filet key="f" T={X} t={t} b={(a - 0.02) * 220} r={1.5} niveau={n[1]} />, <Volute key="g" droit pts={dansTuyau(X, T.fin, T.bas + 6)} t={-t} cam={cam} b={1 - doux((a - 0.15) / 0.6)} large={5.6} force={0.9} />); break; }
		case 'grosse': case 'coup': { n = [PLEIN, PLEIN]; const y = E1 + 14 - Math.max(0, 185 * a + 30 * a * a); if (nom === 'coup') E.push(<Filet key="m" T={CO} t={t} a={E1 + 14 - y - 120} b={E1 + 14 - y} r={5.8} mousse={1} vite={150} />); break; }
		case 'ajoute': n = [PLEIN, PLEIN]; break;
	}
	return <group position-z={24}>
		<group position-y={-150 * chute}><Tuyau T={X} s1={sol} m={R.chrome2} dedans={R.pvcD} tranche={R.tranche} /><Tuyau T={X} s0={sol} m={R.pvc} dedans={R.pvcD} tranche={R.pvcT} /></group>
		{n ? <Bouchon T={X} t={t} g={n[0]} d={n[1]} eclat={ec} agite={ag} /> : null}{E}
	</group>;
};
const NEZ: V3 = [-86, 152, 160];
const Scene: React.FC<{res: Tex7; t: number; S: Zs; P: Plan7[]; cam: THREE.PerspectiveCamera}> = ({res, t, S, P, cam}) => {
	const R = useBain(res.bain); let i = P.length - 1; while (i > 0 && t < P[i].debut) i--; const {nom, lieu, debut} = P[i], a = t - debut, H = heros(nom, a, t, S), tex = res.bain;
	const obj = useMemo(() => ({cruche: poser(tex.objets.cruche), plante: poser(tex.objets.plante), panier: poser(tex.objets.panier), fc: R.faience(200, 100, 0, 20), fb: R.mat(tex.brique, 1.6, 0.8, [1.15, 1.1, 1.05])}), []);
	const cam10 = useMemo(() => new THREE.PerspectiveCamera(), []); cam10.position.copy(cam.position).multiplyScalar(10);
	if (lieu === 'toit') return <><Ciel t={t} tex={res.ciel} /><Lumiere centre={[0, 0, 0]} rayon={60} /><directionalLight color={new THREE.Color(1, 0.94, 0.85)} intensity={1.7} position={[nom === 'toit' ? 25 : -14, 14, 26]} /><Toit R={R} tex={tex} sort={nom === 'toit' ? rebond((a + 0.05) / 0.6) : 1} />
		<group scale={0.1}>{(nom === 'toit' ? [0, 1] : [0, 1, 2, 3]).map((k) => { const g = k * 1.7 + 0.5; return <Volute key={k} pts={[[150 * Math.cos(g), 210 + 20 * k, 90 * Math.sin(g)], [70 * Math.cos(g + 0.7), 165, 40 * Math.sin(g + 0.7)], [14 * Math.cos(g + 1.2), 125, 10 * Math.sin(g + 1.2)], [1, 98, 0], [0, 84, 0]]} t={t + k * 2} cam={cam10} a={0} b={nom === 'toit' ? borne((a - 0.5 - 0.1 * k) * 1.6) : borne(0.4 + a * 1.6)} large={26} large2={9} force={0.62} libre={0.5} teinte={AIR} graine={k} vite={1.6} />; })}{[0, 1, 2].map((k) => { const g = k * 2.1 + 0.2; return <Fleches key={k} pts={[[120 * Math.cos(g), 190 + 12 * k, 40 * Math.sin(g) + 20], [60 * Math.cos(g), 160, 22 * Math.sin(g) + 18], [14 * Math.cos(g), 126, 8], [0, 104, 2], [0, 88, 0]]} t={t + k * 0.21} n={2} b={nom === 'toit' ? borne((a - 0.45) * 1.8) : 1} taille={7} vite={0.7} />; })}</group></>;
	if (lieu === 'evier' || lieu === 'buanderie') { const v = lieu === 'buanderie', eau = v ? 0 : 10; return <><color attach="background" args={['#c9cfc8']} /><Jour R={R} centre={[0, 10, 0]} rayon={130} force={0.8} env={0.6} />
		<Evier R={R} t={t} eau={eau} ouvert={v ? doux((a - 0.25) / 0.3) : 0} vieux={v} fond={v ? obj.fb : obj.fc} />{v ? <><group position={[-52, 17, -16]} scale={70}><primitive object={obj.panier} /></group><group position={[46, 17, -14]} scale={95}><primitive object={obj.cruche} /></group></> : <><group position={[-44, 17, -14]} scale={70}><primitive object={obj.plante} /></group><group position={[46, 17, -12]} scale={90} rotation-y={1}><primitive object={obj.cruche} /></group></>}
		{v ? null : [-0.75, -0.45, -0.24, -0.08, 0.10, 0.26].map((d, k) => { const u = t - S.bulle - d + 0.12; if (u < 0 || u > 0.72) return null; const m = borne(u / 0.36), r = 1.5 + 0.9 * Math.abs(Math.sin(k * 2.3 + 1)), h = u > 0.36, e = h ? doux((u - 0.36) / 0.1) : 0; return <Bulle key={k} p={[1.2 * Math.sin(k * 3) + 0.8 * Math.sin(t * 14 + k), h ? eau + 0.5 : 0.5 + (eau - r) * m, 1.2 * Math.cos(k * 2)]} r={r * (0.7 + 0.3 * m) * (1 + 0.6 * e)} e={[1, h ? 0.62 : 1.05, 1]} />; })}</>; }
	const coupe = lieu !== 'bain', maison = lieu === 'maison', robinet = nom === 'descend' ? 1 - doux((t - S.remonte + 0.15) / 0.1) : nom === 'coule' ? 1 - doux((t - S.reste1 + 0.5) / 0.2) : nom === 'bouchon' ? doux((a - 0.35) / 0.15) : ['couler', 'minute'].includes(nom) ? ouvre(t, S) : nom === 'lavabo' || nom === 'revient' ? 1 : 0;
	const heure = nom === 'pars' ? -0.75 + 1.5 * ((a * 0.95) % 1) : nom === 'personne' ? -0.5 + 0.8 * a : nom === 'disparait' ? -0.6 + 0.5 * a : 0;
	const jour = nom === 'pars' ? 2 + 15 * doux(a / 1.25) + 1.5 * a : 24.6, nez = H ? visage(H.position, H.tour, H.pose, [0, -4.2, -9.8]) : NEZ, porte = ['entree', 'nez', 'va', 'reste', 'appelle', 'bienvenue'].includes(nom) ? 1 : 0;
	return <>
		<color attach="background" args={['#b9c2ba']} /><Jour R={R} heure={heure} centre={maison ? [10, nom === 'ajoute' ? 330 : 150, 60] : [0, 70, 80]} rayon={maison ? 330 : 230} env={coupe ? 0.56 : 0.5} />
		{coupe ? <><directionalLight color={new THREE.Color(1, 0.97, 0.90)} intensity={1.1} position={[-120, 160, 320]} />{maison ? <pointLight position={[-20, E1 + 170, 160]} intensity={42000} decay={2} color={new THREE.Color(1, 0.93, 0.82)} /> : null}</> : null}
		<SalleDeBain R={R} tex={tex} t={t} coupe={coupe} porte={porte} robinet={robinet} flotte={nom === 'lavabo' ? 0.5 : 0} douche={nom === 'douche'} horloge={nom === 'minute' ? borne(a / (S.lavabo - 0.35 - S.minute)) : 0.12} plafond={!maison} cal={<Calendrier R={R} p={[-104, 148, 1.4]} s={1} jour={jour} vole={nom === 'pars'} />} />
		{coupe ? <><Coupe nom={nom} a={a} t={t} S={S} R={R} cam={cam} /><Colonne R={R} pose={nom === 'ajoute' ? borne((t - S.ajoute - 0.15) / 1.35) * 3 : nom === 'air' ? 3 : 0} /></> : <><group position-z={24}><Tuyau T={TU} s1={TU.sol + 1} coupe={false} m={R.chrome} /></group><mesh material={R.noir} position={[0, 72.3, 24]} rotation-x={-Math.PI / 2}><circleGeometry args={[2.9, 32]} /></mesh></>}
		{maison ? <><Etage R={R} tex={tex} /><Chasse p={[34, E1 + 30 - 5 * doux((a - 0.2) / 1.2), 42]} t={t} k={nom === 'grosse' ? 0.25 + 0.75 * doux(a / 0.35) : 0.6} /></> : null}
		{H ? <Heros res={res} R={R} c={H} /> : null}
		{/* odeur */}
		{nom === 'entree' || nom === 'nez' ? <>{[0, 1, 2].map((k) => <Volute key={k} pts={[[-2 + 8 * k, 78, 40 + 10 * k], [-20, 96 + 10 * k, 96], [-46, 128 + 8 * k, 146 + 6 * k], [-74, 148 + 2 * k, 166 - 3 * k], [nez[0] + 2, nez[1] + 0.8 * k - 0.6, nez[2] + 2 - 2 * k], [nez[0] - 6, nez[1] + 5 + 3 * k, nez[2] - 13 - 2 * k], [-122, 178 + 6 * k, 138]]} t={t + k * 2} cam={cam} b={borne(0.52 + t * 0.34 - 0.05 * k)} large={nom === 'nez' ? 7 : 12} large2={7} force={nom === 'nez' ? 0.55 : 0.8} libre={0.35} graine={k} />)}{nom === 'entree' ? <Nappe t={t} cam={cam} c={[-30, 62, 120]} d={[50, 26, 40]} n={7} taille={34} force={0.32} /> : null}</> : null}
		{nom === 'remonte' ? <group>{[0, 1, 2].map((k) => <Volute key={k} pts={[[0, 73, 24], [-1 + k, 84, 26], [-6 + 5 * k, 100, 30], [-12 + 11 * k, 122, 36], [-6 + 6 * k, 150, 40]]} t={t + k} cam={cam} b={borne((a - 0.72 - 0.05 * k) * 1.4)} large={5} large2={15} force={0.85} libre={0.35} graine={k} />)}</group> : null}
		{nom === 'nez2' ? [0, 1, 2].map((k) => <Volute key={k} pts={[[0, 78, 25], [-4 + 5 * k, 104, 32], [-7 + 6 * k, 128, 42], [nez[0] - 1.4 + 1.4 * k, nez[1] - 2, nez[2] - 1.5], [nez[0] - 9 + 9 * k, nez[1] + 9, nez[2] - 3], [-20 + 20 * k, 178, 66]]} t={t + k * 1.7} cam={cam} b={borne(0.35 + a * 0.8)} large={5} large2={7} force={0.6} libre={0.14} graine={k + 4} />) : null}
		{nom === 'porte' ? [0, 1, 2].map((k) => <Volute key={k} pts={[[0, 73, 24], [-1 + k, 82, 26], [-5 + 5 * k, 96, 30], [-10 + 10 * k, 116, 34]]} t={t + k} cam={cam} b={borne((a - 1.05) * 2)} large={5} large2={14} force={0.85} libre={0.3} graine={k} />) : null}
		{nom === 'bienvenue' ? <>{[0, 1, 2, 3, 4].map((k) => <Volute key={k} pts={[[0, 80, 26], [-6 + 4 * k, 98, 34], [-30 + 16 * k, 116 + 6 * k, 60], [-62 + 26 * k, 108 + 14 * k, 96 + 5 * k], [-100 + 38 * k, 140 + 12 * k, 120]]} t={t + k * 1.3} cam={cam} b={borne(0.35 + a * 0.9)} large={8} large2={38} force={0.85} libre={0.5} graine={k} />)}<Nappe t={t} cam={cam} c={[-20, 70, 70]} d={[90 * doux(0.45 + a * 0.6), 55, 50]} n={22} taille={44} force={0.62 * doux(0.35 + a * 0.8)} /></> : null}
		{nom === 'rentrant' ? <Nappe t={t} cam={cam} c={[-50, 60, 60]} d={[80, 45, 30]} n={10} taille={40} force={0.30} /> : null}
		{nom === 'reste' ? <Volute pts={[[-128, 134, 122], [-112, 146, 140], [-92, 150, 168], [-74, 150, 176], [-52, 160, 172]]} t={t} cam={cam} b={borne(0.1 + a * 0.75)} a={borne(a * 0.75 - 0.35)} large={3} large2={6} force={0.75} libre={0.12} /> : null}
		{nom === 'personne' ? <Araignee R={R} t={t} p={[0.4, 100.6, 23]} l={2 + 11 * doux(a / 1.0) + 0.4 * Math.sin(t * 3)} /> : null}
		{nom === 'douche' ? new Array(34).fill(0).map((_, k) => { const r = 10.5 * Math.sqrt((k + 0.5) / 34), g = k * 2.39996; return <Jet key={k} p={[106 + r * Math.cos(g), 206, 190 + r * Math.sin(g)]} l={Math.min(200, 900 * Math.max(0, a - 0.03))} t={t + k} r={0.34} />; }) : null}
	</>;
};
export const Episode7: React.FC<{images?: number[]; langue?: keyof typeof VERSIONS7}> = ({images, langue = 'fr'}) => {
	const res = useEp7(), im = useCurrentFrame(), {width, height, fps} = useVideoConfig();
	const V = VERSIONS7[langue], {S, P, groupes} = useMemo(() => { const S = instants(V); return {S, P: plans(S), groupes: grouper(V.mots)}; }, [V]);
	const attente = useMemo(() => delayRender('dessin', {timeoutInMilliseconds: 180000}), [im]);
	const t = (images ? images[im] : im) / fps, v = vueA(P, t, V.duree), cam = objetCamera(v, width / height);
	const E = [{texte: V.textes.siphon, debut: S.siphon - 0.05, fin: S.coude - 0.14, x: 330, y: 480, vise: [6, 39.5, 24] as V3, taille: 92}, {texte: V.textes.ventil, debut: S.ventil + 0.15, fin: S.glou - 0.14, x: 290, y: 1010, vise: [-0.5, 7.9, 0.5] as V3, taille: 92}, {texte: V.textes.minute, debut: S.minute + 0.1, fin: S.lavabo - 0.44, x: 540, y: 400, vise: [-60, 187, 3] as V3, taille: 104}];
	return (
		<AbsoluteFill style={{background: '#b9c2ba'}}>
			{res ? <ThreeCanvas frameloop="never" width={width} height={height} dpr={1} gl={{antialias: false, preserveDrawingBuffer: true}} shadows>
				<Cadrage c={cam} /><Scene res={res} t={t} S={S} P={P} cam={cam} /><Rendu nettete={v.nettete} flou={v.flou} mouvement={v.mouvement} dirMouvement={v.dir} /><Dessin attente={attente} largeur={width} />
			</ThreeCanvas> : null}
			{E.filter((q) => t >= q.debut && t < q.fin).map((q) => { const p = projeter(cam, q.vise); return <Etiquette key={q.texte} texte={q.texte} x={q.x} y={q.y} px={p.x} py={p.y} age={t - q.debut} taille={q.taille} />; })}
			{t >= S.droit ? <SousTitres groupes={groupes} t={t} /> : null}
			{t >= S.croix && t < S.plie - 0.10 ? <Croix age={t - S.croix} /> : null}
			<Question lignes={V.question} t={t} fin={S.droit} haut={130} />
		</AbsoluteFill>
	);
};
