import '@fontsource/jetbrains-mono/800.css';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Easing, interpolate} from 'remotion';
import MOTS_JSON from '../donnees/newfinance-11-mots.json';
import {IconeNeon} from '../composants/IconeNeon';
import {Vignette} from '../composants/Scene';
import {TexteMotAMot, Mot, Phrase} from '../composants/TexteMotAMot';
import {FonduNoir} from '../composants/FonduNoir';
import {prog, useT} from '../composants/anim';
import {BandeSon} from '../composants/Sons';
import {C, halo} from '../style';
import {Cadrage, Carte, EcranPlein, FondFaceCam, HookGrand, MentionChiffres, MorceauHook, Presentateur, TexteNeon} from './FaceCam';
import {Badge, Coche, Entre, Icone, Reflet, SOL} from './Petits';

// New Finance #11 — Le Livret Jeune. Format FACE CAMÉRA.
const MOTS = MOTS_JSON as Mot[];
const w = (i: number) => MOTS[i].s;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const doux = Easing.inOut(Easing.cubic);
const FIN_VOIX = MOTS[MOTS.length - 1].e;
const FIN_SCENE = +(FIN_VOIX + 0.4).toFixed(2);
export const DUREE_NF11 = FIN_SCENE + 1.0;
const FIN_HOOK = w(22) - 0.08;

const HOOK: MorceauHook[][] = [
  [{t: 'SI TU AS ENTRE'}],
  [{t: '12 ET 25 ANS,', c: 'or', k: 1.4}],
  [{t: 'CE LIVRET PAIE AU MOINS'}],
  [{t: 'AUTANT QUE LE LIVRET A.'}],
];

const PHRASES: Phrase[] = [
  {debut: 22, couleurs: {'23': 'vert'}},
  {debut: 24, couleurs: {'26': 'or', '27': 'or'}},
  {debut: 28, couleurs: {'33': 'or', '36': 'rouge'}},
  {debut: 43, couleurs: {'45': 'bleu', '50': 'vert'}},
  {debut: 55, couleurs: {'60': 'or', '63': 'vert', '64': 'vert'}},
  {debut: 65, couleurs: {'69': 'vert'}},
  {debut: 73, couleurs: {'81': 'or', '82': 'or', '83': 'or'}},
  {debut: 84},
  {debut: 88, couleurs: {'92': 'vert', '94': 'vert'}},
  {debut: 97, couleurs: {'100': 'or'}},
  {debut: 107, couleurs: {'109': 'bleu', '113': 'or'}},
  {debut: 114, couleurs: {'119': 'vert'}},
  {debut: 120, couleurs: {'122': 'vert', '123': 'vert'}},
  {debut: 128, couleurs: {'128': 'rouge', '131': 'rouge'}},
  {debut: 133, couleurs: {'136': 'rouge', '144': 'or', '145': 'or'}},
  {debut: 146, couleurs: {'149': 'rouge', '157': 'rouge'}},
  {debut: 158, couleurs: {'162': 'vert', '163': 'vert'}},
  {debut: 164, couleurs: {'169': 'or', '170': 'or'}},
  {debut: 171},
  {debut: 181, couleurs: {'183': 'or', '190': 'vert', '191': 'vert'}},
  {debut: 192, couleurs: {'192': 'vert', '200': 'or', '201': 'or'}},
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
  {t: w(22) - 0.1, s: PUNCH}, // « parfois plus »
  {t: w(24) - 0.2, s: 1, x: DECALE}, // carte Livret Jeune
  {t: w(32) - 0.2, s: LARGE}, // écran deux livrets
  {t: w(43) - 0.2, s: 1, x: DECALE_G}, // carte banque libre
  {t: w(55) - 0.2, s: 1, x: DECALE}, // carte 0 % impôt / disponible
  {t: w(65) - 0.1, s: 1.06, x: DECALE},
  {t: w(73) - 0.2, s: PUNCH}, // « la limite »
  {t: w(76) - 0.2, s: LARGE}, // écran jauge
  {t: w(84) - 0.3, s: PUNCH}, // « ça a l'air petit »
  {t: w(88) - 0.2, s: 1, x: DECALE_G}, // carte premier coussin
  {t: w(97) - 0.2, s: PUNCH}, // « le truc que peu de gens savent »
  {t: w(107) - 0.2, s: LARGE}, // écran trois banques
  {t: w(114) - 0.2, s: 1.04},
  {t: w(120) - 0.2, s: 1, x: DECALE}, // carte nettement plus
  {t: w(128) - 0.2, s: PUNCH}, // « attention à la date »
  {t: w(133) - 0.2, s: 1, x: DECALE_G}, // carte calendrier 25 ans
  {t: w(146) - 0.1, s: LARGE}, // écran transfert
  {t: w(158) - 0.2, s: 1, x: DECALE}, // carte déplacer avant
  {t: w(164) - 0.2, s: PUNCH},
  {t: w(171) - 0.2, s: 1, x: DECALE_G}, // carte frère, sœur, enfant
  {t: w(181) - 0.2, s: 1, x: DECALE}, // carte demande le taux
  {t: w(192) - 0.2, s: 1.04, x: DECALE_G}, // carte envoi
];

/* ---------- Petits éléments ---------- */

/** Un livret d'épargne debout, avec son nom sur la couverture. */
const Livret: React.FC<{l: number; couleur: string; lignes: string[]}> = ({l, couleur, lignes}) => (
  <svg viewBox="0 0 220 280" width={l} height={(l * 280) / 220} style={{overflow: 'visible', filter: halo(couleur, 0.7), display: 'block', flex: 'none'}}>
    <path d="M24 6 H200 Q212 6 212 18 V262 Q212 274 200 274 H24 Q8 274 8 258 V22 Q8 6 24 6 Z" fill="#0A0F19" stroke={couleur} strokeWidth={5} />
    <path d="M36 6 V274" stroke={couleur} strokeWidth={4} strokeOpacity={0.6} />
    {lignes.map((x, i) => (
      <text key={x} x={124} y={112 + i * 44} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={800} fontSize={x.length > 7 ? 27 : 34} letterSpacing="2" fill={couleur}>
        {x}
      </text>
    ))}
    <path d="M70 216 H178 M86 238 H162" stroke={C.gris} strokeWidth={5} strokeLinecap="round" strokeOpacity={0.6} />
  </svg>
);

/** Colonne lumineuse posée au sol (hauteur en px). */
const Colonne: React.FC<{x: number; l: number; h: number; couleur: string}> = ({x, l, h, couleur}) => (
  <div style={{position: 'absolute', left: x, top: SOL - h, width: l, height: h, boxSizing: 'border-box', border: `4px solid ${couleur}`, borderRadius: '10px 10px 0 0', background: `${couleur}1f`, boxShadow: `0 0 16px ${couleur}55`}} />
);

/* ---------- Écrans entiers ---------- */

// « son taux ne peut jamais descendre sous celui du Livret A » : le Livret Jeune descend et bute sur la ligne.
const EcranDeuxLivrets: React.FC = () => {
  const t = useT();
  const A = 250; // hauteur du taux du Livret A
  const h = interpolate(t, [w(34), w(37) + 0.25, w(37) + 0.6, w(41)], [A + 130, A + 6, A + 60, A + 60], {...clamp, easing: doux});
  const choc = Math.max(0, 1 - Math.abs(t - w(37) - 0.25) / 0.35);
  return (
    <EcranPlein debut={w(32) - 0.2} fin={w(43) - 0.1}>
      <Reflet>
        <Colonne x={170} l={280} h={A} couleur={C.blanc} />
        <Colonne x={630} l={280} h={h} couleur={C.or} />
        <div style={{position: 'absolute', left: 215, top: SOL - A - 250}}>
          <Livret l={190} couleur={C.blanc} lignes={['LIVRET', 'A']} />
        </div>
        <div style={{position: 'absolute', left: 675, top: SOL - h - 250}}>
          <Livret l={190} couleur={C.or} lignes={['LIVRET', 'JEUNE']} />
        </div>
      </Reflet>
      <div style={{position: 'absolute', left: 110, width: 860 * prog(t, w(33), 0.5), top: SOL - A - 3, height: 0, borderTop: `6px dashed ${C.rouge}`, filter: `drop-shadow(0 0 ${8 + choc * 18}px ${C.rouge})`}} />
      <div style={{position: 'absolute', left: 480, top: SOL - A + 22, width: 120, textAlign: 'center', opacity: prog(t, w(36), 0.3)}}>
        <TexteNeon couleur="rouge" taille={24}>
          MINI-
          <br />
          MUM
        </TexteNeon>
      </div>
    </EcranPlein>
  );
};

// « tu peux y mettre jusqu'à 1 600 euros » : la jauge se remplit.
const EcranJauge: React.FC = () => {
  const t = useT();
  const k = interpolate(t, [w(76), w(83)], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const v = Math.round((1600 * k) / 10) * 10;
  const hJ = 560;
  return (
    <EcranPlein debut={w(76) - 0.25} fin={w(84) - 0.1}>
      <Reflet>
        <div style={{position: 'absolute', left: 390, top: SOL - hJ, width: 300, height: hJ, boxSizing: 'border-box', border: `5px solid ${C.or}`, borderRadius: 26, overflow: 'hidden', background: '#0A0F19', boxShadow: `0 0 24px ${C.or}55`}}>
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: `${k * 100}%`, background: `linear-gradient(0deg, ${C.or}66, ${C.or}30)`, borderTop: `4px solid ${C.or}`}} />
          {[0.25, 0.5, 0.75].map((y) => (
            <div key={y} style={{position: 'absolute', left: 0, bottom: `${y * 100}%`, width: 46, height: 4, background: C.or, opacity: 0.6}} />
          ))}
        </div>
      </Reflet>
      <div style={{position: 'absolute', left: 0, right: 0, top: SOL - hJ - 230, textAlign: 'center'}}>
        <TexteNeon couleur="or" taille={130}>
          {`${v >= 1000 ? `${Math.floor(v / 1000)} ${String(v % 1000).padStart(3, '0')}` : v} €`}
        </TexteNeon>
      </div>
    </EcranPlein>
  );
};

// « chaque banque fixe son propre taux » : trois banques, trois hauteurs (aucun taux inventé).
const EcranBanques: React.FC = () => {
  const t = useT();
  return (
    <EcranPlein debut={w(107) - 0.25} fin={w(114) - 0.05}>
      <Reflet>
        {[
          {h: 190, c: C.blanc},
          {h: 400, c: C.vert},
          {h: 270, c: C.or},
        ].map((b, i) => {
          const x = 110 + i * 310;
          const h = b.h * interpolate(t, [w(110) - 0.2 + i * 0.15, w(112) + 0.2 + i * 0.15], [0.08, 1], {...clamp, easing: Easing.out(Easing.cubic)});
          return (
            <React.Fragment key={i}>
              <Colonne x={x} l={240} h={h} couleur={b.c} />
              <div style={{position: 'absolute', left: x + 35, top: SOL - h - 175}}>
                <Icone nom="banque" couleur="bleu" l={170} h={150} />
              </div>
              <div style={{position: 'absolute', left: x, width: 240, top: SOL - 100, textAlign: 'center', opacity: prog(t, w(112), 0.3)}}>
                <TexteNeon taille={48} style={{color: b.c}}>
                  %
                </TexteNeon>
              </div>
            </React.Fragment>
          );
        })}
      </Reflet>
    </EcranPlein>
  );
};

// « L'argent est transféré, souvent sur un livret classique qui rapporte moins. »
const EcranTransfert: React.FC = () => {
  const t = useT();
  const k = interpolate(t, [w(148), w(151)], [0, 1], {...clamp, easing: doux});
  const hG = 330;
  const hD = 120;
  const ax = 455;
  const bx = 630;
  return (
    <EcranPlein debut={w(146) - 0.1} fin={w(158) - 0.1}>
      <Reflet>
        <Colonne x={130} l={270} h={hG} couleur={t > w(149) ? C.gris : C.or} />
        <div style={{position: 'absolute', left: 170, top: SOL - hG - 250}}>
          <Livret l={190} couleur={t > w(149) ? C.gris : C.or} lignes={['LIVRET', 'JEUNE']} />
        </div>
        <div style={{opacity: prog(t, w(150), 0.4)}}>
          <Colonne x={680} l={270} h={hD} couleur={C.rouge} />
          <div style={{position: 'absolute', left: 720, top: SOL - hD - 250}}>
            <Livret l={190} couleur={C.blanc} lignes={['LIVRET', 'CLASSIQUE']} />
          </div>
        </div>
      </Reflet>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, filter: halo(C.rouge, 0.9)}}>
        <path d={`M${ax - 30} ${SOL - hG - 60} C${ax + 60} ${SOL - hG - 90} ${bx - 60} ${SOL - hD - 260} ${bx + 40} ${SOL - hD - 130}`} fill="none" stroke={C.rouge} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
        {k > 0.95 && <path d={`M${bx - 8} ${SOL - hD - 140} L${bx + 42} ${SOL - hD - 126} L${bx + 40} ${SOL - hD - 178}`} fill="none" stroke={C.rouge} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />}
      </svg>
      <div style={{position: 'absolute', left: 665, width: 300, top: SOL - 78, textAlign: 'center', opacity: prog(t, w(156), 0.3)}}>
        <TexteNeon couleur="rouge" taille={34}>
          MOINS
        </TexteNeon>
      </div>
    </EcranPlein>
  );
};

/* ---------- Composition ---------- */

export const NewFinance11: React.FC = () => {
  const [h] = useState(() => delayRender('police'));
  useEffect(() => {
    document.fonts.load('800 35px "JetBrains Mono"').then(() => continueRender(h));
  }, [h]);
  const t = useT();
  return (
    <AbsoluteFill style={{background: '#05070B', overflow: 'hidden'}}>
      <FondFaceCam />
      <Presentateur cles={CADRAGE} />

      {/* Le Livret Jeune */}
      <Carte debut={w(24) - 0.1} fin={w(32) - 0.05} couleur="or" hauteur={440} largeur={400}>
        <div style={{padding: '34px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26}}>
          <Livret l={210} couleur={C.or} lignes={['LIVRET', 'JEUNE']} />
          <Badge couleur="or" taille={28} a={w(26)}>
            12-25 ANS
          </Badge>
        </div>
      </Carte>

      {/* Chaque banque peut payer plus */}
      <Carte debut={w(43) - 0.1} fin={w(55) - 0.15} cote="gauche" couleur="bleu" hauteur={420} largeur={430}>
        <div style={{padding: '40px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34}}>
          <div style={{display: 'flex', alignItems: 'flex-end', gap: 30}}>
            <Icone nom="banque" couleur="bleu" l={180} h={160} />
            <div style={{width: 70, height: 150, clipPath: `inset(${(1 - prog(t, w(49), 0.5)) * 100}% -20px -20px -20px)`}}>
              <IconeNeon nom="flecheHaut" couleur="vert" epaisseur={5} carre={false} />
            </div>
          </div>
          <Entre a={w(50)}>
            <TexteNeon couleur="vert" taille={32}>
              TAUX LIBRE
            </TexteNeon>
            <TexteNeon couleur="gris" taille={24} style={{marginTop: 10, textAlign: 'center'}}>
              AU-DESSUS
            </TexteNeon>
          </Entre>
        </div>
      </Carte>

      {/* 0 % d'impôt, argent disponible */}
      <Carte debut={w(55) - 0.1} fin={w(73) - 0.15} couleur="vert" hauteur={430} largeur={430}>
        <div style={{padding: '40px 30px'}}>
          <Entre a={w(59)} style={{display: 'flex', alignItems: 'center', gap: 24}}>
            <TexteNeon couleur="vert" taille={62} style={{whiteSpace: 'nowrap'}}>
              0 %
            </TexteNeon>
            <TexteNeon taille={28}>
              IMPÔT
            </TexteNeon>
            <Coche a={w(64)} />
          </Entre>
          <Entre a={w(66)} style={{display: 'flex', alignItems: 'center', gap: 22, marginTop: 70}}>
            <Icone nom="portefeuille" couleur="or" l={110} h={95} />
            <div style={{width: 44, height: 40, transform: `translateX(${6 * Math.sin(t * 5)}px)`}}>
              <IconeNeon nom="flecheDroite" couleur="vert" epaisseur={5} carre={false} />
            </div>
            <TexteNeon taille={24}>
              RETRAIT
              <br />
              LIBRE
            </TexteNeon>
          </Entre>
        </div>
      </Carte>

      {/* Un premier coussin de sécurité */}
      <Carte debut={w(88) - 0.1} fin={w(97) - 0.15} cote="gauche" couleur="vert" hauteur={400} largeur={420}>
        <div style={{padding: '36px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24}}>
          <Icone nom="tirelire" couleur="vert" l={170} />
          <Entre a={w(92)}>
            <TexteNeon couleur="vert" taille={30} style={{textAlign: 'center'}}>
              1ER COUSSIN
              <br />
              DE SÉCURITÉ
            </TexteNeon>
          </Entre>
        </div>
      </Carte>

      {/* Certaines paient nettement plus que le Livret A */}
      <Carte debut={w(120) - 0.1} fin={w(128) - 0.15} couleur="vert" hauteur={440} largeur={430}>
        <div style={{position: 'absolute', left: 40, right: 40, bottom: 90, height: 300, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', borderBottom: `4px solid ${C.gris}88`}}>
          <div style={{width: 110, height: 120, boxSizing: 'border-box', border: `4px solid ${C.blanc}`, borderBottom: 'none', background: `${C.blanc}18`, borderRadius: '10px 10px 0 0'}} />
          <div style={{width: 110, height: 120 + 150 * prog(t, w(122), 0.6), boxSizing: 'border-box', border: `4px solid ${C.vert}`, borderBottom: 'none', background: `${C.vert}2c`, borderRadius: '10px 10px 0 0', boxShadow: `0 0 16px ${C.vert}66`}} />
        </div>
        <div style={{position: 'absolute', left: 40, right: 40, bottom: 26, display: 'flex', justifyContent: 'space-around'}}>
          <TexteNeon taille={22} style={{width: 150, textAlign: 'center'}}>
            LIVRET A
          </TexteNeon>
          <TexteNeon couleur="vert" taille={22} style={{width: 150, textAlign: 'center'}}>
            JEUNE
          </TexteNeon>
        </div>
      </Carte>

      {/* Il se ferme à la fin de l'année des 25 ans */}
      <Carte debut={w(133) - 0.1} fin={w(146) - 0.1} cote="gauche" couleur="rouge" hauteur={450} largeur={430}>
        <div style={{padding: '34px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
          <div style={{position: 'relative', width: 270, height: 250, boxSizing: 'border-box', border: `5px solid ${C.rouge}`, borderRadius: 18, boxShadow: `0 0 18px ${C.rouge}55`, overflow: 'hidden'}}>
            <div style={{height: 64, background: `${C.rouge}33`, borderBottom: `4px solid ${C.rouge}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: prog(t, w(139), 0.3)}}>
              <TexteNeon couleur="rouge" taille={28}>
                DÉCEMBRE
              </TexteNeon>
            </div>
            <div style={{height: 170, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: prog(t, w(139), 0.3)}}>
              <TexteNeon taille={110}>31</TexteNeon>
            </div>
          </div>
          <Entre a={w(143)}>
            <TexteNeon couleur="or" taille={26} style={{textAlign: 'center'}}>
              ANNÉE DE
              <br />
              TES 25 ANS
            </TexteNeon>
          </Entre>
        </div>
      </Carte>

      {/* Pense à le déplacer avant */}
      <Carte debut={w(158) - 0.1} fin={w(164) - 0.05} couleur="vert" hauteur={360} largeur={410}>
        <div style={{padding: '44px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
            <Icone nom="piece" couleur="or" l={96} />
            <div style={{width: 60, height: 50}}>
              <IconeNeon nom="flecheDroite" couleur="vert" epaisseur={5} carre={false} />
            </div>
            <Icone nom="tirelire" couleur="vert" l={110} />
          </div>
          <Badge couleur="vert" taille={34} a={w(162)}>
            AVANT
          </Badge>
        </div>
      </Carte>

      {/* Un petit frère, une petite sœur, un enfant */}
      <Carte debut={w(171) - 0.1} fin={w(181) - 0.15} cote="gauche" couleur="or" hauteur={370} largeur={450}>
        <div style={{position: 'absolute', left: 24, right: 24, bottom: 40, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between'}}>
          {(
            [
              ['FRÈRE', 174, 190],
              ['SŒUR', 177, 170],
              ['ENFANT', 179, 130],
            ] as Array<[string, number, number]>
          ).map(([l, m, taille]) => (
            <Entre key={l} a={w(m) - 0.1} style={{width: 130, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18}}>
              <Icone nom="personne" l={taille * 0.62} h={taille} />
              <TexteNeon couleur="or" taille={25}>
                {l}
              </TexteNeon>
            </Entre>
          ))}
        </div>
      </Carte>

      {/* Demande le taux dans ta banque cette semaine */}
      <Carte debut={w(181) - 0.1} fin={w(192) - 0.15} couleur="bleu" hauteur={450} largeur={430}>
        <div style={{padding: '34px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26}}>
          <Entre a={w(183) - 0.1}>
            <div style={{border: `4px solid ${C.or}`, borderRadius: '22px 22px 22px 4px', padding: '18px 24px', background: `${C.or}14`}}>
              <TexteNeon couleur="or" taille={27} style={{textAlign: 'center'}}>
                TAUX DU
                <br />
                LIVRET JEUNE ?
              </TexteNeon>
            </div>
          </Entre>
          <Entre a={w(188) - 0.1}>
            <Icone nom="banque" couleur="bleu" l={140} h={120} />
          </Entre>
          <Badge couleur="vert" taille={26} a={w(190)}>
            CETTE SEMAINE
          </Badge>
        </div>
      </Carte>

      {/* Envoie ça à quelqu'un de moins de 25 ans */}
      <Carte debut={w(192) - 0.1} fin={FIN_SCENE + 0.5} cote="gauche" couleur="vert" hauteur={360} largeur={410}>
        <div style={{padding: '36px 28px', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 26}}>
          <Entre a={w(192)}>
            <div style={{width: 250, height: 150, borderRadius: '22px 22px 4px 22px', border: `4px solid ${C.vert}`, background: `${C.vert}18`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Icone nom="video" l={110} h={90} />
            </div>
          </Entre>
          <Entre a={w(197)} style={{display: 'flex', alignItems: 'center', gap: 16}}>
            <TexteNeon couleur="or" taille={28}>
              {'< 25 ANS'}
            </TexteNeon>
            <Coche a={w(200)} />
          </Entre>
        </div>
      </Carte>

      <EcranDeuxLivrets />
      <EcranJauge />
      <EcranBanques />
      <EcranTransfert />

      <Vignette />
      <HookGrand lignes={HOOK} fin={FIN_HOOK} taille={65} interligne={1.1} espacement={0.03} />
      <TexteMotAMot mots={MOTS} phrases={PHRASES} fin={FIN_SCENE} />
      <MentionChiffres fin={FIN_SCENE} />
      <FonduNoir coupes={[]} finNoir={FIN_SCENE} ouverture={false} />
      <BandeSon voix="voix/newfinance-11.wav" mots={MOTS} effets={EFFETS} fin={FIN_VOIX + 1} />
    </AbsoluteFill>
  );
};

const EFFETS: Array<[number, string]> = [
  [w(26), 'pop-leger'],
  [w(37) + 0.25, 'clic-doux'],
  [w(64), 'pop-leger'],
  [w(83), 'pop-leger'],
  [w(143), 'clic-doux'],
  [w(162), 'pop-leger'],
  [w(200), 'pop-leger'],
];
