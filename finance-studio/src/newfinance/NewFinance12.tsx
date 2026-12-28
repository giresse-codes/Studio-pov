import '@fontsource/jetbrains-mono/800.css';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Easing, interpolate} from 'remotion';
import MOTS_JSON from '../donnees/newfinance-12-mots.json';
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

// New Finance #12 — Le colis bloqué à 1,99 €. Format 2,5D : un colis cadenassé tombe au premier plan,
// la caméra entre dans un téléphone géant, la fausse page se fend en deux et montre l'escroc derrière.
const MOTS = MOTS_JSON as Mot[];
const w = (i: number) => MOTS[i].s;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const doux = Easing.inOut(Easing.cubic);
const FIN_VOIX = MOTS[MOTS.length - 1].e;
const FIN_SCENE = +(FIN_VOIX + 0.4).toFixed(2);
export const DUREE_NF12 = FIN_SCENE + 1.0;
const FIN_HOOK = w(21) - 0.08;

const HOOK: MorceauHook[][] = [
  [{t: '« VOTRE COLIS EST BLOQUÉ.'}],
  [{t: 'PAYEZ'}, {t: '1,99 €', c: 'or', k: 1.4}, {t: '».'}],
  [{t: 'CES DEUX EUROS PEUVENT'}],
  [{t: 'VIDER TON COMPTE.', c: 'rouge'}],
];

const PHRASES: Phrase[] = [
  {debut: 21, couleurs: {'22': 'rouge'}},
  {debut: 31, couleurs: {'32': 'bleu'}},
  {debut: 39, couleurs: {'45': 'or', '47': 'rouge'}},
  {debut: 50, couleurs: {'51': 'bleu', '57': 'rouge'}},
  {debut: 61, couleurs: {'64': 'or'}},
  {debut: 70, couleurs: {'72': 'rouge', '75': 'or', '77': 'or', '79': 'or'}},
  {debut: 82, couleurs: {'85': 'rouge', '93': 'bleu'}},
  {debut: 94},
  {debut: 100, couleurs: {'105': 'rouge', '106': 'rouge'}},
  {debut: 108, couleurs: {'108': 'vert', '109': 'vert'}},
  {debut: 110, couleurs: {'110': 'vert'}},
  {debut: 112, couleurs: {'118': 'rouge', '122': 'bleu'}},
  {debut: 123, couleurs: {'123': 'vert'}},
  {debut: 125, couleurs: {'127': 'rouge', '130': 'rouge'}},
  {debut: 131, couleurs: {'135': 'vert', '137': 'vert'}},
  {debut: 145, couleurs: {'145': 'vert'}},
  {debut: 147},
  {debut: 154, couleurs: {'155': 'rouge', '156': 'vert', '157': 'vert', '158': 'vert'}},
  {debut: 163, couleurs: {'171': 'bleu', '172': 'bleu'}},
  {debut: 173, couleurs: {'175': 'bleu'}},
  {debut: 178, couleurs: {'178': 'vert'}},
  {debut: 187},
];

/* ---------- Trajet de la caméra ---------- */
const Z_TEL = 2500;
const Z_PAGE = 4500;
const Z_APPEL = 6500;
const Z_BOUCLIERS = 8600;
const PAS = 640;
const Z_NUMERO = 10500;
const Z_FIN = 12300;
const CAMERA: CleCamera[] = [
  {t: 0, z: 0},
  {t: w(21) - 0.2, z: 60},
  {t: w(24), z: Z_TEL - 960}, // passe au-dessus du colis, vers le téléphone géant
  {t: w(47), z: Z_TEL - 880},
  {t: w(50) - 0.35, z: Z_TEL - 850},
  {t: w(54), z: Z_PAGE - 940}, // entre dans l'écran
  {t: w(82) - 0.2, z: Z_PAGE - 850},
  {t: w(85), z: Z_APPEL - 930}, // traverse la page fendue
  {t: w(107) + 0.4, z: Z_APPEL - 860},
  {t: w(109), z: Z_BOUCLIERS - 1700}, // les trois boucliers, de loin
  {t: w(110) + 0.1, z: Z_BOUCLIERS - 1650},
  {t: w(113) + 0.2, z: Z_BOUCLIERS - 920, x: -PAS},
  {t: w(123) - 0.2, z: Z_BOUCLIERS - 890, x: -PAS},
  {t: w(125) + 0.2, z: Z_BOUCLIERS - 920, x: 0},
  {t: w(145) - 0.2, z: Z_BOUCLIERS - 880, x: 0},
  {t: w(147) + 0.2, z: Z_BOUCLIERS - 920, x: PAS},
  {t: w(163) - 0.2, z: Z_BOUCLIERS - 880, x: PAS},
  {t: w(166) + 0.2, z: Z_NUMERO - 930, x: PAS},
  {t: w(178) - 0.25, z: Z_NUMERO - 850, x: PAS},
  {t: w(181) + 0.1, z: Z_FIN - 900, x: PAS},
  {t: FIN_SCENE, z: Z_FIN - 1050, x: PAS},
];

/* ---------- Objets ---------- */

const Entre: React.FC<{a: number; children: React.ReactNode; d?: number}> = ({a, children, d = 0.4}) => {
  const t = useT();
  const k = interpolate(t, [a, a + d], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return <div style={{width: '100%', height: '100%', opacity: k, transform: `translateY(${(1 - k) * 18}px)`}}>{children}</div>;
};

const Icone: React.FC<{nom: NomIcone; couleur?: string; remplissage?: number}> = (p) => <IconeNeon epaisseur={4} remplissage={0.08} {...p} carre={false} />;

const Croix: React.FC<{a: number}> = ({a}) => {
  const t = useT();
  return t < a ? null : <IconeNeon nom="croix" couleur="rouge" epaisseur={9} trace={prog(t, a, 0.4)} />;
};

const Badge: React.FC<{couleur: string; taille?: number; children: React.ReactNode}> = ({couleur, taille = 36, children}) => {
  const c = resoudre(couleur);
  return (
    <div style={{width: '100%', height: '100%', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 24, border: `4px solid ${c}`, background: 'rgba(8,12,20,0.9)', boxShadow: `0 0 20px ${c}66`}}>
      <TexteNeon couleur={couleur} taille={taille} style={{textAlign: 'center', whiteSpace: 'nowrap'}}>
        {children}
      </TexteNeon>
    </div>
  );
};

/** Le colis en gros plan : face avant, dessus en perspective, ruban adhésif. */
const Colis: React.FC = () => (
  <svg viewBox="0 0 620 560" width="100%" height="100%" style={{overflow: 'visible', filter: halo(C.blanc, 0.7)}}>
    <path d="M10 130 L90 10 H530 L610 130 Z" fill="#101826" stroke={C.blanc} strokeWidth={6} strokeLinejoin="round" />
    <rect x={10} y={130} width={600} height={422} rx={6} fill="#0B111C" stroke={C.blanc} strokeWidth={6} />
    <path d="M262 130 L278 10 H342 L358 130 V210 H262 Z" fill={C.blanc} fillOpacity={0.12} stroke={C.blanc} strokeWidth={4} strokeLinejoin="round" />
    <path d="M44 470 H150 M44 496 H120" stroke={C.gris} strokeWidth={7} strokeLinecap="round" />
  </svg>
);

/** « Ton compte » : barre qui se vide et passe au rouge. */
const BarreCompte: React.FC<{k: number}> = ({k}) => {
  const c = k > 0.35 ? C.or : C.rouge;
  return (
    <div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', gap: 20}}>
      <TexteNeon taille={30} style={{whiteSpace: 'nowrap'}}>
        TON COMPTE
      </TexteNeon>
      <div style={{flex: 1, height: 44, boxSizing: 'border-box', border: `4px solid ${c}`, borderRadius: 12, background: '#0B111C', overflow: 'hidden', boxShadow: `0 0 16px ${c}66`}}>
        <div style={{width: `${k * 100}%`, height: '100%', background: `${c}77`}} />
      </div>
    </div>
  );
};

/** Cadre de téléphone, dessiné à taille fixe (le contenu est en pixels). */
const Tel: React.FC<{couleur?: string; children?: React.ReactNode}> = ({couleur = C.blanc, children}) => (
  <div style={{position: 'relative', width: '100%', height: '100%', boxSizing: 'border-box', borderRadius: 56, border: `6px solid ${couleur}`, background: '#080D16', boxShadow: `0 0 26px ${couleur}55`}}>
    <div style={{position: 'absolute', left: '36%', right: '36%', top: 22, height: 10, borderRadius: 5, background: C.gris, opacity: 0.6}} />
    {children}
  </div>
);

/** Le faux SMS du transporteur ; `clic` (0 → 1) allume le lien en rouge. */
const FauxSMS: React.FC<{clic?: number}> = ({clic = 0}) => (
  <div style={{border: `4px solid ${C.bleu}`, borderRadius: '30px 30px 30px 6px', background: `${C.bleu}14`, padding: '30px 32px', boxShadow: `0 0 18px ${C.bleu}44`}}>
    <TexteNeon taille={34}>VOTRE COLIS EST BLOQUÉ.</TexteNeon>
    <TexteNeon taille={34} style={{marginTop: 14}}>
      FRAIS :
    </TexteNeon>
    <TexteNeon couleur="or" taille={76} style={{marginTop: 4, whiteSpace: 'nowrap'}}>
      1,99 €
    </TexteNeon>
    <div style={{marginTop: 18, display: 'inline-block', borderBottom: `4px solid ${clic > 0.5 ? C.rouge : C.bleu}`, padding: '4px 6px', background: clic > 0.5 ? `${C.rouge}33` : 'transparent'}}>
      <TexteNeon couleur={clic > 0.5 ? 'rouge' : 'bleu'} taille={30} style={{whiteSpace: 'nowrap'}}>
        PAYER ICI
      </TexteNeon>
    </div>
  </div>
);

/** La fausse page de paiement (640 x 760). */
const Page: React.FC<{saisie: number}> = ({saisie}) => {
  const champ = (label: string, valeur: string, a: number, large = true) => (
    <div style={{width: large ? '100%' : 'calc(50% - 12px)'}}>
      <TexteNeon couleur="gris" taille={22}>
        {label}
      </TexteNeon>
      <div style={{marginTop: 8, height: 72, boxSizing: 'border-box', border: `4px solid ${C.blanc}`, borderRadius: 12, display: 'flex', alignItems: 'center', paddingLeft: 22}}>
        <TexteNeon taille={32} style={{whiteSpace: 'nowrap', opacity: saisie > a ? 1 : 0}}>
          {valeur.slice(0, Math.max(1, Math.ceil(valeur.length * Math.min(1, (saisie - a) / 0.25))))}
        </TexteNeon>
      </div>
    </div>
  );
  return (
    <div style={{width: 640, height: 760, boxSizing: 'border-box', borderRadius: 26, border: `5px solid ${C.bleu}`, background: '#080D16', overflow: 'hidden'}}>
      <div style={{height: 92, borderBottom: `4px solid ${C.bleu}`, background: `${C.bleu}1c`, display: 'flex', alignItems: 'center', gap: 18, paddingLeft: 30}}>
        <div style={{width: 46, height: 50}}>
          <Icone nom="cadenas" couleur="bleu" />
        </div>
        <TexteNeon couleur="bleu" taille={32}>
          TRANSPORTEUR
        </TexteNeon>
      </div>
      <div style={{padding: '30px 40px', display: 'flex', flexWrap: 'wrap', gap: 24}}>
        <div style={{width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <TexteNeon taille={34}>À PAYER</TexteNeon>
          <TexteNeon couleur="or" taille={58}>
            1,99 €
          </TexteNeon>
        </div>
        {champ('NUMÉRO DE CARTE', '•••• •••• •••• ••••', 0)}
        {champ('DATE', '•• / ••', 0.35, false)}
        {champ('CODE AU DOS', '•••', 0.6, false)}
        <div style={{width: '100%', height: 84, borderRadius: 16, background: `${C.bleu}44`, border: `4px solid ${C.bleu}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <TexteNeon taille={34}>PAYER</TexteNeon>
        </div>
      </div>
    </div>
  );
};

/** Bord de la fente (en % de la page), partagé par les deux moitiés. */
const FENTE: Array<[number, number]> = [[55, 0], [47, 16], [57, 32], [44, 50], [56, 66], [46, 82], [53, 100]];
const moitie = (gauche: boolean) => {
  const bord = FENTE.map(([x, y]) => `${x}% ${y}%`);
  return `polygon(${gauche ? '-10% -10%' : '110% -10%'}, ${bord.join(', ')}, ${gauche ? '-10% 110%' : '110% 110%'})`;
};

/** Silhouette de l'escroc : capuche sombre, contour rouge, deux yeux. */
const Escroc: React.FC<{couleur?: string}> = ({couleur = C.rouge}) => (
  <svg viewBox="0 0 420 640" width="100%" height="100%" style={{overflow: 'visible', filter: halo(couleur, 0.8)}}>
    <path d="M10 634 C10 440 60 350 130 316 C70 200 110 20 210 20 C310 20 350 200 290 316 C360 350 410 440 410 634 Z" fill="#07090F" stroke={couleur} strokeWidth={6} strokeLinejoin="round" />
    <path d="M140 250 C120 150 160 84 210 84 C260 84 300 150 280 250 C262 300 158 300 140 250 Z" fill="#030406" stroke={couleur} strokeWidth={4} strokeOpacity={0.6} />
    <path d="M172 188 L200 198 M248 188 L220 198" stroke={couleur} strokeWidth={9} strokeLinecap="round" />
  </svg>
);

/** Bouclier d'un réflexe ; `k` = 0 éteint, 1 allumé en vert avec sa coche. */
const Bouclier: React.FC<{k: number; n: number}> = ({k, n}) => {
  const c = k > 0.05 ? C.vert : C.gris;
  return (
    <svg viewBox="0 0 300 350" width="100%" height="100%" style={{overflow: 'visible', filter: halo(c, 0.4 + 0.8 * k)}}>
      <path d="M150 8 L286 56 V170 C286 260 226 316 150 344 C74 316 14 260 14 170 V56 Z" fill={c} fillOpacity={0.06 + 0.14 * k} stroke={c} strokeWidth={8} strokeLinejoin="round" />
      <text x={150} y={218} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={800} fontSize={150} fill={c}>
        {n}
      </text>
    </svg>
  );
};

/* ---------- Monde ---------- */

const Monde: React.FC = () => {
  const t = useT();
  // 1. le colis tombe et rebondit doucement
  const yColis = t < 0.42
    ? interpolate(t, [0, 0.42], [-235, 0], {...clamp, easing: Easing.in(Easing.quad)})
    : t < 0.86
      ? -70 * Math.sin(((t - 0.42) / 0.44) * Math.PI)
      : t < 1.14
        ? -20 * Math.sin(((t - 0.86) / 0.28) * Math.PI)
        : 0;
  const tremble = [w(4), w(18)].reduce((s, a) => s + (t >= a && t < a + 0.5 ? Math.sin((t - a) * 55) * 8 * (1 - (t - a) / 0.5) : 0), 0);
  const scene1 = 1 - prog(t, w(21) - 0.3, 0.35);
  // l'écran s'efface pendant l'entrée, avant de passer derrière le texte
  const scene2 = 1 - prog(t, w(50) - 0.5, 0.4);
  const clic = prog(t, w(47), 0.2);
  // 3. la page se fend
  const fente = interpolate(t, [w(70), w(73)], [0, 1], {...clamp, easing: doux});
  const scene3 = 1 - prog(t, w(82) - 0.1, 0.4);
  // 4. le faux conseiller
  const scene4 = 1 - prog(t, w(107) + 0.35, 0.4);
  const vol = prog(t, w(104), 0.4);
  const sonne = t > w(83) && t < w(94) ? Math.sin(t * 60) * 5 : 0;
  // 5. boucliers
  const boucliers = prog(t, w(107) + 0.4, 0.5) * (1 - prog(t, w(163), 0.4));
  const suivi = prog(t, w(131), 0.35);
  // 6. transfert au 33 700
  const envoi = interpolate(t, [w(166), w(171)], [0, 1], {...clamp, easing: doux});
  const scene6 = 1 - prog(t, w(178) - 0.1, 0.35);
  return (
    <>
      {/* 1. Le colis cadenassé, en gros plan */}
      <Couche x={tremble} y={yColis} z={760} largeur={620} hauteur={560} reflet={0.25} opacity={scene1}>
        <Colis />
      </Couche>
      <Couche x={tremble} y={yColis - 95} z={755} largeur={200} hauteur={230} reflet={0} opacity={scene1}>
        <Icone nom="cadenas" couleur="rouge" remplissage={0.25} />
      </Couche>
      <Couche x={215 + tremble} y={yColis - 30} z={750} largeur={250} hauteur={96} reflet={0} opacity={scene1}>
        <Entre a={w(6)} d={0.25}>
          <Badge couleur="or" taille={46}>
            1,99 €
          </Badge>
        </Entre>
      </Couche>
      <Couche x={0} y={-640} z={760} largeur={620} hauteur={60} reflet={0} opacity={1 - prog(t, w(21) - 0.35, 0.3)}>
        <Entre a={w(14)}>
          <BarreCompte k={interpolate(t, [w(17), w(20) + 0.3], [1, 0.04], {...clamp, easing: doux})} />
        </Entre>
      </Couche>
      <Particules n={26} z0={100} z1={2300} x0={-700} x1={700} graine="colis" opacite={0.4} />

      {/* 2. Le téléphone géant, et la même arnaque partout derrière */}
      {[-1, 1].map((c) =>
        [0, 1].map((i) => (
          <Couche key={`${c}${i}`} x={c * (560 + i * 250)} z={Z_TEL + 500 + i * 420} largeur={250} hauteur={470} opacity={scene2 * prog(t, w(24) + i * 0.25, 0.4)}>
            <Tel couleur={C.gris}>
              <div style={{position: 'absolute', left: 60, right: 60, top: 150, height: 120}}>
                <Icone nom="alerte" couleur="rouge" />
              </div>
            </Tel>
          </Couche>
        )),
      )}
      <Couche x={0} z={Z_TEL} largeur={600} hauteur={900} opacity={scene2 * prog(t, w(21) - 0.1, 0.4)}>
        <Tel>
          <div style={{position: 'absolute', left: 36, right: 36, top: 70, display: 'flex', alignItems: 'center', gap: 18, borderBottom: `3px solid ${C.gris}55`, paddingBottom: 20}}>
            <div style={{width: 70, height: 64}}>
              <Icone nom="carton" couleur="bleu" />
            </div>
            <TexteNeon couleur="bleu" taille={30}>
              TRANSPORTEUR
            </TexteNeon>
          </div>
          <div style={{position: 'absolute', left: 36, right: 50, top: 210}}>
            <Entre a={w(24)}>
              <FauxSMS clic={clic} />
            </Entre>
          </div>
          <div style={{position: 'absolute', left: 60, right: 60, bottom: 70, height: 96}}>
            <Entre a={w(33)}>
              <Badge couleur="rouge" taille={34}>
                {t < w(37) ? 'VRAI SMS ?' : 'IMITATION'}
              </Badge>
            </Entre>
          </div>
        </Tel>
      </Couche>
      {/* le doigt qui clique sans réfléchir */}
      <Couche x={-105 + 60 * (1 - prog(t, w(46), 0.4))} y={-310 + 80 * (1 - prog(t, w(46), 0.4))} z={Z_TEL - 10} largeur={90} hauteur={90} reflet={0} opacity={scene2 * prog(t, w(46), 0.25)}>
        <div style={{width: '100%', height: '100%', boxSizing: 'border-box', borderRadius: '50%', border: `6px solid ${C.blanc}`, background: `${C.blanc}22`, transform: `scale(${1 - 0.3 * Math.sin(Math.min(1, prog(t, w(47), 0.35)) * Math.PI)})`, boxShadow: `0 0 18px ${C.blanc}88`}} />
      </Couche>

      {/* 3. La fausse page se fend : l'escroc est derrière */}
      <Couche x={0} z={Z_PAGE + 120} largeur={420} hauteur={640} opacity={scene3 * prog(t, w(70), 0.3)}>
        <Escroc />
      </Couche>
      {[true, false].map((g) => (
        <Couche key={String(g)} x={(g ? -1 : 1) * 205 * fente} z={Z_PAGE} largeur={640} hauteur={760} opacity={scene3 * (1 - 0.35 * fente)}>
          <Entre a={w(50) - 0.3}>
            <div style={{clipPath: fente > 0 ? moitie(g) : g ? undefined : 'inset(0 0 0 100%)', transform: `rotate(${(g ? -1 : 1) * 5 * fente}deg)`, transformOrigin: '50% 100%'}}>
              <Page saisie={interpolate(t, [w(62), w(69) + 0.3], [0, 1], clamp)} />
            </div>
          </Entre>
        </Couche>
      ))}
      <Couche x={210} y={-775} z={Z_PAGE - 20} largeur={300} hauteur={84} reflet={0} opacity={scene3 * (1 - prog(t, w(70), 0.3))}>
        <Entre a={w(57)}>
          <Badge couleur="rouge" taille={36}>
            FAUX SITE
          </Badge>
        </Entre>
      </Couche>
      {(
        [
          ['NUMÉRO', 75, -260, -275],
          ['DATE', 77, 260, -170],
          ['CODE', 79, -200, -65],
        ] as Array<[string, number, number, number]>
      ).map(([l, m, x, y]) => {
        const k = interpolate(t, [w(m) - 0.1, w(m) + 0.45], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
        return (
          <Couche key={l} x={x * (1 - k)} y={y} z={Z_PAGE - 30} largeur={260} hauteur={84} reflet={0} opacity={scene3 * k}>
            <Badge couleur="or" taille={38}>
              {l}
            </Badge>
          </Couche>
        );
      })}

      {/* 4. Il rappelle en se faisant passer pour ta banque */}
      <Couche x={225} z={Z_APPEL + 260} largeur={440} hauteur={760} opacity={scene4 * (0.25 + 0.75 * vol) * prog(t, w(89), 0.4)}>
        <Escroc couleur={vol > 0.5 ? C.rouge : C.gris} />
      </Couche>
      <Couche x={-150 + sonne} z={Z_APPEL} largeur={400} hauteur={690} opacity={scene4 * prog(t, w(83) - 0.2, 0.35)}>
        <Tel>
          <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center'}}>
            <TexteNeon couleur="gris" taille={28}>
              APPEL ENTRANT
            </TexteNeon>
          </div>
          <div style={{position: 'absolute', left: 105, right: 105, top: 150, height: 160}}>
            <Icone nom="banque" couleur={vol > 0.5 ? 'gris' : 'bleu'} />
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 345, textAlign: 'center'}}>
            <TexteNeon couleur={vol > 0.5 ? 'gris' : 'bleu'} taille={42}>
              TA BANQUE
            </TexteNeon>
            <div style={{position: 'absolute', left: 50, width: 290 * vol, top: 22, height: 8, borderRadius: 4, background: C.rouge, boxShadow: `0 0 12px ${C.rouge}`}} />
          </div>
          <div style={{position: 'absolute', left: 60, right: 60, bottom: 70, display: 'flex', justifyContent: 'space-between'}}>
            {[C.rouge, C.vert].map((c) => (
              <div key={c} style={{width: 100, height: 100, boxSizing: 'border-box', borderRadius: '50%', border: `5px solid ${c}`, background: `${c}22`}} />
            ))}
          </div>
        </Tel>
      </Couche>
      <Couche x={130} y={-720} z={Z_APPEL - 30} largeur={580} hauteur={92} reflet={0} opacity={scene4 * (1 - prog(t, w(103), 0.3))}>
        <Entre a={w(96)}>
          <Badge couleur="blanc" taille={34}>
            « BLOQUER LA FRAUDE »
          </Badge>
        </Entre>
      </Couche>
      <Couche x={150} y={-720} z={Z_APPEL - 30} largeur={390} hauteur={100} reflet={0} opacity={scene4}>
        <Entre a={w(105)} d={0.25}>
          <Badge couleur="rouge" taille={46}>
            LE VRAI VOL
          </Badge>
        </Entre>
      </Couche>

      {/* 5. Trois réflexes, trois boucliers */}
      {[110, 123, 145].map((m, i) => (
        <Couche key={i} x={(i - 1) * PAS} z={Z_BOUCLIERS} largeur={320} hauteur={375} opacity={boucliers}>
          <Bouclier k={prog(t, w(m), 0.4)} n={i + 1} />
        </Couche>
      ))}
      {/* 1 : jamais payer par SMS */}
      <Couche x={-PAS} y={-480} z={Z_BOUCLIERS} largeur={440} hauteur={260} reflet={0} opacity={boucliers}>
        <Entre a={w(113)}>
          <div style={{width: '100%', height: '100%', boxSizing: 'border-box', border: `4px solid ${C.bleu}`, borderRadius: '30px 30px 30px 6px', background: '#0A111C', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10}}>
            <TexteNeon couleur="bleu" taille={34}>
              SMS
            </TexteNeon>
            <TexteNeon couleur="or" taille={58}>
              À PAYER
            </TexteNeon>
          </div>
        </Entre>
      </Couche>
      <Couche x={-PAS} y={-480} z={Z_BOUCLIERS - 10} largeur={290} hauteur={260} reflet={0} opacity={boucliers}>
        <Croix a={w(118)} />
      </Couche>
      {/* 2 : pas le lien, l'appli officielle */}
      <Couche x={0} y={-540} z={Z_BOUCLIERS} largeur={440} hauteur={110} reflet={0} opacity={boucliers * (1 - suivi)}>
        <Entre a={w(125)}>
          <Badge couleur="bleu" taille={48}>
            <span style={{textDecoration: 'underline'}}>PAYER ICI</span>
          </Badge>
        </Entre>
      </Couche>
      <Couche x={0} y={-490} z={Z_BOUCLIERS - 10} largeur={230} hauteur={210} reflet={0} opacity={boucliers * (1 - suivi)}>
        <Croix a={w(127)} />
      </Couche>
      <Couche x={0} y={-430} z={Z_BOUCLIERS} largeur={520} hauteur={320} reflet={0} opacity={boucliers * suivi}>
        <div style={{width: '100%', height: '100%', boxSizing: 'border-box', border: `5px solid ${C.vert}`, borderRadius: 34, background: '#08110D', boxShadow: `0 0 22px ${C.vert}55`, padding: '30px 34px'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
            <div style={{width: 96, height: 88}}>
              <Icone nom="carton" couleur="vert" />
            </div>
            <TexteNeon couleur="vert" taille={34}>
              SITE OU APPLI
              <br />
              OFFICIELS
            </TexteNeon>
          </div>
          <div style={{marginTop: 30, height: 90, boxSizing: 'border-box', border: `4px solid ${C.blanc}`, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: prog(t, w(142) - 0.1, 0.3)}}>
            <TexteNeon taille={34}>N° DE SUIVI</TexteNeon>
          </div>
        </div>
      </Couche>
      {/* 3 : opposition */}
      <Couche x={PAS} y={-460} z={Z_BOUCLIERS} largeur={400} hauteur={260} reflet={0} opacity={boucliers}>
        <Entre a={w(147)}>
          <Icone nom="carteBancaire" couleur={t > w(155) ? 'gris' : 'or'} />
        </Entre>
      </Couche>
      <Couche x={PAS} y={-465} z={Z_BOUCLIERS - 10} largeur={260} hauteur={250} reflet={0} opacity={boucliers}>
        <Croix a={w(155)} />
      </Couche>
      <Couche x={PAS} y={-755} z={Z_BOUCLIERS - 10} largeur={420} hauteur={96} reflet={0} opacity={boucliers}>
        <Entre a={w(155) + 0.1}>
          <Badge couleur="rouge" taille={46}>
            OPPOSITION
          </Badge>
        </Entre>
      </Couche>

      {/* 6. Transférer le SMS au 33 700 */}
      <Couche x={PAS} z={Z_NUMERO} largeur={420} hauteur={560} opacity={scene6 * prog(t, w(164), 0.4)}>
        <Tel couleur={C.bleu}>
          <div style={{position: 'absolute', left: 90, right: 90, top: 190, height: 210, opacity: prog(t, w(171) - 0.1, 0.3)}}>
            <Icone nom="bouclier" couleur="bleu" />
          </div>
        </Tel>
      </Couche>
      <Couche x={PAS - 400 + 400 * envoi} y={-250 - 160 * Math.sin(envoi * Math.PI)} z={Z_NUMERO - 40} largeur={300} hauteur={150} reflet={0} opacity={scene6 * prog(t, w(165), 0.3) * interpolate(envoi, [0.8, 1], [1, 0], clamp)}>
        <div style={{width: '100%', height: '100%', transform: `scale(${1 - 0.45 * envoi})`}}>
          <Badge couleur="rouge" taille={38}>
            FAUX SMS
          </Badge>
        </div>
      </Couche>
      <Couche x={PAS} y={-610} z={Z_NUMERO} largeur={800} hauteur={200} reflet={0} opacity={scene6}>
        <Entre a={w(171) - 0.05} d={0.25}>
          <TexteNeon couleur="bleu" taille={170} style={{textAlign: 'center', whiteSpace: 'nowrap', lineHeight: 1.1}}>
            33 700
          </TexteNeon>
        </Entre>
      </Couche>

      {/* 7. Tous ceux qui commandent en ligne : tout le monde */}
      {(
        [
          [0, 0, 178],
          [-300, 260, 181],
          [300, 300, 181],
          [-640, 700, 187],
          [-160, 780, 187],
          [250, 820, 188],
          [690, 720, 188],
        ] as Array<[number, number, number]>
      ).map(([x, dz, m], i) => (
        <React.Fragment key={i}>
          <Couche x={PAS + x} z={Z_FIN + dz} largeur={300} hauteur={400}>
            <Entre a={w(m) - 0.1 + (i % 3) * 0.12}>
              <Bonhomme cles={[[0, 'debout']]} couleur={i === 0 ? C.blanc : C.gris} />
            </Entre>
          </Couche>
          <Couche x={PAS + x + 95} z={Z_FIN + dz - 15} largeur={120} hauteur={105}>
            <Entre a={w(m) + 0.05 + (i % 3) * 0.12}>
              <Icone nom="carton" couleur="or" />
            </Entre>
          </Couche>
        </React.Fragment>
      ))}
    </>
  );
};

export const NewFinance12: React.FC = () => {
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
      <HookGrand lignes={HOOK} fin={FIN_HOOK} taille={64} interligne={1.1} espacement={0.02} />
      <TexteMotAMot mots={MOTS} phrases={PHRASES} fin={FIN_SCENE} />
      <MentionChiffres fin={FIN_SCENE} />
      <FonduNoir coupes={[]} finNoir={FIN_SCENE} ouverture={false} />
      <BandeSon voix="voix/newfinance-12.wav" mots={MOTS} effets={EFFETS} fin={FIN_VOIX + 1} />
    </AbsoluteFill>
  );
};

const EFFETS: Array<[number, string]> = [
  [0.42, 'clic-doux'],
  [w(6), 'piece'],
  [w(47), 'clic-doux'],
  [w(70), 'clic-doux'],
  [w(110), 'pop-leger'],
  [w(123), 'pop-leger'],
  [w(145), 'pop-leger'],
  [w(171), 'pop-leger'],
];
