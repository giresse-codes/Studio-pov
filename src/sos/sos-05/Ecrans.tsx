import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {prog} from '../../lib/anim';
import {FONT, MONO} from '../../lib/fonts';
import {EnTete, JAUNE, PleinEcran, ROUGE, VERT} from '../sos-01/Interfaces';
import {Barre, BRUN, Chat, Doigt} from '../sos-02/Ecrans';

const R: React.CSSProperties = {position: 'absolute', boxSizing: 'border-box'};
const URL = 'nadia-pain.fr';
const CDES: [string, string, string][] = [['Paul', 'baguette', '1,20 €'], ['Awa', 'tarte', '18,00 €'], ['Marc', 'croissant', '2,40 €'], ['Lina', 'brioche', '6,50 €'], ['Paul', 'éclair', '3,10 €'], ['Sam', 'flan', '3,00 €']];

/** Contenu « Mes commandes » : 1080 de large. n = commandes affichées ; pop : image d'arrivée de la première ligne */
const Liste: React.FC<{n: number; lignes: [string, string, string][]; pop?: number; vide?: number; titre?: string}> = ({n, lignes, pop, vide = -99, titre = 'Commandes'}) => {
  const f = useCurrentFrame(), v = prog(f, vide, 7, Easing.out(Easing.back(1.6)));
  return (
    <>
      <div style={{...R, left: -200, right: -200, top: 440, height: 1700, background: '#fdf3e1'}} /><div style={{...R, left: -200, right: -200, top: 440, height: 170, background: BRUN}} />
      <div style={{...R, left: 62, top: 474, width: 850, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 86, color: '#fff3dc'}}>{titre}<span style={{background: n ? '#ffc64b' : ROUGE, color: n ? '#5b2416' : '#fff', borderRadius: 44, padding: '0 34px', fontSize: 84}}>{n}</span></div>
      {n > 0 ? lignes.slice(0, 5).map(([a, b, c], i) => { const p = i === 0 && pop !== undefined ? prog(f, pop, 7, Easing.out(Easing.back(1.5))) : 1; return p > 0 && <div key={a + b} style={{...R, left: 54, top: 640 + i * 134, width: 864, height: 118, borderRadius: 30, background: i === 0 && pop !== undefined ? '#e2f7e9' : '#fff', border: `5px solid ${i === 0 && pop !== undefined ? '#27b567' : '#f0d9b4'}`, display: 'flex', alignItems: 'center', padding: '0 32px', gap: 24, fontFamily: FONT, fontWeight: 700, fontSize: 60, color: '#5b2416', transform: `scale(${p})`}}><span style={{width: 180}}>{a}</span><span style={{flex: 1, color: '#8a6a58'}}>{b}</span><span style={{color: '#c9502f'}}>{c}</span></div>; })
        : <div style={{...R, left: 54, top: 660, width: 864, textAlign: 'center', fontFamily: FONT, fontWeight: 700, color: '#8a6a58', fontSize: 84, transform: `scale(${v})`}}><div style={{fontSize: 430, lineHeight: 1, color: ROUGE}}>0</div>commande</div>}
    </>
  );
};
/** Mes commandes, plein cadre ; clic : le doigt appuie sur recharger, vide : la liste disparaît */
export const Commandes: React.FC<{duree: number; n: number; clic?: number; vide?: number; pop?: number; z?: [number, number]; sens?: number; pres?: boolean; titre?: string; url?: string; lignes?: [string, string, string][]}> = ({duree, n, clic, vide, pop, z = [1, 1.05], sens = 1, pres, titre, url = URL, lignes = CDES}) => {
  const f = useCurrentFrame();
  const a = clic === undefined ? 0 : Math.max(0, 1 - Math.abs(f - clic) / 4), q = clic === undefined ? 0 : prog(f, clic - 13, 12, Easing.out(Easing.cubic));
  const nul = vide !== undefined && f >= vide;
  return (
    <PleinEcran duree={duree} fond="#fdf3e1" z={z} sens={sens}>
      <div style={{position: 'absolute', inset: 0, transform: pres ? 'scale(1.75)' : undefined, transformOrigin: '9% 17%'}}>
        <Barre url={url} fond="#e6e9ef" recharge={clic === undefined ? 0 : 720 * prog(f, clic, 26)} />
        <Liste n={nul || (pop !== undefined && f < pop) ? (nul ? 0 : n - 1) : n} lignes={pop !== undefined && f < pop ? lignes.slice(1) : lignes} pop={pop !== undefined && f >= pop ? pop : undefined} vide={vide} titre={titre} />
        {clic !== undefined && <Doigt x={420 - 300 * q} y={760 - 444 * q} clic={a} />}
      </div>
    </PleinEcran>
  );
};
/** Dans le portable (1340 x 800) */
export const CommandesLarge: React.FC<{vide?: boolean; titre?: string}> = ({vide, titre = 'Commandes'}) => (
  <div style={{position: 'absolute', inset: 0, background: '#fdf3e1', fontFamily: FONT, fontWeight: 700}}><div style={{height: 130, background: BRUN, color: '#fff3dc', fontSize: 78, padding: '14px 50px', boxSizing: 'border-box', display: 'flex', justifyContent: 'space-between'}}>{titre}<span style={{color: vide ? '#ff9d92' : '#ffd84a'}}>{vide ? 0 : 30}</span></div>
    {vide ? <div style={{textAlign: 'center', fontSize: 110, color: '#8a6a58', paddingTop: 60}}><div style={{fontSize: 330, lineHeight: 1, color: ROUGE}}>0</div>commande</div> : CDES.slice(0, 5).map(([a, b, c]) => <div key={a + b} style={{margin: '14px 50px', height: 108, borderRadius: 24, background: '#fff', border: '4px solid #f0d9b4', display: 'flex', alignItems: 'center', padding: '0 40px', fontSize: 62, color: '#5b2416'}}><span style={{width: 330}}>{a}</span><span style={{flex: 1, color: '#8a6a58'}}>{b}</span>{c}</div>)}</div>
);
export const ChatOu: React.FC<{f: number; d: number}> = ({f, d}) => <Chat f={f} msgs={[{t: ['Où sont mes', 'commandes ?'], d: 1}, {t: ['Allô ?'], d}]} />;

/** La vraie table, vue dans l'outil de la base */
export const VueTable: React.FC<{duree: number}> = ({duree}) => {
  const f = useCurrentFrame();
  const L = [['id', 'client', 'produit', 'prix'], ['1', 'Paul', 'baguette', '1.20'], ['2', 'Awa', 'tarte', '18.00'], ['3', 'Marc', 'croissant', '2.40'], ['4', 'Lina', 'brioche', '6.50']], W = [100, 210, 330, 224];
  return (
    <PleinEcran duree={duree} fond="#101820" z={[1, 1.08]}>
      <EnTete titre="Base de données" />
      <div style={{...R, left: 54, top: 300, fontFamily: FONT, fontWeight: 700, fontSize: 82, color: '#fff'}}>Table <span style={{color: JAUNE, fontFamily: MONO}}>commandes</span></div>
      {L.map((r, i) => { const p = prog(f, i * 4, 6); return <div key={i} style={{...R, left: 54, top: 440 + i * 148, width: 864, height: 136, borderRadius: 20, background: i ? (i % 2 ? '#1b2632' : '#22303d') : '#1f7a4c', display: 'flex', alignItems: 'center', opacity: p, transform: `translateX(${(1 - p) * 120}px)`, fontFamily: MONO, fontWeight: 700, fontSize: 50, color: i ? '#e6eef8' : '#fff'}}>{r.map((t, c) => <span key={c} style={{width: W[c], paddingLeft: 24, boxSizing: 'border-box', color: i && c === 0 ? VERT : undefined}}>{t}</span>)}</div>; })}
    </PleinEcran>
  );
};
