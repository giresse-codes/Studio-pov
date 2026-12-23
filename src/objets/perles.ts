import * as THREE from 'three';
/** Goutte ou bulle : presque transparente au centre, bord net et petit reflet franc. */
export const matierePerle = (teinte: [number, number, number], bord = 0.8, coeur = 0.06) => new THREE.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {c: {value: new THREE.Vector3(...teinte)}, b: {value: bord}, k: {value: coeur}},
	vertexShader: `varying vec3 n,v; void main(){ vec4 p=vec4(position,1.); vec3 m=normal;
		#ifdef USE_INSTANCING
		p=instanceMatrix*p; m=mat3(instanceMatrix)*m;
		#endif
		vec4 q=modelViewMatrix*p; n=normalize(normalMatrix*m); v=normalize(-q.xyz); gl_Position=projectionMatrix*q; }`,
	fragmentShader: `varying vec3 n,v; uniform vec3 c; uniform float b,k; void main(){ vec3 N=normalize(n); float f=pow(1.-clamp(dot(N,v),0.,1.),2.2);
		float h=smoothstep(.93,.985,dot(N,normalize(v*.6+vec3(-.25,.75,.3)))), h2=smoothstep(.9,.99,dot(N,normalize(v*.6+vec3(.35,-.6,.2))))*.35;
		gl_FragColor=vec4(c*(1.+2.6*h+.5*h2),clamp(k+b*f+h+h2,0.,1.)); }`});
