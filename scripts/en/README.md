# Pop It Open : version anglaise de « On l'ouvre »

Compte séparé, pour les États-Unis et le Royaume-Uni. « Pop It Open » est un nom de travail : ne l'affiche jamais dans une vidéo.
Une scène 3D est construite une seule fois et sert aux deux langues. Toutes les règles de `CLAUDE.md` restent valables (style, décor réel, personnages, fin sans annonce).

## Commande `#popit N`

1. Lis `scripts/en/N.md`, puis `scripts/N.md` pour le décor et l'action (épisode 2 : `scripts/2.md`).
2. Voix : `videos/en/N/voix.wav` ou `.mp3`. Si elle est absente, arrête-toi et dis-le-moi. Calage mot à mot dans `videos/en/N/mots.json`.
3. Si `src/episodes/epN` existe, ne refais pas les scènes. Rends l'épisode réglable par langue : `mots.json`, question, étiquettes et repères passent en paramètre. Les repères du code sont des phrases françaises (`quand('...')`) : donne à chaque clé son équivalent dans la voix anglaise, à partir de la liste de repères. Composition `epN-en`.
4. Si l'épisode n'existe pas encore, construis-le directement avec les deux langues prévues.
5. La version française ne doit pas changer : après la modification, compare une image de `epN` avant et après.
6. Montre 4 images fixes et ATTENDS ma validation, puis rends `out/en/N.mp4`.
7. Écris `videos/en/N/legende.txt`, commit et push sur `vu-de-dedans`, puis envoie-moi le MP4.

## Texte à l'écran

- Tout est en anglais américain : question, sous-titres, étiquettes, mais aussi ce qui est écrit dans le décor (panneaux, téléphone, thermomètre, papiers).
- Unités : pieds, pouces, miles, °F. Quand une étiquette donne deux unités, affiche les deux.
- Sous-titres : mot à mot, exactement comme la voix, argot compris. 2 à 3 mots, le mot prononcé en orange.
- Aucune balise entre crochets à l'écran.
- La voix anglaise n'a pas la même durée que la française : allonge ou raccourcis les plans, n'accélère pas la voix.

## Façon de parler

Ce sont des réécritures, pas des traductions. Si tu retouches un texte, garde ces règles.

- **Courant** : contractions (it's, you're), phrases courtes, « you », jamais « one » ni « thus ».
- **De rue** : dialogues racontés au présent (« He goes: », « You go: »), répétitions (« Legs! »), phrases qui s'enchaînent.
- Mots utilisés : bro, trash, cooked, bet, honestly, « that one's on you », « the move ». Deux ou trois mots d'argot par vidéo, pas plus : c'est le rythme qui fait jeune, pas la liste de mots.
- À éviter : skibidi, rizz, gyatt, slay, « no cap » à chaque phrase, et les formules d'IA (« Let's dive in », « Here's the thing », « mind-blowing », « Ever wondered »).
