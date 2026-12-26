import {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {hasard} from '../monde/bruit';
import {dessinerEcran, type Ecran} from './ecran';

export const LARG = 6, LONG = 12, RAYON = 0.95, HAUT = 1;
export const EMPREINTE = {largeur: LARG, longueur: LONG, rayon: RAYON};
export const NH = 21, NV = 10; // lignes horizontales (selon x) et verticales (selon z)
export const zH = (i: number) => -5.5 + i * 0.55;
export const xV = (i: number) => -2.475 + i * 0.55;
/** Hauteur de repos de chaque couche. */
export const Y = {affichage: 0.6, lignesV: 0.735, isolant: 0.765, lignesH: 0.785, verre: 0.82};

const rrect = (w: number, l: number, r: number) => {
	const s = new THREE.Shape(), a = w / 2, b = l / 2;
	s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -Math.PI / 2, 0, false);
	s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, Math.PI / 2, false);
	s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI, false);
	s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5, false);
	return s;
};
/** Dalle à coins arrondis et arêtes adoucies, base à y=0. `trou` : creuse un cadre. */
export const dalle = (w: number, l: number, h: number, r: number, b: number, trou?: {w: number; l: number; r: number}) => {
	const s = rrect(w - 2 * b, l - 2 * b, Math.max(0.01, r - b));
	if (trou) s.holes.push(rrect(trou.w + 2 * b, trou.l + 2 * b, trou.r + b));
	const g = new THREE.ExtrudeGeometry(s, {depth: h - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 5, curveSegments: 20});
	g.rotateX(-Math.PI / 2);
	g.translate(0, b, 0);
	const P = g.attributes.position, U = g.attributes.uv;
	for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / w + 0.5, 0.5 - P.getZ(i) / l);
	return g;
};

/** Relief fin (microbillage) commun aux métaux et plastiques mats. */
export const grain = (taille: number, contraste: number, graine = 1) => {
	const n = 256, d = new Uint8Array(n * n * 4), al = hasard(graine);
	for (let i = 0; i < n * n; i++) { const v = 255 * (1 - contraste * al()); d.set([v, v, v, 255], i * 4); }
	const t = new THREE.DataTexture(d, n, n);
	t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(taille, taille * 2);
	t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
	return t;
};

/** Verre : le reflet du ciel reste à pleine force même quand la matière est transparente. */
export const verre = (couleur: THREE.Color, opacite: number, bord: number, rug = 0.03) => {
	const m = new THREE.MeshPhysicalMaterial({color: couleur, roughness: rug, metalness: 0, ior: 1.52, transparent: true, opacity: opacite, premultipliedAlpha: true, depthWrite: false, envMapIntensity: 0.95});
	m.onBeforeCompile = (s) => {
		s.fragmentShader = s.fragmentShader
			.replace('#include <opaque_fragment>', `
				float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);
				float op=mix(diffuseColor.a,${bord.toFixed(2)},fr);
				gl_FragColor=vec4(totalDiffuse*op+totalSpecular+totalEmissiveRadiance, op);`)
			.replace('#include <premultiplied_alpha_fragment>', '')
			.replace('#include <fog_fragment>', '');
	};
	m.customProgramCacheKey = () => `verre${bord}`;
	return m;
};

export type Eclate = {verre: number; lignesH: number; isolant: number; lignesV: number; affichage: number};
export const FERME: Eclate = {verre: 0, lignesH: 0, isolant: 0, lignesV: 0, affichage: 0};

type Props = {
	ecran?: Ecran; avancee?: number; /** date de l'écran verrouillé, dans la langue de l'épisode */ date?: string; /** luminosité de l'écran, 0 = éteint */ allume?: number;
	eclate?: Eclate; inclinaisonVerre?: number; sansVerre?: boolean; sansIsolant?: boolean;
	/** 1 = lignes bien visibles, 0 = presque transparentes */ lignes?: number;
	/** charge 0→1 de chaque croisement */ charge?: (i: number, j: number) => number;
	mouille?: number;
	/** cache la dalle d'affichage pour voir la puce sous la grille */ sansAffichage?: boolean;
	/** pose des lignes : décalage [x, y, z] et échelle ; null = pas encore là */ poseH?: (i: number) => [number, number, number] | null; poseV?: (j: number) => [number, number, number] | null;
	/** image d'écran fournie (remplace `ecran`) */ image?: THREE.Texture;
	/** isolant déroulé, 0→1 */ deroule?: number; /** isolant visible même en place */ voileIsolant?: number;
	/** coupe : ne garde que z < coupe */ coupe?: number;
	/** force des ombres portées sur le verre */ ombreVerre?: number;
};

export const Telephone: React.FC<Props> = ({ecran = 'verrou', avancee = 1, allume = 1, eclate = FERME, inclinaisonVerre = 0, sansVerre, sansIsolant, lignes = 1, charge, mouille = 0, ombreVerre = 1, sansAffichage, poseH, poseV, deroule = 1, coupe, voileIsolant = 0, image, date}) => {
	const G = useMemo(() => ({
		cadre: dalle(LARG, LONG, 0.83, RAYON, 0.1, {w: LARG - 0.56, l: LONG - 0.56, r: RAYON - 0.28}),
		fond: dalle(LARG - 0.4, LONG - 0.4, 0.26, RAYON - 0.2, 0.03),
		dessous: dalle(LARG - 0.1, LONG - 0.1, 0.2, RAYON - 0.05, 0.05),
		affichage: dalle(LARG - 0.62, LONG - 0.62, 0.12, RAYON - 0.31, 0.02),
		cache: dalle(LARG - 0.1, LONG - 0.1, 0.13, RAYON - 0.05, 0.03, {w: LARG - 0.78, l: LONG - 0.78, r: RAYON - 0.36}),
		film: dalle(LARG - 0.62, LONG - 0.62, 0.014, RAYON - 0.31, 0.004),
		verre: dalle(LARG - 0.06, LONG - 0.06, 0.19, RAYON - 0.03, 0.07),
		ombre: dalle(LARG - 0.3, LONG - 0.3, 0.01, RAYON - 0.15, 0.002),
		ligneH: new RoundedBoxGeometry(LARG - 0.75, 0.045, 0.105, 3, 0.02),
		ligneV: new RoundedBoxGeometry(0.105, 0.045, LONG - 0.75, 3, 0.02),
		bouton: new RoundedBoxGeometry(0.12, 0.3, 1.5, 4, 0.055),
		puce: new RoundedBoxGeometry(1.25, 0.16, 1.25, 4, 0.03),
	}), []);
	const M = useMemo(() => {
		const g1 = grain(5, 0.35), g2 = grain(9, 0.6, 4);
		return {
			/* décalage : son arête intérieure perçait le cache noir */ alu: new THREE.MeshStandardMaterial({polygonOffset: true, polygonOffsetFactor: 3, polygonOffsetUnits: 2, color: new THREE.Color(0.40, 0.48, 0.58), metalness: 0.62, roughness: 0.44, roughnessMap: g1, bumpMap: g1, bumpScale: 0.35}),
			joint: new THREE.MeshStandardMaterial({color: 0x10151a, roughness: 0.6}),
			antenne: new THREE.MeshStandardMaterial({color: 0x9aa6b2, roughness: 0.7}),
			interieur: new THREE.MeshStandardMaterial({color: new THREE.Color(0.10, 0.125, 0.15), metalness: 0.55, roughness: 0.55, bumpMap: g2, bumpScale: 0.5}),
			carte: new THREE.MeshStandardMaterial({color: new THREE.Color(0.012, 0.085, 0.07), roughness: 0.42, bumpMap: g2, bumpScale: 0.6}),
			puce: new THREE.MeshPhysicalMaterial({color: 0x0b0c0e, roughness: 0.38, clearcoat: 0.3, clearcoatRoughness: 0.4, bumpMap: g2, bumpScale: 0.3}),
			batterie: new THREE.MeshStandardMaterial({color: 0x24282c, roughness: 0.5, metalness: 0.2, bumpMap: g2, bumpScale: 0.6}),
			blindage: new THREE.MeshStandardMaterial({color: 0xb9bec2, metalness: 0.9, roughness: 0.36, roughnessMap: g1}),
			cuivre: new THREE.MeshStandardMaterial({color: 0xc77a3e, metalness: 0.95, roughness: 0.3}),
			or: new THREE.MeshStandardMaterial({color: 0xe0b45a, metalness: 1, roughness: 0.28}),
			dalleEcran: new THREE.MeshPhysicalMaterial({color: 0x07080b, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.04, emissive: 0xffffff, emissiveIntensity: 0}),
			cache: new THREE.MeshBasicMaterial({color: 0x050608}),
			tranche: new THREE.MeshStandardMaterial({color: 0x1a1e24, roughness: 0.4, metalness: 0.5}),
			verre: verre(new THREE.Color(0.05, 0.12, 0.13), 0.05, 0.4),
			verreBord: verre(new THREE.Color(0.10, 0.36, 0.33), 0.5, 0.85, 0.06),
			rouleau: new THREE.MeshPhysicalMaterial({color: 0xdfe7ef, roughness: 0.3, clearcoat: 0.8, transparent: true, opacity: 0.9}),
			film: verre(new THREE.Color(0.55, 0.62, 0.70), 0.22, 0.6, 0.25),
			lH: new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.86, 0.56, 0.25), metalness: 0.75, roughness: 0.24, clearcoat: 0.6, transparent: true}),
			lV: new THREE.MeshPhysicalMaterial({color: new THREE.Color(0.66, 0.84, 0.95), metalness: 0.75, roughness: 0.24, clearcoat: 0.6, transparent: true}),
		};
	}, []);

	const tex = useMemo(() => dessinerEcran(ecran, avancee, date), [ecran, Math.round(avancee * 60), date]);
	useEffect(() => () => tex.dispose(), [tex]);
	const plans = useMemo(() => (coupe === undefined ? null : [new THREE.Plane(new THREE.Vector3(0, 0, -1), coupe)]), [coupe]);
	Object.values(M).forEach((m) => { m.clippingPlanes = plans; m.clipShadows = false; });
	const entrailles = eclate.affichage > 0.02 || sansAffichage || coupe !== undefined;
	M.dalleEcran.emissiveMap = image ?? tex;
	M.dalleEcran.emissiveIntensity = 1.35 * allume;
	M.film.opacity = 0.02 + 0.2 * Math.min(1, Math.max(eclate.isolant, voileIsolant));
	M.dalleEcran.needsUpdate = true;
	const visH = 0.05 + 0.95 * lignes;
	M.lH.opacity = M.lV.opacity = visH;
	M.lH.visible = M.lV.visible = lignes > 0;
	M.alu.roughness = 0.44 - 0.16 * mouille;

	// croisements : perle lumineuse + halo doux posé à plat
	const N = useMemo(() => {
		const perle = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 18, 12), new THREE.MeshBasicMaterial({color: 0xffffff}), NH * NV);
		const c = document.createElement('canvas'); c.width = c.height = 128;
		const x = c.getContext('2d')!, g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
		g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.45)'); g.addColorStop(0.6, 'rgba(255,255,255,.10)'); g.addColorStop(1, 'rgba(255,255,255,0)');
		x.fillStyle = g; x.fillRect(0, 0, 128, 128);
		const halo = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
			new THREE.MeshBasicMaterial({map: new THREE.CanvasTexture(c), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false}), NH * NV);
		perle.frustumCulled = halo.frustumCulled = false;
		halo.renderOrder = 6;
		return {perle, halo};
	}, []);
	if (charge) {
		const o = new THREE.Object3D(), c = new THREE.Color();
		for (let i = 0; i < NH; i++) for (let j = 0; j < NV; j++) {
			const n = i * NV + j, k = charge(i, j);
			o.position.set(xV(j), Y.lignesH + eclate.lignesH + 0.03, zH(i));
			o.scale.set(0.022, 0.016, 0.022).multiplyScalar(0.0001 + Math.min(1, k * 1.5));
			o.updateMatrix(); N.perle.setMatrixAt(n, o.matrix);
			N.perle.setColorAt(n, c.setRGB(0.75, 2.6, 2.9).multiplyScalar(0.2 + k));
			o.position.y += 0.03; o.scale.setScalar(0.0001 + 0.66 * Math.min(1.3, k)); o.updateMatrix(); N.halo.setMatrixAt(n, o.matrix);
			N.halo.setColorAt(n, c.setRGB(0.05, 0.85, 1.0).multiplyScalar(k));
		}
		[N.perle, N.halo].forEach((m) => { m.instanceMatrix.needsUpdate = true; m.instanceColor!.needsUpdate = true; });
	}

	const vis = [[-2.55, -4.9], [2.55, -4.9], [-2.55, 4.9], [2.55, 4.9], [-2.55, 0.2], [2.55, -1.2]];
	return (
		<group>
			<mesh geometry={G.dessous} material={M.alu} position-y={0} castShadow receiveShadow />
			<mesh geometry={G.cadre} material={M.alu} castShadow receiveShadow />
			<mesh geometry={G.fond} material={M.interieur} position-y={0.02} receiveShadow />
			{/* lignes d'antenne */}
			{[[-1, -4.6], [1, -4.6], [-1, 4.6], [1, 4.6]].map(([s, z], i) => (
				<mesh key={i} material={M.antenne} position={[s * (LARG / 2 - 0.1), 0.41, z]}><boxGeometry args={[0.206, 0.6, 0.07]} /></mesh>
			))}
			{/* boutons latéraux */}
			<mesh geometry={G.bouton} material={M.alu} position={[LARG / 2 + 0.03, 0.42, -2.2]} castShadow />
			<mesh geometry={G.bouton} material={M.alu} position={[LARG / 2 + 0.03, 0.42, -4.0]} scale={[1, 1, 0.8]} castShadow />
			{/* tranche basse : prise et haut-parleur */}
			<mesh material={M.joint} position={[0, 0.4, LONG / 2 - 0.11]} rotation-z={Math.PI / 2}><capsuleGeometry args={[0.13, 0.62, 6, 16]} /></mesh>
			{[-2, -1.75, -1.5, -1.25, 1.25, 1.5, 1.75, 2].map((x) => (
				<mesh key={x} material={M.joint} position={[x, 0.4, LONG / 2 - 0.02]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.07, 0.07, 0.05, 20]} /></mesh>
			))}
			{/* entrailles */}
			{entrailles ? (
				<group position-y={0.28}>
					<mesh material={M.batterie} position={[-0.75, 0.13, 1.7]} castShadow receiveShadow><primitive object={new RoundedBoxGeometry(3.6, 0.22, 5.6, 4, 0.09)} attach="geometry" /></mesh>
					<mesh material={M.joint} position={[-0.75, 0.243, -0.75]}><boxGeometry args={[3.3, 0.01, 0.3]} /></mesh>
					<mesh material={M.carte} position={[0, 0.03, -3.4]} castShadow receiveShadow><boxGeometry args={[4.9, 0.07, 3.2]} /></mesh>
					<mesh material={M.carte} position={[1.95, 0.03, 1.3]} receiveShadow><boxGeometry args={[1.05, 0.07, 6.6]} /></mesh>
					<mesh geometry={G.puce} material={M.puce} position={[0.35, 0.15, -3.3]} castShadow />
					<mesh material={M.blindage} position={[-1.45, 0.14, -2.7]} castShadow><primitive object={new RoundedBoxGeometry(1.5, 0.16, 1.2, 3, 0.03)} attach="geometry" /></mesh>
					<mesh material={M.blindage} position={[1.7, 0.13, -2.6]} castShadow><primitive object={new RoundedBoxGeometry(0.9, 0.14, 0.8, 3, 0.03)} attach="geometry" /></mesh>
					{[-1.9, -0.95].map((x) => (
						<group key={x} position={[x, 0.16, -4.35]}>
							<mesh material={M.blindage} castShadow><cylinderGeometry args={[0.36, 0.38, 0.2, 32]} /></mesh>
							<mesh material={M.puce} position-y={0.08}><cylinderGeometry args={[0.24, 0.24, 0.06, 32]} /></mesh>
						</group>
					))}
					{new Array(34).fill(0).map((_, i) => {
						const a = Math.sin(i * 91.7) * 0.5 + 0.5, b = Math.sin(i * 47.3 + 2) * 0.5 + 0.5;
						const p: [number, number, number] = i < 20 ? [-2.2 + a * 4.4, 0.09, -4.85 + b * 3] : [1.6 + a * 0.7, 0.09, -1 + b * 5.2];
						return <mesh key={i} material={i % 3 ? M.joint : M.or} position={p} castShadow><boxGeometry args={[0.12, 0.08, i % 2 ? 0.2 : 0.1]} /></mesh>;
					})}
					<mesh material={M.cuivre} position={[0.2, 0.05, 4.95]} castShadow><boxGeometry args={[2.2, 0.06, 0.4]} /></mesh>
					{vis.map(([x, z], i) => <mesh key={i} material={M.blindage} position={[x, 0.06, z]} castShadow><cylinderGeometry args={[0.11, 0.11, 0.12, 6]} /></mesh>)}
				</group>
			) : null}
			{sansAffichage ? null : <mesh geometry={G.affichage} material={[M.dalleEcran, M.tranche]} position-y={Y.affichage + eclate.affichage} castShadow receiveShadow />}
			<group position-y={Y.lignesV + eclate.lignesV}>
				{new Array(NV).fill(0).map((_, j) => { const p = poseV ? poseV(j) : [0, 0, 0]; return p ? <mesh key={j} geometry={G.ligneV} material={M.lV} position={[xV(j) + p[0], p[1], p[2]]} castShadow={lignes > 0.5} renderOrder={2} /> : null; })}
			</group>
			{sansIsolant || deroule <= 0 ? null : (
				<group position-y={Y.isolant + eclate.isolant}>
					<mesh geometry={G.film} material={M.film} scale={[1, 1, deroule]} position-z={-(LONG / 2 - 0.31) * (1 - deroule)} renderOrder={3} />
					{deroule < 1 ? <mesh material={M.rouleau} position={[0, 0.1 + 0.3 * (1 - deroule), -(LONG / 2 - 0.31) + (LONG - 0.62) * deroule]} rotation-z={Math.PI / 2} castShadow><cylinderGeometry args={[0.1 + 0.3 * (1 - deroule), 0.1 + 0.3 * (1 - deroule), LARG - 0.7, 40]} /></mesh> : null}
				</group>
			)}
			<group position-y={Y.lignesH + eclate.lignesH}>
				{new Array(NH).fill(0).map((_, i) => { const p = poseH ? poseH(i) : [0, 0, 0]; return p ? <mesh key={i} geometry={G.ligneH} material={M.lH} position={[p[0], p[1], zH(i) + p[2]]} castShadow={lignes > 0.5} renderOrder={4} /> : null; })}
			</group>
			{charge ? <><primitive object={N.perle} /><primitive object={N.halo} /></> : null}
			{sansVerre ? null : (
				<group position={[0, Y.verre + eclate.verre, 0]} rotation={[inclinaisonVerre, 0, inclinaisonVerre * 0.35]}>
					<mesh geometry={G.cache} material={M.cache} position-y={0.004} castShadow receiveShadow />
					<mesh geometry={G.verre} material={[M.verre, M.verreBord]} position-y={0.018} renderOrder={7} />
					{/* ombres portées sur le verre */}
					{coupe !== undefined || !ombreVerre ? null : <mesh geometry={G.ombre} position-y={0.203} receiveShadow renderOrder={8}><shadowMaterial transparent opacity={0.42 * ombreVerre} depthWrite={false} /></mesh>}
				</group>
			)}
		</group>
	);
};
