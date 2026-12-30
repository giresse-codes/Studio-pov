import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {clamp, prog} from '../../lib/anim';
import {FONT, MONO} from '../../lib/fonts';
import {Croissant, PageNadia, Pain, Tarte} from '../sos-01/Ecrans';
import {Curseur, JAUNE, PleinEcran, ROUGE} from '../sos-01/Interfaces';

const R: React.CSSProperties = {position: 'absolute', boxSizing: 'border-box'};
export const BRUN = '#8a3b2a', BLEU = '#1f7f8c';

/** Conversation sur le téléphone (470 x 1000). msgs : réponses de Nadia, avec l'image d'arrivée */
export const Chat: React.FC<{f: number; msgs: {t: string[]; d: number}[]; lien?: boolean}> = ({f, msgs, lien}) => {
  let y = lien ? 450 : 200;
  return (
    <svg width={470} height={1000} viewBox="0 0 470 1000" fontFamily={FONT}>
      <rect width={470} height={1000} fill="#efe9df" /><rect width={470} height={168} fill="#2f6f73" /><rect x={165} y={20} width={140} height={32} rx={16} fill="#050507" />
      <circle cx={72} cy={112} r={40} fill="#ffe2a3" /><Croissant x={72} y={116} e={0.3} rot={-10} /><text x={130} y={130} fontWeight={700} fontSize={60} fill="#fff">Nadia</text>
      {lien && <g><rect x={34} y={196} width={420} height={222} rx={36} fill="#cdf0bf" /><text x={60} y={268} fontWeight={700} fontSize={54} fill="#1d2a1c">Voilà ton site !</text><text x={58} y={340} fontFamily={MONO} fontWeight={700} fontSize={44} fill="#1459c7" textDecoration="underline">localhost:3000</text><path d="M340 386l12 12 24-28M362 392l6 6 24-28" fill="none" stroke="#2f8fd6" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></g>}
      {msgs.map((m, i) => {
        const p = prog(f, m.d, 6, Easing.out(Easing.back(1.8)));
        const h = 52 + m.t.length * 66, l = Math.max(...m.t.map((x) => x.length)) * 31 + 62, y0 = y;
        y += h + 26;
        return p > 0 && <g key={i} transform={`translate(18 ${y0}) scale(${p})`}><rect width={Math.min(436, l)} height={h} rx={36} fill="#fff" />{m.t.map((x, k) => <text key={k} x={32} y={74 + k * 66} fontWeight={700} fontSize={60} fill="#b3261e">{x}</text>)}</g>;
      })}
    </svg>
  );
};

/** Barre d'adresse, grand format */
export const Barre: React.FC<{url: string; taille?: number; fond?: string; recharge?: number; surligne?: boolean}> = ({url, taille = 60, fond = '#dfe3ea', recharge = 0, surligne}) => (
  <div style={{...R, left: -200, right: -200, top: -200, height: 640, background: fond}}>
    <div style={{...R, left: 256, top: 448, width: 856, height: 130, borderRadius: 65, background: '#fff', display: 'flex', alignItems: 'center', paddingLeft: 40, gap: 26, boxShadow: '0 6px 22px rgba(20,25,50,.14)'}}>
      <svg width={70} height={70} viewBox="0 0 24 24" fill="none" stroke="#4a5162" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" style={{transform: `rotate(${recharge}deg)`}}><path d="M20 12A8 8 0 1 1 17.6 6.3M20 3V8H15" /></svg>
      <span style={{fontFamily: MONO, fontWeight: 700, fontSize: taille, color: '#2a3040', background: surligne ? JAUNE : undefined, borderRadius: 12}}>{url}</span>
    </div>
  </div>
);

/** Le lien touché du doigt, puis la page d'erreur du navigateur */
export const LienTouche: React.FC<{duree: number; tape: number}> = ({duree, tape}) => {
  const f = useCurrentFrame();
  const o = clamp((f - tape) / 12), a = Math.max(0, 1 - Math.abs(f - tape) / 4);
  return (
    <PleinEcran duree={duree} fond="#efe9df" z={[1.02, 1.1]}>
      <div style={{...R, left: -200, right: -200, top: -200, height: 480, background: '#2f6f73'}}><div style={{...R, left: 264, top: 350, fontFamily: FONT, fontWeight: 700, fontSize: 84, color: '#fff'}}>Toi</div></div>
      <div style={{...R, left: 58, top: 430, width: 850, padding: '46px 40px 60px', borderRadius: '60px 60px 60px 14px', background: '#fff', boxShadow: '0 20px 50px rgba(60,50,30,.22)', transform: `scale(${1 - 0.04 * a})`}}>
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 100, color: '#1d2a1c'}}>Voilà ton site !</div>
        <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 90, letterSpacing: '-0.02em', color: '#1459c7', textDecoration: 'underline', marginTop: 24, background: f >= tape ? '#dbe8ff' : undefined, borderRadius: 16}}>localhost:3000</div>
      </div>
      {f >= tape && o < 1 && <div style={{...R, left: 520 - 190 * o, top: 730 - 190 * o, width: 380 * o, height: 380 * o, borderRadius: '50%', border: '12px solid rgba(20,89,199,.6)', opacity: 1 - o}} />}
      <Doigt x={interpolate(f, [0, tape], [700, 500], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)})} y={interpolate(f, [0, tape], [1200, 735], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)})} clic={a} />
    </PleinEcran>
  );
};
export const Doigt: React.FC<{x: number; y: number; clic: number}> = ({x, y, clic}) => (
  <svg width={260} height={330} viewBox="0 0 104 132" style={{...R, left: x - 90, top: y - 8, transform: `scale(${1 - 0.1 * clic})`, transformOrigin: '36% 4%', filter: 'drop-shadow(0 14px 16px rgba(0,0,0,.35))'}}><path d="M28 12Q28 3 37 3T46 12V52Q48 45 55 46T62 54Q65 48 72 50T78 59Q82 55 88 58T93 68V92Q92 114 78 128H42Q30 116 14 86Q9 76 16 73T28 80Z" fill="#fff" stroke="#2a3040" strokeWidth={5} strokeLinejoin="round" /></svg>
);

export const PageErreur: React.FC<{duree: number}> = ({duree}) => {
  const f = useCurrentFrame();
  const c = Math.exp(-f / 4);
  return (
    <PleinEcran duree={duree} fond="#f4f5f7" z={[1.0, 1.09]} sens={-1}>
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${22 * c * Math.sin(f * 2.4)}px)`}}>
        <Barre url="localhost:3000" />
        <svg width={250} height={270} viewBox="0 0 100 108" style={{...R, left: 66, top: 500}} fill="none" stroke="#5a6376" strokeWidth={6} strokeLinejoin="round" strokeLinecap="round"><path d="M10 6H64L90 32V102H10ZM64 6V32H90" /><path d="M34 52V60M66 52V60M32 84Q50 68 68 84" stroke={ROUGE} strokeWidth={7} /></svg>
        <div style={{...R, left: 66, top: 800, width: 850, fontFamily: FONT, fontWeight: 700, fontSize: 118, lineHeight: 1.02, color: '#1f2430', transform: `scale(${1 + 0.1 * c})`, transformOrigin: '0 50%'}}>Ce site est<br />inaccessible</div>
        <div style={{...R, left: 66, top: 1076, width: 840, fontFamily: FONT, fontWeight: 500, fontSize: 52, lineHeight: 1.15, color: '#5a6376'}}><b style={{color: ROUGE}}>localhost</b> n’autorise pas la connexion.</div>
        <div style={{...R, left: 66, top: 1216, fontFamily: MONO, fontWeight: 700, fontSize: 48, color: '#8d96a8'}}>ERR_CONNECTION_REFUSED</div>
      </div>
    </PleinEcran>
  );
};

/** Site de Nadia sur téléphone, plein cadre. */
export const Mobile: React.FC<{url: string; bandeau: string; recharge?: number; dx?: number; bas?: React.ReactNode}> = ({url, bandeau, recharge, dx = 0, bas}) => (
  <div style={{position: 'absolute', inset: 0, transform: `translateX(${dx}px)`}}>
    <Barre url={url} recharge={recharge} fond="#e6e9ef" />
    <div style={{...R, left: -200, right: -200, top: 440, height: 1700, background: '#fdf3e1'}} />
    <div style={{...R, left: -200, right: -200, top: 440, height: 170, background: bandeau}} />
    <div style={{...R, left: 62, top: 478, fontFamily: FONT, fontWeight: 700, fontSize: 86, lineHeight: 1.1, color: '#fff3dc'}}>Boulangerie Nadia</div>
    <svg width={864} height={660} viewBox="0 0 864 660" style={{...R, left: 54, top: 640}} fontFamily={FONT} fontWeight={700}>
      <text x={8} y={96} fontSize={92} fill="#5b2416">Tout chaud,</text><text x={8} y={196} fontSize={92} fill={bandeau}>dès 7 heures.</text>
      <circle cx={724} cy={120} r={112} fill="#ffdf9a" /><Croissant x={724} y={128} e={1.1} rot={-12} />
      {[['Croissant', '1,20 €'], ['Pain', '2,40 €'], ['Tarte', '3,50 €']].map(([n, p], i) => <g key={n} transform={`translate(${i * 292} 256)`}><rect width={276} height={360} rx={34} fill="#fff" stroke="#f0d9b4" strokeWidth={5} />{i === 0 ? <Croissant x={138} y={124} e={0.95} /> : i === 1 ? <Pain x={138} y={112} e={0.95} /> : <Tarte x={138} y={108} e={1} />}<text x={138} y={248} fontSize={52} textAnchor="middle" fill="#5b2416">{n}</text><text x={138} y={318} fontSize={56} textAnchor="middle" fill={bandeau}>{p}</text></g>)}
    </svg>
    {bas}
  </div>
);
export const Tampon: React.FC<{t: string; d: number; x: number; y: number; c?: string; taille?: number; rot?: number}> = ({t, d, x, y, c = ROUGE, taille = 120, rot = -8}) => {
  const f = useCurrentFrame();
  const p = clamp((f - d) / 5);
  return p > 0 ? <div style={{...R, left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${2.1 - 1.1 * p})`, opacity: p, fontFamily: FONT, fontWeight: 700, fontSize: taille, lineHeight: 1, padding: '20px 40px 24px', color: '#fff', background: c, borderRadius: 28, whiteSpace: 'nowrap', boxShadow: '0 18px 40px rgba(0,0,0,.35)'}}>{t}</div> : null;
};

/** Recharger en vidant le cache : l'ancienne page cède la place à la nouvelle */
export const Recharge: React.FC<{duree: number; touches: number; vide: number}> = ({duree, touches, vide}) => {
  const f = useCurrentFrame();
  const v = prog(f, vide, 9);
  const tour = 360 * 2.5 * prog(f, touches + 6, vide - touches - 2);
  const touche = (t: string, i: number) => {
    const a = prog(f, touches - 14 + i * 5, 6, Easing.out(Easing.back(1.8)));
    const b = f >= touches + 6 ? 1 : 0;
    return <div key={t} style={{padding: '18px 34px 22px', minWidth: 150, textAlign: 'center', borderRadius: 26, background: b ? '#ffe08a' : '#fff', color: '#1f2430', fontFamily: FONT, fontWeight: 700, fontSize: 84, lineHeight: 1, transform: `translateY(${b * 12}px) scale(${a})`, boxShadow: b ? '0 4px 0 #b98d2a' : '0 16px 0 #b9bfcc, 0 26px 40px rgba(0,0,0,.35)'}}>{t}</div>;
  };
  return (
    <PleinEcran duree={duree} fond="#fdf3e1" z={[1, 1.05]}>
      <Mobile url="nadia-pain.fr" bandeau={BRUN} recharge={tour} />
      <AbsoluteFill style={{clipPath: `inset(-300px ${100 - 130 * v}% -300px -300px)`}}><Mobile url="nadia-pain.fr" bandeau={BLEU} recharge={tour} /></AbsoluteFill>
      <div style={{...R, left: 54, top: 1120, width: 864, display: 'flex', justifyContent: 'center', gap: 26, opacity: 1 - prog(f, vide + 4, 6)}}>{['Ctrl', 'Maj', 'R'].map(touche)}</div>
    </PleinEcran>
  );
};

/** Ordinateur : la page s'ouvre dans l'écran du portable (1340 x 800), curseur compris */
export const EcranLocal: React.FC<{f: number; clic: number; bandeau?: string}> = ({f, clic, bandeau}) => (
  <div style={{position: 'absolute', inset: 0, background: '#fff'}}>
    {f >= clic + 3 ? <PageNadia bandeau={bandeau} /> : <div style={{...R, inset: 0, background: '#eef1f6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 130, color: '#1459c7', textDecoration: 'underline'}}>localhost:3000</div>}
    <div style={{position: 'absolute', left: 0, top: 0, transform: 'scale(1.7)', transformOrigin: '0 0'}}><Curseur x={interpolate(f, [0, clic], [620, 400], {extrapolateRight: 'clamp'})} y={interpolate(f, [0, clic], [380, 262], {extrapolateRight: 'clamp'})} clic={Math.max(0, 1 - Math.abs(f - clic) / 4)} /></div>
  </div>
);
