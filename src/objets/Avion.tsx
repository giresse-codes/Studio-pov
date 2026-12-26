import {useMemo} from 'react';
import * as THREE from 'three';
import {avecRelief} from './Mains';

type V3 = [number, number, number];
/** Avion de ligne sans marque : 1 unité = 10 cm, nez vers -x. */
const lisse = (P: V3[][], ferme = true) => { const N = P[0].length, p: number[] = [], id: number[] = []; P.forEach((s) => s.forEach((q) => p.push(...q))); for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < N - (ferme ? 0 : 1); j++) { const a = i * N + j, b = i * N + ((j + 1) % N); id.push(a, b, a + N, b, b + N, a + N); } const n = P.length - 1; for (let j = 1; j < N - 1; j++) id.push(n * N, n * N + j, n * N + j + 1); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); return g; };
const profil = (n = 44) => new Array(n).fill(0).map((_, i): [number, number] => { const a = (i / n) * Math.PI * 2, x = 0.5 - 0.5 * Math.cos(a), e = 0.6 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4); return [x, (a < Math.PI ? 1 : -1) * e + 0.02 * Math.sin(Math.PI * x)]; });
/** Sections : [bord d'attaque x, y, envergure z, corde]. */
const aile = (S: [number, number, number, number][], vertical = false) => { const f = profil(); return lisse(S.map(([x, y, z, c]) => f.map(([u, v]): V3 => vertical ? [x + u * c, y, z + v * c * 0.8] : [x + u * c, y + v * c, z]))); };
export const Avion: React.FC = () => {
	const g = useMemo(() => {
		const R = 19.8, coupe: [number, number, number][] = [[-187, 0.02, -5], [-186, 3.2, -4.9], [-183, 6.6, -4.5], [-178, 10, -3.6], [-171, 13.6, -2.3], [-162, 16.8, -1.0], [-150, 19, -0.2], [-138, R, 0], [90, R, 0], [112, 18.6, 1.0], [135, 14.8, 4.0], [158, 9.4, 7.6], [176, 4.6, 10.2], [186, 1.6, 11.6], [187, 0.02, 11.7]];
		const xs: number[] = []; for (let i = 0; i < coupe.length - 1; i++) { const n = i === 7 ? 40 : 7; for (let k = 0; k < n; k++) xs.push(coupe[i][0] + ((coupe[i + 1][0] - coupe[i][0]) * k) / n); } xs.push(187);
		const c = new THREE.CatmullRomCurve3(coupe.map(([x, r, y]) => new THREE.Vector3(x, r, y)), false, 'centripetal'), pts = c.getPoints(900);
		const fus = lisse(xs.map((x) => { const q = pts.reduce((a, b) => Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a); return new Array(96).fill(0).map((_, j): V3 => { const a = -(j / 96) * Math.PI * 2; return [x, q.z + q.y * Math.cos(a), q.y * Math.sin(a)]; }); }));
		const lathe = (p: [number, number][]) => { const q = new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), 72); q.rotateZ(-Math.PI / 2); return q; };
		return {fus, aile: aile([[-46, -9, 0, 74], [-34, -8.4, 19, 66], [2, -5, 62, 42], [68, 1.5, 158, 17], [72, 2.6, 164, 14], [77, 7, 168, 10], [84, 15, 170.5, 5.5]]), stab: aile([[132, 8, 0, 34], [138, 8.6, 9, 31], [166, 12, 62, 12], [167.5, 12.2, 64, 8]]), derive: aile([[104, 12, 0, 66], [122, 24, 0, 46], [160, 72, 0, 23], [162, 74, 0, 19]], true),
			nacelle: lathe([[8.4, -15], [9.6, -17.4], [10.8, -17], [11.9, -13], [12.3, -4], [11.6, 8], [9.6, 19], [9.2, 19], [10.6, 6], [10.2, -8], [8.4, -15]]), coeur: lathe([[0.01, 30], [2.6, 25], [5.4, 14], [6.2, 6], [0.01, 6]]), cone: lathe([[0.01, -14.5], [1.6, -12.4], [2.8, -9], [0.01, -9]])};
	}, []);
	const m = useMemo(() => {
		const b = (c: V3, r = 0.28) => new THREE.MeshPhysicalMaterial({color: new THREE.Color(...c), roughness: r, clearcoat: 0.9, clearcoatRoughness: 0.08, side: THREE.DoubleSide});
		return {fus: avecRelief(b([0.86, 0.87, 0.88]), 'return 0.;', 0.0, `{ float ly=vO.y; diffuseColor.rgb=mix(vec3(.30,.34,.39),diffuseColor.rgb,smoothstep(-8.6,-8.2,ly-.0*vO.x)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.22,.36),smoothstep(-8.6,-8.4,ly)*smoothstep(-7.2,-7.4,ly));
			float wx=mod(vO.x+260.,5.2)-2.6, e=length(vec2(wx/1.15,(ly-3.4)/1.75)); if(vO.x>-140.&&vO.x<112.){ diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.45,.48),smoothstep(1.5,1.38,e)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.022,.035,.055),smoothstep(1.04,.94,e)); }
			for(int i=0;i<3;i++){ float dx=i==0?-150.:i==1?118.:-22.; vec2 q=abs(vec2(vO.x-dx,ly-(i==2?3.:-.5)))-(i==2?vec2(2.6,4.6):vec2(4.4,8.6)); float d=length(max(q,0.))+min(max(q.x,q.y),0.)-1.; diffuseColor.rgb*=1.-.55*smoothstep(.28,.08,abs(d)); }
			float an=atan(vO.z,ly+3.4), s=vO.x+176.+abs(an)*2.2; if(abs(an)<1.25&&s>0.&&s<7.4){ float k=mod(abs(an),.42); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.015,.022,.032),smoothstep(0.,.3,s)*smoothstep(7.4,7.1,s)*smoothstep(.0,.03,k-.02)*smoothstep(.42,.39,k)); } }`),
			aile: avecRelief(b([0.60, 0.63, 0.66], 0.34), 'return 0.;', 0.0, 'diffuseColor.rgb*=1.-.35*smoothstep(.35,.1,abs(mod(vO.z+300.,26.)-13.))*step(20.,abs(vO.z));'), derive: b([0.10, 0.22, 0.36]), blanc: b([0.80, 0.81, 0.82]), metal: new THREE.MeshPhysicalMaterial({color: '#8b8f95', metalness: 0.85, roughness: 0.3, side: THREE.DoubleSide}), noir: b([0.02, 0.022, 0.026], 0.5)};
	}, []);
	const O = {castShadow: true, receiveShadow: true};
	return <group><mesh geometry={g.fus} material={m.fus} {...O} />{[1, -1].map((s) => <group key={s} scale={[1, 1, s]}><mesh geometry={g.aile} material={m.aile} {...O} /><mesh geometry={g.stab} material={m.aile} {...O} />
		<group position={[-34, -20.5, 57]}><mesh geometry={g.nacelle} material={m.blanc} {...O} /><mesh geometry={g.coeur} material={m.metal} {...O} /><mesh geometry={g.cone} material={m.noir} /><mesh rotation-y={-Math.PI / 2} position-x={-8.6}><circleGeometry args={[9.4, 48]} /><primitive object={m.noir} attach="material" /></mesh>
			<mesh position={[13, 10.6, 0]} rotation-z={0.10} material={m.blanc} {...O}><boxGeometry args={[34, 7, 2]} /></mesh></group></group>)}<mesh geometry={g.derive} material={m.derive} {...O} /></group>;
};
