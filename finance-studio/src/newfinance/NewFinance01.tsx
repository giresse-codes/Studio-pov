import '@fontsource/jetbrains-mono/800.css';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, interpolate} from 'remotion';
import MOTS_JSON from '../donnees/newfinance-01-mots.json';
import {IconeNeon, NomIcone} from '../composants/IconeNeon';
import {Flottant, Vignette} from '../composants/Scene';
import {TexteMotAMot, Mot, Phrase} from '../composants/TexteMotAMot';
import {FonduNoir} from '../composants/FonduNoir';
import {Apparait, entree, Etiquette, prog, useT} from '../composants/anim';
import {BandeSon} from '../composants/Sons';
import {ObjetAir, ObjetSol} from '../composants/raccourcis';
import {C, halo, SOL_Y} from '../style';
import {Cadrage, Carte, EcranPlein, FondFaceCam, HookGrand, MentionChiffres, MorceauHook, Presentateur, TexteNeon} from './FaceCam';

// New Finance #1 — Le livret que 6 éligibles sur 10 n'ont pas (LEP). Format FACE CAMÉRA.
const MOTS = MOTS_JSON as Mot[];
const w = (i: number) => MOTS[i].s;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const FIN_VOIX = MOTS[MOTS.length - 1].e;
const FIN_SCENE = +(FIN_VOIX + 0.4).toFixed(2);
export const DUREE_NF01 = FIN_SCENE + 1.0;
const FIN_HOOK = w(18) - 0.08;

// Hook en grand : « TON LIVRET A : 1,7 % » (1,7 % gris, barré quand le 2e livret arrive) / « CE LIVRET : 2,5 % » (vert, 1,4×).
const HOOK: MorceauHook[][] = [
  [{t: 'TON LIVRET A :'}, {t: '1,7 %', c: 'gris', barre: w(7)}],
  [{t: 'CE LIVRET :'}, {t: '2,5 %', c: 'vert', k: 1.4}],
];

const PHRASES: Phrase[] = [
  {debut: 18, couleurs: {jamais: 'rouge'}},
  {debut: 31, couleurs: {lep: 'or'}},
  {debut: 39, couleurs: {aucun: 'vert'}},
  {debut: 50, couleurs: {retires: 'bleu'}},
  {debut: 58},
  {debut: 65, couleurs: {banques: 'bleu'}},
  {debut: 75, couleurs: {populaire: 'or'}},
  {debut: 83, couleurs: {pauvres: 'rouge'}},
  {debut: 92, couleurs: {faux: 'rouge'}},
  {debut: 98, couleurs: {'109': 'or', '110': 'or', '111': 'or'}},
  {debut: 112, couleurs: {salaire: 'rouge'}},
  {debut: 119, couleurs: {avis: 'bleu'}},
  {debut: 127, couleurs: {dessous: 'vert'}},
  {debut: 140, couleurs: {'142': 'or', '143': 'or', '144': 'or'}},
  {debut: 149, couleurs: {'85': 'or', '153': 'or'}},
  {debut: 156, couleurs: {'125': 'vert'}},
  {debut: 165, couleurs: {'171': 'or', '172': 'or', '173': 'or'}},
  {debut: 174, couleurs: {banque: 'bleu', france: 'bleu'}},
  {debut: 179, couleurs: {quatre: 'vert'}},
  {debut: 189, couleurs: {six: 'rouge'}},
  {debut: 198, couleurs: {soir: 'or'}},
  {debut: 205, couleurs: {revenu: 'bleu', fiscal: 'bleu', reference: 'bleu'}},
  {debut: 215},
  {debut: 220, couleurs: {lep: 'or'}},
  {debut: 227, couleurs: {gardes: 'vert'}},
  {debut: 236, couleurs: {dort: 'or'}},
];

/* ---------- Cadrage du présentateur (un changement au moins toutes les 4 s) ---------- */
const PUNCH = 1.12;
const LARGE = 0.9;
const DECALE = -190; // le présentateur se décale pour laisser la place à une carte à droite
const CADRAGE: Cadrage[] = [
  {t: -1, s: 1},
  {t: 0, s: PUNCH}, // punch-in dès la première image
  {t: 3.3, s: 1},
  {t: w(11) - 0.2, s: 1, x: DECALE}, // carte « garanti par l'État »
  {t: w(18), s: LARGE}, // plan large
  {t: w(39) - 0.3, s: 1.04, x: DECALE}, // carte des 3 avantages
  {t: w(58) - 0.1, s: PUNCH}, // la question
  {t: w(65) - 0.2, s: 1, x: DECALE}, // carte banque
  {t: w(92) - 0.1, s: PUNCH}, // « C'est faux. »
  {t: w(96), s: 1, x: DECALE}, // carte personne seule / RFR
  {t: w(112) - 0.1, s: LARGE}, // « Attention »
  {t: w(127) - 0.2, s: 1, x: DECALE}, // carte SMIC
  {t: w(140) - 0.2, s: 1, x: DECALE}, // carte des barres
  {t: w(152), s: 1.08, x: DECALE},
  {t: w(160), s: PUNCH}, // « Sans rien faire de plus. »
  {t: w(179) + 0.3, s: 1, x: DECALE}, // carte 4/10
  {t: w(189), s: 1.06, x: DECALE},
  {t: w(198) - 0.2, s: 1, x: DECALE}, // checklist
  {t: w(210), s: 1.07, x: DECALE},
  {t: w(227) - 0.2, s: LARGE}, // « Ton Livret A… »
  {t: w(236) - 0.1, s: PUNCH}, // dernière phrase
];

/* ---------- Petits éléments ---------- */

const Ligne: React.FC<{a: number; icone: NomIcone; couleur?: string; children: React.ReactNode}> = ({a, icone, couleur = 'blanc', children}) => {
  const t = useT();
  const e = entree(t, a, 0.4, 14);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 22, opacity: e.opacity, transform: e.transform, height: 96}}>
      <div style={{width: 70, height: 70, flex: 'none'}}>
        <IconeNeon nom={icone} couleur={couleur} epaisseur={4} remplissage={0.1} />
      </div>
      <TexteNeon couleur={couleur} taille={30}>
        {children}
      </TexteNeon>
    </div>
  );
};

const Coche: React.FC<{a: number; children: React.ReactNode}> = ({a, children}) => {
  const t = useT();
  const k = prog(t, a, 0.4);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 20, height: 92, opacity: 0.35 + 0.65 * k}}>
      <div style={{width: 54, height: 54, flex: 'none', border: `3px solid ${k > 0.5 ? C.vert : C.gris}`, borderRadius: 12, padding: 6, boxShadow: k > 0.5 ? `0 0 12px ${C.vert}66` : undefined}}>
        <IconeNeon nom="coche" couleur="vert" epaisseur={7} trace={k} />
      </div>
      <TexteNeon couleur={k > 0.5 ? 'blanc' : 'gris'} taille={27}>
        {children}
      </TexteNeon>
    </div>
  );
};

/** Barre verticale qui monte jusqu'à `valeur` (px), avec son montant. */
const BarreMontante: React.FC<{a: number; hauteur: number; couleur: string; montant: string; label: string}> = ({a, hauteur, couleur, montant, label}) => {
  const t = useT();
  const k = prog(t, a, 0.9);
  const c = couleur === 'vert' ? C.vert : C.blanc;
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: 300, width: 150}}>
      <TexteNeon couleur={couleur} taille={34} style={{opacity: k, marginBottom: 10}}>
        {montant}
      </TexteNeon>
      <div style={{width: 90, height: hauteur * k, border: `3px solid ${c}`, borderBottom: 'none', borderRadius: '10px 10px 0 0', background: `${c}22`, boxShadow: `0 0 14px ${c}66`}} />
      <div style={{width: 130, height: 3, background: C.gris, opacity: 0.5}} />
      <TexteNeon couleur="gris" taille={22} style={{marginTop: 10}}>
        {label}
      </TexteNeon>
    </div>
  );
};

/* ---------- Écrans entiers ---------- */

// « Il s'appelle le LEP. Le Livret d'épargne populaire. »
const EcranLEP: React.FC = () => (
  <EcranPlein debut={w(31) - 0.15} fin={w(39) - 0.3}>
    <ObjetSol x={540} l={300} h={260} a={w(31)} nom="livre" couleur="or" epaisseur={5} remplissage={0.1} />
    <Etiquette x={540} y={1040} texte="LEP" couleur="or" taille={96} a={w(34)} />
    <Etiquette x={540} y={1120} texte="LIVRET D'ÉPARGNE POPULAIRE" taille={30} a={w(36)} style={{letterSpacing: '0.1em'}} />
  </EcranPlein>
);

// « Et parce que le mot « populaire » fait croire… » : le mot se fissure.
const EcranPopulaire: React.FC = () => {
  const t = useT();
  const fissure = prog(t, w(84), 0.8);
  const ecart = prog(t, w(91), 0.6) * 10;
  return (
    <EcranPlein debut={w(75)} fin={w(92) - 0.15}>
      <Flottant x={540} y={1150} largeur={900} hauteur={160}>
        <Apparait a={w(79)}>
          <div style={{position: 'relative', width: '100%', height: '100%'}}>
            {[0, 1].map((m) => (
              <div
                key={m}
                style={{
                  position: 'absolute',
                  inset: 0,
                  clipPath: m === 0 ? 'polygon(0 0, 54% 0, 48% 45%, 55% 60%, 47% 100%, 0 100%)' : 'polygon(54% 0, 100% 0, 100% 100%, 47% 100%, 55% 60%, 48% 45%)',
                  transform: `translate(${(m === 0 ? -1 : 1) * ecart}px, ${(m === 0 ? -1 : 1) * ecart * 0.4}px) rotate(${(m === 0 ? -1 : 1) * ecart * 0.15}deg)`,
                }}
              >
                <TexteNeon taille={92} style={{textAlign: 'center', lineHeight: '160px', letterSpacing: '0.12em', textShadow: `0 0 18px rgba(242,245,248,0.35)`}}>
                  POPULAIRE
                </TexteNeon>
              </div>
            ))}
            <svg viewBox="0 0 900 160" width="100%" height="100%" style={{position: 'absolute', inset: 0, overflow: 'visible', filter: halo(C.rouge, 0.8)}}>
              <path d="M486 -10 L432 72 L495 96 L423 170" fill="none" stroke={C.rouge} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - fissure} />
            </svg>
          </div>
        </Apparait>
      </Flottant>
    </EcranPlein>
  );
};

// « …c'est une ligne écrite sur ton avis d'impôt. » : avis flouté, une seule ligne nette.
const EcranAvis: React.FC = () => {
  const t = useT();
  const nette = prog(t, w(121), 0.5);
  return (
    <EcranPlein debut={w(119) - 0.15} fin={w(127) - 0.25}>
      <Flottant x={540} y={1150} largeur={700} hauteur={560}>
        <Apparait a={w(119)}>
          <div style={{position: 'absolute', inset: 0, border: `3px solid ${C.blanc}`, borderRadius: 16, background: 'rgba(242,245,248,0.03)', filter: halo(C.blanc, 0.35)}} />
          <TexteNeon taille={28} style={{position: 'absolute', top: 34, width: '100%', textAlign: 'center', letterSpacing: '0.18em', filter: 'blur(3px)', opacity: 0.6}}>
            AVIS D'IMPÔT 2026
          </TexteNeon>
          {[0, 1, 2, 3, 5, 6].map((i) => (
            <div key={i} style={{position: 'absolute', left: 50, right: 50 + (i % 3) * 60, top: 110 + i * 62, height: 14, borderRadius: 7, background: C.gris, opacity: 0.35, filter: 'blur(5px)'}} />
          ))}
          <div
            style={{
              position: 'absolute',
              left: 24,
              right: 24,
              top: 110 + 4 * 62 - 28,
              height: 80,
              borderRadius: 12,
              border: `3px solid ${C.bleu}`,
              background: `${C.bleu}14`,
              boxShadow: `0 0 18px ${C.bleu}66`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              paddingLeft: 22,
              filter: `blur(${(1 - nette) * 5}px)`,
            }}
          >
            <TexteNeon taille={22} couleur="bleu">
              REVENU FISCAL DE RÉFÉRENCE
            </TexteNeon>
            <TexteNeon taille={28} couleur="or">
              ≤ 23 028 €
            </TexteNeon>
          </div>
        </Apparait>
      </Flottant>
    </EcranPlein>
  );
};

// « Et tu peux y mettre jusqu'à 10 000 euros. »
const EcranPlafond: React.FC = () => (
  <EcranPlein debut={w(165) - 0.15} fin={w(174) - 0.2}>
    <ObjetSol x={540} l={330} h={280} a={w(166)} nom="tirelire" couleur="or" epaisseur={5} remplissage={0.1} />
    <Etiquette x={540} y={1060} texte="10 000 €" couleur="or" taille={84} a={w(171)} />
    <Etiquette x={540} y={1135} texte="PLAFOND" taille={30} a={w(171) + 0.2} style={{letterSpacing: '0.16em'}} />
  </EcranPlein>
);

// « Selon la Banque de France, à peine quatre personnes éligibles sur dix en ont un. » : 10 silhouettes, 4 s'allument.
const EcranSilhouettes: React.FC = () => {
  const t = useT();
  return (
    <EcranPlein debut={w(176) - 0.2} fin={w(188) + 0.25}>
      <ObjetAir x={540} y={930} l={130} h={130} a={w(176)} nom="banque" couleur="bleu" epaisseur={4} remplissage={0.08} />
      {Array.from({length: 10}).map((_, i) => {
        const on = i < 4 ? prog(t, w(181) + i * 0.18, 0.35) : 0;
        const x = 110 + i * 96;
        return (
          <Flottant key={i} x={x} y={SOL_Y - 90} largeur={84} hauteur={170}>
            <Apparait a={w(176) + 0.3 + i * 0.05}>
              <div style={{position: 'absolute', inset: 0, opacity: 1 - on}}>
                <IconeNeon nom="personne" couleur={C.gris} epaisseur={4} remplissage={0.04} intensite={0.5} carre={false} />
              </div>
              <div style={{position: 'absolute', inset: 0, opacity: on}}>
                <IconeNeon nom="personne" couleur="vert" epaisseur={4} remplissage={0.12} carre={false} />
              </div>
            </Apparait>
          </Flottant>
        );
      })}
      <Etiquette x={540} y={1260} texte="4 / 10" couleur="vert" taille={64} a={w(185)} />
    </EcranPlein>
  );
};

/* ---------- Composition ---------- */

export const NewFinance01: React.FC = () => {
  const [h] = useState(() => delayRender('police'));
  useEffect(() => {
    document.fonts.load('800 35px "JetBrains Mono"').then(() => continueRender(h));
  }, [h]);
  return (
    <AbsoluteFill style={{background: '#05070B', overflow: 'hidden'}}>
      <FondFaceCam />
      <Presentateur cles={CADRAGE} />

      {/* Cartes chiffres (à droite, le présentateur s'est décalé) */}
      <Carte debut={w(11) - 0.1} fin={w(18) - 0.1} couleur="bleu" hauteur={300}>
        <div style={{padding: 34, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18}}>
          <div style={{width: 130, height: 130}}>
            <IconeNeon nom="bouclier" couleur="bleu" epaisseur={5} remplissage={0.1} />
          </div>
          <TexteNeon couleur="bleu" taille={30} style={{textAlign: 'center'}}>
            GARANTI PAR L'ÉTAT
          </TexteNeon>
        </div>
      </Carte>

      <Carte debut={w(39) - 0.2} fin={w(58) - 0.2} hauteur={360}>
        <div style={{padding: '30px 30px'}}>
          <Ligne a={w(40)} icone="bouclier" couleur="bleu">
            Même sécurité
          </Ligne>
          <Ligne a={w(45)} icone="contrat" couleur="vert">
            0 % d'impôt
          </Ligne>
          <Ligne a={w(52)} icone="flecheHaut" couleur="or">
            Retrait libre
          </Ligne>
        </div>
      </Carte>

      <Carte debut={w(65) - 0.1} fin={w(75) - 0.15} couleur="bleu" hauteur={300}>
        <div style={{padding: 34, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
          <div style={{width: 130, height: 130, position: 'relative'}}>
            <IconeNeon nom="banque" couleur="bleu" epaisseur={5} remplissage={0.08} />
          </div>
          <TexteNeon couleur="gris" taille={26} style={{textAlign: 'center'}}>
            PAS MIS EN AVANT
          </TexteNeon>
        </div>
      </Carte>

      <Carte debut={w(96) - 0.1} fin={w(112) - 0.15} hauteur={330}>
        <CarteRFR />
      </Carte>

      <Carte debut={w(127) - 0.1} fin={w(140) - 0.3} couleur="vert" hauteur={300}>
        <div style={{padding: 34, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
          <TexteNeon taille={46} style={{marginTop: 20}}>
            SMIC
          </TexteNeon>
          <TexteNeon couleur="gris" taille={24}>
            OU UN PEU AU-DESSUS
          </TexteNeon>
          <div style={{width: 90, height: 70, marginTop: 10}}>
            <IconeNeon nom="coche" couleur="vert" epaisseur={8} trace={prog(useT(), w(137), 0.45)} />
          </div>
        </div>
      </Carte>

      <Carte debut={w(140) - 0.15} fin={w(165) - 0.2} hauteur={470}>
        <div style={{padding: '26px 20px 0', textAlign: 'center'}}>
          <TexteNeon taille={26} couleur="or">
            5 000 € PLACÉS
          </TexteNeon>
          <div style={{display: 'flex', justifyContent: 'space-around', marginTop: 20}}>
            <BarreMontante a={w(152)} hauteur={150} couleur="blanc" montant="85 €" label="LIVRET A" />
            <BarreMontante a={w(158)} hauteur={220} couleur="vert" montant="125 €" label="LEP" />
          </div>
        </div>
      </Carte>

      <Carte debut={w(189) - 0.15} fin={w(198) - 0.25} couleur="rouge" hauteur={300}>
        <div style={{padding: 34, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
          <TexteNeon couleur="rouge" taille={72}>
            6 / 10
          </TexteNeon>
          <TexteNeon couleur="gris" taille={24} style={{textAlign: 'center'}}>
            NE L'ONT PAS OUVERT
          </TexteNeon>
          <div style={{display: 'flex', gap: 10, marginTop: 6}}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{width: 44, height: 44, opacity: prog(useT(), w(194) + i * 0.15, 0.3)}}>
                <IconeNeon nom="piece" couleur="or" epaisseur={3} />
              </div>
            ))}
          </div>
        </div>
      </Carte>

      <Carte debut={w(198) - 0.1} fin={w(227) - 0.25} couleur="vert" hauteur={380} largeur={450}>
        <div style={{padding: '34px 26px'}}>
          <TexteNeon taille={24} couleur="or" style={{marginBottom: 10}}>
            CE SOIR
          </TexteNeon>
          <Coche a={w(203)}>Avis d'impôt</Coche>
          <Coche a={w(210)}>Ligne RFR</Coche>
          <Coche a={w(223)}>LEP à ta banque</Coche>
        </div>
      </Carte>

      <Carte debut={w(227) - 0.1} fin={w(236) - 0.2} cote="gauche" couleur="vert" hauteur={240} largeur={360} y={1060}>
        <div style={{padding: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12}}>
          <TexteNeon taille={36}>LIVRET A</TexteNeon>
          <TexteNeon couleur="vert" taille={24}>
            ON LE GARDE
          </TexteNeon>
          <div style={{width: 70, height: 56}}>
            <IconeNeon nom="coche" couleur="vert" epaisseur={7} trace={prog(useT(), w(232), 0.4)} />
          </div>
        </div>
      </Carte>

      <Carte debut={w(236)} fin={FIN_SCENE} couleur="or" hauteur={260} largeur={340}>
        <div style={{padding: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
          <div style={{width: 110, height: 150}}>
            <IconeNeon nom="telephone" epaisseur={5} remplissage={0.06} />
          </div>
          <TexteNeon couleur="or" taille={26}>
            À ENVOYER
          </TexteNeon>
        </div>
      </Carte>

      {/* Écrans entiers (1,5 à 3 s) */}
      <EcranLEP />
      <EcranPopulaire />
      <EcranAvis />
      <EcranPlafond />
      <EcranSilhouettes />

      <Vignette />
      <HookGrand lignes={HOOK} fin={FIN_HOOK} />
      <TexteMotAMot mots={MOTS} phrases={PHRASES} fin={FIN_SCENE} />
      <MentionChiffres fin={FIN_SCENE} />
      <FonduNoir coupes={[]} finNoir={FIN_SCENE} ouverture={false} />
      <BandeSon voix="voix/newfinance-01.wav" mots={MOTS} effets={EFFETS} fin={FIN_VOIX + 1} />
    </AbsoluteFill>
  );
};

/** Carte « personne seule » puis « RFR ≤ 23 028 € ». */
const CarteRFR: React.FC = () => {
  const t = useT();
  const bascule = prog(t, w(102) - 0.1, 0.4);
  return (
    <div style={{position: 'relative', height: '100%'}}>
      <div style={{position: 'absolute', inset: 0, padding: 34, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, opacity: 1 - bascule}}>
        <div style={{width: 120, height: 140}}>
          <IconeNeon nom="personne" epaisseur={5} remplissage={0.06} carre={false} />
        </div>
        <TexteNeon taille={28}>PERSONNE SEULE</TexteNeon>
      </div>
      <div style={{position: 'absolute', inset: 0, padding: '50px 30px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, opacity: bascule}}>
        <TexteNeon couleur="bleu" taille={24} style={{textAlign: 'center'}}>
          REVENU FISCAL
          <br />
          DE RÉFÉRENCE
        </TexteNeon>
        <TexteNeon couleur="or" taille={50} style={{opacity: interpolate(t, [w(109) - 0.1, w(109) + 0.2], [0, 1], clamp)}}>
          ≤ 23 028 €
        </TexteNeon>
      </div>
    </div>
  );
};

const EFFETS: Array<[number, string]> = [
  [w(7), 'clic-doux'],
  [w(40), 'pop-leger'],
  [w(45), 'pop-leger'],
  [w(52), 'pop-leger'],
  [w(84), 'clic-doux'],
  [w(109), 'piece'],
  [w(152), 'piece'],
  [w(158), 'piece'],
  [w(181), 'pop-leger'],
  [w(203), 'clic-doux'],
  [w(210), 'clic-doux'],
  [w(223), 'clic-doux'],
];
