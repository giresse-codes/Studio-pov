import '@fontsource/jetbrains-mono/800.css';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Easing, interpolate} from 'remotion';
import MOTS_JSON from '../donnees/newfinance-07-mots.json';
import {IconeNeon, NomIcone} from '../composants/IconeNeon';
import {Vignette} from '../composants/Scene';
import {TexteMotAMot, Mot, Phrase} from '../composants/TexteMotAMot';
import {FonduNoir} from '../composants/FonduNoir';
import {entree, prog, useT} from '../composants/anim';
import {BandeSon} from '../composants/Sons';
import {C} from '../style';
import {Cadrage, Carte, EcranPlein, FondFaceCam, HookGrand, MentionChiffres, MorceauHook, Presentateur, TexteNeon} from './FaceCam';
import {Calendrier} from './Calendrier';

// New Finance #7 — Moins de 100 € le 10 du mois : le budget à la semaine. Format FACE CAMÉRA.
const MOTS = MOTS_JSON as Mot[];
const w = (i: number) => MOTS[i].s;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const FIN_VOIX = MOTS[MOTS.length - 1].e;
const FIN_SCENE = +(FIN_VOIX + 0.4).toFixed(2);
export const DUREE_NF07 = FIN_SCENE + 1.0;
const FIN_HOOK = w(16) - 0.08;

const HOOK: MorceauHook[][] = [
  [{t: 'LE'}, {t: '10', c: 'or', k: 1.4}, {t: 'DU MOIS,'}],
  [{t: 'IL TE RESTE'}],
  [{t: 'MOINS DE'}, {t: '100 €', c: 'or', k: 1.4}, {t: '?'}],
];

const PHRASES: Phrase[] = [
  {debut: 16, couleurs: {'19': 'bleu', '25': 'or', '32': 'or', '33': 'or', '34': 'or'}},
  {debut: 37, couleurs: {'40': 'rouge', '45': 'rouge'}},
  {debut: 46, couleurs: {'47': 'rouge', '54': 'rouge'}},
  {debut: 55, couleurs: {'58': 'rouge', '59': 'rouge'}},
  {debut: 60, couleurs: {'66': 'vert', '74': 'rouge'}},
  {debut: 75, couleurs: {'79': 'vert', '80': 'vert'}},
  {debut: 81, couleurs: {'99': 'or'}},
  {debut: 100, couleurs: {'103': 'or', '104': 'or'}},
  {debut: 106, couleurs: {'108': 'or', '109': 'or', '111': 'vert'}},
  {debut: 119, couleurs: {'120': 'bleu', '124': 'or'}},
  {debut: 125, couleurs: {'128': 'or', '132': 'vert'}},
  {debut: 138, couleurs: {'141': 'vert'}},
  {debut: 142, couleurs: {'144': 'rouge', '152': 'vert'}},
  {debut: 159, couleurs: {'164': 'vert', '165': 'vert', '169': 'vert'}},
  {debut: 171, couleurs: {'179': 'or', '181': 'bleu'}},
  {debut: 182, couleurs: {'191': 'vert'}},
  {debut: 192, couleurs: {'193': 'vert', '194': 'vert'}},
  {debut: 195, couleurs: {'201': 'or'}},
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
  {t: w(16) - 0.2, s: 1, x: DECALE}, // carte Ifop
  {t: w(25), s: 1.06, x: DECALE},
  {t: w(37) - 0.2, s: 1, x: DECALE_G}, // calendrier (gauche)
  {t: w(46) - 0.1, s: PUNCH}, // « le piège »
  {t: w(55) - 0.2, s: LARGE}, // écran barre de 30 jours
  {t: w(67) - 0.2, s: 1, x: DECALE}, // carte « semaine 3 : rien »
  {t: w(75) - 0.2, s: LARGE}, // écran 4 semaines
  {t: w(81) - 0.2, s: 1, x: DECALE}, // carte loyer / factures / ÷ 4
  {t: w(92), s: 1.06, x: DECALE},
  {t: w(100) - 0.2, s: 1, x: DECALE_G}, // carte 400 € → 4 × 100 €
  {t: w(108), s: 1.06, x: DECALE_G},
  {t: w(119) - 0.2, s: LARGE}, // écran compteur du lundi
  {t: w(125) - 0.2, s: 1, x: DECALE}, // carte 70 / 30
  {t: w(134), s: 1.06, x: DECALE},
  {t: w(142) - 0.2, s: 1, x: DECALE_G}, // carte dépassement
  {t: w(150), s: 1.06, x: DECALE_G},
  {t: w(159) - 0.2, s: LARGE}, // écran deux cartes
  {t: w(171) - 0.2, s: 1, x: DECALE}, // carte virement du lundi
  {t: w(182) - 0.1, s: PUNCH}, // « ce que tu vois… »
  {t: w(192) - 0.2, s: 1, x: DECALE}, // 4 semaines
  {t: w(195) - 0.2, s: 1.04, x: DECALE_G}, // calendrier final (gauche)
];

/* ---------- Petits éléments ---------- */

const MONO = '"JetBrains Mono", monospace';

/** Bloc de semaine : cadre avec un niveau qui se vide (0 → 1) et un montant. */
const Bloc: React.FC<{label: string; niveau: number; couleur: string; montant?: string; largeur: number; hauteur: number}> = ({label, niveau, couleur, montant, largeur, hauteur}) => {
  const c = couleur === 'vert' ? C.vert : couleur === 'rouge' ? C.rouge : couleur === 'or' ? C.or : C.gris;
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
      <div style={{position: 'relative', width: largeur, height: hauteur, borderRadius: 14, border: `4px solid ${c}`, boxShadow: `0 0 14px ${c}55`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: `${Math.max(0, niveau) * 100}%`, background: `${c}33`}} />
        {montant && (
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <TexteNeon couleur={couleur} taille={Math.min(40, largeur / 4.2)}>
              {montant}
            </TexteNeon>
          </div>
        )}
      </div>
      <TexteNeon couleur="gris" taille={20}>
        {label}
      </TexteNeon>
    </div>
  );
};

const Ligne: React.FC<{a: number; icone: NomIcone; couleur?: string; children: React.ReactNode}> = ({a, icone, couleur = 'blanc', children}) => {
  const t = useT();
  const e = entree(t, a, 0.4, 14);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 20, opacity: e.opacity, transform: e.transform, height: 78}}>
      <div style={{width: 58, height: 58, flex: 'none'}}>
        <IconeNeon nom={icone} couleur={couleur} epaisseur={4} remplissage={0.1} />
      </div>
      <TexteNeon couleur={couleur} taille={27}>
        {children}
      </TexteNeon>
    </div>
  );
};

/* ---------- Écrans entiers ---------- */

// « Trente jours, c'est trop long… » : une longue barre de 30 jours qui se vide trop vite.
const EcranBarreMois: React.FC = () => {
  const t = useT();
  const reste = interpolate(t, [w(55), w(66) + 0.2], [1, 0.22], {...clamp, easing: Easing.out(Easing.quad)});
  const L = 900;
  return (
    <EcranPlein debut={w(55) - 0.2} fin={w(67) - 0.1}>
      <div style={{position: 'absolute', left: 90, top: 900, width: L}}>
        <TexteNeon couleur="gris" taille={28} style={{marginBottom: 20}}>
          BUDGET DU MOIS · 30 JOURS
        </TexteNeon>
        <div style={{position: 'relative', height: 120, borderRadius: 18, border: `4px solid ${C.or}`, boxShadow: `0 0 18px ${C.or}55`, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${reste * 100}%`, background: `${C.or}40`}} />
          {Array.from({length: 29}).map((_, i) => (
            <div key={i} style={{position: 'absolute', left: ((i + 1) / 30) * L - 4, top: 0, bottom: 0, width: 2, background: C.or, opacity: 0.18}} />
          ))}
        </div>
        <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 14, fontFamily: MONO, fontWeight: 800, fontSize: 24, color: C.attenue}}>
          <span>1</span>
          <span>10</span>
          <span>20</span>
          <span>30</span>
        </div>
      </div>
    </EcranPlein>
  );
};

// « Essaie le budget à la semaine. » : la barre se coupe en 4 blocs.
const EcranQuatreSemaines: React.FC = () => {
  const t = useT();
  const k = prog(t, w(76), 0.7);
  return (
    <EcranPlein debut={w(75) - 0.2} fin={w(81) - 0.1}>
      <div style={{position: 'absolute', left: 90, top: 900, width: 900, display: 'flex', justifyContent: 'space-between'}}>
        {[1, 2, 3, 4].map((n) => (
          <div key={n} style={{transform: `translateX(${(n - 2.5) * 14 * k}px)`}}>
            <Bloc label={`SEMAINE ${n}`} niveau={1} couleur={k > 0.5 ? 'vert' : 'or'} montant={k > 0.6 ? '100 €' : undefined} largeur={200 - 4 * k} hauteur={160} />
          </div>
        ))}
      </div>
    </EcranPlein>
  );
};

// « Chaque lundi, tu repars à 100. » : compteur qui remonte à 100 €.
const EcranCompteur: React.FC = () => {
  const t = useT();
  const v = Math.round(interpolate(t, [w(121), w(124) + 0.2], [12, 100], {...clamp, easing: Easing.out(Easing.cubic)}));
  return (
    <EcranPlein debut={w(119) - 0.2} fin={w(125) - 0.1}>
      <div style={{position: 'absolute', top: 820, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30}}>
        <div style={{border: `3px solid ${C.bleu}`, borderRadius: 40, padding: '10px 34px', boxShadow: `0 0 14px ${C.bleu}55`}}>
          <TexteNeon couleur="bleu" taille={38}>
            LUNDI
          </TexteNeon>
        </div>
        <TexteNeon couleur={v >= 100 ? 'vert' : 'or'} taille={150}>
          {v} €
        </TexteNeon>
      </div>
    </EcranPlein>
  );
};

// « Le plus simple : un deuxième compte gratuit, ou une carte séparée. » : deux cartes côte à côte.
const EcranDeuxCartes: React.FC = () => {
  const t = useT();
  return (
    <EcranPlein debut={w(159) - 0.2} fin={w(171) - 0.1}>
      <div style={{position: 'absolute', top: 860, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 60}}>
        {[
          {a: w(159), c: C.blanc, cn: 'blanc', l: 'COMPTE PRINCIPAL'},
          {a: w(164), c: C.vert, cn: 'vert', l: 'COMPTE SEMAINE'},
        ].map((x) => {
          const e = entree(t, x.a, 0.45, 20);
          return (
            <div key={x.l} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, opacity: e.opacity, transform: e.transform}}>
              <div style={{width: 400, height: 260}}>
                <IconeNeon nom="carteBancaire" couleur={x.c} epaisseur={4} remplissage={0.08} carre={false} />
              </div>
              <TexteNeon couleur={x.cn} taille={26}>
                {x.l}
              </TexteNeon>
            </div>
          );
        })}
      </div>
    </EcranPlein>
  );
};

/* ---------- Composition ---------- */

export const NewFinance07: React.FC = () => {
  const [h] = useState(() => delayRender('police'));
  useEffect(() => {
    document.fonts.load('800 35px "JetBrains Mono"').then(() => continueRender(h));
  }, [h]);
  const t = useT();
  // 70 dépensés sur la semaine 1, puis les 30 restants glissent vers la semaine 2
  const depense = interpolate(t, [w(127), w(130) + 0.3], [1, 0.3], clamp);
  const glisse = interpolate(t, [w(134), w(137) + 0.2], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const depasse = interpolate(t, [w(143), w(144) + 0.6], [0.7, 1.15], clamp);
  return (
    <AbsoluteFill style={{background: '#05070B', overflow: 'hidden'}}>
      <FondFaceCam />
      <Presentateur cles={CADRAGE} />

      {/* Ifop : la moitié de ceux qui gagnent moins de 2 000 € */}
      <Carte debut={w(16) - 0.1} fin={w(37) - 0.15} couleur="or" hauteur={380} largeur={420}>
        <div style={{padding: '30px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
          <TexteNeon couleur="bleu" taille={26}>
            ÉTUDE IFOP
          </TexteNeon>
          <TexteNeon couleur="or" taille={60} style={{opacity: prog(t, w(25), 0.4)}}>
            1 SUR 2
          </TexteNeon>
          <TexteNeon couleur="gris" taille={22} style={{opacity: prog(t, w(29), 0.4), textAlign: 'center'}}>
            QUI GAGNENT
          </TexteNeon>
          <TexteNeon couleur="or" taille={34} style={{opacity: prog(t, w(32), 0.4)}}>
            {'< 2 000 €/MOIS'}
          </TexteNeon>
        </div>
      </Carte>

      {/* La fin du mois commence le 10 */}
      <Carte debut={w(37) - 0.1} fin={w(46) - 0.15} cote="gauche" couleur="rouge" hauteur={460} largeur={500}>
        <div style={{position: 'absolute', left: 20, top: 30}}>
          <Calendrier largeur={460} titre="CE MOIS-CI" jours={[{jour: 10, couleur: 'rouge', a: w(45) - 0.1}]} />
        </div>
        <div style={{position: 'absolute', right: 26, bottom: 22, opacity: prog(t, w(45), 0.4)}}>
          <TexteNeon couleur="rouge" taille={34}>
            {'< 100 €'}
          </TexteNeon>
        </div>
      </Carte>

      {/* Semaine 3 : il ne reste rien */}
      <Carte debut={w(67) - 0.1} fin={w(75) - 0.15} couleur="rouge" hauteur={380} largeur={430}>
        <div style={{padding: '34px 20px', display: 'flex', justifyContent: 'space-around', alignItems: 'flex-end', height: '100%'}}>
          {[1, 2, 3].map((n) => (
            <Bloc
              key={n}
              label={`SEM. ${n}`}
              niveau={n === 1 ? interpolate(t, [w(60), w(66)], [1, 0.45], clamp) : n === 2 ? interpolate(t, [w(66), w(70)], [0.4, 0.1], clamp) : interpolate(t, [w(70), w(74)], [0.1, 0], clamp)}
              couleur={n === 3 && t > w(74) ? 'rouge' : n === 1 ? 'vert' : 'or'}
              montant={n === 3 && t > w(74) ? '0 €' : undefined}
              largeur={110}
              hauteur={220}
            />
          ))}
        </div>
      </Carte>

      {/* Loyer et factures payés, puis ÷ 4 */}
      <Carte debut={w(81) - 0.1} fin={w(100) - 0.15} hauteur={400} largeur={430}>
        <div style={{padding: '30px 30px'}}>
          <Ligne a={w(84)} icone="immeuble">
            Loyer
          </Ligne>
          <Ligne a={w(87)} icone="ampoule">
            Factures
          </Ligne>
          <div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 10, opacity: prog(t, w(88), 0.4)}}>
            <div style={{width: 44, height: 44}}>
              <IconeNeon nom="coche" couleur="vert" epaisseur={7} trace={prog(t, w(88), 0.4)} />
            </div>
            <TexteNeon couleur="vert" taille={26}>
              PAYÉS
            </TexteNeon>
          </div>
          <TexteNeon couleur="or" taille={44} style={{marginTop: 26, textAlign: 'center', opacity: prog(t, w(93), 0.4)}}>
            {prog(t, w(97), 0.3) > 0.5 ? 'RESTE ÷ 4' : 'RESTE'}
          </TexteNeon>
        </div>
      </Carte>

      {/* 400 € → 4 × 100 € pour les courses, le transport, les sorties */}
      <Carte debut={w(100) - 0.1} fin={w(119) - 0.15} cote="gauche" couleur="or" hauteur={470} largeur={470}>
        <div style={{padding: '28px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20}}>
          <TexteNeon couleur="or" taille={52} style={{opacity: prog(t, w(103), 0.4)}}>
            400 €
          </TexteNeon>
          <div style={{display: 'flex', gap: 12, opacity: prog(t, w(108), 0.4)}}>
            {[1, 2, 3, 4].map((n) => (
              <Bloc key={n} label={`S${n}`} niveau={1} couleur="vert" montant="100" largeur={92} hauteur={90} />
            ))}
          </div>
          <div style={{display: 'flex', gap: 34, marginTop: 4}}>
            {(
              [
                ['sachet', 114],
                ['train', 116],
                ['verre', 118],
              ] as Array<[NomIcone, number]>
            ).map(([nom, m]) => (
              <div key={nom} style={{width: 70, height: 70, opacity: prog(t, w(m), 0.35)}}>
                <IconeNeon nom={nom} couleur={C.blanc} epaisseur={4} remplissage={0.08} />
              </div>
            ))}
          </div>
        </div>
      </Carte>

      {/* 70 dépensés : les 30 restants passent à la semaine suivante, ou de côté */}
      <Carte debut={w(125) - 0.1} fin={w(142) - 0.15} couleur="vert" hauteur={440} largeur={440}>
        <div style={{position: 'relative', height: '100%'}}>
          <div style={{position: 'absolute', left: 40, top: 70}}>
            <Bloc label="SEMAINE 1" niveau={depense} couleur="or" montant={t > w(128) ? (t > w(132) ? '30 €' : '- 70') : '100 €'} largeur={150} hauteur={200} />
          </div>
          <div style={{position: 'absolute', right: 40, top: 70, opacity: prog(t, w(133), 0.4)}}>
            <Bloc label="SEMAINE 2" niveau={1} couleur="vert" montant={glisse > 0.95 ? '130 €' : '100 €'} largeur={150} hauteur={200} />
          </div>
          {/* les 30 € qui glissent */}
          <div style={{position: 'absolute', left: 60 + 200 * glisse, top: 20 - Math.sin(glisse * Math.PI) * 30, opacity: glisse > 0 && glisse < 1 ? 1 : 0}}>
            <TexteNeon couleur="vert" taille={34}>
              + 30 €
            </TexteNeon>
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 26, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, opacity: prog(t, w(138), 0.4)}}>
            <TexteNeon couleur="gris" taille={24}>
              OU
            </TexteNeon>
            <div style={{width: 60, height: 60}}>
              <IconeNeon nom="tirelire" couleur="vert" epaisseur={4} remplissage={0.1} />
            </div>
          </div>
        </div>
      </Carte>

      {/* Si tu dépasses : tu le vois tout de suite, pas le 25 */}
      <Carte debut={w(142) - 0.1} fin={w(159) - 0.15} cote="gauche" couleur="rouge" hauteur={440} largeur={430}>
        <div style={{position: 'relative', height: '100%', padding: '30px 26px'}}>
          <div style={{position: 'relative', height: 70, borderRadius: 12, border: `4px solid ${C.gris}`, overflow: 'visible'}}>
            <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${Math.min(1, depasse) * 100}%`, background: `${C.or}40`, borderRadius: 8}} />
            <div style={{position: 'absolute', left: '100%', top: -4, bottom: -4, width: `${Math.max(0, depasse - 1) * 100}%`, background: `${C.rouge}66`, border: `3px solid ${C.rouge}`, borderRadius: 8, boxShadow: `0 0 12px ${C.rouge}`}} />
          </div>
          <TexteNeon couleur="gris" taille={22} style={{marginTop: 10}}>
            SEMAINE · 100 €
          </TexteNeon>
          <TexteNeon couleur="rouge" taille={36} style={{marginTop: 26, opacity: prog(t, w(146), 0.4)}}>
            TU LE VOIS
          </TexteNeon>
          <TexteNeon couleur="vert" taille={36} style={{marginTop: 12, opacity: prog(t, w(152), 0.4)}}>
            TU AJUSTES
          </TexteNeon>
          <div style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 22, opacity: prog(t, w(156), 0.4)}}>
            <div style={{position: 'relative', width: 70, height: 70}}>
              <IconeNeon nom="calendrier" couleur={C.gris} epaisseur={4} intensite={0.6} />
              <div style={{position: 'absolute', inset: -6, opacity: t > w(157) ? 1 : 0}}>
                <IconeNeon nom="croix" couleur="rouge" epaisseur={7} trace={prog(t, w(157), 0.4)} />
              </div>
            </div>
            <TexteNeon couleur="gris" taille={28}>
              PAS LE 25
            </TexteNeon>
          </div>
        </div>
      </Carte>

      {/* Virement du lundi vers le compte semaine */}
      <Carte debut={w(171) - 0.1} fin={w(182) - 0.15} couleur="vert" hauteur={380} largeur={430}>
        <div style={{padding: '34px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18}}>
          <div style={{border: `3px solid ${C.bleu}`, borderRadius: 30, padding: '6px 22px'}}>
            <TexteNeon couleur="bleu" taille={28}>
              CHAQUE LUNDI
            </TexteNeon>
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
            <div style={{width: 110, height: 72}}>
              <IconeNeon nom="carteBancaire" couleur={C.blanc} epaisseur={4} carre={false} />
            </div>
            <div style={{width: 80, height: 60, opacity: prog(t, w(174), 0.4)}}>
              <IconeNeon nom="flecheDroite" couleur="or" epaisseur={6} />
            </div>
            <div style={{width: 110, height: 72}}>
              <IconeNeon nom="carteBancaire" couleur="vert" epaisseur={4} carre={false} />
            </div>
          </div>
          <TexteNeon couleur="or" taille={50} style={{opacity: prog(t, w(176), 0.4)}}>
            100 €
          </TexteNeon>
        </div>
      </Carte>

      {/* Essaie quatre semaines */}
      <Carte debut={w(192) - 0.1} fin={w(195) - 0.15} couleur="vert" hauteur={240} largeur={430}>
        <div style={{padding: '40px 20px', display: 'flex', justifyContent: 'space-around'}}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
              <div style={{width: 64, height: 64, border: `3px solid ${C.vert}`, borderRadius: 12, padding: 8}}>
                <IconeNeon nom="coche" couleur="vert" epaisseur={7} trace={prog(t, w(193) + i * 0.18, 0.3)} />
              </div>
              <TexteNeon couleur="gris" taille={20}>
                S{i + 1}
              </TexteNeon>
            </div>
          ))}
        </div>
      </Carte>

      {/* Ton 10 du mois a changé ? */}
      <Carte debut={w(195) - 0.1} fin={FIN_SCENE} cote="gauche" couleur="vert" hauteur={440} largeur={500}>
        <div style={{position: 'absolute', left: 20, top: 30}}>
          <Calendrier
            largeur={460}
            titre="TON 10 DU MOIS ?"
            jours={[
              {jour: 10, couleur: 'rouge', a: -10},
              {jour: 10, couleur: 'vert', a: w(204)},
            ]}
          />
        </div>
      </Carte>

      <EcranBarreMois />
      <EcranQuatreSemaines />
      <EcranCompteur />
      <EcranDeuxCartes />

      <Vignette />
      <HookGrand lignes={HOOK} fin={FIN_HOOK} taille={72} interligne={1.12} espacement={0.08} />
      <TexteMotAMot mots={MOTS} phrases={PHRASES} fin={FIN_SCENE} />
      <MentionChiffres fin={FIN_SCENE} />
      <FonduNoir coupes={[]} finNoir={FIN_SCENE} ouverture={false} />
      <BandeSon voix="voix/newfinance-07.wav" mots={MOTS} effets={EFFETS} fin={FIN_VOIX + 1} />
    </AbsoluteFill>
  );
};

const EFFETS: Array<[number, string]> = [
  [w(25), 'pop-leger'],
  [w(45), 'clic-doux'],
  [w(76), 'pop-leger'],
  [w(108), 'piece'],
  [w(124), 'piece'],
  [w(134), 'piece'],
  [w(157), 'clic-doux'],
  [w(176), 'piece'],
  [w(193), 'clic-doux'],
];
