import {useMemo} from 'react';
import * as THREE from 'three';
import {GLSL_HERBE, hauteur} from './bruit';

/** Prairie : disque de 900 m, maillage serré près de l'objet, large au loin. */
export const Terrain: React.FC<{mouille?: number}> = ({mouille = 0}) => {
	const geo = useMemo(() => {
		const R = 170, A = 220, pos: number[] = [], idx: number[] = [];
		for (let i = 0; i <= R; i++) {
			const r = 900 * Math.pow(i / R, 2.3);
			for (let j = 0; j < A; j++) {
				const a = (j / A) * Math.PI * 2;
				const x = Math.cos(a) * r, z = Math.sin(a) * r;
				pos.push(x, hauteur(x, z), z);
			}
		}
		for (let i = 0; i < R; i++)
			for (let j = 0; j < A; j++) {
				const a = i * A + j, b = i * A + ((j + 1) % A), c = a + A, d = b + A;
				idx.push(a, b, c, b, d, c);
			}
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
		g.setIndex(idx);
		g.computeVertexNormals();
		return g;
	}, []);
	const mat = useMemo(() => {
		const m = new THREE.MeshStandardMaterial({roughness: 0.95, metalness: 0});
		m.onBeforeCompile = (s) => {
			s.vertexShader = s.vertexShader
				.replace('#include <common>', '#include <common>\nvarying vec3 vW;')
				.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
			s.fragmentShader = s.fragmentShader
				.replace('#include <common>', `#include <common>\nvarying vec3 vW;\n${GLSL_HERBE}`)
				.replace(
					'#include <color_fragment>',
					`float dc=length(vW-cameraPosition);
					 float grain=mix(fb(vW.xz*vec2(9.,9.)),.5,smoothstep(15.,90.,dc));
					 float touffe=mix(fb(vW.xz*1.7),.5,smoothstep(60.,260.,dc));
					 // sous les brins le sol est sombre ; au loin il prend la couleur moyenne de l'herbe
					 float pres=1.-smoothstep(35.,75.,length(vW.xz));
					 diffuseColor.rgb=teinteHerbe(vW.xz)*(.55+.9*grain)*(.65+.7*touffe)*mix(1.12,.62,pres);`
				)
				.replace(
					'#include <normal_fragment_maps>',
					`{ float e=.12, k=1.-smoothstep(20.,120.,dc);
					 float a=fb(vW.xz*3.), b=fb((vW.xz+vec2(e,0.))*3.), c=fb((vW.xz+vec2(0.,e))*3.);
					 normal=normalize(normal+k*.9*(viewMatrix*vec4(a-b,0.,a-c,0.)).xyz/ e*.12); }`
				);
		};
		return m;
	}, []);
	mat.roughness = 0.95 - 0.25 * mouille;
	mat.color.setScalar(1 - 0.15 * mouille);
	return <mesh geometry={geo} material={mat} receiveShadow />;
};
