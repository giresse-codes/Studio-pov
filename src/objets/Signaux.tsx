import {useMemo} from 'react';
import * as THREE from 'three';

/** Fin trait blanc translucide, du satellite vers le téléphone ; les impulsions descendent toujours dans ce sens. */
export const Rayon: React.FC<{de: THREE.Vector3; vers: THREE.Vector3; t: number; decalage?: number; force?: number; r?: number}> = ({de, vers, t, decalage = 0, force = 1, r = 0.085}) => {
	const m = useMemo(() => new THREE.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {t: {value: 0}, f: {value: 1}, L: {value: 1}},
		vertexShader: 'varying float u; varying vec3 n,q; void main(){ u=uv.y; n=normalize(normalMatrix*normal); vec4 p=modelViewMatrix*vec4(position,1.); q=p.xyz; gl_Position=projectionMatrix*p; }',
		fragmentShader: `varying float u; varying vec3 n,q; uniform float t,f,L; void main(){ float c=abs(dot(normalize(n),normalize(-q))); float b=pow(c,1.6);
			float d=(1.-u)*L; float i=pow(.5+.5*cos((d*.30-t*2.2)*6.2831853),10.); float a=b*(.62+.38*i)*smoothstep(0.,.015,u)*f; gl_FragColor=vec4(vec3(3.2)*(1.+1.4*i),a); }`}), []);
	const g = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 12, 1, true).translate(0, 0.5, 0), []);
	const v = de.clone().sub(vers), l = v.length();
	m.uniforms.t.value = t + decalage; m.uniforms.f.value = force; m.uniforms.L.value = l * 0.25;
	return <mesh geometry={g} material={m} position={vers} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize())} scale={[r, l, r]} renderOrder={15} />;
};
