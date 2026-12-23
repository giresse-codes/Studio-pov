import '@fontsource/jetbrains-mono/800.css';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Easing, interpolate} from 'remotion';
import MOTS_JSON from '../donnees/newfinance-08-mots.json';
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

// New Finance #8 — Le fichage Banque de France (FICP). Format 2,5D : un tampon rouge frappe un dossier,
// la caméra recule dans un couloir d'armoires, puis glisse et avance d'une idée à l'autre.
const MOTS = MOTS_JSON as Mot[];
const w = (i: number) => MOTS[i].s;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const FIN_VOIX = MOTS[MOTS.length - 1].e;
const FIN_SCENE = +(FIN_VOIX + 0.4).toFixed(2);
export const DUREE_NF08 = FIN_SCENE + 1.0;
const FIN_HOOK = w(16) - 0.08;

const HOOK: MorceauHook[][] = [
  [{t: 'UN SEUL', c: 'or', k: 1.4}, {t: 'CRÉDIT'}],
  [{t: 'MAL REMBOURSÉ.'}],
  [{t: 'ET PLUS'}, {t: 'AUCUNE', c: 'rouge'}],
  [{t: 'BANQUE NE TE PRÊTE.'}],
];

const PHRASES: Phrase[] = [
  {debut: 16, couleurs: {'23': 'bleu', '24': 'bleu', '25': 'bleu', '28': 'rouge'}},
  {debut: 29, couleurs: {'37': 'rouge'}},
  {debut: 43, couleurs: {'47': 'rouge'}},
  {debut: 48, couleurs: {'55': 'rouge'}},
  {debut: 56, couleurs: {'58': 'bleu'}},
  {debut: 65, couleurs: {'75': 'rouge'}},
  {debut: 77},
  {debut: 81, couleurs: {'87': 'rouge'}},
  {debut: 88, couleurs: {'93': 'or', '94': 'or'}},
  {debut: 95, couleurs: {'101': 'vert', '102': 'vert'}},
  {debut: 103, couleurs: {'108': 'vert', '114': 'vert'}},
  {debut: 117, couleurs: {'121': 'bleu'}},
  {debut: 129, couleurs: {'132': 'vert', '136': 'bleu', '137': 'bleu', '138': 'bleu'}},
  {debut: 144, couleurs: {'151': 'rouge'}},
  {debut: 152, couleurs: {'155': 'vert', '158': 'rouge'}},
  {debut: 159, couleurs: {'160': 'vert', '164': 'vert'}},
  {debut: 168},
  {debut: 173, couleurs: {'173': 'or'}},
  {debut: 176, couleurs: {'179': 'rouge', '180': 'rouge'}},
];

/* ---------- Trajet de la caméra ---------- */
const X2 = 2000; // portes, sablier, fichier
const X3 = 3500; // consultation, téléphone, fin
const Z_PORTES = 900;
const Z_SABLIER = 2700;
const Z_FICHIER = 4500;
const Z_TEL = 6300;
const Z_FIN = 8000;
const CAMERA: CleCamera[] = [
  {t: 0, z: 0},
  {t: w(16) - 0.3, z: 60},
  {t: w(28), z: -1250}, // recule dans le couloir d'armoires
  {t: w(56) - 0.3, z: -1150},
  {t: w(61), z: Z_PORTES - 940, x: X2}, // glisse vers les portes
  {t: w(87) + 0.1, z: Z_PORTES - 880, x: X2},
  {t: w(92), z: Z_SABLIER - 900, x: X2}, // traverse les portes
  {t: w(95) - 0.2, z: Z_SABLIER - 860, x: X2},
  {t: w(101), z: Z_FICHIER - 900, x: X2}, // traverse le sablier
  {t: w(117) - 0.3, z: Z_FICHIER - 840, x: X2},
  {t: w(123) + 0.3, z: Z_FICHIER - 900, x: X3}, // glisse vers la consultation
  {t: w(144) - 0.3, z: Z_FICHIER - 850, x: X3},
  {t: w(148), z: Z_TEL - 900, x: X3},
  {t: w(173) - 0.3, z: Z_TEL - 840, x: X3},
  {t: w(175) + 0.2, z: Z_FIN - 880, x: X3},
  {t: FIN_SCENE, z: Z_FIN - 960, x: X3},
];

/* ---------- Objets ---------- */

const Entre: React.FC<{a: number; children: React.ReactNode; d?: number}> = ({a, children, d = 0.45}) => {
  const t = useT();
  const k = interpolate(t, [a, a + d], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return <div style={{width: '100%', height: '100%', opacity: k, transform: `translateY(${(1 - k) * 18}px)`}}>{children}</div>;
};

const Icone: React.FC<{nom: NomIcone; couleur?: string; remplissage?: number; intensite?: number}> = (p) => (
  <IconeNeon epaisseur={4} remplissage={0.08} {...p} carre={false} />
);

const Badge: React.FC<{couleur: string; taille?: number; barre?: number; children: React.ReactNode}> = ({couleur, taille = 36, barre = 0, children}) => {
  const c = resoudre(couleur);
  return (
    <div style={{position: 'relative', width: '100%', height: '100%', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 24, border: `4px solid ${c}`, background: 'rgba(8,12,20,0.88)', boxShadow: `0 0 20px ${c}66`}}>
      <TexteNeon couleur={couleur} taille={taille} style={{textAlign: 'center', whiteSpace: 'nowrap'}}>
        {children}
      </TexteNeon>
      {barre > 0 && <div style={{position: 'absolute', left: '8%', width: `${84 * barre}%`, top: '50%', height: 6, marginTop: -3, borderRadius: 3, background: C.rouge, boxShadow: `0 0 10px ${C.rouge}`}} />}
    </div>
  );
};

/** Chemise cartonnée de face ; `marque` (0 → 1) fait apparaître l'empreinte rouge du tampon. */
const DossierCredit: React.FC<{marque: number}> = ({marque}) => (
  <svg viewBox="0 0 420 340" width="100%" height="100%" style={{overflow: 'visible', filter: halo(C.blanc, 0.6)}}>
    <path d="M10 40 V326 H410 V62 H196 L168 30 H20 Z" fill="#0B111C" stroke={C.blanc} strokeWidth={5} strokeLinejoin="round" />
    <text x={36} y={110} fontFamily="JetBrains Mono" fontWeight={800} fontSize={28} letterSpacing="3" fill={C.blanc}>
      DOSSIER CRÉDIT
    </text>
    <path d="M36 280 H250 M36 302 H190" stroke={C.gris} strokeWidth={5} strokeLinecap="round" strokeOpacity={0.6} />
    <g transform="translate(220 195) rotate(-9)" opacity={marque} style={{filter: halo(C.rouge, 0.8)}}>
      <rect x={-125} y={-44} width={250} height={88} rx={12} fill={C.rouge} fillOpacity={0.14} stroke={C.rouge} strokeWidth={7} />
      <text x={0} y={20} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={800} fontSize={56} letterSpacing="5" fill={C.rouge}>
        FICHÉ
      </text>
    </g>
  </svg>
);

/** Le tampon : poignée ronde, tige, bloc encreur rouge. */
const Tampon: React.FC = () => (
  <svg viewBox="0 0 260 260" width="100%" height="100%" style={{overflow: 'visible', filter: halo(C.rouge, 0.9)}}>
    <g fill="#1A0B0D" stroke={C.rouge} strokeWidth={6} strokeLinejoin="round">
      <circle cx={130} cy={44} r={38} />
      <path d="M112 78 L104 160 H156 L148 78 Z" />
      <rect x={26} y={160} width={208} height={52} rx={12} />
      <rect x={14} y={212} width={232} height={28} rx={6} fill={C.rouge} fillOpacity={0.55} />
    </g>
  </svg>
);

/** Armoire à tiroirs du couloir. */
const Armoire: React.FC = () => (
  <svg viewBox="0 0 260 560" width="100%" height="100%" style={{overflow: 'visible'}}>
    <rect x={4} y={4} width={252} height={552} rx={10} fill="#080D16" stroke={C.gris} strokeWidth={4} strokeOpacity={0.75} />
    {[0, 1, 2, 3].map((i) => (
      <g key={i} stroke={C.gris} strokeWidth={3} fill="none" strokeOpacity={0.6}>
        <rect x={22} y={22 + i * 133} width={216} height={116} rx={6} />
        <rect x={86} y={44 + i * 133} width={88} height={28} rx={4} />
        <path d={`M104 ${104 + i * 133} H156`} strokeWidth={6} strokeLinecap="round" />
      </g>
    ))}
  </svg>
);

/** Porte de banque ; `f` = 0 ouverte (lumière bleue), 1 = fermée (rouge). */
const Porte: React.FC<{f: number; label: string; icone: NomIcone}> = ({f, label, icone}) => {
  const c = f > 0.9 ? C.rouge : C.bleu;
  return (
    <div style={{position: 'relative', width: '100%', height: '100%'}}>
      <div style={{position: 'absolute', inset: 0, boxSizing: 'border-box', border: `5px solid ${c}`, borderRadius: '14px 14px 0 0', background: `${C.bleu}${f > 0.9 ? '08' : '26'}`, boxShadow: `0 0 20px ${c}66`}} />
      <div style={{position: 'absolute', left: 45, right: 45, top: 70, height: 150, opacity: 1 - f}}>
        <Icone nom={icone} couleur="bleu" />
      </div>
      {/* le battant tourne autour de son bord gauche */}
      <div style={{position: 'absolute', left: 5, top: 5, bottom: 0, right: 5, transform: `scaleX(${0.14 + 0.86 * f})`, transformOrigin: '0 50%', background: '#0B0F18', border: `4px solid ${c}`, boxSizing: 'border-box', borderRadius: '9px 9px 0 0'}}>
        <div style={{position: 'absolute', right: 18, top: '54%', width: 20, height: 20, borderRadius: '50%', background: c}} />
      </div>
      <div style={{position: 'absolute', left: 60, right: 60, top: 90, height: 130, opacity: interpolate(f, [0.9, 1], [0, 1], clamp)}}>
        <Icone nom="cadenas" couleur="rouge" />
      </div>
      <div style={{position: 'absolute', left: -20, right: -20, bottom: 40, textAlign: 'center'}}>
        <TexteNeon couleur={f > 0.9 ? 'rouge' : 'blanc'} taille={28}>
          {label}
        </TexteNeon>
      </div>
    </div>
  );
};

const Sablier: React.FC<{k: number; couleur: string}> = ({k, couleur}) => (
  <svg viewBox="0 0 200 300" width="100%" height="100%" style={{overflow: 'visible', filter: halo(couleur, 0.8)}}>
    <path d="M24 10 H176 M24 290 H176" stroke={couleur} strokeWidth={10} strokeLinecap="round" />
    <path d="M42 14 C42 96 92 118 96 150 C92 182 42 204 42 286 H158 C158 204 108 182 104 150 C108 118 158 96 158 14 Z" fill={couleur} fillOpacity={0.05} stroke={couleur} strokeWidth={6} strokeLinejoin="round" />
    <path d={`M${54 + 34 * k} ${50 + 74 * k} H${146 - 34 * k} L100 142 Z`} fill={couleur} fillOpacity={0.6} />
    <path d={`M100 ${276 - 74 * k} L${60 - 4 * k} 278 H${140 + 4 * k} Z`} fill={couleur} fillOpacity={0.6} />
    {k < 1 && <path d="M100 146 V274" stroke={couleur} strokeWidth={4} strokeDasharray="6 8" strokeDashoffset={-k * 400} />}
  </svg>
);

/** Page du fichier : lignes grises et « TON NOM », qui s'efface une fois tout remboursé. */
const PageFichier: React.FC<{efface: number; rembourse: number}> = ({efface, rembourse}) => (
  <div style={{width: '100%', height: '100%', boxSizing: 'border-box', borderRadius: 18, border: `4px solid ${C.blanc}99`, background: 'rgba(7,10,17,0.94)', boxShadow: `0 0 20px ${C.blanc}33`, padding: '30px 40px'}}>
    <div style={{display: 'flex', justifyContent: 'space-between', borderBottom: `3px solid ${C.gris}55`, paddingBottom: 18}}>
      <TexteNeon couleur="gris" taille={34}>
        FICHIER FICP
      </TexteNeon>
    </div>
    {[0.7, 0.55, -1, 0.8, 0.6].map((l, i) =>
      l > 0 ? (
        <div key={i} style={{height: 78, display: 'flex', alignItems: 'center'}}>
          <div style={{width: `${l * 100}%`, height: 14, borderRadius: 7, background: C.gris, opacity: 0.35}} />
        </div>
      ) : (
        <div key={i} style={{position: 'relative', height: 100, display: 'flex', alignItems: 'center'}}>
          <div style={{opacity: 1 - efface, filter: `blur(${efface * 8}px)`, transform: `translateX(${efface * 60}px)`}}>
            <TexteNeon couleur={rembourse > 0.5 ? 'vert' : 'rouge'} taille={50}>
              TON NOM
            </TexteNeon>
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, height: 74, borderRadius: 12, border: `3px dashed ${C.vert}`, opacity: efface * 0.8}} />
          <div style={{position: 'absolute', right: 20, width: 60, height: 60, opacity: rembourse > 0 ? 1 : 0}}>
            <IconeNeon nom="coche" couleur="vert" epaisseur={9} trace={rembourse} />
          </div>
        </div>
      ),
    )}
  </div>
);

/* ---------- Monde ---------- */

const Monde: React.FC = () => {
  const t = useT();
  // le tampon frappe à 0,3 s, se relève, puis frappe une 2e fois sur « aucune banque »
  const COUP = 0.3;
  const COUP2 = w(10);
  const yTampon = interpolate(t, [0, COUP, COUP + 0.15, COUP + 0.75, COUP2 - 0.22, COUP2, COUP2 + 0.15, COUP2 + 0.8], [-270, -115, -115, -282, -288, -115, -115, -282], {...clamp, easing: Easing.inOut(Easing.quad)});
  const xTampon = interpolate(t, [COUP + 0.15, COUP + 0.75, COUP2 - 0.22, COUP2, COUP2 + 0.15, COUP2 + 0.8], [10, 150, 150, 10, 10, 150], {...clamp, easing: Easing.inOut(Easing.quad)});
  const choc = [COUP, COUP2].reduce((s, c) => s + (t >= c && t < c + 0.4 ? Math.sin((t - c) * 60) * 9 * (1 - (t - c) / 0.4) : 0), 0);
  const marque = prog(t, COUP, 0.1);
  const couloir = prog(t, w(16) - 0.4, 0.8) * (1 - prog(t, w(61), 0.5));
  const versSuren = prog(t, w(49), 0.45);
  const sortieConsult = 1 - prog(t, w(144) - 0.2, 0.5);
  return (
    <>
      {/* 1. Le dossier et le tampon, en gros plan */}
      <Couche x={choc} z={640} largeur={560} hauteur={453} opacity={1 - prog(t, w(29) - 0.6, 0.6)}>
        <DossierCredit marque={marque} />
      </Couche>
      <Couche x={xTampon} y={yTampon} z={630} largeur={300} hauteur={300} reflet={0} opacity={1 - prog(t, w(16) - 0.1, 0.6)}>
        <Tampon />
      </Couche>
      <Particules n={24} z0={-900} z1={1500} x0={-700} x1={700} graine="ficp" opacite={0.4} />

      {/* 2. Le couloir d'armoires */}
      {Array.from({length: 7}).map((_, i) =>
        [-1, 1].map((c) => (
          <Couche key={`${i}${c}`} x={c * 540} z={-800 + i * 420} largeur={260} hauteur={560} opacity={couloir}>
            <Armoire />
          </Couche>
        )),
      )}
      <Couche x={0} y={-690} z={-150} largeur={560} hauteur={170} reflet={0} opacity={couloir}>
        <Entre a={w(23)}>
          <Badge couleur="rouge" taille={88}>
            FICP
          </Badge>
        </Entre>
      </Couche>
      <Couche x={0} y={-600} z={-150} largeur={600} hauteur={60} reflet={0} opacity={couloir}>
        <Entre a={w(24)}>
          <TexteNeon couleur="bleu" taille={36} style={{textAlign: 'center'}}>
            BANQUE DE FRANCE
          </TexteNeon>
        </Entre>
      </Couche>
      {/* mensualités impayées, ou dossier de surendettement */}
      {[0, 1, 2].map((i) => (
        <Couche key={i} x={(i - 1) * 165} z={-200} largeur={135} hauteur={170} opacity={couloir * (1 - versSuren)}>
          <Entre a={w(37) + i * 0.15}>
            <Icone nom="contrat" />
          </Entre>
        </Couche>
      ))}
      {[0, 1, 2].map((i) => (
        <Couche key={i} x={(i - 1) * 165} y={-25} z={-210} largeur={115} hauteur={115} reflet={0} opacity={t > w(46) + i * 0.3 ? couloir * (1 - versSuren) : 0}>
          <IconeNeon nom="croix" couleur="rouge" epaisseur={9} trace={prog(t, w(46) + i * 0.3, 0.35)} />
        </Couche>
      ))}
      <Couche x={0} z={-200} largeur={380} hauteur={300} opacity={couloir * versSuren}>
        <Icone nom="carton" couleur="blanc" />
      </Couche>
      <Couche x={0} y={-340} z={-200} largeur={560} hauteur={90} reflet={0} opacity={couloir}>
        <Entre a={w(54)}>
          <Badge couleur="rouge" taille={40}>
            SURENDETTEMENT
          </Badge>
        </Entre>
      </Couche>

      {/* 3. Trois portes de banque qui se ferment */}
      {(
        [
          ['IMMO', 'maison', 77],
          ['AUTO', 'voiture', 79],
          ['DÉCOUVERT', 'carteBancaire', 84],
        ] as Array<[string, NomIcone, number]>
      ).map(([label, icone, m], i) => (
        <Couche key={label} x={X2 + (i - 1) * 325} z={Z_PORTES} largeur={270} hauteur={450}>
          <Entre a={w(56) + i * 0.15}>
            <Porte f={interpolate(t, [w(m) + 0.15, w(m) + 0.6], [0, 1], {...clamp, easing: Easing.in(Easing.quad)})} label={label} icone={icone} />
          </Entre>
        </Couche>
      ))}
      <Couche x={X2} y={-500} z={Z_PORTES} largeur={250} hauteur={150} reflet={0}>
        <Entre a={w(58)}>
          <Icone nom="banque" couleur="bleu" />
        </Entre>
      </Couche>
      <Couche x={X2 - 300} y={-540} z={Z_PORTES} largeur={270} hauteur={84} reflet={0}>
        <Entre a={w(67)}>
          <Badge couleur="rouge" taille={34}>
            TON NOM
          </Badge>
        </Entre>
      </Couche>
      <Couche x={X2 + 300} y={-530} z={Z_PORTES} largeur={230} hauteur={104} reflet={0}>
        <Entre a={w(75)} d={0.2}>
          <Badge couleur="rouge" taille={62}>
            NON
          </Badge>
        </Entre>
      </Couche>

      {/* 4. Le sablier : jusqu'à 5 ans */}
      <Couche x={X2} z={Z_SABLIER} largeur={290} hauteur={430}>
        <Entre a={w(88)}>
          <Sablier k={interpolate(t, [w(89), w(97)], [0.05, 0.8], clamp)} couleur={C.or} />
        </Entre>
      </Couche>
      <Couche x={X2} y={-490} z={Z_SABLIER} largeur={460} hauteur={130} reflet={0} opacity={1 - prog(t, w(95) - 0.35, 0.3)}>
        <Entre a={w(93)} d={0.25}>
          <TexteNeon couleur="or" taille={104} style={{textAlign: 'center', whiteSpace: 'nowrap'}}>
            5 ANS
          </TexteNeon>
        </Entre>
      </Couche>

      {/* 5. Ton nom sort du fichier */}
      <Couche x={X2} z={Z_FICHIER} largeur={700} hauteur={560}>
        <Entre a={w(96)}>
          <PageFichier rembourse={prog(t, w(108), 0.4)} efface={prog(t, w(114), 1.0)} />
        </Entre>
      </Couche>
      <Couche x={X2} y={-620} z={Z_FICHIER - 40} largeur={520} hauteur={96} reflet={0}>
        <Entre a={w(107)}>
          <Badge couleur="vert" taille={40}>
            TOUT REMBOURSÉ
          </Badge>
        </Entre>
      </Couche>

      {/* 6. Savoir si tu y es : gratuit, en ligne ou en rendez-vous */}
      <Couche x={X3} y={-330} z={Z_FICHIER} largeur={290} hauteur={250} reflet={0} opacity={sortieConsult}>
        <Entre a={w(119)}>
          <Icone nom="banque" couleur="bleu" />
        </Entre>
      </Couche>
      <Couche x={X3} y={-640} z={Z_FICHIER} largeur={400} hauteur={104} reflet={0} opacity={sortieConsult}>
        <Entre a={w(132)}>
          <Badge couleur="vert" taille={54}>
            GRATUIT
          </Badge>
        </Entre>
      </Couche>
      {(
        [
          [-250, 'ordinateur', 'EN LIGNE', 140],
          [250, 'calendrier', 'RENDEZ-VOUS', 143],
        ] as Array<[number, NomIcone, string, number]>
      ).map(([dx, nom, label, m]) => (
        <React.Fragment key={label}>
          <Couche x={X3 + dx} z={Z_FICHIER} largeur={200} hauteur={180} opacity={sortieConsult}>
            <Entre a={w(m)}>
              <Icone nom={nom} />
            </Entre>
          </Couche>
          <Couche x={X3 + dx} y={-205} z={Z_FICHIER} largeur={320} hauteur={44} reflet={0} opacity={sortieConsult}>
            <Entre a={w(m)}>
              <TexteNeon taille={30} style={{textAlign: 'center', whiteSpace: 'nowrap'}}>
                {label}
              </TexteNeon>
            </Entre>
          </Couche>
        </React.Fragment>
      ))}

      {/* 7. Appelle ta banque avant l'impayé */}
      <Couche x={X3 + Math.sin(t * 60) * 5 * (t > w(152) && t < w(157) ? 1 : 0)} z={Z_TEL} largeur={190} hauteur={330}>
        <Entre a={w(145)}>
          <Icone nom="telephone" couleur={t > w(152) ? 'vert' : 'blanc'} />
        </Entre>
      </Couche>
      <Couche x={X3 - 290} z={Z_TEL + 60} largeur={190} hauteur={190}>
        <Entre a={w(148)}>
          <Icone nom="calendrier" couleur="rouge" />
        </Entre>
      </Couche>
      <Couche x={X3 + 290} z={Z_TEL + 60} largeur={210} hauteur={190}>
        <Entre a={w(154)}>
          <Icone nom="banque" couleur="bleu" />
        </Entre>
      </Couche>
      <Couche x={X3} y={-560} z={Z_TEL} largeur={560} hauteur={110} reflet={0}>
        <Entre a={w(155)}>
          <Badge couleur="vert" taille={46}>
            {"AVANT L'IMPAYÉ"}
          </Badge>
        </Entre>
      </Couche>
      <Couche x={X3} y={-420} z={Z_TEL} largeur={300} hauteur={84} reflet={0} opacity={1 - prog(t, w(159) - 0.1, 0.3)}>
        <Entre a={w(157)}>
          <Badge couleur="gris" taille={36} barre={prog(t, w(158), 0.3)}>
            APRÈS
          </Badge>
        </Entre>
      </Couche>
      <Couche x={X3 - 235} y={-400} z={Z_TEL} largeur={270} hauteur={86} reflet={0}>
        <Entre a={w(160)}>
          <Badge couleur="blanc" taille={34}>
            REPORT
          </Badge>
        </Entre>
      </Couche>
      <Couche x={X3 + 175} y={-400} z={Z_TEL} largeur={430} hauteur={86} reflet={0}>
        <Entre a={w(163)}>
          <Badge couleur="blanc" taille={32}>
            NOUVEL ÉCHÉANCIER
          </Badge>
        </Entre>
      </Couche>

      {/* 8. Enregistre : cinq ans de galère évités */}
      <Couche x={X3 - 280} z={Z_FIN} largeur={240} hauteur={300}>
        <Entre a={w(173)}>
          <Bonhomme cles={[[0, 'debout'], [w(174), 'pointeDroite']]} couleur={C.blanc} />
        </Entre>
      </Couche>
      <Couche x={X3 + 20} y={-90} z={Z_FIN} largeur={150} hauteur={180} reflet={0}>
        <Entre a={w(173)}>
          <Icone nom="favori" couleur="or" />
        </Entre>
      </Couche>
      <Couche x={X3 + 300} z={Z_FIN} largeur={180} hauteur={270}>
        <Entre a={w(177)}>
          <Sablier k={0.3} couleur={C.gris} />
        </Entre>
      </Couche>
      <Couche x={X3 + 300} y={-40} z={Z_FIN - 10} largeur={190} hauteur={190} reflet={0} opacity={t > w(179) ? 1 : 0}>
        <IconeNeon nom="croix" couleur="rouge" epaisseur={8} trace={prog(t, w(179), 0.45)} />
      </Couche>
    </>
  );
};

export const NewFinance08: React.FC = () => {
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
      <HookGrand lignes={HOOK} fin={FIN_HOOK} taille={68} interligne={1.12} espacement={0.08} />
      <TexteMotAMot mots={MOTS} phrases={PHRASES} fin={FIN_SCENE} />
      <MentionChiffres fin={FIN_SCENE} />
      <FonduNoir coupes={[]} finNoir={FIN_SCENE} ouverture={false} />
      <BandeSon voix="voix/newfinance-08.wav" mots={MOTS} effets={EFFETS} fin={FIN_VOIX + 1} />
    </AbsoluteFill>
  );
};

const EFFETS: Array<[number, string]> = [
  [0.3, 'clic-doux'],
  [w(10), 'clic-doux'],
  [w(28), 'pop-leger'],
  [w(77) + 0.6, 'clic-doux'],
  [w(79) + 0.6, 'clic-doux'],
  [w(84) + 0.6, 'clic-doux'],
  [w(108), 'pop-leger'],
  [w(132), 'pop-leger'],
  [w(155), 'pop-leger'],
];
