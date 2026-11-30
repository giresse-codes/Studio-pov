import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Camera, Plan} from '../camera/Camera';
import {BORD_CANAL, CANAL, Canal, SOL_ROUTE, SURFACE_EAU, VoitureCoupe} from '../decors/Canal';
import {clamp, prog} from '../lib/anim';
import {Ambiance, Effet, MIX, Musique, Voix} from '../lib/sons';
import {C} from '../lib/theme';
import {creerTiming, DonneesVoix} from '../lib/timing';
import {assis, clignement, debout, Expression, Pose, Smartphone, sursaut, Toi} from '../personnages';
import {
  CarteAbonne, CarteJeu, CarteOuverture, EcranChoix, Etiquette, HUD, SchemaDeuxChoix, SchemaPorte, SchemaSTOP, SousTitres, TexteHook, valeurAnimee,
} from '../ui';
import donnees from '../../videos/survie-2/mots.json';

/** #survie 2 — « Ta voiture tombe dans l'eau » (ton grave, aucun humour) */
const AJOUT = 90; // 0,5 s de silence à la [pause] : on ajoute 3 s pour le compte à rebours
const T = creerTiming(donnees as DonneesVoix, {
  ajout: AJOUT,
  cles: ['minute.', 'glissent,', 'canal.', 'chevilles.', 'téléphone', 'vitre ?', 'quoi ?', 'précieuses.', 'Ceinture.', 'Vitre.', 'Enfants.', 'Dehors.',
    'détaches.', "l'ouvres", 'brise-vitre,', 'coin.', 'porte :', 'énorme.', 'grand', 'rive.', '112.', 'coffre.', 'feu'],
});
export const DUREE_SURVIE_2 = T.fin + 60;

const P = T.phrase;
const M = T.mot;
const REVELATION = P(6).d;
const SOMBRE = '#0b0d1f';
const X_EAU = 1460;

export const Survie2: React.FC = () => {
  const f = useCurrentFrame();

  // ---------------- la voiture ----------------
  const chute = M(1, 'tombe');
  const glisse = M(1, 'glissent,');
  let vx = 520, vy = SOL_ROUTE, vRot = 0;
  let eclaboussure = 0;
  if (f < P(1).d) {
    // hook : la voiture plonge
    const k = prog(f, 4, 30, Easing.in(Easing.quad));
    vx = interpolate(k, [0, 1], [1050, X_EAU]);
    vy = interpolate(k, [0, 1], [SOL_ROUTE, SURFACE_EAU + 240]);
    vRot = interpolate(k, [0, 0.6, 1], [0, 25, 8]);
    eclaboussure = interpolate(f, [30, 60], [0, 1], clamp);
  } else if (f < chute) {
    vx = interpolate(f, [P(1).d, chute], [300, 900], clamp);
    vRot = f > glisse ? Math.sin((f - glisse) / 3) * 6 : 0;
  } else {
    const k = prog(f, chute, chute + 24, Easing.in(Easing.quad));
    vx = interpolate(k, [0, 1], [900, X_EAU]);
    const enfonce = interpolate(f, [chute + 24, P(11).d], [240, 300], clamp);
    vy = interpolate(k, [0, 1], [SOL_ROUTE, SURFACE_EAU + enfonce]);
    vRot = interpolate(k, [0, 0.6, 1], [0, 28, 6]) + Math.sin(f / 30) * 1.5;
    eclaboussure = f < chute + 54 ? interpolate(f, [chute + 24, chute + 54], [0, 1], clamp) : 0;
  }
  const eau = f < P(1).d ? 0.3 : valeurAnimee(f, [[0, 0], [P(2).d, 0.16], [P(6).d, 0.34], [P(8).d, 0.44], [P(9).d, 0.5], [P(11).d, 0.62]], 40);
  const vitre = interpolate(f, [M(8, "l'ouvres"), M(8, "l'ouvres") + 20], [0, 1], clamp);
  const ceinture = f < M(8, 'détaches.');

  // ---------------- Toi ----------------
  const sortie = M(11, 'nages');
  const rive = M(11, 'rive.');
  const dansVoiture = f < sortie;
  let poseVoiture: Pose = {...assis(f), epauleAv: 70, coudeAv: 20, epauleAr: 60, coudeAr: 30};
  let exprToi: Expression = 'concentre';
  let mainToi: React.ReactNode;
  if (f < P(1).d) { poseVoiture = sursaut(poseVoiture, f - 30); exprToi = 'panique'; }
  else if (f < chute) { exprToi = f < glisse ? 'concentre' : 'panique'; }
  else if (f < P(3).d) { poseVoiture = sursaut(poseVoiture, f - chute - 24); exprToi = 'panique'; }
  else if (f < REVELATION) { poseVoiture = {...assis(f), epauleAv: 60, coudeAv: 85, tete: 10}; exprToi = 'panique'; mainToi = <Smartphone ecran="#5ad1ff" />; }
  else if (f < M(8, 'détaches.')) { exprToi = 'concentre'; }
  else { poseVoiture = {...assis(f), epauleAv: 110, coudeAv: 30, buste: -6}; exprToi = 'concentre'; }
  // nage puis remontée sur la berge
  const kNage = prog(f, sortie, rive, Easing.inOut(Easing.sin));
  const nageX = interpolate(kNage, [0, 1], [X_EAU + 120, BORD_CANAL + 60]);
  const nageY = SURFACE_EAU + 40;
  const kMonte = prog(f, rive, rive + 26);
  const brasse = Math.sin(f / 4);
  const poseNage: Pose = {...debout(f), epauleAv: 160 + brasse * 30, coudeAv: 10, epauleAr: 150 - brasse * 30, coudeAr: 10, hancheAv: brasse * 25, hancheAr: -brasse * 25};
  const telBerge: Pose = {...debout(f), epauleAv: 150, coudeAv: 160};

  // ---------------- Caméra ----------------
  const interieur = {x: X_EAU + 10, y: SURFACE_EAU + 10, zoom: 1.75};
  const plans: Plan[] = [
    {a: 0, x: 1250, y: 1150, zoom: 1.1},
    {a: P(1).d - 6, x: 560, y: 960, zoom: 1.25, duree: 14},
    {a: P(1).d + 10, x: 860, y: 980, zoom: 1.2, duree: chute - P(1).d - 10},
    {a: chute, x: 1350, y: 1180, zoom: 1.05, duree: 18},
    {a: P(2).d - 4, ...interieur, duree: 18},
    {a: P(4).d - 6, x: 1300, y: 1150, zoom: 1.0, duree: 20},
    {a: P(8).d - 6, ...interieur, duree: 18},
    {a: P(9).d - 6, x: 1300, y: 1150, zoom: 1.0, duree: 20},
    {a: sortie - 6, x: 1180, y: 1180, zoom: 1.2, duree: 20},
    {a: P(12).d - 6, x: 1200, y: 1100, zoom: 1.0, duree: 30},
  ];

  // ---------------- HUD ----------------
  const minutes = interpolate(f, [0, T.fin], [22 * 60 + 10, 22 * 60 + 12], clamp);
  const heure = `${Math.floor(minutes / 60)}:${String(Math.floor(minutes % 60)).padStart(2, '0')}`;
  const chaleur = valeurAnimee(f, [[0, 0.85], [P(2).d, 0.7], [P(6).d, 0.55], [sortie, 0.4], [rive + 30, 0.45]], 20);
  const alerte = Math.max(0, Math.min(1, (0.85 - chaleur) / 0.4));

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <Camera plans={plans} largeur={CANAL.largeur} hauteur={CANAL.hauteur} derive={1.2}
        secousse={Math.max(interpolate(f, [30, 34, 46], [0, 0.8, 0], clamp), interpolate(f, [chute + 22, chute + 26, chute + 40], [0, 0.8, 0], clamp))}>
        <Canal frame={f} eclaboussure={eclaboussure}
          voiture={
            <g transform={`translate(${vx},${vy}) rotate(${vRot})`}>
              <VoitureCoupe frame={f} eau={eau} vitre={vitre} ceinture={ceinture} phares={f < chute + 20 || f < P(1).d}>
                {dansVoiture && (
                  <g transform="translate(-90,-90)">
                    <Toi pose={poseVoiture} expression={exprToi} echelle={0.8} cligne={clignement(f)} mainAv={mainToi} regardY={mainToi ? 0.5 : 0} />
                  </g>
                )}
              </VoitureCoupe>
            </g>
          }
          personnages={!dansVoiture && (
            f < rive ? (
              <g transform={`translate(${nageX},${nageY}) rotate(-70)`}>
                <Toi pose={poseNage} expression="concentre" sens={-1} echelle={0.95} cligne={clignement(f)} />
              </g>
            ) : (
              <g transform={`translate(${interpolate(kMonte, [0, 1], [BORD_CANAL + 40, BORD_CANAL - 140])},${interpolate(kMonte, [0, 1], [SURFACE_EAU + 60, SOL_ROUTE])})`}>
                <Toi pose={f >= M(11, '112.') - 10 ? telBerge : debout(f)} expression={f >= M(11, '112.') - 10 ? 'concentre' : 'soulage'} sens={-1} echelle={0.95}
                  cligne={clignement(f)} mainAv={f >= M(11, '112.') - 10 ? <Smartphone ecran="#3ee07a" /> : undefined} />
              </g>
            )
          )}
        />
      </Camera>

      {/* 1. HOOK */}
      <TexteHook texte="TU AS 1 MINUTE. 🚗💧" fin={58} y={420} />

      {/* 2. SITUATION */}
      <CarteOuverture debut={P(1).d} fin={glisse} lignes={['MARDI • 22:10', 'Route de campagne', 'Toi, au volant']} y={1110} />
      <Etiquette a={M(2, 'froide')} fin={P(3).d - 6} x={540} y={500} texte="L’EAU ENTRE PAR LE BAS DES PORTES" fond={SOMBRE} couleur="#9ad4ff" rot={0} taille={42} />
      <Etiquette a={M(3, 'téléphone')} fin={P(4).d - 4} x={540} y={500} texte="📱 APPELER LES SECOURS ?" fond={SOMBRE} couleur="#fff" rot={0} taille={50} />

      <SchemaDeuxChoix debut={P(4).d} fin={P(5).d - 4} a1={P(4).d + 2} a2={M(4, 'sors')} titre="2 CHOIX" icone1="📞" texte1="Appeler les secours d’abord" icone2="🪟" texte2="Sortir tout de suite par la vitre" />

      {/* 3. TU FERAIS QUOI ? */}
      <EcranChoix debut={P(5).d - 4} fin={REVELATION + 34} vert="Appeler les secours" rouge="Sortir par la vitre" bonne="rouge" revelation={REVELATION} />

      {/* 4. RÉPONSE + EXPLICATION */}
      <Etiquette a={M(6, 'secondes')} fin={P(7).d - 4} x={540} y={720} texte="⏱️ CHAQUE SECONDE COMPTE" fond={SOMBRE} couleur={C.rouge} rot={0} taille={52} />
      <SchemaSTOP debut={P(7).d} fin={P(8).d - 4} titre="4 MOTS" lettres={[
        {a: M(7, 'Ceinture.'), l: '1', texte: 'CEINTURE'},
        {a: M(7, 'Vitre.'), l: '2', texte: 'VITRE'},
        {a: M(7, 'Enfants.'), l: '3', texte: 'ENFANTS'},
        {a: M(7, 'Dehors.'), l: '4', texte: 'DEHORS'},
      ]} />
      <Etiquette a={M(8, 'détaches.')} fin={M(8, 'Vitre :') - 2} x={540} y={500} texte="1 · CEINTURE : DÉTACHE-LA" fond={SOMBRE} couleur="#fff" rot={0} taille={48} />
      <Etiquette a={M(8, 'Vitre :')} fin={M(8, 'casses') - 2} x={540} y={500} texte="2 · VITRE : OUVRE-LA TANT QU’IL Y A DU COURANT" fond={SOMBRE} couleur="#fff" rot={0} taille={38} />
      <Etiquette a={M(8, 'casses')} fin={P(9).d - 4} x={540} y={500} texte="🔨 SINON : BRISE-VITRE, DANS UN COIN" fond={SOMBRE} couleur={C.jaune} rot={0} taille={44} />
      <SchemaPorte debut={P(9).d} fin={P(10).d - 4} aAppuie={M(9, 'appuie')} aForce={M(9, 'force')} aImpossible={M(9, 'presque')} />
      <CarteJeu debut={P(10).d} fin={P(11).d - 6} surTitre="3 · ENFANTS" titre="Les enfants d’abord" y={420} largeur={940}
        detail="Fais-les passer par la vitre en premier, le plus grand d’abord." />
      <Etiquette a={sortie} fin={M(11, 'seulement,') - 2} x={540} y={720} texte="4 · DEHORS : NAGE VERS LA RIVE" fond={SOMBRE} couleur="#fff" rot={0} taille={46} />
      <Etiquette a={M(11, 'seulement,')} fin={P(12).d - 4} x={540} y={720} texte="📞 LÀ SEULEMENT : LE 112" fond={SOMBRE} couleur={C.vert} rot={0} taille={52} />
      <CarteJeu debut={P(12).d} fin={P(13).d - 6} surTitre="RÈGLE" titre="Un brise-vitre à portée de main 🔨" y={420} largeur={940}
        detail="Quelques euros. Près de toi, pas dans le coffre." />

      {/* 5. ACCROCHE FINALE */}
      <Etiquette a={P(13).d + 4} fin={T.fin + 40} x={540} y={760} texte="PROCHAINE SITUATION : 🔥🏢" fond={SOMBRE} couleur="#fff" rot={0} taille={56} />
      <CarteAbonne debut={M(13, 'immeuble.') + 6} fin={DUREE_SURVIE_2} y={1600} />

      <HUD valeur={0} texteValeur={heure} unite="" libelle="CHALEUR DU CORPS" barre={chaleur} icone="❤️" alerte={alerte} apparition={4} />
      <SousTitres mots={T.mots} y={1440} />

      {/* ---------------- SONS ---------------- */}
      <Voix src={staticFile('videos/survie-2/voix.mp3')} pauseS={(donnees as DonneesVoix).pause ?? undefined} ajout={AJOUT} />
      <Ambiance nom="vent" duree={DUREE_SURVIE_2} volume={0.14} />
      <Sequence from={0} durationInFrames={REVELATION + 20} layout="none">
        <Musique nom="suspense" duree={REVELATION + 20} voix={T.segments} />
      </Sequence>
      <Sequence from={REVELATION} layout="none">
        <Musique nom="documentaire" duree={DUREE_SURVIE_2 - REVELATION} voix={T.segments.map(([d, fi]) => [d - REVELATION, fi - REVELATION] as [number, number])} />
      </Sequence>
      <Effet nom="eau-plouf" a={30} duree={50} volume={0.6} />
      <Effet nom="whoosh" a={P(1).d - 6} duree={20} volume={0.25} />
      <Effet nom="eau-plouf" a={chute + 24} duree={60} volume={0.65} />
      <Effet nom="coeur" a={P(2).d} duree={P(5).d - P(2).d} volume={0.35} />
      <Effet nom="whoosh" a={P(4).d} duree={24} volume={0.25} />
      <Effet nom="clic-bouton" a={P(5).d + 8} volume={0.3} />
      <Effet nom="coeur" a={P(5).d + 10} duree={88} volume={MIX.effet} />
      <Effet nom="ding-bonne-reponse" a={REVELATION} volume={0.4} />
      <Effet nom="carte" a={P(7).d} duree={25} volume={0.4} />
      {['Ceinture.', 'Vitre.', 'Enfants.', 'Dehors.'].map((m) => <Effet key={m} nom="pop" a={M(7, m)} volume={0.35} />)}
      <Effet nom="clic-bouton" a={M(8, 'détaches.')} volume={0.4} />
      <Effet nom="whoosh" a={P(9).d} duree={24} volume={0.25} />
      <Effet nom="carte" a={P(10).d} duree={25} volume={0.4} />
      <Effet nom="eau-plouf" a={sortie} duree={40} volume={0.4} />
      <Effet nom="carte" a={P(12).d} duree={25} volume={0.4} />
      <Effet nom="whoosh" a={P(13).d} duree={24} volume={0.3} />
    </AbsoluteFill>
  );
};
