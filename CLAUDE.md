# Vu de dedans : règles de la chaîne

Chaîne TikTok francophone qui montre comment les choses fonctionnent, en 3D, dans un monde ouvert en plein jour.
Cette branche est indépendante. Les règles des autres branches (2D flat, personnages, HUD, Finance sombre et néon) ne s'appliquent pas ici. Travaille et pousse uniquement pour `vu-de-dedans`.

## Références

Je joins 2 vidéos au premier message. Elles ont été faites avec Claude Code : c'est le niveau à atteindre.
- **Maison dans la prairie** : référence PRINCIPALE, à reproduire fidèlement pour le rendu.
- **Moteur** : seulement pour la pédagogie (coupes, flèches, étiquettes).
- **Maison au-dessus de l'autoroute** (3e vidéo, 23 déc.) : pour les chantiers absurdes. Personnages dans le décor, objets qui se construisent sous nos yeux, intérieurs meublés, passages rapides entre vue drone, vue au sol et gros plan.

Avant de coder, extrais une image par seconde de la vidéo de la maison avec ffmpeg et regarde-les toutes. Range les vidéos dans `references/` (ignoré par git : ne les pousse jamais, le dépôt est public). Ne reprends ni leur logo ni leur nom.

## Écriture : problème, puis solution

Deux formats, à alterner. Le format et la langue de chaque épisode sont écrits en haut de `scripts/N.md`.

**« Pourquoi ça marche »** (références : toit et moteur)
1. La première phrase est une question « Pourquoi… » : un problème concret que tout le monde connaît.
2. L'essai simple, qu'on voit rater.
3. « Alors… » : la solution, avec la pièce nommée.
4. « Mais… » : elle crée un nouveau problème, puis une nouvelle solution. Deux ou trois fois.
5. Retour à l'image du début : cette fois, ça marche.

**« Chantier absurde »** (référence : la maison au-dessus de l'autoroute)
1. Quelqu'un met « toi », le héros, dans une situation folle : une offre, un pari, un refus. Le problème est posé dans la première phrase.
2. Tu prends l'idée folle au sérieux et tu construis. Chaque solution crée le problème suivant.
3. On révèle que ça existe vraiment, avec le lieu et les chiffres.
4. Chute : on retrouve l'objet ou le personnage du début (le chèque, la mamie, les alliances).

Dans les deux formats :
- La question du script est affichée en gros dès la 1re image (`Question.tsx`), pendant que le problème se voit déjà.
- La vidéo s'arrête sur son sujet. Interdit : annoncer un autre épisode, dire « la prochaine fois ». Durée visée : 60 à 90 secondes.
- **Langue** : « courant » ou « langage de rue ». Pour le langage de rue, lis `LANGAGE.md` (façon de parler, mots, dosage). Les sous-titres reprennent la voix mot à mot, sans corriger l'argot. Débit rapide : les plans changent plus vite et les dialogues racontés (« il me dit », « tu lui dis ») se voient à l'écran. L'image reste soignée et exacte.
- **Humour** : il passe par l'image (un regard caméra, un détail au second plan), jamais par du texte ajouté.

## Personnages

- Un héros par épisode, décrit dans le script : même visage, même tenue du début à la fin. Proportions réalistes, visage simple, expressions lisibles, gestes nets. Partir de `Humain.tsx` et l'améliorer.
- Dans un chantier absurde, le héros et la personne qui lance le défi sont à l'écran dès la 1re image.
- Aucune personne réelle, aucun logo, aucune blessure.

## Décor : toujours le vrai contexte de l'objet

**Cette règle passe avant tout le reste du fichier.** Les références donnent le niveau de rendu et la pédagogie, jamais le décor. Chaque sujet est placé là où il existe vraiment : une maison dehors, un moteur dans un atelier, un téléphone sur une table dans une pièce.
- La prairie, les arbres et l'objet géant décrits plus bas ne valent que pour les sujets d'extérieur (bâtiment, pont...).
- Petit objet : taille normale, entouré de vrais objets qui donnent l'échelle, arrière-plan légèrement flou.
- Si une scène change de lieu (pluie, neige), choisir un lieu crédible pour l'objet.
- Avant de coder, annoncer le décor choisi en une phrase.

## Style « monde ouvert »

- **Technique** : Remotion + @remotion/three, 1080x1920, 30 i/s, H.264. Tout est en 3D dans le code. Aucune image ni vidéo générée par IA. Textures et ciel HDRI libres de droits (CC0) autorisés ; si le téléchargement est bloqué, dis-le-moi et crée des textures procédurales.
- **Rendu** : réaliste, comme un jeu en monde ouvert. Matières PBR avec relief et rugosité, bords arrondis, épaisseurs, joints, reflets. Pas de contours dessinés, pas de cartoon, pas de fond noir, pas de néon, pas de studio vide.
- **Monde** : prairie vert vif à perte de vue, légères collines, herbe avec variations de teinte. 15 à 25 petits arbres trapus au feuillage vert foncé, dispersés, plus petits au loin. Horizon dans une brume claire.
- **Ciel** : bleu, gros nuages blancs détaillés qui avancent lentement. Sous la pluie, ciel gris clair, mais scène toujours lumineuse.
- **Lumière** : grand soleil latéral, ombres nettes et longues sur l'herbe, occlusion ambiante, tons naturels.
- **Pluie** : longues traînées blanches verticales semi-transparentes, à plusieurs profondeurs.
- **Objet** : le sujet de l'épisode est GÉANT, grand comme une maison, posé dans la prairie. Il reste identique dans tous les plans.
- **Caméra** : a) vue drone 3/4 en plongée, objet entier ; b) contre-plongée au ras de l'objet, ciel derrière ; c) très gros plan sur une pièce. Alterne les trois, toujours avec un léger mouvement.
- **Transitions** : déplacement rapide avec flou de mouvement, 6 à 8 images. Pas de fondu.
- **Construction** : les pièces arrivent en volant et se posent une par une, petit rebond et son.
- **Rythme** : nouveau cadrage toutes les 1,5 à 3 s, une idée par plan. Chaque phrase de la voix = une action visible.
- **Sous-titres** : MAJUSCULES, Barlow Condensed ExtraBold, blanc, contour noir, 2 à 3 mots, le mot prononcé en orange #F58A3C. Centrés, à 66 % de la hauteur. Ne jamais afficher les balises entre crochets.
- **Étiquettes** : rares, pilule blanche, 1 à 3 mots, trait fin vers la pièce.
- **Son** : ambiance de prairie, vent léger, impacts, pluie, sous la voix. Musique très discrète.
- Pas d'introduction, pas de logo, aucune marque.

## Commande `#dedans N`

1. Lis `scripts/N.md`. Récupère la voix dans `videos/N/voix.wav` (ou .mp3) ; si je la joins au message, copie-la là.
2. Transcris la voix, mot à mot si possible, et cale les scènes dessus. Durée de la vidéo = durée de la voix.
3. Rends les 4 images fixes demandées dans le script. Compare-les aux images de la maison. Si l'herbe, le ciel, les ombres ou les matières sont plus pauvres, corrige. Montre-les-moi et ATTENDS ma validation.
4. Rends un extrait de 5 secondes de la scène 1 pour valider le mouvement et le temps de rendu. ATTENDS mon accord.
5. Rends la vidéo entière dans `out/N.mp4`. Vérifie une image par scène : pièces qui se traversent, objet qui flotte, texte coupé.
6. Écris `videos/N/legende.txt`, commit, push, puis envoie-moi le MP4.

Prairie, ciel, pluie, caméra, sous-titres et étiquettes sont des composants réutilisables (`src/monde/`, `src/camera/`, `src/ui/`) : ne les refais pas à chaque épisode.

## Version anglaise : commande `#popit N`

Mêmes épisodes, compte séparé en anglais. Scripts dans `scripts/en/N.md`, règles et étapes dans `scripts/en/README.md` : lis ce fichier en entier avant chaque `#popit N`. Une scène 3D est construite une seule fois et sert aux deux langues : dans un nouvel épisode, passe `mots.json`, question, étiquettes et repères en paramètre. La version anglaise ne modifie jamais la version française.
