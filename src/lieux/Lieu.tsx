import {useThree} from '@react-three/fiber';
import {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {NeigeTable} from './Exterieurs';
import type {GLTF} from 'three/examples/jsm/loaders/GLTFLoader.js';

/** Échelle : 80 unités = 1 m (le téléphone fait 12 unités = 15 cm). */
export const ECH = 80;
export type NomLieu = 'bureau' | 'terrasse' | 'hiver';
export type Matiere = {diff: THREE.Texture; relief: THREE.Texture; rug: THREE.Texture};
export type TexLieux = {
	salon: THREE.Texture; place: THREE.Texture; parc: THREE.Texture; main: THREE.BufferGeometry; gant: THREE.BufferGeometry; bois: Matiere; planches: Matiere;
	livres: GLTF; plante: GLTF;
};

/** Le décor photo (CC0) entoure la table ; il donne aussi l'ambiance et les reflets. */
const Fond: React.FC<{tex: THREE.Texture; rot: number; gain: number; sol: THREE.Color; ambiance: number; blanc?: [number, number, number]}> = ({tex, rot, gain, sol, ambiance, blanc = [1, 1, 1]}) => {
	const {gl, scene} = useThree();
	const {mat, env} = useMemo(() => {
		const mk = (e: number) => new THREE.ShaderMaterial({
			side: THREE.BackSide, depthWrite: false, fog: false,
			uniforms: {s: {value: tex}, r: {value: rot}, g: {value: gain}, e: {value: e}, sol: {value: sol}, wb: {value: new THREE.Vector3(...blanc)}},
			vertexShader: e
				? 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }'
				: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
			fragmentShader: `varying vec3 d; uniform sampler2D s; uniform float r,g,e; uniform vec3 sol,wb;
				void main(){ vec3 v=normalize(d); vec2 uv=vec2(fract(atan(v.z,v.x)/6.2831853+.5+r),asin(clamp(v.y,-1.,1.))/3.14159265+.5);
				vec3 c=textureLod(s,uv,0.).rgb; c=.155*c/(1.035-min(c,vec3(.985)))*g*wb; c=mix(vec3(dot(c,vec3(.21,.72,.07))),c,.78);
				if(e>.5) c=mix(sol,c,smoothstep(-.12,.0,v.y));
				gl_FragColor=vec4(c,1.); }`,
		});
		const sc = new THREE.Scene();
		sc.add(new THREE.Mesh(new THREE.SphereGeometry(10, 64, 40), mk(1)));
		const p = new THREE.PMREMGenerator(gl), rt = p.fromScene(sc, 0, 0.1, 50);
		p.dispose();
		return {mat: mk(0), env: rt.texture};
	}, [tex, rot, gain]);
	useLayoutEffect(() => { scene.environment = env; scene.environmentRotation.set(0, 0, 0); scene.environmentIntensity = ambiance; }, [env, ambiance]);
	return <mesh material={mat} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[100, 64, 40]} /></mesh>;
};

const Soleil: React.FC<{dir: THREE.Vector3; force: number; doux: number; couleur: [number, number, number]}> = ({dir, force, doux, couleur}) => (
	<directionalLight color={new THREE.Color(...couleur)} intensity={force} castShadow position={dir.clone().multiplyScalar(170)}
		shadow-mapSize={[4096, 4096]} shadow-bias={-0.0003} shadow-normalBias={0.02} shadow-radius={doux}
		shadow-camera-left={-46} shadow-camera-right={46} shadow-camera-top={46} shadow-camera-bottom={-46} shadow-camera-near={5} shadow-camera-far={330} />
);

/** Fenêtre à croisillons, hors champ : elle découpe la lumière du soleil sur la table. */
const Fenetre: React.FC<{dir: THREE.Vector3}> = ({dir}) => {
	const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir), [dir]);
	const p = dir.clone().multiplyScalar(110).add(new THREE.Vector3(3, 0, 2));
	const L = 44, H = 50;
	const b: [number, number, number, number][] = [
		[-L / 2 - 50, 0, 100, 240], [L / 2 + 50, 0, 100, 240], [0, H / 2 + 50, L, 100], [0, -H / 2 - 50, L, 100],
		[0, 0, 2.6, H], [0, 9, L, 1.8], [0, -9, L, 1.8],
	];
	return <group position={p} quaternion={q}>{b.map(([x, y, w, h], i) => (
		<mesh key={i} position={[x, y, 0]} castShadow><boxGeometry args={[w, h, 1.5]} /><meshBasicMaterial colorWrite={false} depthWrite={false} /></mesh>
	))}</group>;
};

const Plateau: React.FC<{m: Matiere; L: number; P: number; z: number; taille: number; mouille?: number; teinte?: THREE.Color; tour?: boolean}> = ({m, L, P, z, taille, mouille = 0, teinte, tour}) => {
	const geo = useMemo(() => {
		const g = new RoundedBoxGeometry(L, 2.6, P, 5, 0.5), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
		for (let i = 0; i < p.count; i++) {
			const x = p.getX(i), y = p.getY(i), zz = p.getZ(i);
			const a = Math.abs(n.getX(i)) > 0.7 ? y : x, b = Math.abs(n.getZ(i)) > 0.7 ? y : zz;
			if (tour) u.setXY(i, b / taille, a / taille); else u.setXY(i, a / taille, b / taille);
		}
		return g;
	}, [L, P, taille]);
	const mat = useMemo(() => new THREE.MeshPhysicalMaterial({map: m.diff, normalMap: m.relief, roughnessMap: m.rug, color: teinte ?? 0xffffff}), [m]);
	mat.roughness = 1 - 0.55 * mouille;
	mat.clearcoat = 0.12 + 0.5 * mouille;
	mat.clearcoatRoughness = 0.4 - 0.32 * mouille;
	return <mesh geometry={geo} material={mat} position={[0, -1.3, z]} castShadow receiveShadow />;
};

const Objet: React.FC<{g: GLTF; garder?: (nom: string) => boolean; position?: [number, number, number]; tour?: number}> = ({g, garder, position = [0, 0, 0], tour = 0}) => {
	const o = useMemo(() => {
		const c = g.scene.clone(true), suppr: THREE.Object3D[] = [];
		c.traverse((x) => { if ((x as THREE.Mesh).isMesh) { x.castShadow = x.receiveShadow = true; if (garder && !garder(x.name)) suppr.push(x); } });
		suppr.forEach((x) => x.removeFromParent());
		return c;
	}, [g]);
	return <group position={position} rotation-y={tour} scale={ECH}><primitive object={o} /></group>;
};

/** Pile de livres posés à plat. */
const Livres: React.FC<{g: GLTF; position: [number, number, number]; tour: number}> = ({g, position, tour}) => {
	const pile = useMemo(() => {
		let y = 0;
		return [['01', 0.05], ['14', -0.12], ['07', 0.2]].map(([n, a]) => {
			const src = g.scene.getObjectByName(`book_encyclopedia_set_01_book${n}`)!.clone(true);
			src.position.set(0, 0, 0);
			src.rotation.set(0, 0, Math.PI / 2);
			const gr = new THREE.Group();
			gr.add(src);
			const bo = new THREE.Box3().setFromObject(gr), ct = bo.getCenter(new THREE.Vector3());
			src.position.set(-ct.x, y - bo.min.y, -ct.z);
			y += bo.max.y - bo.min.y;
			gr.rotation.y = a as number;
			gr.traverse((x) => { x.castShadow = x.receiveShadow = true; });
			return gr;
		});
	}, [g]);
	return <group position={position} rotation-y={tour} scale={ECH}>{pile.map((p, i) => <primitive key={i} object={p} />)}</group>;
};

/** Tasse de café en céramique, 8 cm de diamètre. */
export const Tasse: React.FC<{position: [number, number, number]; tour?: number; couleur?: THREE.Color}> = ({position, tour = 0, couleur = new THREE.Color(0.78, 0.76, 0.71)}) => {
	const g = useMemo(() => {
		const pt = [[0, 0.12], [2.1, 0.12], [2.25, 0], [2.5, 0.05], [2.75, 0.4], [3.15, 1.6], [3.25, 3], [3.25, 7], [3.2, 7.14], [3.05, 7.16], [2.97, 7], [2.95, 3], [2.8, 1.4], [2.3, 0.6], [0, 0.5]];
		const c = new THREE.CatmullRomCurve3([[3.15, 5.9], [4.4, 6.1], [5.15, 5], [5, 3.2], [4.1, 2], [3.1, 1.75]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
		return {corps: new THREE.LatheGeometry(pt.map(([r, y]) => new THREE.Vector2(r, y)), 72), anse: new THREE.TubeGeometry(c, 40, 0.42, 16)};
	}, []);
	const m = useMemo(() => new THREE.MeshPhysicalMaterial({color: couleur, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.12, side: THREE.DoubleSide}), []);
	return (
		<group position={position} rotation-y={tour}>
			<mesh geometry={g.corps} material={m} castShadow receiveShadow />
			<mesh geometry={g.anse} material={m} castShadow receiveShadow />
			<mesh position-y={6} rotation-x={-Math.PI / 2} receiveShadow><circleGeometry args={[2.96, 48]} /><meshPhysicalMaterial color={new THREE.Color(0.045, 0.018, 0.008)} roughness={0.08} /></mesh>
		</group>
	);
};

const DIR_BUREAU = new THREE.Vector3(-0.92, 0.82, -0.34).normalize();
const DIR_TERRASSE = new THREE.Vector3(-0.6, 1.1, -0.2).normalize();

/** Le lieu où l'objet est vraiment utilisé. Dessus de table à y = 0. */
export const Lieu: React.FC<{nom: NomLieu; tex: TexLieux; mouille?: number}> = ({nom, tex, mouille = 0}) =>
	nom === 'bureau' ? (
		<>
			<Fond tex={tex.salon} rot={0.54} gain={1.25} sol={new THREE.Color(0.15, 0.115, 0.08)} ambiance={1.2} blanc={[0.86, 1, 1.42]} />
			<Soleil dir={DIR_BUREAU} force={5.2} doux={3.5} couleur={[1, 0.955, 0.88]} />
			<Fenetre dir={DIR_BUREAU} />
			<Plateau m={tex.bois} L={128} P={60} z={-9} taille={44} teinte={new THREE.Color(0.86, 0.92, 1.0)} tour />
			<Tasse position={[-17.5, 0, -8.5]} tour={2.4} />
			<Livres g={tex.livres} position={[-32, 0, -23]} tour={0.5} />
			<Objet g={tex.plante} position={[-8.5, 0, -33]} tour={1} />
		</>
	) : nom === 'hiver' ? (
		<>
			<Fond tex={tex.parc} rot={0.09} gain={1.15} sol={new THREE.Color(0.42, 0.46, 0.52)} ambiance={0.95} />
			<Soleil dir={DIR_TERRASSE} force={1.9} doux={7} couleur={[1, 0.96, 0.9]} />
			<Plateau m={tex.planches} L={96} P={62} z={-8} taille={62} teinte={new THREE.Color(1.5, 1.4, 1.3)} tour />
			<NeigeTable />
		</>
	) : (
		<>
			<Fond tex={tex.place} rot={0.12} gain={1.9} sol={new THREE.Color(0.10, 0.09, 0.08)} ambiance={0.95} />
			<Soleil dir={DIR_TERRASSE} force={1.0} doux={9} couleur={[0.93, 0.97, 1]} />
			<Plateau m={tex.planches} L={96} P={62} z={-8} taille={62} mouille={mouille} teinte={new THREE.Color(2.1, 1.85, 1.55)} tour />
			<Tasse position={[-11.5, 0, -9.5]} tour={2.4} />
		</>
	);
