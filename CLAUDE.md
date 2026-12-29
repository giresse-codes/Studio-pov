# DevsTeach : règles de la chaîne (relance)

Chaîne TikTok francophone pour **ceux qui créent des sites et des applis avec l'IA, et ceux qui apprennent le développement web en 2026**.
La promesse : **« L'IA code. Toi, tu comprends. »** Le jour où ça casse, ou quand un client appelle, tu sais où regarder.

Cette branche (`devsteach-relance`) contient tout DevsTeach. Travaille et pousse uniquement ici. Les anciennes règles sont dans `archives/CLAUDE-ancien.md` : elles ne s'appliquent plus, sauf la commande technique de rendu existante.
**On ne jette rien :** les leçons déjà faites, les voix et les sons Pixabay restent et servent.

**Modèle : Claude Opus 5.6.** Utilise-le à fond : regarde chaque image, critique-la, corrige-la, recommence.

## 1. Les deux séries

| Commande | Série | Contenu |
|---|---|---|
| `#sos N` | **SOS** (15 épisodes, `scripts/sos/N.md`) | Une vraie panne chez Nadia, boulangère et cliente. On la répare, et on apprend la notion : console, mise en ligne, codes d'erreur, front et back, base de données, SQL, PHP, sécurité, Git, travail avec l'IA, performance. |
| `#cours N` | **Cours** (20 leçons, `scripts/cours/N.md`) | Les leçons HTML, CSS, JavaScript, avec une nouvelle accroche. |
| `#accroche N` | Leçons 1 à 7, déjà produites | On garde la voix et l'animation, on remplace seulement le début. |

Ordre de publication : `scripts/PLAN-RELANCE.md`.

## 2. L'accroche (ce qui faisait bloquer les vidéos)

1. **Image 0 = la panne.** L'écran cassé, le message d'erreur ou la réaction du client remplit l'image. Jamais un plan large calme, jamais « bonjour », jamais de logo.
2. Le texte « Écran » du script est affiché en entier dès l'image 0, énorme, 2 à 3 lignes.
3. Un son net dans la première demi-seconde (vibration, erreur, craie qui casse).
4. Un changement de plan avant 1,5 s, un deuxième avant 3 s.
5. Un début de réponse avant 12 s. On ne fait jamais attendre pour rien.
6. Tout au long : une image nouvelle toutes les 2 à 3 s. Un changement de lumière quand la panne est réparée (rouge vers chaud).
7. Fin : la question du script, puis coupe nette. Pas d'annonce de la leçon suivante à l'écran, pas de « abonne-toi ».

## 3. Le style : la même classe, en beaucoup plus beau

### Les personnages : de vrais humains (règle du 28 décembre 2026, prioritaire)
**Interdit : têtes rondes, corps de jouet, adultes de la taille d'un enfant.** L'ancienne classe `Perso` et `figurine()` ne servent plus, sauf pour les petites photos encadrées.
- Module : `blender/humains.py` (classe `Humain`), base anatomique libre CC0 dans `blender/humain/`. Exemples : `blender/essai_adultes.py` (prof et élèves dans la classe).
- **Chaque âge a sa taille et ses proportions.** Homme adulte : 1,70 à 1,85 m. Femme adulte : 1,60 à 1,72 m. Personne âgée : un peu voûtée (`tourner('buste', x=.12)`). Enfant de 6 ans : 1,14 m. La tête d'un adulte tient 7 à 7,5 fois dans sa hauteur.
- **Chaque visage est différent** : mâchoire, pommettes, nez, front, lèvres, paupières, avec `visage={...}` (tous les noms sont dans `CIBLES`). Deux personnages ne partagent jamais le même visage. Une famille se ressemble : garde 2 ou 3 réglages communs.
- **Jeu d'acteur :** `expression()` mélange les muscles du visage (`EXPR` : choc, peur, triste, froid, colere, sourire, parle_*). Sourcils, paupières, bouche et regard bougent ensemble. Le regard arrive AVANT la tête (2 à 4 poses). Clignements irréguliers. Mains vivantes (`bras()` : cinématique inverse, `MAIN`).
- **Vêtements :** pull, pantalon, jupe et chaussures sont simulés sur le corps. Crée les autres sur le même principe (veste, chemise, manteau, robe, blouse), avec de vrais cols, boutons et coutures.
- **Cheveux :** mèche par mèche (`boucles`, `ras`, `chignon`, `tresse`, `court`, `carre`).
- **Animation :** construire une fois avec la simulation, puis `rejouer()` à chaque pose de tête, de regard ou d'expression. Si le corps ou les bras bougent beaucoup, reconstruire avec simulation.
- **À améliorer en premier :** jambes trop droites (poids sur une jambe, genou plié), tenue des doigts autour des objets, rides et grain de peau, plis du jean, sourcils poil par poil, tenues trop semblables.

**Références visuelles :** `marque/humains/` (niveau MINIMUM à dépasser). La classe, le bureau, le tableau et le montage déjà faits sont validés : garde-les.

- **Mêmes personnages, version humaine :** le prof, 32 ans (pull orange, cheveux bruns, lunettes rondes noires, barbe de deux jours). Léo, 20 ans (pull jaune, cheveux bruns bouclés). Inès, 20 ans (pull corail, chignon noir). Ce sont de jeunes adultes, pas des enfants. Nadia existe par téléphone, par messages, et dans des dessins à la craie.
- **Échelle :** la classe est construite environ 1,2 fois plus grande que la réalité. Garde donc les tailles de `essai_adultes.py` (prof 2,18, Léo 2,0, Inès 1,9).
- **Deux ambiances :** PANNE (reflets rouges, pièce plus sombre) et RÉPARÉ (chaud, lumineux).
- **Le tableau est le cœur de la vidéo.** Le code s'écrit à la craie au moment où la voix l'explique. Pendant l'explication, il remplit l'écran. 34 caractères maximum par ligne : les lignes plus longues des scripts se coupent proprement ou s'affichent en deux temps. Lisible sur un téléphone à bout de bras. Couleurs de craie : blanc = code, jaune = ce qu'on regarde, rouge = l'erreur, vert = la correction.
- Le code affiché doit être **juste** et identique au script. Teste-le quand c'est possible.
- **Humour visuel**, jamais du bruit : regard caméra, dessin à la craie qui prend vie, Léo qui clique douze fois.
- **Sous-titres** mot à mot, 2 à 4 mots, tiers inférieur, gras, blanc, ombre douce, mot clé en jaune. Ne JAMAIS afficher les balises entre crochets. Le code n'est jamais caché par un sous-titre.
- Rien d'important dans les 12 % du haut, les 22 % du bas et les 15 % de droite.

### Les 12 réglages du rendu, un par un, en regardant l'image à chaque fois
Texture procédurale, relief, rugosité, occlusion ambiante, éclairage d'ambiance, ombres douces, reflets, diffusion sous la surface (peau), particules (poussière de craie), rayons par la fenêtre (plans fixes), flou de mouvement (panoramiques, au montage), étalonnage.

## 4. Technique

**Blender pour le décor, Remotion pour tout ce qui change.** Le décor est toujours le même : on le calcule une seule fois, très beau, puis on le réutilise dans toutes les vidéos.

1. `pip install bpy` (Python 3.13). `blender/classe.py` : `salle()`, `prof()`, `eleve()`, `portable()`, `texte()`, `lumieres()`. `blender/figurines.py` : matières, caméra, `zone()`, `rendre()`.
2. **À faire une fois : la bibliothèque de plans** dans `public/plans/`, en deux ambiances, sans texte au tableau, 1296x2304 pour pouvoir zoomer :
   `large` (classe entière), `tableau` (ardoise plein cadre), `prof` (buste), `leo`, `ines` (trois quarts), `bureau` (portable et téléphone).
3. Prof, Léo et Inès : séries de poses calculées sur fond transparent (`film_transparent`), réutilisables : parler (3 bouches), cligner, montrer, se retourner, lever la main, sourire, se gratter la tête. Cadence 12 poses par seconde.
4. Dans Remotion : composer plan + poses, écrire la craie (`src/cours/TexteCraie.tsx`, `src/cours/Craie.tsx` existent), écrans de téléphone et de portable, sous-titres, caméra 2D (zoom, glissement, légère parallaxe), poussière. Dans les plans face au tableau, l'ardoise est parallèle à l'écran : le texte se pose à plat.
5. Temps mesuré : 540x960, 20 échantillons, environ 45 s par image sur 2 cœurs. La bibliothèque est longue à calculer, mais une seule fois. Rends-la reprenable et pousse-la dans le dépôt en JPG/WebP.
- **Temps mesurés pour les humains** (2 cœurs) : construction avec tissu 15 à 30 s par personnage ; chaque nouvelle pose avec `rejouer()` environ 25 s en 540x960 à 12 échantillons ; image fixe 1080x1920 à 26 échantillons, 5 à 10 min. Relance le calcul par paquets de 40 poses pour garder la mémoire propre, et saute les images déjà calculées.

Sortie : 1080x1920, 30 i/s, H.264, AAC. La durée suit la voix.
**Sons :** tout est déjà dans `sons/` (Pixabay), voir `sons/LISTE.md`. Voix 100 %, effets 40 %, ambiance 12 %, musique 9 % avec baisse sous la voix. S'il manque un son, propose-le avant.

## Rendu sur carte graphique (Google Colab), prioritaire pour les rendus longs

Je lance moi-même le notebook `gpu/rendu_colab.ipynb` sur Colab (T4). Il télécharge cette branche, calcule les images, les sauvegarde dans mon Google Drive et monte la vidéo. Toi, tu n'as pas accès à cette carte graphique. Donc :

1. **Ton travail :** scènes, jeu, éclairage, montage, et des images de contrôle légères (540x960, 16 échantillons, quelques poses par plan). Ne calcule plus une vidéo entière sur processeur, sauf si je te le demande.
2. **Pour chaque nouvelle vidéo, ajoute-la à `gpu/taches.json`** : `commande` (avec `{plan}`, `{dossier}`, `{l}`, `{h}`, `{e}`), `commandes` pour un plan à part, `env`, `poses` (nombre par plan), `essai` (le plan qui montre le mieux un visage), `voix`, `montage`, `sortie`.
3. **Chaque script de rendu doit** être lancé plan par plan, sauter les images déjà faites, écrire dans un fichier temporaire puis le renommer, et afficher `pose …` ou `IMAGE …` à chaque image.
4. Passe toujours par `rendre()` de `figurines.py` : `carte_graphique()` y choisit seule OptiX, CUDA ou le processeur. N'écris jamais `device = 'CPU'` ailleurs.
5. Teste avant de pousser : `python gpu/rendu.py essai <vidéo> mini /tmp/drive`, puis `tout` sur deux plans courts.
6. Quand c'est prêt, pousse, puis dis-moi : « Lance Colab, vidéo X, qualité belle ». Je t'enverrai la planche ou la vidéo, et tu corriges.
7. Si des images déjà calculées doivent changer, dis-moi exactement lesquelles supprimer dans Drive (dossier `images`).

## 5. Commandes

`NN` = N sur 2 chiffres. Voix : `videos/sos-NN/voix.mp3`, `videos/cours-NN/voix.mp3` ou `videos/cours-NN/accroche.mp3` (.wav accepté). Si je la joins au message, copie-la là.

### `#sos N` et `#cours N`
1. Lis le script. Cale chaque mot (`outils/timing.py`).
2. **La toute première vidéo seulement (`#sos 1`) :** fais les plans `large`, `tableau` et `bureau`, montre-moi 3 images fixes et les 5 premières secondes animées, donne le temps de calcul prévu, et ATTENDS mon accord. Ensuite, va jusqu'au bout sans demander.
3. Monte la vidéo. Rends `out/sos-NN.mp4` ou `out/cours-NN.mp4`.
4. **Contrôle :** les 3 premières secondes image par image, puis une image par plan. Code lisible et juste, aucune balise affichée, rien de coupé. Corrige avant de livrer.
5. Écris `videos/<nom>/legende.txt`, commit, push, envoie-moi le MP4.

### `#accroche N` (leçons 1 à 7)
1. Lis `scripts/cours/N.md` : la nouvelle accroche et la phrase où l'ancienne voix reprend.
2. Coupe l'ancienne voix juste avant cette phrase, colle `accroche.mp3` devant avec 0,2 s de silence, ajuste le niveau pour qu'on n'entende pas le raccord.
3. Refais le début dans le nouveau style et recale le reste (`src/cours/lecons/cours-NN/`). Remplace le décor par la nouvelle classe si la bibliothèque de plans existe. Retire l'annonce de la leçon suivante à l'écran.
4. Rends `out/cours-NN.mp4`, contrôle, commit, push.

Aucune personne réelle, aucun logo de marque dessiné. Sur les sujets de sécurité : toujours « teste uniquement ton propre site ».
