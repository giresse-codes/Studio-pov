import {useMemo} from 'react';
import * as THREE from 'three';
import {Billes, hasard} from './Billes';
import {CIRCUIT, debutTroncon, surCircuit, tubeCircuit} from './circuit';

const D = {aspire: debutTroncon('aspire'), comp: debutTroncon('comp'), refoule: debutTroncon('refoule'), cond: debutTroncon('cond'), fin: debutTroncon('fin')};
const pas = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b);
/** Part de chaleur portée par le fluide : elle monte dans l'évaporateur, redescend dans la grille. */
const charge = (u: number) => (u < D.aspire ? 0.02 + 0.98 * (u / D.aspire) : u < D.cond ? 1 : u < D.fin ? 1 - 0.88 * ((u - D.cond) / (D.fin - D.cond)) : 0.10 * (1 - pas(D.fin, 1, u)));
const BLEU = new THREE.Color(0.0, 0.085, 0.62), MAUVE = new THREE.Color(0.10, 0.05, 0.42), ROUGE = new THREE.Color(0.85, 0.022, 0.0), TIEDE = new THREE.Color(0.62, 0.17, 0.008);
const teinte = (u: number) => (u < D.aspire ? BLEU.clone().lerp(MAUVE, u / D.aspire) : u < D.comp ? MAUVE.clone() : u < D.cond ? ROUGE.clone() : u < D.fin ? ROUGE.clone().lerp(TIEDE, pas(D.cond, D.fin, u)) : TIEDE.clone().lerp(BLEU, pas(0.992, 0.999, u)));

/** Le circuit devenu transparent : couleur du fluide et billes de chaleur, toujours dans le sens réel. `givre` : 0→1 sur le début de l'évaporateur. */
export const CircuitVerre: React.FC<{t: number; givre?: number; vitesse?: number}> = ({t, givre = 0, vitesse = 0.045}) => {
	const R = useMemo(() => {
		const g = tubeCircuit(), u = g.attributes.u, c = new Float32Array(u.count * 3); for (let i = 0; i < u.count; i++) { const k = teinte(u.getX(i)); c.set([k.r, k.g, k.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3));
		const m = new THREE.MeshPhysicalMaterial({vertexColors: true, transparent: true, opacity: 0.62, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 0.6, depthWrite: false});
		m.onBeforeCompile = (s) => { s.uniforms.tt = R0.tt; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float u; varying float vU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvU=u;');
			s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vU; uniform float tt;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat on=smoothstep(.35,1.,sin((vU-tt)*620.)*.5+.5); totalEmissiveRadiance+=vColor.rgb*(.10+.22*on); diffuseColor.a=mix(.78,1.,pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),1.5));'); };
		const blanc = new THREE.MeshPhysicalMaterial({color: 0xf4fbff, roughness: 0.75, sheen: 1, sheenColor: new THREE.Color(0.7, 0.9, 1)}), N = 7000, im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), blanc, N); im.frustumCulled = false;
		return {g, m, im, N};
	}, []);
	R0.tt.value = t * vitesse;
	const p: {v: THREE.Vector3; r: number}[] = []; for (let i = 0; i < 900; i++) { const u = (hasard(i) + t * vitesse) % 1; if (hasard(i, 8) > charge(u) || (u > D.comp && u < D.refoule)) continue; const v = surCircuit(u), w = u > D.fin ? 0.02 : 0.055; v.x += (hasard(i, 3) - 0.5) * w; v.y += (hasard(i, 4) - 0.5) * w; v.z += (hasard(i, 5) - 0.5) * w; p.push({v, r: u > D.fin ? 0.035 : 0.085}); }
	if (givre > 0) { const o = new THREE.Object3D(); for (let i = 0; i < R.N; i++) { const s = hasard(i) ** 1.3 * 0.17, b = surCircuit(s), d = new THREE.Vector3(hasard(i, 1) - 0.5, hasard(i, 2) - 0.5, hasard(i, 3) - 0.5), a = surCircuit(s + 0.0006).sub(b).normalize(); d.addScaledVector(a, -d.dot(a)).normalize(); const k = THREE.MathUtils.clamp(givre * 1.6 - s * 4, 0, 1); o.position.copy(b).addScaledVector(d, 0.155); o.rotation.set(i, i * 2, i * 3); o.scale.setScalar(Math.max(1e-4, (0.012 + 0.022 * hasard(i, 6) ** 2) * k)); o.updateMatrix(); R.im.setMatrixAt(i, o.matrix); } R.im.instanceMatrix.needsUpdate = true; }
	return <><Billes p={p} max={900} dessus /><mesh geometry={R.g} material={R.m} castShadow renderOrder={3} />{givre > 0 ? <primitive object={R.im} /> : null}</>;
};
const R0 = {tt: {value: 0}};
/** Point au hasard sur la grille arrière. */
export const surGrille = (h: number) => surCircuit(D.cond + 0.03 + (D.fin - D.cond - 0.04) * h);
export const longueur = CIRCUIT.L;
