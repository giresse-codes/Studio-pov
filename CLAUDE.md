# Vu de dedans : règles de la chaîne

Chaîne TikTok francophone qui montre comment les choses fonctionnent, en 3D, dans un monde ouvert en plein jour.
Cette branche est indépendante. Les règles des autres branches (2D flat, personnages, HUD, Finance sombre et néon) ne s'appliquent pas ici. Travaille et pousse uniquement pour `vu-de-dedans`.

## Références

Je joins 2 vidéos au premier message. Elles ont été faites avec Claude Code : c'est le niveau à atteindre.
- **Maison dans la prairie** : référence PRINCIPALE, à reproduire fidèlement pour le rendu.
- **Moteur** : seulement pour la pédagogie (coupes, flèches, étiquettes).

Avant de coder, extrais une image par seconde de la vidéo de la maison avec ffmpeg et regarde-les toutes. Range les vidéos dans `references/` (ignoré par git : ne les pousse jamais, le dépôt est public). Ne reprends ni leur logo ni leur nom.

## Écriture : problème, puis solution

Toute voix off et toute vidéo de la chaîne suivent ce plan, tiré des 2 références :
1. **Question = problème.** La première phrase commence par « Pourquoi… » et pose un problème concret que tout le monde connaît. La question est affichée en gros dès la 1re image, pendant que le problème se produit déjà à l'écran.
2. **« Si tu… »** : l'essai simple, et on le voit rater.
3. **« Alors… »** : la solution, avec la pièce nommée (« c'est le siphon »).
4. **« Mais… »** : la solution crée un nouveau problème. Puis « Alors… ». Deux ou trois fois.
5. **Retour à l'image du début**, cette fois ça marche. La vidéo s'arrête là.

Interdit : annoncer un autre épisode, dire « la prochaine fois », commencer par une affirmation ou une présentation. Durée visée : 60 à 90 secondes.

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
