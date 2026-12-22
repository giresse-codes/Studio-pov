import {useMemo} from 'react';
import * as THREE from 'three';
import {hasard} from './bruit';

/** Averse : longues traînées verticales semi-transparentes, à plusieurs profondeurs, plus éclats sur l'objet. */
export const Pluie: React.FC<{t: number; force: number; camera: THREE.Vector3; surface?: {largeur: number; longueur: number; y: number; z?: number}; /** éclats seulement, sans traînées */ sansTrainees?: boolean}> = ({t, force, camera, surface, sansTrainees}) => {
	const N = 5200, E = 120;
	const geo = useMemo(() => {
		const g = new THREE.InstancedBufferGeometry();
		g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3));
		g.setIndex([0, 1, 2, 0, 2, 3]);
		const al = hasard(77), a = new Float32Array(N * 4);
		for (let i = 0; i < N; i++) a.set([al(), al(), al(), al()], i * 4);
		g.setAttribute('iR', new THREE.InstancedBufferAttribute(a, 4));
		return g;
	}, []);
	const mat = useMemo(() => new THREE.ShaderMaterial({
		transparent: true, depthWrite: false, side: THREE.DoubleSide,
		uniforms: {uT: {value: 0}, uC: {value: new THREE.Vector3()}, uF: {value: 1}},
		vertexShader: `attribute vec4 iR; uniform float uT; uniform vec3 uC; varying float vA; varying vec2 vU;
			void main(){
				// boîte de 46 m centrée sur la caméra ; les gouttes restent fixes dans le monde
				vec3 B=vec3(46.,30.,46.); vec3 q=iR.xyz*B; q.y-=uT*(26.+8.*iR.w);
				q=mod(q-uC+B*.5,B)+uC-B*.5;
				float d=length(q.xz-uC.xz);
				float L=mix(.7,2.1,iR.w)*(.8+d*.028), W=.008+.0021*d*(.7+.6*iR.w);
				vec3 dir=normalize(vec3(uC.x-q.x,0.,uC.z-q.z)); vec3 cote=vec3(dir.z,0.,-dir.x);
				vec3 p=q+cote*position.x*W+vec3(.03,1.,0.)*position.y*L;
				vU=vec2(position.x*2.,position.y); vA=(.42+.42*iR.w)*smoothstep(1.2,4.,d);
				gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
		fragmentShader: `varying float vA; varying vec2 vU; uniform float uF;
			void main(){ float a=vA*uF*(1.-vU.x*vU.x*.6)*smoothstep(0.,.08,vU.y)*smoothstep(1.,.75,vU.y);
				gl_FragColor=vec4(vec3(.80,.86,.90),a); }`,
	}), []);
	mat.uniforms.uT.value = t;
	mat.uniforms.uC.value.copy(camera);
	mat.uniforms.uF.value = force;

	const eclats = useMemo(() => {
		const al = hasard(31);
		return new Array(E).fill(0).map(() => ({x: al() - 0.5, z: al() - 0.5, p: al(), d: 0.38 + al() * 0.25, s: 0.6 + al() * 0.8, g: al() * 6}));
	}, []);
	const {anneaux, gouttes} = useMemo(() => {
		const anneaux = new THREE.InstancedMesh(new THREE.TorusGeometry(1, 0.028, 5, 36).rotateX(Math.PI / 2),
			new THREE.MeshStandardMaterial({color: 0xdfeaf0, roughness: 0.08, transparent: true, opacity: 0.32, envMapIntensity: 1.3}), E);
		const gouttes = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12),
			new THREE.MeshStandardMaterial({color: 0xe8f1f5, roughness: 0.05, transparent: true, opacity: 0.85, envMapIntensity: 1.6}), E * 7);
		anneaux.frustumCulled = gouttes.frustumCulled = false;
		return {anneaux, gouttes};
	}, []);
	if (surface) {
		const o = new THREE.Object3D();
		eclats.forEach((e, i) => {
			const cyc = t / e.d + e.p, k = cyc % 1, n = Math.floor(cyc);
			const jx = Math.sin(n * 12.9 + i) * 0.5, jz = Math.cos(n * 7.3 + i * 2.1) * 0.5;
			const x = (((e.x + jx + 1.5) % 1) - 0.5) * surface.largeur, z = (((e.z + jz + 1.5) % 1) - 0.5) * surface.longueur + (surface.z ?? 0);
			o.position.set(x, surface.y + 0.012, z);
			o.scale.set((0.05 + k * 0.3) * e.s, 0.35 * (1 - k), (0.05 + k * 0.3) * e.s);
			o.updateMatrix();
			anneaux.setMatrixAt(i, o.matrix);
			for (let j = 0; j < 7; j++) {
				const a = (j / 7) * 6.283 + e.g, r = k * 0.34 * e.s;
				o.position.set(x + Math.cos(a) * r, surface.y + 0.02 + (k - k * k) * 1.9 * e.s * (0.6 + 0.4 * Math.sin(j * 5 + i)), z + Math.sin(a) * r);
				o.scale.setScalar(0.022 * e.s * (1 - k * 0.6) * Math.min(1, force * 1.2));
				o.updateMatrix();
				gouttes.setMatrixAt(i * 7 + j, o.matrix);
			}
		});
		anneaux.instanceMatrix.needsUpdate = gouttes.instanceMatrix.needsUpdate = true;
	}
	if (force <= 0) return null;
	return (
		<>
			{sansTrainees ? null : <mesh geometry={geo} material={mat} frustumCulled={false} renderOrder={20} />}
			{surface ? <><primitive object={anneaux} renderOrder={8} /><primitive object={gouttes} renderOrder={9} /></> : null}
		</>
	);
};
