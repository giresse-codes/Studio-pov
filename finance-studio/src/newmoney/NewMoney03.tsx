import '@fontsource/jetbrains-mono/800.css';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Easing, interpolate, random} from 'remotion';
import MOTS_JSON from '../donnees/newmoney-03-mots.json';
import {IconeNeon, NomIcone} from '../composants/IconeNeon';
import {TexteMotAMot, Mot, Phrase} from '../composants/TexteMotAMot';
import {entree, prog, useT} from '../composants/anim';
import {BandeSon} from '../composants/Sons';
import {C, couleur as resoudre} from '../style';
import {Cadrage, HookGrand, MorceauHook, TexteNeon} from '../newfinance/FaceCam';
import {Maison, PieceDollar} from './Elements';
import {PresentateurBas, SceneHaute, SOL_B, Tableau} from './EcranCoupe';

// New Money #3 — Payday order. FACE CAMÉRA, mise en scène B (écran coupé 55/45).
const MOTS = MOTS_JSON as Mot[];
const w = (i: number) => MOTS[i].s;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const DUREE_NM03 = 68.6;
const FIN_HOOK = w(12) - 0.08;

const HOOK: MorceauHook[][] = [
  [{t: "YOU'RE NOT BAD"}],
  [{t: 'WITH MONEY.'}],
  [{t: "YOU'RE PAYING"}],
  [{t: 'YOURSELF'}, {t: 'LAST.', c: 'or', k: 1.4}],
];

const PHRASES: Phrase[] = [
  {debut: 12},
  {debut: 17, couleurs: {'17': 'or', '20': 'rouge'}},
  {debut: 23, couleurs: {'24': 'rouge', '27': 'rouge', '28': 'rouge'}},
  {debut: 29, couleurs: {'34': 'rouge'}},
  {debut: 35, couleurs: {'41': 'or', '42': 'or'}},
  {debut: 43, couleurs: {'47': 'rouge', '51': 'rouge'}},
  {debut: 52, couleurs: {'54': 'rouge'}},
  {debut: 55, couleurs: {'60': 'or', '61': 'or'}},
  {debut: 65, couleurs: {'70': 'vert'}},
  {debut: 71, couleurs: {'73': 'rouge'}},
  {debut: 77, couleurs: {'78': 'or'}},
  {debut: 81, couleurs: {'81': 'or', '86': 'vert', '87': 'vert'}},
  {debut: 92, couleurs: {'92': 'or', '93': 'or', '94': 'or', '95': 'or'}},
  {debut: 96, couleurs: {'106': 'vert'}},
  {debut: 107, couleurs: {'109': 'bleu'}},
  {debut: 110, couleurs: {'116': 'vert', '117': 'vert'}},
  {debut: 118, couleurs: {'119': 'or'}},
  {debut: 125, couleurs: {'130': 'or', '132': 'or'}},
  {debut: 134, couleurs: {'134': 'rouge'}},
  {debut: 138, couleurs: {'145': 'rouge'}},
  {debut: 148, couleurs: {'148': 'or', '149': 'or', '155': 'vert'}},
  {debut: 159, couleurs: {'162': 'vert'}},
  {debut: 165, couleurs: {'167': 'bleu', '168': 'bleu'}},
  {debut: 171},
  {debut: 173, couleurs: {'173': 'vert'}},
  {debut: 176, couleurs: {'180': 'or'}},
];

/* ---------- Cadrage du présentateur (toujours un mouvement en moins de 4 s) ---------- */
const CADRAGE: Cadrage[] = [
  {t: -1, s: 1},
  {t: 0, s: 1.14},
  {t: w(5), s: 1},
  {t: w(12), s: 1.1, x: -40},
  {t: w(23), s: 1, x: 40},
  {t: w(29), s: 1.12},
  {t: w(35), s: 1},
  {t: w(43), s: 1.17},
  {t: w(52), s: 1, x: -40},
  {t: w(65), s: 1.12, x: 40},
  {t: w(75), s: 1},
  {t: w(77), s: 1.17},
  {t: w(85), s: 1, x: 40},
  {t: w(96), s: 1.12},
  {t: w(107), s: 1, x: -40},
  {t: w(110), s: 1.1},
  {t: w(118), s: 1.17},
  {t: w(125), s: 1, x: 40},
  {t: w(134), s: 1.14},
  {t: w(142), s: 1, x: -40},
  {t: w(148), s: 1.1},
  {t: w(159), s: 1},
  {t: w(165), s: 1.12},
  {t: w(171), s: 1.2}, // « I'll wait » : il se rapproche
  {t: w(173), s: 1.04},
  {t: w(176), s: 1.14},
];

/* ---------- Petits éléments ---------- */

const Pos: React.FC<{x: number; y: number; l: number; h: number; a?: number; op?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({x, y, l, h, a, op = 1, children, style}) => {
  const t = useT();
  const e = a === undefined ? {opacity: 1, transform: undefined} : entree(t, a, 0.35, 18);
  return <div style={{position: 'absolute', left: x - l / 2, top: y, width: l, height: h, ...style, opacity: e.opacity * op, transform: `${e.transform ?? ''} ${style?.transform ?? ''}`}}>{children}</div>;
};

/** Objet posé au sol du panneau, avec reflet. */
const AuSol: React.FC<{x: number; l: number; h: number; a?: number; op?: number; children: React.ReactNode}> = ({x, l, h, a, op = 1, children}) => (
  <>
    <Pos x={x} y={SOL_B - h} l={l} h={h} a={a} op={op}>
      {children}
    </Pos>
    <Pos x={x} y={SOL_B} l={l} h={h} a={a} op={op * 0.22}>
      <div style={{width: '100%', height: '100%', transform: 'scaleY(-1)', filter: 'blur(1.5px)'}}>{children}</div>
    </Pos>
  </>
);

const Titre: React.FC<{couleur?: string; taille?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({couleur, taille = 32, children, style}) => (
  <TexteNeon couleur={couleur} taille={taille} style={{textAlign: 'center', whiteSpace: 'nowrap', ...style}}>
    {children}
  </TexteNeon>
);

const Boite: React.FC<{couleur?: string; children?: React.ReactNode; style?: React.CSSProperties}> = ({couleur = 'blanc', children, style}) => {
  const c = resoudre(couleur);
  return (
    <div style={{width: '100%', height: '100%', boxSizing: 'border-box', borderRadius: 22, border: `4px solid ${c}`, background: 'rgba(8,12,20,0.95)', boxShadow: `0 0 18px ${c}55`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...style}}>{children}</div>
  );
};

/** Compte en banque : cuve dont le niveau varie, montant au centre. */
const Compte: React.FC<{niveau: number; montant: string; couleur: string; titre?: string}> = ({niveau, montant, couleur, titre}) => {
  const c = resoudre(couleur);
  return (
    <Boite couleur={couleur} style={{position: 'relative', overflow: 'hidden', flexDirection: 'column', gap: 8}}>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: `${niveau * 100}%`, background: `linear-gradient(180deg, ${c}66, ${c}22)`, borderTop: niveau > 0.01 ? `3px solid ${c}` : undefined}} />
      {titre && (
        <Titre couleur="gris" taille={26} style={{position: 'relative'}}>
          {titre}
        </Titre>
      )}
      <Titre taille={56} style={{position: 'relative', letterSpacing: '0.02em'}}>
        {montant}
      </Titre>
    </Boite>
  );
};

const Dessin: React.FC<{nom: NomIcone | 'logement'; couleur?: string; actuelle?: boolean}> = ({nom, couleur = 'blanc'}) =>
  nom === 'logement' ? <Maison actuelle /> : <IconeNeon nom={nom} couleur={couleur} epaisseur={5} remplissage={0.08} />;

const Croix: React.FC<{a: number}> = ({a}) => {
  const t = useT();
  return t < a ? null : <IconeNeon nom="croix" couleur="rouge" epaisseur={9} trace={prog(t, a, 0.3)} />;
};

/* ---------- 1. Hook : la file d'attente, YOU en dernier ---------- */
const FILE: Array<[string, NomIcone | 'logement', number]> = [
  ['RENT', 'logement', 0],
  ['FOOD', 'sachet', 1],
  ['FUN', 'verre', 2],
  ['STUFF', 'cadeau', 3],
];
const File: React.FC = () => {
  const t = useT();
  return (
    <>
      {FILE.map(([l, ic, i]) => (
        <AuSol key={l} x={120 + i * 188} l={160} h={220}>
          <Boite couleur="blanc" style={{flexDirection: 'column', gap: 16}}>
            <div style={{width: 92, height: 92}}>
              <Dessin nom={ic} />
            </div>
            <Titre taille={28}>{l}</Titre>
          </Boite>
        </AuSol>
      ))}
      <AuSol x={930} l={200} h={250}>
        <Boite couleur={t > w(5) ? 'rouge' : 'or'} style={{flexDirection: 'column', gap: 16}}>
          <div style={{width: 100, height: 100}}>
            <IconeNeon nom="personne" couleur={t > w(5) ? 'rouge' : 'or'} epaisseur={5} />
          </div>
          <Titre couleur={t > w(5) ? 'rouge' : 'or'} taille={36}>
            {t > w(5) ? '$0' : 'YOU'}
          </Titre>
        </Boite>
      </AuSol>
      {/* les pièces tombent dans les quatre premières cases, jamais dans la dernière */}
      {Array.from({length: 20}).map((_, k) => {
        const a = -0.45 + k * 0.19;
        const p = (t - a) / 0.6;
        if (p < 0 || p > 1) return null;
        const i = k % 4;
        return (
          <Pos key={k} x={120 + i * 188 + (random(`f${k}`) - 0.5) * 50} y={560 + 175 * p * p} l={60} h={60} op={Math.min(1, (1 - p) * 5)}>
            <PieceDollar />
          </Pos>
        );
      })}
    </>
  );
};

/* ---------- 2. Un mois normal : le compte se vide ---------- */
const SORTIES: Array<[number, string, NomIcone | 'logement', number]> = [
  [20, 'RENT', 'logement', 1100],
  [24, 'FOOD', 'sachet', 420],
  [27, 'NIGHTS OUT', 'verre', 210],
  [31, 'NEEDED IT', 'tshirt', 150],
  [34, "DIDN'T", 'cadeau', 120],
];
const MoisNormal: React.FC = () => {
  const t = useT();
  let solde = interpolate(t, [w(17), w(19) + 0.1], [0, 2000], clamp);
  SORTIES.forEach(([i, , , m]) => {
    solde -= interpolate(t, [w(i), w(i) + 0.45], [0, m], clamp);
  });
  const pct = solde / 2000;
  return (
    <>
      <AuSol x={280} l={400} h={400} a={w(12) - 0.1}>
        <Compte titre="YOUR ACCOUNT" niveau={pct} montant={`$${Math.round(solde).toLocaleString('en-US')}`} couleur={pct < 0.12 && t > w(27) ? 'rouge' : 'or'} />
      </AuSol>
      {t > w(17) - 0.2 && t < w(20) && (
        <Pos x={280} y={interpolate(t, [w(17) - 0.2, w(19)], [470, 600], {...clamp, easing: Easing.in(Easing.quad)})} l={80} h={80} op={1 - prog(t, w(19) - 0.1, 0.2)}>
          <PieceDollar />
        </Pos>
      )}
      <Pos x={540} y={1004} l={300} h={30} a={w(17)}>
        <Titre couleur="gris" taille={22}>
          EXAMPLE
        </Titre>
      </Pos>
      {SORTIES.map(([i, l, ic, m], k) => {
        const p = prog(t, w(i) - 0.05, 0.45);
        return p <= 0 ? null : (
          <div key={l} style={{position: 'absolute', left: 380 + 170 * p, top: 545 + k * 88, width: 470, height: 76, opacity: p}}>
            <Boite style={{justifyContent: 'flex-start', gap: 18, padding: '0 20px', borderWidth: 3, borderRadius: 16}} couleur="blanc">
              <div style={{width: 46, height: 46, flex: 'none'}}>
                <Dessin nom={ic} />
              </div>
              <Titre taille={27}>{l}</Titre>
              <Titre couleur="rouge" taille={27} style={{marginLeft: 'auto', letterSpacing: '0.02em'}}>
                -${m.toLocaleString('en-US')}
              </Titre>
            </Boite>
          </div>
        );
      })}
    </>
  );
};

/* ---------- 3. LEFTOVERS s'effrite, il reste un ticket et la mauvaise humeur ---------- */
const Restes: React.FC = () => {
  const t = useT();
  const k = Math.max(0, t - w(45));
  return (
    <>
      <div style={{position: 'absolute', left: 0, right: 0, top: 600, display: 'flex', justifyContent: 'center', opacity: prog(t, w(39), 0.3)}}>
        {'LEFTOVERS'.split('').map((l, i) => {
          const retard = random(`r${i}`) * 0.35;
          const q = Math.max(0, k - retard);
          return (
            <div key={i} style={{transform: `translate(${(random(`x${i}`) - 0.5) * 160 * q}px, ${900 * q * q}px) rotate(${(random(`a${i}`) - 0.5) * 260 * q}deg)`, opacity: 1 - Math.min(1, q * 1.5)}}>
              <TexteNeon couleur={k > 0 ? 'rouge' : 'or'} taille={128} style={{letterSpacing: '0.04em'}}>
                {l}
              </TexteNeon>
            </div>
          );
        })}
      </div>
      <Pos x={540} y={800} l={600} h={130} a={w(35) - 0.1} op={1 - prog(t, w(46) - 0.3, 0.25)}>
        <Boite couleur="gris" style={{gap: 24}}>
          <div style={{width: 80, height: 80}}>
            <IconeNeon nom="tirelire" couleur="gris" epaisseur={5} />
          </div>
          <Titre couleur="gris" taille={44}>
            SAVED: $0
          </Titre>
        </Boite>
      </Pos>
      {/* le ticket */}
      <AuSol x={330} l={260} h={400} a={w(46)}>
        <svg viewBox="0 0 130 200" width="100%" height="100%" style={{filter: `drop-shadow(0 0 8px ${C.blanc}66)`, overflow: 'visible'}}>
          <path d="M8 4 H122 V188 L111 178 L100 188 L89 178 L78 188 L65 178 L52 188 L41 178 L30 188 L19 178 L8 188 Z" fill="#0A1019" stroke={C.blanc} strokeWidth={3} strokeLinejoin="round" />
          {[30, 48, 66, 84, 102].map((y, i) => (
            <path key={y} d={`M22 ${y} H${[70, 58, 76, 52, 64][i]} M94 ${y} H108`} stroke={C.gris} strokeWidth={4} strokeLinecap="round" />
          ))}
          <text x={65} y={146} textAnchor="middle" fontFamily='"JetBrains Mono", monospace' fontWeight={800} fontSize={24} fill={C.rouge}>
            $0.00
          </text>
        </svg>
      </AuSol>
      {/* la mauvaise humeur */}
      <Pos x={740} y={600} l={330} h={330} a={w(50)}>
        <svg viewBox="0 0 120 120" width="100%" height="100%" style={{filter: `drop-shadow(0 0 9px ${C.rouge}77)`, overflow: 'visible'}} fill="none" stroke={C.rouge} strokeWidth={4} strokeLinecap="round">
          <circle cx={60} cy={60} r={50} fill="#160A0C" />
          <path d="M34 42 L48 48 M86 42 L72 48" />
          <circle cx={43} cy={56} r={3} fill={C.rouge} />
          <circle cx={77} cy={56} r={3} fill={C.rouge} />
          <path d="M38 86 Q60 68 82 86" />
        </svg>
      </Pos>
    </>
  );
};

/* ---------- 4. Même compte : tout paraît disponible ---------- */
const MemeCompte: React.FC = () => {
  const t = useT();
  const parti = prog(t, w(73), 0.5);
  return (
    <>
      <Pos x={540} y={640} l={620} h={150} a={w(52)} op={1 - prog(t, w(55) - 0.3, 0.25)}>
        <Titre couleur="gris" taille={96}>
          WEAKNESS
        </Titre>
        <div style={{position: 'absolute', left: -10, right: -10, top: 54, height: 12, borderRadius: 6, background: C.rouge, boxShadow: `0 0 16px ${C.rouge}`, transform: `scaleX(${prog(t, w(53), 0.35)})`, transformOrigin: '0 50%'}} />
      </Pos>
      <AuSol x={540} l={860} h={330} a={w(55)}>
        <Boite couleur={parti > 0.5 ? 'rouge' : t > w(70) ? 'vert' : 'blanc'} style={{position: 'relative'}}>
          <div style={{position: 'absolute', top: 24, left: 0, right: 0}}>
            <Titre couleur="gris" taille={28}>
              ONE ACCOUNT
            </Titre>
          </div>
          <div style={{display: 'flex', justifyContent: 'space-around', width: '100%', marginTop: 44}}>
            {(
              [
                ['SAVINGS', 56],
                ['SPENDING', 64],
              ] as Array<[string, number]>
            ).map(([l, i], n) => (
              <div key={l} style={{width: 340, opacity: prog(t, w(i), 0.3) * (1 - 0.75 * parti)}}>
                <div style={{display: 'flex', justifyContent: 'center', gap: 12, marginBottom: 18}}>
                  {[0, 1, 2].map((k) => (
                    <div key={k} style={{width: 78, height: 78, transform: `translateY(${-(500 + k * 60) * Math.pow(prog(t, w(73) + (k + n * 3) * 0.06, 0.55), 2)}px)`}}>
                      <PieceDollar />
                    </div>
                  ))}
                </div>
                <Titre couleur={t > w(70) && parti < 0.5 ? 'vert' : 'blanc'} taille={34}>
                  {t > w(70) ? 'AVAILABLE' : l}
                </Titre>
              </div>
            ))}
          </div>
        </Boite>
      </AuSol>
      {/* le regard du cerveau : un faisceau qui balaie le compte */}
      {t > w(66) && t < w(73) && (
        <Pos x={interpolate(t, [w(66), w(70)], [180, 900], clamp)} y={SOL_B - 330} l={150} h={330} op={0.6}>
          <div style={{width: '100%', height: '100%', background: `linear-gradient(90deg, ${C.vert}00, ${C.vert}44, ${C.vert}00)`}} />
        </Pos>
      )}
    </>
  );
};

/* ---------- 5. Tout le monde le fait ---------- */
const ToutLeMonde: React.FC = () => {
  const t = useT();
  return (
    <>
      {Array.from({length: 7}).map((_, i) => (
        <AuSol key={i} x={120 + i * 140} l={130} h={210} a={w(75) - 0.1 + i * 0.07}>
          <IconeNeon nom="personne" couleur={i === 3 ? C.blanc : C.gris} epaisseur={5} carre={false} intensite={i === 3 ? 1 : 0.4} />
        </AuSol>
      ))}
      {Array.from({length: 7}).map((_, i) => {
        const p = prog(t, w(75) + 0.3 + i * 0.1, 0.8);
        return p <= 0 ? null : (
          <Pos key={i} x={120 + i * 140} y={715 - 130 * p} l={54} h={54} op={1 - p * p}>
            <PieceDollar />
          </Pos>
        );
      })}
    </>
  );
};

/* ---------- 6. On retourne l'ordre ---------- */
const Etape: React.FC<{n: string; l: string; couleur: string; tourne?: number}> = ({n, l, couleur, tourne = 0}) => (
  <Boite couleur={couleur} style={{justifyContent: 'flex-start', gap: 28, padding: '0 34px', transform: `rotate(${-tourne}deg)`}}>
    <Titre couleur="gris" taille={40}>
      {n}
    </Titre>
    <Titre couleur={couleur} taille={48}>
      {l}
    </Titre>
  </Boite>
);
const Retourne: React.FC = () => {
  const t = useT();
  const ang = interpolate(t, [w(78), w(80) + 0.35], [0, 180], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const tourne = ang > 90;
  return (
    <div style={{position: 'absolute', left: 170, top: 610, width: 740, height: 300, transform: `rotate(${ang}deg)`, transformOrigin: '50% 50%'}}>
      {(
        [
          ['EVERYONE ELSE', 'blanc'],
          ['YOU', 'vert'],
        ] as Array<[string, string]>
      ).map(([l, c], i) => (
        <div key={l} style={{position: 'absolute', left: 0, top: i * 156, width: 740, height: 144, opacity: prog(t, w(77) - 0.1 + i * 0.08, 0.2)}}>
          <Etape n={String(tourne ? 2 - i : i + 1)} l={l} couleur={i === 1 && !tourne ? 'rouge' : c} tourne={ang} />
        </div>
      ))}
    </div>
  );
};

/* ---------- 7. Jour de paie : la petite pièce sort la première ---------- */
const JourDePaie: React.FC = () => {
  const t = useT();
  const trajet = (a: number) => interpolate(t, [a, a + 0.9], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const p1 = trajet(w(87));
  const p2 = trajet(w(94));
  const piece = (p: number, sigle: string, a: number) =>
    t < a ? null : (
      <Pos x={300 + 480 * p} y={735 - Math.sin(p * Math.PI) * 130} l={100} h={100} op={1 - prog(t, a + 0.85, 0.15)}>
        <svg width="100%" height="100%" viewBox="0 0 100 100" style={{overflow: 'visible', filter: `drop-shadow(0 0 12px ${C.or})`}}>
          <circle cx={50} cy={50} r={46} fill="#3A2C0C" stroke={C.or} strokeWidth={5} />
          <text x={50} y={62} textAnchor="middle" fontFamily='"JetBrains Mono", monospace' fontWeight={800} fontSize={34} fill={C.or}>
            {sigle}
          </text>
        </svg>
      </Pos>
    );
  const auto = t > w(102);
  return (
    <>
      <Pos x={540} y={525} l={300} h={72} a={w(81)}>
        <Boite couleur="or" style={{borderRadius: 40}}>
          <Titre couleur="or" taille={38}>
            PAYDAY
          </Titre>
        </Boite>
      </Pos>
      <AuSol x={270} l={360} h={330} a={w(81)}>
        <Compte titre="PAYCHECK" niveau={0.86 - 0.05 * p1} montant={t > w(94) ? (p2 > 0.1 ? '£1,980' : '£2,000') : p1 > 0.1 ? '$1,980' : '$2,000'} couleur="or" />
      </AuSol>
      <AuSol x={810} l={360} h={330} a={w(85)}>
        <Compte titre="SAVED" niveau={0.12 * p1 + 0.12 * p2} montant={p2 > 0.95 ? '£20' : p1 > 0.95 ? '$20' : '$0'} couleur={p1 > 0.95 ? 'vert' : 'gris'} />
      </AuSol>
      {piece(p1, '$20', w(87))}
      {piece(p2, '£20', w(94))}
      {/* IMPRESSIVE barré, puis l'interrupteur AUTOMATIC */}
      {t > w(97) && (
        <>
          <Pos x={540} y={625} l={1080} h={420}>
            <div style={{width: '100%', height: '100%', background: 'rgba(9,14,23,0.985)', opacity: prog(t, w(97), 0.25)}} />
          </Pos>
          <Pos x={540} y={690} l={640} h={110} a={w(100)} op={1 - prog(t, w(102) - 0.1, 0.25)}>
            <Titre couleur="gris" taille={78}>
              IMPRESSIVE
            </Titre>
            <div style={{position: 'absolute', left: 0, right: 0, top: 42, height: 10, borderRadius: 5, background: C.rouge, boxShadow: `0 0 14px ${C.rouge}`, transform: `scaleX(${prog(t, w(101) + 0.3, 0.3)})`, transformOrigin: '0 50%'}} />
          </Pos>
        </>
      )}
      {auto && (
        <>
          <Pos x={540} y={660} l={300} h={150} a={w(102)}>
            <Interrupteur k={prog(t, w(106), 0.35)} />
          </Pos>
          <Pos x={540} y={845} l={700} h={80} a={w(106) - 0.05}>
            <Titre couleur="vert" taille={70}>
              AUTOMATIC
            </Titre>
          </Pos>
        </>
      )}
    </>
  );
};

const Interrupteur: React.FC<{k: number}> = ({k}) => {
  const c = k > 0.5 ? C.vert : C.gris;
  return (
    <div style={{position: 'relative', width: '100%', height: '100%', boxSizing: 'border-box', borderRadius: 100, border: `6px solid ${c}`, background: `${c}22`, boxShadow: `0 0 ${10 + 24 * k}px ${c}77`}}>
      <div style={{position: 'absolute', top: '10%', left: `${3 + 47 * k}%`, width: '47%', height: '80%', display: 'flex', justifyContent: 'center'}}>
        <div style={{height: '100%', aspectRatio: '1', borderRadius: '50%', background: c, boxShadow: `0 0 16px ${c}`}} />
      </div>
    </div>
  );
};

/* ---------- 8. Puis les factures, puis tu vis ---------- */
const NouvelOrdre: React.FC = () => {
  const t = useT();
  const l: Array<[string, string, string, number]> = [
    ['1', 'SAVED', 'vert', w(107) - 0.3],
    ['2', 'BILLS', 'bleu', w(109) - 0.1],
    ['3', 'THE REST IS YOURS', 'or', w(113) - 0.1],
  ];
  return (
    <>
      {l.map(([n, x, c, a], i) => {
        const chute = interpolate(t, [a, a + 0.45], [-90, 0], {...clamp, easing: Easing.out(Easing.back(1.4))});
        return (
          <div key={n} style={{position: 'absolute', left: 150, top: 560 + i * 138 + chute, width: 780, height: 120, opacity: prog(t, a, 0.2)}}>
            <Etape n={n} l={x} couleur={c} />
            <div style={{position: 'absolute', right: 28, top: 28, width: 64, height: 64}}>
              <IconeNeon nom="coche" couleur={c} epaisseur={9} trace={prog(t, i === 2 ? w(116) : a + 0.35, 0.3)} intensite={t > (i === 2 ? w(116) : a + 0.35) ? 1 : 0} />
            </div>
          </div>
        );
      })}
    </>
  );
};

/* ---------- 9. La date compte plus que le montant ---------- */
const DateMontant: React.FC = () => {
  const t = useT();
  const inc = interpolate(t, [w(120), w(122)], [0, 11], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const plateau = (s: number) => Math.sin((inc * Math.PI) / 180) * 300 * s;
  return (
    <>
      <svg width={1080} height={1056} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: `drop-shadow(0 0 8px ${C.blanc}66)`}} stroke={C.blanc} strokeWidth={8} strokeLinecap="round" fill="none">
        <path d={`M540 760 V${SOL_B} M440 ${SOL_B} H640`} opacity={prog(t, w(118) - 0.1, 0.25)} />
        <path d="M240 760 H840" transform={`rotate(${-inc} 540 760)`} opacity={prog(t, w(118) - 0.1, 0.25)} />
      </svg>
      <Pos x={250} y={584 + plateau(1)} l={330} h={170} a={w(119) - 0.1} style={{transform: `rotate(${-inc}deg)`}}>
        <Boite couleur="or" style={{gap: 18}}>
          <div style={{width: 76, height: 76}}>
            <IconeNeon nom="calendrier" couleur="or" epaisseur={6} />
          </div>
          <Titre couleur="or" taille={52}>
            DATE
          </Titre>
        </Boite>
      </Pos>
      <Pos x={830} y={624 - plateau(1)} l={320} h={130} a={w(124) - 0.5} style={{transform: `rotate(${-inc}deg)`}}>
        <Boite couleur="gris">
          <Titre couleur="gris" taille={42}>
            AMOUNT
          </Titre>
        </Boite>
      </Pos>
    </>
  );
};

/* ---------- 10. Le calendrier : jour de paie entouré d'or, pas le lendemain ---------- */
const Agenda: React.FC = () => {
  const t = useT();
  const tour = prog(t, w(130), 0.6);
  const JOURS: Array<[string, string]> = [
    ['WED', '29'],
    ['THU', '30'],
    ['FRI', '31'],
    ['SAT', '1'],
  ];
  const x = (i: number) => 165 + i * 250;
  return (
    <>
      {JOURS.map(([j, n], i) => (
        <Pos key={j} x={x(i)} y={600} l={220} h={250} a={w(125) - 0.1 + i * 0.07}>
          <Boite couleur={i === 2 ? 'or' : i === 3 && t > w(134) ? 'rouge' : 'gris'} style={{flexDirection: 'column', gap: 10}}>
            <Titre couleur="gris" taille={30}>
              {j}
            </Titre>
            <Titre couleur={i === 2 ? 'or' : i === 3 && t > w(134) ? 'rouge' : 'blanc'} taille={92} style={{letterSpacing: 0}}>
              {n}
            </Titre>
          </Boite>
        </Pos>
      ))}
      <svg width={1080} height={1056} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: `drop-shadow(0 0 10px ${C.or})`}}>
        <ellipse cx={x(2)} cy={746} rx={98} ry={72} fill="none" stroke={C.or} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tour} transform={`rotate(-14 ${x(2)} 746)`} opacity={tour > 0 ? 1 : 0} />
      </svg>
      <Pos x={x(2)} y={870} l={300} h={60} a={w(132)}>
        <Titre couleur="or" taille={34}>
          PAYDAY = MOVE IT
        </Titre>
      </Pos>
      <Pos x={x(3)} y={640} l={180} h={180}>
        <Croix a={w(137) - 0.2} />
      </Pos>
    </>
  );
};

/* ---------- 11. Le lendemain, tout est déjà promis ---------- */
const Projets: React.FC = () => {
  const t = useT();
  const liste: Array<[NomIcone, string, number]> = [
    ['verre', 'DRINKS', 142],
    ['basket', 'SNEAKERS', 144],
    ['train', 'WEEKEND', 145],
    ['cadeau', 'GIFT', 147],
  ];
  return (
    <>
      <Pos x={540} y={550} l={420} h={76} a={w(138) - 0.1}>
        <Boite couleur="rouge" style={{borderRadius: 40}}>
          <Titre couleur="rouge" taille={34}>
            THE DAY AFTER
          </Titre>
        </Boite>
      </Pos>
      {liste.map(([ic, l, i], k) => (
        <AuSol key={l} x={165 + k * 250} l={220} h={270} a={w(i) - 0.15}>
          <Boite style={{flexDirection: 'column', gap: 18}}>
            <div style={{width: 110, height: 110}}>
              <IconeNeon nom={ic} couleur="blanc" epaisseur={5} />
            </div>
            <Titre taille={28}>{l}</Titre>
            <Titre couleur="rouge" taille={24}>
              SPOKEN FOR
            </Titre>
          </Boite>
        </AuSol>
      ))}
    </>
  );
};

/* ---------- 12. 20 × 52 = 1 040 ---------- */
const Calcul: React.FC = () => {
  const t = useT();
  const sem = Math.round(interpolate(t, [w(150), w(155) + 0.3], [1, 52], {...clamp, easing: Easing.inOut(Easing.quad)}));
  return (
    <>
      <Pos x={540} y={540} l={1000} h={100} a={w(148) - 0.1}>
        <Titre couleur="or" taille={70} style={{letterSpacing: '0.02em'}}>
          $20 × {sem} {sem === 1 ? 'WEEK' : 'WEEKS'}
        </Titre>
      </Pos>
      <Pos x={540} y={640} l={1000} h={190} a={w(150)}>
        <Titre couleur={sem === 52 ? 'vert' : 'blanc'} taille={150} style={{letterSpacing: 0}}>
          ${(sem * 20).toLocaleString('en-US')}
        </Titre>
      </Pos>
      {/* 52 semaines qui s'allument */}
      <div style={{position: 'absolute', left: 124, top: 850, width: 832, display: 'flex', flexWrap: 'wrap', gap: 8, opacity: prog(t, w(148), 0.3)}}>
        {Array.from({length: 52}).map((_, i) => (
          <div key={i} style={{width: 24, height: 40, borderRadius: 6, boxSizing: 'border-box', border: `3px solid ${i < sem ? C.vert : C.gris}`, background: i < sem ? `${C.vert}88` : 'transparent', opacity: i < sem ? 1 : 0.35}} />
        ))}
      </div>
      <Pos x={540} y={962} l={300} h={30} a={w(148)}>
        <Titre couleur="gris" taille={22}>
          EXAMPLE
        </Titre>
      </Pos>
    </>
  );
};

/* ---------- 13. Deux comptes identiques au jour 1 ---------- */
const DeuxComptes: React.FC = () => {
  const t = useT();
  const k = prog(t, w(160), w(164) - w(160));
  const col = (x: number, titre: string, c: string, epargne: number) => (
    <>
      <Pos x={x} y={530} l={420} h={50} a={w(159) - 0.15}>
        <Titre couleur={c} taille={36}>
          {titre}
        </Titre>
      </Pos>
      <Pos x={x} y={595} l={400} h={170} a={w(159) - 0.15}>
        <Compte titre="TO SPEND" niveau={0.85 * (1 - k)} montant={`$${Math.round((x < 540 ? 2000 : 1980) * (1 - k)).toLocaleString('en-US')}`} couleur="gris" />
      </Pos>
      <AuSol x={x} l={400} h={190} a={w(159) - 0.15}>
        <Compte titre="SAVED IN A YEAR" niveau={epargne / 1200} montant={`$${Math.round(epargne).toLocaleString('en-US')}`} couleur={c} />
      </AuSol>
    </>
  );
  return (
    <>
      {col(285, 'SAVE LAST', 'rouge', 0)}
      {col(795, 'SAVE FIRST', 'vert', 1040 * k)}
    </>
  );
};

/* ---------- 14. L'appli : règle le virement ---------- */
const Appli: React.FC = () => {
  const t = useT();
  const fin = t > w(176);
  const montants = ['$5', '$10', '$20', '$50', '£20', 'A$30'];
  const choix = fin ? (t > w(182) + 0.25 ? '$ ?' : montants[Math.floor((t - w(176)) * 7) % montants.length]) : '$20';
  const attend = t > w(171) - 0.1 && t < w(173) - 0.1;
  return (
    <AuSol x={540} l={760} h={450} a={w(165) - 0.1}>
      <Boite couleur="bleu" style={{flexDirection: 'column', justifyContent: 'flex-start', padding: '26px 40px', gap: 20, borderRadius: 40, background: '#080C14'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
          <div style={{width: 50, height: 50}}>
            <IconeNeon nom="banque" couleur="bleu" epaisseur={7} carre={false} />
          </div>
          <Titre couleur="bleu" taille={32}>
            YOUR BANKING APP
          </Titre>
        </div>
        <div style={{display: 'flex', width: '100%', alignItems: 'center', justifyContent: 'space-between', marginTop: 4}}>
          <div>
            <Titre taille={34} style={{textAlign: 'left'}}>
              AUTO TRANSFER
            </Titre>
            <Titre couleur="gris" taille={26} style={{textAlign: 'left', marginTop: 8}}>
              EVERY PAYDAY
            </Titre>
          </div>
          <div style={{width: 180, height: 90}}>
            <Interrupteur k={prog(t, w(174), 0.3)} />
          </div>
        </div>
        <div style={{width: '100%', height: 170, borderRadius: 24, boxSizing: 'border-box', border: `4px solid ${fin ? C.or : C.gris}`, boxShadow: fin ? `0 0 24px ${C.or}66` : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          {attend ? (
            <div style={{display: 'flex', gap: 26}}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{width: 26, height: 26, borderRadius: 13, background: C.blanc, opacity: 0.25 + 0.75 * Math.max(0, Math.sin(t * 7 - i * 0.9))}} />
              ))}
            </div>
          ) : (
            <Titre couleur={fin ? 'or' : 'blanc'} taille={fin ? 120 : 84} style={{letterSpacing: 0}}>
              {choix}
            </Titre>
          )}
        </div>
      </Boite>
    </AuSol>
  );
};

/* ---------- Composition ---------- */

export const NewMoney03: React.FC = () => {
  const [h] = useState(() => delayRender('police'));
  useEffect(() => {
    document.fonts.load('800 35px "JetBrains Mono"').then(() => continueRender(h));
  }, [h]);
  const t = useT();
  const b = (i: number) => w(i) - 0.12;
  // la ligne entre les deux moitiés suit l'histoire : rouge tant que l'ordre est mauvais, or puis vert ensuite
  const ligne = t < w(5) ? C.or : t < w(77) ? C.rouge : t < w(107) ? C.or : C.vert;
  return (
    <AbsoluteFill style={{background: '#05070B', overflow: 'hidden'}}>
      <SceneHaute>
        <Tableau debut={0} fin={b(12)} ouverture={false}>
          <File />
        </Tableau>
        <Tableau debut={b(12)} fin={b(35)}>
          <MoisNormal />
        </Tableau>
        <Tableau debut={b(35)} fin={b(52)}>
          <Restes />
        </Tableau>
        <Tableau debut={b(52)} fin={b(75)}>
          <MemeCompte />
        </Tableau>
        <Tableau debut={b(75)} fin={b(77)}>
          <ToutLeMonde />
        </Tableau>
        <Tableau debut={b(77)} fin={b(81)}>
          <Retourne />
        </Tableau>
        <Tableau debut={b(81)} fin={b(107)}>
          <JourDePaie />
        </Tableau>
        <Tableau debut={b(107)} fin={b(118)}>
          <NouvelOrdre />
        </Tableau>
        <Tableau debut={b(118)} fin={b(125)}>
          <DateMontant />
        </Tableau>
        <Tableau debut={b(125)} fin={b(138)}>
          <Agenda />
        </Tableau>
        <Tableau debut={b(138)} fin={b(148)}>
          <Projets />
        </Tableau>
        <Tableau debut={b(148)} fin={b(159)}>
          <Calcul />
        </Tableau>
        <Tableau debut={b(159)} fin={b(165)}>
          <DeuxComptes />
        </Tableau>
        <Tableau debut={b(165)} fin={999}>
          <Appli />
        </Tableau>
      </SceneHaute>
      <PresentateurBas cles={CADRAGE} src="newmoney/presentateur-b.mp4" ligne={ligne} />
      <HookGrand lignes={HOOK} fin={FIN_HOOK} taille={72} interligne={1.08} espacement={0.08} />
      <TexteMotAMot mots={MOTS} phrases={PHRASES} fin={DUREE_NM03 + 1} />
      <BandeSon voix="voix/newmoney-03.wav" mots={MOTS} effets={EFFETS} fin={DUREE_NM03} />
    </AbsoluteFill>
  );
};

const EFFETS: Array<[number, string]> = [
  [w(17), 'piece'],
  [w(45), 'pop-leger'],
  [w(78), 'clic-doux'],
  [w(88), 'piece'],
  [w(106), 'clic-doux'],
  [w(130), 'clic-doux'],
  [w(155), 'piece'],
  [w(174), 'clic-doux'],
];
