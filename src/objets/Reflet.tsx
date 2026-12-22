import {useLayoutEffect, useRef} from 'react';
import * as THREE from 'three';
import {LARG, LONG, RAYON} from './Telephone';

const cache = new WeakMap<THREE.Material, THREE.Material>();
/** Copie d'une matière, visible seulement « dans » le verre (plan y = uY, limité au contour du téléphone). */
const enReflet = (m: THREE.Material, y: number) => {
	const deja = cache.get(m);
	if (deja) return deja;
	const c = m.clone();
	c.transparent = true; c.depthWrite = false;
	c.onBeforeCompile = (s) => {
		s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRf;')
			.replace('#include <project_vertex>', '#include <project_vertex>\nvRf=(modelMatrix*vec4(transformed,1.)).xyz;');
		s.fragmentShader = s.fragmentShader
			.replace('#include <common>', '#include <common>\nvarying vec3 vRf; uniform mat4 projectionMatrix;')
			.replace('#include <clipping_planes_fragment>', `
				if(vRf.y>${y.toFixed(3)}) discard;
				vec3 dR=vRf-cameraPosition; vec3 hR=cameraPosition+dR*((${y.toFixed(3)}-cameraPosition.y)/dR.y);
				vec2 qR=abs(hR.xz)-vec2(${(LARG / 2 - 0.08 - RAYON).toFixed(3)},${(LONG / 2 - 0.08 - RAYON).toFixed(3)});
				if(length(max(qR,0.))+min(max(qR.x,qR.y),0.)>${RAYON.toFixed(3)}) discard;
				vec4 cR=projectionMatrix*viewMatrix*vec4(hR,1.); gl_FragDepth=cR.z/cR.w*.5+.5-.00002;
				float fR=.10+.75*pow(1.-abs(normalize(dR).y),3.);`)
			.replace('#include <opaque_fragment>', 'diffuseColor.a=fR;\n#include <opaque_fragment>');
	};
	c.customProgramCacheKey = () => `reflet${y}`;
	cache.set(m, c);
	return c;
};

/** Reflet d'un objet posé sur (ou au-dessus de) le verre. */
export const Reflet: React.FC<{y?: number; children: React.ReactNode}> = ({y = 1.03, children}) => {
	const g = useRef<THREE.Group>(null);
	useLayoutEffect(() => {
		g.current!.traverse((o) => {
			const m = o as THREE.Mesh;
			if (!m.isMesh || m.userData.reflet) return;
			m.material = enReflet(m.material as THREE.Material, y);
			m.castShadow = m.receiveShadow = false;
			m.renderOrder = 10;
			m.userData.reflet = true;
		});
	});
	return <group ref={g} position-y={2 * y} scale={[1, -1, 1]}>{children}</group>;
};
