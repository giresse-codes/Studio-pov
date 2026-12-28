import {ThreeCanvas} from '@remotion/three';
import {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import {objetCamera, projeter, vueA} from '../../camera/camera';
import {Cadrage, Dessin} from '../../camera/Dessin';
import {Buses, Cabine, Siege, Tronc, useMatCabine} from '../../lieux/Cabine';
import {CielAltitude, MerDeNuages, Soleil5} from '../../monde/Altitude';
import {Rendu} from '../../monde/Rendu';
import {Avion} from '../../objets/Avion';
import {BordTrou, Eclats, Etoile, Fissure, Fleche, Givre, Grains, matHublot, Meche, Mur, RT, TROU, Vitre, VITRES, type V3} from '../../objets/Hublot';
import {ECH_CM, Main} from '../../objets/Mains';
import {Perso4} from '../../objets/Perso4';
import {Croix} from '../../ui/Croix';
import {Etiquette} from '../../ui/Etiquette';
import {Question} from '../../ui/Question';
import {grouper, SousTitres} from '../../ui/SousTitres';
import {useEp5, type Tex5} from './ressources';
import {borne, corps, doux, heros, plans, rampe, type Corps5, type Plan5} from './scenes';
import {instants, VERSIONS5, type Cle} from './versions';

type Zs = Record<Cle, number>;
const PEAU: V3 = [0.265, 0.125, 0.068], CX: [number, number] = [2.5, 3.5];
const alea = (n: number) => { const x = Math.sin(n * 91.7 + 3.1) * 24634.6345; return x - Math.floor(x); };
const Perso: React.FC<{res: Tex5; c: Corps5}> = ({res, c}) => { const v = c.tete.startsWith('voisin'); return <group position={c.position} rotation-y={c.tour}><Perso4 key={c.tete} geo={v ? res.voisin : res.heros} tete={res.tetes[c.tete]} pose={c.pose} regard={c.regard} {...(v ? {iris: [0.05, 0.12, 0.16] as V3, lunettes: true, poils: [[0.10, 0.098, 0.092], [0.60, 0.58, 0.54]] as [V3, V3]} : {iris: [0.055, 0.024, 0.010] as V3, poils: [[0.006, 0.005, 0.004], [0.045, 0.034, 0.027]] as [V3, V3]})} /></group>; };
/** Air de la cabine : des grains qui flottent et viennent buter sur la vitre (`mur`). */
const air = (t: number, n: number, mur: number, prof = 46, h = 21): V3[] => new Array(n).fill(0).map((_, i) => { const u = (alea(i) + t * (0.35 + 0.3 * alea(i + 50))) % 1, e = 1 - Math.abs(2 * u - 1); return [-1 - 26 * alea(i + 9), (alea(i + 17) - 0.5) * 2 * h * (1 - 0.18 * e) + Math.sin(t * 2 + i) * 0.5, mur + 0.6 + prof * (1 - e) * (0.3 + 0.7 * alea(i + 31))]; });
/** Filet d'air qui passe par le trou, de la cabine vers dehors (`sens` 1) ou l'inverse. */
const filet = (t: number, n: number, z0: number, z1: number, v: number, sens = 1, large = 5): V3[] => new Array(n).fill(0).map((_, i) => { const u = (alea(i + 3) + t * v) % 1, s = sens > 0 ? u : 1 - u, z = z0 + (z1 - z0) * s, d = Math.max(0, Math.abs(z - TROU[2]) - 0.5), r = Math.min(large, 0.16 + d * 0.42) * Math.sqrt(alea(i + 40)), a = alea(i + 60) * 6.283 + d * 0.5; return [r * Math.cos(a), TROU[1] + r * Math.sin(a) * 0.8 + 0.12 * d * d * (d < 6 ? 0.35 : 0), z]; });
const Fleches: React.FC<{z: number; k: (i: number) => number; sens?: number; taille?: number; ys?: number[]; vert?: boolean; x?: number}> = ({z, k, sens = 1, taille = 1, ys = [-13.5, -6.75, 0, 6.75, 13.5], vert, x = -1.2}) => <>{ys.map((y, i) => <Fleche key={y} p={[x, y, z]} k={k(i)} sens={sens} taille={taille} vert={vert} />)}</>;
const pousse = (t: number, z: number, amp = 1.2) => z + amp * (0.5 + 0.5 * Math.sin(t * 7));

const Coupe: React.FC<{nom: string; a: number; t: number; S: Zs; res: Tex5}> = ({nom, a, t, S, res}) => {
	const vib = (f = 1) => 0.10 * f * Math.sin(t * 61) + 0.06 * f * Math.sin(t * 97), up = (i: number, d = 0.1) => { const q = rampe(a, d + i * 0.07, 0.22); return q < 1 ? 1.12 * doux(q) : 1; };
	const arrive = (s: number): V3 => { const q = rampe(t, s, 0.34), r = t - s - 0.34; return [0, 0, (1 - q) ** 2 * 75 + (r > 0 ? 1.1 * Math.exp(-r * 11) * Math.abs(Math.sin(r * 22)) : 0)]; };
	switch (nom) {
		case 'simple': { const v = Math.max(0, t - S.simple - 1.7); return <><Vitre k={2} demi teinte={0.75 * doux(v / 0.6)} bombe={0} /><Fleches z={pousse(t, VITRES[2].z1)} k={(i) => up(i, 1.35)} taille={1.15} /><Grains pts={air(t, 90, -8.2)} r={0.32} /></>; }
		case 'pousse': return <><Vitre k={2} demi teinte={0.6 + 0.4 * doux(a)} bombe={0.35 * doux(a) + 0.08 * Math.sin(t * 7)} /><Fleches z={pousse(t, VITRES[2].z1, 1.8)} k={() => 1} taille={1.15 + 0.35 * doux(a / 1.6)} /><Grains pts={air(t, 260, -8.2)} r={0.34} /></>;
		case 'trois': return <>{([[2, 0.10], [1, 0.40], [0, 0.70]] as const).map(([k, d]) => t > S.trois + d - 0.02 ? <Vitre key={k} k={k} demi trou={false} decal={arrive(S.trois + d)} /> : null)}</>;
		case 'dehors': return <><Vitre k={0} demi alpha={0.7} /><Vitre k={1} demi alpha={0.7} /><Vitre k={2} demi teinte={doux(a / 0.35)} bombe={0.06 * Math.sin(t * 7)} /><Fleches z={pousse(t, VITRES[2].z1, 0.8)} k={(i) => up(i)} taille={0.52} ys={[-14, -9.3, -4.7, 0, 4.7, 9.3, 14]} /></>;
		case 'milieu': { const j = 0.9 * Math.exp(-a * 3) * Math.sin(a * 24); return <><Vitre k={0} demi alpha={0.45} /><Vitre k={2} demi alpha={0.45} /><Vitre k={1} demi teinte={-0.32 * doux(a / 0.4)} decal={[2.4 * doux((a - 0.2) / 0.35) * (1 - doux((a - 1.5) / 0.35)), 0, j]} /></>; }
		case 'touches': { const q = a - 0.42, z = q < 0 ? 16 * (1 - doux(a / 0.42)) : 0.5 * Math.max(0, Math.sin(q * 10)) * (q < 0.95 ? 1 : 0); return <><Vitre k={2} demi teinte={-0.3 * doux((a - 1.0) / 0.4)} /><Vitre k={1} demi teinte={-0.3 * doux((a - 1.0) / 0.4)} /><Vitre k={0} demi alpha={1.5} decal={[0, 0, -0.10 * Math.exp(-Math.max(0, q) * 9) * (q > 0 ? 1 : 0)]} /><group scale={1.25}><Main geo={res.main} contact={[-1.2 / 1.25, 1 / 1.25, (0.42 + z) / 1.25]} angle={1.42} cap={-0.25} teint={PEAU} /></group></>; }
		case 'ensemble': case 'fatiguent': { const f = nom === 'fatiguent' ? 1.6 : 0.7 + 0.6 * a; return <><Vitre k={0} demi alpha={0.45} />{[1, 2].map((k) => <Vitre key={k} k={k} demi teinte={0.85 + 0.15 * Math.sin(t * 9)} decal={[0, vib(f) * 0.6, vib(f)]} />)}
			<Fleches z={pousse(t, VITRES[1].z1, 1)} k={(i) => nom === 'fatiguent' ? 1 : up(i)} taille={0.62} ys={[-14, -7, 0, 7, 14]} /><Fleches z={pousse(t, VITRES[2].z1 + 0.05, 0.4)} k={(i) => nom === 'fatiguent' ? 1 : up(i, 0.3)} taille={0.30} ys={[-10.5, -3.5, 3.5, 10.5]} />
			{nom === 'fatiguent' ? [1, 2].map((k) => <Fissure key={k} k={k} c={[-0.4, k === 1 ? 5 : 0]} u={0.08 + 0.4 * doux(a / 1.1)} graine={k * 4} anneaux={false} demi />) : null}</>; }
		case 'fatiguee': { const q = doux((a - 0.3) / 0.8); return <><Vitre k={1} demi teinte={0.9 - 0.25 * q} decal={[0, -0.4 * q + vib(0.5), -0.6 * q]} /><Fissure k={1} c={[-3, 4]} u={0.10 + 0.55 * q} graine={9} demi decal={[0, -0.4 * q, -0.6 * q]} /><Fissure k={1} c={[-6, -9]} u={0.35 * q} graine={5} demi decal={[0, -0.4 * q, -0.6 * q]} /><Vitre k={2} demi alpha={0.35} /></>; }
		case 'pression': { const g = doux(a / 0.8); return <><Vitre k={0} demi alpha={0.35} /><Vitre k={1} demi trou teinte={0.8 * (1 - g)} /><Vitre k={2} demi teinte={0.35 + 0.5 * g} /><Fleches z={VITRES[1].z1 + 0.25 + 0.3 * Math.sin(t * 5)} k={() => 1} taille={0.5} ys={[-7.5, -2.5, 2.5, 7.5]} /><Fleches z={VITRES[1].z0 - 0.25 - 0.3 * Math.sin(t * 5)} sens={-1} k={(i) => doux((a - 0.2 - i * 0.1) / 0.3)} taille={0.31} ys={[-7.5, -2.5, 2.5, 7.5]} /><Grains pts={filet(t, 80, 6, -8, 0.7)} r={0.13} /><Grains pts={air(t, 40, -8.2, 3.2, 17)} r={0.13} /></>; }
		case 'repose': return <><Vitre k={0} demi alpha={0.35} /><Vitre k={2} demi teinte={0.7} /><Vitre k={1} demi trou teinte={-doux(a / 0.35)} decal={[0, 0.25 * Math.sin(a * 3), 0]} /></>;
		case 'enfuir': return <><Vitre k={1} demi trou /><Eclats k={2} c={[-7, -7]} age={0.9} graine={6} garde={0.3} demi /><Grains pts={air(t, 90, -4, 14, 19)} r={0.15} /><Grains pts={filet(t, 170, 10, -26, 1.1, 1, 6)} r={0.12} etire={[1, 1, 3.2]} couleur="#ffd2a0" /></>;
		case 'relais': { const q = doux((t - S.prend + 0.1) / 0.3); return <><Vitre k={0} demi alpha={0.35} /><Eclats k={2} c={[-7, 3]} age={0.8} graine={6} garde={0.2} demi /><Vitre k={1} demi trou teinte={t < S.prend - 0.1 ? -0.8 * (1 - doux(a / 1.6)) - 0.2 : q} bombe={0.18 * q + 0.35 * Math.exp(-Math.max(0, t - S.prend) * 7) * Math.sin(Math.max(0, t - S.prend) * 30)} /><Fleches z={pousse(t, VITRES[1].z1, 0.8)} k={(i) => up(i, 0.9)} taille={0.8} /><Grains pts={filet(t, 40, 5, -22, 1.2, 1, 2.2)} r={0.10} etire={[1, 1, 3]} couleur="#ffd2a0" /></>; }
		case 'humidite': { const q = a / 1.9; return <><Vitre k={1} demi /><Vitre k={2} demi /><Grains pts={new Array(230).fill(0).map((_, i): V3 => { const z = -5.2 - 2.7 * alea(i + 2) + 0.25 * Math.sin(t * 1.3 + i), b = alea(i) < q ? -8.05 : z; return [-0.2 - 13 * alea(i + 5) ** 1.4, (alea(i + 8) - 0.5) * 34 + 0.5 * Math.sin(t * 0.9 + i * 2), z + (b - z) * doux(q * 1.4)]; })} r={0.15} couleur="#e6f3ff" alpha={0.8} /></>; }
		case 'echappe': return <><Vitre k={1} demi trou /><Vitre k={2} demi /><Vitre k={0} demi alpha={0.4} /><Grains pts={filet(t, 260, 0.4 + 5, -8, 0.8, -1, 3.4)} r={0.13} couleur="#e6f3ff" alpha={0.75} /></>;
		case 'derriere': { const tape = 0.5 * Math.max(0, Math.sin(a * 9)) * (a < 1.05 ? 1 : 0); return <><Vitre k={0} demi /><Vitre k={1} demi trou /><Vitre k={2} demi /><Etoile tex={res.etoile} u={1} taille={3} /><group scale={1.25}><Main geo={res.main} contact={[-0.9 / 1.25, -13.4 / 1.25, (0.42 + tape) / 1.25]} angle={1.42} cap={-0.25} teint={PEAU} /></group></>; }
		default: return null;
	}
};
/** Vue de l'air : hublot entier. */
const Dehors: React.FC<{nom: string; a: number; t: number; S: Zs; res: Tex5}> = ({nom, a, t, S, res}) => {
	switch (nom) {
		case 'sortir': return <><Vitre k={2} teinte={1} bombe={0.5 * doux(a / 1.2) + 0.12 * Math.sin(t * 40) * borne(a)} />{[[-6, 8], [6, 8], [0, 0], [-6, -8], [6, -8]].map(([x, y], i) => <Fleche key={i} p={[x, y, -12.5 - 1.5 * Math.sin(t * 7 + i) - 2 * borne(a)]} k={doux((a - 0.05 * i) / 0.25)} taille={0.75} />)}</>;
		case 'fissure': { const e = t - S.rien; return <>{e < 0 ? <><Vitre k={2} teinte={1 - 0.7 * doux((t - S.fissure) / 0.6)} bombe={0.4} /><Fissure k={2} c={CX} u={1.15 * (0.12 + 0.88 * doux((a - 0.15) / 1.0)) * (a > 0.12 ? 1 : 0)} graine={2} decal={[0, 0, -0.4]} /></> : <Eclats k={2} c={CX} age={e} graine={2} />}
			{e > -0.1 ? [[-7, 9], [7, 9], [0, 2], [-7, -6], [7, -6]].map(([x, y], i) => <Fleche key={i} p={[x, y, -13 - 26 * ((e * 0.9 + i * 0.13) % 1)]} k={borne(e * 5)} taille={0.8} />) : null}</>; }
		case 'front': { const s = 1 + 0.18 * Math.sin(a * 3.2); return <><Vitre k={2} alpha={0.16} /><Vitre k={1} trou alpha={0.16} /><Vitre k={0} alpha={0.2} /><mesh position={[1.2, -6.2, -0.1]} scale={[5.0 * s, 3.6 * s, 1]} renderOrder={4}><circleGeometry args={[1, 48]} /><shaderMaterial transparent depthWrite={false} side={THREE.DoubleSide} vertexShader="varying vec2 p; void main(){ p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }" fragmentShader="varying vec2 p; void main(){ gl_FragColor=vec4(.75,.80,.86,.55*smoothstep(1.,.25,length(p))); }" /></mesh></>; }
		case 'lache': { const e = t - S.casse; return <><Vitre k={0} alpha={0.5} /><Vitre k={1} trou teinte={-0.5} />{e < 0.35 ? <><Vitre k={2} teinte={0.5 * (1 - borne(e * 3))} /><Fissure k={2} c={CX} u={1.15 * doux((e + 0.05) / 0.35)} graine={6} /></> : <Eclats k={2} c={CX} age={(e - 0.35) * 0.6} graine={6} garde={0.35} />}</>; }
		case 'toucher': return <><Vitre k={0} alpha={0.25} /><Vitre k={1} trou alpha={0.3} /><BordTrou /><Etoile tex={res.etoile} u={1} taille={2.2} /><group scale={1.25}><Main geo={res.main} contact={[0.1 / 1.25, -13.9 / 1.25, (0.42 + 0.8 * Math.max(0, Math.sin(a * 11)) * (a < 0.95 ? 1 : 0)) / 1.25]} angle={1.42} cap={-0.2} teint={PEAU} /></group><pointLight position={[-3, -9, -3]} color="#fff1dc" intensity={60} distance={30} decay={2} /></>;
		case 'souci': return <><Vitre k={0} alpha={0.4} /><Vitre k={1} trou alpha={0.6} /><Vitre k={2} /><Givre tex={res.givre} u={0.12 + 0.24 * doux(a / 3)} z={VITRES[2].z0 - 0.04} off={1.6} /></>;
		default: return null;
	}
};
const Dedans: React.FC<{nom: string; a: number; t: number; S: Zs; res: Tex5}> = ({nom, a, t, res, S}) => {
	const etoile = ['glace', 'fin', 'nuages', 'bas', 'toucher'].includes(nom), g = nom === 'givre' ? 0.10 + 0.95 * rampe(a, 0, 1.45) : nom === 'aussi' ? 1.0 - 0.98 * doux(a / 1.05) : 0;
	return <><Vitre k={2} /><Vitre k={1} trou /><Vitre k={0} />{etoile ? <Etoile tex={res.etoile} u={1} /> : null}{g > 0 ? <Givre tex={res.givre} u={g} z={-7.9} off={1.4} /> : null}
		{g < 0.9 ? <BordTrou /> : null}{nom === 'aussi' ? <Grains pts={filet(t, 90, 7, -7.8, 0.9, -1, 3)} r={0.12} couleur="#eef6ff" alpha={0.6} /> : null}
		{void S}</>;
};
const Macro: React.FC<{nom: string; a: number; t: number; S: Zs; res: Tex5}> = ({nom, a, t, S, res}) => {
	if (nom === 'perce') { const fin = S.trou + 0.12, q = rampe(t, S.perce + 0.25, fin - S.perce - 0.25), z = -3.6 + 1.9 * (1 - rampe(a, 0, 0.35)) - 1.7 * q ** 1.3 + (t > fin + 0.15 ? 9 * doux((t - fin - 0.15) / 0.6) : 0), perce = q > 0.5, dedans = z < -4.0;
		return <><Vitre k={2} /><Vitre k={1} trou={perce} alpha={1.5} teinte={0.4} />{perce ? <BordTrou /> : null}<group position={[0, TROU[1], z]}><Meche angle={-t * 55} /></group>{dedans || t > fin - 0.3 ? <Grains pts={new Array(70).fill(0).map((_, i): V3 => { const s = S.perce + 0.5 + alea(i) * 0.9, u = t - s; if (u < 0 || s > fin) return [0, -90, 0]; const w = alea(i + 4) * 6.28, v = 1.5 + 3 * alea(i + 8); return [v * Math.cos(w) * u, TROU[1] + v * Math.sin(w) * u + 1.2 * u - 7 * u * u, -3.8 + 3.6 * u * alea(i + 12)]; })} r={0.055} couleur="#eaf7fb" alpha={0.95} etire={[1.6, 0.7, 1]} /> : null}</>; }
	return <><Vitre k={2} />{nom === 'oui' ? null : null}<Vitre k={1} trou alpha={nom === 'oui' ? 2 : 1.2} teinte={nom === 'oui' ? -0.25 : 0} /><BordTrou />{nom === 'rien2' ? <Etoile tex={res.etoile} u={1} taille={2.3} /> : null}
		{nom === 'passe' ? <Grains pts={filet(t, 330, 5, -26, 0.75, 1, 4).filter((q) => q[2] < 3 - 10 * borne(a / (S.pression - S.passe)) - 1.6)} r={0.02} etire={[1, 1, 7]} couleur="#ffd9ad" /> : null}{nom === 'oui' ? <Grains pts={filet(t, 130, 1.5, -12, 1.0, 1, 0.9)} r={0.045} etire={[1, 1, 5]} couleur="#ffd2a0" /> : null}</>;
};
const Ballon: React.FC<{a: number; p: V3}> = ({a, p}) => { // il gonfle devant la bouche du passager, vers -x
	const g = useMemo(() => { const f: [number, number][] = new Array(60).fill(0).map((_, i) => { const u = i / 59, s = Math.PI * (0.045 + 0.955 * u); return [Math.sin(s) * (0.80 + 0.20 * u), 1.08 - 1.08 * Math.cos(s)]; }); return new THREE.LatheGeometry([[0.055, -0.16], [0.085, -0.15], [0.06, -0.08], [0.05, 0], ...f].map(([x, y]) => new THREE.Vector2(x, y)), 72); }, []);
	const s = 2.8 + 6.4 * doux(a / 0.95) + 0.25 * Math.sin(a * 22) * borne(1 - a); return <mesh geometry={g} position={p} rotation={[0, 0, Math.PI / 2 + 0.12]} scale={s} castShadow><meshPhysicalMaterial color={new THREE.Color(0.80, 0.03, 0.035)} roughness={0.16} clearcoat={1} clearcoatRoughness={0.05} sheen={0.4} sheenColor="#ff8a70" side={THREE.DoubleSide} emissive={new THREE.Color(0.10, 0.004, 0.004)} /></mesh>;
};
const Section: React.FC<{a: number; t: number}> = ({a, t}) => <>
	{new Array(12).fill(0).map((_, i) => { const w = (i / 12) * Math.PI * 2 + 0.26, r = 158 + 9 * Math.sin(t * 8) + 8 * doux(a), k = doux((a - 0.25 - 0.03 * i) / 0.3); return <group key={i} position={[4, -22 + r * Math.sin(w), 185 + r * Math.cos(w)]} rotation-x={-w}><Fleche p={[0, 0, 0]} sens={-1} k={k} taille={3.4} /></group>; })}
	<Grains pts={new Array(620).fill(0).map((_, i): V3 => { const w = alea(i) * 6.283 + 0.3 * Math.sin(t + i), r = 176 * Math.sqrt(alea(i + 7)) * doux(a * 1.6 + 0.35); return [2 + 14 * alea(i + 3), Math.max(-108, -22 + r * Math.sin(w)), 185 + r * Math.cos(w)]; })} r={2.0} couleur="#ffb878" alpha={0.72} /></>;
const Scene: React.FC<{res: Tex5; t: number; S: Zs; P: Plan5}> = ({res, t, S, P}) => {
	const h = useMemo(matHublot, []), m = useMatCabine(res.laine), a = t - P.debut, {nom, lieu} = P, c = heros(lieu === 'section' ? 'section' : nom, a, t), dansCabine = lieu === 'cabine';
	if (lieu === 'avion') return <><CielAltitude force={0.95} /><Soleil5 centre={[0, 0, 0]} rayon={215} force={4.6} /><MerDeNuages tex={res.vol} avance={t * 34} y={-128} tuile={430} haut={66} /><group rotation={[0.03 * Math.sin(t * 0.7), 0, 0.012 * Math.sin(t * 0.9)]}><Avion /></group></>;
	const p = {nom, a, t, S, res};
	return <>
		<CielAltitude dedans={dansCabine} force={dansCabine ? 0.72 : 0.85} />
		<MerDeNuages tex={res.vol} avance={t * 16} y={lieu === 'section' ? -470 : ['surprise', 'glace', 'fin'].includes(nom) ? -128 : -250} zmax={lieu === 'section' ? undefined : -14} tuile={lieu === 'section' ? 800 : 640} haut={105} />
		<Soleil5 centre={dansCabine ? [10, -6, 26] : lieu === 'section' ? [-60, -20, 180] : lieu === 'macro' ? [0, -14, -4] : [0, 0, 0]} rayon={lieu === 'section' ? 330 : lieu === 'macro' ? 12 : dansCabine ? (nom === 'petit' ? 190 : 85) : 60} force={dansCabine ? 5.4 : 4.2} />
		{lieu === 'section' ? <><Tronc h={h} gonfle={0.012 * doux(a)} /><Cabine m={m} h={h} rangs={[18, -64, -146, -228]} long={[-560, 0]} fond={false} /><Section a={a} t={t} /><mesh position={[-560, -22, 185]} rotation-y={Math.PI / 2} material={m.plafond}><circleGeometry args={[190, 80]} /></mesh>{[-1, 0, 1].map((s) => <mesh key={s} position={[-75, -160 + 4 * Math.abs(s), 185 + s * 84]} material={s ? m.coque : h.alu} castShadow receiveShadow><boxGeometry args={[130, s ? 62 : 76, 78]} /></mesh>)}</> : lieu === 'coupe' ? <><Mur m={h} demi /><Cabine m={m} h={h} rangs={[-66, -148, -230]} places={[32, 77]} long={[-420, -34]} /></> : <Mur m={h} />}
		{dansCabine || lieu === 'dehors' ? <Cabine m={m} h={h} rangs={nom === 'petit' ? [30, 112, -52] : ['ballon', 'surprise', 'fin', 'glace'].includes(nom) ? [30, 112, 194] : lieu === 'dehors' ? [30, -52] : [120]} places={nom === 'petit' ? [32, 77, 122, 248, 293] : lieu === 'dehors' ? [32, 77, 122] : undefined} sauf={nom === 'petit' ? [[-52, 32], [-52, 77], [-52, 122]] : []} /> : null}
		{lieu === 'coupe' ? <><Coupe {...p} /><pointLight position={[34, 22, 26]} color="#fff0da" intensity={1500} distance={130} decay={2} /></> : lieu === 'dehors' ? <Dehors {...p} /> : dansCabine ? <Dedans {...p} /> : lieu === 'macro' ? <Macro {...p} /> : null}
		{c ? <Perso res={res} c={c} /> : null}
		{nom === 'ballon' ? <Ballon a={a} p={[7.2, -5.6, 29.2]} /> : null}
		{nom === 'petit' ? <><Perso res={res} c={corps('voisin', [20, 4, 77], 1.5, [0, 0, 0], [-0.22, 0.05, 0], [0, -0.25])} /><Buses m={m} x={8} /><Buses m={m} x={90} /><Siege m={m} x={-260} z={32} /></> : null}
		{dansCabine ? <pointLight position={[-30, 46, 90]} color="#ffe9cc" intensity={5200} distance={260} decay={2} /> : null}
		{nom === 'front' ? <pointLight position={[-14, 14, -34]} color="#fff1dc" intensity={1100} distance={90} decay={2} /> : null}
	</>;
};
void Eclats; void RT; void ECH_CM;
export const Episode5: React.FC<{images?: number[]; langue?: keyof typeof VERSIONS5}> = ({images, langue = 'fr'}) => {
	const V = VERSIONS5[langue], {fps, width, height} = useVideoConfig(), f = useCurrentFrame(), t = (images ? images[f] : f) / fps;
	const attente = useMemo(() => delayRender(`dessin de l'image ${f}`, {timeoutInMilliseconds: 240000}), [f]);
	const res = useEp5(), {S, PL, groupes} = useMemo(() => { const s = instants(V); return {S: s, PL: plans(s), groupes: grouper(V.mots)}; }, [V]);
	const P = PL.filter((q) => q.debut <= t).pop() ?? PL[0], v = vueA(PL, t, V.duree), cam = objetCamera(v, width / height);
	const E: {texte: string; debut: number; fin: number; x: number; y: number; vise: V3; taille?: number}[] = [
		{texte: V.textes.metres, debut: S.metres + 0.35, fin: (PL[PL.findIndex((q) => q.nom === 'metres') + 1]?.debut ?? V.duree) - 0.12, x: 540, y: 470, vise: [-20, 20, 0], taille: 84},
		...([['3', 2, 0.46, 250], ['2', 1, 0.76, 540], ['1', 0, 1.06, 830]] as const).map(([n, k, d, x]) => ({texte: n, debut: S.trois + d, fin: S.dehors - 0.12, x: 1080 - x, y: 360, vise: [0, 15, (VITRES[k].z0 + VITRES[k].z1) / 2] as V3, taille: 84})),
		{texte: V.textes.repos, debut: S.repose + 0.4, fin: S.lache - 0.12, x: 720, y: 470, vise: [0, 11, -4.4], taille: 76}, {texte: V.textes.froid, debut: S.moins, fin: S.humidite - 0.12, x: 400, y: 620, vise: [-8.5, 12, -9.7], taille: 100},
	];
	const croix = ([['rien', 'trois', 0.35], ['sert', 'perce', -0.05]] as const).find(([d, e, r]) => t >= S[d] + r && t < S[e] - 0.05);
	return (
		<AbsoluteFill style={{background: '#a9c0d6'}}>
			{res ? <ThreeCanvas frameloop="never" width={width} height={height} dpr={1} gl={{antialias: false, preserveDrawingBuffer: true}} shadows>
				<Cadrage c={cam} /><Scene res={res} t={t} S={S} P={P} /><Rendu nettete={v.nettete} flou={v.flou} mouvement={v.mouvement} dirMouvement={v.dir} /><Dessin attente={attente} largeur={width} />
			</ThreeCanvas> : null}
			{E.filter((q) => t >= q.debut && t < q.fin).map((q) => { const p = projeter(cam, q.vise); return <Etiquette key={q.texte} texte={q.texte} x={q.x} y={q.y} px={p.x} py={p.y} age={t - q.debut} taille={q.taille} />; })}
			{t >= S[V.accroche] ? <SousTitres groupes={groupes} t={t} langue={langue} /> : null}
			{croix ? <Croix age={t - S[croix[0]] - croix[2]} /> : null}
			<Question lignes={V.question} t={t} fin={S[V.accroche]} haut={130} />
		</AbsoluteFill>
	);
};
