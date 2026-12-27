import '@fontsource/jetbrains-mono/800.css';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Easing, interpolate} from 'remotion';
import MOTS_JSON from '../donnees/newfinance-09-mots.json';
import {Bonhomme} from '../composants/Bonhomme';
import {IconeNeon, NomIcone} from '../composants/IconeNeon';
import {Vignette} from '../composants/Scene';
import {TexteMotAMot, Mot, Phrase} from '../composants/TexteMotAMot';
import {FonduNoir} from '../composants/FonduNoir';
import {entree, prog, useT} from '../composants/anim';
import {BandeSon} from '../composants/Sons';
import {C, H, halo} from '../style';
import {Cadrage, Carte, EcranPlein, FondFaceCam, HookGrand, MentionChiffres, MorceauHook, Presentateur, TexteNeon} from './FaceCam';

// New Finance #9 — Le dossier de surendettement. Format FACE CAMÉRA.
const MOTS = MOTS_JSON as Mot[];
const w = (i: number) => MOTS[i].s;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const FIN_VOIX = MOTS[MOTS.length - 1].e;
const FIN_SCENE = +(FIN_VOIX + 0.4).toFixed(2);
export const DUREE_NF09 = FIN_SCENE + 1.0;
const FIN_HOOK = w(14) - 0.08;
const SOL = H * 0.78;

const HOOK: MorceauHook[][] = [
  [{t: '148 000', c: 'or', k: 1.4}, {t: 'FAMILLES'}],
  [{t: 'ONT DÉPOSÉ CE DOSSIER.'}],
  [{t: 'IL EST'}, {t: 'GRATUIT.', c: 'vert'}],
];

const PHRASES: Phrase[] = [
  {debut: 14, couleurs: {'25': 'rouge', '27': 'rouge'}},
  {debut: 28, couleurs: {'30': 'rouge', '31': 'rouge'}},
  {debut: 39, couleurs: {'41': 'rouge'}},
  {debut: 42, couleurs: {'47': 'bleu'}},
  {debut: 48, couleurs: {'52': 'or'}},
  {debut: 53, couleurs: {'58': 'rouge'}},
  {debut: 60, couleurs: {'63': 'vert', '64': 'vert'}},
  {debut: 66, couleurs: {'69': 'or', '72': 'bleu', '73': 'bleu', '74': 'bleu'}},
  {debut: 75, couleurs: {'79': 'bleu', '82': 'bleu'}},
  {debut: 83, couleurs: {'84': 'bleu'}},
  {debut: 89, couleurs: {'90': 'vert', '92': 'or', '94': 'rouge'}},
  {debut: 95, couleurs: {'100': 'vert'}},
  {debut: 102, couleurs: {'102': 'vert'}},
  {debut: 105, couleurs: {'107': 'or', '109': 'vert'}},
  {debut: 112, couleurs: {'115': 'rouge', '118': 'vert'}},
  {debut: 119, couleurs: {'123': 'or'}},
  {debut: 125, couleurs: {'127': 'rouge', '129': 'rouge'}},
  {debut: 139, couleurs: {'143': 'rouge', '146': 'rouge'}},
  {debut: 147, couleurs: {'149': 'vert'}},
  {debut: 152, couleurs: {'158': 'vert'}},
  {debut: 162, couleurs: {'164': 'rouge', '167': 'rouge'}},
  {debut: 168, couleurs: {'170': 'bleu', '171': 'bleu', '172': 'bleu', '178': 'bleu', '179': 'bleu'}},
  {debut: 180, couleurs: {'188': 'rouge'}},
  {debut: 189, couleurs: {'189': 'vert'}},
  {debut: 192},
];

/* ---------- Cadrage (un changement au moins toutes les 4 s) ---------- */
const PUNCH = 1.12;
const LARGE = 0.9;
const DECALE = -190;
const DECALE_G = 190;
const CADRAGE: Cadrage[] = [
  {t: -1, s: 1},
  {t: 0, s: PUNCH},
  {t: 2.6, s: 1},
  {t: w(14) - 0.2, s: 1, x: DECALE}, // carte dossier inconnu
  {t: w(22), s: 1.06, x: DECALE},
  {t: w(28) - 0.2, s: LARGE}, // écran pile de lettres
  {t: w(39) - 0.3, s: PUNCH}, // « on a honte »
  {t: w(42) - 0.2, s: 1, x: DECALE_G}, // carte téléphone + lettres
  {t: w(48), s: 1.06, x: DECALE_G},
  {t: w(53) - 0.2, s: 1, x: DECALE}, // carte frais
  {t: w(60) - 0.2, s: PUNCH}, // « il existe une procédure »
  {t: w(66) - 0.2, s: 1, x: DECALE}, // carte Banque de France
  {t: w(75) - 0.2, s: 1, x: DECALE_G}, // carte en ligne / guichet
  {t: w(83) - 0.2, s: PUNCH}, // « une commission étudie »
  {t: w(89) - 0.6, s: LARGE}, // écran dossier à 3 onglets
  {t: w(95) - 0.3, s: 1.08},
  {t: w(98) - 0.2, s: LARGE}, // écran marches
  {t: w(105) - 0.2, s: 1, x: DECALE}, // carte taux / effacer
  {t: w(108), s: 1.06, x: DECALE},
  {t: w(112) - 0.2, s: 1, x: DECALE_G}, // carte saisies
  {t: w(119) - 0.2, s: PUNCH}, // « des contreparties »
  {t: w(125) - 0.2, s: 1, x: DECALE}, // carte contreparties
  {t: w(139), s: 1.06, x: DECALE},
  {t: w(147) - 0.2, s: LARGE}, // écran « tu respires »
  {t: w(152) - 0.2, s: 1, x: DECALE_G}, // carte sans intermédiaire
  {t: w(162), s: 1.06, x: DECALE_G},
  {t: w(168) - 0.2, s: PUNCH},
  {t: w(176) - 0.2, s: LARGE}, // écran 34 14
  {t: w(180) - 0.2, s: 1},
  {t: w(189) - 0.3, s: 1.04, x: DECALE}, // carte message
];

/* ---------- Petits éléments ---------- */

const Icone: React.FC<{nom: NomIcone; couleur?: string; l: number; h?: number; opacite?: number}> = ({nom, couleur = 'blanc', l, h = l, opacite = 1}) => (
  <div style={{width: l, height: h, flex: 'none', opacity: opacite}}>
    <IconeNeon nom={nom} couleur={couleur} epaisseur={4} remplissage={0.1} carre={false} />
  </div>
);

const Croix: React.FC<{a: number; marge?: number}> = ({a, marge = -4}) => {
  const t = useT();
  if (t < a) return null;
  return (
    <div style={{position: 'absolute', inset: marge}}>
      <IconeNeon nom="croix" couleur="rouge" epaisseur={8} trace={prog(t, a, 0.4)} />
    </div>
  );
};

const Coche: React.FC<{a: number; taille?: number}> = ({a, taille = 44}) => {
  const t = useT();
  return (
    <div style={{width: taille, height: taille, flex: 'none', opacity: t > a ? 1 : 0}}>
      <IconeNeon nom="coche" couleur="vert" epaisseur={7} trace={prog(t, a, 0.4)} />
    </div>
  );
};

const Badge: React.FC<{couleur: 'vert' | 'rouge' | 'bleu' | 'or'; taille?: number; a?: number; children: React.ReactNode}> = ({couleur, taille = 30, a = -1, children}) => {
  const t = useT();
  const e = entree(t, a, 0.35, 10);
  return (
    <div style={{border: `3px solid ${C[couleur]}`, borderRadius: 40, padding: '8px 24px', boxShadow: `0 0 14px ${C[couleur]}55`, background: 'rgba(6,9,15,0.9)', opacity: e.opacity, transform: e.transform, whiteSpace: 'nowrap'}}>
      <TexteNeon couleur={couleur} taille={taille}>
        {children}
      </TexteNeon>
    </div>
  );
};

/** La chemise du dossier (même dessin partout dans la vidéo). */
const Dossier: React.FC<{l: number; couleur?: string; titre?: string}> = ({l, couleur = C.blanc, titre = 'DOSSIER'}) => (
  <svg viewBox="0 0 300 220" width={l} height={(l * 220) / 300} style={{overflow: 'visible', filter: halo(couleur, 0.6), flex: 'none'}}>
    <path d="M8 24 V206 H292 V44 H140 L120 14 H16 Z" fill="#0B111C" stroke={couleur} strokeWidth={5} strokeLinejoin="round" />
    <text x={150} y={118} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={800} fontSize={34} letterSpacing="3" fill={couleur}>
      {titre}
    </text>
    <path d="M70 152 H230 M95 174 H205" stroke={C.gris} strokeWidth={5} strokeLinecap="round" strokeOpacity={0.6} />
  </svg>
);

/** Une enveloppe fermée, bords pleins pour s'empiler proprement. */
const Lettre: React.FC<{l: number; couleur?: string}> = ({l, couleur = C.blanc}) => (
  <svg viewBox="0 0 300 120" width={l} height={(l * 120) / 300} style={{overflow: 'visible', filter: halo(couleur, 0.4), display: 'block'}}>
    <rect x={4} y={4} width={292} height={112} rx={10} fill="#0A0F19" stroke={couleur} strokeWidth={5} />
    <path d="M10 10 L150 74 L290 10" fill="none" stroke={couleur} strokeWidth={5} strokeLinejoin="round" />
  </svg>
);

/** Reflet au sol d'un groupe dont le bas touche `SOL`. */
const Reflet: React.FC<{children: React.ReactNode}> = ({children}) => (
  <>
    {children}
    <div style={{position: 'absolute', left: 0, right: 0, top: SOL, height: 300, overflow: 'hidden', opacity: 0.22, WebkitMaskImage: 'linear-gradient(180deg, #000, transparent 80%)', maskImage: 'linear-gradient(180deg, #000, transparent 80%)'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: -SOL, height: 2 * SOL, transform: 'scaleY(-1)'}}>{children}</div>
    </div>
  </>
);

/* ---------- Écrans entiers ---------- */

// « Quand les dettes s'empilent… » : les lettres tombent et s'entassent.
const EcranLettres: React.FC = () => {
  const t = useT();
  const n = 9;
  const a0 = w(28) - 0.25;
  const pas = (w(38) - a0) / n;
  return (
    <EcranPlein debut={w(28) - 0.2} fin={w(39) - 0.05}>
      <Reflet>
        {Array.from({length: n}).map((_, i) => {
          const a = a0 + i * pas;
          const k = interpolate(t, [a, a + 0.3], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
          // la chute part sous la zone de texte (jamais derrière les mots)
          const dx = [0, 22, -16, 28, -24, 10, -30, 20, -8][i];
          const rot = [0, 1.5, -1.5, 2, -2.5, 1, -2, 3, -3][i];
          const c = i >= 6 ? C.rouge : C.blanc;
          return (
            <div key={i} style={{position: 'absolute', left: 540 - 180 + dx, top: SOL - 148 - i * 82 - (1 - k) * Math.min(500, SOL - 148 - i * 82 - 560), opacity: Math.min(1, k * 3), transform: `rotate(${rot * k}deg)`}}>
              <Lettre l={360} couleur={c} />
            </div>
          );
        })}
      </Reflet>
    </EcranPlein>
  );
};

// « tes revenus, tes charges, tes dettes » : le dossier s'ouvre, trois onglets.
const EcranOnglets: React.FC = () => {
  const t = useT();
  const ouvre = interpolate(t, [w(89) - 0.45, w(89) + 0.15], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const onglets: Array<{m: number; l: string; c: 'vert' | 'or' | 'rouge'; i: NomIcone}> = [
    {m: 90, l: 'REVENUS', c: 'vert', i: 'billet'},
    {m: 92, l: 'CHARGES', c: 'or', i: 'maison'},
    {m: 94, l: 'DETTES', c: 'rouge', i: 'contrat'},
  ];
  return (
    <EcranPlein debut={w(89) - 0.7} fin={w(95) - 0.1}>
      <div style={{position: 'absolute', left: 90, top: 760, width: 900, height: SOL - 760, perspective: 1800}}>
        {onglets.map((o, i) => {
          const k = interpolate(t, [w(o.m) - 0.1, w(o.m) + 0.3], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
          const c = C[o.c];
          return (
            <div key={o.l} style={{position: 'absolute', left: 20 + i * 292, top: 30 + (1 - k) * 60, width: 276, bottom: 0, opacity: k}}>
              <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 90, border: `4px solid ${c}`, borderBottom: 'none', borderRadius: '18px 18px 0 0', background: `${c}22`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <TexteNeon couleur={o.c} taille={34}>
                  {o.l}
                </TexteNeon>
              </div>
              <div style={{position: 'absolute', left: 0, right: 0, top: 90, bottom: 0, border: `4px solid ${c}`, background: '#080D16', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 70, gap: 50}}>
                <Icone nom={o.i} couleur={o.c} l={150} h={o.i === 'billet' ? 100 : 150} />
                <div style={{width: 190, height: 10, borderRadius: 5, background: C.gris, opacity: 0.4}} />
              </div>
            </div>
          );
        })}
        {/* le rabat du dossier bascule vers le bas et disparaît */}
        <div style={{position: 'absolute', inset: 0, transformOrigin: '50% 100%', transform: `rotateX(${-88 * ouvre}deg)`, opacity: 1 - prog(t, w(89) - 0.05, 0.2), border: `5px solid ${C.blanc}`, borderRadius: 20, background: '#0B111C', boxShadow: `0 0 18px ${C.blanc}44`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <TexteNeon taille={64}>TON DOSSIER</TexteNeon>
        </div>
      </div>
    </EcranPlein>
  );
};

// « un plan : étaler les dettes » : la grande pile se découpe en petites marches.
const EcranMarches: React.FC = () => {
  const t = useT();
  const N = 6;
  const cote = 118;
  const k = (i: number) => interpolate(t, [w(100) + 0.05 + i * 0.06, w(100) + 0.65 + i * 0.06], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  return (
    <EcranPlein debut={w(98) - 0.2} fin={w(105) - 0.05}>
      <Reflet>
        {Array.from({length: N}).map((_, i) => {
          const q = k(N - 1 - i);
          const x = 540 - 150 + (90 + i * 152 - (540 - 150)) * q;
          const largeur = 300 + (140 - 300) * q;
          const hauteurFin = 60 + (N - 1 - i) * 62; // marches qui descendent vers la fin du plan
          const h = cote + (hauteurFin - cote) * q;
          const y = SOL - (i + 1) * cote + (SOL - hauteurFin - (SOL - (i + 1) * cote)) * q;
          const c = q > 0.5 ? C.vert : C.rouge;
          return <div key={i} style={{position: 'absolute', left: x, top: y, width: largeur, height: h, boxSizing: 'border-box', border: `4px solid ${c}`, borderRadius: 10, background: `${c}1c`, boxShadow: `0 0 14px ${c}55`}} />;
        })}
      </Reflet>
      <div style={{position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center'}}>
        <TexteNeon couleur={k(2) > 0.5 ? 'vert' : 'rouge'} taille={56}>
          {k(2) > 0.5 ? 'LE PLAN' : 'TES DETTES'}
        </TexteNeon>
      </div>
    </EcranPlein>
  );
};

// « Mais tu respires à nouveau. » : les lettres s'envolent, le bonhomme lève les bras.
const EcranRespire: React.FC = () => {
  const t = useT();
  const k = interpolate(t, [w(147), w(151) + 0.3], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  return (
    <EcranPlein debut={w(147) - 0.2} fin={w(152) - 0.05}>
      <Reflet>
        <div style={{position: 'absolute', left: 540 - 170, top: SOL - 440, width: 340, height: 440}}>
          <Bonhomme cles={[[0, 'debout'], [w(148), 'brasLeves']]} couleur={C.blanc} />
        </div>
      </Reflet>
      {[-1, 0, 1].map((i) => (
        <div key={i} style={{position: 'absolute', left: 540 - 90 + i * (150 + 180 * k), top: 890 - 230 * k - Math.abs(i) * 20, opacity: 1 - k, transform: `rotate(${i * 25 * k}deg)`}}>
          <Lettre l={180} couleur={C.rouge} />
        </div>
      ))}
    </EcranPlein>
  );
};

// « un numéro d'information, le 34 14 »
const EcranNumero: React.FC = () => {
  const t = useT();
  const vibre = t > w(178) ? Math.sin(t * 55) * 5 : 0;
  return (
    <EcranPlein debut={w(176) - 0.2} fin={w(180) - 0.1}>
      <Reflet>
        <div style={{position: 'absolute', left: 540 - 115 + vibre, top: SOL - 400, width: 230, height: 400}}>
          <IconeNeon nom="telephone" couleur="bleu" epaisseur={5} remplissage={0.1} carre={false} />
        </div>
      </Reflet>
      <div style={{position: 'absolute', left: 0, right: 0, top: 690, textAlign: 'center'}}>
        <TexteNeon taille={34} couleur="gris">
          BANQUE DE FRANCE
        </TexteNeon>
        <div style={{display: 'flex', justifyContent: 'center', gap: 60, marginTop: 20}}>
          {[178, 179].map((m) => {
            const e = entree(t, w(m) - 0.05, 0.25, 16);
            return (
              <TexteNeon key={m} couleur="bleu" taille={190} style={{opacity: e.opacity, transform: e.transform}}>
                {m === 178 ? '34' : '14'}
              </TexteNeon>
            );
          })}
        </div>
      </div>
    </EcranPlein>
  );
};

/* ---------- Composition ---------- */

export const NewFinance09: React.FC = () => {
  const [h] = useState(() => delayRender('police'));
  useEffect(() => {
    document.fonts.load('800 35px "JetBrains Mono"').then(() => continueRender(h));
  }, [h]);
  const t = useT();
  const sonne = t > w(42) && t < w(48) ? Math.sin(t * 60) * 5 : 0;
  const efface = interpolate(t, [w(109), w(111) + 0.3], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const taux = interpolate(t, [w(105), w(107) + 0.4], [1, 0.45], {...clamp, easing: Easing.inOut(Easing.quad)});
  return (
    <AbsoluteFill style={{background: '#05070B', overflow: 'hidden'}}>
      <FondFaceCam />
      <Presentateur cles={CADRAGE} />

      {/* Un dossier gratuit que beaucoup ne connaissent pas */}
      <Carte debut={w(14) - 0.1} fin={w(28) - 0.15} couleur="or" hauteur={450} largeur={430}>
        <div style={{padding: '34px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26}}>
          <Dossier l={250} />
          <Badge couleur="vert" taille={32} a={w(14) + 0.2}>
            GRATUIT
          </Badge>
          <div style={{opacity: prog(t, w(22), 0.4)}}>
            <TexteNeon couleur="rouge" taille={28}>
              PEU CONNU
            </TexteNeon>
          </div>
        </div>
      </Carte>

      {/* Le téléphone sonne dans le vide, les lettres restent fermées */}
      <Carte debut={w(42) - 0.1} fin={w(53) - 0.15} cote="gauche" couleur="bleu" hauteur={440} largeur={440}>
        <div style={{position: 'absolute', left: 50, top: 50, transform: `translateX(${sonne}px)`}}>
          <Icone nom="telephone" couleur="bleu" l={110} h={190} />
          {[0, 1].map((i) => (
            <div key={i} style={{position: 'absolute', left: 124 + i * 20, top: 45 - i * 14, width: 20 + i * 8, height: 100 + i * 28, borderRight: `4px solid ${C.bleu}`, borderRadius: '50%', opacity: t < w(48) ? 0.4 + 0.5 * Math.abs(Math.sin(t * 7 - i)) : 0}} />
          ))}
        </div>
        <div style={{position: 'absolute', left: 235, top: 120}}>
          <TexteNeon couleur="gris" taille={24}>
            PAS DE
            <br />
            RÉPONSE
          </TexteNeon>
        </div>
        <div style={{position: 'absolute', left: 50, top: 285, opacity: prog(t, w(48), 0.35)}}>
          {[2, 1, 0].map((i) => (
            <div key={i} style={{position: 'absolute', left: i * 10, top: i * -14}}>
              <Lettre l={190} />
            </div>
          ))}
        </div>
        <div style={{position: 'absolute', left: 275, top: 285, opacity: prog(t, w(50), 0.35)}}>
          <TexteNeon couleur="gris" taille={24}>
            JAMAIS
            <br />
            OUVERT
          </TexteNeon>
        </div>
      </Carte>

      {/* Les frais s'ajoutent */}
      <Carte debut={w(53) - 0.1} fin={w(60) - 0.15} couleur="rouge" hauteur={420} largeur={400}>
        <div style={{position: 'absolute', left: 40, right: 40, bottom: 34, display: 'flex', flexDirection: 'column-reverse', gap: 12}}>
          {['DETTE', '+ FRAIS', '+ FRAIS', '+ FRAIS'].map((l, i) => {
            const e = entree(t, i === 0 ? w(53) : w(57) - 0.1 + i * 0.25, 0.3, -24);
            return (
              <div key={i} style={{height: i === 0 ? 100 : 68, boxSizing: 'border-box', border: `4px solid ${i === 0 ? C.blanc : C.rouge}`, background: i === 0 ? `${C.blanc}10` : `${C.rouge}22`, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: e.opacity, transform: e.transform}}>
                <TexteNeon couleur={i === 0 ? 'blanc' : 'rouge'} taille={30}>
                  {l}
                </TexteNeon>
              </div>
            );
          })}
        </div>
      </Carte>

      {/* Le dossier de surendettement, à la Banque de France */}
      <Carte debut={w(66) - 0.1} fin={w(75) - 0.15} couleur="bleu" hauteur={430} largeur={440}>
        <div style={{padding: '34px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20}}>
          <Dossier l={220} />
          <TexteNeon couleur="or" taille={30}>
            SURENDETTEMENT
          </TexteNeon>
          <div style={{display: 'flex', alignItems: 'center', gap: 18, opacity: prog(t, w(72), 0.4)}}>
            <Icone nom="banque" couleur="bleu" l={86} h={72} />
            <TexteNeon couleur="bleu" taille={26}>
              BANQUE
              <br />
              DE FRANCE
            </TexteNeon>
          </div>
        </div>
      </Carte>

      {/* En ligne ou au guichet */}
      <Carte debut={w(75) - 0.1} fin={w(83) - 0.15} cote="gauche" couleur="bleu" hauteur={380} largeur={430}>
        <div style={{padding: '40px 36px', display: 'flex', flexDirection: 'column', gap: 44}}>
          {(
            [
              ['ordinateur', 'EN LIGNE', w(77)],
              ['banque', 'AU GUICHET', w(82) - 0.15],
            ] as Array<[NomIcone, string, number]>
          ).map(([nom, l, a]) => {
            const e = entree(t, a, 0.35, 14);
            return (
              <div key={l} style={{display: 'flex', alignItems: 'center', gap: 28, opacity: e.opacity, transform: e.transform}}>
                <Icone nom={nom} couleur="bleu" l={125} h={110} />
                <TexteNeon taille={30}>{l}</TexteNeon>
              </div>
            );
          })}
        </div>
      </Carte>

      {/* Baisser certains taux, parfois effacer une partie */}
      <Carte debut={w(105) - 0.1} fin={w(112) - 0.15} couleur="vert" hauteur={440} largeur={430}>
        <div style={{padding: '34px 34px'}}>
          <TexteNeon couleur="or" taille={28}>
            TAUX
          </TexteNeon>
          <div style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 14}}>
            <div style={{width: 260, height: 44, borderRadius: 10, border: `4px solid ${C.gris}`, overflow: 'hidden'}}>
              <div style={{width: `${taux * 100}%`, height: '100%', background: `${C.or}88`}} />
            </div>
            <Icone nom="flecheBas" couleur="vert" l={56} />
          </div>
          <div style={{marginTop: 46, opacity: prog(t, w(108), 0.4)}}>
            <TexteNeon couleur="rouge" taille={28}>
              DETTES
            </TexteNeon>
            <div style={{position: 'relative', display: 'flex', gap: 10, marginTop: 14}}>
              {[0, 1, 2, 3].map((i) => (
                <div key={i} style={{width: 80, height: 70, boxSizing: 'border-box', borderRadius: 10, border: i === 3 && efface > 0.5 ? `3px dashed ${C.vert}` : `4px solid ${C.rouge}`, background: i === 3 ? `rgba(255,77,61,${0.25 * (1 - efface)})` : `${C.rouge}40`}} />
              ))}
            </div>
            <div style={{marginTop: 18, opacity: prog(t, w(111), 0.3)}}>
              <TexteNeon couleur="vert" taille={24}>
                PARFOIS EFFACÉ
              </TexteNeon>
            </div>
          </div>
        </div>
      </Carte>

      {/* Les saisies peuvent être suspendues */}
      <Carte debut={w(112) - 0.1} fin={w(119) - 0.15} cote="gauche" couleur="vert" hauteur={420} largeur={430}>
        <div style={{padding: '34px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24}}>
          <TexteNeon couleur={t > w(118) ? 'gris' : 'rouge'} taille={40}>
            SAISIES
          </TexteNeon>
          <div style={{width: 150, height: 150, borderRadius: '50%', border: `5px solid ${C.vert}`, boxShadow: `0 0 18px ${C.vert}66`, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, opacity: 0.25 + 0.75 * prog(t, w(118) - 0.1, 0.3)}}>
            <div style={{width: 20, height: 70, borderRadius: 6, background: C.vert}} />
            <div style={{width: 20, height: 70, borderRadius: 6, background: C.vert}} />
          </div>
          <div style={{opacity: prog(t, w(118), 0.3), textAlign: 'center'}}>
            <TexteNeon couleur="vert" taille={26}>
              PAUSE POSSIBLE
            </TexteNeon>
          </div>
        </div>
      </Carte>

      {/* Les contreparties */}
      <Carte debut={w(125) - 0.1} fin={w(147) - 0.15} couleur="rouge" hauteur={450} largeur={430}>
        <div style={{padding: '32px 30px'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
            <Icone nom="contrat" couleur="rouge" l={92} h={116} />
            <div>
              <TexteNeon couleur="rouge" taille={32}>
                FICHÉ FICP
              </TexteNeon>
              <div style={{marginTop: 8, opacity: prog(t, w(134), 0.4)}}>
                <TexteNeon couleur="gris" taille={22}>
                  LE TEMPS
                  <br />
                  DU PLAN
                </TexteNeon>
              </div>
            </div>
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 24, marginTop: 60, opacity: prog(t, w(139), 0.4)}}>
            <div style={{position: 'relative', width: 140, height: 95, flex: 'none'}}>
              <Icone nom="carteBancaire" l={140} h={95} />
              <Croix a={w(143)} />
            </div>
            <TexteNeon taille={26}>
              NOUVEAU
              <br />
              CRÉDIT
            </TexteNeon>
          </div>
        </div>
      </Carte>

      {/* Tu le remplis toi-même, sans intermédiaire payant */}
      <Carte debut={w(152) - 0.1} fin={w(168) - 0.15} cote="gauche" couleur="vert" hauteur={450} largeur={440}>
        <div style={{padding: '34px 28px'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
            <Dossier l={170} />
            <div>
              <TexteNeon couleur="vert" taille={30} style={{opacity: prog(t, w(155), 0.4)}}>
                TOI SEUL
              </TexteNeon>
              <div style={{marginTop: 10}}>
                <Coche a={w(158)} taille={54} />
              </div>
            </div>
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 22, marginTop: 50, opacity: prog(t, w(162), 0.4)}}>
            <div style={{position: 'relative', width: 120, height: 140, flex: 'none', marginLeft: 20}}>
              <Icone nom="personne" couleur="gris" l={120} h={140} />
              <Croix a={w(164)} marge={-6} />
            </div>
            <TexteNeon couleur="rouge" taille={24} style={{opacity: prog(t, w(166), 0.4)}}>
              INTERMÉ-
              <br />
              DIAIRE
              <br />
              PAYANT
            </TexteNeon>
          </div>
        </div>
      </Carte>

      {/* Envoie-lui cette vidéo */}
      <Carte debut={w(189) - 0.2} fin={FIN_SCENE + 0.5} couleur="vert" hauteur={360} largeur={400}>
        <div style={{padding: '36px 28px', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 26}}>
          <div style={{width: 250, height: 150, borderRadius: '22px 22px 4px 22px', border: `4px solid ${C.vert}`, background: `${C.vert}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: prog(t, w(189), 0.3), transform: `translateY(${(1 - prog(t, w(189), 0.4)) * 30}px)`}}>
            <Icone nom="video" l={110} h={90} />
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 16, opacity: prog(t, w(191), 0.3)}}>
            <TexteNeon couleur="vert" taille={26}>
              ENVOYÉ
            </TexteNeon>
            <Coche a={w(191)} />
          </div>
        </div>
      </Carte>

      <EcranLettres />
      <EcranOnglets />
      <EcranMarches />
      <EcranRespire />
      <EcranNumero />

      <Vignette />
      <HookGrand lignes={HOOK} fin={FIN_HOOK} taille={66} interligne={1.12} espacement={0.05} />
      <TexteMotAMot mots={MOTS} phrases={PHRASES} fin={FIN_SCENE} />
      <MentionChiffres fin={FIN_SCENE} />
      <FonduNoir coupes={[]} finNoir={FIN_SCENE} ouverture={false} />
      <BandeSon voix="voix/newfinance-09.wav" mots={MOTS} effets={EFFETS} fin={FIN_VOIX + 1} />
    </AbsoluteFill>
  );
};

const EFFETS: Array<[number, string]> = [
  [w(14), 'pop-leger'],
  [w(48), 'clic-doux'],
  [w(66), 'pop-leger'],
  [w(90), 'clic-doux'],
  [w(92), 'clic-doux'],
  [w(94), 'clic-doux'],
  [w(102), 'pop-leger'],
  [w(143), 'clic-doux'],
  [w(178), 'pop-leger'],
  [w(191), 'pop-leger'],
];
