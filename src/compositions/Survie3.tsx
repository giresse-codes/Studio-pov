import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Camera, Plan} from '../camera/Camera';
import {APPART, AppartIncendie, PORTE, SOL_APPART} from '../decors/AppartIncendie';
import {clamp, prog} from '../lib/anim';
import {Ambiance, Effet, MIX, Musique, Voix} from '../lib/sons';
import {C} from '../lib/theme';
import {creerTiming, DonneesVoix} from '../lib/timing';
import {assis, clignement, debout, Expression, marcher, Pose, Smartphone, sursaut, Toi} from '../personnages';
import {
  CarteAbonne, CarteJeu, CarteOuverture, EcranChoix, Etiquette, HUD, SchemaDeuxChoix, SchemaEquation, SchemaFumeeBas, SchemaListe, SousTitres, TexteHook,
  valeurAnimee,
} from '../ui';
import donnees from '../../videos/survie-3/mots.json';

/** #survie 3 — « Incendie dans l'immeuble » (ton grave, aucun humour) */
const AJOUT = 90; // 0,9 s de silence à la [pause] : on ajoute 3 s pour le compte à rebours
const T = creerTiming(donnees as DonneesVoix, {
  ajout: AJOUT,
  cles: ['porte', 'erreur.', 'réveille.', "L'alarme", 'fumée', 'cinquième', 'tiède.', "l'escalier.", 'restes', 'quoi ?', 'tue', 'connaissance.', 'enfumé.',
    'entrer.', 'bouclier.', 'Serviettes', '18', '112 :', 'fenêtre.', 'saute', 'dégagé,', "l'escalier,", "l'ascenseur.", 'fermes', 'bas :', 'sol.',
    'détecteur', 'soir.', 'large.'],
});
export const DUREE_SURVIE_3 = T.fin + 60;

const P = T.phrase;
const M = T.mot;
const REVELATION = P(6).d;
const SOMBRE = '#0b0d1f';
const X_LIT = 420;
const X_PORTE = PORTE.x - 110;
const X_FENETRE = 1050;

export const Survie3: React.FC = () => {
  const f = useCurrentFrame();

  // ---------------- Toi ----------------
  const reveil = M(1, 'réveille.');
  const dMarche = P(2).d + 6, fMarche = M(2, 'touches');
  const dRecul = REVELATION + 30;
  const dServ = M(8, 'Serviettes');
  const dTel = P(9).d;
  let x = X_LIT;
  let pose: Pose = debout(f);
  let expr: Expression = 'concentre';
  let couche = false;
  let mainToi: React.ReactNode;
  const vers = (a: number, b: number, d: number, fi: number) => interpolate(f, [d, fi], [a, b], {...clamp, easing: Easing.inOut(Easing.sin)});
  const poigne: Pose = {...debout(f), epauleAv: 85, coudeAv: 10, buste: 4};
  if (f < P(1).d) {
    x = X_PORTE; pose = {...poigne, epauleAv: 80 + Math.sin(f / 6) * 4}; expr = 'panique';
  } else if (f < reveil) {
    couche = true; expr = 'neutre';
  } else if (f < dMarche) {
    x = X_LIT + 80; pose = sursaut(assis(f), f - reveil); expr = 'panique';
  } else if (f < fMarche) {
    x = vers(X_LIT + 80, X_PORTE, dMarche, fMarche); pose = marcher(f - dMarche); expr = 'concentre';
  } else if (f < REVELATION) {
    x = X_PORTE;
    pose = f < P(3).d ? {...debout(f), epauleAv: 80, coudeAv: 0} : poigne;
    expr = f < M(2, 'tiède.') ? 'concentre' : 'panique';
  } else if (f < dServ) {
    x = vers(X_PORTE, X_PORTE - 90, dRecul, dRecul + 20); pose = debout(f); expr = 'concentre';
  } else if (f < dTel) {
    x = X_PORTE - 40; pose = {...debout(f), buste: 45, epauleAv: 40, coudeAv: 20, epauleAr: 30, coudeAr: 20}; expr = 'concentre';
  } else if (f < M(9, 'Montre-toi')) {
    x = vers(X_PORTE - 40, X_FENETRE + 120, dTel, dTel + 26); pose = f < dTel + 26 ? marcher(f - dTel) : {...debout(f), epauleAv: 150, coudeAv: 160};
    expr = 'concentre'; mainToi = <Smartphone ecran="#3ee07a" />;
  } else {
    x = X_FENETRE + 120; pose = {...debout(f), epauleAv: 135 + Math.sin(f / 4) * 14, coudeAv: -45}; expr = f < P(12).d ? 'concentre' : 'soulage';
  }
  const sensToi: 1 | -1 = f >= M(9, 'Montre-toi') || (f >= dTel && f < dTel + 26) ? -1 : 1;

  // ---------------- décor ----------------
  const serviettes = interpolate(f, [dServ + 6, dServ + 20], [0, 1], clamp);
  const fumeeSousPorte = f < P(2).d ? (f < P(1).d ? 1 : 0) : 1 - serviettes;
  const fumeeCouloir = interpolate(f, [0, REVELATION, T.fin], [0.3, 0.55, 0.85], clamp);

  // ---------------- Caméra ----------------
  const porte = {x: PORTE.x - 60, y: 1250, zoom: 1.6};
  const plans: Plan[] = [
    {a: 0, x: PORTE.x - 120, y: 1380, zoom: 2.0},
    {a: 6, ...porte, duree: 40},
    {a: P(1).d - 6, x: X_LIT + 40, y: 1250, zoom: 1.5, duree: 14},
    {a: M(1, "L'alarme") - 4, x: 900, y: 700, zoom: 1.4, duree: 14},
    {a: P(2).d - 4, x: PORTE.x - 140, y: 1420, zoom: 2.0, duree: 14},
    {a: dMarche + 20, x: 1500, y: 1200, zoom: 1.3, duree: 30},
    {a: M(2, 'touches') - 4, ...porte, duree: 14},
    {a: P(4).d - 6, x: 1700, y: 1050, zoom: 1.0, duree: 20},
    {a: P(8).d - 6, ...porte, duree: 18},
    {a: dTel - 6, x: 1150, y: 1150, zoom: 1.35, duree: 26},
    {a: P(12).d - 6, x: 950, y: 600, zoom: 1.5, duree: 20},
    {a: P(13).d - 6, x: 1300, y: 1050, zoom: 1.0, duree: 30},
  ];

  // ---------------- HUD ----------------
  const minutes = interpolate(f, [0, T.fin], [3 * 60 + 20, 3 * 60 + 23], clamp);
  const heure = `0${Math.floor(minutes / 60)}:${String(Math.floor(minutes % 60)).padStart(2, '0')}`;
  const energie = valeurAnimee(f, [[0, 0.8], [reveil, 0.7], [M(2, 'tiède.'), 0.5], [P(4).d, 0.4], [M(8, 'bouclier.'), 0.55], [dServ + 20, 0.62], [M(9, 'bloqué ».'), 0.66]], 20);
  const alerte = Math.max(0, Math.min(1, (0.85 - energie) / 0.45));

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <Camera plans={plans} largeur={APPART.largeur} hauteur={APPART.hauteur} derive={1.2}
        secousse={interpolate(f, [reveil, reveil + 3, reveil + 12], [0, 0.6, 0], clamp)}>
        <AppartIncendie frame={f} fumeeCouloir={fumeeCouloir} fumeeSousPorte={fumeeSousPorte} serviettes={serviettes}>
          {couche ? (
            <g transform={`translate(${X_LIT + 250},${1340}) rotate(-90)`}>
              <Toi pose={debout(f)} expression="neutre" echelle={0.75} cligne={1} />
            </g>
          ) : (
            <g transform={`translate(${x},${SOL_APPART})`}>
              <Toi pose={pose} expression={expr} sens={sensToi} echelle={1.2} cligne={clignement(f)} mainAv={mainToi} />
            </g>
          )}
        </AppartIncendie>
      </Camera>

      {/* 1. HOOK */}
      <TexteHook texte="N’OUVRE PAS CETTE PORTE." fin={60} y={420} />

      {/* 2. SITUATION */}
      <CarteOuverture debut={P(1).d} fin={reveil + 10} lignes={['DIMANCHE • 03:20', 'Immeuble – 5e étage', 'Toi, réveillé en sursaut']} y={560} />
      <Etiquette a={M(1, "L'alarme")} fin={P(2).d - 4} x={540} y={1250} texte="🚨 L’ALARME HURLE" fond={SOMBRE} couleur={C.rouge} rot={0} taille={56} />
      <Etiquette a={M(2, 'fumée')} fin={dMarche + 10} x={540} y={720} texte="DE LA FUMÉE SOUS LA PORTE" fond={SOMBRE} couleur="#c9ccd6" rot={0} taille={48} />
      <Etiquette a={M(2, 'cinquième')} fin={M(2, 'touches') - 2} x={540} y={720} texte="5e ÉTAGE" fond={SOMBRE} couleur="#fff" rot={0} taille={60} />
      <Etiquette a={M(2, 'tiède.')} fin={P(3).d + 10} x={540} y={720} texte="✋ LA PORTE EST TIÈDE" fond={SOMBRE} couleur={C.orange} rot={0} taille={54} />

      <SchemaDeuxChoix debut={P(4).d} fin={P(5).d - 4} a1={P(4).d + 2} a2={M(4, 'restes')} titre="2 CHOIX" icone1="🏃" texte1="Foncer vers l’escalier" icone2="🚪" texte2="Rester chez toi" />

      {/* 3. TU FERAIS QUOI ? */}
      <EcranChoix debut={P(5).d - 4} fin={REVELATION + 34} vert="Foncer vers l’escalier" rouge="Rester dans l’appartement" bonne="rouge" revelation={REVELATION} />

      {/* 4. RÉPONSE + EXPLICATION */}
      <SchemaEquation debut={REVELATION + 40} fin={P(7).d - 4} titre="CE QUI TUE" termes={[
        {a: M(6, 'fumée'), icone: '💨', texte: 'La fumée'}, {a: M(6, 'respirations'), icone: '🫁', texte: 'Quelques respirations'},
      ]} resultat={{a: M(6, 'connaissance.'), icone: '😵', texte: 'PERTE DE CONNAISSANCE'}} />
      <SchemaListe debut={P(7).d} fin={P(8).d - 4} titre="LES SIGNES" items={[
        {a: M(7, 'Fumée'), icone: '💨', texte: 'Fumée sous la porte', couleur: C.rouge},
        {a: M(7, 'tiède :'), icone: '✋', texte: 'Porte tiède', couleur: C.rouge},
        {a: M(7, 'couloir'), icone: '🚫', texte: 'Le couloir est enfumé', couleur: C.rouge},
        {a: M(7, 'Ouvrir,'), icone: '🚪', texte: 'Ouvrir = la faire entrer', couleur: C.jaune},
      ]} />
      <Etiquette a={M(8, 'bouclier.')} fin={dServ - 2} x={540} y={720} texte="🛡️ TA PORTE FERMÉE = UN BOUCLIER" fond={SOMBRE} couleur="#fff" rot={0} taille={44} />
      <Etiquette a={dServ} fin={P(9).d - 4} x={540} y={720} texte="💧 SERVIETTES MOUILLÉES EN BAS" fond={SOMBRE} couleur="#7fc6ff" rot={0} taille={46} />
      <CarteJeu debut={P(9).d} fin={M(9, 'Montre-toi') - 4} surTitre="APPELLE" titre="18 ou 112" y={1020} largeur={940}
        detail="Adresse · étage · « je suis bloqué »." />
      <Etiquette a={M(9, 'Montre-toi')} fin={M(9, 'saute') - 2} x={540} y={560} texte="🪟 MONTRE-TOI À LA FENÊTRE" fond={SOMBRE} couleur="#fff" rot={0} taille={48} />
      <Etiquette a={M(9, 'saute')} fin={P(10).d - 4} x={540} y={560} texte="✕ NE SAUTE PAS" fond={SOMBRE} couleur={C.rouge} rot={0} taille={64} />
      <SchemaListe debut={P(10).d} fin={P(11).d - 4} titre="COULOIR SANS FUMÉE ?" items={[
        {a: M(10, 'sors.'), icone: '✅', texte: 'Là seulement, tu sors', couleur: C.vert},
        {a: M(10, "l'escalier,"), icone: '🏃', texte: 'Par l’escalier', couleur: C.vert},
        {a: M(10, "l'ascenseur."), icone: '🛗', texte: 'JAMAIS l’ascenseur', couleur: C.rouge},
        {a: M(10, 'fermes'), icone: '🚪', texte: 'Ferme ta porte derrière toi', couleur: C.jaune},
      ]} />
      <SchemaFumeeBas debut={P(11).d} fin={P(12).d - 4} aBas={M(11, 'reste')} aAir={M(11, "l'air")} />
      <CarteJeu debut={M(12, 'Vérifie')} fin={P(13).d - 6} surTitre="RÈGLE" titre="Vérifie ton détecteur ce soir" y={1040} largeur={940}
        detail="C’est lui qui te réveille. Teste-le avec son bouton." />

      {/* 5. ACCROCHE FINALE */}
      <Etiquette a={P(13).d + 4} fin={T.fin + 40} x={540} y={760} texte="PROCHAINE SITUATION : 🌊" fond={SOMBRE} couleur="#fff" rot={0} taille={56} />
      <CarteAbonne debut={M(13, 'large.') + 6} fin={DUREE_SURVIE_3} y={1600} />

      <HUD valeur={0} texteValeur={heure} unite="" libelle="ÉNERGIE" barre={energie} icone="❤️" alerte={alerte} apparition={4} />
      <SousTitres mots={T.mots} y={1440} />

      {/* ---------------- SONS ---------------- */}
      <Voix src={staticFile('videos/survie-3/voix.mp3')} pauseS={(donnees as DonneesVoix).pause ?? undefined} ajout={AJOUT} />
      <Ambiance nom="vent" duree={DUREE_SURVIE_3} volume={0.08} />
      <Sequence from={0} durationInFrames={REVELATION + 20} layout="none">
        <Musique nom="suspense" duree={REVELATION + 20} voix={T.segments} />
      </Sequence>
      <Sequence from={REVELATION} layout="none">
        <Musique nom="documentaire" duree={DUREE_SURVIE_3 - REVELATION} voix={T.segments.map(([d, fi]) => [d - REVELATION, fi - REVELATION] as [number, number])} />
      </Sequence>
      <Effet nom="coeur" a={0} duree={P(1).d} volume={0.35} />
      {Array.from({length: 6}).map((_, i) => <Effet key={i} nom="buzzer-erreur" a={M(1, "L'alarme") + i * 20} duree={14} volume={0.18} />)}
      <Effet nom="pas" a={dMarche} duree={fMarche - dMarche} volume={0.3} />
      <Effet nom="coeur" a={M(2, 'tiède.')} duree={P(5).d - M(2, 'tiède.')} volume={0.4} />
      <Effet nom="whoosh" a={P(4).d} duree={24} volume={0.25} />
      <Effet nom="clic-bouton" a={P(5).d + 8} volume={0.3} />
      <Effet nom="coeur" a={P(5).d + 10} duree={88} volume={MIX.effet} />
      <Effet nom="ding-bonne-reponse" a={REVELATION} volume={0.4} />
      <Effet nom="whoosh" a={REVELATION + 40} duree={24} volume={0.25} />
      <Effet nom="whoosh" a={P(7).d} duree={24} volume={0.25} />
      <Effet nom="eau-plouf" a={dServ + 6} duree={30} volume={0.25} />
      <Effet nom="carte" a={P(9).d} duree={25} volume={0.4} />
      <Effet nom="whoosh" a={P(10).d} duree={24} volume={0.25} />
      <Effet nom="whoosh" a={P(11).d} duree={24} volume={0.25} />
      <Effet nom="carte" a={M(12, 'Vérifie')} duree={25} volume={0.4} />
      <Effet nom="whoosh" a={P(13).d} duree={24} volume={0.3} />
    </AbsoluteFill>
  );
};
