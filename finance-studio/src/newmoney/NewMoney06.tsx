import '@fontsource/jetbrains-mono/800.css';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Easing, interpolate} from 'remotion';
import MOTS_JSON from '../donnees/newmoney-06-mots.json';
import {Bonhomme, ClesPose, Pose} from '../composants/Bonhomme';
import {IconeNeon} from '../composants/IconeNeon';
import {Decor, Vignette} from '../composants/Scene';
import {TexteMotAMot, Mot, Phrase} from '../composants/TexteMotAMot';
import {prog, useT} from '../composants/anim';
import {BandeSon} from '../composants/Sons';
import {C, couleur as resoudre, W} from '../style';
import {HookGrand, MorceauHook} from '../newfinance/FaceCam';
import {Camera, CleCamera, Couche} from '../newfinance/Profondeur';
import {Barre, Boite, Entre, Titre} from './NewMoney04';

// New Money #6 — Pay in four. Format 2,5D : une veste sur son présentoir, l'étiquette qui se retourne,
// un vol à travers les calendriers à venir où des blocs rouges mangent chaque paie, puis le vrai prix crié.
const MOTS = MOTS_JSON as Mot[];
const w = (i: number) => MOTS[i].s;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const DUREE_NM06 = Math.round((MOTS[MOTS.length - 1].e + 1.8) * 30) / 30;
const FIN_HOOK = w(9) - 0.08;

const HOOK: MorceauHook[][] = [
  [{t: 'FOUR', c: 'or', k: 1.4}, {t: 'SMALL PAYMENTS'}],
  [{t: 'IS HOW YOU BUY'}],
  [{t: 'SOMETHING YOU'}],
  [{t: 'SAID NO TO.'}],
];

const PHRASES: Phrase[] = [
  {debut: 9, couleurs: {'11': 'rouge'}},
  {debut: 12},
  {debut: 18, couleurs: {'19': 'or', '20': 'or', '21': 'or', '22': 'or'}},
  {debut: 23, couleurs: {'30': 'vert'}},
  {debut: 33, couleurs: {'33': 'or'}},
  {debut: 35},
  {debut: 45, couleurs: {'52': 'or'}},
  {debut: 56, couleurs: {'57': 'vert', '61': 'vert', '67': 'vert'}},
  {debut: 68, couleurs: {'72': 'rouge', '73': 'rouge'}},
  {debut: 74, couleurs: {'76': 'rouge'}},
  {debut: 77, couleurs: {'77': 'or', '79': 'or', '81': 'or'}},
  {debut: 84},
  {debut: 88, couleurs: {'91': 'rouge', '93': 'vert', '94': 'vert'}},
  {debut: 100, couleurs: {'100': 'rouge', '112': 'rouge', '113': 'rouge'}},
  {debut: 114, couleurs: {'119': 'rouge'}},
  {debut: 124, couleurs: {'129': 'or', '130': 'or'}},
  {debut: 131, couleurs: {'131': 'bleu', '134': 'or', '135': 'or'}},
  {debut: 138, couleurs: {'138': 'rouge', '140': 'or', '141': 'or', '142': 'or', '143': 'or'}},
  {debut: 144, couleurs: {'144': 'bleu', '145': 'or'}},
  {debut: 153, couleurs: {'161': 'rouge'}},
  {debut: 162, couleurs: {'166': 'or', '167': 'or', '169': 'or'}},
  {debut: 170, couleurs: {'175': 'bleu', '179': 'or'}},
];

/* ---------- Stations et trajet ---------- */
const X1 = 1500; // rien n'a changé
const X2 = 3000; // les trois plans, puis les calendriers
const ZP = 3300; // premier calendrier
const PAS = 620;
const ZF = ZP + 3 * PAS + 300; // la prochaine paie
const X3 = X2 + 1500; // date ratée
const ZT = ZF + 1900; // téléphone, prix lu à voix haute
const X4 = X3 + 1600; // combien de plans ouverts
const ZH = ZT + 1900; // retour au magasin
const TP = (i: number) => w(84) + 0.1 + i * ((w(89) - w(84)) / 2.6);

const CAMERA: CleCamera[] = [
  {t: 0, z: 20},
  {t: FIN_HOOK, z: 80},
  {t: w(9) + 0.5, z: -190},
  {t: w(18) - 0.2, z: -150},
  {t: w(20), z: -20},
  {t: w(23), z: -20},
  {t: w(25), z: -190},
  {t: w(33) - 0.35, z: -160},
  {t: w(34), z: 0, x: X1},
  {t: w(45) - 0.2, z: 40, x: X1},
  {t: w(48), z: 700, x: X1}, // la caméra entre dans le chiffre
  {t: w(56) - 0.45, z: 760, x: X1},
  {t: w(57) + 0.1, z: 0, x: X2},
  {t: w(68) - 0.2, z: 30, x: X2},
  {t: w(72), z: -120, x: X2},
  {t: w(84) - 0.45, z: -90, x: X2},
  ...[0, 1, 2].map((i) => ({t: TP(i) + 0.05, z: ZP + i * PAS - 900, x: X2})),
  {t: w(91), z: ZF - 900, x: X2},
  {t: w(100) - 0.4, z: ZF - 840, x: X2},
  {t: w(101) + 0.1, z: ZF - 900, x: X3},
  {t: w(124) - 0.4, z: ZF - 850, x: X3},
  {t: w(126), z: ZT - 900, x: X3},
  {t: w(138) - 0.1, z: ZT - 860, x: X3},
  {t: w(143) + 0.2, z: ZT - 800, x: X3},
  {t: w(144) - 0.4, z: ZT - 800, x: X3},
  {t: w(145), z: ZT - 900, x: X4},
  {t: w(162) - 0.4, z: ZT - 840, x: X4},
  {t: w(163) + 0.2, z: ZH - 920, x: X4},
  {t: w(170), z: ZH - 900, x: X4},
  {t: w(178), z: ZH - 1010, x: X4},
  {t: DUREE_NM06, z: ZH - 980, x: X4},
];

/* ---------- Objets ---------- */

/** Veste sur présentoir (400 x 640), qui tourne sur elle-même : `angle` en radians. */
const Veste: React.FC<{angle: number; couleur?: string}> = ({angle, couleur = 'bleu'}) => {
  const c = resoudre(couleur);
  const k = Math.cos(angle);
  const face = k > 0;
  return (
    <svg width={400} height={640} viewBox="0 0 400 640" style={{overflow: 'visible', filter: `drop-shadow(0 0 12px ${c}88)`}} fill="none" strokeLinejoin="round" strokeLinecap="round">
      {/* présentoir */}
      <g stroke={C.blanc} strokeWidth={8}>
        <path d="M200 470 V610" />
        <ellipse cx={200} cy={616} rx={92} ry={17} fill="#0A111D" />
        <path d="M200 40 V14 Q200 0 214 2" />
      </g>
      <g transform={`translate(200 0) scale(${(Math.abs(k) < 0.08 ? 0.08 : Math.abs(k)) * (face ? 1 : -1)} 1) translate(-200 0)`}>
        <g stroke={c} strokeWidth={8} fill="#0C1A2C">
          {/* manches */}
          <path d="M112 92 L48 140 L18 402 L78 414 L112 220 Z" />
          <path d="M288 92 L352 140 L382 402 L322 414 L288 220 Z" />
          <path d="M24 362 L84 374 M376 362 L316 374" fill="none" />
          {/* corps */}
          <path d="M150 56 L104 92 L104 478 H296 V92 L250 56 Q200 84 150 56 Z" />
          <path d="M104 448 H296" fill="none" />
          {face ? (
            <>
              <path d="M150 56 L200 172 L250 56" fill="#070C15" />
              <path d="M150 56 L128 128 L172 134 L200 172 L228 134 L272 128 L250 56" fill="none" />
              <path d="M200 172 V478" fill="none" />
              <path d="M126 330 L174 318 V382 H126 Z M274 330 L226 318 V382 H274 Z" fill="none" strokeWidth={6} />
            </>
          ) : (
            <path d="M150 56 Q200 100 250 56 M130 180 H270 M200 180 V448" fill="none" strokeWidth={6} />
          )}
        </g>
        {face && [210, 262, 314, 366, 418].map((y) => <circle key={y} cx={214} cy={y} r={5} fill={C.or} />)}
      </g>
    </svg>
  );
};

/** Étiquette de prix, avec son trou et son fil ; `k` 0 → 1 la retourne. */
const Etiquette: React.FC<{k: number; ligne?: number}> = ({k, ligne = 0}) => {
  const verso = k > 0.5;
  return (
    <div style={{width: '100%', height: '100%', transform: `scaleX(${Math.max(0.02, Math.abs(Math.cos(k * Math.PI)))})`}}>
      <Boite couleur={verso ? 'vert' : 'or'} style={{flexDirection: 'column', borderWidth: 6, borderRadius: 24, boxShadow: `0 0 30px ${verso ? C.vert : C.or}77, 0 0 70px rgba(0,0,0,0.95)`}}>
        <Titre couleur={verso ? 'vert' : 'or'} taille={verso ? 70 : 104} style={{letterSpacing: 0, lineHeight: 1.05}}>
          {verso ? '4 × $40' : '$160'}
        </Titre>
        {!verso && ligne > 0 && (
          <Titre couleur="blanc" taille={23} style={{opacity: ligne, letterSpacing: '0.02em'}}>
            or 4 payments of $40
          </Titre>
        )}
      </Boite>
    </div>
  );
};

const Homme: React.FC<{x: number; z: number; h?: number; cles: ClesPose; couleur?: string; opacity?: number; a?: number}> = ({x, z, h = 440, cles, couleur, opacity = 1, a}) => {
  const t = useT();
  return (
    <Couche x={x} z={z} largeur={(h * 640) / 700} hauteur={h} opacity={opacity * (a === undefined ? 1 : prog(t, a, 0.35))}>
      <Bonhomme cles={cles} couleur={couleur} />
    </Couche>
  );
};

/** Un calendrier à venir : les vendredis de paie sont verts, un bloc rouge tombe sur chacun. */
const Calendrier: React.FC<{titre: string; a: number}> = ({titre, a}) => {
  const t = useT();
  return (
    <Boite couleur="blanc" style={{display: 'block', padding: 26, borderRadius: 30, background: '#080C14'}}>
      <Titre taille={42}>{titre}</Titre>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 9, marginTop: 16}}>
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((j, i) => (
          <Titre key={i} couleur={i === 5 ? 'vert' : 'gris'} taille={24} style={{letterSpacing: 0}}>
            {j}
          </Titre>
        ))}
        {Array.from({length: 28}).map((_, i) => {
          const paie = i % 7 === 5;
          const n = Math.floor(i / 7);
          const k = paie ? interpolate(t, [a + n * 0.09, a + n * 0.09 + 0.2], [0, 1], {...clamp, easing: Easing.in(Easing.quad)}) : 0;
          return (
            <div key={i} style={{position: 'relative', height: 104, borderRadius: 12, border: `3px solid ${paie ? C.vert : `${C.gris}44`}`, background: paie ? `${C.vert}55` : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Titre couleur={paie ? 'vert' : 'gris'} taille={28} style={{letterSpacing: 0, opacity: paie ? 1 : 0.55}}>
                {i + 1}
              </Titre>
              {k > 0 && (
                <div style={{position: 'absolute', inset: -4, borderRadius: 12, border: `4px solid ${C.rouge}`, background: '#5A1712', boxShadow: `0 0 20px ${C.rouge}99`, transform: `translateY(${(1 - k) * -260}px)`, opacity: Math.min(1, k * 4), display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box'}}>
                  <Titre couleur="blanc" taille={27} style={{letterSpacing: 0}}>
                    -${[40, 25, 30, 40][n]}
                  </Titre>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Boite>
  );
};

/** La prochaine paie : une enveloppe verte entièrement recouverte par les trois plans. */
const ProchainePaie: React.FC = () => {
  const t = useT();
  const blocs: Array<[string, number]> = [
    ['PLAN 1', w(89) + 0.1],
    ['PLAN 2', w(90)],
    ['PLAN 3', w(91)],
  ];
  return (
    <Boite couleur={t > w(91) + 0.25 ? 'rouge' : 'vert'} style={{flexDirection: 'column', justifyContent: 'flex-start', padding: 30, gap: 18, borderWidth: 6}}>
      <Titre couleur={t > w(91) + 0.25 ? 'blanc' : 'vert'} taille={46}>
        NEXT PAYCHECK
      </Titre>
      <div style={{position: 'relative', width: '100%', flex: 1, borderRadius: 16, background: `${C.vert}44`, border: `3px solid ${C.vert}`, boxSizing: 'border-box', overflow: 'hidden'}}>
        {blocs.map(([nom, a], i) => {
          const k = interpolate(t, [a, a + 0.25], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
          return (
            <div key={nom} style={{position: 'absolute', left: 6, right: 6, bottom: `${i * 33.33 + 0.8}%`, height: '31.6%', borderRadius: 12, border: `4px solid ${C.rouge}`, background: '#5A1712', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translateY(${(1 - k) * -520}px)`, opacity: Math.min(1, k * 4)}}>
              <Titre taille={40}>{nom}</Titre>
            </div>
          );
        })}
      </div>
    </Boite>
  );
};

/** Haut-parleur et ondes : `force` 0 → 1. */
const HautParleur: React.FC<{force: number}> = ({force}) => {
  const t = useT();
  return (
    <svg viewBox="0 0 300 200" width="100%" height="100%" fill="none" stroke={C.or} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" style={{overflow: 'visible', filter: `drop-shadow(0 0 ${8 + 10 * force}px ${C.or}AA)`}}>
      <path d="M24 72 H66 L122 28 V172 L66 128 H24 Z" fill="#2A1F08" />
      {[0, 1, 2].map((i) => {
        const p = (t * 1.6 + i / 3) % 1;
        const r = 34 + p * 110;
        return <path key={i} d={`M${134 + r * 0.72} ${100 - r * 0.7} A${r} ${r} 0 0 1 ${134 + r * 0.72} ${100 + r * 0.7}`} opacity={force * (1 - p)} strokeWidth={10} />;
      })}
    </svg>
  );
};

const TIENT: Pose = {brasG: [-12, 6], brasD: [44, 112], jambeG: [-5, 0], jambeD: [5, 0], bassin: 0, cuisse: 1, buste: 0};
const REFUS: Pose = {brasG: [-42, 88], brasD: [42, -88], jambeG: [-5, 0], jambeD: [5, 0], bassin: 0, cuisse: 1, buste: 0};

/* ---------- Monde ---------- */
const Monde: React.FC = () => {
  const t = useT();
  // la veste tourne vite au départ, puis lentement ; de face quand on lit l'étiquette
  const angle = interpolate(t, [0, 1.6, w(18)], [-2.6, 0.12, 0.35], {...clamp, easing: Easing.out(Easing.cubic)}) + Math.sin(t * 0.8) * 0.28;
  const flip = prog(t, w(19) - 0.1, 0.55);
  const jaune = prog(t, w(13), 0.4);
  const cri = t > w(140) ? Math.min(1, (t - w(140)) / 0.3) : 0;
  const crie = t > w(140) && t < w(144) - 0.4 ? Math.sin(t * 34) * 3 : 0;
  const compte = t < w(145) ? 0 : t < w(154) ? 1 + (Math.floor((t - w(145)) * 2.6) % 4) : -1;
  return (
    <>
      {/* A. La veste à 160 $ */}
      {t < w(34) && (
        <>
          <Couche x={interpolate(t, [w(9) - 0.2, w(10) + 0.2], [0, -190], {...clamp, easing: Easing.inOut(Easing.cubic)})} z={740} largeur={400} hauteur={640}>
            <Veste angle={angle} />
          </Couche>
          <Couche x={interpolate(t, [w(9) - 0.2, w(10) + 0.2], [135, -20], {...clamp, easing: Easing.inOut(Easing.cubic)})} y={-34 - 6 * Math.sin(t * 2)} z={620} largeur={330} hauteur={176} reflet={0}>
            <Etiquette k={flip} ligne={jaune} />
          </Couche>
          <Homme
            x={300}
            z={720}
            h={470}
            a={w(9) - 0.1}
            cles={[
              [0, 'debout'],
              [w(10), REFUS],
              [w(14), 'debout'],
              [w(16), 'reflechit'],
              [w(24), 'brasLeves'],
            ]}
          />
          <Couche x={300} y={-505} z={720} largeur={260} hauteur={130} reflet={0} opacity={prog(t, w(11) - 0.05, 0.2) * (1 - prog(t, w(18), 0.3))}>
            <Titre couleur="rouge" taille={110} style={{letterSpacing: 0}}>
              NO.
            </Titre>
          </Couche>
          <Couche x={300} y={-530} z={720} largeur={400} hauteur={90} reflet={0} opacity={prog(t, w(30) - 0.05, 0.25)}>
            <Boite couleur="vert" style={{borderRadius: 45}}>
              <Titre couleur="vert" taille={40}>
                CAN AFFORD
              </Titre>
            </Boite>
          </Couche>
        </>
      )}

      {/* B. Rien n'a changé, sauf le chiffre que tu regardes */}
      {(
        [
          ['JACKET', w(37), 'tshirt', -560],
          ['PRICE', w(40), 'etiquette', -340],
          ['BANK BALANCE', w(43), 'banque', -120],
        ] as const
      ).map(([nom, a, ic, y], i) => (
        <Couche key={nom} x={X1} y={y} z={900 - i * 25} largeur={820} hauteur={180} reflet={0} opacity={prog(t, w(33) - 0.2 + i * 0.12, 0.3) * (1 - prog(t, w(45) - 0.3, 0.25))}>
          <Boite couleur={t > a ? 'gris' : 'blanc'} style={{justifyContent: 'flex-start', padding: '0 34px', gap: 28}}>
            <div style={{width: 100, height: 100, flex: 'none'}}>
              <IconeNeon nom={ic} couleur="blanc" epaisseur={5} />
            </div>
            <Titre taille={nom.length > 8 ? 38 : 46}>{nom}</Titre>
            <div style={{marginLeft: 'auto', opacity: prog(t, a, 0.2), transform: `scale(${1.4 - 0.4 * prog(t, a, 0.25)})`}}>
              <Titre couleur="gris" taille={44}>
                = SAME
              </Titre>
            </div>
          </Boite>
        </Couche>
      ))}
      {t > w(45) - 0.3 && t < w(58) && (
        <>
          <Couche x={X1} y={-560} z={1600} largeur={560} hauteur={200} reflet={0} opacity={prog(t, w(45) - 0.05, 0.3)}>
            <Titre couleur="gris" taille={150} style={{letterSpacing: 0}}>
              $160
            </Titre>
            <Barre a={w(49)} top="48%" />
          </Couche>
          <Couche x={X1} y={-170} z={1560} largeur={760} hauteur={330} reflet={0} opacity={prog(t, w(49), 0.35)}>
            <Titre couleur="or" taille={300} style={{letterSpacing: 0, lineHeight: 1, transform: `translateY(${(1 - prog(t, w(49), 0.5)) * -180}px)`}}>
              $40
            </Titre>
          </Couche>
          <Couche x={X1} y={-70} z={1560} largeur={800} hauteur={60} reflet={0} opacity={prog(t, w(52), 0.3)}>
            <Titre couleur="gris" taille={36}>
              SAME JACKET. NEW NUMBER.
            </Titre>
          </Couche>
        </>
      )}

      {/* C. Un plan prévu, ça va. Puis le deuxième, et le troisième. */}
      {t > w(55) &&
        t < w(88) &&
        (
          [
            [0, -60, 900, w(56) - 0.2, '$40', 'PLAN 1', w(77)],
            [-190, -440, 1080, w(72) - 0.1, '$25', 'PLAN 2', w(79)],
            [150, -860, 1260, w(76) - 0.1, '$30', 'PLAN 3', w(81)],
          ] as Array<[number, number, number, number, string, string, number]>
        ).map(([x, y, z, a, prix, nom, aP], i) => {
          const bon = i === 0 && t < w(72) - 0.1;
          const c = bon ? 'vert' : 'rouge';
          const decale = i === 0 ? prog(t, w(70), 0.6) : 0;
          return (
            <Couche key={nom} x={X2 + x + decale * 40} y={y} z={z} largeur={620} hauteur={330} reflet={0} opacity={1 - prog(t, w(84) - 0.35, 0.35)}>
              <Entre a={a}>
                <Boite couleur={c} style={{flexDirection: 'column', gap: 16, background: '#080C14', transform: `scale(${1 + 0.05 * Math.sin(prog(t, aP, 0.4) * Math.PI)})`}}>
                  <div style={{display: 'flex', width: '100%', justifyContent: 'space-between', padding: '0 34px', boxSizing: 'border-box', alignItems: 'center'}}>
                    <Titre couleur={c} taille={42}>
                      {nom}
                    </Titre>
                    <Titre couleur={bon ? 'vert' : 'or'} taille={76} style={{letterSpacing: 0, opacity: bon ? prog(t, w(61), 0.3) : prog(t, aP, 0.25)}}>
                      {bon ? 'PLANNED' : prix}
                    </Titre>
                  </div>
                  <div style={{display: 'flex', gap: 18}}>
                    {[0, 1, 2, 3].map((j) => (
                      <div key={j} style={{width: 116, height: 70, borderRadius: 14, border: `4px solid ${resoudre(c)}`, background: `${resoudre(c)}${(bon ? t > w(62) + j * 0.22 : j === 0) ? '66' : '11'}`}} />
                    ))}
                  </div>
                </Boite>
              </Entre>
            </Couche>
          );
        })}
      <Couche x={X2} y={0} z={860} largeur={400} hauteur={50} reflet={0} opacity={prog(t, w(77), 0.3) * (1 - prog(t, w(84) - 0.35, 0.3))}>
        <Titre couleur="gris" taille={24}>
          EXAMPLE
        </Titre>
      </Couche>

      {/* D. Vol à travers les calendriers à venir */}
      {t > w(83) &&
        t < w(92) &&
        ['WEEKS AHEAD', 'MONTH 2', 'MONTH 3'].map((m, i) => (
          <Couche key={m} x={X2 + [0, 40, -40][i]} y={-70} z={ZP + i * PAS} largeur={760} hauteur={650} reflet={0} opacity={prog(t, w(84) - 0.4, 0.35) * (1 - prog(t, TP(i) + 0.14, 0.2))}>
            <Calendrier titre={m} a={TP(i) - 0.35} />
          </Couche>
        ))}
      <Couche x={X2} y={-150} z={ZF} largeur={680} hauteur={620} reflet={0} opacity={prog(t, TP(2) + 0.25, 0.3)}>
        <ProchainePaie />
      </Couche>
      <Couche x={X2} y={-330} z={ZF - 70} largeur={640} hauteur={190} reflet={0} opacity={prog(t, w(97) - 0.05, 0.2)}>
        <div style={{width: '100%', height: '100%', transform: `rotate(-7deg) scale(${1.4 - 0.4 * prog(t, w(97) - 0.05, 0.22)})`}}>
          <Boite couleur="or" style={{borderWidth: 7, background: '#14100A'}}>
            <Titre couleur="or" taille={66}>
              NOT HERE YET
            </Titre>
          </Boite>
        </div>
      </Couche>

      {/* E. Une date ratée */}
      {t > w(99) && t < w(127) && (
        <>
          <Couche x={X3} y={-480} z={ZF} largeur={300} hauteur={300} reflet={0}>
            <Entre a={w(100) - 0.2}>
              <Boite couleur="rouge" style={{flexDirection: 'column'}}>
                <Titre couleur="gris" taille={30}>
                  DUE DATE
                </Titre>
                <Titre taille={140} style={{letterSpacing: 0, lineHeight: 1.1}}>
                  14
                </Titre>
              </Boite>
            </Entre>
          </Couche>
          <Couche x={X3} y={-510} z={ZF - 30} largeur={220} hauteur={220} reflet={0} opacity={t > w(102) ? 1 : 0}>
            <IconeNeon nom="croix" couleur="rouge" epaisseur={9} trace={prog(t, w(102), 0.35)} />
          </Couche>
          <Couche x={X3 - 215} y={-90} z={ZF - 20} largeur={390} hauteur={330} reflet={0}>
            <Entre a={w(112) - 0.05}>
              <Boite couleur="rouge" style={{flexDirection: 'column', gap: 14}}>
                <Titre couleur="rouge" taille={96} style={{letterSpacing: 0}}>
                  +$
                </Titre>
                <Titre couleur="rouge" taille={44}>
                  LATE FEE
                </Titre>
                <Titre couleur="gris" taille={22}>
                  DEPENDS ON COMPANY
                </Titre>
              </Boite>
            </Entre>
          </Couche>
          <Couche x={X3 + 215} y={-90} z={ZF - 20} largeur={390} hauteur={330} reflet={0}>
            <Entre a={w(116)}>
              <Boite couleur="blanc" style={{flexDirection: 'column', gap: 14}}>
                <Titre taille={40}>CREDIT FILE</Titre>
                {[0, 1, 2].map((i) => (
                  <div key={i} style={{width: 270, height: 26, borderRadius: 8, background: i === 1 && t > w(119) ? C.rouge : `${C.gris}44`, boxShadow: i === 1 && t > w(119) ? `0 0 18px ${C.rouge}` : undefined, transform: i === 1 ? `scale(${1 + 0.18 * Math.sin(prog(t, w(119), 0.4) * Math.PI)})` : undefined}} />
                ))}
                <Titre couleur="gris" taille={22}>
                  IN SOME CASES
                </Titre>
              </Boite>
            </Entre>
          </Couche>
        </>
      )}

      {/* F. Avant d'appuyer : lis le prix entier à voix haute */}
      {t > w(123) && t < w(146) && (
        <>
          <Couche x={X3} y={-60} z={ZT} largeur={470} hauteur={820} reflet={0} opacity={prog(t, w(124) - 0.2, 0.35) * (1 - prog(t, w(131) - 0.1, 0.4))}>
            <Boite couleur="blanc" style={{borderRadius: 56, borderWidth: 6, flexDirection: 'column', gap: 30}}>
              <div style={{width: 224, height: 360}}>
                <div style={{transform: 'scale(0.56)', transformOrigin: '0 0'}}>
                  <Veste angle={0.2} />
                </div>
              </div>
              <Titre couleur="gris" taille={34}>
                $160
              </Titre>
              <div style={{width: 380, height: 110, transform: `scale(${1 + 0.04 * Math.sin(t * 6)})`}}>
                <Boite couleur="vert" style={{borderRadius: 55, background: `${C.vert}44`}}>
                  <Titre couleur="vert" taille={42}>
                    PAY IN 4
                  </Titre>
                </Boite>
              </div>
            </Boite>
          </Couche>
          <Couche x={X3 + 40 + 80 * (1 - prog(t, w(126), 0.5))} y={-60 + 40 * (1 - prog(t, w(126), 0.5)) + 8 * Math.sin(t * 5)} z={ZT - 40} largeur={120} hauteur={150} reflet={0} opacity={prog(t, w(125), 0.3) * (1 - prog(t, w(128), 0.25))}>
            <svg viewBox="0 0 100 125" width="100%" height="100%" fill="#0B111C" stroke={C.blanc} strokeWidth={6} strokeLinejoin="round" style={{overflow: 'visible', filter: `drop-shadow(0 0 8px ${C.blanc}88)`}}>
              <path d="M38 68 V16 Q38 6 47 6 Q56 6 56 16 V50 L84 56 Q94 59 92 70 L86 104 Q83 120 68 120 H50 Q40 120 34 111 L12 80 Q8 71 17 68 Q24 66 38 80 Z" />
            </svg>
          </Couche>
          <Couche x={X3} y={-430} z={ZT - 60} largeur={640} hauteur={160} reflet={0} opacity={prog(t, w(129), 0.25) * (1 - prog(t, w(131) - 0.15, 0.25))}>
            <Boite couleur="or" style={{boxShadow: `0 0 34px ${C.or}77, 0 0 80px #000`}}>
              <Titre couleur="or" taille={76}>
                DO 2 THINGS
              </Titre>
            </Boite>
          </Couche>
          <Couche x={X3} y={-700} z={ZT} largeur={820} hauteur={110} reflet={0} opacity={1 - prog(t, w(140) - 0.2, 0.25)}>
            <Entre a={w(131)}>
              <Boite couleur="bleu" style={{borderRadius: 55}}>
                <Titre couleur="bleu" taille={46}>
                  1. FULL PRICE, OUT LOUD
                </Titre>
              </Boite>
            </Entre>
          </Couche>
          <Couche x={X3 + 20} y={-330} z={ZT - 20} largeur={430} hauteur={290} reflet={0}>
            <Entre a={w(132)}>
              <HautParleur force={Math.max(0.35 * prog(t, w(136), 0.3), cri)} />
            </Entre>
          </Couche>
          <Couche x={X3} y={-90} z={ZT - 30} largeur={420} hauteur={180} reflet={0} opacity={1 - prog(t, w(140) - 0.02, 0.12)}>
            <Entre a={w(138)}>
              <Titre couleur="gris" taille={150} style={{letterSpacing: 0}}>
                $40
              </Titre>
              <Barre a={w(139) + 0.1} top="48%" />
            </Entre>
          </Couche>
          <Couche x={X3} y={-60} z={ZT - 40} largeur={900} hauteur={260} reflet={0} opacity={prog(t, w(140), 0.12)}>
            <div style={{transform: `translate(${crie}px, ${-crie}px) scale(${0.72 + 0.28 * prog(t, w(140), w(143) - w(140) + 0.2)})`}}>
              <Titre couleur="or" taille={270} style={{letterSpacing: 0, lineHeight: 0.95}}>
                $160
              </Titre>
            </div>
          </Couche>
        </>
      )}

      {/* G. Combien de plans déjà ouverts ? */}
      {t > w(143) && t < w(164) && (
        <>
          <Couche x={X4} y={-700} z={ZT} largeur={760} hauteur={110} reflet={0}>
            <Entre a={w(144)}>
              <Boite couleur="bleu" style={{borderRadius: 55}}>
                <Titre couleur="bleu" taille={46}>
                  2. COUNT OPEN PLANS
                </Titre>
              </Boite>
            </Entre>
          </Couche>
          {[3, 2, 1, 0].map((i) => (
            <Couche key={i} x={X4 + (i - 1.5) * 90} y={-150 - i * 72} z={ZT + 40 + i * 110} largeur={520} hauteur={300} reflet={0}>
              <Entre a={w(145) + i * 0.2}>
                <Boite couleur={compte === i + 1 ? 'or' : 'gris'} style={{background: '#080C14', alignItems: 'flex-start', justifyContent: 'flex-start', padding: 24}}>
                  <Titre couleur={compte === i + 1 ? 'or' : 'gris'} taille={34}>
                    {i === 0 && compte < 0 ? '\u00a0' : `PLAN ${i + 1}`}
                  </Titre>
                </Boite>
              </Entre>
            </Couche>
          ))}
          <Couche x={X4 - 60} y={-165} z={ZT - 40} largeur={420} hauteur={240} reflet={0} opacity={prog(t, w(145), 0.25)}>
            <Titre couleur={compte < 0 ? 'rouge' : 'or'} taille={200} style={{letterSpacing: 0, lineHeight: 1.1, transform: `scale(${compte < 0 ? 0.8 + 0.2 * prog(t, w(155), 0.4) : 1})`}}>
              {compte < 0 ? '???' : compte}
            </Titre>
          </Couche>
          <Couche x={X4} y={-20} z={ZT - 60} largeur={760} hauteur={120} reflet={0}>
            <Entre a={w(159)}>
              <Boite couleur="rouge" style={{borderRadius: 60, background: '#14090A'}}>
                <Titre couleur="rouge" taille={46}>
                  THAT'S YOUR ANSWER
                </Titre>
              </Boite>
            </Entre>
          </Couche>
        </>
      )}

      {/* H. Au magasin, à voix haute */}
      {t > w(161) && (
        <>
          <Couche x={X4 - 250} z={ZH + 60} largeur={400} hauteur={640} opacity={prog(t, w(162) - 0.3, 0.4)}>
            <Veste angle={Math.sin(t * 0.9) * 0.5} />
          </Couche>
          <Couche x={X4 - 235} y={-20} z={ZH - 50} largeur={330} hauteur={140} reflet={0} opacity={prog(t, w(162) - 0.1, 0.4)}>
            <Etiquette k={0} />
          </Couche>
          <Homme
            x={X4 + 150}
            z={ZH}
            h={450}
            a={w(162) - 0.2}
            cles={[
              [0, 'debout'],
              [w(164), TIENT],
            ]}
          />
          <Couche x={X4 + 130} y={-510} z={ZH - 40} largeur={620} hauteur={200} reflet={0} opacity={prog(t, w(166), 0.2)}>
            <svg viewBox="0 0 620 200" width={620} height={200} style={{overflow: 'visible', filter: `drop-shadow(0 0 14px ${C.or}88)`, transform: `scale(${1 + 0.05 * Math.sin(prog(t, w(168), 0.5) * Math.PI)})`}}>
              <path d="M40 6 H580 Q612 6 612 38 V124 Q612 156 580 156 H350 L322 194 L300 156 H40 Q8 156 8 124 V38 Q8 6 40 6 Z" fill="#14100A" stroke={C.or} strokeWidth={6} strokeLinejoin="round" />
              <text x={310} y={70} textAnchor="middle" fontFamily='"JetBrains Mono", monospace' fontWeight={800} fontSize={50} fill={C.or}>
                ONE HUNDRED
              </text>
              <text x={310} y={126} textAnchor="middle" fontFamily='"JetBrains Mono", monospace' fontWeight={800} fontSize={50} fill={C.or}>
                AND SIXTY!
              </text>
            </svg>
          </Couche>
          {(
            [
              [-560, 300, 0, 'pointeDroite'],
              [480, 60, 0.25, 'pointeGauche'],
              [-55, 520, 0.45, 'mainsHanches'],
            ] as Array<[number, number, number, string]>
          ).map(([x, dz, d, pose]) => (
            <React.Fragment key={x}>
              <Homme x={X4 + x + (x > 0 ? 260 : -260) * (1 - prog(t, w(173) + d, 0.9))} z={ZH + dz} h={450} couleur={C.gris} a={w(173) + d} cles={[[0, 'debout'], [w(178), pose]]} />
              <Couche x={X4 + x} y={-470} z={ZH + dz} largeur={80} hauteur={110} reflet={0} opacity={prog(t, w(179) + d * 0.5, 0.2)}>
                <Titre couleur="bleu" taille={96} style={{letterSpacing: 0}}>
                  !
                </Titre>
              </Couche>
            </React.Fragment>
          ))}
        </>
      )}
    </>
  );
};

export const NewMoney06: React.FC = () => {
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
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 560, background: 'linear-gradient(180deg, rgba(5,7,11,0.85) 0%, rgba(5,7,11,0.6) 70%, rgba(5,7,11,0) 100%)'}} />
      <HookGrand lignes={HOOK} fin={FIN_HOOK} taille={70} interligne={1.1} espacement={0.03} />
      <TexteMotAMot mots={MOTS} phrases={PHRASES} fin={DUREE_NM06 + 1} />
      <BandeSon voix="voix/newmoney-06.wav" mots={MOTS} effets={EFFETS} fin={DUREE_NM06} />
    </AbsoluteFill>
  );
};

const EFFETS: Array<[number, string]> = [
  [w(19), 'pop-leger'],
  [w(49), 'pop-leger'],
  [w(72), 'pop-leger'],
  [w(76), 'pop-leger'],
  [w(91), 'pop-leger'],
  [w(102), 'clic-doux'],
  [w(119), 'clic-doux'],
  [w(145), 'clic-doux'],
];
