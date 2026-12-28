# À ta place : règles de la chaîne

Chaîne TikTok francophone d'histoires à dilemme, en plusieurs parties, racontées en « tu ». Rendu 3D : des figurines faites main dans des décors miniatures, avec une lumière de cinéma.
Cette branche (`a-ta-place`) est **indépendante**. Les règles des autres branches ne s'appliquent pas ici. Travaille et pousse uniquement sur `a-ta-place`.

**Modèle : Claude Opus 5.6.** Utilise-le à fond : regarde chaque image que tu calcules, critique-la, corrige-la, recommence. Un premier rendu n'est jamais le rendu final.

## 1. L'histoire (le plus important)

La voix off est déjà écrite dans `scripts/`. Ne la modifie pas, ne la résume pas. L'image sert l'histoire :

- **Le spectateur est le héros.** Quand la voix dit « tu », c'est la figurine TOI qui agit.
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

**Référence visuelle : `marque/reference-serie-1.png`** (code : `src/s1_couloir.py`). C'est le niveau MINIMUM. Fais mieux : cheveux, tissus, mains, décor plus riche.

Commun à toutes les séries (la signature de la chaîne) :
- Figurines à grosse tête, **grands yeux brillants**, petit nez, bouche minuscule. L'émotion passe par les yeux, les sourcils et l'inclinaison de la tête.
- Décors miniatures avec de vrais détails : objets usés, plinthes, poussière, petits accessoires.
- Lumière à deux couleurs : une froide, une chaude. La chaude désigne toujours ce qu'il faut regarder.
- **Rythme image par image** : 12 poses par seconde dans une vidéo à 24 i/s, avec de vraies tenues de pose. C'est voulu : ça fait « animé à la main ».

**Ce qui change à chaque série : matière, palette et éclairage** (voir `scripts/PLAN.md`). Deux séries ne doivent jamais se ressembler. Les personnages sont décrits en haut de chaque série et restent identiques sur les 3 parties.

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

- **Blender en Python** (`pip install bpy`, Python 3.13), moteur Cycles, processeur seul. Briques dans `outils/figurines.py` : matières, figurines, lampes, brume, caméra, `zone()`, `rendre()`. Améliore ce fichier, ne le recopie pas.
- Un fichier par plan ou par lieu dans `src/`, réutilisable d'une partie à l'autre.
- **Méthode pour tenir le temps de calcul** (mesuré sur 2 cœurs, 720x1280, 12 échantillons, débruitage, 3 rebonds) : image complète 55 s, image avec `zone()` 12 s. Donc :
  1. 20 à 28 plans par partie. Pour chaque plan, UNE image complète.
  2. Ensuite, ne recalculer que ce qui bouge avec `zone([objets])`, puis composer sur l'image fixe.
  3. Les mouvements de caméra (zoom lent, glissement, tremblement) se font au montage, en 24 i/s, sur une image calculée 10 % plus large.
  4. Clignements, regards et bouches : petites zones, réutilisées dans le plan.
  5. Un plan rendu n'est jamais recalculé : reprise possible après une coupure. Lance plusieurs plans en parallèle selon `nproc`.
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
