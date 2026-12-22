import {useMemo} from 'react';
import * as THREE from 'three';
import {GLSL_HERBE, bruit2, hasard, hauteur, lisse} from './bruit';

/** Touffe de brins courbés (vraie géométrie, pas une image plaquée). */
const touffe = (brins: number, graine: number) => {
	const al = hasard(graine), p: number[] = [], h: number[] = [], n: number[] = [], idx: number[] = [];
	for (let b = 0; b < brins; b++) {
		const a = al() * Math.PI * 2, pli = 0.25 + al() * 0.55, H = 0.6 + al() * 0.4, l = 0.055 + al() * 0.03;
		const ox = (al() - 0.5) * 0.75, oz = (al() - 0.5) * 0.75;
		const dx = Math.cos(a), dz = Math.sin(a), base = p.length / 3;
		[[0, 1], [0.5, 0.8], [1, 0]].forEach(([t, w]) => {
			const av = pli * t * t * H, y = H * t * (1 - 0.18 * pli * t);
			(w ? [-1, 1] : [0]).forEach((s) => {
				p.push(ox + dx * av - dz * s * l * w, y, oz + dz * av + dx * s * l * w);
				h.push(t);
				n.push(-dx * pli * t * 0.5 - dz * s * 0.25, 1, -dz * pli * t * 0.5 + dx * s * 0.25);
			});
		});
		idx.push(base, base + 1, base + 2, base + 1, base + 3, base + 2, base + 2, base + 3, base + 4);
	}
	const g = new THREE.InstancedBufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
	g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
	g.setAttribute('aH', new THREE.Float32BufferAttribute(h, 1));
	g.setIndex(idx);
	return g;
};

export type Empreinte = {largeur: number; longueur: number; rayon: number};

const distRect = (x: number, z: number, e: Empreinte) => {
	const qx = Math.abs(x) - e.largeur / 2 + e.rayon, qz = Math.abs(z) - e.longueur / 2 + e.rayon;
	return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - e.rayon;
};

/** Champ d'herbe. `empreinte` : là où l'objet est posé, l'herbe est absente dessous et écrasée autour. */
export const Herbe: React.FC<{t: number; empreinte: Empreinte; vent?: number; quantite?: number}> = ({
	t, empreinte, vent = 1, quantite = 330000,
}) => {
	const geo = useMemo(() => {
		const g = touffe(4, 5), al = hasard(42);
		const a = new Float32Array(quantite * 4), b = new Float32Array(quantite * 4);
		let n = 0;
		for (let k = 0; k < quantite * 1.3 && n < quantite; k++) {
			// densité forte près de l'objet, touffes plus grandes et plus espacées au loin
			const r = 1.5 + 88 * Math.pow(al(), 1.25), an = al() * Math.PI * 2;
			const x = Math.cos(an) * r, z = Math.sin(an) * r;
			const d = distRect(x, z, empreinte);
			if (d < 0.02) continue;
			const ecr = 1 - lisse(0.05, 0.7 + bruit2(x * 1.3, z * 1.3) * 0.7, d);
			const haut = (0.075 + 0.075 * al()) * (0.7 + 0.6 * bruit2(x * 0.35 + 8, z * 0.35)) * (1 + r * 0.012); // gazon ras
			const i = n * 4;
			a[i] = x; a[i + 1] = hauteur(x, z) - 0.015; a[i + 2] = z; a[i + 3] = al() * Math.PI * 2;
			b[i] = haut; b[i + 1] = ecr; b[i + 2] = Math.atan2(z / 2, x); b[i + 3] = al();
			n++;
		}
		g.setAttribute('iA', new THREE.InstancedBufferAttribute(a, 4));
		g.setAttribute('iB', new THREE.InstancedBufferAttribute(b, 4));
		g.instanceCount = n;
		return g;
	}, [quantite, empreinte.largeur, empreinte.longueur, empreinte.rayon]);

	const {mat, u} = useMemo(() => {
		const u = {uT: {value: 0}, uVent: {value: 1}};
		const m = new THREE.MeshStandardMaterial({roughness: 0.62, side: THREE.DoubleSide});
		m.onBeforeCompile = (s) => {
			Object.assign(s.uniforms, u);
			s.vertexShader = s.vertexShader
				.replace('#include <common>', `#include <common>
					attribute vec4 iA; attribute vec4 iB; attribute float aH;
					uniform float uT,uVent; varying float vH; varying vec3 vC; varying vec3 vW; ${GLSL_HERBE}`)
				.replace('#include <beginnormal_vertex>', `
					float ca=cos(iA.w), sa=sin(iA.w); mat2 ro=mat2(ca,sa,-sa,ca);
					vec3 objectNormal=normal; objectNormal.xz=ro*objectNormal.xz; objectNormal=normalize(objectNormal);`)
				.replace('#include <begin_vertex>', `
					vec3 transformed=position; transformed.xz=ro*transformed.xz;
					float larg=mix(.62,1.,iB.x);
					transformed.xz*=mix(.27,.42,iB.w)*(1.+length(iA.xz)*.022);
					transformed.y*=iB.x*mix(1.,.34,iB.y);
					transformed.xz+=vec2(cos(iB.z),sin(iB.z))*aH*iB.y*.24;
					float on=sin(uT*1.5+iA.x*.33+iA.z*.21)*.6+sin(uT*3.7+iA.x*1.1-iA.z*.7+iB.w*6.)*.4;
					transformed.xz+=uVent*(1.-iB.y)*aH*aH*iB.x*vec2(.24,.10)*(on+.5);
					transformed+=iA.xyz; vH=aH; vW=transformed;
					vC=teinteHerbe(iA.xz)*(.72+.62*iB.w);
					vC=mix(vC,vC*vec3(1.5,1.25,.9),step(.93,iB.w)); `);
			s.fragmentShader = s.fragmentShader
				.replace('#include <common>', '#include <common>\nvarying float vH; varying vec3 vC; varying vec3 vW;')
				.replace('#include <color_fragment>', 'diffuseColor.rgb=vC*mix(.24,1.45,vH);')
				.replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
					normal=normalize(vNormal); nonPerturbedNormal=normal;`)
				.replace('#include <opaque_fragment>', `
					// lumière du soleil qui traverse le brin
					#if NUM_DIR_LIGHTS>0
					{ vec3 V=normalize(vViewPosition); float tr=pow(max(0.,dot(-V,directionalLights[0].direction)),3.);
					  outgoingLight+=vC*directionalLights[0].color*tr*vH*.35; }
					#endif
					#include <opaque_fragment>`);
		};
		return {mat: m, u};
	}, []);
	u.uT.value = t;
	u.uVent.value = vent;
	return <mesh geometry={geo} material={mat} receiveShadow frustumCulled={false} />;
};
