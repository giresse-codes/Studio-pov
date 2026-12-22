import {useFrame, useThree} from '@react-three/fiber';
import {useMemo} from 'react';
import * as THREE from 'three';
import {FullScreenQuad} from 'three/examples/jsm/postprocessing/Pass.js';

const V = `varying vec2 uv_; void main(){ uv_=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const PROF = `uniform sampler2D tP; uniform vec2 nf; uniform mat4 ip; varying vec2 uv_;
float lin(float d){ float z=d*2.-1.; return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x)); }
vec3 pv(vec2 u){ vec4 p=ip*vec4(u*2.-1., texture2D(tP,u).r*2.-1.,1.); return p.xyz/p.w; }`;
const q = (frag: string, uniforms: Record<string, THREE.IUniform>) =>
	new FullScreenQuad(new THREE.ShaderMaterial({vertexShader: V, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false}));

export type Optique = {/** distance de netteté */ nettete?: number; /** 0 = tout net */ flou?: number; /** flou de mouvement radial/directionnel, 0→1 */ mouvement?: number; dirMouvement?: [number, number]};

/** Rendu final : occlusion ambiante, profondeur de champ, halo léger, flou de mouvement, courbe photo. */
export const Rendu: React.FC<Optique & {exposition?: number}> = ({nettete = 10, flou = 0, mouvement = 0, dirMouvement = [0, 1], exposition = 1}) => {
	const {gl, size, viewport} = useThree();
	const W = Math.round(size.width * viewport.dpr), H = Math.round(size.height * viewport.dpr);
	const r = useMemo(() => {
		const hf = {type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter};
		const scene = new THREE.WebGLRenderTarget(W, H, {...hf, samples: 4});
		scene.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType);
		const w2 = W >> 1, h2 = H >> 1;
		const mk = (w: number, h: number) => new THREE.WebGLRenderTarget(w, h, {...hf, depthBuffer: false});
		const cibles = {scene, ao: mk(w2, h2), ao2: mk(w2, h2), net: mk(W, H), br: mk(W >> 2, H >> 2), br2: mk(W >> 2, H >> 2), fo: mk(w2, h2)};
		const cam = () => ({tP: {value: scene.depthTexture}, nf: {value: new THREE.Vector2()}, ip: {value: new THREE.Matrix4()}});
		return {
			...cibles,
			ao_: q(`${PROF} uniform float ech;
				float h(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
				void main(){ float d=texture2D(tP,uv_).r; if(d>.99999){ gl_FragColor=vec4(1.); return; }
				vec3 p=pv(uv_); vec3 n=normalize(cross(dFdx(p),dFdy(p))); float z=-p.z;
				float occ=0., a0=h(gl_FragCoord.xy)*6.2831;
				for(int j=0;j<2;j++){ float R=j==0?.45:1.6; float rp=clamp(R*ech/z,.002,.12);
				 for(int i=0;i<9;i++){ float f=(float(i)+.6)/9.; float a=a0+float(i)*2.39996;
				  vec2 u=uv_+vec2(cos(a),sin(a)*${(1080 / 1920).toFixed(4)})*rp*sqrt(f);
				  vec3 v=pv(u)-p; float l=length(v); occ+=max(0.,dot(v/max(l,1e-4),n)-.12)*smoothstep(R*1.6,R*.2,l); } }
				gl_FragColor=vec4(vec3(clamp(1.-occ/18.*2.3,0.,1.)),1.); }`, {...cam(), ech: {value: 1}}),
			flouAo: q(`${PROF} uniform sampler2D t; uniform vec2 dir; void main(){ float z=lin(texture2D(tP,uv_).r), s=0., w=0.;
				for(int i=-4;i<=4;i++){ vec2 u=uv_+dir*float(i); float q=exp(-abs(lin(texture2D(tP,u).r)-z)*6./(1.+z*.1))*exp(-float(i*i)/9.);
				s+=texture2D(t,u).r*q; w+=q; } gl_FragColor=vec4(vec3(s/w),1.); }`, {...cam(), t: {value: null}, dir: {value: new THREE.Vector2()}}),
			compo: q(`${PROF} uniform sampler2D t,ao; void main(){ vec3 c=min(texture2D(t,uv_).rgb,vec3(24.)); float z=lin(texture2D(tP,uv_).r);
				float o=mix(texture2D(ao,uv_).r,1.,smoothstep(40.,140.,z)); c*=mix(vec3(.10,.12,.14),vec3(1.),o); gl_FragColor=vec4(c,z); }`,
				{...cam(), t: {value: scene.texture}, ao: {value: null}}),
			brP: q(`varying vec2 uv_; uniform sampler2D t; void main(){ vec3 c=texture2D(t,uv_).rgb; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(1.3,3.,l),1.); }`, {t: {value: null}}),
			brF: q(`varying vec2 uv_; uniform sampler2D t; uniform vec2 dir; void main(){ vec3 s=vec3(0.); float w=0.; for(int i=-10;i<=10;i++){ float g=exp(-float(i*i)/40.); s+=texture2D(t,uv_+dir*float(i)).rgb*g; w+=g; } gl_FragColor=vec4(s/w,1.); }`, {t: {value: null}, dir: {value: new THREE.Vector2()}}),
			// profondeur de champ en demi-résolution (l'image nette garde sa pleine définition) ; alpha = débordement du premier plan flou
			dof: q(`varying vec2 uv_; uniform sampler2D t; uniform float net,fl,asp;
				float coc(float z){ return clamp(fl*abs(1./net-1./min(z,400.))*net,0.,1.)*.016; }
				void main(){ vec4 n=texture2D(t,uv_); float z0=n.a, c0=coc(z0), w=1., av=0.; vec3 s=n.rgb;
				  for(int i=0;i<56;i++){ float f=sqrt((float(i)+.5)/56.)*.016, a=float(i)*2.39996; vec4 q=texture2D(t,uv_+vec2(cos(a),sin(a)*asp)*f);
				   float cu=coc(q.a), ce=q.a>z0?min(cu,c0):cu; float g=smoothstep(f-.0012,f+.0012,ce);
				   s+=min(q.rgb,vec3(6.))*g; w+=g; av+=g*step(q.a,z0*.96); }
				  gl_FragColor=vec4(s/w,smoothstep(.0,.5,av/w)); }`, {t: {value: null}, net: {value: 10}, fl: {value: 0}, asp: {value: W / H}}),
			fin: q(`${PROF} uniform sampler2D t,br,fo; uniform float net,fl,mv,ex,asp; uniform vec2 dm;
				void main(){ vec4 n=texture2D(t,uv_); vec3 c=n.rgb;
				if(fl>0.){ vec4 f=texture2D(fo,uv_); float co=clamp(fl*abs(1./net-1./min(n.a,400.))*net,0.,1.)*.016;
				  c=mix(c,f.rgb,max(smoothstep(.0007,.0022,co),f.a)); }
				if(mv>0.){ vec3 s=vec3(0.); float j0=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); for(int i=0;i<18;i++){ float k=((float(i)+j0)/18.-.5)*mv; s+=texture2D(t,uv_+dm*k*.16+(uv_-.5)*k*.22).rgb; } c=s/18.; }
				c+=texture2D(br,uv_).rgb*.16; c*=ex;
				float g=dot(c,vec3(.2126,.7152,.0722)); c=max(mix(vec3(g),c,1.06),0.);
				c=1.035*c/(c+.155);   // courbe type film, sortie déjà en espace écran
				vec2 v=uv_-.5; c*=1.-.22*dot(v,v);
				gl_FragColor=vec4(c,1.); }`,
				{...cam(), t: {value: null}, br: {value: null}, fo: {value: null}, net: {value: 10}, fl: {value: 0}, mv: {value: 0}, ex: {value: 1}, asp: {value: W / H}, dm: {value: new THREE.Vector2()}}),
		};
	}, [W, H]);

	useFrame(({scene, camera}) => {
		const c = camera as THREE.PerspectiveCamera;
		gl.shadowMap.enabled = true;
		gl.shadowMap.type = THREE.PCFSoftShadowMap;
		gl.toneMapping = THREE.NoToneMapping;
		gl.localClippingEnabled = true;
		const passe = (p: FullScreenQuad, cible: THREE.WebGLRenderTarget | null, u: Record<string, unknown> = {}) => {
			const un = (p.material as THREE.ShaderMaterial).uniforms;
			if (un.nf) { un.nf.value.set(c.near, c.far); un.ip.value.copy(c.projectionMatrixInverse); }
			for (const k in u) un[k].value = u[k];
			gl.setRenderTarget(cible);
			p.render(gl);
		};
		gl.setRenderTarget(r.scene);
		gl.clear();
		gl.render(scene, c);
		passe(r.ao_, r.ao, {ech: 1 / (2 * Math.tan((c.fov * Math.PI) / 360) * c.aspect)});
		passe(r.flouAo, r.ao2, {t: r.ao.texture, dir: new THREE.Vector2(2 / W, 0)});
		passe(r.flouAo, r.ao, {t: r.ao2.texture, dir: new THREE.Vector2(0, 2 / H)});
		passe(r.compo, r.net, {ao: r.ao.texture});
		passe(r.brP, r.br, {t: r.net.texture});
		passe(r.brF, r.br2, {t: r.br.texture, dir: new THREE.Vector2(4 / W, 0)});
		passe(r.brF, r.br, {t: r.br2.texture, dir: new THREE.Vector2(0, 4 / H)});
		if (flou > 0 && mouvement === 0) passe(r.dof, r.fo, {t: r.net.texture, net: nettete, fl: flou});
		passe(r.fin, null, {t: r.net.texture, fo: r.fo.texture, br: r.br.texture, net: nettete, fl: mouvement === 0 ? flou : 0, mv: mouvement, ex: exposition, dm: new THREE.Vector2(...dirMouvement)});
	}, 1);
	return null;
};
