import '@fontsource/jetbrains-mono/800.css';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Easing, interpolate} from 'remotion';
import MOTS_JSON from '../donnees/newmoney-01-mots.json';
import {IconeNeon} from '../composants/IconeNeon';
import {Vignette} from '../composants/Scene';
import {TexteMotAMot, Mot, Phrase} from '../composants/TexteMotAMot';
import {entree, prog, sortie, useT} from '../composants/anim';
import {BandeSon} from '../composants/Sons';
import {C, W} from '../style';
import {Cadrage, Carte, EcranPlein, FondFaceCam, HookGrand, MorceauHook, Presentateur, TexteNeon} from '../newfinance/FaceCam';
import {BarreRecherche, Coureur, Enveloppe, Maison, Pastille, PieceDollar, Porte} from './Elements';

// New Money #1 — The money that already has your name on it. FACE CAMÉRA, mise en scène A (cartes latérales).
const MOTS = MOTS_JSON as Mot[];
const w = (i: number) => MOTS[i].s;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const FIN_VOIX = MOTS[MOTS.length - 1].e;
// La question finale reste écrite jusqu'à la dernière image (pas de noir), durée > 60 s.
export const DUREE_NM01 = 60.8;
const FIN_HOOK = w(12) - 0.05;

const HOOK: MorceauHook[][] = [
  [{t: '1 IN 7', c: 'or', k: 1.4}, {t: 'AMERICANS'}],
  [{t: 'HAS MONEY WAITING.'}],
  [{t: 'MOST NEVER LOOK.'}],
];

const PHRASES: Phrase[] = [
  {debut: 12, couleurs: {'12': 'rouge'}},
  {debut: 20, couleurs: {'25': 'or', '27': 'or', '28': 'or'}},
  {debut: 32, couleurs: {'34': 'or'}},
  {debut: 35, couleurs: {'36': 'or'}},
  {debut: 40, couleurs: {'41': 'or', '42': 'or'}},
  {debut: 45, couleurs: {'48': 'rouge', '49': 'rouge', '57': 'bleu'}},
  {debut: 58, couleurs: {'62': 'bleu'}},
  {debut: 64, couleurs: {'70': 'bleu'}},
  {debut: 71, couleurs: {'73': 'or', '74': 'or'}},
  {debut: 78, couleurs: {'85': 'rouge'}},
  {debut: 87, couleurs: {'89': 'bleu'}},
  {debut: 90, couleurs: {'91': 'or', '92': 'or'}},
  {debut: 99, couleurs: {'101': 'or', '102': 'or'}},
  {debut: 103, couleurs: {'108': 'or'}},
  {debut: 109, couleurs: {'114': 'or', '115': 'or', '116': 'or', '118': 'bleu'}},
  {debut: 119, couleurs: {'124': 'or', '125': 'or', '127': 'bleu'}},
  {debut: 128, couleurs: {'131': 'vert'}},
  {debut: 132, couleurs: {'137': 'rouge', '144': 'rouge'}},
  {debut: 147, couleurs: {'148': 'or'}},
  {debut: 150, couleurs: {'153': 'bleu'}},
  {debut: 154, couleurs: {'159': 'or', '160': 'or', '161': 'or'}, lignes: [5, 3]},
];

/* ---------- Cadrage : présentateur à gauche (carte à droite) ou l'inverse ---------- */
const G = -225;
const D = 225;
const CADRAGE: Cadrage[] = [
  {t: -1, s: 1},
  {t: 0, s: 1.12},
  {t: w(12) - 0.2, s: 1, x: D}, // téléphone muet
  {t: w(20) - 0.2, s: 1, x: G}, // porte US
  {t: w(29), s: 1.07, x: G},
  {t: w(32) - 0.2, s: 1, x: D}, // tiroir d'enveloppes
  {t: w(40), s: 1.07, x: D},
  {t: w(45) - 0.2, s: 0.92}, // écran entreprise
  {t: w(51) - 0.2, s: 1, x: G}, // l'État garde
  {t: w(58), s: 1.07, x: G},
  {t: w(64) - 0.2, s: 1, x: D}, // porte UK
  {t: w(71), s: 1.07, x: D},
  {t: w(78) - 0.2, s: 1, x: G}, // courriers perdus
  {t: w(87) - 0.2, s: 1, x: D}, // porte AU
  {t: w(93), s: 1.07, x: D},
  {t: w(99) - 0.2, s: 1.12}, // tonight's job
  {t: w(103) - 0.2, s: 1, x: G},
  {t: w(109) - 0.2, s: 1, x: D},
  {t: w(119) - 0.2, s: 1, x: G},
  {t: w(128) - 0.2, s: 0.92}, // écran trois portes
  {t: w(132) - 0.2, s: 1, x: D}, // carte demandée
  {t: w(144), s: 1.07, x: D},
  {t: w(147) - 0.2, s: 1},
  {t: w(154) - 0.1, s: 1.08},
  {t: FIN_VOIX + 0.5, s: 1},
];

const col: React.CSSProperties = {display: 'flex', flexDirection: 'column', alignItems: 'center'};

/** Carte « porte » d'un pays : la porte s'ouvre, puis son chiffre apparaît. */
const CartePorte: React.FC<{debut: number; fin: number; cote: 'droite' | 'gauche'; pays: string; ouvre: number; chiffre: React.ReactNode; tailleChiffre?: number; aChiffre: number; legende: string; aLegende: number; children?: React.ReactNode}> = (p) => {
  const t = useT();
  const e = entree(t, p.aChiffre, 0.4, 16);
  return (
    <Carte debut={p.debut} fin={p.fin} cote={p.cote} couleur="or" y={930} hauteur={p.children ? 560 : 505} largeur={440}>
      <div style={{...col, padding: '26px 16px', gap: 14}}>
        <Pastille taille={24}>{p.pays}</Pastille>
        <Porte ouvre={prog(t, p.ouvre, 0.9)} largeur={p.children ? 190 : 214} />
        <div style={{...e}}>
          <TexteNeon couleur="or" taille={p.tailleChiffre ?? 60} style={{whiteSpace: 'nowrap', letterSpacing: '0.03em'}}>
            {p.chiffre}
          </TexteNeon>
        </div>
        {p.children}
        <TexteNeon couleur="gris" taille={24} style={{textAlign: 'center', opacity: prog(t, p.aLegende, 0.35)}}>
          {p.legende}
        </TexteNeon>
      </div>
    </Carte>
  );
};

/** Carte « où chercher ». */
const CarteSite: React.FC<{debut: number; fin: number; cote: 'droite' | 'gauche'; pays: string; children: React.ReactNode}> = ({debut, fin, cote, pays, children}) => (
  <Carte debut={debut} fin={fin} cote={cote} couleur="bleu" y={990} hauteur={340} largeur={450}>
    <div style={{...col, padding: '30px 16px', gap: 28}}>
      <Pastille taille={26}>{pays}</Pastille>
      {children}
    </div>
  </Carte>
);

export const NewMoney01: React.FC = () => {
  const [h] = useState(() => delayRender('police'));
  useEffect(() => {
    document.fonts.load('800 35px "JetBrains Mono"').then(() => continueRender(h));
  }, [h]);
  const t = useT();
  const tampon = interpolate(t, [w(144), w(144) + 0.22], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  // Course des deux badges : ils se doublent, et l'arrivée reste indécise (à toi de répondre).
  const course = interpolate(t, [w(147), 59.5], [0.02, 0.86], {...clamp, easing: Easing.out(Easing.quad)});
  const ecart = 0.09 * Math.sin((t - w(147)) * 2.1);
  const fonduBarre = sortie(t, FIN_HOOK - 0.25, 0.25);
  const ligneX = 'missingmoney.com';

  return (
    <AbsoluteFill style={{background: '#05070B', overflow: 'hidden'}}>
      <FondFaceCam />
      <Presentateur cles={CADRAGE} src="newmoney/presentateur.mp4" />

      {/* Hook : le nom se tape dans la barre de recherche dorée */}
      {t < FIN_HOOK && (
        <div style={{position: 'absolute', left: 110, top: 1330, opacity: fonduBarre}}>
          <BarreRecherche texte="YOUR NAME" a={-0.25} d={1.5} largeur={W - 220} taille={60} />
          <div style={{margin: '18px auto 0', width: 'fit-content', padding: '6px 26px', borderRadius: 30, border: `3px solid ${C.vert}`, background: '#07110D', boxShadow: '0 0 40px rgba(0,0,0,0.8)', opacity: prog(t, w(8), 0.2)}}>
            <TexteNeon couleur="vert" taille={36}>
              MATCH FOUND
            </TexteNeon>
          </div>
        </div>
      )}

      {/* Personne ne va t'appeler */}
      <Carte debut={w(12) - 0.1} fin={w(20) - 0.15} cote="gauche" y={980} hauteur={420} largeur={410}>
        <div style={{...col, padding: '36px 20px', gap: 26}}>
          <div style={{position: 'relative', width: 210, height: 210}}>
            <IconeNeon nom="telephone" couleur={C.gris} epaisseur={4} />
            <div style={{position: 'absolute', inset: 10}}>
              <IconeNeon nom="croix" couleur="rouge" epaisseur={6} trace={prog(t, w(16), 0.4)} />
            </div>
          </div>
          <TexteNeon couleur="rouge" taille={36} style={{opacity: prog(t, w(16), 0.35)}}>
            0 CALLS
          </TexteNeon>
        </div>
      </Carte>

      {/* Porte 1 : États-Unis */}
      <CartePorte debut={w(20) - 0.1} fin={w(32) - 0.15} cote="droite" pays="UNITED STATES" ouvre={w(22)} chiffre="1 IN 7" aChiffre={w(25)} legende="HAS UNCLAIMED CASH" aLegende={w(29)}>
        <div style={{display: 'flex', gap: 6, opacity: prog(t, w(26), 0.3)}}>
          {Array.from({length: 7}).map((_, i) => (
            <div key={i} style={{width: 44, height: 44}}>
              <IconeNeon nom="personne" couleur={i === 3 && t > w(28) ? 'or' : C.gris} epaisseur={6} intensite={i === 3 && t > w(28) ? 1.2 : 0.3} />
            </div>
          ))}
        </div>
      </CartePorte>

      {/* Tiroir : trois enveloppes oubliées */}
      <Carte debut={w(32) - 0.1} fin={w(45) - 0.15} cote="gauche" couleur="blanc" y={930} hauteur={560} largeur={450}>
        <Enveloppe a={w(34) - 0.15} x={37} y={34} yTiroir={440} rot={-3} icone="billet" texte="OLD PAYCHECK" />
        <Enveloppe a={w(36) - 0.1} x={42} y={164} yTiroir={440} rot={2.5} icone="immeuble" texte="APARTMENT DEPOSIT" />
        <Enveloppe a={w(41) - 0.1} x={35} y={296} yTiroir={440} rot={-1.5} icone="banque" texte="FORGOTTEN ACCOUNT" />
        <div style={{position: 'absolute', left: 14, right: 14, bottom: 14, height: 108, borderRadius: 14, border: `4px solid ${C.blanc}`, background: '#0A0F18', boxShadow: '0 -14px 26px rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{width: 110, height: 16, borderRadius: 8, border: `4px solid ${C.blanc}`}} />
        </div>
      </Carte>

      {/* L'entreprise remet l'argent à l'État, qui le garde */}
      <Carte debut={w(51) - 0.1} fin={w(64) - 0.15} cote="droite" couleur="bleu" y={960} hauteur={480} largeur={440}>
        <div style={{position: 'relative', height: '100%'}}>
          <div style={{position: 'absolute', left: 95, top: 120, width: 250, height: 200}}>
            <IconeNeon nom="banque" couleur="bleu" epaisseur={4} carre={false} />
          </div>
          <div style={{position: 'absolute', left: 185, top: interpolate(t, [w(53), w(57)], [16, 178], {...clamp, easing: Easing.inOut(Easing.cubic)}), width: 70, height: 70, opacity: Math.min(prog(t, w(53) - 0.2, 0.3), 1 - 0.55 * prog(t, w(57), 0.4))}}>
            <PieceDollar />
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 346, ...col, gap: 14}}>
            <TexteNeon couleur="bleu" taille={36}>
              THE STATE
            </TexteNeon>
            <div style={{display: 'flex', alignItems: 'center', gap: 12, opacity: prog(t, w(62), 0.3)}}>
              <div style={{width: 40, height: 40}}>
                <IconeNeon nom="cadenas" couleur="or" epaisseur={6} />
              </div>
              <TexteNeon couleur="or" taille={28}>
                STILL HOLDING
              </TexteNeon>
            </div>
          </div>
        </div>
      </Carte>

      {/* Porte 2 : Royaume-Uni */}
      <CartePorte debut={w(64) - 0.1} fin={w(78) - 0.15} cote="gauche" pays="UNITED KINGDOM" ouvre={w(66)} chiffre="3 MILLION+" tailleChiffre={52} aChiffre={w(73)} legende="LOST PENSION POTS" aLegende={w(75)} />

      {/* Les courriers partent à l'ancienne adresse */}
      <Carte debut={w(78) - 0.1} fin={w(87) - 0.15} cote="droite" couleur="blanc" y={980} hauteur={430} largeur={440}>
        <div style={{position: 'relative', height: '100%'}}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{position: 'absolute', left: 25 + i * 135, top: 42, width: 115, height: 115, ...entree(t, [w(78), w(79) + 0.25, w(80)][i], 0.35, 16)}}>
              <Maison actuelle={i === 2} />
            </div>
          ))}
          <div style={{position: 'absolute', left: interpolate(t, [w(82), w(85)], [32, 162], {...clamp, easing: Easing.out(Easing.cubic)}), top: 205, width: 112, height: 80, opacity: prog(t, w(82), 0.3)}}>
            <IconeNeon nom="enveloppe" couleur={t > w(85) ? 'rouge' : 'blanc'} epaisseur={5} carre={false} />
          </div>
          <div style={{position: 'absolute', left: 300, top: 200, width: 90, height: 90}}>
            <IconeNeon nom="croix" couleur="rouge" epaisseur={8} trace={prog(t, w(85), 0.35)} intensite={t > w(85) ? 1 : 0} />
          </div>
          <TexteNeon couleur="rouge" taille={30} style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', opacity: prog(t, w(85), 0.35)}}>
            LETTERS STOPPED
          </TexteNeon>
        </div>
      </Carte>

      {/* Porte 3 : Australie */}
      <CartePorte
        debut={w(87) - 0.1}
        fin={w(99) - 0.15}
        cote="gauche"
        pays="AUSTRALIA"
        ouvre={w(89)}
        chiffre={`A$${Math.round(interpolate(t, [w(90), w(92) + 0.3], [1, 21], {...clamp, easing: Easing.out(Easing.cubic)}))} BILLION+`}
        tailleChiffre={46}
        aChiffre={w(90)}
        legende="LOST & UNCLAIMED SUPER"
        aLegende={w(95)}
      />

      {/* Où chercher, pays par pays */}
      <CarteSite debut={w(103) - 0.1} fin={w(109) - 0.15} cote="droite" pays="UNITED STATES">
        <BarreRecherche texte={ligneX} a={w(106)} d={1.0} largeur={414} taille={34} loupe={false} />
        <TexteNeon couleur="gris" taille={26} style={{textAlign: 'center'}}>
          SEARCH BY NAME
        </TexteNeon>
      </CarteSite>
      <CarteSite debut={w(109) - 0.1} fin={w(119) - 0.15} cote="gauche" pays="UNITED KINGDOM">
        <TexteNeon couleur="or" taille={36} style={{textAlign: 'center', opacity: prog(t, w(114), 0.35)}}>
          PENSION TRACING SERVICE
        </TexteNeon>
        <BarreRecherche texte="gov.uk" a={w(118)} d={0.5} largeur={300} taille={34} couleur="bleu" />
      </CarteSite>
      <CarteSite debut={w(119) - 0.1} fin={w(128) - 0.15} cote="droite" pays="AUSTRALIA">
        <TexteNeon couleur="or" taille={44} style={{opacity: prog(t, w(124), 0.35)}}>
          ATO ONLINE
        </TexteNeon>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, opacity: prog(t, w(126), 0.3)}}>
          <TexteNeon couleur="gris" taille={28}>
            VIA
          </TexteNeon>
          <BarreRecherche texte="myGov" a={w(127) - 0.1} d={0.45} largeur={270} taille={34} couleur="bleu" />
        </div>
      </CarteSite>

      {/* On te demande ta carte : ferme la page */}
      <Carte debut={w(132) - 0.1} fin={w(147) - 0.15} cote="gauche" couleur="rouge" y={960} hauteur={480} largeur={450}>
        <div style={{height: 52, borderBottom: `3px solid ${C.gris}66`, display: 'flex', alignItems: 'center', gap: 12, paddingLeft: 20}}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{width: 14, height: 14, borderRadius: 7, border: `3px solid ${C.gris}`}} />
          ))}
        </div>
        <div style={{...col, paddingTop: 30, gap: 24, opacity: 1 - 0.62 * tampon}}>
          <TexteNeon taille={28}>PAY TO SEE RESULT</TexteNeon>
          <div style={{width: 250, height: 160, ...entree(t, w(137) - 0.1, 0.35, 20)}}>
            <IconeNeon nom="carteBancaire" couleur={C.blanc} epaisseur={5} carre={false} />
          </div>
          <div style={{width: 330, height: 60, borderRadius: 12, border: `3px solid ${C.gris}`, display: 'flex', alignItems: 'center', paddingLeft: 20, boxSizing: 'border-box'}}>
            <TexteNeon couleur="gris" taille={26}>
              {'•••• •••• ••••'.slice(0, Math.floor(interpolate(t, [w(138), w(143)], [0, 14], clamp)))}
            </TexteNeon>
          </div>
        </div>
        {tampon > 0 && (
          <div style={{position: 'absolute', left: 25, top: 170, width: 400, boxSizing: 'border-box', padding: '18px 0', textAlign: 'center', border: `7px solid ${C.rouge}`, borderRadius: 16, background: 'rgba(20,5,6,0.88)', boxShadow: `0 0 26px ${C.rouge}77`, transform: `rotate(-9deg) scale(${1.7 - 0.7 * tampon})`, opacity: tampon}}>
            <TexteNeon couleur="rouge" taille={42} style={{lineHeight: 1.25}}>
              PAID SEARCH
              <br />= LEAVE
            </TexteNeon>
          </div>
        )}
      </Carte>

      {/* YOU contre MOM : la course reste ouverte jusqu'à la dernière image */}
      {t > w(147) - 0.1 && (
        <div style={{position: 'absolute', left: 90, top: 1290, width: W - 180, boxSizing: 'border-box', padding: '20px 34px', borderRadius: 24, border: `3px solid ${C.or}`, background: 'rgba(6,9,15,0.86)', boxShadow: `0 0 20px ${C.or}44, 0 0 60px rgba(0,0,0,0.7)`, ...entree(t, w(147) - 0.1, 0.45, 40)}}>
          <Coureur nom="YOU" k={Math.max(0, course + ecart * Math.min(1, course * 3))} couleur="or" largeur={826} />
          <div style={{opacity: 0.25 + 0.75 * prog(t, w(152), 0.3)}}>
            <Coureur nom="MOM" k={t < w(151) ? 0 : Math.max(0, (course - ecart) * prog(t, w(151), 1.2))} couleur="bleu" largeur={826} />
          </div>
        </div>
      )}

      {/* Écran entier : l'entreprise ne te trouve pas */}
      <EcranPlein debut={w(45) - 0.2} fin={w(51) - 0.05}>
        <div style={{position: 'absolute', left: 130, top: 830, width: 300, height: 420}}>
          <IconeNeon nom="immeuble" couleur={C.blanc} epaisseur={4} carre={false} />
        </div>
        <div style={{position: 'absolute', left: 690, top: 900, width: 250, height: 250, opacity: 1 - 0.75 * prog(t, w(48), 0.6)}}>
          <IconeNeon nom="personne" couleur={C.blanc} epaisseur={4} />
        </div>
        <div style={{position: 'absolute', left: 735, top: 945, width: 160, height: 160}}>
          <IconeNeon nom="croix" couleur="rouge" epaisseur={7} trace={prog(t, w(48), 0.4)} intensite={t > w(48) ? 1 : 0} />
        </div>
        <TexteNeon couleur="gris" taille={34} style={{position: 'absolute', left: 80, width: 400, top: 1290, textAlign: 'center'}}>
          COMPANY
        </TexteNeon>
        <TexteNeon couleur="rouge" taille={34} style={{position: 'absolute', left: 615, width: 400, top: 1290, textAlign: 'center', opacity: prog(t, w(48), 0.3)}}>
          NOT FOUND
        </TexteNeon>
      </EcranPlein>

      {/* Écran entier : les trois portes, gratuites */}
      <EcranPlein debut={w(128) - 0.2} fin={w(132) - 0.05}>
        <div style={{position: 'absolute', left: 60, right: 60, top: 850, display: 'flex', justifyContent: 'space-between'}}>
          {['US', 'UK', 'AUSTRALIA'].map((p, i) => (
            <div key={p} style={{...col, gap: 30, width: 310}}>
              <Porte ouvre={prog(t, w(128) - 0.1 + i * 0.14, 0.55)} largeur={290} />
              <TexteNeon taille={34}>{p}</TexteNeon>
              <div style={{opacity: prog(t, w(131) - 0.1 + i * 0.08, 0.2)}}>
                <Pastille couleur="vert" taille={36}>
                  FREE
                </Pastille>
              </div>
            </div>
          ))}
        </div>
      </EcranPlein>

      <Vignette />
      <HookGrand lignes={HOOK} fin={FIN_HOOK} taille={72} interligne={1.2} espacement={0.06} />
      <TexteMotAMot mots={MOTS} phrases={PHRASES} fin={DUREE_NM01 + 1} />
      <BandeSon voix="voix/newmoney-01.wav" mots={MOTS} effets={EFFETS} fin={DUREE_NM01} />
    </AbsoluteFill>
  );
};

const EFFETS: Array<[number, string]> = [
  [w(8), 'pop-leger'],
  [w(25), 'pop-leger'],
  [w(34), 'clic-doux'],
  [w(36), 'clic-doux'],
  [w(41), 'clic-doux'],
  [w(57), 'piece'],
  [w(73), 'pop-leger'],
  [w(92), 'piece'],
  [w(131), 'pop-leger'],
  [w(144), 'clic-doux'],
  [w(147), 'pop-leger'],
];
