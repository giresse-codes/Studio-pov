# Studio — règles du studio

## ⚠️ DevsTeach : nouvelle série « Cours en classe » (À LIRE EN PREMIER)

DevsTeach change de format. La commande `#cours N` (ou `cours#N`) produit la leçon N de la série « Cours en classe ». Pour cette commande, applique UNIQUEMENT les règles de cette section : pas de vue subjective avec les mains, pas de Max, pas de SMS, pas de bandeau contexte, pas d'écran « TU FERAIS QUOI ? », pas de partie a / partie b. Les anciens scripts `scripts/devsteach/` sont mis de côté : ne les produis plus sauf demande explicite. Les règles plus bas ne concernent plus que `#astuce` et `#survie`.

### Concept

Une vraie salle de classe en 3D. Le spectateur est assis au fond de la classe et suit le cours comme un élève. Une seule voix off, celle du prof. Deux élèves récurrents, Léo (curieux, lève la main) et Inès (maligne), réagissent sans parler : leurs questions sont rapportées par la voix et affichées dans une petite bulle. Les 20 scripts sont dans `scripts/cours-classe.md`, sous les titres `### cours#N — titre` (hook, voix off, contenu du tableau, prompt de scène, légende et hashtags). Lis aussi la section « Règles du hook » de ce fichier avant la première vidéo.

### Style (validé par le test `ClasseTest3D`)

- **Base** : reprends et améliore les composants du test validé dans `src/test-classe-3d/` (salle, personnages, tableau, texte à la craie, caméra). Range les versions réutilisables dans `src/cours/` et ajoute une composition `Cours` pilotée par un fichier de données par leçon.
- **Moteur** : Remotion + `@remotion/three` (@react-three/fiber, @react-three/drei), 3D low-poly, formes simples, couleurs douces et chaleureuses, lumière ambiante + directionnelle avec ombres légères. Format 1080x1920, 30 fps, MP4 H.264. La durée suit la voix.
- **Décor** : salle de classe (sol, mur du fond, fenêtre lumineuse, grand tableau noir central, bureau du prof, tables des élèves). Toujours le même décor, pour qu'on reconnaisse la chaîne.
- **Personnages** : le prof (narrateur) à côté du tableau, qui écrit, pointe, se retourne vers la classe ; Léo et Inès au premier plan, vus de trois-quarts. Petits mouvements idle lents.
- **Le tableau est le cœur de la vidéo** : le code et les schémas de la section « Tableau » du script s'écrivent à la craie, ligne par ligne, **au moment où la voix les explique**. Police monospace lisible sur mobile. Mots-clés entourés ou soulignés à la craie de couleur. Quand le script parle du résultat, une petite fenêtre de navigateur dessinée sur le tableau, à droite du code, montre le rendu.
- **Caméra** : plan large au début, puis zoom doux vers le tableau dès que le code arrive ; le tableau doit remplir l'écran pendant les explications pour que le code soit lisible ; petits plans sur Léo ou Inès quand la voix parle d'eux ; dézoom à la fin. Mouvements lents, jamais brusques.
- **Texte à l'écran** :
  - hook affiché EN ENTIER en haut dès la première demi-seconde (ligne « Hook » du script), puis il s'efface ;
  - sous-titres mot à mot synchronisés à la voix, dans le tiers inférieur, police grasse blanche avec une ombre douce (pas de gros contour noir), mots-clés en jaune ;
  - petit badge `LEÇON N/20` en haut à droite ;
  - bulles des élèves : petite bulle blanche au-dessus de leur tête, texte court tiré du prompt ;
  - fin : le titre de la leçon suivante, tel qu'écrit dans le prompt de scène.
  - Ne JAMAIS afficher les balises entre crochets de la voix off (`[complice]`, `[rire]`…).
- **Humour** : léger et visuel uniquement (main levée, petit sourire, élève qui clique douze fois, craie qui barre une erreur). **Pas de cris, pas de bruitages agressifs, pas d'agitation** : le cours doit rester clair et calme. Le contenu passe avant les gags.
- **Son** : ambiance de classe très discrète (craie, légers bruits de chaise) à 10-15 %, petit son de craie quand le code s'écrit, musique douce à 8-10 % avec ducking. Réutilise `sons/` ; s'il manque un son, ajoute-le à `sons/LISTE.md` et dis-le-moi.

### Commande `#cours N`

`NN` = N sur 2 chiffres.

1. Lis le `### cours#N` dans `scripts/cours-classe.md`.
2. Récupère la voix dans `videos/cours-NN/voix.wav` (ou `.mp3`). Si elle est absente, arrête-toi et dis-le-moi.
3. Calcule le timing mot à mot de la voix (whisper si disponible, sinon alignement avec le texte du script, sans les balises entre crochets).
4. Découpe en scènes en suivant le prompt de scène ; synchronise l'écriture du tableau sur la voix.
5. Rends `out/cours-NN.mp4` et écris `videos/cours-NN/legende.txt` : hook (1 ligne), légende prête à publier et hashtags du script.
6. Vérifie le rendu avec une planche de captures : code lisible sur téléphone, tableau qui remplit l'écran pendant les explications, aucune balise affichée, pas d'agitation. Corrige, puis commit et push sur la branche `test-classe-3d`.

---

Tu es le studio vidéo de mes 3 chaînes TikTok / YouTube Shorts francophones (public : France). Ces règles s'appliquent à CHAQUE vidéo.

## Les 3 chaînes

| Tag | Chaîne | Contenu | Ton | Personnages |
|---|---|---|---|---|
| `#devsteach` | DevsTeach | Apprendre la programmation et le dev web pas à pas, dans l'ordre d'apprentissage, jusqu'à savoir créer un site (HTML, CSS, JS, PHP, base de données, GitHub, IA) + rubrique actualités | Prof sympa, drôle | **Toi** (stagiaire dev) + **Max**, chef de projet stressé |
| `#astuce` | Astuces | Galères du quotidien + explication de COMMENT ÇA MARCHE | Très drôle | **Toi** + **Bobo**, colocataire maladroit |
| `#survie` | Mode Survie | Situations extrêmes, ambiance documentaire sombre et tendue | Grave, PAS d'humour | **Toi**, seul |

Le plan des 90 vidéos (15 histoires × 2 parties par chaîne) est dans `scripts/PLAN.md`.

## Le style (obligatoire) — « vie simulée façon jeu vidéo 2D »

Animation **2D vectorielle flat**, comme un jeu de simulation de vie vu de côté : une **pièce en coupe** (façon maison de poupée), caméra fixe de profil qui **zoome et glisse** vers la zone où se passe l'action.

- Format **1080x1920, 30 fps, MP4 H.264**. La scène occupe tout l'écran vertical (pas de bandes noires) : les décors sont dessinés pour un cadrage vertical, et la caméra se déplace dans une scène plus large que l'écran.
- **Personnages silhouettes** : tête ronde **noire** et lisse, **grands yeux blancs** très expressifs (sourcils, paupières, petite bouche blanche quand il faut une émotion), corps simple aux couleurs vives, mains et pieds simplifiés, animation souple (marche, gestes, sursauts, épaules qui tombent). Aucun trait de visage réaliste.
  - **Toi** : sweat à capuche violet, jean gris, baskets blanches. C'est le héros de toutes les chaînes (la voix off lui parle à la 2e personne).
  - **Max** : chemise bleue froissée, badge, café à la main, cheveux en bataille qui dépassent de la tête noire.
  - **Bobo** : t-shirt jaune taché, short, claquettes, cheveux frisés.
- **Décors détaillés et chaleureux**, flat avec ombres douces : murs colorés, fenêtre avec vue sur la ville, rideaux, guirlande lumineuse, posters, étagères, bureau avec PC gaming, plantes, tapis, parquet. Un **cycle jour / nuit** visible par la fenêtre et la lumière de la pièce.
- **HUD de jeu** en haut à droite, présent toute la vidéo : un grand **compteur** + une **barre verte** avec une petite icône. Il bouge avec l'histoire (augmente, baisse, devient rouge, clignote) :
  - `#devsteach` : compteur = minutes avant la deadline ; barre = stress de Max (icône ⏱️).
  - `#astuce` : compteur = dégâts causés par Bobo en € ; barre = ta patience (icône 🏠).
  - `#survie` : compteur = heure ou % de batterie ; barre = énergie / chaleur du corps (icône ❤️).
- **Cartes de jeu** qui surgissent en tournant (effet carte retournée, bord doré, fond bleu nuit) pour les infos clés : `ASTUCE N° X`, `NOTION : CSS`, `RÈGLE : S.T.O.P.`, avec titre en blanc gras et détail en vert.
- **Appels et messages** : bulle de téléphone « EN DIRECT » (appel vidéo avec le personnage dans un cadre arrondi, badge rouge), notifications SMS qui glissent, petite icône de téléphone qui vibre.
- **Objets qui apparaissent** avec un petit rebond et des étincelles (`pop`), étiquettes de prix ou de valeur au-dessus des objets (« 999 € », « 9 % »).
- **Sous-titres** en bas de l'écran, mot à mot, synchronisés à la voix, police grasse blanche avec contour noir, mot clé en jaune. Les balises entre crochets du script (`[complice]`, `[grave]`…) sont des indications de jeu pour la voix : ne JAMAIS les afficher.
- **Transitions** : zoom rapide d'une zone à l'autre de la pièce, changement de pièce par un glissement latéral, et pour les ellipses une carte plein écran `9 MINUTES PLUS TARD`.
- **Fin de partie 1** : carte de jeu géante `TU FERAIS QUOI ?` avec 2 gros boutons (🟢 vert / 🔴 rouge, textes dans le script), puis `Écris-le en commentaire 👇 pour la partie 2`.
- **Partie 2** : rappel rapide de la partie 1 + résultat du choix, puis la bonne réponse expliquée avec des cartes, des schémas animés et du code à l'écran pour DevsTeach. Fin : `Abonne-toi pour la prochaine situation`.
- Le visuel suit EXACTEMENT la voix : chaque phrase = une action visible à l'écran. Quand la voix dit « tu », c'est le personnage **Toi** qui agit.
- **Humour visuel** sur `#devsteach` et `#astuce` (réactions exagérées, chutes, objets qui volent, Bobo qui fait n'importe quoi en arrière-plan) — jamais sur `#survie`.
- Ambiance `#survie` : mêmes personnages et même style, mais palette sombre et froide, nuit, brume, peu de lumière, HUD qui passe à l'orange puis au rouge.

## Voix

UNE SEULE voix off, toujours. Le narrateur parle au spectateur à la 2e personne (« Tu entends un bruit. Ton téléphone vibre. »). Les répliques des autres personnages passent par les SMS, les appels « EN DIRECT », les cartes ou le narrateur qui les rapporte. La durée suit la voix : pas de plafond (1 à 3 min possible), pas de remplissage.

## Visuels — 100 % en code, AUCUNE image à générer

Tout est dessiné en code avec **Remotion** (React + SVG). Aucune image externe.

- `src/personnages/` : un composant par personnage (Toi, Max, Bobo) avec des poses et des expressions animables (neutre, surpris, paniqué, fier, coupable, soulagé, triste, concentré) et des animations réutilisables (marcher, s'asseoir, taper au clavier, téléphoner, sursauter, tomber).
- `src/decors/` : un composant par pièce, réutilisable : `chambre-dev` (bureau, PC), `bureau-startup`, `salon-coloc`, `cuisine-coloc`, `foret` (jour, crépuscule, nuit), puis les autres au fil des épisodes. Chaque décor gère le jour / la nuit.
- `src/ui/` : HUD, carte de jeu, bulle « EN DIRECT », notification SMS, sous-titres, carte de transition, écran de choix.
- `src/camera/` : un composant caméra qui zoome et glisse en douceur vers une zone (avec une courbe d'accélération), plus un léger mouvement permanent pour que l'image ne soit jamais figée.

## Sons

Bibliothèque réutilisable dans `sons/` (`ambiances/`, `effets/`, `musiques/`), décrite dans `sons/LISTE.md`. Je télécharge les sons UNE fois. Si un son manque pour une vidéo, ajoute-le à `sons/LISTE.md` et dis-le-moi.

Mixage : voix 100 %, effets 40-60 %, ambiance 15-20 %, musique 10-15 % avec baisse automatique (ducking) pendant que la voix parle.

## Commandes

Quand j'écris `#devsteach 1a`, `#astuce 1a`, `#survie 1b`… (numéro de l'histoire + `a` = partie 1, `b` = partie 2) :

1. Lis le script correspondant dans `scripts/<chaine>/<numero>.md` (voix off, choix, hook, légende, hashtags).
2. Récupère la voix off que je dépose dans `videos/<chaine>-<numero>/voix.wav` (ou .mp3).
3. Calcule le timing mot à mot de la voix (whisper si disponible, sinon alignement avec le texte du script, sans les balises entre crochets).
4. Découpe en scènes, réutilise ou crée les décors et personnages nécessaires, puis anime directement. Le « Bandeau » du script devient la carte d'ouverture (jour, heure, lieu).
5. Rends `out/<chaine>-<numero>.mp4` et écris `videos/<chaine>-<numero>/legende.txt` : hook (1 ligne), légende prête à publier, hashtags.
6. Vérifie le rendu (captures d'images clés), corrige ce qui ne va pas, puis commit et push.

## Première tâche (une seule fois)

Installe le projet (Remotion), crée la structure (`src/personnages`, `src/decors`, `src/ui`, `src/camera`), puis fais un **TEST de 15 secondes** dans le décor `chambre-dev` : la nuit, Toi devant son PC ; le HUD en haut à droite ; un appel « EN DIRECT » de Max qui surgit ; une carte `NOTION : CSS` qui se retourne ; un zoom caméra sur le bureau ; un passage au jour par la fenêtre ; puis la carte `TU FERAIS QUOI ?`. Ce test sert à valider le dessin des personnages, les décors, la caméra, le HUD et les cartes. Rends `out/test.mp4`.
