# À ta place : règles de la chaîne

Chaîne TikTok francophone d'histoires à dilemme, en plusieurs parties, racontées en « tu ». Rendu 3D : de vrais personnages, adultes ou enfants, dans des décors riches, avec une lumière de cinéma.
Cette branche (`a-ta-place`) est **indépendante**. Les règles des autres branches ne s'appliquent pas ici. Travaille et pousse uniquement sur `a-ta-place`.

**Modèle : Claude Opus 5.6.** Utilise-le à fond : regarde chaque image que tu calcules, critique-la, corrige-la, recommence. Un premier rendu n'est jamais le rendu final.

## 1. L'histoire (le plus important)

La voix off est déjà écrite dans `scripts/`. Ne la modifie pas, ne la résume pas. L'image sert l'histoire :

- **Le spectateur est le héros.** Quand la voix dit « tu », c'est le personnage TOI qui agit.
- **Première image = le choc.** Dès l'image 0 : l'objet ou le visage choqué en gros plan, et la première phrase en grand. Aucune introduction, aucun logo.
- **Un objet fil rouge par série** (clé, téléphone, ticket, photo, billet). Il apparaît dans chaque partie et c'est toujours l'élément le mieux éclairé.
- **Une révélation toutes les 10 à 15 secondes.** À chaque révélation : changement de plan ET de lumière.
- **Fin coupée net** sur le dernier mot : image fixe, une demi-seconde de silence, noir. Jamais de « abonne-toi », jamais de « la suite au prochain épisode ».
- **Partie 3 :** la dernière image montre les deux choix en même temps. On ne donne jamais la réponse.
- Chaque partie doit se comprendre seule : ne rien exiger des parties précédentes pour lire l'image.
- **Émotion, jamais choc visuel** : aucune blessure, aucun sang, aucun corps, aucun impact montré. On coupe avant.

### Écrire une nouvelle série
Choix impossible avec une heure limite ; un secret que seul « tu » connais ; personne n'est entièrement méchant ; chaque partie répond à une question et en ouvre une pire ; le retournement de la partie 3 change le sens de la partie 1 (indice visible dès le début). 3 parties, 220 à 260 mots chacune (plus d'une minute). Les 3 voix off sont écrites et relues ENSEMBLE avant de produire la première.

## 2. Le style

### Les personnages : de vrais humains (règle du 28 décembre 2026, prioritaire)
**Interdit : têtes rondes, corps de jouet, adultes de la taille d'un enfant.** L'ancienne classe `Perso` et `figurine()` ne servent plus, sauf pour les petites photos encadrées.
- Module : `outils/humains.py` (classe `Humain`), base anatomique libre CC0 dans `outils/humain/`. Exemples : `src/s1_essai_humains.py` (face à face, portrait, maman, animation) et `src/essai_ages.py` (de 6 à 81 ans).
- **Chaque âge a sa taille et ses proportions.** Homme adulte : 1,70 à 1,85 m. Femme adulte : 1,60 à 1,72 m. Personne âgée : un peu voûtée (`tourner('buste', x=.12)`). Enfant de 6 ans : 1,14 m. La tête d'un adulte tient 7 à 7,5 fois dans sa hauteur.
- **Chaque visage est différent** : mâchoire, pommettes, nez, front, lèvres, paupières, avec `visage={...}` (tous les noms sont dans `CIBLES`). Deux personnages ne partagent jamais le même visage. Une famille se ressemble : garde 2 ou 3 réglages communs.
- **Jeu d'acteur :** `expression()` mélange les muscles du visage (`EXPR` : choc, peur, triste, froid, colere, sourire, parle_*). Sourcils, paupières, bouche et regard bougent ensemble. Le regard arrive AVANT la tête (2 à 4 poses). Clignements irréguliers. Mains vivantes (`bras()` : cinématique inverse, `MAIN`).
- **Vêtements :** pull, pantalon, jupe et chaussures sont simulés sur le corps. Crée les autres sur le même principe (veste, chemise, manteau, robe, blouse), avec de vrais cols, boutons et coutures.
- **Cheveux :** mèche par mèche (`boucles`, `ras`, `chignon`, `tresse`, `court`, `carre`).
- **Animation :** construire une fois avec la simulation, puis `rejouer()` à chaque pose de tête, de regard ou d'expression. Si le corps ou les bras bougent beaucoup, reconstruire avec simulation.
- **À améliorer en premier :** jambes trop droites (poids sur une jambe, genou plié), tenue des doigts autour des objets, rides et grain de peau, plis du jean, sourcils poil par poil, tenues trop semblables.

**Références visuelles :** `marque/humains/` (niveau MINIMUM à dépasser). Les décors, la clé, les étiquettes et le montage déjà faits sont validés : garde-les. `marque/reference-serie-1.png` ne vaut plus que pour l'ambiance.

Commun à toutes les séries (la signature de la chaîne) :
- Humains aux proportions réelles, rendus comme dans un film d'animation pour adultes : yeux à peine agrandis, peau vivante, jamais photo-réaliste.
- Décors à taille humaine avec de vrais détails : objets usés, plinthes, poussière, petits accessoires.
- Lumière à deux couleurs : une froide, une chaude. La chaude désigne toujours ce qu'il faut regarder.
- **Rythme image par image** : 12 poses par seconde dans une vidéo à 24 i/s, avec de vraies tenues de pose. C'est voulu : ça fait « animé à la main ».

**Ce qui change à chaque série : lieux, palette, éclairage, visages et tenues** (voir `scripts/PLAN.md`). La « matière » de la série (argile, papier, laine, porcelaine, maquette) s'applique aux décors, aux objets et aux étiquettes, JAMAIS à la forme des visages et des corps. Deux séries ne doivent jamais se ressembler. Les personnages sont décrits en haut de chaque série et restent identiques sur les 3 parties.

Interdit : copier les personnages, le nom, la mise en page ou les histoires d'une autre chaîne ; personne réelle ; marque ou logo ; image ou vidéo générée par IA.

### Les 12 réglages du rendu, dans cet ordre
Ajoute-les UN PAR UN sur l'image test, en regardant l'image après chacun :
1. Texture procédurale (jamais un aplat de couleur)
2. Relief (bump/normales : traces de doigts, coutures, fibres)
3. Carte de rugosité (yeux et objets brillants, vêtements mats)
4. Occlusion ambiante (contact des pieds avec le sol)
5. Éclairage d'ambiance (ciel ou HDRI libre CC0)
6. Ombres douces (grandes sources de lumière)
7. Reflets (vitres, sol mouillé, yeux)
8. Diffusion sous la surface (peau, cire, papier rétroéclairé)
9. Particules (pluie, neige, poussière dans la lumière)
10. Éclairage volumétrique (rayons par une porte ; plans fixes seulement, c'est très lent)
11. Flou de mouvement (sur les panoramiques rapides, au montage)
12. Étalonnage (AgX, contraste moyen, plus froid quand ça tourne mal)

## 3. Affichage

- **Deux compteurs en haut** : ils racontent l'histoire en 2 ou 3 mots et changent à chaque révélation (textes dans le script). Forme : petite étiquette de papier ou de tissu dans la matière de la série, posée légèrement de travers. Pas de rectangles noirs à bord coloré.
- **Sous-titres** mot à mot, 2 à 4 mots, à 68 % de la hauteur, police Bricolage Grotesque ExtraBold (Google Fonts, OFL), blanc cassé, ombre douce, mot clé dans la couleur de l'objet de la série. Ne JAMAIS afficher les balises entre crochets.
- Rien d'important dans les 12 % du haut, les 22 % du bas et les 15 % de droite (boutons TikTok).
- « Partie 1/3 » en petit pendant les 2 premières secondes seulement.

## 4. Technique

- **Blender en Python** (`pip install bpy`, Python 3.13), moteur Cycles, processeur seul. Briques dans `outils/figurines.py` : matières, lampes, brume, caméra, `zone()`, `rendre()`. Améliore ce fichier, ne le recopie pas.
- Un fichier par plan ou par lieu dans `src/`, réutilisable d'une partie à l'autre.
- **Méthode pour tenir le temps de calcul** (mesuré sur 2 cœurs, 720x1280, 12 échantillons, débruitage, 3 rebonds) : image complète 55 s, image avec `zone()` 12 s. Donc :
  1. 20 à 28 plans par partie. Pour chaque plan, UNE image complète.
  2. Ensuite, ne recalculer que ce qui bouge avec `zone([objets])`, puis composer sur l'image fixe.
  3. Les mouvements de caméra (zoom lent, glissement, tremblement) se font au montage, en 24 i/s, sur une image calculée 10 % plus large.
  4. Clignements, regards et bouches : petites zones, réutilisées dans le plan.
  5. Un plan rendu n'est jamais recalculé : reprise possible après une coupure. Lance plusieurs plans en parallèle selon `nproc`.
- **Temps mesurés pour les humains** (2 cœurs) : construction avec tissu 15 à 30 s par personnage ; chaque nouvelle pose avec `rejouer()` environ 25 s en 540x960 à 12 échantillons ; image fixe 1080x1920 à 26 échantillons, 5 à 10 min. Relance le calcul par paquets de 40 poses pour garder la mémoire propre, et saute les images déjà calculées.
- Sortie : 1080x1920, 24 i/s, H.264, AAC. Compteurs et sous-titres dessinés à la taille finale, après l'agrandissement.
- **Son** : voix au premier plan (−14 LUFS), ambiance du lieu, bruitages précis (clé, papier, porte), une nappe musicale très basse qui s'arrête à chaque révélation. Sons libres de droits ou synthétisés.

## 5. Commande `#place S.P` (exemple : `#place 1.2` = série 1, partie 2)

1. Lis `scripts/serie-S/P.md` et l'entête de `scripts/serie-S/README.md`.
2. Voix : `videos/S.P/voix.wav` (ou .mp3). Si je la joins au message, copie-la là. Durée de la vidéo = durée de la voix + 0,5 s.
3. Cale chaque mot (whisper si disponible, sinon alignement avec le texte sans les balises).
4. **Première partie d'une série seulement :** rends 3 images fixes (première image, révélation, dernière image) puis 5 secondes animées. Montre-les-moi, donne le temps de calcul prévu, et ATTENDS mon accord. Pour les parties suivantes, continue directement.
5. Rends tous les plans, monte, ajoute compteurs, sous-titres et sons.
6. **Contrôle :** regarde une image par plan et les 3 premières secondes image par image. Cherche : objet qui flotte, mains qui traversent, yeux qui louchent, texte coupé, visage dans le noir, personnage qui change d'une partie à l'autre. Corrige avant de livrer.
7. Écris `videos/S.P/legende.txt`, commit, push, et envoie-moi `out/S.P.mp4`.

Le dépôt est public : ne pousse jamais les vidéos de référence ni les fichiers de voix.

## 6. Le style « série 3D » (branche `style-serie-3d`)

Style d'une série d'animation 3D de studio. **Sur cette branche, il remplace les visages, les vêtements et le rythme du §2.** Tout le reste (histoire, affichage, son) ne change pas. Tout est en code, tout est inventé : aucun personnage, costume, symbole, lieu signature ou logo d'une série existante.

### Fichiers
- `outils/serie3d.py` : pierre, bois, verre, pavés, ciel, soleil, lumière des personnages (`eclairer`), caméra, finition.
- `outils/vedette.py` : personnages (`Vedette`, construite sur `Humain`), mèches, yeux, vêtements. `creer_nora()`, `creer_ilyes()`.
- `src/serie3d/cour.py` (décor), `planche.py` (face, profil, visage), `film.py` (jeu, caméra, brouillon et rendu final).

### Personnages
- 6,5 têtes de haut, silhouette fine, jambes longues, grands yeux, petit nez, mâchoire nette. **Jamais de tête ronde.**
- Peau lisse, joues et nez légèrement roses, lumière diffusée sous la surface.
- Cheveux : 25 à 40 grosses mèches sculptées qui se chevauchent, pointes fines, long reflet, stries en relief. Jamais poil par poil.
- Yeux : iris clair en bas, foncé en haut, un grand reflet et un petit, cils marqués **sans ombre portée** (sinon une tache salit la joue).
- Vêtements : coutures piquées, ourlets, bords-côtes, plis aux coudes et aux genoux. Chaque vêtement a sa couleur ; pas d'orange ou de rose sur le bout d'une chaussure (on croit voir des orteils).
- NORA : peau brune, cheveux courts bordeaux, veste jaune, pantalon large bleu marine, baskets blanches. ILYES : cheveux noirs bouclés, sweat vert d'eau, jean clair. Ils ne changent jamais.

### Décor
- Vrais volumes : murs épais, portes enfoncées, moulures en plusieurs profils, arêtes arrondies de 1 à 2 cm. Deux faces ne sont jamais dans le même plan.
- Pierre : joints fins (2 mm de relief), teinte qui varie de 5 à 8 % par bloc, grandes taches douces, rugosité 0,8. Jamais d'aplat.
- Fond un peu moins saturé que les personnages.

### Lumière
- Soleil chaud à 45 degrés, ombres nettes au pied et douces plus loin, bleu-violet, jamais noires.
- Toujours `eclairer()` : liseré derrière chaque personnage, rebond chaud du sol sur le visage. Halo léger sur les zones brillantes.
- Émotion forte = le décor disparaît : ciel étoilé, aplats rayés, liseré coloré.

### Animation
- Pose forte tenue 6 à 10 images, puis déplacement en 3 à 5 images. La classe `Jeu` ajoute seule l'anticipation, le dépassement et le retour.
- Ordre : regard, tête, corps, mains. Cheveux et vêtements suivent avec 2 à 3 images de retard (`trace`).
- 24 poses par seconde pour les gestes rapides, 12 pour les poses calmes.
- Caméra continue ; les coupes se cachent dans un filé. Vrai flou de mouvement, sauf à travers une coupe.
- Les personnages remplissent l'image : au moins la moitié de la hauteur, sauf plan d'ensemble bref.
- Jambe d'appui presque tendue. Descendre le bassin de plus de 1 cm plie les deux genoux et fait pencher le corps en arrière.

### Méthode
1. Décor seul. 2. Personnages : face, profil, visage. 3. Brouillon sans matières (`python src/serie3d/film.py brouillon out/serie3d/brouillon 0 240`). 4. Donner le temps de calcul et **ATTENDRE l'accord**. 5. Rendu final (`film.py final`).
- Après chaque image : la regarder, dire ce qui fait amateur, corriger, recommencer. Vérifier mains, bras croisés et contacts sous deux angles.
- Les images déjà calculées sont sautées : couper le film en 3 morceaux lancés en même temps, et reprendre après une coupure.
- Aucune simulation de tissu : le personnage est construit une fois, puis chaque pose se calcule en moins d'une seconde.
- Temps mesurés (4 cœurs, 1080x1920, 24 échantillons, une image à la fois) : très gros plan 216 s, cour avec personnages 105 à 135 s, toits 47 s, ciel étoilé 41 s, écran coupé 26 s. Film de 10 s : environ 5 h 45. Brouillon en 360x640 : environ 25 min.
- Mise au point : la vérifier sur chaque plan (iris, personnage qui arrive), avec `f` élevé (9) en très gros plan.
