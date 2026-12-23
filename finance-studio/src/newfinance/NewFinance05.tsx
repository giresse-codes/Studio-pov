import '@fontsource/jetbrains-mono/800.css';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, interpolate} from 'remotion';
import MOTS_JSON from '../donnees/newfinance-05-mots.json';
import {IconeNeon} from '../composants/IconeNeon';
import {Flottant, Vignette} from '../composants/Scene';
import {TexteMotAMot, Mot, Phrase} from '../composants/TexteMotAMot';
import {FonduNoir} from '../composants/FonduNoir';
import {entree, Etiquette, prog, useT} from '../composants/anim';
import {BandeSon} from '../composants/Sons';
import {C, halo, SOL_Y} from '../style';
import {Cadrage, Carte, EcranPlein, FondFaceCam, HookGrand, MentionChiffres, MorceauHook, Presentateur, TexteNeon} from './FaceCam';

// New Finance #5 — Les arnaques aux placements. Format FACE CAMÉRA.
const MOTS = MOTS_JSON as Mot[];
const w = (i: number) => MOTS[i].s;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const FIN_VOIX = MOTS[MOTS.length - 1].e;
const FIN_SCENE = +(FIN_VOIX + 0.4).toFixed(2);
export const DUREE_NF05 = FIN_SCENE + 1.0;
const FIN_HOOK = w(24) - 0.08;

const HOOK: MorceauHook[][] = [
  [{t: '1', c: 'or', k: 1.4}, {t: 'FRANÇAIS SUR'}, {t: '5', c: 'or', k: 1.4}],
  [{t: "S'EST FAIT"}, {t: 'PIÉGER.', c: 'rouge'}],
  [{t: "ET CE N'EST PAS"}],
  [{t: 'CELUI QUE TU CROIS.'}],
];

const PHRASES: Phrase[] = [
  {debut: 24, couleurs: {'28': 'gris'}},
  {debut: 32, couleurs: {'34': 'bleu', '35': 'bleu', '36': 'bleu', '37': 'bleu'}},
  {debut: 38, couleurs: {'38': 'rouge', '39': 'rouge', '40': 'rouge', '41': 'rouge', '45': 'or', '46': 'or'}},
  {debut: 47, couleurs: {'54': 'rouge', '55': 'rouge'}},
  {debut: 58},
  {debut: 67, couleurs: {'71': 'bleu', '74': 'bleu', '83': 'or'}},
  {debut: 84, couleurs: {'87': 'rouge', '88': 'rouge'}},
  {debut: 89},
  {debut: 91, couleurs: {'93': 'rouge', '95': 'rouge'}},
  {debut: 96, couleurs: {'105': 'rouge'}},
  {debut: 106},
  {debut: 108, couleurs: {'108': 'rouge', '114': 'or'}},
  {debut: 117},
  {debut: 119, couleurs: {'125': 'rouge', '129': 'rouge', '131': 'rouge'}},
  {debut: 132},
  {debut: 134, couleurs: {'137': 'vert', '143': 'rouge'}},
  {debut: 145, couleurs: {'150': 'vert', '157': 'rouge', '160': 'rouge'}},
  {debut: 161, couleurs: {'163': 'gris'}},
  {debut: 164, couleurs: {'168': 'or', '169': 'or', '175': 'vert', '180': 'bleu'}},
  {debut: 181, couleurs: {'184': 'rouge', '185': 'rouge'}},
  {debut: 186, couleurs: {'194': 'rouge'}},
  {debut: 195, couleurs: {'207': 'rouge', '208': 'rouge'}},
];

/* ---------- Cadrage (un changement au moins toutes les 4 s) ---------- */
const PUNCH = 1.12;
const LARGE = 0.9;
const DECALE = -190;
const DECALE_G = 190;
const CADRAGE: Cadrage[] = [
  {t: -1, s: 1},
  {t: 0, s: PUNCH},
  {t: 2.9, s: 1},
  {t: w(12) - 0.2, s: 1, x: DECALE}, // carte « quel profil ? »
  {t: w(24) - 0.2, s: 1, x: DECALE_G}, // carte personne âgée (à gauche)
  {t: w(32) - 0.2, s: 1.05, x: DECALE}, // carte AMF
  {t: w(38) - 0.2, s: LARGE}, // écran 10 silhouettes
  {t: w(51) - 0.2, s: PUNCH}, // « trop malins »
  {t: w(58) - 0.2, s: 1, x: DECALE}, // carte téléphone
  {t: w(70), s: 1.06, x: DECALE},
  {t: w(79), s: 1, x: DECALE},
  {t: w(84) - 0.2, s: LARGE}, // écran 4 panneaux
  {t: w(89) - 0.2, s: 1, x: DECALE}, // signal 1 (droite)
  {t: w(96), s: 1.06, x: DECALE},
  {t: w(106) - 0.2, s: 1, x: DECALE_G}, // signal 2 (gauche)
  {t: w(117) - 0.2, s: 1, x: DECALE}, // signal 3 (droite)
  {t: w(126), s: 1.06, x: DECALE},
  {t: w(132) - 0.2, s: 1, x: DECALE_G}, // signal 4 (gauche)
  {t: w(141), s: 1.06, x: DECALE_G},
  {t: w(145) - 0.2, s: LARGE}, // écran « retirer »
  {t: w(161) - 0.2, s: PUNCH}, // « puis plus personne »
  {t: w(164) - 0.2, s: 1, x: DECALE}, // carte AMF + loupe
  {t: w(176), s: 1.06, x: DECALE},
  {t: w(186) - 0.2, s: 1.04, x: DECALE_G}, // carte stop (gauche)
  {t: w(195) - 0.2, s: 1, x: DECALE}, // carte téléphone
];

/* ---------- Petits dessins ---------- */

const Sablier: React.FC<{couleur: string; k: number}> = ({couleur, k}) => (
  <svg viewBox="0 0 100 100" width="100%" height="100%" style={{overflow: 'visible', filter: halo(couleur, 0.7)}}>
    <path d="M24 8 H76 M24 92 H76" stroke={couleur} strokeWidth={5} strokeLinecap="round" />
    <path d="M30 8 C30 34 46 40 50 50 C54 40 70 34 70 8 Z M30 92 C30 66 46 60 50 50 C54 60 70 66 70 92 Z" fill="none" stroke={couleur} strokeWidth={4} strokeLinejoin="round" />
    <path d={`M${36 + 10 * k} ${20 + 22 * k} H${64 - 10 * k} L50 48 Z`} fill={couleur} fillOpacity={0.5 * (1 - k) + 0.05} />
    <path d={`M50 52 L${50 - 16 * k} 88 H${50 + 16 * k} Z`} fill={couleur} fillOpacity={0.5 * k} />
  </svg>
);

const Crypto: React.FC<{couleur: string}> = ({couleur}) => (
  <svg viewBox="0 0 100 100" width="100%" height="100%" style={{overflow: 'visible', filter: halo(couleur, 0.7)}}>
    <circle cx={50} cy={50} r={42} fill={couleur} fillOpacity={0.08} stroke={couleur} strokeWidth={5} />
    <text x={50} y={66} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={800} fontSize={46} fill={couleur}>
      ₿
    </text>
  </svg>
);

const Pourcent: React.FC<{couleur: string}> = ({couleur}) => (
  <svg viewBox="0 0 100 100" width="100%" height="100%" style={{overflow: 'visible', filter: halo(couleur, 0.7)}}>
    <circle cx={30} cy={28} r={13} fill="none" stroke={couleur} strokeWidth={5} />
    <circle cx={70} cy={72} r={13} fill="none" stroke={couleur} strokeWidth={5} />
    <path d="M78 14 L22 86" stroke={couleur} strokeWidth={6} strokeLinecap="round" />
  </svg>
);

/** Loupe néon qui glisse sur un mot. */
const Loupe: React.FC<{couleur: string}> = ({couleur}) => (
  <svg viewBox="0 0 100 100" width="100%" height="100%" style={{overflow: 'visible', filter: halo(couleur, 0.7)}}>
    <circle cx={40} cy={40} r={30} fill={couleur} fillOpacity={0.06} stroke={couleur} strokeWidth={6} />
    <path d="M62 62 L92 92" stroke={couleur} strokeWidth={9} strokeLinecap="round" />
  </svg>
);

type Signal = 'pourcent' | 'sablier' | 'crypto' | 'fleche';
const DessinSignal: React.FC<{s: Signal; couleur: string; k?: number}> = ({s, couleur, k = 0}) => {
  if (s === 'pourcent') return <Pourcent couleur={couleur} />;
  if (s === 'sablier') return <Sablier couleur={couleur} k={k} />;
  if (s === 'crypto') return <Crypto couleur={couleur} />;
  return <IconeNeon nom="flecheHaut" couleur={couleur} epaisseur={6} remplissage={0.08} carre={false} />;
};

/** Bulle de message dans le téléphone. */
const Bulle: React.FC<{a: number; children: React.ReactNode; couleur?: string; droite?: boolean}> = ({a, children, couleur = 'gris', droite}) => {
  const t = useT();
  const e = entree(t, a, 0.35, 10);
  const c = couleur === 'or' ? C.or : couleur === 'bleu' ? C.bleu : C.gris;
  return (
    <div style={{display: 'flex', justifyContent: droite ? 'flex-end' : 'flex-start', opacity: e.opacity, transform: e.transform, marginBottom: 14}}>
      <div style={{border: `3px solid ${c}`, borderRadius: 18, padding: '10px 16px', background: `${c}14`, boxShadow: couleur === 'or' ? `0 0 16px ${C.or}77` : undefined}}>
        <TexteNeon couleur={couleur} taille={couleur === 'or' ? 30 : 21}>
          {children}
        </TexteNeon>
      </div>
    </div>
  );
};

const Silhouettes: React.FC<{n: number; rouges: number[]; a: number; aRouge: number; gap: number; taille: number; tailles?: number[]}> = ({n, rouges, a, aRouge, gap, taille, tailles}) => {
  const t = useT();
  return (
    <div style={{display: 'flex', justifyContent: 'center', gap, alignItems: 'flex-end'}}>
      {Array.from({length: n}).map((_, i) => {
        const r = rouges.includes(i) ? prog(t, aRouge + rouges.indexOf(i) * 0.12, 0.35) : 0;
        const e = entree(t, a + i * 0.06, 0.4, 12);
        const h = taille * (tailles?.[i] ?? 1);
        return (
          <div key={i} style={{position: 'relative', width: h * 0.5, height: h, opacity: e.opacity, transform: e.transform}}>
            <div style={{position: 'absolute', inset: 0, opacity: 1 - r}}>
              <IconeNeon nom="personne" couleur={C.gris} epaisseur={4} remplissage={0.04} intensite={0.5} carre={false} />
            </div>
            <div style={{position: 'absolute', inset: 0, opacity: r}}>
              <IconeNeon nom="personne" couleur="rouge" epaisseur={4} remplissage={0.12} carre={false} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Contenu d'une carte « signal » : numéro, dessin qui s'allume en rouge, titre, sous-titre. */
const CarteSignal: React.FC<{n: number; s: Signal; a: number; titre: string; sous?: string; aSous?: number; couleurSous?: string; dessin?: React.ReactNode}> = ({
  n,
  s,
  a,
  titre,
  sous,
  aSous = 1e9,
  couleurSous = 'gris',
  dessin,
}) => {
  const t = useT();
  const k = prog(t, a, 0.45);
  return (
    <div style={{padding: '28px 26px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
      <TexteNeon couleur="gris" taille={24}>
        SIGNAL {n}/4
      </TexteNeon>
      <div style={{position: 'relative', width: 130, height: 130}}>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - k}}>
          <DessinSignal s={s} couleur={C.gris} />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: k}}>{dessin ?? <DessinSignal s={s} couleur={C.rouge} k={prog(t, a, 3)} />}</div>
      </div>
      <TexteNeon couleur="rouge" taille={30} style={{textAlign: 'center', opacity: 0.4 + 0.6 * k}}>
        {titre}
      </TexteNeon>
      {sous && (
        <TexteNeon couleur={couleurSous} taille={24} style={{textAlign: 'center', opacity: prog(t, aSous, 0.4)}}>
          {sous}
        </TexteNeon>
      )}
    </div>
  );
};

/* ---------- Écrans entiers ---------- */

// « Une victime sur deux a moins de 35 ans. » : 10 silhouettes, les 5 plus jeunes (plus petites) s'allument en rouge.
const EcranJeunes: React.FC = () => (
  <EcranPlein debut={w(38) - 0.2} fin={w(51) - 0.1}>
    <Flottant x={540} y={SOL_Y - 110} largeur={1000} hauteur={220}>
      <Silhouettes n={10} rouges={[0, 1, 2, 3, 4]} a={w(38)} aRouge={w(43)} gap={14} taille={220} tailles={[0.86, 0.9, 0.84, 0.92, 0.88, 1, 0.97, 1.02, 0.95, 1]} />
    </Flottant>
    <Etiquette x={540} y={820} texte="1 SUR 2" couleur="rouge" taille={84} a={w(40)} />
    <Etiquette x={300} y={1100} texte="- DE 35 ANS" couleur="rouge" taille={40} a={w(44)} />
  </EcranPlein>
);

// « Puis viennent les quatre signaux. »
const SIGNAUX: Signal[] = ['pourcent', 'sablier', 'crypto', 'fleche'];
const EcranQuatreSignaux: React.FC = () => {
  const t = useT();
  return (
    <EcranPlein debut={w(84) - 0.2} fin={w(89) - 0.1}>
      <div style={{position: 'absolute', left: 60, right: 60, top: 860, display: 'flex', justifyContent: 'space-between'}}>
        {SIGNAUX.map((s, i) => {
          const k = prog(t, w(87) + i * 0.2, 0.35);
          return (
            <div key={s} style={{width: 210, height: 300, borderRadius: 20, border: `3px solid ${k > 0.5 ? C.rouge : C.gris}`, boxShadow: k > 0.5 ? `0 0 18px ${C.rouge}66` : undefined, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22, opacity: 0.5 + 0.5 * k}}>
              <div style={{width: 120, height: 120}}>
                <DessinSignal s={s} couleur={k > 0.5 ? C.rouge : C.gris} k={0.3} />
              </div>
              <TexteNeon couleur={k > 0.5 ? 'rouge' : 'gris'} taille={40}>
                {i + 1}
              </TexteNeon>
            </div>
          );
        })}
      </div>
    </EcranPlein>
  );
};

// « Le jour où tu veux retirer ton argent, il y a des frais, puis des taxes… » : le bouton RETIRER se grise.
const EcranRetirer: React.FC = () => {
  const t = useT();
  const gris = prog(t, w(156), 0.6);
  const cVert = gris > 0.5 ? C.gris : C.vert;
  const appui = interpolate(t, [w(150), w(150) + 0.12, w(150) + 0.3], [1, 0.94, 1], clamp);
  return (
    <EcranPlein debut={w(145) - 0.2} fin={w(161) - 0.1}>
      <div style={{position: 'absolute', left: 290, top: 760, width: 500, height: 600, borderRadius: 50, border: `4px solid ${C.blanc}88`, background: 'rgba(7,10,17,0.9)', boxShadow: `0 0 18px ${C.blanc}22`}}>
        <div style={{position: 'absolute', top: 60, width: '100%', textAlign: 'center'}}>
          <TexteNeon couleur="gris" taille={26}>
            TES GAINS
          </TexteNeon>
          <div style={{width: 90, height: 90, margin: '14px auto 0'}}>
            <IconeNeon nom="flecheHaut" couleur={gris > 0.5 ? C.gris : 'vert'} epaisseur={6} carre={false} />
          </div>
        </div>
        <div
          style={{
            position: 'absolute',
            left: 70,
            right: 70,
            top: 250,
            height: 110,
            borderRadius: 60,
            border: `4px solid ${cVert}`,
            background: `${cVert}${gris > 0.5 ? '0d' : '1c'}`,
            boxShadow: gris > 0.5 ? undefined : `0 0 22px ${C.vert}88`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `scale(${appui})`,
            opacity: 1 - 0.45 * gris,
          }}
        >
          <TexteNeon couleur={gris > 0.5 ? 'gris' : 'vert'} taille={44}>
            RETIRER
          </TexteNeon>
        </div>
        <div style={{position: 'absolute', top: 400, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
          <div style={{opacity: prog(t, w(157), 0.35)}}>
            <TexteNeon couleur="rouge" taille={32}>
              + FRAIS
            </TexteNeon>
          </div>
          <div style={{opacity: prog(t, w(160), 0.35)}}>
            <TexteNeon couleur="rouge" taille={32}>
              + TAXES
            </TexteNeon>
          </div>
        </div>
      </div>
    </EcranPlein>
  );
};

/* ---------- Composition ---------- */

export const NewFinance05: React.FC = () => {
  const [h] = useState(() => delayRender('police'));
  useEffect(() => {
    document.fonts.load('800 35px "JetBrains Mono"').then(() => continueRender(h));
  }, [h]);
  const t = useT();
  const loupeX = interpolate(t, [w(178), w(180) + 0.3], [-120, 0], clamp);
  return (
    <AbsoluteFill style={{background: '#05070B', overflow: 'hidden'}}>
      <FondFaceCam />
      <Presentateur cles={CADRAGE} />

      {/* « Le profil le plus touché n'est pas celui que tu crois. » */}
      <Carte debut={w(12) - 0.1} fin={w(24) - 0.15} couleur="or" hauteur={330} largeur={380}>
        <div style={{padding: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
          <div style={{position: 'relative', width: 110, height: 180}}>
            <IconeNeon nom="personne" couleur={C.gris} epaisseur={5} remplissage={0.05} carre={false} />
          </div>
          <TexteNeon couleur="or" taille={56} style={{opacity: prog(t, w(14), 0.4), marginTop: -16}}>
            ?
          </TexteNeon>
        </div>
      </Carte>

      {/* « On imagine une personne âgée, perdue avec internet. » → croix rouge sur « Mais » */}
      <Carte debut={w(24) - 0.1} fin={w(32) + 0.6} cote="gauche" hauteur={330} largeur={380}>
        <div style={{position: 'relative', padding: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
          <div style={{display: 'flex', alignItems: 'flex-end', gap: 22}}>
            <div style={{width: 90, height: 160}}>
              <IconeNeon nom="personne" couleur={C.gris} epaisseur={5} remplissage={0.05} carre={false} />
            </div>
            <div style={{width: 80, height: 80, opacity: prog(t, w(30), 0.4)}}>
              <IconeNeon nom="globe" couleur={C.gris} epaisseur={4} carre={false} />
            </div>
          </div>
          <TexteNeon couleur="gris" taille={26}>
            PERSONNE ÂGÉE ?
          </TexteNeon>
          <div style={{position: 'absolute', left: 90, top: 40, width: 200, height: 200, opacity: t > w(32) ? 1 : 0}}>
            <IconeNeon nom="croix" couleur="rouge" epaisseur={7} trace={prog(t, w(32), 0.45)} />
          </div>
        </div>
      </Carte>

      {/* « Selon l'Autorité des marchés financiers » */}
      <Carte debut={w(32) + 0.5} fin={w(38) - 0.2} couleur="bleu" hauteur={280} largeur={400}>
        <div style={{padding: 34, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
          <div style={{width: 110, height: 110}}>
            <IconeNeon nom="banque" couleur="bleu" epaisseur={5} remplissage={0.08} />
          </div>
          <TexteNeon couleur="bleu" taille={44}>
            AMF
          </TexteNeon>
        </div>
      </Carte>

      {/* Le téléphone : pub, message privé, « ami », gains, +20 % garanti */}
      <Carte debut={w(58) - 0.1} fin={w(84) - 0.15} hauteur={560} largeur={440} y={900}>
        <div style={{position: 'absolute', left: 30, right: 30, top: 24, bottom: 24, borderRadius: 40, border: `3px solid ${C.blanc}66`, padding: '42px 22px 20px'}}>
          <div style={{position: 'absolute', top: 14, left: '50%', marginLeft: -40, width: 80, height: 8, borderRadius: 4, background: `${C.blanc}55`}} />
          <Bulle a={w(68)}>PUBLICITÉ</Bulle>
          <Bulle a={w(70)} couleur="bleu" droite>
            MESSAGE PRIVÉ
          </Bulle>
          <Bulle a={w(74)}>« UN AMI »</Bulle>
          <Bulle a={w(81)} couleur="or" droite>
            +20 % GARANTI
          </Bulle>
        </div>
      </Carte>

      {/* Les 4 signaux, une carte par signal, à droite puis à gauche */}
      <Carte debut={w(89) - 0.1} fin={w(106) - 0.15} couleur="rouge" hauteur={440} largeur={420}>
        <CarteSignal n={1} s="pourcent" a={w(92)} titre="ÉLEVÉ ET GARANTI" sous="+ ÇA RAPPORTE = + RISQUÉ" aSous={w(100)} couleurSous="blanc" />
      </Carte>
      <Carte debut={w(106) - 0.1} fin={w(117) - 0.15} cote="gauche" couleur="rouge" hauteur={440} largeur={420}>
        <CarteSignal n={2} s="sablier" a={w(108)} titre="L'URGENCE" sous="« PLUS QUE 3 PLACES »" aSous={w(111)} couleurSous="or" />
      </Carte>
      <Carte debut={w(117) - 0.1} fin={w(132) - 0.15} couleur="rouge" hauteur={440} largeur={420}>
        <CarteSignal
          n={3}
          s="crypto"
          a={w(125)}
          titre="CRYPTO"
          sous="OU VIREMENT À L'ÉTRANGER"
          aSous={w(129)}
        />
      </Carte>
      <Carte debut={w(132) - 0.1} fin={w(145) - 0.15} cote="gauche" couleur="rouge" hauteur={440} largeur={420}>
        <CarteSignal
          n={4}
          s="fleche"
          a={w(137)}
          titre="TU GAGNES…"
          sous="ON TE POUSSE À REMETTRE"
          aSous={w(141)}
          dessin={<IconeNeon nom="flecheHaut" couleur="vert" epaisseur={6} remplissage={0.08} carre={false} />}
        />
      </Carte>

      {/* « Puis plus personne. » */}
      <Carte debut={w(161) - 0.1} fin={w(164) - 0.15} cote="gauche" couleur="gris" hauteur={260} largeur={360} y={1040}>
        <div style={{padding: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12}}>
          <div style={{width: 90, height: 120, opacity: 1 - 0.8 * prog(t, w(162), 0.6)}}>
            <IconeNeon nom="personne" couleur={C.gris} epaisseur={4} carre={false} />
          </div>
          <TexteNeon couleur="gris" taille={26}>
            PLUS PERSONNE
          </TexteNeon>
        </div>
      </Carte>

      {/* Vérifier sur le site de l'AMF, liste noire */}
      <Carte debut={w(164) - 0.1} fin={w(186) - 0.15} couleur="bleu" hauteur={460} largeur={430}>
        <div style={{padding: '34px 26px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
          <TexteNeon couleur="gris" taille={24}>
            AVANT 1 SEUL EURO
          </TexteNeon>
          <div style={{position: 'relative', width: 300, height: 140, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <TexteNeon couleur="bleu" taille={72}>
              AMF
            </TexteNeon>
            <div style={{position: 'absolute', left: 70 + loupeX, top: -10, width: 160, height: 160, opacity: prog(t, w(178), 0.3)}}>
              <Loupe couleur={C.blanc} />
            </div>
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 12, opacity: prog(t, w(175), 0.4)}}>
            <div style={{width: 44, height: 44}}>
              <IconeNeon nom="coche" couleur="vert" epaisseur={7} trace={prog(t, w(175), 0.4)} />
            </div>
            <TexteNeon couleur="vert" taille={26}>
              AUTORISÉE ?
            </TexteNeon>
          </div>
          <div style={{border: `3px solid ${C.rouge}`, borderRadius: 12, padding: '8px 18px', opacity: prog(t, w(184), 0.4), boxShadow: `0 0 12px ${C.rouge}55`}}>
            <TexteNeon couleur="rouge" taille={26}>
              LISTE NOIRE
            </TexteNeon>
          </div>
        </div>
      </Carte>

      {/* « Si elle n'y est pas autorisée, tu t'arrêtes là. » */}
      <Carte debut={w(186) - 0.1} fin={w(195) - 0.2} cote="gauche" couleur="rouge" hauteur={300} largeur={360}>
        <div style={{padding: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
          <div style={{width: 150, height: 150, opacity: t > w(192) ? 1 : 0}}>
            <IconeNeon nom="croix" couleur="rouge" epaisseur={8} trace={prog(t, w(192), 0.45)} />
          </div>
          <TexteNeon couleur="rouge" taille={44}>
            STOP
          </TexteNeon>
        </div>
      </Carte>

      <Carte debut={w(195)} fin={FIN_SCENE} couleur="or" hauteur={260} largeur={340}>
        <div style={{padding: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
          <div style={{width: 110, height: 150}}>
            <IconeNeon nom="telephone" epaisseur={5} remplissage={0.06} />
          </div>
          <TexteNeon couleur="or" taille={26}>
            À ENVOYER
          </TexteNeon>
        </div>
      </Carte>

      <EcranJeunes />
      <EcranQuatreSignaux />
      <EcranRetirer />

      <Vignette />
      <HookGrand lignes={HOOK} fin={FIN_HOOK} taille={68} interligne={1.12} espacement={0.08} />
      <TexteMotAMot mots={MOTS} phrases={PHRASES} fin={FIN_SCENE} />
      <MentionChiffres fin={FIN_SCENE} />
      <FonduNoir coupes={[]} finNoir={FIN_SCENE} ouverture={false} />
      <BandeSon voix="voix/newfinance-05.wav" mots={MOTS} effets={EFFETS} fin={FIN_VOIX + 1} />
    </AbsoluteFill>
  );
};

const EFFETS: Array<[number, string]> = [
  [w(32), 'clic-doux'],
  [w(43), 'pop-leger'],
  [w(70), 'pop-leger'],
  [w(81), 'piece'],
  [w(92), 'clic-doux'],
  [w(108), 'clic-doux'],
  [w(125), 'clic-doux'],
  [w(137), 'clic-doux'],
  [w(150), 'clic-doux'],
  [w(175), 'clic-doux'],
  [w(192), 'clic-doux'],
];
