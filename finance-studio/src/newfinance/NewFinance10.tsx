import '@fontsource/jetbrains-mono/800.css';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Easing, interpolate} from 'remotion';
import MOTS_JSON from '../donnees/newfinance-10-mots.json';
import {Bonhomme} from '../composants/Bonhomme';
import {IconeNeon, NomIcone} from '../composants/IconeNeon';
import {Decor, Vignette} from '../composants/Scene';
import {TexteMotAMot, Mot, Phrase} from '../composants/TexteMotAMot';
import {FonduNoir} from '../composants/FonduNoir';
import {prog, useT} from '../composants/anim';
import {BandeSon} from '../composants/Sons';
import {C, couleur as resoudre, halo} from '../style';
import {HookGrand, MentionChiffres, MorceauHook, TexteNeon} from './FaceCam';
import {Camera, CleCamera, Couche, Particules} from './Profondeur';

// New Finance #10 — Le taux d'usure. Format 2,5D : une barre rouge bloque la flèche du taux,
// puis la caméra passe dessous, longe une étagère de crédits, et avance jusqu'à la balance des offres.
const MOTS = MOTS_JSON as Mot[];
const w = (i: number) => MOTS[i].s;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const doux = Easing.inOut(Easing.cubic);
const FIN_VOIX = MOTS[MOTS.length - 1].e;
const FIN_SCENE = +(FIN_VOIX + 0.4).toFixed(2);
export const DUREE_NF10 = FIN_SCENE + 1.0;
const FIN_HOOK = w(17) - 0.08;

const HOOK: MorceauHook[][] = [
  [{t: 'AU-DESSUS DE'}],
  [{t: 'CE TAUX,', c: 'or', k: 1.4}],
  [{t: "ON N'A"}, {t: 'PAS LE DROIT', c: 'rouge'}],
  [{t: 'DE TE PRÊTER.'}],
];

const PHRASES: Phrase[] = [
  {debut: 17, couleurs: {'20': 'rouge', '21': 'rouge'}},
  {debut: 22, couleurs: {'24': 'bleu', '25': 'bleu', '26': 'bleu', '31': 'or'}},
  {debut: 32},
  {debut: 38, couleurs: {'39': 'or'}},
  {debut: 40, couleurs: {'41': 'or'}},
  {debut: 42, couleurs: {'42': 'or'}},
  {debut: 43, couleurs: {'44': 'or'}},
  {debut: 45, couleurs: {'47': 'or'}},
  {debut: 50, couleurs: {'51': 'or'}},
  {debut: 52, couleurs: {'54': 'or', '58': 'or'}},
  {debut: 61, couleurs: {'67': 'or', '68': 'or'}},
  {debut: 70, couleurs: {'71': 'or'}},
  {debut: 77, couleurs: {'79': 'or', '82': 'rouge', '86': 'rouge'}},
  {debut: 87, couleurs: {'89': 'or'}},
  {debut: 93, couleurs: {'97': 'or', '98': 'or'}},
  {debut: 106, couleurs: {'109': 'vert', '112': 'rouge', '113': 'rouge'}},
  {debut: 114, couleurs: {'116': 'rouge', '117': 'rouge', '124': 'vert', '125': 'vert'}},
  {debut: 126, couleurs: {'128': 'bleu'}},
  {debut: 134, couleurs: {'136': 'or'}},
  {debut: 141, couleurs: {'141': 'bleu'}},
  {debut: 145, couleurs: {'155': 'rouge'}},
  {debut: 156, couleurs: {'157': 'rouge'}},
  {debut: 160, couleurs: {'160': 'rouge'}},
  {debut: 162, couleurs: {'164': 'rouge', '168': 'rouge'}},
  {debut: 169, couleurs: {'169': 'or'}},
  {debut: 172, couleurs: {'177': 'vert'}},
];

/* ---------- Trajet de la caméra ---------- */
const Z_BANQUE = 2700;
const Z_ETAGERE = 4700;
const PAS = 560; // écart entre deux boîtes de l'étagère
const XM = PAS * 1.5; // milieu de l'étagère : la caméra passe entre les boîtes 2 et 3
const Z_TAEG = 6700;
const Z_TOI = 8500;
const Z_BALANCE = 10200;
const Z_CONTRAT = 12000;
const X2 = XM + 1500;
const Z_PRET = 13800;
const Z_FIN = 15500;
const CAMERA: CleCamera[] = [
  {t: 0, z: 0},
  {t: w(22) - 0.35, z: 70},
  {t: w(26), z: Z_BANQUE - 920}, // passe sous la barre
  {t: w(32) - 0.2, z: Z_BANQUE - 860},
  {t: w(38) - 0.1, z: Z_ETAGERE - 900}, // traverse la banque
  {t: w(40) - 0.35, z: Z_ETAGERE - 880},
  {t: w(41) + 0.05, z: Z_ETAGERE - 880, x: PAS},
  {t: w(42) - 0.25, z: Z_ETAGERE - 880, x: PAS + 15},
  {t: w(42) + 0.3, z: Z_ETAGERE - 880, x: 2 * PAS},
  {t: w(43) - 0.15, z: Z_ETAGERE - 880, x: 2 * PAS + 15},
  {t: w(44), z: Z_ETAGERE - 900, x: 3 * PAS},
  {t: w(44) + 0.25, z: Z_ETAGERE - 910, x: 3 * PAS},
  {t: w(47), z: Z_ETAGERE - 1950, x: XM}, // recule : les quatre boîtes
  {t: w(49) - 0.05, z: Z_ETAGERE - 1900, x: XM},
  {t: w(51) + 0.2, z: Z_TAEG - 930, x: XM}, // passe entre les boîtes
  {t: w(87) - 0.25, z: Z_TAEG - 850, x: XM},
  {t: w(90), z: Z_TOI - 900, x: XM},
  {t: w(93), z: Z_TOI - 880, x: XM},
  {t: w(97), z: Z_BALANCE - 960, x: XM},
  {t: w(126) - 0.25, z: Z_BALANCE - 880, x: XM},
  {t: w(130), z: Z_CONTRAT - 900, x: XM},
  {t: w(141) - 0.3, z: Z_CONTRAT - 840, x: XM},
  {t: w(143), z: Z_CONTRAT - 900, x: X2}, // glisse vers les deux offres
  {t: w(145) - 0.2, z: Z_CONTRAT - 870, x: X2},
  {t: w(150), z: Z_PRET - 940, x: X2},
  {t: w(169) - 0.25, z: Z_PRET - 860, x: X2},
  {t: w(171), z: Z_FIN - 880, x: X2},
  {t: FIN_SCENE, z: Z_FIN - 950, x: X2},
];

/* ---------- Objets ---------- */

const Entre: React.FC<{a: number; children: React.ReactNode; d?: number}> = ({a, children, d = 0.4}) => {
  const t = useT();
  const k = interpolate(t, [a, a + d], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return <div style={{width: '100%', height: '100%', opacity: k, transform: `translateY(${(1 - k) * 18}px)`}}>{children}</div>;
};

const Icone: React.FC<{nom: NomIcone; couleur?: string; niveau?: number}> = (p) => <IconeNeon epaisseur={4} remplissage={0.08} {...p} carre={false} />;

const Badge: React.FC<{couleur: string; taille?: number; children: React.ReactNode}> = ({couleur, taille = 36, children}) => {
  const c = resoudre(couleur);
  return (
    <div style={{width: '100%', height: '100%', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 24, border: `4px solid ${c}`, background: 'rgba(8,12,20,0.88)', boxShadow: `0 0 20px ${c}66`}}>
      <TexteNeon couleur={couleur} taille={taille} style={{textAlign: 'center', whiteSpace: 'nowrap'}}>
        {children}
      </TexteNeon>
    </div>
  );
};

/** La barre de limite rouge : hachures, embouts, et un libellé au centre. */
const Barre: React.FC<{label?: string; taille?: number; flash?: number}> = ({label, taille = 40, flash = 0}) => (
  <div style={{position: 'relative', width: '100%', height: '100%', boxSizing: 'border-box', borderRadius: 14, border: `5px solid ${C.rouge}`, background: '#14090C', boxShadow: `0 0 ${22 + flash * 40}px ${C.rouge}${flash > 0.3 ? 'CC' : '77'}`, overflow: 'hidden'}}>
    <div style={{position: 'absolute', inset: 0, opacity: 0.35 + 0.35 * flash, background: `repeating-linear-gradient(-45deg, ${C.rouge} 0 14px, transparent 14px 34px)`}} />
    {label && (
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{background: '#14090C', padding: '2px 22px', borderRadius: 8}}>
          <TexteNeon couleur="rouge" taille={taille} style={{whiteSpace: 'nowrap'}}>
            {label}
          </TexteNeon>
        </div>
      </div>
    )}
  </div>
);

/** Flèche épaisse qui monte, dessinée à sa hauteur réelle (px), avec un « % » dedans. */
const Fleche: React.FC<{h: number; l: number; couleur: string; signe?: string}> = ({h, l, couleur, signe = '%'}) => {
  const tete = Math.min(l * 0.62, h * 0.6);
  return (
    <svg width={l} height={h} viewBox={`0 0 ${l} ${h}`} style={{position: 'absolute', left: 0, bottom: 0, overflow: 'visible', filter: halo(couleur, 0.9)}}>
      <path d={`M${l / 2} 4 L${l - 4} ${tete} H${l * 0.72} V${h - 3} H${l * 0.28} V${tete} H4 Z`} fill={couleur} fillOpacity={0.14} stroke={couleur} strokeWidth={6} strokeLinejoin="round" />
      {h > tete + 90 && (
        <text x={l / 2} y={tete + (h - tete) / 2 + l * 0.1} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={800} fontSize={l * 0.32} fill={couleur}>
          {signe}
        </text>
      )}
    </svg>
  );
};

/** Boîte de l'étagère : un type de crédit, son niveau de taux et sa propre barre de limite. */
const Boite: React.FC<{icone: NomIcone; label: string; limite: number; a: number; actif: boolean}> = ({icone, label, limite, a, actif}) => {
  const t = useT();
  const c = actif ? C.or : C.gris;
  const monte = interpolate(t, [a, a + 0.55], [0.1, limite - 0.05], {...clamp, easing: Easing.out(Easing.cubic)});
  const H0 = 400;
  return (
    <div style={{position: 'relative', width: '100%', height: '100%', boxSizing: 'border-box', border: `4px solid ${c}`, borderRadius: 20, background: '#080D16', boxShadow: `0 0 18px ${c}44`}}>
      <div style={{position: 'absolute', left: 36, top: 46, width: 190, height: 190}}>
        <Icone nom={icone} couleur={actif ? 'blanc' : 'gris'} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 26, textAlign: 'center'}}>
        <TexteNeon couleur={actif ? 'or' : 'gris'} taille={34} style={{whiteSpace: 'nowrap'}}>
          {label}
        </TexteNeon>
      </div>
      {/* colonne du taux et sa limite */}
      <div style={{position: 'absolute', right: 44, bottom: 96, width: 90, height: H0, borderBottom: `4px solid ${C.gris}88`}}>
        <div style={{position: 'absolute', left: 14, right: 14, bottom: 0, height: monte * H0, border: `4px solid ${C.or}`, borderBottom: 'none', background: `${C.or}33`, borderRadius: '8px 8px 0 0', boxSizing: 'border-box'}} />
        <div style={{position: 'absolute', left: -22, right: -22, bottom: limite * H0, height: 22}}>
          <Barre />
        </div>
      </div>
    </div>
  );
};

/** La balance des deux offres. `angle` > 0 : penche à droite (offre B plus lourde). */
const Balance: React.FC<{angle: number; frais: number; offreA: number; offreB: number; zeroFrais: number}> = ({angle, frais, offreA, offreB, zeroFrais}) => {
  const L = 270;
  const rad = (angle * Math.PI) / 180;
  const cx = 480;
  const cy = 190;
  const plateau = (cote: -1 | 1) => ({x: cx + cote * L * Math.cos(rad), y: cy + cote * L * Math.sin(rad)});
  const g = plateau(-1);
  const d = plateau(1);
  const mono = {fontFamily: 'JetBrains Mono', fontWeight: 800, textAnchor: 'middle' as const, letterSpacing: 2};
  const Plateau: React.FC<{p: {x: number; y: number}; o: number; titre: string; ligne: string; c: string; children?: React.ReactNode}> = ({p, o, titre, ligne, c, children}) => (
    <g transform={`translate(${p.x} ${p.y})`}>
      <path d="M0 0 L-160 330 M0 0 L160 330" stroke={C.gris} strokeWidth={4} />
      <path d="M-185 330 H185 Q150 380 0 380 Q-150 380 -185 330 Z" fill="#0B111C" stroke={C.blanc} strokeWidth={5} strokeLinejoin="round" />
      <g opacity={o}>
        <rect x={-120} y={208} width={240} height={118} rx={12} fill="#0B111C" stroke={c} strokeWidth={5} />
        <text x={0} y={254} fontSize={30} fill={C.texte} {...mono}>
          {titre}
        </text>
        <text x={0} y={300} fontSize={27} fill={c} {...mono}>
          {ligne}
        </text>
      </g>
      {children}
    </g>
  );
  return (
    <svg viewBox="0 0 960 760" width="100%" height="100%" style={{overflow: 'visible', filter: halo(C.blanc, 0.45)}}>
      <path d={`M${cx} ${cy} V740 M${cx - 130} 750 H${cx + 130}`} stroke={C.blanc} strokeWidth={9} strokeLinecap="round" />
      <path d={`M${g.x} ${g.y} L${d.x} ${d.y}`} stroke={C.blanc} strokeWidth={9} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={16} fill="#0B111C" stroke={C.or} strokeWidth={6} />
      <Plateau p={g} o={offreA} titre="OFFRE A" ligne="TAUX BAS" c={C.vert}>
        {/* les frais tombent sur l'offre A */}
        {[0, 1].map((i) => {
          const k = Math.min(1, Math.max(0, frais * 2 - i));
          return (
            <g key={i} opacity={Math.min(1, k * 3)} transform={`translate(0 ${(1 - k) * -90})`}>
              <rect x={-90} y={140 - i * 66} width={180} height={62} rx={10} fill="#1A0B0D" stroke={C.rouge} strokeWidth={5} />
              <text x={0} y={181 - i * 66} fontSize={30} fill={C.rouge} {...mono}>
                FRAIS
              </text>
            </g>
          );
        })}
      </Plateau>
      <Plateau p={d} o={offreB} titre="OFFRE B" ligne="TAUX + HAUT" c={C.or}>
        <g opacity={zeroFrais}>
          <rect x={-90} y={140} width={180} height={62} rx={10} fill="#08140D" stroke={C.vert} strokeWidth={5} />
          <text x={0} y={181} fontSize={30} fill={C.vert} {...mono}>
            0 FRAIS
          </text>
        </g>
      </Plateau>
    </svg>
  );
};

/** Feuille de contrat / d'offre, avec la ligne TAEG qui s'écrit (`taeg` 0 → 1). */
const Feuille: React.FC<{titre: string; taeg: number; signe?: number; couleur?: string}> = ({titre, taeg, signe = 0, couleur = C.blanc}) => (
  <div style={{position: 'relative', width: '100%', height: '100%', boxSizing: 'border-box', borderRadius: 16, border: `4px solid ${couleur}`, background: '#080D16', boxShadow: `0 0 20px ${couleur}44`, padding: '34px 34px'}}>
    <TexteNeon taille={36} style={{whiteSpace: 'nowrap'}}>
      {titre}
    </TexteNeon>
    {[0.9, 0.7].map((l, i) => (
      <div key={i} style={{width: `${l * 100}%`, height: 12, borderRadius: 6, background: C.gris, opacity: 0.35, marginTop: 28}} />
    ))}
    <div style={{marginTop: 34, height: 96, borderRadius: 12, border: `4px solid ${C.or}`, opacity: 0.25 + 0.75 * Math.min(1, taeg * 3), display: 'flex', alignItems: 'center', paddingLeft: 24, overflow: 'hidden'}}>
      <div style={{clipPath: `inset(-20px ${(1 - taeg) * 100}% -20px 0)`}}>
        <TexteNeon couleur="or" taille={52} style={{whiteSpace: 'nowrap'}}>
          TAEG %
        </TexteNeon>
      </div>
    </div>
    {[0.8, 0.6].map((l, i) => (
      <div key={i} style={{width: `${l * 100}%`, height: 12, borderRadius: 6, background: C.gris, opacity: 0.35, marginTop: 28}} />
    ))}
    {signe > 0 && (
      <svg viewBox="0 0 240 70" width={220} style={{position: 'absolute', right: 30, bottom: 24, overflow: 'visible', filter: halo(C.vert, 0.8)}}>
        <path d="M6 48 C30 -10 48 0 40 44 C36 66 66 30 82 24 C98 18 88 58 108 48 C128 38 138 18 152 32 C164 46 184 40 232 26" fill="none" stroke={C.vert} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - signe} />
      </svg>
    )}
  </div>
);

/* ---------- Monde ---------- */

const Monde: React.FC = () => {
  const t = useT();
  // 1. la barre descend et bloque la flèche ; la flèche retente à « banque » puis à « droit »
  const Y_BARRE = 680;
  const chocs = [0.55, w(8), w(13)];
  const descente = interpolate(t, [0, 0.5], [795, Y_BARRE], {...clamp, easing: Easing.in(Easing.quad)});
  let hF = interpolate(t, [0, 0.55], [430, Y_BARRE - 4], {...clamp, easing: Easing.in(Easing.quad)});
  let flash = 0;
  let secousse = 0;
  chocs.forEach((c, i) => {
    const suite = chocs[i + 1] ?? 99;
    if (t >= c) {
      const recul = interpolate(t, [c, c + 0.35], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
      const retour = suite < 90 ? interpolate(t, [suite - 0.35, suite], [0, 1], {...clamp, easing: Easing.in(Easing.quad)}) : 0;
      hF = Y_BARRE - 4 - 150 * recul * (1 - retour);
      const f = Math.max(0, 1 - (t - c) / 0.45);
      flash = f;
      secousse = Math.sin((t - c) * 55) * 9 * f;
    }
  });
  // effacée avant que la caméra ne la traverse (rien derrière le texte)
  const scene1 = 1 - prog(t, w(22) - 0.3, 0.35);
  // 2. la limite bouge à chaque trimestre
  const trim = [0, 1, 2, 3].map((i) => prog(t, w(29) + i * 0.24, 0.2));
  const sortieBanque = 1 - prog(t, w(33), 0.4);
  const etagere = prog(t, w(33), 0.5) * (1 - prog(t, w(51), 0.4));
  // 3. les trois morceaux se réunissent en TAEG
  const fusion = interpolate(t, [w(63), w(68)], [0, 1], {...clamp, easing: doux});
  const taeg = prog(t, w(68), 0.4);
  const monteTaeg = interpolate(t, [w(77), w(80) + 0.2, w(82) - 0.1, w(83), w(83) + 0.3], [0, 90, 90, 176, 150], {...clamp, easing: doux});
  const chocTaeg = t > w(83) ? Math.max(0, 1 - (t - w(83)) / 0.5) : 0;
  const sortieTaeg = 1 - prog(t, w(88), 0.4);
  // 5. la balance
  const angle = interpolate(t, [w(107), w(109) + 0.2, w(112), w(117)], [0, 9, 9, -13], {...clamp, easing: doux}) + (t > w(117) ? Math.sin((t - w(117)) * 5) * 1.6 * Math.exp(-(t - w(117)) * 1.6) : 0);
  // 7. le prêt hors banque : la flèche dépasse la limite
  const hPret = interpolate(t, [w(151), w(155) + 0.35], [130, 720], {...clamp, easing: Easing.inOut(Easing.quad)});
  return (
    <>
      {/* 1. La barre de limite bloque la flèche du taux */}
      <Couche x={0} z={900} largeur={330} hauteur={900} opacity={scene1}>
        <Fleche h={hF} l={330} couleur={C.or} />
      </Couche>
      <Couche x={secousse} y={-descente} z={880} largeur={860} hauteur={96} reflet={0} opacity={scene1}>
        <Barre label={t < w(20) ? 'LIMITE' : "TAUX D'USURE"} taille={52} flash={flash} />
      </Couche>
      <Particules n={26} z0={200} z1={2600} x0={-700} x1={700} graine="usure" opacite={0.4} />

      {/* 2. La Banque de France fixe la limite chaque trimestre */}
      <Couche x={0} z={Z_BANQUE} largeur={470} hauteur={400} opacity={sortieBanque}>
        <Entre a={w(22)}>
          <Icone nom="banque" couleur="bleu" />
        </Entre>
      </Couche>
      <Couche x={0} y={-440} z={Z_BANQUE} largeur={620} hauteur={56} reflet={0} opacity={sortieBanque}>
        <Entre a={w(24)}>
          <TexteNeon couleur="bleu" taille={44} style={{textAlign: 'center', whiteSpace: 'nowrap'}}>
            BANQUE DE FRANCE
          </TexteNeon>
        </Entre>
      </Couche>
      {trim.map((k, i) => (
        <Couche key={i} x={(i - 1.5) * 200} y={-590 - [0, 34, 12, 48][i] * k} z={Z_BANQUE - 20} largeur={170} hauteur={110} reflet={0} opacity={sortieBanque * k}>
          <Badge couleur="or" taille={46}>{`T${i + 1}`}</Badge>
        </Couche>
      ))}
      {trim.map((k, i) => (
        <Couche key={i} x={(i - 1.5) * 200} y={-720 - [0, 34, 12, 48][i] * k} z={Z_BANQUE - 20} largeur={180} hauteur={26} reflet={0} opacity={sortieBanque * k}>
          <Barre />
        </Couche>
      ))}

      {/* 3. L'étagère : chaque type de crédit a sa propre limite */}
      {(
        [
          ['maison', 'IMMOBILIER', 0.42, 38],
          ['personne', 'PERSONNEL', 0.6, 40],
          ['portefeuille', 'DÉCOUVERT', 0.88, 42],
          ['carteBancaire', 'RENOUVELABLE', 0.76, 43],
        ] as Array<[NomIcone, string, number, number]>
      ).map(([icone, label, limite, m], i) => (
        <Couche key={label} x={i * PAS} y={-60} z={Z_ETAGERE} largeur={430} hauteur={560} reflet={0} opacity={etagere}>
          <Boite icone={icone} label={label} limite={limite} a={w(m)} actif={t > w(m) - 0.15} />
        </Couche>
      ))}
      <Couche x={XM} y={-18} z={Z_ETAGERE} largeur={4 * PAS} hauteur={36} opacity={etagere}>
        <div style={{width: '100%', height: '100%', boxSizing: 'border-box', border: `4px solid ${C.blanc}`, borderRadius: 8, background: '#0B111C', boxShadow: `0 0 16px ${C.blanc}44`}} />
      </Couche>

      {/* 4. Intérêts + assurance + frais = TAEG */}
      {(
        [
          ['INTÉRÊTS', 'graphique', 51, -1],
          ['ASSURANCE', 'bouclier', 54, 0],
          ['FRAIS', 'contrat', 58, 1],
        ] as Array<[string, NomIcone, number, number]>
      ).map(([label, icone, m, c]) => (
        <Couche key={label} x={XM + c * 330 * (1 - fusion)} z={Z_TAEG} largeur={270} hauteur={330} opacity={1 - prog(t, w(68) - 0.15, 0.35)}>
          <Entre a={w(m)}>
            <div style={{position: 'relative', width: '100%', height: '100%', boxSizing: 'border-box', border: `4px solid ${C.blanc}`, borderRadius: 18, background: '#080D16', boxShadow: `0 0 16px ${C.blanc}33`}}>
              <div style={{position: 'absolute', left: 60, right: 60, top: 50, height: 140}}>
                <Icone nom={icone} couleur="blanc" />
              </div>
              <div style={{position: 'absolute', left: 0, right: 0, bottom: 34, textAlign: 'center'}}>
                <TexteNeon couleur="or" taille={32}>
                  {label}
                </TexteNeon>
              </div>
            </div>
          </Entre>
        </Couche>
      ))}
      {[-1, 1].map((c) => (
        <Couche key={c} x={XM + c * 165 * (1 - fusion)} y={-370} z={Z_TAEG - 10} largeur={70} hauteur={80} reflet={0} opacity={1 - prog(t, w(63), 0.4)}>
          <Entre a={w(c < 0 ? 54 : 58)}>
            <TexteNeon couleur="or" taille={74} style={{textAlign: 'center', lineHeight: 1}}>
              +
            </TexteNeon>
          </Entre>
        </Couche>
      ))}
      <Couche x={XM} y={-monteTaeg} z={Z_TAEG - 10} largeur={620} hauteur={270} reflet={0.2} opacity={taeg * sortieTaeg}>
        <div style={{width: '100%', height: '100%', boxSizing: 'border-box', border: `6px solid ${C.or}`, borderRadius: 26, background: '#120E06', boxShadow: `0 0 36px ${C.or}66`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, transform: `scale(${0.85 + 0.15 * taeg})`}}>
          <TexteNeon couleur="or" taille={128} style={{lineHeight: 1}}>
            TAEG
          </TexteNeon>
          <TexteNeon taille={25} style={{textAlign: 'center', opacity: prog(t, w(73), 0.4)}}>
            TAUX ANNUEL EFFECTIF GLOBAL
          </TexteNeon>
        </div>
      </Couche>
      <Couche x={XM + Math.sin(t * 60) * 7 * chocTaeg} y={-interpolate(t, [w(77) - 0.1, w(79)], [760, 460], {...clamp, easing: doux})} z={Z_TAEG - 20} largeur={820} hauteur={92} reflet={0} opacity={prog(t, w(77) - 0.1, 0.35) * sortieTaeg}>
        <Barre label="TAUX D'USURE" taille={46} flash={chocTaeg} />
      </Couche>

      {/* 5. Pourquoi c'est important pour toi */}
      <Couche x={XM} z={Z_TOI} largeur={380} hauteur={480} opacity={1 - prog(t, w(94), 0.35)}>
        <Entre a={w(87)}>
          <Bonhomme cles={[[0, 'debout'], [w(88), 'reflechit']]} couleur={C.blanc} />
        </Entre>
      </Couche>
      <Couche x={XM + 190} y={-430} z={Z_TOI - 20} largeur={130} hauteur={170} reflet={0} opacity={1 - prog(t, w(94), 0.35)}>
        <Entre a={w(89)}>
          <TexteNeon couleur="or" taille={150} style={{textAlign: 'center', lineHeight: 1}}>
            ?
          </TexteNeon>
        </Entre>
      </Couche>

      {/* 6. La balance : le taux bas avec des frais énormes pèse plus lourd */}
      <Couche x={XM} z={Z_BALANCE} largeur={960} hauteur={760} opacity={1 - prog(t, w(128), 0.4)}>
        <Entre a={w(94)}>
          <Balance angle={angle} frais={interpolate(t, [w(111), w(113) + 0.4], [0, 1], clamp)} offreA={prog(t, w(103), 0.35)} offreB={prog(t, w(104), 0.35)} zeroFrais={prog(t, w(124), 0.3)} />
        </Entre>
      </Couche>
      <Couche x={XM - 260} y={-780} z={Z_BALANCE - 20} largeur={330} hauteur={92} reflet={0} opacity={1 - prog(t, w(128) - 0.2, 0.3)}>
        <Entre a={w(116)} d={0.25}>
          <Badge couleur="rouge" taille={38}>
            PLUS CHER
          </Badge>
        </Entre>
      </Couche>

      {/* 7. Le TAEG écrit noir sur blanc */}
      <Couche x={XM} z={Z_CONTRAT} largeur={540} hauteur={640} opacity={1 - prog(t, w(142), 0.4)}>
        <Entre a={w(127)}>
          <Feuille titre="CRÉDIT" taeg={interpolate(t, [w(136), w(140) + 0.2], [0, 1], clamp)} />
        </Entre>
      </Couche>

      {/* 8. Compare-le entre deux offres */}
      {[-1, 1].map((c) => (
        <Couche key={c} x={X2 + c * 245} z={Z_CONTRAT} largeur={440} hauteur={540} opacity={1 - prog(t, w(147), 0.4)}>
          <Entre a={w(141) - 0.1 + (c + 1) * 0.1}>
            <Feuille titre={c < 0 ? 'OFFRE A' : 'OFFRE B'} taeg={prog(t, w(142), 0.5)} />
          </Entre>
        </Couche>
      ))}
      <Couche x={X2} y={-610} z={Z_CONTRAT - 20} largeur={390} hauteur={92} reflet={0} opacity={1 - prog(t, w(147), 0.4)}>
        <Entre a={w(143)}>
          <Badge couleur="bleu" taille={40}>
            COMPARE
          </Badge>
        </Entre>
      </Couche>

      {/* 9. Un prêt à un taux énorme, hors banque */}
      <Couche x={X2 - 290} z={Z_PRET} largeur={330} hauteur={420} opacity={1 - prog(t, w(170), 0.4)}>
        <Entre a={w(147)}>
          <Bonhomme cles={[[0, 'debout'], [w(149), 'presenteDroite']]} couleur={C.gris} />
        </Entre>
      </Couche>
      <Couche x={X2 + 170} z={Z_PRET} largeur={250} hauteur={760} opacity={1 - prog(t, w(170), 0.4)}>
        <Entre a={w(151) - 0.2}>
          <Fleche h={hPret} l={250} couleur={hPret > 440 ? C.rouge : C.or} />
        </Entre>
      </Couche>
      <Couche x={X2 + 170} y={-430} z={Z_PRET + 30} largeur={560} hauteur={60} reflet={0} opacity={1 - prog(t, w(170), 0.4)}>
        <Entre a={w(150)}>
          <Barre />
        </Entre>
      </Couche>
      <Couche x={X2 - 285} y={-455} z={Z_PRET - 10} largeur={330} hauteur={80} reflet={0} opacity={1 - prog(t, w(170), 0.4)}>
        <Entre a={w(157)}>
          <Badge couleur="rouge" taille={34}>
            HORS BANQUE
          </Badge>
        </Entre>
      </Couche>
      <Couche x={X2 - 285} y={-560} z={Z_PRET - 10} largeur={150} hauteur={140} reflet={0} opacity={1 - prog(t, w(162), 0.25)}>
        <Entre a={w(160)} d={0.2}>
          <Icone nom="alerte" couleur="rouge" />
        </Entre>
      </Couche>
      {(
        [
          ['ILLÉGAL', 164, -575],
          ['ARNAQUE', 168, -695],
        ] as Array<[string, number, number]>
      ).map(([l, m, y]) => (
        <Couche key={l} x={X2 - 285} y={y} z={Z_PRET - 10} largeur={330} hauteur={92} reflet={0} opacity={1 - prog(t, w(170), 0.4)}>
          <Entre a={w(m)} d={0.2}>
            <Badge couleur="rouge" taille={44}>
              {l}
            </Badge>
          </Entre>
        </Couche>
      ))}

      {/* 10. Le jour où tu signeras */}
      <Couche x={X2 - 290} z={Z_FIN} largeur={290} hauteur={370}>
        <Entre a={w(169)}>
          <Bonhomme cles={[[0, 'debout'], [w(173), 'pointeDroite']]} couleur={C.blanc} />
        </Entre>
      </Couche>
      <Couche x={X2 + 150} z={Z_FIN} largeur={430} hauteur={560}>
        <Entre a={w(169) + 0.15}>
          <Feuille titre="CRÉDIT" taeg={1} signe={interpolate(t, [w(176), w(179) + 0.2], [0, 1], clamp)} />
        </Entre>
      </Couche>
      <Couche x={X2 - 290} y={-450} z={Z_FIN - 10} largeur={120} hauteur={150} reflet={0}>
        <Entre a={w(169) + 0.1}>
          <Icone nom="favori" couleur="or" />
        </Entre>
      </Couche>
    </>
  );
};

export const NewFinance10: React.FC = () => {
  const [h] = useState(() => delayRender('police'));
  useEffect(() => {
    document.fonts.load('800 35px "JetBrains Mono"').then(() => continueRender(h));
  }, [h]);
  return (
    <AbsoluteFill style={{background: '#05070B', overflow: 'hidden'}}>
      <Decor />
      <AbsoluteFill>
        <Camera cles={CAMERA}>
          <Monde />
        </Camera>
      </AbsoluteFill>
      <Vignette />
      <HookGrand lignes={HOOK} fin={FIN_HOOK} taille={70} interligne={1.08} espacement={0.07} />
      <TexteMotAMot mots={MOTS} phrases={PHRASES} fin={FIN_SCENE} />
      <MentionChiffres fin={FIN_SCENE} />
      <FonduNoir coupes={[]} finNoir={FIN_SCENE} ouverture={false} />
      <BandeSon voix="voix/newfinance-10.wav" mots={MOTS} effets={EFFETS} fin={FIN_VOIX + 1} />
    </AbsoluteFill>
  );
};

const EFFETS: Array<[number, string]> = [
  [0.55, 'clic-doux'],
  [w(8), 'clic-doux'],
  [w(13), 'clic-doux'],
  [w(38), 'pop-leger'],
  [w(40), 'pop-leger'],
  [w(42), 'pop-leger'],
  [w(43), 'pop-leger'],
  [w(71), 'pop-leger'],
  [w(83), 'clic-doux'],
  [w(164), 'clic-doux'],
];
