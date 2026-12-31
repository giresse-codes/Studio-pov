import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {prog} from '../../lib/anim';
import {FONT, MONO} from '../../lib/fonts';
import {EnTete, JAUNE, PleinEcran, ROUGE, VERT} from '../sos-01/Interfaces';
import {Barre, BRUN, Doigt} from '../sos-02/Ecrans';
import {CLIENTS} from './Dessins';

const R: React.CSSProperties = {position: 'absolute', boxSizing: 'border-box'};
/** La page « Clients » de Nadia : doigt sur la poubelle de Marc, puis tout tombe. vide : 0 plein cadre */
export const PageClients: React.FC<{duree: number; clic?: number; tombe?: number; vide?: boolean; z?: [number, number]}> = ({duree, clic = 0, tombe = 1e9, vide, z = [1, 1.05]}) => {
  const f = useCurrentFrame(), q = prog(f, clic - 12, 11, Easing.out(Easing.cubic)), a = Math.max(0, 1 - Math.abs(f - clic) / 4), n = vide ? 0 : 1200, v = prog(f, 0, 7, Easing.out(Easing.back(1.6)));
  return (
    <PleinEcran duree={duree} fond="#fdf3e1" z={z}>
      <Barre url="nadia-pain.fr" fond="#e6e9ef" />
      <div style={{...R, left: -200, right: -200, top: 440, height: 1700, background: '#fdf3e1'}} /><div style={{...R, left: -200, right: -200, top: 440, height: 170, background: BRUN}} />
      <div style={{...R, left: 62, top: 474, width: 850, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 86, color: '#fff3dc'}}>Clients<span style={{background: n ? '#ffc64b' : ROUGE, color: n ? '#5b2416' : '#fff', borderRadius: 44, padding: '0 34px', fontSize: 84}}>{n ? '1 200' : 0}</span></div>
      {vide ? <div style={{...R, left: 54, top: 640, width: 864, textAlign: 'center', fontFamily: FONT, fontWeight: 700, color: '#8a6a58', fontSize: 92, transform: `scale(${v})`}}><div style={{fontSize: 460, lineHeight: 1, color: ROUGE}}>0</div>client</div>
        : CLIENTS.slice(0, 5).map(([i, nom], k) => { const u = Math.max(0, f - tombe - k * 2), p = Math.min(1, u / 8), g = Math.max(0, u - 4), x = k === 2; return <div key={i} style={{...R, left: 54, top: 640 + k * 134, width: 864, height: 118, borderRadius: 30, background: x ? '#ffe3df' : '#fff', border: `5px solid ${x ? ROUGE : '#f0d9b4'}`, display: 'flex', alignItems: 'center', padding: '0 32px', gap: 30, fontFamily: FONT, fontWeight: 700, fontSize: 64, color: '#5b2416', transformOrigin: '0 100%', transform: `translateY(${g * g * 2.4}px) rotate(${60 * p * p}deg)`}}><span style={{width: 90, color: '#b98a6a', fontFamily: MONO}}>{i}</span><span style={{flex: 1}}>{nom}</span><svg width={74} height={82} viewBox="0 0 74 82"><path d="M8 18H66M26 18V8H48V18M15 18L20 76H54L59 18M30 32V62M44 32V62" fill="none" stroke={x ? ROUGE : '#d8bfa0'} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" /></svg></div>; })}
      {!vide && <Doigt x={540 + 320 * q} y={1290 - 330 * q} clic={a} />}
    </PleinEcran>
  );
};
/** Résultat d'un SELECT : une ligne, ou un déluge */
export const Resultat: React.FC<{duree: number; mille?: boolean; ok?: number}> = ({duree, mille, ok = 1e9}) => {
  const f = useCurrentFrame(), W = [150, 330, 384], n = mille ? Math.round(1200 * prog(f, 0, 12)) : 1;
  const L: [string, string, string][] = mille ? Array.from({length: 26}, (_, i) => [String(i * 7 + 1), ['Awa', 'Paul', 'Marc', 'Lina', 'Sam', 'Rose'][i % 6], ['pain', 'tarte', 'flan', 'éclair'][i % 4]]) : [['7', 'Marc', 'croissant']];
  const v = prog(f, ok, 7, Easing.out(Easing.back(1.7)));
  return (
    <PleinEcran duree={duree} fond={mille ? '#241015' : '#101820'} z={[1, 1.06]}>
      {!mille && <><div style={{...R, left: 54, top: 640, width: 864, height: 130, borderRadius: 20, background: '#1f7a4c', display: 'flex', alignItems: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 60, color: '#fff'}}>{['id', 'nom', 'préféré'].map((t, c) => <span key={t} style={{width: W[c], paddingLeft: 32, boxSizing: 'border-box'}}>{t}</span>)}</div></>}
      <div style={{...R, left: 0, right: 0, top: mille ? 640 : 786, height: mille ? 660 : 160, overflow: 'hidden'}}>{L.map((r, i) => <div key={i} style={{...R, left: 54, top: i * 112 - (mille ? f * 34 : 0), width: 864, height: mille ? 100 : 140, borderRadius: 20, background: mille ? '#5a1f28' : '#22303d', border: mille ? undefined : `6px solid ${JAUNE}`, display: 'flex', alignItems: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 60, color: '#fff'}}>{r.map((t, c) => <span key={c} style={{width: W[c], paddingLeft: 26, boxSizing: 'border-box', color: c ? undefined : JAUNE}}>{t}</span>)}</div>)}</div>
      <EnTete titre="Base de données" />
      <div style={{...R, left: 54, top: 300, width: 864, fontFamily: MONO, fontWeight: 700, fontSize: 64, lineHeight: 1.3, color: '#e6eef8'}}><span style={{color: VERT}}>SELECT *</span> FROM clients<br />{mille ? <span style={{color: '#b98a90'}}>WHERE …</span> : <><span style={{color: JAUNE}}>WHERE</span> id = 7;</>}</div>
      <div style={{...R, left: 54, top: 506, fontFamily: FONT, fontWeight: 700, fontSize: mille ? 100 : 84, color: mille ? ROUGE : VERT}}>{n.toLocaleString('fr-FR').replace(/\s/g, ' ')} {n > 1 ? 'lignes !' : 'ligne'}</div>
      {!mille && v > 0 && <div style={{...R, left: 54, top: 1000, width: 864, height: 230, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 40, borderRadius: 50, background: '#1f7a4c', fontFamily: FONT, fontWeight: 700, fontSize: 100, color: '#fff', transform: `scale(${v})`}}><svg width={120} height={110} viewBox="0 0 120 110"><path d="M10 58L46 94L110 16" fill="none" stroke="#fff" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" /></svg>Vas-y</div>}
    </PleinEcran>
  );
};
/** Champ de commentaire : « where » s'écrit */
export const Commentaire: React.FC<{duree: number; de: number; envoi: number}> = ({duree, de, envoi}) => {
  const f = useCurrentFrame(), n = Math.max(0, Math.min(5, Math.floor((f - de) / 3))), p = prog(f, envoi, 8, Easing.out(Easing.back(1.5)));
  return (
    <PleinEcran duree={duree} fond="#17202b" z={[1, 1.07]}>
      <div style={{...R, left: 54, top: 330, fontFamily: FONT, fontWeight: 700, fontSize: 84, color: '#fff'}}>Commentaires</div>
      {p > 0 && <div style={{...R, left: 54, top: 500, width: 864, height: 300, borderRadius: 50, background: '#243244', display: 'flex', alignItems: 'center', gap: 44, padding: '0 46px', transform: `scale(${p})`}}><div style={{width: 150, height: 150, borderRadius: 90, background: JAUNE, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 60, color: '#3b2a00'}}>toi</div><span style={{fontFamily: MONO, fontWeight: 700, fontSize: 150, color: VERT}}>where</span></div>}
      <div style={{...R, left: 54, top: 900, width: 864, height: 190, borderRadius: 95, background: '#fff', display: 'flex', alignItems: 'center', padding: '0 60px', fontFamily: MONO, fontWeight: 700, fontSize: 100, color: '#17202b'}}>{p > 0 ? <span style={{color: '#a9b3c0', fontFamily: FONT, fontSize: 70}}>Écris ici…</span> : <>{'where'.slice(0, n)}<span style={{width: 8, height: 100, marginLeft: 8, background: ROUGE, opacity: f % 16 < 9 ? 1 : 0}} /></>}<div style={{...R, right: 20, top: 20, width: 150, height: 150, borderRadius: 90, background: '#2f7ff0', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><svg width={80} height={80} viewBox="0 0 80 80"><path d="M40 70V12M14 38L40 12L66 38" fill="none" stroke="#fff" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" /></svg></div></div>
    </PleinEcran>
  );
};
