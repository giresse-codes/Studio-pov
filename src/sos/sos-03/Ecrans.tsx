import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {clamp, mixColor, prog} from '../../lib/anim';
import {FONT, MONO} from '../../lib/fonts';
import {EnTete, JAUNE, PleinEcran, ROUGE, VERT} from '../sos-01/Interfaces';
import {Barre, BLEU, BRUN, Chat, Mobile, Tampon} from '../sos-02/Ecrans';
import {Loupe} from './Dessins';

const R: React.CSSProperties = {position: 'absolute', boxSizing: 'border-box'};
export const URL = 'nadia-pain.fr';

/** La capture envoyée par Nadia (470 x 1000) */
export const ChatCapture: React.FC<{f: number; arrive: number; suite: number}> = ({f, arrive, suite}) => {
  const p = prog(f, arrive, 6, Easing.out(Easing.back(1.7))), q = prog(f, suite, 6, Easing.out(Easing.back(1.8)));
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Chat f={f} msgs={[]} />
      <div style={{...R, left: 22, top: 194, width: 410, height: 390, borderRadius: 34, background: '#fff', padding: 14, transform: `scale(${p})`, transformOrigin: '0 0'}}>
        <div style={{width: '100%', height: '100%', borderRadius: 22, background: '#f1f2f5', overflow: 'hidden', textAlign: 'center', fontFamily: FONT, fontWeight: 700, color: '#1f2430'}}>
          <div style={{height: 60, background: '#d5dae3', fontFamily: MONO, fontSize: 34, lineHeight: '60px', color: '#4a5162'}}>{URL}</div>
          <div style={{fontSize: 66, marginTop: 26}}>Erreur</div><div style={{fontSize: 176, lineHeight: 0.95, color: ROUGE}}>500</div>
        </div>
      </div>
      <div style={{...R, left: 22, top: 610, padding: '16px 32px 20px', borderRadius: 34, background: '#fff', fontFamily: FONT, fontWeight: 700, fontSize: 60, lineHeight: 1.1, color: '#b3261e', transform: `scale(${q})`, transformOrigin: '0 0', whiteSpace: 'nowrap'}}>C’est quoi ?</div>
    </div>
  );
};

/** Page d'erreur plein cadre : le numéro remplit l'écran */
export const PageCode: React.FC<{duree: number; code: string; url: string; titre: string; texte: string; surligne?: number; sens?: number}> = ({duree, code, url, titre, texte, surligne, sens = -1}) => {
  const f = useCurrentFrame();
  const c = Math.exp(-f / 4);
  return (
    <PleinEcran duree={duree} fond="#f4f5f7" z={[1.0, 1.08]} sens={sens}>
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${22 * c * Math.sin(f * 2.4)}px)`}}>
        <Barre url={url} taille={url.length > 16 ? 50 : 60} surligne={surligne !== undefined && f >= surligne} />
        <div style={{...R, left: 54, width: 864, top: 470, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 110, color: '#1f2430'}}>{titre}</div>
        <div style={{...R, left: 54, width: 864, top: 560, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 450, lineHeight: 1.05, letterSpacing: '-0.03em', color: ROUGE, transform: `scale(${1 + 0.14 * c})`}}>{code}</div>
        <div style={{...R, left: 84, width: 804, top: 1056, textAlign: 'center', fontFamily: FONT, fontWeight: 600, fontSize: 70, lineHeight: 1.12, color: '#5a6376'}}>{texte}</div>
      </div>
    </PleinEcran>
  );
};

/** Tu fouilles la page : la loupe passe sur les boutons, les couleurs changent, rien */
export const Fouille: React.FC<{duree: number; boutons: number; couleurs: number; rien: number}> = ({duree, boutons, couleurs, rien}) => {
  const f = useCurrentFrame();
  const o = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)} as const;
  const T = [0, boutons - 6, boutons + 3, couleurs - 3, couleurs + 7, rien - 4, rien + 4];
  const x = interpolate(f, T, [760, 330, 300, 620, 420, 640, 760], o), y = interpolate(f, T, [1180, 790, 1180, 1190, 520, 540, 700], o);
  const teintes = [BRUN, '#c98a12', '#6a4bb5', BLEU, '#c23b6b'];
  const u = clamp((f - couleurs) / 24) * 4, i = Math.min(3, Math.floor(u));
  return (
    <PleinEcran duree={duree} fond="#fdf3e1" z={[1.02, 1.08]}>
      <Mobile url={URL} bandeau={mixColor(teintes[i], teintes[i + 1], u - i)} />
      {f >= boutons - 2 && f < couleurs && [0, 1, 2].map((k) => <div key={k} style={{...R, left: 54 + k * 292, top: 896, width: 276, height: 360, borderRadius: 34, border: `9px solid ${ROUGE}`, opacity: prog(f, boutons - 2 + k * 3, 3)}} />)}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: 'drop-shadow(0 16px 18px rgba(0,0,0,.35))'}}><circle cx={x} cy={y} r={112} fill="rgba(190,225,255,.28)" /><Loupe x={x} y={y} e={1.6} c="#2a3040" /></svg>
      <Tampon t="RIEN" d={rien} x={486} y={830} taille={230} />
    </PleinEcran>
  );
};

/** Taper l'adresse dans le portable (1340 x 800) */
export const Adresse: React.FC<{f: number; a: number}> = ({f, a}) => {
  const n = Math.floor(clamp((f - 2) / (a - 2)) * URL.length);
  return (
    <div style={{position: 'absolute', inset: 0, background: '#eef1f6', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 50, fontFamily: FONT, fontWeight: 700, color: '#2a3040'}}>
      <div style={{width: 1200, height: 220, borderRadius: 110, background: '#fff', boxShadow: '0 12px 40px rgba(20,25,50,.2)', display: 'flex', alignItems: 'center', paddingLeft: 80, boxSizing: 'border-box', fontFamily: MONO, fontSize: 126}}>{URL.slice(0, n)}<span style={{opacity: f % 16 < 9 ? 1 : 0, color: ROUGE}}>|</span></div>
    </div>
  );
};

const REQ: [string, number][] = [[URL, 200], ['style.css', 200], ['croisant.jpg', 404], ['menu.js', 200], ['commande', 500]];
/** Outils du navigateur, onglet Réseau : la liste arrive au rechargement */
export const Reseau: React.FC<{duree: number; onglet: number; recharge: number; zoom?: boolean}> = ({duree, onglet, recharge, zoom}) => {
  const f = useCurrentFrame();
  const act = f >= onglet, puls = 0.5 + 0.5 * Math.sin(f / 3.4);
  const h = zoom ? 1 : prog(f, 0, 8, Easing.out(Easing.cubic));
  return (
    <PleinEcran duree={duree} fond="#ffffff" sens={-1} z={zoom ? [1.0, 1.07] : [1, 1.04]}>
      <Barre url={URL} recharge={360 * 2 * prog(f, recharge, 20)} />
      <div style={{...R, left: -200, right: -200, top: 450 + 1500 * (1 - h), height: 1700, background: '#171a23', boxShadow: '0 -20px 60px rgba(20,25,50,.35)'}}>
        <div style={{...R, left: 0, right: 0, top: 0, height: 118, background: '#222734', display: 'flex', alignItems: 'center', paddingLeft: 262, gap: 48, fontFamily: FONT, fontSize: 56, fontWeight: 600, color: '#8d97b0'}}>
          <span>Éléments</span><span>Console</span><span style={{color: act ? '#fff' : undefined, background: act ? '#2f6df0' : undefined, borderRadius: 20, padding: '10px 26px', transform: `scale(${1 + 0.18 * Math.sin(Math.PI * prog(f, onglet, 9))})`}}>Réseau</span>
        </div>
        <div style={{...R, left: 262, top: 134, width: 844, display: 'flex', justifyContent: 'space-between', fontFamily: FONT, fontWeight: 600, fontSize: 44, color: '#6d7894'}}><span>Nom</span><span>État</span></div>
        {REQ.map(([n, c], i) => {
          const p = zoom ? 1 : prog(f, recharge + 6 + i * 5, 5), ko = c >= 400;
          return <div key={n} style={{...R, left: 250, top: 200 + i * 128, width: 868, height: 116, borderRadius: 22, padding: '0 26px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', opacity: p * (zoom && !ko ? 0.35 : 1), transform: `translateX(${(1 - p) * 140}px) scale(${zoom && ko ? 1.02 + 0.015 * puls : 1})`, background: ko ? `rgba(150,26,30,${zoom ? 0.6 + 0.25 * puls : 0.45})` : '#202738', border: zoom && ko ? `6px solid ${ROUGE}` : '6px solid transparent', fontFamily: MONO, fontWeight: 700, fontSize: 60, color: ko ? '#ffc0ba' : '#dfe6f7'}}><span>{n}</span><span style={{fontSize: 74, color: ko ? '#fff' : VERT}}>{c}</span></div>;
        })}
      </div>
    </PleinEcran>
  );
};

/** Le journal du serveur (terminal) */
export const Logs: React.FC<{duree: number; mot: number}> = ({duree, mot}) => {
  const f = useCurrentFrame();
  const l = (t: string, y: number, d: number, c = '#cfd8ee', fond?: string) => f >= d && <div style={{...R, left: 54, top: y, width: 880, padding: '10px 22px', borderRadius: 16, background: fond, fontFamily: MONO, fontWeight: 700, fontSize: 52, lineHeight: 1.25, whiteSpace: 'pre', color: c}}>{t}</div>;
  const p = prog(f, mot, 7, Easing.out(Easing.back(1.8)));
  return (
    <PleinEcran duree={duree} fond="#0d1117" z={[1.02, 1.1]}>
      <EnTete titre="Journal du serveur" />
      {l('GET  /          200', 290, 0, '#8fb99a')}{l('GET  /menu      200', 378, 0, '#8fb99a')}
      {l('POST /commande  500', 476, 2, '#fff', 'rgba(190,34,38,.75)')}{l('Error: connect\n       ECONNREFUSED', 580, 5, '#ffb3ab')}{l('  at base.js:18', 726, 9, '#ffb3ab')}
      <div style={{...R, left: 54, width: 864, top: 900, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 205, lineHeight: 1, whiteSpace: 'nowrap', color: JAUNE, transform: `scale(${p}) rotate(-4deg)`, textShadow: '0 16px 40px rgba(0,0,0,.6)'}}>LES LOGS</div>
    </PleinEcran>
  );
};
export const Voile: React.FC<{o: number}> = ({o}) => <AbsoluteFill style={{background: `rgba(8,10,16,${o})`}} />;
