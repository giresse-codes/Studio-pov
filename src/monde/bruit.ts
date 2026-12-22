// Hasard reproductible et bruit : tout le monde doit être identique d'une image à l'autre.
export const hasard = (graine: number) => {
	let a = graine >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
};

const h2 = (x: number, y: number) => {
	const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
	return s - Math.floor(s);
};
export const bruit2 = (x: number, y: number) => {
	const ix = Math.floor(x), iy = Math.floor(y);
	const fx = x - ix, fy = y - iy;
	const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
	const a = h2(ix, iy), b = h2(ix + 1, iy), c = h2(ix, iy + 1), d = h2(ix + 1, iy + 1);
	return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
export const lisse = (a: number, b: number, x: number) => {
	const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
	return t * t * (3 - 2 * t);
};

/** Relief : plat autour de l'objet, collines douces au loin. */
export const hauteur = (x: number, z: number) => {
	const r = Math.hypot(x, z);
	const k = lisse(22, 150, r);
	const grand = bruit2(x * 0.0085 + 3.1, z * 0.0085 + 7.7) - 0.42;
	const moyen = bruit2(x * 0.027 + 11, z * 0.027 + 5) - 0.5;
	return k * (grand * 11 + moyen * 2.5) + (bruit2(x * 0.16, z * 0.16) - 0.5) * 0.35 * lisse(8, 18, r);
};

/** Teinte de l'herbe, partagée par le sol et les brins pour qu'ils se fondent. */
export const GLSL_HERBE = /* glsl */ `
float hh(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float nn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*nn(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }
vec3 teinteHerbe(vec2 p){
  float g=fb(p*.022+4.), m=fb(p*.13+9.), f=fb(p*.7);
  vec3 vif=vec3(.135,.300,.030), sombre=vec3(.060,.178,.022), jaune=vec3(.265,.345,.050);
  vec3 c=mix(sombre,vif,smoothstep(.28,.62,g*.55+m*.45));
  c=mix(c,jaune,smoothstep(.52,.78,m)*.55);
  return c*(.80+.42*f);
}`;
