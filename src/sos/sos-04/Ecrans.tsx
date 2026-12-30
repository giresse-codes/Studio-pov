import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {clamp, prog} from '../../lib/anim';
import {FONT, MONO} from '../../lib/fonts';
import {Croissant} from '../sos-01/Ecrans';
import {PleinEcran, ROUGE} from '../sos-01/Interfaces';
import {Barre, BRUN, Doigt} from '../sos-02/Ecrans';

const R: React.CSSProperties = {position: 'absolute', boxSizing: 'border-box'};
const URL = 'nadia-pain.fr', VERT = '#1f9d55';
export type Etat = 'vide' | 'envoi' | 'merci' | 'erreur';

export const Coche: React.FC<{t: number; p?: number}> = ({t, p = 1}) => <svg width={t} height={t} viewBox="0 0 100 100" style={{transform: `scale(${0.4 + 0.6 * p})`, opacity: Math.min(1, p * 2)}}><circle cx={50} cy={50} r={48} fill="#27b567" /><path d="M26 52L43 69L75 33" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp(p * 1.4 - 0.4)} fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" /></svg>;

/** Le formulaire de Nadia, carte seule (864 de large). ecrit : 0 à 1, frappe des deux champs */
export const Carte: React.FC<{etat: Etat; ecrit?: number; depuis?: number; clic?: number; h?: number}> = ({etat, ecrit = 1, depuis = -99, clic = 0, h = 800}) => {
  const f = useCurrentFrame();
  const p = prog(f, depuis, 8, Easing.out(Easing.back(1.6)));
  const champ = (nom: string, t: string, a: number, b: number, ht: number) => {
    const n = Math.floor(clamp((ecrit - a) / (b - a)) * t.length);
    return <><div style={{fontSize: 46, color: '#8a6a58', margin: '18px 0 8px'}}>{nom}</div><div style={{height: ht, borderRadius: 26, border: `5px solid ${ecrit > a && ecrit < b ? '#e08a35' : '#ecd8b8'}`, background: '#fffaf1', padding: '14px 30px', boxSizing: 'border-box', fontSize: 66, lineHeight: 1.12, color: '#3a2219'}}>{t.slice(0, n)}{ecrit > a && ecrit < b && f % 16 < 9 && <span style={{color: ROUGE}}>|</span>}</div></>;
  };
  return (
    <div style={{width: 864, height: h, borderRadius: 48, background: '#fff', boxShadow: '0 22px 60px rgba(70,35,15,.28)', padding: '26px 44px', boxSizing: 'border-box', fontFamily: FONT, fontWeight: 700, overflow: 'hidden'}}>
      {etat === 'merci' || etat === 'erreur' ? (
        <div style={{height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 22}}>
          {etat === 'merci' ? <Coche t={300} p={p} /> : <svg width={270} height={270} viewBox="0 0 100 100" style={{transform: `scale(${p})`}}><circle cx={50} cy={50} r={48} fill={ROUGE} /><path d="M50 24V56M50 73V75" stroke="#fff" strokeWidth={13} strokeLinecap="round" /></svg>}
          <div style={{fontSize: etat === 'merci' ? 158 : 104, lineHeight: 1, color: etat === 'merci' ? VERT : '#c42d2a', transform: `scale(${p})`}}>{etat === 'merci' ? 'Merci !' : 'Pas envoyé.'}</div>
          <div style={{fontSize: 80, lineHeight: 1.05, color: '#3a2219', opacity: p}}>{etat === 'merci' ? 'Message envoyé !' : 'Réessaie dans un instant.'}</div>
        </div>
      ) : (
        <><div style={{fontSize: 80, lineHeight: 1.1, color: '#5b2416'}}>Écris à Nadia</div>{champ('Ton nom', 'Client test', 0, 0.35, 108)}{champ('Ton message', '12 croissants pour samedi ?', 0.4, 1, 186)}
          <div style={{marginTop: 34, height: 134, borderRadius: 67, background: etat === 'envoi' ? '#b98a66' : '#c9502f', color: '#fff', fontSize: 78, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, transform: `scale(${1 - 0.05 * clic})`}}>{etat === 'envoi' ? <><svg width={74} height={74} viewBox="0 0 24 24" style={{transform: `rotate(${f * 15}deg)`}}><path d="M12 3A9 9 0 1 1 3 12" fill="none" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" /></svg>Envoi…</> : 'Envoyer'}</div></>
      )}
    </div>
  );
};
export type Phase = {t: number; etat: Etat};
/** Page de contact plein cadre, qui change d'état. clic : image où le doigt appuie */
export const Contact: React.FC<{duree: number; phases: Phase[]; ecrit?: [number, number]; clic?: number; sens?: number; z?: [number, number]; children?: React.ReactNode}> = ({duree, phases, ecrit, clic, sens = 1, z = [1, 1.05], children}) => {
  const f = useCurrentFrame();
  const ph = [...phases].reverse().find((p) => f >= p.t) ?? phases[0];
  const a = clic === undefined ? 0 : Math.max(0, 1 - Math.abs(f - clic) / 4);
  const q = clic === undefined ? 0 : prog(f, clic - 12, 11, Easing.out(Easing.cubic));
  return (
    <PleinEcran duree={duree} fond="#fdf3e1" z={z} sens={sens}>
      <Barre url={URL} fond="#e6e9ef" />
      <div style={{...R, left: -200, right: -200, top: 440, height: 1700, background: '#fdf3e1'}} />
      <div style={{...R, left: 54, top: 484}}><Carte etat={ph.etat} depuis={ph.t} ecrit={ecrit ? clamp((f - ecrit[0]) / (ecrit[1] - ecrit[0])) : 1} clic={a} /></div>
      {clic !== undefined && f < clic + 7 && <Doigt x={820 - 200 * q} y={1300 - 160 * q} clic={a} />}
      {children}
    </PleinEcran>
  );
};
/** Dans le portable (1340 x 800) */
export const ContactLarge: React.FC<{etat: Etat; depuis?: number}> = ({etat, depuis}) => (
  <div style={{position: 'absolute', inset: 0, background: '#fdf3e1'}}><div style={{...R, left: 0, right: 0, top: 0, height: 100, background: BRUN, color: '#fff3dc', fontFamily: FONT, fontWeight: 700, fontSize: 58, padding: '14px 46px'}}>Boulangerie Nadia</div>
    <div style={{...R, left: 330, top: 122, transform: 'scale(.8)', transformOrigin: '0 0'}}><Carte etat={etat} depuis={depuis} /></div><svg width={300} height={260} style={{...R, left: 20, top: 330}}><Croissant x={150} y={130} e={1.25} rot={-14} /></svg></div>
);
/** La boîte de réception de Nadia (470 x 1000) : vide */
export const BoiteVide: React.FC<{f: number}> = ({f}) => (
  <svg width={470} height={1000} viewBox="0 0 470 1000" fontFamily={FONT} fontWeight={700} textAnchor="middle">
    <rect width={470} height={1000} fill="#f3f4f7" /><rect width={470} height={168} fill="#2f6f73" /><rect x={165} y={20} width={140} height={32} rx={16} fill="#050507" /><text x={235} y={130} fontSize={60} fill="#fff">Messages</text>
    <g transform={`translate(235 440) scale(${1 + 0.06 * Math.exp(-f / 5) * Math.sin(f)})`}><text y={60} fontSize={330} fill={ROUGE}>0</text></g><text x={235} y={590} fontSize={64} fill="#3a4152">message</text><text x={235} y={656} fontSize={64} fill="#3a4152">reçu</text>
  </svg>
);
/** Le très beau bouton « Merci » */
export const BeauBouton: React.FC<{duree: number}> = ({duree}) => {
  const f = useCurrentFrame();
  const p = prog(f, 0, 10, Easing.out(Easing.back(1.7))), l = ((f * 34) % 1500) - 300;
  return (
    <PleinEcran duree={duree} fond="#fbe3cf" z={[1, 1.1]}>
      <div style={{position: 'absolute', inset: -200, background: `conic-gradient(from ${f * 1.2}deg at 45% 42%, ${Array.from({length: 24}, (_, i) => `${i % 2 ? '#ffd9a8' : '#fff0dc'} ${i * 15}deg ${(i + 1) * 15}deg`).join(',')})`}} />
      <div style={{...R, left: 86, top: 590, width: 800, height: 380, borderRadius: 190, background: 'linear-gradient(180deg, #4bd98a, #1f9d55)', boxShadow: '0 26px 0 #13703a, 0 60px 80px rgba(60,40,10,.35), inset 0 10px 0 rgba(255,255,255,.45)', transform: `scale(${p * (1 + 0.025 * Math.sin(f / 4))})`, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 210, color: '#fff', textShadow: '0 8px 0 rgba(0,70,30,.35)'}}>Merci !<div style={{...R, left: l, top: -60, width: 120, height: 520, background: 'rgba(255,255,255,.45)', transform: 'rotate(18deg)'}} /></div>
      {[[130, 480], [880, 520], [180, 1130], [800, 1140], [500, 440], [480, 1200]].map(([x, y], i) => { const k = 0.5 + 0.5 * Math.sin(f / 4 + i * 1.8); return <svg key={i} width={140} height={140} viewBox="-60 -60 120 120" style={{...R, left: x - 70, top: y - 70, transform: `scale(${0.4 + 0.8 * k})`}}><path d="M0-56Q7-8 52 0Q7 8 0 56Q-7 8-52 0Q-7-8 0-56Z" fill="#ffb52e" /></svg>; })}
    </PleinEcran>
  );
};
/** Onglet Réseau vide : on clique, le site dit merci, aucune ligne n'arrive */
export const ReseauVide: React.FC<{duree: number; onglet: number; clic: number; gros?: boolean}> = ({duree, onglet, clic, gros}) => {
  const f = useCurrentFrame();
  const h = gros ? 1 : prog(f, 2, 9, Easing.out(Easing.cubic)), act = gros || f >= onglet, a = gros ? 0 : Math.max(0, 1 - Math.abs(f - clic) / 4), ok = gros ? 1 : prog(f, clic + 6, 7, Easing.out(Easing.back(1.7)));
  const q = prog(f, clic - 14, 12, Easing.out(Easing.cubic));
  return (
    <PleinEcran duree={duree} fond="#fdf3e1" sens={-1} z={gros ? [1.0, 1.06] : [1, 1.03]}>
      <Barre url={URL} fond="#e6e9ef" />
      <div style={{...R, left: 54, top: 474, width: 864, height: 190, borderRadius: 95, background: ok > 0 ? '#e2f7e9' : '#c9502f', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30, fontFamily: FONT, fontWeight: 700, fontSize: 110, color: ok > 0 ? VERT : '#fff', transform: `scale(${1 - 0.05 * a})`, boxShadow: '0 16px 40px rgba(70,35,15,.25)'}}>{ok > 0 ? <><Coche t={120} p={ok} />Merci !</> : 'Envoyer'}</div>
      <div style={{...R, left: -200, right: -200, top: 712 + 1200 * (1 - h), height: 1500, background: '#171a23', boxShadow: '0 -20px 60px rgba(20,25,50,.35)'}}>
        <div style={{...R, left: 0, right: 0, top: 0, height: 112, background: '#222734', display: 'flex', alignItems: 'center', paddingLeft: 262, gap: 48, fontFamily: FONT, fontSize: 56, fontWeight: 600, color: '#8d97b0'}}><span>Éléments</span><span>Console</span><span style={{color: act ? '#fff' : undefined, background: act ? '#2f6df0' : undefined, borderRadius: 20, padding: '8px 26px', transform: `scale(${1 + 0.18 * Math.sin(Math.PI * prog(f, onglet, 9))})`}}>Réseau</span></div>
        {[0, 1, 2].map((i) => <div key={i} style={{...R, left: 254, top: 142 + i * 142, width: 864, height: 122, borderRadius: 22, border: `5px dashed ${gros ? '#6b3038' : '#343c50'}`}} />)}
        <div style={{...R, left: 254, top: gros ? 190 : 240, width: 864, textAlign: 'center', fontFamily: gros ? FONT : MONO, fontWeight: 700, fontSize: gros ? 176 : 62, lineHeight: 1.05, color: gros ? ROUGE : '#8d97b0', opacity: gros ? prog(f, 8, 5) : act ? 0.6 + 0.4 * Math.sin(f / 5) : 0, background: gros ? undefined : '#171a23'}}>{gros ? '0 ligne' : 'en attente…'}</div>
      </div>
      {!gros && f > clic - 14 && f < clic + 12 && <Doigt x={800 - 240 * q} y={1000 - 420 * q} clic={a} />}
    </PleinEcran>
  );
};
