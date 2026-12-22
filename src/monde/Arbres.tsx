import {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {hasard, hauteur} from './bruit';

export type TexArbres = {modeles: ArrayBuffer[]; tronc: THREE.Texture; relief: THREE.Texture; branches: THREE.Texture; feuilles: THREE.Texture};
export type PlaceArbre = {x: number; z: number; h: number; tour?: number; modele?: number};

/** Fichier produit par outils/alleger-arbre.mjs : tronc, branches, feuilles. Hauteur normalisée à 1. */
const ouvrir = (b: ArrayBuffer) => {
	const {nv, parts} = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 0, 128))) as {nv: number; parts: number[]};
	let o = 128;
	const P = new THREE.BufferAttribute(new Float32Array(b, o, nv * 3), 3); o += nv * 12;
	const U = new THREE.BufferAttribute(new Float32Array(b, o, nv * 2), 2); o += nv * 8;
	const I = parts.map((n) => { const i = new Uint32Array(b, o, n); o += n * 4; return i; });
	const N = new THREE.BufferAttribute(new Int8Array(b, o, nv * 3), 3, true); o += nv * 3;
	const ao = new Int8Array(b, o, nv), c = new Float32Array(nv * 3);
	ao.forEach((v, i) => c.fill(v / 100, i * 3, i * 3 + 3));
	const C = new THREE.BufferAttribute(c, 3);
	return I.map((i) => {
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', P); g.setAttribute('normal', N); g.setAttribute('uv', U); g.setAttribute('color', C);
		g.setIndex(new THREE.BufferAttribute(i, 1));
		return g;
	});
};

const Lot: React.FC<{geos: THREE.BufferGeometry[]; mats: THREE.Material[]; places: PlaceArbre[]}> = ({geos, mats, places}) => {
	const refs = [useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null)];
	useLayoutEffect(() => {
		const o = new THREE.Object3D();
		places.forEach((q, i) => {
			o.position.set(q.x, hauteur(q.x, q.z) - 0.04, q.z);
			o.rotation.y = q.tour ?? q.x * 1.7 + q.z;
			o.scale.setScalar(q.h);
			o.updateMatrix();
			refs.forEach((r) => r.current!.setMatrixAt(i, o.matrix));
		});
		refs.forEach((r) => (r.current!.instanceMatrix.needsUpdate = true));
	}, [places]);
	return <>{geos.map((g, i) => <instancedMesh key={i} ref={refs[i]} args={[g, mats[i], places.length]} castShadow receiveShadow frustumCulled={false} />)}</>;
};

/** Une vingtaine d'arbres noueux dispersés. `proches` : arbres placés à la main autour de l'objet. */
export const Arbres: React.FC<{tex: TexArbres; proches: PlaceArbre[]; graine?: number; total?: number}> = ({tex, proches, graine = 3, total = 23}) => {
	const {lots, mats, geos} = useMemo(() => {
		const al = hasard(graine), tous = [...proches];
		let essais = 0;
		while (tous.length < total && essais++ < 3000) {
			const r = 30 + 170 * Math.pow(al(), 1.2), a = al() * Math.PI * 2;
			const q = {x: Math.cos(a) * r, z: Math.sin(a) * r, h: 4 + al() * 2.2};
			if (tous.every((o) => Math.hypot(o.x - q.x, o.z - q.z) > 11)) tous.push(q);
		}
		const lots: PlaceArbre[][] = [[], []];
		tous.forEach((q, i) => lots[q.modele ?? i % 2].push(q));
		const f = new THREE.MeshStandardMaterial({map: tex.feuilles, color: new THREE.Color(0.95, 1.12, 0.72), vertexColors: true, side: THREE.DoubleSide, roughness: 0.62, envMapIntensity: 0.8});
		f.onBeforeCompile = (s) => {
			s.fragmentShader = s.fragmentShader
				.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal); nonPerturbedNormal=normal;')
				.replace('#include <opaque_fragment>', `
					#if NUM_DIR_LIGHTS>0
					{ vec3 V=normalize(vViewPosition); float tr=pow(max(0.,dot(-V,directionalLights[0].direction)),2.);
					  outgoingLight+=diffuseColor.rgb*directionalLights[0].color*(tr*.30+.03); }
					#endif
					#include <opaque_fragment>`);
		};
		const mats = [
			new THREE.MeshStandardMaterial({map: tex.tronc, normalMap: tex.relief, roughness: 0.92}),
			new THREE.MeshStandardMaterial({map: tex.branches, roughness: 0.92}), f,
		];
		return {lots, mats, geos: tex.modeles.map(ouvrir)};
	}, [tex]);
	return <>{lots.map((l, i) => (l.length ? <Lot key={i} geos={geos[i]} mats={mats} places={l} /> : null))}</>;
};
