import {useMemo} from 'react';
import * as THREE from 'three';

/** Fin trait blanc translucide, du satellite vers le téléphone ; les impulsions descendent toujours dans ce sens. */
export const Rayon: React.FC<{de: THREE.Vector3; vers: THREE.Vector3; t: number; decalage?: number; force?: number; r?: number; /** élargissement vers le ciel */ evase?: number}> = ({de, vers, t, decalage = 0, force = 1, r = 0.085, evase = 1}) => {
	const m = useMemo(() => new THREE.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {t: {value: 0}, f: {value: 1}, L: {value: 1}},
		vertexShader: 'varying float u; varying vec3 n,q; void main(){ u=uv.y; n=normalize(normalMatrix*normal); vec4 p=modelViewMatrix*vec4(position,1.); q=p.xyz; gl_Position=projectionMatrix*p; }',
		fragmentShader: `varying float u; varying vec3 n,q; uniform float t,f,L; void main(){ float c=abs(dot(normalize(n),normalize(-q))); float b=pow(c,1.6);
			float d=(1.-u)*L; float i=pow(.5+.5*cos((d*.30-t*2.2)*6.2831853),10.); float a=b*(.62+.38*i)*smoothstep(0.,.015,u)*f; gl_FragColor=vec4(vec3(3.2)*(1.+1.4*i),a); }`}), []);
	const g = useMemo(() => new THREE.CylinderGeometry(evase, 1, 1, 12, 1, true).translate(0, 0.5, 0), [evase]);
	const v = de.clone().sub(vers), l = v.length();
	m.uniforms.t.value = t + decalage; m.uniforms.f.value = force; m.uniforms.L.value = l * 0.25;
	return <mesh geometry={g} material={m} position={vers} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize())} scale={[r, l, r]} renderOrder={15} />;
};

/** Ondes en calottes, qui partent de l'antenne et s'élargissent ; elles ne reviennent jamais. `axe` : direction d'émission. */
export const Ondes: React.FC<{de: THREE.Vector3; axe: THREE.Vector3; t: number; portee?: number; pas?: number; vitesse?: number; ouverture?: number; force?: number}> = ({de, axe, t, portee = 40, pas = 7, vitesse = 9, ouverture = 0.42, force = 1}) => {
	const g = useMemo(() => new THREE.SphereGeometry(1, 72, 20, 0, Math.PI * 2, 0, ouverture), [ouverture]);
	const n = Math.ceil(portee / pas);
	const m = useMemo(() => new Array(24).fill(0).map(() => new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: {f: {value: 1}},
		vertexShader: 'varying vec3 n,q; varying float v; void main(){ v=1.-uv.y; n=normalize(normalMatrix*normal); vec4 p=modelViewMatrix*vec4(position,1.); q=p.xyz; gl_Position=projectionMatrix*p; }',
		fragmentShader: `varying vec3 n,q; varying float v; uniform float f; void main(){ float c=1.-abs(dot(normalize(n),normalize(-q))); float b=clamp(v,0.,1.); float w=max(fwidth(b),.004);
			float bord=smoothstep(1.-w*3.-.012,1.-w,b); float a=(.05+.30*pow(c,3.))*smoothstep(1.02,.6,b)+.75*bord; gl_FragColor=vec4(vec3(1.9),a*f); }`})), [ouverture]);
	const Q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axe.clone().normalize());
	return <>{new Array(Math.min(24, n)).fill(0).map((_, i) => { const r = (((t * vitesse + i * pas) % (n * pas)) + n * pas) % (n * pas); m[i].uniforms.f.value = force * Math.min(1, r / 2) * (1 - Math.min(1, r / portee)) ** 0.7; return r > 0.05 && r < portee ? <mesh key={i} geometry={g} material={m[i]} position={de} quaternion={Q} scale={r} renderOrder={14} /> : null; })}</>;
};

let gradue: THREE.CanvasTexture | null = null;
/** Longue règle graduée tendue de `a` vers `b` ; `k` : part déroulée ; `larg` : largeur ; `face` : point vers lequel elle se tourne. */
export const Regle: React.FC<{a: THREE.Vector3; b: THREE.Vector3; k: number; larg?: number; face: THREE.Vector3}> = ({a, b, k, larg = 1, face}) => {
	const m = useMemo(() => {
		if (!gradue) { const c = document.createElement('canvas'); c.width = 256; c.height = 1024; const x = c.getContext('2d')!; x.fillStyle = '#f2b632'; x.fillRect(0, 0, 256, 1024); x.fillStyle = 'rgba(255,255,255,.16)'; x.fillRect(200, 0, 26, 1024); x.fillStyle = '#22262a';
			for (let i = 0; i < 10; i++) { const y = i * 102.4 + 51.2; x.fillRect(0, y - (i ? 5 : 9), i === 0 ? 190 : i === 5 ? 130 : 78, i ? 10 : 18); }
			gradue = new THREE.CanvasTexture(c); gradue.colorSpace = THREE.SRGBColorSpace; gradue.wrapS = gradue.wrapT = THREE.RepeatWrapping; gradue.anisotropy = 16; }
		return new THREE.MeshPhysicalMaterial({map: gradue, roughness: 0.6, clearcoat: 0.1, clearcoatRoughness: 0.4});
	}, []);
	const d = b.clone().sub(a), L = d.length() * k; d.normalize();
	const g = useMemo(() => { const g = new THREE.BoxGeometry(larg, 1, larg * 0.12).translate(0, 0.5, 0); return g; }, [larg]);
	const U = g.attributes.uv; for (let i = 0; i < U.count; i++) { const y = g.attributes.position.getY(i); U.setY(i, (y * L) / (larg * 4)); } U.needsUpdate = true;
	if (k <= 0.001) return null;
	const z = face.clone().sub(a); z.sub(d.clone().multiplyScalar(z.dot(d))).normalize(); const x = d.clone().cross(z);
	const mat = new THREE.Matrix4().makeBasis(x, d.clone().multiplyScalar(L), z).setPosition(a);
	return <mesh geometry={g} material={m} matrixAutoUpdate={false} matrix={mat} castShadow receiveShadow frustumCulled={false} />;
};
