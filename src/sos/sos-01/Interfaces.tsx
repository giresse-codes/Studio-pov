import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {clamp, prog} from '../../lib/anim';
import {FONT, MONO} from '../../lib/fonts';

/* L'écran du portable, filmé de tout près (contenu lisible sur un téléphone). Zone utile : x 54 à 918, y 240 à 1310. */

const R: React.CSSProperties = {position: 'absolute', boxSizing: 'border-box'};
export const ROUGE = '#ff5c52', VERT = '#4fd07f', JAUNE = '#ffd84a';

/** Dalle inclinée, reflets, bord du portable */
export const PleinEcran: React.FC<{fond?: string; z?: [number, number]; duree: number; sens?: number; children: React.ReactNode}> = ({fond = '#11141d', z = [1, 1.05], duree, sens = 1, children}) => {
  const f = useCurrentFrame();
  const p = clamp(f / duree);
  return (
    <AbsoluteFill style={{background: fond, perspective: 2400}}>
      <AbsoluteFill style={{background: fond, transformOrigin: '45% 42%', transform: `rotateY(${sens * interpolate(p, [0, 1], [-5, -1.5])}deg) rotateX(${interpolate(p, [0, 1], [3.5, 1])}deg) scale(${interpolate(p, [0, 1], z)})`}}>
        {children}
        <AbsoluteFill style={{background: `linear-gradient(${112 + 6 * p}deg, transparent ${22 + 14 * p}%, rgba(255,255,255,.05) ${27 + 14 * p}%, rgba(255,255,255,.015) ${44 + 14 * p}%, transparent ${45 + 14 * p}%)`}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Frappe: React.FC<{t: string; de: number; a: number; cles?: string[]}> = ({t, de, a, cles = []}) => {
  const f = useCurrentFrame();
  const n = Math.floor(clamp((f - de) / (a - de)) * t.length);
  const vu = t.slice(0, n);
  const parts = cles.length ? vu.split(new RegExp(`(${cles.join('|')})`)) : [vu];
  return <>{parts.map((x, i) => <span key={i} style={{color: cles.includes(x) ? '#8a4b00' : undefined}}>{x}</span>)}{f % 16 < 9 && f < a + 20 && <span style={{color: '#e2564a'}}>|</span>}</>;
};

export const EnTete: React.FC<{titre: string}> = ({titre}) => (
  <div style={{...R, left: -200, right: -200, top: -200, height: 450, paddingLeft: 200, background: '#1a1f2c', borderBottom: '3px solid #2b3244'}}>
    {['#ff6159', '#ffbd2e', '#28c941'].map((c, i) => <div key={c} style={{...R, left: 264 + i * 48, top: 382, width: 28, height: 28, borderRadius: 20, background: c}} />)}
    <div style={{...R, left: 426, top: 364, fontFamily: FONT, fontWeight: 600, fontSize: 48, color: '#cdd5ea'}}>{titre}</div>
  </div>
);
const Robot: React.FC<{t?: number}> = ({t = 104}) => (
  <svg width={t} height={t} viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="#5b6cf0" /><rect x="22" y="32" width="56" height="42" rx="12" fill="#fff" /><circle cx="39" cy="52" r="6" fill="#1a1f2c" /><circle cx="61" cy="52" r="6" fill="#1a1f2c" /><path d="M50 32V20" stroke="#fff" strokeWidth="5" /><circle cx="50" cy="18" r="6" fill={JAUNE} /></svg>
);

/** Discussion avec l'IA. */
export const Discussion: React.FC<{texte: string; de: number; a: number; envoi: number; reponse?: string; duree: number; taille?: number; cles?: string[]; bon?: boolean}> = ({texte, de, a, envoi, reponse, duree, taille = 92, cles, bon}) => {
  const f = useCurrentFrame();
  const s = prog(f, envoi, 6);
  return (
    <PleinEcran duree={duree} fond={bon ? '#141a20' : '#11141d'}>
      <EnTete titre="Ton IA préférée" />
      <div style={{...R, left: 64, top: 300, display: 'flex', gap: 24, alignItems: 'center', fontFamily: FONT, fontWeight: 500, fontSize: 52, color: '#97a2bf'}}><Robot />Un souci ?</div>
      <div style={{...R, right: 150, top: 470, maxWidth: 800, minWidth: 420, padding: '40px 46px', borderRadius: '52px 52px 14px 52px', background: bon ? '#bff0cb' : '#ffe2a3', color: '#231a10', fontFamily: FONT, fontWeight: 600, fontSize: taille, lineHeight: 1.12, transform: `scale(${1 + 0.05 * Math.sin(s * Math.PI)})`, transformOrigin: '100% 100%', boxShadow: '0 24px 60px rgba(0,0,0,.45)'}}>
        <span style={{position: 'relative', display: 'block'}}><span style={{visibility: 'hidden'}}>{texte}</span><span style={{position: 'absolute', inset: 0}}><Frappe t={texte} de={de} a={a} cles={cles} /></span></span>
      </div>
      {reponse && f > envoi + 6 && (
        <div style={{...R, left: 64, top: 1010, display: 'flex', gap: 24, alignItems: 'flex-end', transform: `translateY(${40 * (1 - prog(f, envoi + 6, 8))}px)`, opacity: prog(f, envoi + 6, 5)}}>
          <Robot /><div style={{padding: '32px 40px', borderRadius: '44px 44px 44px 12px', background: '#262d40', color: '#e8edfb', fontFamily: FONT, fontWeight: 600, fontSize: 64}}>{f < envoi + 20 ? <span style={{letterSpacing: 10}}>{'•'.repeat(1 + (Math.floor(f / 4) % 3))}</span> : reponse}</div>
        </div>
      )}
    </PleinEcran>
  );
};

const FICHIERS = ['index.html', 'style.css', 'script.js', 'panier.js', 'menu.html', 'couleurs.css', 'photos.js', 'contact.html', 'config.js', 'tout-refait.js'];
export const DixFichiers: React.FC<{duree: number}> = ({duree}) => {
  const f = useCurrentFrame();
  const n = Math.min(10, 1 + Math.floor(f / 3.2));
  return (
    <PleinEcran duree={duree} z={[1, 1.09]} sens={-1}>
      <EnTete titre="Modifications de l'IA" />
      {FICHIERS.slice(0, n).map((x, i) => {
        const p = prog(f, i * 3.2, 5);
        return (
          <div key={x} style={{...R, left: 60, top: 286 + i * 86, width: 850, height: 76, borderRadius: 18, background: i % 2 ? '#1b2130' : '#202738', display: 'flex', alignItems: 'center', padding: '0 28px', fontFamily: MONO, fontWeight: 700, fontSize: 44, color: '#dfe6f7', transform: `translateX(${(1 - p) * 160}px)`, opacity: p}}>
            <span style={{flex: 1}}>{x}</span><span style={{color: VERT, marginRight: 24}}>+{[48, 130, 212, 77, 64, 95, 38, 51, 29, 640][i]}</span><span style={{color: ROUGE}}>−{[31, 88, 97, 60, 12, 40, 33, 47, 8, 0][i]}</span>
          </div>
        );
      })}
      <div style={{...R, right: 172, top: 1130, padding: '18px 40px', borderRadius: 30, background: ROUGE, color: '#fff', fontFamily: FONT, fontWeight: 700, fontSize: 84, transform: `rotate(-4deg) scale(${0.6 + 0.4 * prog(f, 26, 7)})`, opacity: prog(f, 26, 4)}}>10 fichiers…</div>
    </PleinEcran>
  );
};

export const Curseur: React.FC<{x: number; y: number; clic?: number}> = ({x, y, clic = 0}) => (
  <svg width={130} height={150} viewBox="0 0 52 60" style={{...R, left: x, top: y, transform: `scale(${1 - 0.18 * clic})`, transformOrigin: '0 0', filter: 'drop-shadow(0 8px 10px rgba(0,0,0,.45))'}}><path d="M3 3V46L14 36L21 53L29 50L22 33H37Z" fill="#17181d" stroke="#fff" strokeWidth={3.4} strokeLinejoin="round" /></svg>
);

const BarreNav: React.FC<{url?: string}> = ({url = 'boulangerie-nadia.fr'}) => (
  <div style={{...R, left: -200, right: -200, top: -200, height: 450, background: '#dfe3ea'}}>
    <div style={{...R, left: 260, top: 350, width: 846, height: 76, borderRadius: 40, background: '#fff', display: 'flex', alignItems: 'center', paddingLeft: 36, fontFamily: FONT, fontWeight: 500, fontSize: 44, color: '#4a5162'}}>{url}</div>
  </div>
);

/** Clic droit > Inspecter. Temps en images : clic (menu), choix (survol), valide (clic) */
export const ClicDroit: React.FC<{duree: number; clic: number; choix: number; valide: number; url?: string}> = ({duree, clic, choix, valide, url}) => {
  const f = useCurrentFrame();
  const m = prog(f, clic, 5, Easing.out(Easing.back(1.6)));
  const k = prog(f, choix - 14, 13);
  const cx = interpolate(f, [0, clic - 3], [760, 300], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)}) + 440 * k;
  const cy = interpolate(f, [0, clic - 3], [1240, 440], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)}) + 646 * k;
  const appui = Math.max(1 - Math.abs(f - clic) / 4, 1 - Math.abs(f - valide) / 4, 0);
  const zoom = 1 + 0.16 * prog(f, choix - 6, 12);
  return (
    <PleinEcran duree={duree} fond="#ffffff">
      <div style={{position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '38% 58%'}}>
        <BarreNav url={url} />
        {f >= clic && f < clic + 12 && <div style={{...R, left: 306 - (f - clic) * 9, top: 446 - (f - clic) * 9, width: (f - clic) * 18, height: (f - clic) * 18, borderRadius: '50%', border: '8px solid rgba(226,86,74,.7)'}} />}
        {m > 0 && (
          <div style={{...R, left: 310, top: 450, width: 580, padding: '20px 0', borderRadius: 30, background: '#fbfbfd', boxShadow: '0 26px 70px rgba(20,25,50,.4), 0 0 0 3px #d9dde6', transform: `scale(${m})`, transformOrigin: '0 0', fontFamily: FONT, fontWeight: 500, fontSize: 62}}>
            {['Retour', 'Actualiser', 'Enregistrer', 'Imprimer', 'Traduire', 'Inspecter'].map((x, i) => {
              const actif = i === 5 && f >= choix;
              return <div key={x} style={{padding: '18px 44px', height: 112, boxSizing: 'border-box', margin: '0 14px', borderRadius: 22, background: actif ? '#2f6df0' : 'transparent', color: actif ? '#fff' : i === 5 ? '#17181d' : '#8b91a0', fontWeight: i === 5 ? 700 : 500}}>{x}</div>;
            })}
          </div>
        )}
        <Curseur x={cx} y={cy} clic={appui} />
      </div>
    </PleinEcran>
  );
};

/** Outils : l'onglet Console s'ouvre, puis la ligne rouge arrive */
export const ConsoleNav: React.FC<{duree: number; onglet: number; erreur: number; zoom: number}> = ({duree, onglet, erreur, zoom}) => {
  const f = useCurrentFrame();
  const h = prog(f, 0, 9, Easing.out(Easing.cubic));
  const act = f >= onglet;
  const e = prog(f, erreur, 6);
  const z = 1 + 0.02 * prog(f, erreur, 14) + 0.05 * prog(f, zoom, 12);
  return (
    <PleinEcran duree={duree} fond="#ffffff" sens={-1}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${z}) translateX(${14 * Math.exp(-Math.max(0, f - erreur) / 4) * Math.sin(f * 2.5) * (f > erreur ? 1 : 0)}px)`, transformOrigin: '43% 44%'}}>
        <BarreNav />
        <div style={{...R, left: -200, right: -200, paddingLeft: 200, top: 470 + 1500 * (1 - h), height: 1600, background: '#171a23', boxShadow: '0 -20px 60px rgba(20,25,50,.35)'}}>
          <div style={{...R, left: 0, right: 0, top: 0, height: 118, background: '#222734', display: 'flex', alignItems: 'center', paddingLeft: 260, gap: 54, fontFamily: FONT, fontSize: 56, fontWeight: 600}}>
            <span style={{color: act ? '#8d97b0' : '#fff'}}>Éléments</span>
            <span style={{color: act ? '#fff' : '#8d97b0', background: act ? '#2f6df0' : 'transparent', borderRadius: 20, padding: '10px 26px', transform: `scale(${1 + 0.16 * Math.sin(Math.PI * prog(f, onglet, 9))})`}}>Console</span>
            <span style={{color: '#8d97b0'}}>Réseau</span>
          </div>
          {act && e === 0 && <div style={{...R, left: 264, top: 170, fontFamily: MONO, fontSize: 60, color: '#6f86ff'}}>{'>'}<span style={{opacity: f % 16 < 9 ? 1 : 0, color: '#fff'}}>_</span></div>}
          {e > 0 && (
            <div style={{...R, left: 256, top: 156, width: 856, padding: '36px 30px 40px', borderRadius: 24, background: `rgba(122,24,28,${0.55 + 0.25 * Math.sin(f / 4)})`, border: `5px solid ${ROUGE}`, transform: `scale(${0.8 + 0.2 * e})`, opacity: e, fontFamily: MONO, fontWeight: 700, fontSize: 56, lineHeight: 1.24, color: '#ffb3ab'}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 22}}><span style={{width: 62, height: 62, borderRadius: 40, background: ROUGE, color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 50}}>×</span>Uncaught TypeError:</div>
              <div>Cannot read properties</div><div>of undefined</div><div>(reading 'prix')</div>
              <div style={{textAlign: 'right', color: '#9db4ff', textDecoration: 'underline', fontSize: 52, marginTop: 14}}>script.js:42</div>
            </div>
          )}
        </div>
      </div>
    </PleinEcran>
  );
};

type Seg = [string, string?];
const BL = '#dfe6f7', MV = '#c79bff', CY = '#7fd6ff', VE = '#a8e08c';
const LigneCode: React.FC<{n: number | string; y: number; segs: Seg[]; fond?: string; t?: number}> = ({n, y, segs, fond, t = 46}) => (
  <div style={{...R, left: 0, right: 0, top: y, height: 104, background: fond, display: 'flex', alignItems: 'center', fontFamily: MONO, fontWeight: 700, fontSize: t, whiteSpace: 'pre', boxShadow: fond ? `-200px 0 0 ${fond}, 200px 0 0 ${fond}` : undefined}}>
    <span style={{width: 112, textAlign: 'right', marginRight: 26, color: fond ? JAUNE : '#5d6883', fontSize: 40}}>{n}</span>{segs.map(([x, c], i) => <span key={i} style={{color: c ?? BL}}>{x}</span>)}
  </div>
);
/** L'éditeur ouvert à la ligne 42 */
export const Editeur: React.FC<{duree: number; saut: number; prix: number; vignette: number}> = ({duree, saut, prix, vignette}) => {
  const f = useCurrentFrame();
  const def = (1 - prog(f, saut - 12, 14, Easing.out(Easing.cubic))) * 2400;
  const on = f >= saut;
  const p = prog(f, prix, 7);
  const v = prog(f, vignette, 9, Easing.out(Easing.back(1.8)));
  return (
    <PleinEcran duree={duree}>
      <EnTete titre="script.js" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 250, height: 1670, overflow: 'clip', overflowClipMargin: 0, clipPath: 'inset(0 -200px)'}}>
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${def}px)`, filter: def > 60 ? 'blur(3px)' : undefined}}>
          {Array.from({length: 24}, (_, i) => <LigneCode key={i} n={15 + i} y={-2456 + i * 104} segs={[['// …', '#5d6883']]} />)}
          <LigneCode n={39} y={40} segs={[['// la carte du jour', '#7c88a5']]} />
          <LigneCode n={40} y={144} segs={[['const ', MV], ['produit ='], ]} />
          <LigneCode n={41} y={248} segs={[['  produits'], ['.croissant', CY], [';']]} />
          <LigneCode n={42} y={372} t={39} fond={on ? 'rgba(255,92,82,.26)' : undefined} segs={[['prix', CY], ['.textContent = '], ['produit', p > 0 ? JAUNE : BL], ['.prix', p > 0 ? JAUNE : VE], [';']]} />
          <LigneCode n={43} y={496} segs={[['afficherLePain', CY], ['();']]} />
          <LigneCode n={44} y={600} segs={[['afficherLaTarte', CY], ['();']]} />
        </div>
      </div>
      {on && <div style={{...R, left: 6, top: 622, width: 908, height: 104, border: `6px solid ${ROUGE}`, borderRadius: 18, transform: `scale(${1 + 0.12 * (1 - prog(f, saut, 8))})`, opacity: prog(f, saut, 4)}} />}
      {v > 0 && (
        <div style={{...R, left: 250, top: 990, width: 440, height: 300, borderRadius: 40, background: '#fff6e4', transform: `scale(${v}) rotate(-3deg)`, boxShadow: '0 26px 60px rgba(0,0,0,.5)', textAlign: 'center', fontFamily: FONT, fontWeight: 700, color: '#5b2416'}}>
          <svg width={250} height={150} viewBox="-125 -90 250 165" style={{marginTop: 18}}><path d="M-100 34C-96-40-46-78 0-78S96-40 100 34C104 52 84 58 74 42 56 6 28-8 0-8S-56 6-74 42C-84 58-104 52-100 34Z" fill="#d98a35" /><path d="M-88 14C-76-32-42-64 0-66 44-64 76-32 88 14 66-24 36-38 0-38S-66-24-88 14Z" fill="#f2b562" /></svg>
          <div style={{fontSize: 74, color: '#c9502f', lineHeight: 1}}>1,20 €</div>
        </div>
      )}
    </PleinEcran>
  );
};

/** Hier soir, Nadia supprime le croissant */
export const Suppression: React.FC<{duree: number; clic: number}> = ({duree, clic}) => {
  const f = useCurrentFrame();
  const s = prog(f, clic + 3, 9, Easing.in(Easing.cubic));
  const cx = interpolate(f, [0, clic - 4], [420, 768], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const cy = interpolate(f, [0, clic - 4], [1230, 640], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const carte = (nom: string, prix: string, y: number, st: React.CSSProperties = {}, col = '#e6a552') => (
    <div key={nom} style={{...R, left: 60, top: y, width: 850, height: 196, borderRadius: 36, background: '#fff', border: '4px solid #f0d9b4', display: 'flex', alignItems: 'center', padding: '0 40px', gap: 34, fontFamily: FONT, fontWeight: 700, fontSize: 74, color: '#5b2416', ...st}}>
      <span style={{width: 104, height: 104, borderRadius: 60, background: col}} /><span style={{flex: 1}}>{nom}<br /><span style={{fontSize: 50, color: '#c9502f'}}>{prix}</span></span>
      <svg width={92} height={92} viewBox="0 0 24 24" fill="none" stroke={nom === 'Croissant' && f > clic - 6 ? '#e2383a' : '#a98b77'} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"><path d="M4 7H20M9 7V4H15V7M6 7L7 20H17L18 7M10 11V16M14 11V16" /></svg>
    </div>
  );
  return (
    <PleinEcran duree={duree} fond="#fdf3e1" z={[1.02, 1.08]} sens={-1}>
      <div style={{...R, left: -200, right: -200, top: -200, height: 450, background: '#8a3b2a'}}><div style={{...R, left: 262, top: 350, fontFamily: FONT, fontWeight: 700, fontSize: 70, color: '#fff3dc'}}>Mes produits</div></div>
      <div style={{...R, left: 62, top: 300, padding: '14px 34px', borderRadius: 40, background: '#2b2f52', color: '#ffe7a8', fontFamily: FONT, fontWeight: 600, fontSize: 54}}>Hier soir, 21 h 04</div>
      {s < 1 && carte('Croissant', '1,20 €', 540, {transform: `translateX(${s * 1100}px) rotate(${s * 16}deg)`, borderColor: f > clic - 6 ? '#e2383a' : '#f0d9b4'}, '#d98a35')}
      {carte('Pain', '2,40 €', 770 - 230 * prog(f, clic + 12, 9))}
      {carte('Tarte', '3,50 €', 1000 - 230 * prog(f, clic + 12, 9), {}, '#d3342f')}
      <Curseur x={cx} y={cy} clic={Math.max(0, 1 - Math.abs(f - clic) / 4)} />
    </PleinEcran>
  );
};

/** Une phrase. Un seul fichier. */
export const UnSeul: React.FC<{duree: number; b: number}> = ({duree, b}) => {
  const f = useCurrentFrame();
  const bloc = (y: number, d: number, n: string, t: string) => {
    const p = prog(f, d, 7, Easing.out(Easing.back(1.7)));
    return (
      <div style={{...R, left: 70, top: y, width: 830, height: 330, borderRadius: 50, background: '#1d2a2a', border: `6px solid ${VERT}`, transform: `scale(${p})`, display: 'flex', alignItems: 'center', gap: 44, paddingLeft: 56, fontFamily: FONT, fontWeight: 700, color: '#eafbef'}}>
        <span style={{fontSize: 250, lineHeight: 1, color: VERT}}>{n}</span><span style={{fontSize: 104, lineHeight: 1}}>{t}</span>
      </div>
    );
  };
  return (
    <PleinEcran duree={duree} fond="#10161a" z={[1, 1.08]}>
      <EnTete titre="Modifications de l'IA" />
      {bloc(330, 3, '1', 'phrase')}
      {bloc(710, b, '1', 'fichier')}
      {f >= b + 5 && <div style={{...R, left: 90, top: 1090, fontFamily: MONO, fontWeight: 700, fontSize: 60, color: '#dfe6f7', opacity: prog(f, b + 5, 5)}}>script.js <span style={{color: VERT}}>+3</span> <span style={{color: ROUGE}}>−1</span></div>}
    </PleinEcran>
  );
};
