# New Finance — plan de 45 vidéos (phase 2, décembre 2026)

Nouvelle phase de la chaîne Finance (compte Finance.Gi). On repart de zéro : **aucun sujet de cette liste ne reprend les 48 anciens scripts, l'édition Christmas ou la série « Les 500 € qui manquent »**. Les anciennes vidéos ne se refont pas.

Commande Claude Code : `#newfinance N` (ou `newfinance#N`). `NN` = N sur 2 chiffres.

## But de la chaîne

Aider des gens réels avec leurs vrais problèmes d'argent. Constat 2026 : 60 % des Français disent avoir des difficultés financières au quotidien (Ipsos bva, avril 2026), 81 % se serrent la ceinture (Elabe, mai 2026), 24 % sont à découvert chaque mois, en moyenne dès le 18 (LesFurets/CSA, janv. 2026). Chaque vidéo = un problème précis + une action faisable le soir même. Jamais de promesse de richesse, jamais de recommandation d'un produit financier précis : on explique, la personne décide.

## Les deux formats (alternance obligatoire)

| N | Format |
|---|---|
| impair (1, 3, 5…) | **FACE CAMÉRA** — l'homme qui parle à l'écran |
| pair (2, 4, 6…) | **2,5D** — scène en couches avec profondeur |

### Format FACE CAMÉRA (impairs)

C'est le format de la vidéo qui a fait ~80 000 vues malgré un compte restreint : un homme parle face caméra, le message porte la vidéo.

- **Présentateur** : toujours le même homme, clip vidéo `finance/presentateur/presentateur.mp4` (boucle de parole, généré une seule fois avec Veo, prompt plus bas). Si le fichier est absent, arrête-toi et demande-le-moi. Ne le remplace jamais par un bonhomme dessiné.
- Cadrage vertical 1080x1920, homme cadré à la poitrine, décor sombre. On garde l'univers Finance : fond presque noir, halo bleu nuit, vignette, grain léger.
- **Jamais statique** (un plan fixe fait décrocher) : un changement visuel au moins toutes les 4 s, en alternant :
  - punch-in doux sur le visage (100 % → 112 %) et retour ;
  - passage plan serré / plan plus large ;
  - carte chiffre néon qui glisse sur le côté (le présentateur se décale légèrement pour lui laisser la place) ;
  - écran entier de 1,5 à 3 s avec une icône néon ou un schéma, puis retour au visage.
- Texte : monospace grasse en majuscules, mots qui apparaissent un par un au rythme de la voix, positionné en haut (12-20 % de la hauteur), jamais sur le visage. 1 ou 2 mots-clés colorés par phrase.
- Le présentateur bouge les lèvres pendant la voix. Pendant les écrans entiers, la voix continue.

### Format 2,5D (pairs)

- Remotion, éléments plats néon (line art, contour 3-4 px, halo) posés sur **3 à 5 couches de profondeur** (avant-plan, objet principal, arrière-plan, particules).
- Caméra qui avance ou glisse lentement à travers les couches (effet parallaxe) ; entre deux idées, la caméra « traverse » un objet ou recule pour révéler la scène suivante. Aucune coupe brutale.
- Même univers : fond presque noir `#05070B` → `#0B111C`, halo bleu nuit, sol brillant à 78 % de la hauteur avec reflets, grain.
- Le bonhomme bâton blanc peut apparaître (même silhouette que le style Finance), en couche du milieu.
- Texte : même règle que le style Finance (monospace grasse en majuscules, en haut, mot à mot).
- Chaque vidéo 2,5D doit avoir une idée de mise en scène différente (indiquée dans « Visuel » de chaque script) : jamais deux fois le même décor de suite.

### Règles communes

- **Code couleur** : vert `#2ECC71` = gain / validé ; rouge `#FF4D3D` = perte / danger ; or `#F5B731` = argent, chiffre clé ; bleu `#4DA3FF` = info, banque, technologie. 2 à 3 couleurs maximum à l'écran.
- **Hook (0 à 3 s), le plus important** :
  1. Le texte du hook s'affiche EN ENTIER dès la première demi-seconde, en GRAND (64-72 px, au moins 80 % de la largeur), le chiffre clé en or 1,4 fois plus gros. Ensuite, le texte revient à la taille normale et reprend mot à mot.
  2. Mouvement net dès la première image (visage déjà en train de parler + punch-in pour FACE CAMÉRA ; objet concret en gros plan qui bouge pour 2,5D). Jamais d'écran vide, jamais de logo au début.
  3. Aucun silence avant 3 s : coupe toute pause de la voix à 0,15 s maximum avant 3 s, et à 0,4 s maximum ensuite. Recale le mot à mot après la coupe.
- Les balises entre crochets de la voix (`[sérieux]`, `[sourire]`…) servent seulement au jeu de la voix : ne JAMAIS les afficher.
- Musique très discrète (8-10 % avec ducking), petits sons doux (clic, pièce, tick) à 20-30 %. Réutilise `sons/`.
- Fin : dernière phrase et sa scène, puis 1 s de noir. Pas de logo, pas de carte « ABONNE-TOI ».
- Durée : celle de la voix (environ 1 à 2 min).
- Les chiffres du script ont été vérifiés en décembre 2026. Mention discrète en bas pendant 2 s à la fin : `CHIFFRES EN VIGUEUR EN DÉCEMBRE 2026`.

### Étapes de `#newfinance N`

1. Lis le `### newfinance#N` ci-dessous : format, hook, voix off, visuel, légende.
2. Récupère la voix dans `videos/newfinance-NN/voix.wav` (ou `.mp3`). Si elle est absente, arrête-toi et dis-le-moi.
3. Coupe les silences (règle du hook), calcule le timing mot à mot (whisper ou alignement avec le texte sans balises).
4. Construis la vidéo dans le format indiqué, en traduisant la ligne « Visuel » dans ce style.
5. Rends `out/newfinance-NN.mp4`. Écris `videos/newfinance-NN/legende.txt` avec la ligne « Légende » telle quelle.
6. Vérifie : images à 0 s, 0,5 s, 1 s, 2 s, 3 s (hook entier et grand, mouvement, fond sombre, aucun texte sur le visage) puis une planche de captures de toute la vidéo (changement visuel au moins toutes les 4 s pour FACE CAMÉRA). Corrige, puis commit et push sur `studio-finance`.

### Prompt Veo du présentateur (à générer une seule fois)

```
Vertical 9:16 video, 8 seconds, seamless loop. A Black man in his early thirties, short neat haircut, trimmed beard, calm confident face, wearing a plain charcoal crew-neck sweater. Framed from mid-chest up, centered, looking straight into the camera and speaking naturally in French, with small natural head movements and occasional simple hand gestures at chest height. Dark studio background, almost black with a very soft deep navy blue glow behind him, subtle rim light on his shoulders, soft key light on his face. Calm, trustworthy, like a friend explaining money. No text, no logo, no music, no camera movement, sharp focus, realistic skin, natural lip movement.
```

Dépose le clip dans `finance/presentateur/presentateur.mp4`. Claude Code le boucle et le cale sur la voix.

## Règles des légendes

Première ligne = ce que les gens tapent dans la recherche TikTok. Une promesse concrète. Un appel à enregistrer ou à envoyer. 4 hashtags maximum, dont `#newfinance`. Jamais #fyp, #pourtoi, #viral.

## Tableau des 45 vidéos

| N | Format | Sujet |
|---|---|---|
| 1 | FACE CAMÉRA | Le livret que 6 éligibles sur 10 n'ont pas (LEP) |
| 2 | 2,5D | L'argent oublié à ton nom (Ciclade) |
| 3 | FACE CAMÉRA | Le compte dans le rouge vers le 18 |
| 4 | 2,5D | Les cases oubliées de la déclaration d'impôts |
| 5 | FACE CAMÉRA | Les arnaques aux placements |
| 6 | 2,5D | Le faux conseiller bancaire |
| 7 | FACE CAMÉRA | Moins de 100 € le 10 du mois |
| 8 | 2,5D | Le fichage Banque de France |
| 9 | FACE CAMÉRA | Le dossier de surendettement |
| 10 | 2,5D | Le taux d'usure |
| 11 | FACE CAMÉRA | Le Livret Jeune |
| 12 | 2,5D | Le colis bloqué à 1,99 € |
| 13 | FACE CAMÉRA | Prêter de l'argent à un proche |
| 14 | 2,5D | Envoyer de l'argent à l'étranger |
| 15 | FACE CAMÉRA | En magasin, tu n'as pas 14 jours |
| 16 | 2,5D | La garantie que tu as déjà payée |
| 17 | FACE CAMÉRA | Trois lignes à vérifier sur ta fiche de paie |
| 18 | 2,5D | Le taux de prélèvement en couple |
| 19 | FACE CAMÉRA | Les heures supplémentaires exonérées |
| 20 | 2,5D | Les remboursements santé jamais réclamés |
| 21 | FACE CAMÉRA | Le CSE de ton entreprise |
| 22 | 2,5D | Ton employeur doit payer la moitié de ton abonnement transport |
| 23 | FACE CAMÉRA | L'argent en couple sans dispute |
| 24 | 2,5D | Les quinzaines du Livret A |
| 25 | FACE CAMÉRA | La règle de 72 |
| 26 | 2,5D | Le PEL nouvelle version |
| 27 | FACE CAMÉRA | Le compte joint et les dettes de l'autre |
| 28 | 2,5D | Un garant gratuit pour ton logement (Visale) |
| 29 | FACE CAMÉRA | Ta caution de location : les délais |
| 30 | 2,5D | Les charges locatives |
| 31 | FACE CAMÉRA | Ne prête jamais ton compte bancaire |
| 32 | 2,5D | Ta carte bancaire en voyage |
| 33 | FACE CAMÉRA | Les vraies chances au Loto |
| 34 | 2,5D | Pourquoi le bookmaker gagne toujours |
| 35 | FACE CAMÉRA | Vinted, Leboncoin et les impôts |
| 36 | 2,5D | Lancer une activité à côté (micro-entreprise) |
| 37 | FACE CAMÉRA | La crypto : ce qu'on ne te dit pas |
| 38 | 2,5D | Les frais qui mangent ton épargne |
| 39 | FACE CAMÉRA | Parler d'argent à ses enfants |
| 40 | 2,5D | Les comptes d'un proche décédé |
| 41 | FACE CAMÉRA | Démission et chômage |
| 42 | 2,5D | Ton compte de formation (CPF) |
| 43 | FACE CAMÉRA | Si je repartais de zéro |
| 44 | 2,5D | Lire son relevé bancaire en 5 minutes |
| 45 | FACE CAMÉRA | Les 5 réflexes qui valent plus qu'un placement |

---

### newfinance#1 — Le livret que 6 éligibles sur 10 n'ont pas (LEP)

**Format :** FACE CAMÉRA

**Hook :** TON LIVRET A : 1,7 %. CE LIVRET : 2,5 %.

**Voix off**
[ton sec, presque agacé] Ton Livret A te paie 1,7 %. Il existe un livret, garanti par l'État, qui paie 2,5 %. Et la plupart des gens qui y ont droit… ne l'ont jamais ouvert. [calme, posé] Il s'appelle le LEP. Le Livret d'épargne populaire. Même sécurité que le Livret A, aucun impôt sur les intérêts, et tu retires ton argent quand tu veux. [léger sourire] Alors pourquoi personne ne t'en parle ? Parce que les banques ne le mettent pas en avant. Et parce que le mot « populaire » fait croire que c'est réservé aux gens très pauvres. [pédagogue] C'est faux. Pour une personne seule, il suffit que ton revenu fiscal de référence ne dépasse pas 23 028 euros. Attention, ce n'est pas ton salaire : c'est une ligne écrite sur ton avis d'impôt. Et beaucoup de salariés au SMIC, ou un peu au-dessus, passent en dessous. [plus vif] Concrètement : 5 000 euros sur un Livret A, ça te rapporte 85 euros dans l'année. Sur un LEP, 125. Sans rien faire de plus. Et tu peux y mettre jusqu'à 10 000 euros. [sérieux] Selon la Banque de France, à peine quatre personnes éligibles sur dix en ont un. Les six autres laissent cet argent sur la table. [direct, complice] Ce soir, prends ton dernier avis d'impôt et cherche la ligne « revenu fiscal de référence ». Si tu es en dessous, demande l'ouverture d'un LEP à ta banque. Ton Livret A, tu le gardes pour le reste. [chaleureux] Envoie ça à quelqu'un qui a de l'épargne qui dort.

**Visuel :** hook « 1,7 % » gris barré puis « 2,5 % » vert ; icônes bouclier / 0 % impôt / flèche de retrait ; le mot « POPULAIRE » qui se fissure ; avis d'impôt flouté avec une seule ligne nette « REVENU FISCAL DE RÉFÉRENCE ≤ 23 028 € » ; deux barres qui montent 85 € / 125 € ; 10 silhouettes dont 4 s'allument ; checklist en 3 coches.

**Légende :** Livret mieux payé que le Livret A : 6 personnes sur 10 qui y ont droit ne l'ont jamais ouvert. Enregistre et regarde ton avis d'impôt ce soir. #LEP #livretA #epargne #newfinance

### newfinance#2 — L'argent oublié à ton nom (Ciclade)

**Format :** 2,5D

**Hook :** IL Y A PEUT-ÊTRE DE L'ARGENT À TON NOM. ET TU NE LE SAIS PAS.

**Voix off**
[intrigué, voix basse] Il y a peut-être de l'argent à ton nom, quelque part. Et tu ne le sais pas. [calme] Un vieux livret ouvert quand tu étais enfant. Un compte dans une banque que tu as quittée. Une assurance-vie souscrite par un grand-parent. Quand personne ne touche à ces comptes pendant des années, la banque ne garde pas l'argent pour toujours. [explicatif] Elle le transfère à la Caisse des dépôts, un organisme public. Et là, l'argent t'attend. Pendant des années. [léger sourire] Le problème, c'est que personne ne t'envoie de lettre pour te prévenir. [direct] Il existe un site officiel et gratuit : Ciclade, c-i-c-l-a-d-e, point f-r. Tu entres ton nom, ta date de naissance, et le site cherche s'il y a des sommes à ton nom. Tu peux aussi chercher pour un parent décédé, si tu es héritier. [sérieux] Attention : la recherche est gratuite. Si un site ou quelqu'un te demande de payer pour retrouver ton argent, c'est une arnaque. [complice] Ça prend cinq minutes. Au pire, tu ne trouves rien. Au mieux, tu retrouves l'argent d'un livret que tu avais complètement oublié. [chaleureux] Fais la recherche ce soir, et fais-la aussi pour tes parents.

**Visuel :** gros plan d'une vieille tirelire néon couverte de poussière qui tombe au premier plan ; la caméra recule à travers des couches d'archives (tiroirs, dossiers) jusqu'à un grand coffre bleu « CAISSE DES DÉPÔTS » ; une enveloppe qui n'arrive jamais (barrée en rouge) ; barre de recherche néon où s'écrit « CICLADE.FR » ; panneau rouge « PAYANT = ARNAQUE ».

**Légende :** Comment retrouver de l'argent oublié à ton nom : le site officiel et gratuit que presque personne ne connaît. Enregistre et envoie à tes parents. #argentoublie #ciclade #astuceargent #newfinance

### newfinance#3 — Le compte dans le rouge vers le 18

**Format :** FACE CAMÉRA

**Hook :** DANS LE ROUGE VERS LE 18 ? TON PROBLÈME, C'EST TON CALENDRIER.

**Voix off**
[direct, un peu provocateur] Si ton compte passe dans le rouge vers le 18, ton problème n'est peut-être pas ton salaire. C'est ton calendrier. [calme] Un Français sur quatre est à découvert chaque mois. Et en moyenne, ça commence le 18. Chez les 25-34 ans, c'est presque un sur deux. [pédagogue] Regarde ce qui se passe : ton salaire arrive le 1er, ou le 28. Le loyer part tout de suite. Et ensuite, tout le reste est éparpillé : l'électricité le 10, le téléphone le 15, l'assurance le 20, le crédit le 25. Tu dépenses librement les deux premières semaines… et les prélèvements te tombent dessus à la fin. [plus vif] La solution : regrouper tes prélèvements juste après ta paie. La plupart des fournisseurs te laissent choisir la date : électricité, téléphone, assurance, box. Ça se change dans ton espace client, ou avec un simple appel. [sérieux] Une fois tout regroupé, ce qui reste sur ton compte après le 5, c'est vraiment ce que tu peux dépenser jusqu'à la fin du mois. Plus de surprise. [direct, complice] Ce soir : liste tes prélèvements avec leur date, et déplace tous ceux que tu peux au lendemain de ta paie. Un découvert de moins, c'est des agios en moins. [chaleureux] Envoie ça à quelqu'un qui est toujours à découvert à la même date.

**Visuel :** grand calendrier néon : le chiffre 18 devient rouge ; « 1 SUR 4 » avec 4 silhouettes ; prélèvements éparpillés (icônes éclair, téléphone, maison, voiture) qui tombent sur des jours différents ; puis ils glissent tous et s'empilent sur le jour de paie (coche verte) ; solde qui reste vert jusqu'au 30.

**Légende :** Pourquoi ton compte est à découvert vers le 18, et comment régler ça en 10 minutes. Enregistre pour le faire ce soir. #decouvert #budget #banque #newfinance

### newfinance#4 — Les cases oubliées de la déclaration d'impôts

**Format :** 2,5D

**Hook :** LA MOITIÉ DE CES DÉPENSES, L'ÉTAT TE LA REND.

**Voix off**
[intrigué] La femme de ménage, la nounou, le soutien scolaire, les dons à une association. Sur certaines de ces dépenses, l'État te rend une grosse partie. Mais seulement si tu le demandes. [explicatif] Ça s'appelle les réductions et les crédits d'impôt. Et ils se cachent dans des cases de ta déclaration que beaucoup de gens ne regardent jamais. [calme] Trois exemples. Un : l'emploi à domicile. Ménage, jardinage, soutien scolaire, aide à une personne âgée : en général, la moitié de ce que tu paies t'est rendue. Deux : la garde d'un enfant de moins de six ans, en crèche ou chez une assistante maternelle : là aussi, une partie importante t'est rendue. Trois : les dons à une association : une grande partie du montant donné est déduite de tes impôts. [sérieux] Et voici le point que presque personne ne connaît : un crédit d'impôt, c'est versé même si tu ne paies pas d'impôt. Tu reçois l'argent directement sur ton compte. [direct] Garde toutes tes factures et tes reçus de l'année. Au printemps, au moment de déclarer, cherche ces cases et remplis-les. Et si tu as oublié l'an dernier, tu peux en général corriger ta déclaration en ligne. [chaleureux] Envoie ça à quelqu'un qui paie une nounou ou une femme de ménage.

**Visuel :** au premier plan, un reçu néon qui se déchire en deux, une moitié s'envole vers la caméra en or ; la caméra traverse une grande déclaration d'impôt en couches, des cases s'allument en bleu une par une (maison, enfant, cœur) ; badge vert « VERSÉ MÊME SANS IMPÔT » ; pile de factures qui se range dans un dossier.

**Légende :** Crédit d'impôt : les cases que tout le monde oublie sur sa déclaration. Enregistre pour ta déclaration du printemps. #impots #creditdimpot #declarationimpots #newfinance

### newfinance#5 — Les arnaques aux placements

**Format :** FACE CAMÉRA

**Hook :** 1 FRANÇAIS SUR 5 S'EST FAIT PIÉGER. ET CE N'EST PAS CELUI QUE TU CROIS.

**Voix off**
[grave] Un Français sur cinq dit avoir été victime d'une arnaque aux placements. Et le profil le plus touché n'est pas celui que tu crois. [calme] On imagine une personne âgée, perdue avec internet. Mais selon l'Autorité des marchés financiers, une victime sur deux a moins de 35 ans. Des gens jeunes, connectés, qui pensaient être trop malins pour ça. [pédagogue] L'arnaque arrive presque toujours de la même façon : une publicité, un message privé, un « ami » sur les réseaux, quelqu'un qui montre ses gains. Puis viennent les quatre signaux. Un : un rendement élevé et garanti. Ça n'existe pas : plus ça rapporte, plus c'est risqué. Deux : l'urgence. « Il ne reste que trois places. » Trois : on te demande de payer en crypto ou par un virement vers l'étranger. Quatre : au début, tu gagnes, et on te pousse à remettre plus. [sérieux] Le jour où tu veux retirer ton argent, il y a des frais, puis des taxes, puis plus personne. [direct] Avant de placer un seul euro, vérifie que la société est autorisée sur le site de l'AMF, et regarde sa liste noire. Si elle n'y est pas autorisée, tu t'arrêtes là. [chaleureux] Envoie ça à quelqu'un qui vient de te parler d'un placement qui rapporte trop.

**Visuel :** hook en grand, « 1 SUR 5 » en or ; 10 silhouettes, les plus jeunes s'allument en rouge « - DE 35 ANS » ; téléphone néon avec message privé « +20 % GARANTI » ; 4 panneaux qui s'allument l'un après l'autre (pourcentage, sablier, crypto, flèche vers le haut) ; bouton « RETIRER » qui se grise ; loupe sur « AMF ».

**Légende :** Comment reconnaître une arnaque au placement : les 4 signaux. Enregistre et envoie à quelqu'un qui investit. #arnaque #investir #argent #newfinance

### newfinance#6 — Le faux conseiller bancaire

**Format :** 2,5D

**Hook :** TA BANQUE NE T'APPELLERA JAMAIS POUR ÇA. JAMAIS.

**Voix off**
[ferme] Ta banque ne t'appellera jamais pour te demander de valider une opération. Jamais. [tendu, rythmé] Ça commence par un appel. Le numéro affiché est bien celui de ta banque. La personne connaît ton nom, parfois même tes dernières dépenses. Elle te dit qu'un paiement suspect est en cours… et qu'il faut agir vite. [explicatif] Puis elle te demande de valider une opération dans ton appli « pour l'annuler », ou de lui lire le code que tu viens de recevoir par SMS. Et c'est exactement à ce moment-là que tu envoies ton argent. [calme] Le numéro affiché peut être imité. Tes informations ont pu fuiter ailleurs. Ce n'est pas une preuve. [direct] La règle est simple : tu raccroches. Tu ne rappelles pas le numéro qui t'a appelé. Tu appelles le numéro écrit au dos de ta carte, ou tu passes par ton appli. Si c'était vraiment ta banque, elle te le dira. [sérieux] Et ne lis jamais un code reçu par SMS à quelqu'un qui t'appelle. Ce code, c'est ta signature. [chaleureux] Envoie ça à tes parents, maintenant. C'est souvent eux qu'on appelle.

**Visuel :** téléphone néon en gros plan qui vibre au premier plan avec « MA BANQUE » affiché ; la caméra passe derrière l'écran et découvre une silhouette grise dans l'ombre avec un masque souriant ; bulle « VALIDEZ POUR ANNULER » ; code SMS qui s'envole vers la silhouette (rouge) ; puis bouton rouge raccrocher, carte bancaire qui pivote pour montrer le numéro au dos (vert).

**Légende :** Faux conseiller bancaire : le réflexe qui protège ton compte. Envoie ça à tes parents. #arnaque #banque #fraude #newfinance

### newfinance#7 — Moins de 100 € le 10 du mois

**Format :** FACE CAMÉRA

**Hook :** LE 10 DU MOIS, IL TE RESTE MOINS DE 100 € ?

**Voix off**
[direct] Le 10 du mois, il te reste moins de 100 euros ? Tu n'es pas seul. [calme] Selon une étude Ifop, c'est le cas de la moitié des gens qui gagnent moins de 2 000 euros par mois. Pour eux, la fin du mois commence le 10. [pédagogue] Le piège, c'est de penser ton budget au mois. Trente jours, c'est trop long. Au début tu te sens à l'aise, et la troisième semaine, il ne reste rien. [plus vif] Essaie le budget à la semaine. Une fois le loyer et les factures payés, tu prends ce qui reste et tu le divises par quatre. Disons qu'il reste 400 euros : ça fait 100 euros par semaine pour les courses, le transport, les sorties. [complice] Chaque lundi, tu repars à 100. Si tu dépenses 70 cette semaine, les 30 restants passent à la suivante, ou vont de côté. Si tu dépasses, tu sais exactement de combien, et tu ajustes tout de suite, pas le 25. [sérieux] Le plus simple : un deuxième compte gratuit, ou une carte séparée, sur laquelle tu vires le montant de la semaine chaque lundi. Ce que tu vois, c'est ce que tu peux dépenser. [chaleureux] Essaie quatre semaines. Et dis-moi en commentaire si ton 10 du mois a changé.

**Visuel :** calendrier : le 10 s'allume en rouge avec « < 100 € » ; une longue barre de 30 jours qui se vide trop vite ; découpage de la barre en 4 blocs « SEMAINE 1, 2, 3, 4 » à 100 € ; compteur qui repart à 100 € chaque lundi ; 30 € qui glissent vers la semaine suivante (vert) ; deux cartes bancaires côte à côte.

**Légende :** Budget à la semaine : la méthode quand il te reste moins de 100 € le 10 du mois. Enregistre et essaie 4 semaines. #budget #findemois #economiser #newfinance

### newfinance#8 — Le fichage Banque de France

**Format :** 2,5D

**Hook :** UN SEUL CRÉDIT MAL REMBOURSÉ. ET PLUS AUCUNE BANQUE NE TE PRÊTE.

**Voix off**
[grave] Un seul crédit mal remboursé, et pendant des années, plus aucune banque ne veut te prêter. [explicatif] Il existe un fichier tenu par la Banque de France : le FICP. On y est inscrit quand on a des incidents de remboursement sur un crédit, par exemple plusieurs mensualités impayées, ou quand on dépose un dossier de surendettement. [calme] Toutes les banques le consultent avant d'accorder un prêt. Si ton nom y est, la réponse est presque toujours non : prêt immobilier, prêt auto, parfois même une simple autorisation de découvert. [sérieux] Et l'inscription peut durer jusqu'à cinq ans. [rassurant] La bonne nouvelle : ce n'est pas définitif. Dès que tu as tout remboursé, la banque doit demander ta sortie du fichier. Et tu as le droit de savoir si tu y es : la consultation est gratuite, auprès de la Banque de France, en ligne ou en rendez-vous. [direct] Si tu sens qu'une mensualité va être difficile, appelle ta banque avant l'impayé, pas après. Un report ou un nouvel échéancier, c'est souvent possible quand tu préviens à temps. [chaleureux] Enregistre cette vidéo. Elle peut éviter cinq ans de galère à quelqu'un.

**Visuel :** au premier plan, un tampon néon rouge qui frappe un dossier ; la caméra recule dans un long couloir d'armoires (couches de profondeur) avec l'étiquette « FICP » ; trois portes de banque qui se ferment l'une après l'autre ; sablier « 5 ANS » ; un nom qui s'efface du fichier (vert) ; téléphone qui appelle « AVANT L'IMPAYÉ ».

**Légende :** Fiché à la Banque de France : comment on y entre, comment on en sort. Enregistre, ça peut servir. #FICP #credit #banque #newfinance

### newfinance#9 — Le dossier de surendettement

**Format :** FACE CAMÉRA

**Hook :** 148 000 FAMILLES ONT DÉPOSÉ CE DOSSIER. IL EST GRATUIT.

**Voix off**
[posé, sérieux] L'an dernier, plus de 148 000 familles ont déposé ce dossier. Il est gratuit. Et beaucoup de gens qui en auraient besoin ne savent même pas qu'il existe. [doux] Quand les dettes s'empilent au point de ne plus pouvoir payer, on a honte. On ne répond plus au téléphone, on n'ouvre plus les lettres. Et pendant ce temps, les frais s'ajoutent. [pédagogue] Il existe une procédure officielle : le dossier de surendettement, à la Banque de France. Tu le déposes en ligne ou au guichet. Une commission étudie ta situation : tes revenus, tes charges, tes dettes. [rassurant] Ensuite, elle peut proposer un plan : étaler les dettes, baisser certains taux, parfois effacer une partie. Pendant l'examen, les saisies peuvent être suspendues. [sérieux] Il y a des contreparties : tu seras inscrit au fichier des incidents de crédit pendant la durée du plan, et tu ne pourras pas reprendre de crédit. Mais tu respires à nouveau. [direct] Ce dossier, tu n'as besoin de personne pour le remplir, et surtout pas d'un intermédiaire payant. Et la Banque de France a un numéro d'information, le 34 14. [chaleureux] Si tu connais quelqu'un qui étouffe sous les dettes, envoie-lui cette vidéo. Doucement.

**Visuel :** hook « 148 000 » en or ; pile de lettres néon qui s'entassent ; téléphone qui sonne dans le vide ; écran entier : dossier qui s'ouvre avec 3 onglets (revenus, charges, dettes) ; une grande pile de dettes qui se découpe en petites marches (plan) ; badge « GRATUIT » ; numéro « 34 14 » en bleu.

**Légende :** Dossier de surendettement : la procédure gratuite pour sortir des dettes. Envoie à quelqu'un qui en a besoin. #surendettement #dettes #banquedefrance #newfinance

### newfinance#10 — Le taux d'usure

**Format :** 2,5D

**Hook :** AU-DESSUS DE CE TAUX, ON N'A PAS LE DROIT DE TE PRÊTER.

**Voix off**
[intrigué] Il existe un taux au-dessus duquel une banque n'a tout simplement pas le droit de te prêter. [explicatif] Ça s'appelle le taux d'usure. C'est la Banque de France qui le fixe, chaque trimestre, pour chaque type de crédit : prêt immobilier, prêt personnel, découvert, crédit renouvelable. [calme] Tous les frais comptent : les intérêts, mais aussi l'assurance obligatoire et les frais de dossier. Tout ça est réuni dans un seul chiffre : le TAEG, le taux annuel effectif global. Et ce TAEG ne doit jamais dépasser le taux d'usure. [sérieux] Pourquoi c'est important pour toi ? Parce que c'est le seul chiffre qui permet de comparer deux crédits honnêtement. Un taux d'intérêt bas avec des frais énormes peut coûter plus cher qu'un taux un peu plus haut sans frais. [direct] Avant de signer un crédit, quel qu'il soit, demande le TAEG écrit noir sur blanc. Compare-le entre deux offres. Et si quelqu'un te propose un prêt à un taux énorme, en dehors d'une banque, méfie-toi : c'est souvent illégal, et parfois une arnaque. [chaleureux] Enregistre cette vidéo pour le jour où tu signeras un crédit.

**Visuel :** au premier plan, une barre de limite néon rouge horizontale qui descend et bloque une flèche montante ; la caméra glisse le long d'une étagère de 4 boîtes (maison, personne, carte, voiture) avec chacune sa propre barre ; formule visuelle : intérêts + assurance + frais = « TAEG » en or ; deux offres côte à côte, la moins chère en apparence s'avère plus lourde (balance).

**Légende :** Le taux d'usure et le TAEG : le seul chiffre à regarder avant de signer un crédit. Enregistre pour plus tard. #credit #TAEG #banque #newfinance

### newfinance#11 — Le Livret Jeune

**Format :** FACE CAMÉRA

**Hook :** SI TU AS ENTRE 12 ET 25 ANS, CE LIVRET PAIE AU MOINS AUTANT QUE LE LIVRET A.

**Voix off**
[vif] Si tu as entre 12 et 25 ans, il existe un livret qui te paie au moins autant que le Livret A. Parfois plus. [calme] C'est le Livret Jeune. La loi dit que son taux ne peut jamais descendre sous celui du Livret A. Et chaque banque est libre de payer plus pour attirer les jeunes. [pédagogue] Comme le Livret A, les intérêts ne sont pas imposés, et ton argent est disponible quand tu veux. La limite : tu peux y mettre jusqu'à 1 600 euros. Ça a l'air petit. Mais pour un premier coussin de sécurité, c'est parfait. [complice] Et voilà le truc que peu de gens savent : comme chaque banque fixe son propre taux, ça vaut le coup de comparer. Certaines payent nettement plus que le Livret A. [sérieux] Attention à la date : le livret se ferme à la fin de l'année de tes 25 ans. L'argent est alors transféré, souvent sur un livret classique qui rapporte moins. Donc pense à le déplacer avant. [direct] Si tu as moins de 25 ans, ou un petit frère, une petite sœur, un enfant : demande le taux du Livret Jeune dans ta banque cette semaine. [chaleureux] Envoie ça à quelqu'un qui a moins de 25 ans.

**Visuel :** hook avec « 12-25 ANS » en or ; deux livrets néon côte à côte, le Livret Jeune un cran plus haut ; icônes 0 % impôt et flèche retrait ; jauge qui se remplit jusqu'à « 1 600 € » ; 3 banques avec 3 taux différents ; calendrier « 25 ANS » avec flèche de transfert rouge.

**Légende :** Livret Jeune : le livret des 12-25 ans qui paie au moins autant que le Livret A. Envoie à quelqu'un de moins de 25 ans. #livretjeune #epargne #etudiant #newfinance

### newfinance#12 — Le colis bloqué à 1,99 €

**Format :** 2,5D

**Hook :** « VOTRE COLIS EST BLOQUÉ. PAYEZ 1,99 € ». CES DEUX EUROS PEUVENT VIDER TON COMPTE.

**Voix off**
[tendu] « Votre colis est bloqué. Payez 1,99 euro de frais pour le recevoir. » Ces deux euros peuvent vider ton compte. [explicatif] C'est l'arnaque la plus répandue en France en ce moment. Le SMS ressemble à celui d'un vrai transporteur. Comme tout le monde attend un colis, on clique sans réfléchir. [calme] Le lien t'envoie vers une page qui copie le vrai site. Tu entres ta carte pour payer deux petits euros… et les escrocs récupèrent ton numéro, ta date, ton code au dos. [sérieux] Parfois, ils te rappellent ensuite en se faisant passer pour ta banque, pour « bloquer la fraude ». Et c'est là que le vrai vol commence. [direct] Trois réflexes. Un : un transporteur ne te demande presque jamais de payer par SMS. Deux : ne clique jamais sur le lien, va directement sur le site ou l'appli du transporteur avec ton numéro de suivi. Trois : si tu as déjà donné ta carte, fais opposition tout de suite dans ton appli bancaire. [complice] Et tu peux transférer le SMS frauduleux au 33 700, le service officiel de signalement. [chaleureux] Envoie ça à tous ceux qui commandent en ligne. C'est-à-dire tout le monde.

**Visuel :** un colis néon en gros plan qui tombe et rebondit doucement au premier plan, cadenas rouge dessus ; la caméra entre dans un téléphone géant : SMS « 1,99 € » ; la page de paiement se fissure en deux couches pour révéler une silhouette derrière ; trois boucliers qui s'allument (SMS barré, appli officielle, opposition) ; « 33 700 » en bleu.

**Légende :** Arnaque au colis par SMS : les 3 réflexes pour ne pas te faire vider ton compte. Envoie à tous ceux qui commandent en ligne. #arnaque #colis #fraude #newfinance

### newfinance#13 — Prêter de l'argent à un proche

**Format :** FACE CAMÉRA

**Hook :** TU PRÊTES 1 000 € À UN PROCHE. SANS PAPIER, TU N'AS PRESQUE AUCUNE PREUVE.

**Voix off**
[direct] Tu prêtes 1 000 euros à un cousin, un ami, un frère. Sans papier, tu n'as presque aucune preuve que c'était un prêt. [calme] Pour la personne, c'était peut-être un cadeau. Et le jour où tu en as besoin, c'est ta parole contre la sienne. C'est comme ça que l'argent casse des familles. [pédagogue] La solution existe, et elle est simple : la reconnaissance de dette. Une feuille, écrite et signée par la personne qui emprunte. Elle indique le montant, en chiffres et en lettres, la date, et comment elle va rembourser. [sérieux] Et au-delà de 5 000 euros, un prêt entre particuliers doit être déclaré aux impôts, avec un formulaire prévu pour ça. [complice] Je sais, c'est gênant de demander un papier à quelqu'un qu'on aime. Mais pense-le autrement : le papier protège la relation. Personne n'a à se souvenir, personne n'a à se disputer. [direct] Et une règle d'or : ne prête jamais une somme que tu ne peux pas te permettre de perdre. Si tu ne la revois jamais, ta vie doit continuer pareil. [chaleureux] Envoie ça à quelqu'un qui prête toujours de l'argent et qui n'ose jamais réclamer.

**Visuel :** billets néon qui passent d'une main à l'autre ; deux bulles « PRÊT » / « CADEAU » qui s'opposent ; écran entier : feuille qui s'écrit ligne par ligne (montant, date, échéances, signature) ; « + 5 000 € » avec icône impôts bleue ; deux silhouettes qui se serrent la main (vert).

**Légende :** Prêter de l'argent à un proche sans se fâcher : la reconnaissance de dette. Envoie à quelqu'un qui n'ose pas réclamer. #pretdargent #famille #argent #newfinance

### newfinance#14 — Envoyer de l'argent à l'étranger

**Format :** 2,5D

**Hook :** TU ENVOIES 200 € À TA FAMILLE. UNE PARTIE DISPARAÎT EN ROUTE.

**Voix off**
[intrigué] Tu envoies 200 euros à ta famille, au pays. Une partie disparaît avant d'arriver. Et pas seulement dans les frais. [explicatif] Il y a deux façons de te faire payer un transfert. La première, tu la vois : les frais affichés, deux, cinq, dix euros. La deuxième, tu ne la vois pas : le taux de change. [calme] Le service ne convertit pas ton argent au vrai taux du marché. Il prend un taux un peu moins bon, et il garde la différence. C'est souvent là que se trouve la plus grosse partie du prix. [sérieux] C'est pour ça qu'un service « sans frais » peut te coûter plus cher qu'un service avec frais. [direct] La seule bonne question à poser, c'est : « Combien la personne va recevoir, exactement, dans sa monnaie ? » Fais le test : entre la même somme dans deux ou trois applis ou agences, et compare le montant reçu. Pas les frais, le montant reçu. [complice] Et regroupe tes envois quand tu peux : un envoi de 400 coûte souvent moins cher que deux envois de 200. [chaleureux] Envoie ça à quelqu'un qui envoie de l'argent à sa famille chaque mois.

**Visuel :** au premier plan, une enveloppe de billets néon qui s'envole ; la caméra la suit au-dessus d'un globe en couches ; sur le trajet, deux péages : un visible (« FRAIS ») et un caché derrière un nuage (« TAUX DE CHANGE ») qui prend plus ; comparatif de 3 applis avec « MONTANT REÇU » en or, une gagnante en vert ; deux petites enveloppes qui fusionnent en une.

**Légende :** Envoyer de l'argent à l'étranger : le coût caché que personne ne regarde. Envoie à quelqu'un qui aide sa famille. #transfertdargent #diaspora #argent #newfinance

### newfinance#15 — En magasin, tu n'as pas 14 jours

**Format :** FACE CAMÉRA

**Hook :** ACHETÉ EN MAGASIN ? TU N'AS AUCUN DROIT DE CHANGER D'AVIS.

**Voix off**
[direct, surprenant] Tu as acheté un truc en magasin et tu regrettes ? Légalement, tu n'as aucun droit de changer d'avis. [calme] Beaucoup de gens pensent qu'on a toujours quatorze jours pour rendre un achat. C'est faux. Les quatorze jours de rétractation, c'est pour les achats à distance : en ligne, par téléphone, ou chez toi à domicile. [pédagogue] En magasin, si le vendeur accepte de reprendre l'article, c'est un geste commercial. Il n'est pas obligé. C'est sa politique à lui, écrite sur le ticket ou affichée à la caisse. [plus vif] En ligne, c'est l'inverse : tu as quatorze jours à partir de la réception, sans avoir à te justifier. Le vendeur doit te rembourser, frais de livraison standard compris. Parfois, c'est toi qui paies le retour, si c'était annoncé. [sérieux] Il y a des exceptions : les produits personnalisés, les denrées périssables, les produits d'hygiène ouverts, entre autres. [direct] Donc, en magasin, pour un achat qui te fait hésiter, pose la question avant de payer : « Je peux le rendre si ça ne va pas ? » Et garde ton ticket. [chaleureux] Envoie ça à quelqu'un qui achète vite et regrette après.

**Visuel :** caisse de magasin néon, ticket qui sort ; « 14 JOURS » qui s'affiche puis se barre en rouge ; écran entier : deux colonnes « MAGASIN » (rouge, geste commercial) / « EN LIGNE » (vert, 14 jours) ; colis retourné avec flèche ; petites icônes d'exceptions (ciseaux personnalisés, pomme, flacon).

**Légende :** Droit de rétractation de 14 jours : ce que la plupart des gens croient, et ce que dit vraiment la loi. Enregistre avant ton prochain achat. #droitduconsommateur #achat #astuce #newfinance

### newfinance#16 — La garantie que tu as déjà payée

**Format :** 2,5D

**Hook :** NE PAIE JAMAIS L'EXTENSION DE GARANTIE AVANT DE SAVOIR ÇA.

**Voix off**
[ferme] Ne paie jamais une extension de garantie avant de savoir ça. [explicatif] Quand tu achètes un produit neuf à un professionnel, la loi t'offre déjà une garantie : la garantie légale de conformité. Deux ans. Gratuite. Automatique. [calme] Si ton téléphone, ta machine à laver ou ton ordinateur tombe en panne à cause d'un défaut pendant ces deux ans, le vendeur doit le réparer ou le remplacer. Et c'est le vendeur, le magasin où tu as acheté, pas seulement la marque. [sérieux] Pour un produit d'occasion acheté à un professionnel, c'est au moins un an. [léger sourire] Alors quand le vendeur te propose « deux ans de garantie en plus » pour quarante euros, une bonne partie de ce qu'il te vend, tu l'as déjà. [direct] Avant d'accepter une extension, pose deux questions : combien elle coûte par rapport au prix du produit, et qu'est-ce qu'elle couvre de plus que la garantie légale, comme la casse ou le vol. Si la réponse est vague, tu refuses. [complice] Et en cas de panne, garde ta facture, et réclame par écrit au vendeur en citant la garantie légale de conformité. [chaleureux] Enregistre cette vidéo avant ton prochain achat d'électroménager.

**Visuel :** au premier plan, une machine à laver néon qui s'arrête avec de la fumée ; la caméra recule et révèle un bouclier déjà posé autour du produit « 2 ANS — GRATUIT » ; une seconde couche « EXTENSION + 40 € » qui se superpose au bouclier existant (doublon en rouge) ; deux points d'interrogation ; facture qui s'imprime.

**Légende :** Garantie légale de conformité : pourquoi tu paies souvent l'extension de garantie pour rien. Enregistre avant ton prochain achat. #garantie #droitduconsommateur #achat #newfinance

### newfinance#17 — Trois lignes à vérifier sur ta fiche de paie

**Format :** FACE CAMÉRA

**Hook :** TA FICHE DE PAIE PEUT CONTENIR UNE ERREUR. ET C'EST TOI QUI PAIES.

**Voix off**
[direct] Ta fiche de paie peut contenir une erreur. Et si personne ne la voit, c'est toi qui paies. [calme] La plupart des gens regardent une seule ligne : le net à payer. Et ils rangent le reste. Pourtant, les erreurs de paie arrivent, même dans les grandes entreprises. [pédagogue] Trois lignes à vérifier chaque mois. Un : les heures. Si tu as fait des heures supplémentaires, elles doivent apparaître, avec leur majoration. Garde ton propre décompte. Deux : les congés payés. Le nombre de jours acquis et pris doit correspondre à ce que tu as vraiment posé. Trois : ton taux et ton coefficient, ce qui détermine ton salaire de base. Après une promotion ou une augmentation, vérifie qu'ils ont bien changé. [sérieux] Si tu trouves une erreur, signale-la par écrit au service paie, calmement, avec tes preuves. [rassurant] Et si l'erreur date de plusieurs mois, tu peux en général réclamer des salaires impayés sur plusieurs années en arrière. [direct] Garde toutes tes fiches de paie, toute ta vie : elles servent aussi pour ta retraite. [chaleureux] Envoie ça à un collègue. Vous vérifierez ensemble.

**Visuel :** fiche de paie néon floue, une seule ligne « NET À PAYER » éclairée ; puis loupe qui descend sur 3 lignes (horloge, palmier, flèche montante) ; une ligne avec un chiffre rouge qui se corrige en vert ; écran entier : email « SERVICE PAIE » ; classeur « À GARDER TOUTE TA VIE ».

**Légende :** Fiche de paie : les 3 lignes à vérifier chaque mois pour ne pas perdre d'argent. Envoie à un collègue. #fichedepaie #salaire #travail #newfinance

### newfinance#18 — Le taux de prélèvement en couple

**Format :** 2,5D

**Hook :** EN COUPLE, LE PLUS PETIT SALAIRE PAIE PEUT-ÊTRE TROP D'IMPÔT CHAQUE MOIS.

**Voix off**
[intrigué] En couple, c'est souvent celui ou celle qui gagne le moins qui paie trop d'impôt chaque mois. Sans le savoir. [explicatif] Depuis le prélèvement à la source, l'impôt est retiré directement sur ton salaire. Pour un couple marié ou pacsé, l'administration calcule par défaut un seul taux pour les deux : le taux du foyer. [calme] Résultat : si l'un gagne 3 000 euros et l'autre 1 500, les deux sont prélevés au même pourcentage. Celui qui gagne le moins paie une part plus lourde que ce qui correspond à son salaire. [pédagogue] Il existe une option : le taux individualisé. Chacun est prélevé selon ses propres revenus. Le total payé par le couple reste le même sur l'année, mais il est mieux réparti. [sérieux] Ça compte beaucoup quand les comptes sont séparés, ou quand l'un des deux a un petit salaire et un budget serré. [direct] Ça se change en quelques clics dans ton espace sur le site des impôts, rubrique « Gérer mon prélèvement à la source ». Tu peux aussi y signaler un changement de situation : naissance, séparation, baisse de revenus. [chaleureux] Envoie ça à ton ou ta partenaire. Vous en parlerez ce soir.

**Visuel :** au premier plan, deux pièces néon de tailles différentes posées sur une balance ; la caméra passe entre deux silhouettes avec deux salaires (« 3 000 € » / « 1 500 € ») ; un même pourcentage qui tombe sur les deux ; puis deux pourcentages adaptés qui se posent chacun sur sa silhouette (vert) ; bouton bleu « GÉRER MON PRÉLÈVEMENT ».

**Légende :** Prélèvement à la source en couple : le réglage qui évite au plus petit salaire de trop payer. Envoie à ton ou ta partenaire. #impots #couple #prelevementalasource #newfinance

### newfinance#19 — Les heures supplémentaires exonérées

**Format :** FACE CAMÉRA

**Hook :** TES HEURES SUP' PEUVENT NE PAS ÊTRE IMPOSÉES. ENCORE FAUT-IL QU'ELLES SOIENT DÉCLARÉES.

**Voix off**
[direct] Tes heures supplémentaires peuvent ne pas être imposées. Encore faut-il qu'elles soient bien déclarées. [calme] En France, les heures supplémentaires sont exonérées d'impôt sur le revenu, jusqu'à 7 500 euros par an. Et une partie des cotisations salariales est réduite. En clair : une heure sup' te rapporte plus net qu'une heure normale. [pédagogue] Et elles doivent être majorées : en général 25 % de plus pour les huit premières heures au-delà de 35 heures par semaine, puis 50 %, sauf si un accord dans ton entreprise prévoit un autre taux. [sérieux] Le problème : certaines heures sup' ne sont jamais déclarées. « On s'arrangera plus tard. » « C'est pour l'équipe. » Ces heures-là, tu les donnes gratuitement. Pas de majoration, pas d'exonération. [direct] Note toi-même tes horaires réels, chaque jour, dans une appli ou un carnet. Compare avec ta fiche de paie. Et si ça ne correspond pas, tu en parles, par écrit. [complice] Au printemps, sur ta déclaration d'impôts, vérifie que le montant des heures sup' exonérées est bien prérempli. [chaleureux] Envoie ça à quelqu'un qui reste toujours tard au travail.

**Visuel :** horloge néon qui dépasse 35 h ; « 7 500 € » en or avec badge vert « 0 IMPÔT » ; barres « +25 % » puis « +50 % » qui s'empilent ; écran entier : heures qui s'envolent dans le vide (rouge) ; carnet où s'inscrivent des horaires ; déclaration avec une case qui s'allume.

**Légende :** Heures supplémentaires : exonération d'impôt, majoration, et les heures que tu donnes sans le savoir. Envoie à quelqu'un qui finit tard. #heuressupplementaires #salaire #travail #newfinance

### newfinance#20 — Les remboursements santé jamais réclamés

**Format :** 2,5D

**Hook :** CETTE CONSULTATION, TU NE L'AS PEUT-ÊTRE JAMAIS FAIT REMBOURSER.

**Voix off**
[intrigué] Cette consultation, ces lunettes, ce dentiste… tu ne les as peut-être jamais fait rembourser. Et ce n'est pas trop tard. [explicatif] Normalement, avec la carte Vitale, le remboursement de la Sécurité sociale est automatique. Mais il y a plein de cas où ça coince : une feuille de soins papier jamais envoyée, une consultation sans carte Vitale, une mutuelle qui n'a pas reçu l'information, une facture d'opticien ou de dentiste oubliée. [calme] Et pour la mutuelle, il faut souvent envoyer soi-même la facture. Beaucoup de gens ne le font jamais. [pédagogue] Bonne nouvelle : pour l'Assurance maladie, tu as en général deux ans pour demander un remboursement. Beaucoup de mutuelles ont un délai proche. [direct] Ce soir, ouvre ton compte Ameli, regarde la liste de tes remboursements des derniers mois, et compare avec tes vrais rendez-vous. Ensuite, fais pareil sur l'appli de ta mutuelle. S'il manque quelque chose, envoie la facture ou la feuille de soins. [complice] Et garde un dossier, même une photo sur ton téléphone, de chaque facture de santé. [chaleureux] Envoie ça à quelqu'un qui vient d'acheter des lunettes.

**Visuel :** au premier plan, une paire de lunettes néon posée sur une facture qui s'envole ; la caméra traverse une pile de feuilles de soins oubliées dans un tiroir (couches) ; sablier « 2 ANS » ; écran de compte en ligne avec une ligne manquante (rouge) qui s'allume ; pièces qui reviennent vers la caméra (vert).

**Légende :** Remboursements santé oubliés : tu as en général 2 ans pour les réclamer. Enregistre et vérifie ton compte Ameli ce soir. #ameli #mutuelle #remboursement #newfinance

### newfinance#21 — Le CSE de ton entreprise

**Format :** FACE CAMÉRA

**Hook :** TON ENTREPRISE TE DONNE PEUT-ÊTRE DE L'ARGENT QUE TU N'UTILISES PAS.

**Voix off**
[intrigué] Ton entreprise te donne peut-être de l'argent que tu n'utilises jamais. [calme] Dans les entreprises d'au moins cinquante salariés, il y a un CSE, le comité social et économique. En plus de représenter les salariés, il a souvent un budget pour les activités sociales et culturelles. Et ce budget, il est pour toi. [pédagogue] Selon les entreprises, ça peut être : des chèques-cadeaux à Noël, des réductions sur les cinémas, les parcs, les salles de sport, une participation aux vacances, des chèques-vacances, de la billetterie à prix réduit, parfois même une aide pour la rentrée des enfants. [léger sourire] Et beaucoup de salariés ne regardent jamais. Ils ne savent même pas qui est au CSE. [direct] Cette semaine, cherche le site, l'appli ou le panneau d'affichage du CSE de ton entreprise. Crée ton compte. Et regarde ce qui existe avant de payer plein tarif tes prochaines vacances ou les cadeaux de Noël. [sérieux] Même dans une petite entreprise sans CSE, demande aux RH s'il existe des avantages : titres-restaurant, participation, prime. [chaleureux] Envoie ça à un collègue qui ne lit jamais les mails du CSE.

**Visuel :** badge d'entreprise néon qui pivote ; immeuble de bureau avec une porte « CSE » qui s'ouvre ; écran entier : coffre qui s'ouvre et laisse sortir des icônes (cadeau, ticket de cinéma, valise, haltère) ; une silhouette qui passe devant sans regarder ; téléphone avec « CRÉER MON COMPTE ».

**Légende :** CSE : les avantages de ton entreprise que la plupart des salariés n'utilisent jamais. Envoie à un collègue. #CSE #salarie #bonplan #newfinance

### newfinance#22 — Ton employeur doit payer la moitié de ton abonnement transport

**Format :** 2,5D

**Hook :** TON PASS NAVIGO, TON EMPLOYEUR DOIT T'EN PAYER LA MOITIÉ.

**Voix off**
[ferme] Ton abonnement de transport en commun, ton employeur doit t'en rembourser la moitié. Ce n'est pas un cadeau, c'est la loi. [explicatif] En France, quand tu utilises les transports publics pour aller au travail, métro, bus, tram, train régional, ton employeur doit prendre en charge au moins 50 % de ton abonnement. Que tu sois en CDI, en CDD, à temps partiel, ou en alternance. [calme] Ça marche aussi pour un abonnement à un service public de location de vélos. [sérieux] Pourtant, certains salariés ne le demandent jamais. Parce qu'ils ne savent pas, ou parce qu'ils n'osent pas. Sur un abonnement à 80 euros par mois, ça fait 40 euros par mois. Près de 500 euros par an. [pédagogue] Et selon les entreprises, il existe aussi le forfait mobilités durables, pour ceux qui viennent à vélo ou en covoiturage. [direct] Demain, envoie ton justificatif d'abonnement au service RH ou paie, et demande le remboursement. Il doit apparaître sur ta fiche de paie. [chaleureux] Envoie ça à quelqu'un qui paie son abonnement plein pot depuis des années.

**Visuel :** au premier plan, une carte de transport néon qui se coupe en deux, une moitié part vers une silhouette « EMPLOYEUR » ; la caméra glisse le long d'une ligne de métro en couches (rames, quais) ; icônes bus, tram, vélo ; compteur « 40 € / MOIS » puis « ≈ 500 € / AN » en or ; fiche de paie avec une ligne verte.

**Légende :** Remboursement transport : ton employeur doit payer au moins 50 % de ton abonnement. Envoie à quelqu'un qui paie plein pot. #transport #salarie #remboursement #newfinance

### newfinance#23 — L'argent en couple sans dispute

**Format :** FACE CAMÉRA

**Hook :** MOITIÉ-MOITIÉ, CE N'EST PAS TOUJOURS JUSTE.

**Voix off**
[direct] En couple, moitié-moitié, ce n'est pas toujours juste. [calme] Imagine : l'un gagne 3 000 euros, l'autre 1 500. Le loyer et les courses font 1 500 euros par mois. Moitié-moitié, chacun met 750. Pour le premier, c'est un quart de son salaire. Pour le second, c'est la moitié. Il ne lui reste presque rien. [pédagogue] Une autre façon de faire : la participation proportionnelle. Chacun met le même pourcentage de son salaire sur le compte commun. Dans notre exemple, chacun met un tiers : 1 000 euros pour l'un, 500 pour l'autre. Les factures sont payées, et il reste à chacun la même part de son salaire pour lui. [complice] Ce n'est pas une règle obligatoire. Certains couples préfèrent moitié-moitié, d'autres tout en commun. Le plus important, c'est d'en parler clairement. [sérieux] Parce que l'argent non-dit devient du reproche. [direct] Ce week-end, posez trois chiffres sur la table : vos deux revenus et vos dépenses communes. Calculez les deux options. Et choisissez ensemble. [chaleureux] Envoie ça à ton ou ta partenaire. Ça peut éviter une dispute.

**Visuel :** deux silhouettes néon avec deux tas de pièces de tailles différentes ; balance qui penche ; écran entier : un gros bloc « 1 500 € » coupé en deux (750/750) puis recoupé en 1 000/500 ; pourcentage « 1/3 » au-dessus de chaque silhouette ; deux tas restants identiques en proportion (vert).

**Légende :** Argent en couple : moitié-moitié ou proportionnel ? La méthode pour éviter les disputes. Envoie à ton ou ta partenaire. #couple #budget #argent #newfinance

### newfinance#24 — Les quinzaines du Livret A

**Format :** 2,5D

**Hook :** TU AS VERSÉ SUR TON LIVRET A LE 2 ? TU AS PERDU DEUX SEMAINES D'INTÉRÊTS.

**Voix off**
[intrigué] Tu as versé de l'argent sur ton Livret A le 2 du mois ? Tu viens de perdre deux semaines d'intérêts. [explicatif] Les livrets réglementés, Livret A, LDDS, LEP, ne calculent pas les intérêts au jour près. Ils les calculent par quinzaines. Le mois est coupé en deux : du 1er au 15, et du 16 à la fin du mois. [calme] Ton argent ne commence à rapporter qu'au début de la quinzaine suivante. Si tu verses le 2, il dort jusqu'au 16. Si tu verses le 17, il dort jusqu'au 1er du mois d'après. [sérieux] Et pour les retraits, c'est l'inverse : ton argent arrête de rapporter dès le début de la quinzaine où tu le retires. Retirer le 14, c'est comme retirer le 1er. [direct] Donc, la règle : verse juste avant le 1er ou avant le 16. Retire juste après le 15 ou en fin de mois. [complice] Sur de petites sommes, ça fait quelques euros. Mais c'est gratuit, et c'est de l'argent que tu laissais à la banque. [chaleureux] Enregistre cette vidéo, et regarde la date de ton prochain virement.

**Visuel :** au premier plan, un calendrier néon qui se plie en deux moitiés (1-15 / 16-31) ; la caméra glisse sur la ligne du mois en couches ; une pièce posée le 2 qui reste grise jusqu'au 16 puis s'allume en or ; une pièce retirée le 14 qui s'éteint dès le 1er ; flèches vertes sur les bonnes dates.

**Légende :** Livret A : la règle des quinzaines pour ne pas perdre d'intérêts. Enregistre avant ton prochain virement. #livretA #epargne #astuceargent #newfinance

### newfinance#25 — La règle de 72

**Format :** FACE CAMÉRA

**Hook :** COMBIEN DE TEMPS POUR DOUBLER TON ARGENT ? UN SEUL CALCUL.

**Voix off**
[vif] Combien de temps faut-il pour doubler ton argent ? Il existe un calcul que tu peux faire de tête, en deux secondes. [calme] Ça s'appelle la règle de 72. Tu prends 72, et tu le divises par le taux annuel. [pédagogue] À 2 % par an, 72 divisé par 2 : il faut environ 36 ans pour doubler. À 3 %, environ 24 ans. À 6 %, environ 12 ans. [sérieux] Et ça marche aussi à l'envers, avec les dettes. Une dette à 18 %, comme certains crédits renouvelables, double en à peu près 4 ans si tu ne la rembourses pas. [direct] C'est aussi un détecteur d'arnaque. Si quelqu'un te promet de doubler ton argent en un an, ça veut dire 72 % par an. Aucun placement sérieux ne te garantit ça. [complice] Et ça marche même avec l'inflation : à 2 % d'inflation, le prix des choses double en environ 36 ans. Ton argent qui dort perd de la valeur, lentement. [chaleureux] Enregistre cette vidéo. La prochaine fois qu'on te parle d'un taux, tu sauras en deux secondes ce qu'il veut vraiment dire.

**Visuel :** « 72 ÷ TAUX » en grand ; écran entier : trois sabliers côte à côte (36, 24, 12 ans) ; une dette rouge qui gonfle en 4 ans ; promesse « ×2 EN 1 AN » qui se brise ; panier de courses dont le prix double lentement.

**Légende :** La règle de 72 : savoir en 2 secondes en combien de temps ton argent double. Enregistre pour la prochaine fois. #epargne #argent #financespersonnelles #newfinance

### newfinance#26 — Le PEL nouvelle version

**Format :** 2,5D

**Hook :** CE PLACEMENT TE GARANTIT SON TAUX PENDANT DES ANNÉES. MÊME SI LES AUTRES BAISSENT.

**Voix off**
[intrigué] Le taux du Livret A change deux fois par an. Il existe un placement dont le taux est figé le jour où tu l'ouvres, pour toute sa durée. [explicatif] C'est le Plan épargne logement, le PEL. Depuis le 1er janvier 2026, un PEL ouvert te garantit un taux de 2 % brut par an, pour toute sa vie. [calme] Pour l'ouvrir, il faut un premier versement d'au moins 225 euros. Ensuite, tu dois verser au moins 540 euros par an, par exemple 45 euros par mois. [sérieux] Mais il y a des contreparties, et il faut les connaître. Un : les intérêts sont imposés, contrairement au Livret A. Deux : l'argent est bloqué. Si tu retires avant deux ans, tu perds une grande partie des avantages. Si tu retires, le plan est fermé. [pédagogue] Donc le PEL n'est pas fait pour ton argent de secours. Il est fait pour un projet à moyen terme, avec de l'argent dont tu es sûr de ne pas avoir besoin tout de suite. [direct] Ce n'est pas un conseil : c'est une information. Compare toujours avec ta situation, et demande les conditions exactes à ta banque. [chaleureux] Enregistre cette vidéo si tu as un projet dans quelques années.

**Visuel :** au premier plan, un cadenas néon qui se ferme sur « 2 % » en or ; à côté, la flèche du Livret A qui monte et descend ; la caméra avance dans une maison en couches ; jalons « 225 € » puis « 45 € / MOIS » ; deux panneaux de contrepartie (« IMPOSÉ », « BLOQUÉ ») ; une tirelire de secours rangée à part.

**Légende :** PEL 2026 : un taux garanti pendant des années, mais avec des contreparties. Enregistre si tu as un projet. #PEL #epargne #immobilier #newfinance

### newfinance#27 — Le compte joint et les dettes de l'autre

**Format :** FACE CAMÉRA

**Hook :** UN COMPTE JOINT, C'EST AUSSI LE DÉCOUVERT DE L'AUTRE.

**Voix off**
[direct] Ouvrir un compte joint, c'est partager l'argent. Mais c'est aussi partager le découvert de l'autre. [calme] La plupart des comptes joints fonctionnent avec une règle qu'on lit rarement : la solidarité. En clair, chaque titulaire est responsable de la totalité du solde. [sérieux] Si ton ou ta partenaire met le compte à découvert de 2 000 euros, la banque peut te demander de rembourser les 2 000 euros. Même si ce n'est pas toi qui as dépensé. Et si les incidents se multiplient, les deux titulaires peuvent en subir les conséquences. [pédagogue] Et en cas de séparation, le compte ne se ferme pas tout seul. Tant qu'il existe, tu restes responsable de ce qui passe dessus. Pour te protéger, tu peux le dénoncer : tu écris à la banque, et le compte est bloqué jusqu'à ce que vous vous mettiez d'accord. [complice] Ça ne veut pas dire qu'il ne faut pas de compte joint. Ça veut dire qu'on y met seulement l'argent des dépenses communes, et que chacun garde son propre compte à côté. [direct] Et pas d'autorisation de découvert énorme sur le compte joint. [chaleureux] Envoie ça à un couple qui vient d'emménager.

**Visuel :** deux cartes néon reliées par une chaîne ; un découvert rouge « - 2 000 € » qui tire sur les deux silhouettes ; écran entier : lettre « DÉNONCIATION » qui part vers une banque, cadenas sur le compte ; organisation finale en trois comptes : deux personnels + un commun (vert).

**Légende :** Compte joint : ce que la solidarité veut dire, et comment te protéger. Envoie à un couple qui emménage. #comptejoint #couple #banque #newfinance

### newfinance#28 — Un garant gratuit pour ton logement (Visale)

**Format :** 2,5D

**Hook :** PAS DE GARANT POUR TON APPART ? L'ÉTAT PEUT L'ÊTRE. GRATUITEMENT.

**Voix off**
[vif] Pas de garant pour louer ton appartement ? Un organisme public peut se porter garant pour toi. Gratuitement. [explicatif] Ça s'appelle Visale. C'est une garantie proposée par Action Logement. Si tu ne paies pas ton loyer, c'est Visale qui paie le propriétaire, puis tu rembourses Visale ensuite, avec un échéancier. [calme] Pour le propriétaire, c'est rassurant : il est sûr d'être payé. Pour toi, ça peut faire la différence entre un dossier refusé et un dossier accepté. [pédagogue] Elle est ouverte notamment aux jeunes de 30 ans et moins, étudiants, alternants, salariés, chômeurs, et à certains salariés de plus de 30 ans, par exemple ceux qui viennent d'être embauchés ou de changer de travail. Les conditions exactes sont sur le site officiel. [sérieux] Un point important : il faut faire la demande avant de signer le bail, et le propriétaire doit l'accepter. [direct] Va sur visale point f-r, fais ta demande en ligne, et ajoute ton attestation à ton dossier de location. Tu peux même le dire dès la première visite : « J'ai la garantie Visale. » [chaleureux] Envoie ça à quelqu'un qui cherche un appartement en ce moment.

**Visuel :** au premier plan, une clé néon qui tourne dans une serrure ; la caméra avance dans une rue d'immeubles en couches ; un dossier de location refusé (croix rouge) puis un bouclier bleu « VISALE » qui se pose dessus et le dossier passe au vert ; flèche loyer → propriétaire, puis échéancier qui revient ; « VISALE.FR » en bleu.

**Légende :** Garantie Visale : un garant gratuit pour louer ton logement. Envoie à quelqu'un qui cherche un appart. #logement #location #visale #newfinance

### newfinance#29 — Ta caution de location : les délais

**Format :** FACE CAMÉRA

**Hook :** TON PROPRIÉTAIRE GARDE TA CAUTION ? LA LOI LUI DONNE UN DÉLAI. APRÈS, IL TE DOIT PLUS.

**Voix off**
[direct] Ton ancien propriétaire ne te rend pas ta caution ? La loi lui donne un délai. Et s'il le dépasse, il te doit plus que la caution. [calme] Le dépôt de garantie, c'est la somme que tu as versée en entrant dans le logement. À la sortie, le propriétaire doit te la rendre dans un délai précis. [pédagogue] Si l'état des lieux de sortie est identique à celui d'entrée : un mois maximum après la remise des clés. S'il y a des différences, des dégradations : deux mois maximum. Et il ne peut retenir que des sommes justifiées, avec des devis ou des factures. [sérieux] Et voici ce que beaucoup ignorent : s'il dépasse le délai, il doit ajouter une pénalité de 10 % du loyer mensuel hors charges, pour chaque mois de retard commencé. [direct] Ce qu'il faut faire : à la sortie, donne ta nouvelle adresse par écrit. Si le délai est passé, envoie une lettre recommandée qui rappelle la loi et demande la caution plus les pénalités. Sans réponse, tu peux saisir la commission de conciliation de ton département, c'est gratuit. [complice] Et à l'entrée comme à la sortie : photos de chaque pièce, datées. [chaleureux] Envoie ça à quelqu'un qui vient de déménager.

**Visuel :** clés néon posées sur une table ; calendrier avec « 1 MOIS » (vert, état identique) et « 2 MOIS » (orange, différences) ; écran entier : compteur « +10 % DU LOYER / MOIS DE RETARD » en or qui augmente ; lettre recommandée ; appareil photo qui flashe sur des pièces.

**Légende :** Dépôt de garantie : les délais légaux et la pénalité que ton propriétaire te doit en cas de retard. Envoie à quelqu'un qui déménage. #caution #location #logement #newfinance

### newfinance#30 — Les charges locatives

**Format :** 2,5D

**Hook :** TU PAIES DES CHARGES CHAQUE MOIS. TU AS LE DROIT DE VOIR LES FACTURES.

**Voix off**
[intrigué] Chaque mois, en plus de ton loyer, tu paies des charges. Et tu as le droit de vérifier à quoi elles servent. [explicatif] Ces provisions pour charges couvrent par exemple l'eau, l'entretien des parties communes, l'ascenseur, l'enlèvement des ordures. Une fois par an, le propriétaire doit faire la régularisation : il compare ce que tu as payé avec les vraies dépenses. [calme] S'il a trop encaissé, il doit te rembourser. S'il manque de l'argent, il peut te demander un complément. [sérieux] Mais il ne peut pas te facturer n'importe quoi. La liste des charges qu'on peut demander à un locataire est fixée par un décret. Par exemple, les gros travaux ou les frais de gestion du propriétaire ne sont pas pour toi. [pédagogue] Et tu as le droit de consulter les justificatifs : factures, contrats, répartition entre les logements, pendant plusieurs mois après l'envoi du décompte. [direct] Quand tu reçois ta régularisation, ne paie pas les yeux fermés. Demande le détail par écrit, compare avec l'an dernier, et conteste ce qui n'est pas justifié. [chaleureux] Enregistre cette vidéo pour ta prochaine régularisation de charges.

**Visuel :** au premier plan, un ticket néon « CHARGES » qui s'allonge ; la caméra entre dans un immeuble en coupe (couches : ascenseur, poubelles, robinet, couloir) avec chaque poste qui s'allume ; balance « PAYÉ » / « RÉEL » ; liste avec deux lignes barrées en rouge (gros travaux, gestion) ; dossier de factures ouvert.

**Légende :** Charges locatives : la régularisation annuelle, et ton droit de voir les factures. Enregistre pour ta prochaine régularisation. #location #chargeslocatives #logement #newfinance

### newfinance#31 — Ne prête jamais ton compte bancaire

**Format :** FACE CAMÉRA

**Hook :** ON TE PROPOSE 300 € JUSTE POUR « RECEVOIR UN VIREMENT » ? C'EST UN PIÈGE.

**Voix off**
[grave] Quelqu'un te propose 300 euros juste pour recevoir un virement sur ton compte et le renvoyer ? C'est un piège. Et c'est toi qui risques gros. [calme] Ça arrive par message, sur les réseaux, parfois par un ami d'ami. « Je n'ai pas de compte, je peux utiliser le tien ? » « Un job facile, tu gardes une commission. » [explicatif] En réalité, l'argent qui arrive sur ton compte vient souvent d'une arnaque ou d'un vol. Toi, tu sers d'intermédiaire, pour que l'argent ne soit plus traçable. On appelle ça une mule financière. [sérieux] Et quand la banque ou la police remonte la piste, c'est ton nom qui apparaît. Ton compte peut être fermé, tu peux être fiché, et tu peux être poursuivi, même si tu ne savais pas d'où venait l'argent. [direct] Les règles sont simples. Tu ne prêtes jamais ta carte, ton compte, ton appli bancaire, à personne. Tu ne reçois jamais d'argent pour le renvoyer. Et un « job » où on te paie pour faire passer de l'argent, ce n'est pas un job. [chaleureux] Envoie ça aux plus jeunes autour de toi. Ce sont eux qu'on vise.

**Visuel :** téléphone néon avec message « 300 € FACILE » ; flux d'argent qui passe à travers une silhouette (la silhouette devient un tuyau) ; écran entier : la piste remonte et s'arrête sur la silhouette, nom éclairé en rouge ; carte bancaire avec cadenas ; trois croix rouges (prêter, recevoir, renvoyer).

**Légende :** Mule financière : pourquoi tu ne dois jamais prêter ton compte bancaire. Envoie aux plus jeunes. #arnaque #banque #jeunes #newfinance

### newfinance#32 — Ta carte bancaire en voyage

**Format :** 2,5D

**Hook :** À L'ÉTRANGER, CHAQUE PAIEMENT PAR CARTE PEUT TE COÛTER UN PETIT POURCENTAGE EN PLUS.

**Voix off**
[intrigué] En voyage hors de la zone euro, chaque paiement avec ta carte peut te coûter un petit pourcentage en plus. Et chaque retrait aussi. [explicatif] Beaucoup de banques traditionnelles facturent des frais sur les paiements en devises, souvent un pourcentage du montant, parfois avec un minimum fixe. Et les retraits au distributeur sont souvent encore plus chers. [calme] Sur un séjour d'une semaine avec quelques centaines d'euros de dépenses, ça peut faire des dizaines d'euros, sans que tu t'en rendes compte. [sérieux] Et il y a un deuxième piège : le distributeur ou le terminal qui te propose de payer « en euros ». Ça a l'air pratique. Mais c'est la machine qui fixe le taux de change, et il est souvent mauvais. [direct] Trois réflexes. Un : avant de partir, regarde les frais à l'étranger dans la grille tarifaire de ta banque. Deux : certaines cartes, souvent chez les banques en ligne, ne facturent pas ou peu de frais en devises : compare. Trois : quand la machine te demande, choisis toujours de payer dans la monnaie locale. [chaleureux] Enregistre cette vidéo avant tes prochaines vacances.

**Visuel :** au premier plan, une carte bancaire néon qui glisse dans un terminal ; la caméra survole une valise et des couches de cartes postales (pays) ; à chaque paiement, une petite pièce s'échappe (rouge) ; écran de terminal avec deux boutons « EUR » (rouge) / « MONNAIE LOCALE » (vert) ; grille tarifaire avec une ligne surlignée.

**Légende :** Carte bancaire à l'étranger : les frais cachés et le piège du « payer en euros ». Enregistre avant tes vacances. #voyage #cartebancaire #frais #newfinance

### newfinance#33 — Les vraies chances au Loto

**Format :** FACE CAMÉRA

**Hook :** TU AS PLUS DE CHANCES DE… QUE DE GAGNER AU LOTO. ET DE LOIN.

**Voix off**
[provocateur, léger sourire] Tu as une chance sur plus de dix-neuf millions de gagner le gros lot au Loto. Dix-neuf millions. [calme] Pour te donner une idée : si tu joues une grille chaque semaine, il te faudrait en moyenne des centaines de milliers d'années pour tomber une seule fois sur les bons numéros. [pédagogue] Le jeu est construit pour que, sur l'ensemble des joueurs, une partie de l'argent misé ne revienne jamais en gains. Une part va à l'organisateur et à l'État. Donc, plus tu joues, plus tu perds en moyenne. [complice] Je ne te dis pas de ne jamais jouer. Une grille de temps en temps, pour rêver, c'est un loisir. Le problème, c'est quand ça devient un plan. [sérieux] Fais le calcul : deux grilles par semaine à 2,20 euros, c'est environ 230 euros par an. Sur dix ans, plus de 2 000 euros. [direct] Si tu joues, fixe-toi un budget de loisir, comme pour un cinéma. Et si tu sens que tu joues pour te refaire, ou que tu n'arrives plus à arrêter, il existe une aide gratuite et anonyme : Joueurs Info Service. [chaleureux] Envoie ça à quelqu'un qui dit qu'il va s'en sortir grâce au Loto.

**Visuel :** « 1 SUR 19 MILLIONS » en or ; écran entier : grille de pastilles qui s'étend à l'infini, une seule s'allume ; sablier géant « DES CENTAINES DE MILLIERS D'ANNÉES » ; tickets qui s'empilent et un compteur « 230 € / AN » puis « + 2 000 € / 10 ANS » ; ticket de cinéma à côté (budget loisir).

**Légende :** Les vraies chances de gagner au Loto, et ce que tes grilles te coûtent vraiment. Envoie à quelqu'un qui compte sur le Loto. #loto #jeuxdargent #argent #newfinance

### newfinance#34 — Pourquoi le bookmaker gagne toujours

**Format :** 2,5D

**Hook :** LES SITES DE PARIS NE PERDENT PAS. VOICI POURQUOI.

**Voix off**
[intrigué] Les sites de paris sportifs ne perdent pas sur la durée. Et ce n'est pas de la chance. [explicatif] Prends un match à deux issues, avec autant de chances de chaque côté. Les cotes justes seraient 2 et 2 : tu mises 10, tu reprends 20. Mais le site te propose plutôt 1,90 et 1,90. [calme] Cette petite différence, c'est sa marge. Quel que soit le résultat, sur des milliers de parieurs, le site garde une partie de toutes les mises. [sérieux] Et pour toi, ça veut dire une chose : même si tu as raison souvent, la marge te ronge lentement. Gagner sur le long terme est extrêmement rare. [pédagogue] Les bonus de bienvenue, les « paris boostés », les notifications au moment des matchs : tout est pensé pour que tu joues plus souvent, et plus longtemps. [direct] Si tu paries, fais trois choses. Fixe un budget mensuel que tu peux perdre entièrement. N'essaie jamais de « te refaire » après une perte. Et regarde l'historique de ton compte une fois par mois : combien tu as misé, combien tu as récupéré. La vérité est là. [chaleureux] Et si ça devient difficile à arrêter, Joueurs Info Service répond gratuitement. Envoie ça à un pote qui parie chaque week-end.

**Visuel :** au premier plan, un ballon néon qui roule et s'arrête ; la caméra recule et révèle une balance avec deux cotes « 2 / 2 » qui deviennent « 1,90 / 1,90 » ; un petit tas de pièces qui glisse vers une silhouette « SITE » à chaque pari ; courbe du solde qui descend lentement (rouge) ; trois coches de règles ; historique de compte affiché.

**Légende :** Paris sportifs : pourquoi le bookmaker gagne toujours sur la durée. Envoie à un pote qui parie. #parissportifs #jeuxdargent #argent #newfinance

### newfinance#35 — Vinted, Leboncoin et les impôts

**Format :** FACE CAMÉRA

**Hook :** VINTED A PEUT-ÊTRE DÉJÀ ENVOYÉ TES VENTES AUX IMPÔTS. PAS DE PANIQUE.

**Voix off**
[direct] Vinted, Leboncoin et les autres plateformes envoient certaines informations aux impôts. Pas de panique, mais il faut comprendre ce que ça veut dire. [calme] Depuis quelques années, une règle européenne oblige les plateformes à transmettre au fisc les données des vendeurs qui font au moins 30 ventes dans l'année, ou qui encaissent au moins 2 000 euros. [rassurant] Mais être signalé ne veut pas dire être imposé. Si tu vends tes propres affaires d'occasion, tes vêtements, ton ancien téléphone, à un prix plus bas que ce que tu les as payés, ce n'est en général pas imposable. Tu vides tes placards, tu ne fais pas de bénéfice. [sérieux] Ça change si tu achètes pour revendre plus cher, ou si tu fabriques des objets pour les vendre. Là, c'est une activité, et les revenus doivent être déclarés. [direct] Si tu fais de l'achat-revente régulier, pense au statut de micro-entrepreneur. C'est simple à créer, et tu es en règle. [complice] Et dans tous les cas, garde une trace de tes ventes et, si possible, de tes prix d'achat. [chaleureux] Envoie ça à quelqu'un qui vend tout sur Vinted.

**Visuel :** téléphone néon avec une appli de vente et des articles qui défilent ; compteur « 30 VENTES » / « 2 000 € » ; flèche bleue vers un bâtiment « IMPÔTS » ; écran entier : deux colonnes « VIDER SES PLACARDS » (vert) / « ACHAT-REVENTE » (orange) ; badge « MICRO-ENTREPRISE ».

**Légende :** Vinted, Leboncoin et impôts : quand c'est imposable, et quand ça ne l'est pas. Envoie à quelqu'un qui vend tout. #vinted #impots #leboncoin #newfinance

### newfinance#36 — Lancer une activité à côté (micro-entreprise)

**Format :** 2,5D

**Hook :** CRÉER TON ACTIVITÉ À CÔTÉ PREND 15 MINUTES. ET SI TU NE GAGNES RIEN, TU NE PAIES RIEN.

**Voix off**
[vif] Créer ta propre activité à côté de ton travail prend souvent moins de temps qu'une démarche à la banque. Et si tu ne gagnes rien, tu ne paies presque rien. [explicatif] Le statut de micro-entrepreneur a été pensé pour ça. La déclaration se fait en ligne, sur le guichet officiel des formalités d'entreprise, et c'est gratuit. [calme] Le principe est simple : tu déclares ton chiffre d'affaires, chaque mois ou chaque trimestre, et tu paies des cotisations en pourcentage de ce que tu as encaissé. Pas de chiffre d'affaires, pas de cotisations. [pédagogue] C'est compatible avec un CDI, avec les études, avec la plupart des situations, à condition de respecter ton contrat de travail, par exemple ne pas concurrencer ton employeur. [sérieux] Attention aux faux sites qui te font payer la création. La démarche officielle est gratuite. Et il y a des plafonds de chiffre d'affaires à ne pas dépasser. [direct] Commence par une seule chose que tu sais faire et qu'on te demande déjà : réparer, coiffer, traduire, faire des sites, du montage. Le statut, c'est juste ce qui te rend légal. [chaleureux] Enregistre cette vidéo pour le jour où tu te lances.

**Visuel :** au premier plan, une petite enseigne néon « OUVERT » qui s'allume ; la caméra avance dans une rue de petites boutiques en couches ; chronomètre « 15 MIN » ; deux tas « ENCAISSÉ » / « COTISATIONS » qui montent ensemble, puis tombent à zéro ensemble ; panneau rouge « SITE PAYANT = PIÈGE » ; icônes de métiers (ciseaux, clé, ordinateur, caméra).

**Légende :** Micro-entreprise : lancer une activité à côté, légalement, en 15 minutes. Enregistre pour le jour où tu te lances. #microentreprise #sidehustle #entrepreneur #newfinance

### newfinance#37 — La crypto : ce qu'on ne te dit pas

**Format :** FACE CAMÉRA

**Hook :** AVANT D'ACHETER TA PREMIÈRE CRYPTO, ÉCOUTE ÇA.

**Voix off**
[posé] Avant d'acheter ta première cryptomonnaie, écoute ça. Ce n'est pas pour te faire peur. C'est ce que les vidéos de gains oublient de dire. [calme] Un : les cryptos peuvent perdre une grande partie de leur valeur en quelques jours. Ça s'est déjà produit plusieurs fois, y compris pour les plus connues. Et certaines ont disparu complètement. [pédagogue] Deux : il n'y a pas de garantie de l'État. Si la plateforme fait faillite ou se fait pirater, ton argent peut être perdu. En Europe, les plateformes doivent désormais être autorisées : vérifie toujours qu'elle l'est. [sérieux] Trois : les arnaques sont nombreuses. Faux sites, faux conseillers, fausses cryptos lancées juste pour partir avec l'argent. Si on te promet un gain garanti, c'est une arnaque. Toujours. [direct] Quatre : les gains sont imposables en France, et tu dois déclarer tes comptes sur des plateformes à l'étranger. [complice] Si tu décides quand même d'y aller, la règle est simple : uniquement une somme que tu peux perdre entièrement sans que ta vie change. Jamais ton loyer, jamais ton épargne de secours, jamais un crédit. [chaleureux] Envoie ça à quelqu'un qui vient de télécharger une appli de crypto.

**Visuel :** pièce néon « CRYPTO » qui tourne ; écran entier : graphique qui monte puis chute brutalement (rouge) ; coffre sans bouclier « PAS DE GARANTIE » ; plateforme avec badge « AUTORISÉE ? » ; masque souriant derrière « GAIN GARANTI » ; formulaire impôts bleu ; trois objets protégés (maison, tirelire, contrat) derrière une barrière.

**Légende :** Crypto pour débutant : les 4 choses que les vidéos de gains ne disent pas. Envoie à quelqu'un qui débute. #crypto #bitcoin #investir #newfinance

### newfinance#38 — Les frais qui mangent ton épargne

**Format :** 2,5D

**Hook :** 1 % DE FRAIS PAR AN, ÇA A L'AIR RIEN. SUR 20 ANS, REGARDE.

**Voix off**
[intrigué] 1 % de frais par an, ça a l'air de rien. Sur vingt ans, regarde ce que ça fait. [explicatif] Imagine deux personnes qui placent chacune 10 000 euros, avec le même rendement de 4 % par an avant frais. La première paie 0,5 % de frais par an. La deuxième paie 2 %. [calme] Au bout de vingt ans, la première a environ 19 000 euros. La deuxième, environ 14 900. La différence, plus de 4 000 euros, est partie en frais. Pour exactement le même placement. [sérieux] Parce que les frais sont pris chaque année sur tout ton capital, et ils te privent aussi des intérêts que cet argent aurait rapportés. [pédagogue] Les frais se cachent sous plusieurs noms : frais d'entrée, frais de gestion, frais sur versement, frais des supports. Et ils sont rarement écrits en gros. [direct] Avant de signer un placement, quel qu'il soit, demande le total des frais par an, en pourcentage, et le document d'information officiel. Compare au moins deux offres. Ce n'est pas un conseil d'investissement : c'est la question que tout le monde devrait poser. [chaleureux] Enregistre cette vidéo pour le jour où un conseiller te proposera un placement.

**Visuel :** au premier plan, deux plantes néon qui poussent dans deux pots ; la caméra avance sur une frise de 20 ans en couches ; une plante grandit plus haut, l'autre est grignotée par de petites pièces qui s'en échappent chaque année ; compteurs « ≈ 19 000 € » (vert) et « ≈ 14 900 € » (rouge) ; écart « + 4 000 € » en or ; document avec une ligne « FRAIS » surlignée.

**Légende :** Frais de placement : pourquoi 1 % par an peut te coûter des milliers d'euros. Enregistre avant de signer. #epargne #placement #frais #newfinance

### newfinance#39 — Parler d'argent à ses enfants

**Format :** FACE CAMÉRA

**Hook :** TON ENFANT APPRENDRA L'ARGENT. LA QUESTION, C'EST AVEC QUI.

**Voix off**
[posé] Ton enfant va apprendre à gérer l'argent. La seule question, c'est avec qui. Avec toi, ou avec les publicités et les réseaux. [calme] Beaucoup d'adultes n'ont jamais parlé d'argent chez eux. C'était tabou. Et ils ont appris à vingt ans, souvent avec un premier découvert. [pédagogue] Trois idées simples, selon l'âge. Petit : l'argent de poche, même quelques euros, avec une règle claire. Trois boîtes : une pour dépenser, une pour économiser, une pour donner ou partager. Plus grand : laisse-le faire des erreurs avec de petites sommes. Un achat regretté à 10 ans coûte moins cher qu'à 25. Adolescent : montre-lui une vraie facture, un vrai budget du mois. Combien coûte l'électricité, les courses, le téléphone. [complice] Et parle aussi des pièges : les achats dans les jeux, les influenceurs qui montrent des gains, le paiement en plusieurs fois. [sérieux] Le plus puissant, ce n'est pas ce que tu dis. C'est ce qu'il te voit faire : comparer les prix, attendre avant d'acheter, dire non. [direct] Cette semaine, commence par une seule conversation. Cinq minutes. [chaleureux] Envoie ça à un parent.

**Visuel :** petite silhouette néon à côté d'une grande ; écran entier : trois boîtes (« DÉPENSER », « ÉCONOMISER », « DONNER ») avec des pièces qui se répartissent ; ticket de 10 € qui se déchire (petite erreur) ; facture d'électricité posée sur une table ; manette avec pièces qui s'envolent (achats intégrés).

**Légende :** Parler d'argent à ses enfants : 3 idées simples selon l'âge. Envoie à un parent. #parents #education #argent #newfinance

### newfinance#40 — Les comptes d'un proche décédé

**Format :** 2,5D

**Hook :** QUAND UN PROCHE DÉCÈDE, SES COMPTES SONT BLOQUÉS. VOICI CE QUE PEU DE GENS SAVENT.

**Voix off**
[doux, posé] Quand un proche décède, ses comptes bancaires sont bloqués. Et dans la douleur, personne ne pense à ce qui vient ensuite. Voici ce qu'il faut savoir. [explicatif] Dès que la banque apprend le décès, les comptes personnels sont bloqués. Les comptes joints, eux, continuent souvent de fonctionner pour l'autre titulaire, sauf si un héritier s'y oppose. [calme] Il est possible de demander à la banque de payer certaines dépenses depuis le compte bloqué, notamment les frais d'obsèques, dans une certaine limite et sur facture. [sérieux] Autre point important : les frais bancaires liés à la succession sont désormais plafonnés. Ils ne peuvent pas dépasser 1 % des sommes sur les comptes, avec un plafond de 857 euros en 2026. Et dans certains cas, ils peuvent être plus bas. [pédagogue] Et pense aux assurances-vie : il en existe parfois sans que la famille le sache. Une recherche peut être faite auprès d'un organisme officiel. [direct] Si tu traverses ça, ne paie pas des frais bancaires sans vérifier ce plafond, et demande de l'aide à un notaire pour les successions importantes. [chaleureux] Enregistre cette vidéo. Tu ne veux pas en avoir besoin, mais elle peut aider un jour.

**Visuel :** ambiance plus douce, moins de couleurs ; au premier plan, une bougie néon blanche qui s'allume ; la caméra avance lentement vers une banque en couches ; cadenas sur un compte, un second compte (joint) qui reste ouvert ; facture d'obsèques qui passe à travers le cadenas ; plafond « 1 % / 857 € » en or ; dossier « ASSURANCE-VIE » qui sort d'un tiroir.

**Légende :** Décès d'un proche : comptes bloqués, frais d'obsèques et plafond des frais bancaires. Enregistre, elle peut aider un jour. #succession #banque #famille #newfinance

### newfinance#41 — Démission et chômage

**Format :** FACE CAMÉRA

**Hook :** TU DÉMISSIONNES ? EN GÉNÉRAL, PAS DE CHÔMAGE. SAUF DANS CES CAS-LÀ.

**Voix off**
[direct] Tu veux démissionner ? En général, une démission ne donne pas droit au chômage. Mais il existe des exceptions que beaucoup de gens ignorent. [calme] Le principe : l'allocation chômage est faite pour ceux qui perdent leur emploi sans l'avoir choisi. Licenciement, fin de CDD, rupture conventionnelle. [pédagogue] Première exception : la démission dite légitime, dans certaines situations prévues par les règles de l'Assurance chômage, par exemple pour suivre ton conjoint qui déménage pour son travail, ou si ton employeur ne te paie pas ton salaire. Deuxième exception : la démission pour un projet de reconversion ou de création d'entreprise, si ton projet est validé avant de démissionner, et si tu as assez d'ancienneté. [sérieux] Et il y a la rupture conventionnelle : un accord entre toi et ton employeur pour mettre fin au contrat. Ça ouvre droit au chômage, avec une indemnité. Mais il faut que les deux soient d'accord. [direct] Avant de poser ta démission, renseigne-toi auprès de France Travail sur ta situation exacte. Une lettre envoyée trop vite peut te coûter des mois d'allocations. [chaleureux] Envoie ça à quelqu'un qui parle de démissionner.

**Visuel :** lettre néon « DÉMISSION » posée sur un bureau ; porte « CHÔMAGE » qui reste fermée (rouge) ; écran entier : trois portes alternatives qui s'éclairent (cœur/valise pour suivre le conjoint, flèche de reconversion, poignée de main pour la rupture conventionnelle) ; badge bleu « FRANCE TRAVAIL » ; calendrier qui perd des mois (rouge).

**Légende :** Démission et chômage : les exceptions qui donnent droit aux allocations. Envoie à quelqu'un qui veut démissionner. #demission #chomage #travail #newfinance

### newfinance#42 — Ton compte de formation (CPF)

**Format :** 2,5D

**Hook :** TU AS PEUT-ÊTRE DES CENTAINES D'EUROS POUR TE FORMER. ET TU NE LES UTILISES PAS.

**Voix off**
[intrigué] Si tu as travaillé, tu as peut-être des centaines d'euros réservés pour te former. Et tu ne les as jamais utilisés. [explicatif] C'est le compte personnel de formation, le CPF. Chaque année de travail, ton compte se remplit, en euros. Tu peux l'utiliser pour une formation, un permis de conduire, un bilan de compétences, une langue, un certificat professionnel. [calme] L'argent ne se transforme pas en salaire : il sert seulement à payer une formation reconnue. Mais c'est une vraie somme, qui peut changer ta carrière. [sérieux] Depuis 2024, une petite participation est demandée pour chaque formation, sauf exceptions, par exemple si ton employeur finance une partie. [direct] Et attention aux arnaques : des appels ou des messages qui te proposent une formation « gratuite » et te demandent tes identifiants. Ne donne jamais tes codes. Le seul site officiel, c'est moncompteformation point gouv point f-r, ou l'appli officielle. [pédagogue] Ce soir, connecte-toi avec FranceConnect, regarde ton solde, et cherche une formation qui t'aiderait vraiment à gagner plus. [chaleureux] Envoie ça à quelqu'un qui veut changer de métier.

**Visuel :** au premier plan, une jauge néon « CPF » qui se remplit d'une année sur l'autre ; la caméra avance dans un couloir de portes en couches (volant de permis, bulle de langue, diplôme, boussole) ; billet qui ne peut entrer que par la porte « FORMATION » ; téléphone avec appel « FORMATION GRATUITE » barré en rouge ; écran officiel avec solde en or.

**Légende :** CPF : l'argent pour te former que beaucoup n'utilisent jamais, et l'arnaque à éviter. Envoie à quelqu'un qui veut changer de métier. #CPF #formation #reconversion #newfinance

### newfinance#43 — Si je repartais de zéro

**Format :** FACE CAMÉRA

**Hook :** ZÉRO EURO SUR LE COMPTE. VOICI LES 5 CHOSES QUE JE FERAIS, DANS CET ORDRE.

**Voix off**
[direct] Zéro euro sur le compte. Si je repartais de là, voici les cinq choses que je ferais, dans cet ordre. [calme] Un : je regrouperais tous mes prélèvements juste après ma paie, pour savoir exactement ce qui me reste à dépenser. [pédagogue] Deux : je passerais au budget à la semaine. Ce qui reste après les factures, divisé par quatre. Chaque lundi, je repars à zéro. [plus vif] Trois : je vérifierais tout l'argent qui m'est dû et que je ne réclame pas. Les cases de ma déclaration, les remboursements santé, la moitié de mon abonnement transport, l'argent oublié sur Ciclade. [sérieux] Quatre : je mettrais de côté, automatiquement, même 20 euros par mois, sur le meilleur livret auquel j'ai droit. LEP si je suis éligible, Livret Jeune si j'ai moins de 25 ans, sinon Livret A. Avec la règle des quinzaines. [direct] Cinq : je me protégerais. Pas de crédit dont je ne connais pas le TAEG, pas de placement qui promet trop, pas de code SMS donné au téléphone, et jamais mon compte prêté à quelqu'un. [complice] Rien de tout ça ne demande d'être riche. Juste de commencer. [chaleureux] Enregistre cette vidéo, et coche une étape cette semaine.

**Visuel :** compteur « 0 € » en grand ; checklist de 5 étapes qui se coche une par une, chaque étape avec un rappel d'icône des vidéos précédentes (calendrier, 4 blocs semaine, loupe + pièces, tirelire, bouclier) ; écran entier final : les 5 icônes alignées sur le sol avec leurs reflets.

**Légende :** Repartir de zéro avec son argent : les 5 étapes dans le bon ordre. Enregistre et coche une étape cette semaine. #budget #argent #financespersonnelles #newfinance

### newfinance#44 — Lire son relevé bancaire en 5 minutes

**Format :** 2,5D

**Hook :** TON RELEVÉ BANCAIRE TE DIT EXACTEMENT OÙ PART TON ARGENT. IL FAUT JUSTE SAVOIR LE LIRE.

**Voix off**
[intrigué] Ton relevé bancaire te dit exactement où part ton argent. Il faut juste savoir le lire. Cinq minutes, trois couleurs. [explicatif] Prends ton relevé du mois dernier, sur papier ou dans ton appli. Et classe chaque ligne dans une des trois couleurs. [calme] En bleu, le fixe : loyer, électricité, assurance, téléphone, crédit. Ce qui revient chaque mois, au même montant. En vert, le nécessaire variable : courses, transport, santé. Ça change chaque mois, mais tu en as besoin. En rouge, l'évitable : livraisons, achats impulsifs, petites dépenses répétées, frais bancaires, paris. [sérieux] Ensuite, additionne chaque couleur. La plupart des gens sont surpris par le total rouge. Pas parce qu'une dépense est énorme, mais parce que des petites sommes reviennent vingt fois. [direct] Le but n'est pas de supprimer tout le rouge. Le plaisir a sa place. Le but, c'est de choisir. Prends une seule ligne rouge, la plus fréquente, et réduis-la de moitié le mois prochain. [complice] Et regarde aussi les lignes que tu ne reconnais pas : une erreur, une fraude ou un prélèvement inconnu, ça se conteste auprès de ta banque. [chaleureux] Enregistre cette vidéo et fais l'exercice ce week-end.

**Visuel :** au premier plan, un long relevé néon qui se déroule vers la caméra ; la caméra glisse le long du papier, chaque ligne prend sa couleur (bleu, vert, rouge) ; les lignes se détachent et forment trois piles de hauteurs différentes ; la pile rouge composée de nombreuses petites pièces ; une ligne inconnue avec un point d'interrogation qui clignote.

**Légende :** Lire son relevé bancaire : la méthode des 3 couleurs pour voir où part ton argent. Enregistre et fais-le ce week-end. #budget #banque #economiser #newfinance

### newfinance#45 — Les 5 réflexes qui valent plus qu'un placement

**Format :** FACE CAMÉRA

**Hook :** LE MEILLEUR PLACEMENT DE 2027 NE SE TROUVE PAS EN BOURSE.

**Voix off**
[posé, sûr de lui] Le meilleur placement de 2027 ne se trouve pas en Bourse. Il se trouve dans cinq réflexes. [calme] Réflexe un : avant chaque gros achat, attendre. Une nuit, trois jours. Ce qui te fait encore envie après, tu l'achètes sans culpabilité. [pédagogue] Réflexe deux : lire avant de signer. Le TAEG d'un crédit, les frais d'un placement, la durée d'un contrat. Ce qu'on ne lit pas, on le paie. [plus vif] Réflexe trois : réclamer ce qui t'est dû. Les remboursements, les crédits d'impôt, la caution de ton logement, les avantages de ton entreprise. Personne ne viendra te les apporter. [sérieux] Réflexe quatre : douter de tout ce qui est trop beau, trop urgent, trop facile. Rendement garanti, colis bloqué, job où l'on paie pour faire passer de l'argent. [direct] Réflexe cinq : payer ton futur en premier. Même vingt euros par mois, automatiquement, le jour de ta paie. [complice] Aucun de ces réflexes ne coûte un euro. Mais ensemble, ils valent plus que beaucoup de placements. [chaleureux] Merci d'avoir suivi cette série. Envoie-la à quelqu'un que tu veux voir mieux s'en sortir l'année prochaine. Et dis-moi en commentaire quel réflexe tu commences demain.

**Visuel :** « 2027 » en or qui s'allume ; 5 icônes néon qui apparaissent une par une autour du présentateur (sablier, loupe sur contrat, main qui reçoit des pièces, panneau d'alerte, tirelire avec flèche automatique) ; écran entier final : les 5 icônes alignées sur le sol avec reflets, puis fondu au noir.

**Légende :** 5 réflexes d'argent pour 2027 qui ne coûtent rien et valent plus qu'un placement. Envoie à quelqu'un que tu aimes. #argent #2027 #financespersonnelles #newfinance
