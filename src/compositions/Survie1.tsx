import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Camera, Plan} from '../camera/Camera';
import {BUISSON, FORET, Foret, SOL_FORET} from '../decors/Foret';
import {clamp, prog} from '../lib/anim';
import {Ambiance, Effet, Musique, MIX, Voix} from '../lib/sons';
import {C} from '../lib/theme';
import {creerTiming, DonneesVoix} from '../lib/timing';
import {assis, Branchages, clignement, debout, Expression, LampeTorche, marcher, Pose, SacADos, Smartphone, sursaut, Toi} from '../personnages';
import {
  CarteAbonne, CarteJeu, CarteOuverture, EcranChoix, Etiquette, HUD, NotificationSMS, SchemaDeuxChoix, SchemaListe, SchemaSTOP, SchemaZone, SousTitres,
  TelephoneGeant, TexteHook, valeurAnimee,
} from '../ui';
import donnees from '../../videos/survie-1/mots.json';

/** #survie 1 — « Perdu en forêt » (ton grave, aucun humour) */
const AJOUT = 90; // 0,75 s de silence à la [pause] : on ajoute 3 s pour le compte à rebours
const T = creerTiming(donnees as DonneesVoix, {
  ajout: AJOUT,
  cles: ['pire', 'ressemblent.', '9 %.', 'réseau.', 'froid.', 'sœur :', 'bouge', 'restes', 'quoi ?', 'secours', 'noir,', 'zone', 'STOP.', "S'arrêter.",
    'Tête', 'Observer.', 'Planifier.', '112 :', 'avion,', 'froid :', 'sol', 'vent.', 'visible :', 'Trois', 'détresse.', 'animal.', 'survivre.', "l'eau."],
});
export const DUREE_SURVIE_1 = T.fin + 60;

const P = T.phrase;
const M = T.mot;
const REVELATION = P(6).d;
const SOMBRE = '#0b0d1f';

const X_ARRET = 1320;
const X_ABRI = 1360;

export const Survie1: React.FC = () => {
  const f = useCurrentFrame();

  // ---------------- lumière : crépuscule → nuit ----------------
  const jour = interpolate(f, [0, M(2, 'descend,'), REVELATION, P(9).d], [0.42, 0.3, 0.14, 0.05], {...clamp, easing: Easing.inOut(Easing.quad)});

  // ---------------- Toi ----------------
  const finMarche = M(1, 'ressemblent.');
  const xToi = interpolate(f, [0, finMarche], [700, X_ARRET], {...clamp, easing: Easing.out(Easing.quad)});
  let pose: Pose = debout(f);
  let expr: Expression = 'concentre';
  let sensToi: 1 | -1 = 1;
  let mainToi: React.ReactNode;
  let x = xToi;
  const tel: Pose = {...debout(f), epauleAv: 60, coudeAv: 85, tete: 10};
  const frisson = (p: Pose, k: number): Pose => ({...p, y: p.y + Math.sin(f * 2.2) * 2 * k, epauleAr: p.epauleAr + Math.sin(f * 2.5) * 3 * k});
  if (f < finMarche) { pose = marcher(f, 0.9); expr = 'concentre'; }
  else if (f < P(2).d) { pose = {...debout(f), tete: Math.sin(f / 12) * 14}; expr = 'triste'; }
  else if (f < M(3, 'bouge')) { pose = frisson(tel, prog(f, M(2, 'froid.'), M(2, 'froid.') + 20)); expr = f < M(2, 'froid.') ? 'concentre' : 'triste'; mainToi = <Smartphone ecran="#5ad1ff" />; }
  else if (f < REVELATION) { pose = sursaut(debout(f), f - M(3, 'bouge')); expr = 'panique'; sensToi = -1; }
  else if (f < P(9).d) { pose = debout(f); expr = 'concentre'; }
  else if (f < P(10).d) {
    x = X_ABRI;
    pose = f < M(9, 'sac.') ? {...debout(f), epauleAv: 40, coudeAv: 50, buste: 20} : frisson(assis(f), 0.5);
    expr = 'concentre';
  } else if (f < P(11).d) {
    x = X_ABRI;
    const lampe: Pose = {...assis(f), epauleAv: 150, coudeAv: 10};
    pose = lampe;
    expr = 'concentre';
    const eclats = [M(10, 'trois', 1), M(10, 'trois', 1) + 9, M(10, 'trois', 1) + 18];
    const allume = f < M(10, 'Trois') ? 1 : eclats.some((e) => f >= e && f < e + 5) ? 1 : 0;
    mainToi = <g transform={`rotate(${lampe.epauleAv + lampe.coudeAv})`}><LampeTorche allume={allume} /></g>;
  } else {
    x = X_ABRI;
    pose = frisson(assis(f), 0.3);
    expr = f < M(11, 'peur') ? 'surpris' : 'soulage';
    sensToi = f < P(12).d ? -1 : 1;
  }

  // ---------------- Caméra ----------------
  const plans: Plan[] = [
    {a: 0, x: 900, y: 1150, zoom: 1.5},
    {a: 6, x: 1000, y: 1180, zoom: 1.6, duree: 60, ease: Easing.inOut(Easing.sin)},
    {a: P(1).d - 6, x: 1250, y: 1150, zoom: 1.3, duree: 80, ease: Easing.inOut(Easing.sin)},
    {a: P(2).d - 4, x: X_ARRET + 40, y: 1150, zoom: 1.7, duree: 20},
    {a: M(3, 'bouge') - 4, x: 900, y: 1200, zoom: 1.25, duree: 12},
    {a: P(4).d - 6, x: 1100, y: 1150, zoom: 1.1, duree: 20},
    {a: P(9).d - 6, x: X_ABRI + 60, y: 1180, zoom: 1.4, duree: 20},
    {a: P(11).d - 6, x: 820, y: 1340, zoom: 1.3, duree: 20},
    {a: P(12).d - 6, x: 1200, y: 1150, zoom: 1.05, duree: 40},
  ];

  // ---------------- HUD : heure + chaleur du corps ----------------
  const minutes = interpolate(f, [0, T.fin], [17 * 60 + 40, 18 * 60 + 12], clamp);
  const heure = `${Math.floor(minutes / 60)}:${String(Math.floor(minutes % 60)).padStart(2, '0')}`;
  const chaleur = valeurAnimee(f, [[0, 0.85], [M(2, 'froid.'), 0.6], [M(3, 'bouge'), 0.52], [P(6).d, 0.45], [M(9, 'sac.'), 0.62], [P(13).d, 0.58]], 20);
  const alerte = Math.max(0, Math.min(1, (0.85 - chaleur) / 0.4));

  // ---------------- objets au sol ----------------
  const kBranches = interpolate(f, [M(9, 'branches,'), M(9, 'feuilles,') + 10], [0, 1], clamp);
  const sol = (
    <g>
      {f >= M(9, 'branches,') && <g transform={`translate(${X_ABRI - 20},${SOL_FORET})`}><Branchages k={kBranches} /></g>}
      {f >= M(9, 'sac.') && <g transform={`translate(${X_ABRI + 190},${SOL_FORET})`}><SacADos /></g>}
    </g>
  );
  const bouge = Math.max(interpolate(f, [M(3, 'bouge'), M(3, 'bouge') + 6, M(3, 'bouge') + 40], [0, 1, 0], clamp), interpolate(f, [M(11, 'peur'), M(11, 'peur') + 6, M(11, 'peur') + 30], [0, 1, 0], clamp));
  const yeux = interpolate(f, [M(11, 'Sûrement'), M(11, 'Sûrement') + 8, M(11, 'peur'), M(11, 'peur') + 6], [0, 1, 1, 0], clamp);
  const lampeOn = f >= P(10).d && f < P(11).d;
  const lumieres = [
    {x: x + 60, y: 1250, r: 260, couleur: '#9ad4ff', force: mainToi && f < M(3, 'bouge') ? 0.5 : 0},
    {x: x + 80, y: 900, r: 520, couleur: '#fff6c8', force: lampeOn ? 0.6 : 0},
  ];

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <Camera plans={plans} largeur={FORET.largeur} hauteur={FORET.hauteur}
        secousse={interpolate(f, [M(3, 'bouge'), M(3, 'bouge') + 3, M(3, 'bouge') + 12], [0, 0.5, 0], clamp)} derive={1.4}>
        <Foret frame={f} jour={jour} buissonBouge={bouge} yeux={yeux} lumieres={lumieres} sol={sol}>
          <g transform={`translate(${x},${SOL_FORET})`}>
            <Toi pose={pose} expression={expr} sens={sensToi} echelle={1.2} cligne={clignement(f)} mainAv={mainToi} regardY={mainToi && f < M(3, 'bouge') ? 0.5 : 0} />
          </g>
          {/* buée de respiration dans le froid */}
          {f >= M(2, 'froid.') && f < REVELATION && Array.from({length: 3}).map((_, i) => {
            const t = ((f + i * 20) % 60) / 60;
            return <circle key={i} cx={x + 70 * sensToi + t * 60 * sensToi} cy={1080 - t * 40} r={14 + t * 30} fill="#e8eef5" opacity={0.35 * (1 - t)} />;
          })}
        </Foret>
      </Camera>

      {/* 1. HOOK */}
      <TexteHook texte="PERDU EN FORÊT 🌲" fin={58} y={420} />

      {/* 2. SITUATION */}
      <CarteOuverture debut={P(1).d} fin={P(2).d - 6} lignes={['SAMEDI • 17:40', 'Forêt de montagne', 'Toi, randonneur']} y={1110} />
      <Etiquette a={M(1, 'sentier')} fin={P(2).d - 6} x={540} y={720} texte="SENTIER : PERDU" fond={SOMBRE} couleur="#fff" rot={-2} taille={56} />
      <TelephoneGeant debut={P(2).d} fin={M(2, 'soleil') - 4} batterie={9} mode="batterie" message="Aucun réseau ✕" y={420} heure={heure} />
      <Etiquette a={M(2, 'froid.')} fin={P(3).d - 6} x={540} y={760} texte="🌡️ IL FAIT DE PLUS EN PLUS FROID" fond={SOMBRE} couleur="#9ad4ff" rot={-2} taille={46} />
      <NotificationSMS debut={M(3, 'message')} fin={M(3, 'bouge') - 6} de="Envoyé à : Ma sœur ✓" texte="Je fais le grand tour du lac, retour vers 18 h." y={440} />
      <Etiquette a={M(3, 'bouge')} fin={P(4).d - 4} x={540} y={760} texte="… QUELQUE CHOSE BOUGE" fond={SOMBRE} couleur={C.rouge} rot={0} taille={54} />

      <SchemaDeuxChoix debut={P(4).d} fin={P(5).d - 4} a1={P(4).d + 2} a2={M(4, 'restes')} titre="2 CHOIX" icone1="🚶" texte1="Marcher pour retrouver le chemin" icone2="⛺" texte2="Rester où tu es" />

      {/* 3. TU FERAIS QUOI ? */}
      <EcranChoix debut={P(5).d - 4} fin={REVELATION + 34} vert="Marcher" rouge="Rester sur place" bonne="rouge" revelation={REVELATION} />

      {/* 4. RÉPONSE + EXPLICATION */}
      <SchemaZone debut={REVELATION + 40} fin={P(7).d - 4} aMessage={M(6, 'sait')} aZone={M(6, 'secours')} aMarche={M(6, 'Marcher')} aHors={M(6, 'zone')} />
      <SchemaSTOP debut={P(7).d} fin={P(8).d - 4} lettres={[
        {a: M(7, "S'arrêter."), l: 'S', texte: 'S’arrêter'},
        {a: M(7, 'Tête'), l: 'T', texte: 'Tête froide'},
        {a: M(7, 'Observer.'), l: 'O', texte: 'Observer'},
        {a: M(7, 'Planifier.'), l: 'P', texte: 'Planifier'},
      ]} />
      <SchemaListe debut={P(8).d} fin={P(9).d - 4} titre="LE TÉLÉPHONE" items={[
        {a: M(8, '112 :'), icone: '📞', texte: 'Essaie le 112', couleur: C.vert},
        {a: M(8, 'opérateur,'), icone: '📶', texte: 'Ça passe même par un autre opérateur', couleur: C.vert},
        {a: M(8, 'avion,'), icone: '✈️', texte: 'Puis mode avion', couleur: C.jaune},
        {a: M(8, 'rallume'), icone: '🔁', texte: 'Rallume de temps en temps', couleur: C.jaune},
      ]} />
      <Etiquette a={M(9, 'froid :')} fin={P(10).d - 4} x={540} y={640} texte="LE VRAI DANGER : LE FROID" fond={SOMBRE} couleur="#9ad4ff" rot={0} taille={50} />
      <Etiquette a={M(9, 'isole-toi')} fin={P(10).d - 4} x={540} y={760} texte="🌿 ISOLE-TOI DU SOL" fond="#1f3a2a" couleur="#fff" rot={0} taille={50} />
      <Etiquette a={M(9, 'Abrite-toi')} fin={P(10).d - 4} x={540} y={880} texte="🌬️ ABRITE-TOI DU VENT" fond="#1f2a3a" couleur="#fff" rot={0} taille={50} />
      <Etiquette a={M(10, 'visible :')} fin={M(10, 'Trois') - 4} x={540} y={720} texte="🧥 VESTE DE COULEUR · 🔦 LAMPE" fond={SOMBRE} couleur="#fff" rot={0} taille={44} />
      <CarteJeu debut={M(10, 'Trois')} fin={M(10, 'trois', 1) - 6} surTitre="SIGNAL DE DÉTRESSE" titre="3 coups · 3 éclats" y={420} largeur={940}
        detail="Trois coups de sifflet, trois éclats de lumière." />
      <Etiquette a={M(10, 'trois', 1) + 2} fin={P(11).d - 6} x={540} y={1250} texte="💡 💡 💡  =  DÉTRESSE" fond={SOMBRE} couleur="#fff6c8" rot={0} taille={52} />
      <Etiquette a={M(11, 'animal.')} fin={P(12).d - 6} x={540} y={720} texte="UN ANIMAL. IL A PLUS PEUR QUE TOI." fond={SOMBRE} couleur="#ffe08a" rot={0} taille={42} />
      <CarteJeu debut={P(12).d} fin={P(13).d - 6} surTitre="RÈGLE" titre="Prévenir avant de partir" y={420} largeur={940}
        detail="Dis toujours où tu vas, et quand tu rentres." />

      {/* 5. ACCROCHE FINALE */}
      <Etiquette a={P(13).d + 4} fin={T.fin + 40} x={540} y={760} texte="PROCHAINE SITUATION : 🚗💧" fond={SOMBRE} couleur="#fff" rot={0} taille={56} />
      <CarteAbonne debut={M(13, "l'eau.") + 6} fin={DUREE_SURVIE_1} y={1600} />

      <HUD valeur={0} texteValeur={heure} unite="" libelle="CHALEUR DU CORPS" barre={chaleur} icone="❤️" alerte={alerte} apparition={4} />
      <SousTitres mots={T.mots} y={1440} />

      {/* ---------------- SONS ---------------- */}
      <Voix src={staticFile('videos/survie-1/voix.mp3')} pauseS={(donnees as DonneesVoix).pause ?? undefined} ajout={AJOUT} />
      <Ambiance nom="foret-soir" duree={DUREE_SURVIE_1} />
      <Ambiance nom="vent" duree={DUREE_SURVIE_1} volume={0.12} />
      <Sequence from={0} durationInFrames={REVELATION + 20} layout="none">
        <Musique nom="suspense" duree={REVELATION + 20} voix={T.segments} />
      </Sequence>
      <Sequence from={REVELATION} layout="none">
        <Musique nom="documentaire" duree={DUREE_SURVIE_1 - REVELATION} voix={T.segments.map(([d, fi]) => [d - REVELATION, fi - REVELATION] as [number, number])} />
      </Sequence>
      <Effet nom="pas-feuilles" a={0} duree={finMarche} volume={0.4} />
      <Effet nom="coeur" a={P(2).d} duree={P(3).d - P(2).d} volume={0.25} />
      <Effet nom="notification" a={M(3, 'message')} volume={0.3} />
      <Effet nom="buisson" a={M(3, 'bouge')} duree={60} volume={0.6} />
      <Effet nom="coeur" a={M(3, 'bouge')} duree={P(5).d - M(3, 'bouge')} volume={0.4} />
      <Effet nom="whoosh" a={P(4).d} duree={24} volume={0.25} />
      <Effet nom="clic-bouton" a={P(5).d + 8} volume={0.3} />
      <Effet nom="coeur" a={P(5).d + 10} duree={88} volume={MIX.effet} />
      <Effet nom="ding-bonne-reponse" a={REVELATION} volume={0.4} />
      <Effet nom="whoosh" a={REVELATION + 40} duree={24} volume={0.25} />
      <Effet nom="carte" a={P(7).d} duree={25} volume={0.4} />
      {["S'arrêter.", 'Tête', 'Observer.', 'Planifier.'].map((m) => <Effet key={m} nom="pop" a={M(7, m)} volume={0.35} />)}
      <Effet nom="whoosh" a={P(8).d} duree={24} volume={0.25} />
      <Effet nom="pas-feuilles" a={M(9, 'branches,')} duree={50} volume={0.35} />
      <Effet nom="carte" a={M(10, 'Trois')} duree={25} volume={0.4} />
      {[0, 9, 18].map((d) => <Effet key={d} nom="clic-bouton" a={M(10, 'trois', 1) + d} volume={0.35} />)}
      <Effet nom="buisson" a={M(11, 'peur')} duree={40} volume={0.5} />
      <Effet nom="carte" a={P(12).d} duree={25} volume={0.4} />
      <Effet nom="whoosh" a={P(13).d} duree={24} volume={0.3} />
    </AbsoluteFill>
  );
};
