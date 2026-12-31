# Série « Cash » — Finance.Gi, 30 vidéos

Commande : `#cash N`. `NN` = N sur 2 chiffres. Cette série remplace New Finance, mise en pause après la vidéo 12. Les règles ci-dessous ont la priorité sur les autres séries Finance.

## Garde-fou : à vérifier AVANT chaque vidéo

Si une réponse est « non », arrête-toi et préviens Giresse avant de produire quoi que ce soit.

1. La vidéo donne-t-elle une idée concrète pour gagner de l'argent (et pas une loi, un impôt ou une démarche) ?
2. Le montant du hook est-il prouvé par un calcul visible dans la vidéo ?
3. La mise en scène est-elle vraiment différente des trois dernières vidéos ?
4. Le hook se comprend-il en une seconde, sans le son ?

## Règles

BUT : chaque vidéo donne UNE idée concrète pour gagner de l'argent. Pas de loi, pas de démarche administrative comme sujet.

STYLE « MUR NOIR » (on garde l'univers sombre, on change le dessin) :
- Fond actuel conservé : presque noir #05070B vers #0B111C, halo bleu nuit, vignette. Jamais de fond coloré.
- Tout est dessiné à la main, en direct : trait blanc cassé façon craie ou marqueur, bords irréguliers, le trait se trace sous nos yeux. Plus d'icônes néon parfaites.
- Chiffres et montants : lettrage graffiti à la bombe, or #F5B731, léger halo, quelques éclaboussures et coulures. Police Permanent Marker ou équivalent libre.
- Couleurs rares, comme avant : or = argent, vert #2ECC71 = validé, rouge #FF4D3D = perte. Deux couleurs maximum par scène, en plus du blanc.
- Dans chaque vidéo, une courbe ou une flèche dorée naît d'un objet de l'histoire (bande, jet d'eau, fil) et monte avec les gains. Jamais une flèche posée là sans raison.
- Le calcul s'écrit à la main, ligne par ligne, puis le résultat est entouré d'un geste rapide.
- Bonhomme bâton conservé, mais dessiné à la craie et plus expressif.
- Un son discret de craie, de marqueur ou de bombe accompagne les tracés, à 20 %.
- Chaque vidéo a son propre décor et sa propre idée visuelle. Ne réutilise pas la même mise en scène d'une vidéo à l'autre.

HOOK :
- Affiché EN ENTIER dès la première demi-seconde, très grand, montant 2 fois plus gros que le reste. Le montant est déjà tagué, on ne l'attend pas.
- La voix commence sans silence. Un objet bouge dès la première image.
- Tout montant du hook doit être expliqué par un calcul visible dans la vidéo, avec la mention « EXEMPLE, AVANT CHARGES » lisible sous le résultat.

SOUS-TITRES : mot à mot, monospace grasse en majuscules, au-dessus des 380 derniers pixels. Jamais les balises entre crochets.
FIN : la dernière question reste écrite 1,5 s. Pas de logo, pas de « abonne-toi ».

## Étapes de `#cash N`

1. Lis le `### cash#N` ci-dessous et passe le garde-fou.
2. Récupère `videos/cash-NN/voix.wav` (ou `.mp3`). Si la voix manque, arrête-toi et dis-le.
3. Timing mot à mot. Garde les pauses demandées (`[pause]`, `[silence]`) à 0,5 s, raccourcis les autres à 0,4 s maximum.
4. Rends `out/cash-NN.mp4` et copie la légende dans `videos/cash-NN/legende.txt`.
5. Vérifie les images à 0 s, 0,5 s, 1 s et 2 s, puis une planche complète. Corrige, commit et push sur `studio-finance`.

Composants à créer avant la première vidéo : `TraitMain`, `TagBombe`, `CourbeOr`, `CalculMain`. Test de 8 s à faire valider : `out/test-cash.mp4`.

## Les 30 scripts

### cash#1 — Les cassettes VHS du grenier

**Pour qui :** 18 à 60 ans, faisable depuis ta chambre

**Chiffres :** prix de départ trouvé en ligne

**Hook :** 2 000 €. AVEC DES CASSETTES QUE PLUS PERSONNE NE PEUT LIRE.

**Voix off**
[froid, posé] Deux mille euros. Avec des cassettes que plus personne ne peut lire. [intrigué] Dans le grenier de tes grands-parents, il y a un carton. Et dedans, il y a de l'argent. [amusé] Non, pas des billets. Des cassettes. Le mariage de 1994. Ton oncle avec des cheveux. [sérieux] Le problème, c'est que ces bandes s'abîment. Et plus personne n'a l'appareil pour les lire. [explicatif] Alors les gens paient. Dans les grandes enseignes, c'est vingt euros la cassette. Vingt. Pour appuyer sur lecture et enregistrer. [complice] Toi, il te faut un magnétoscope d'occasion, un petit boîtier qui se branche à ton ordinateur, et une clé USB. Tu testes d'abord avec les cassettes de ta famille. [calme] Ensuite, tu fais le calcul. Un carton, c'est souvent dix, quinze cassettes. À quinze euros, moins cher que le magasin, ça fait cent cinquante euros le carton. Quatorze cartons, et tu y es, aux deux mille. Et pendant que ça tourne, tu fais autre chose. [malin] Ton avantage ? Les gens n'osent pas envoyer leurs souvenirs par la poste. Toi, tu viens les chercher, et tu les ramènes en main propre. [chaleureux] Commence par un message dans le groupe de ta famille : « Qui a encore des cassettes ? » Tu vas être surpris. [sourire] Et toi, il y a quoi sur la plus vieille cassette de chez toi ?

**Visuel :** Un carton dessiné à la craie s'ouvre, des cassettes en sortent ; une bande magnétique dorée se déroule et devient une courbe qui monte ; sur l'écran d'une vieille télé, un mariage dessiné au trait s'anime ; étiquette « 20 € » taguée à la bombe ; calcul écrit à la main « 10 × 15 € = 150 € » entouré deux fois.

**Légende :** Il y a peut-être 150 € dans le grenier de ta grand-mère 📼 #ideebusiness #argent #vhs #complementderevenu

### cash#2 — L'homme qui aiguise les couteaux

**Pour qui :** 25 à 60 ans, travail de jour

**Chiffres :** prix : hypothèse, à ajuster selon la ville

**Hook :** 2 000 € PAR MOIS. EN AIGUISANT LES COUTEAUX DES AUTRES.

**Voix off**
[froid, posé] Deux mille euros par mois. En aiguisant les couteaux des autres. [observateur] Compte les restaurants dans ta rue. Trois ? Dix ? [malin] Ils ont tous le même problème, et il est dans le tiroir. Des couteaux qui ne coupent plus. [explicatif] Un cuisinier coupe toute la journée. Une mauvaise lame, c'est plus lent, et c'est plus dangereux. Mais il n'a pas le temps d'aiguiser, et le rémouleur du quartier a pris sa retraite il y a vingt ans. [amusé] Le métier a disparu. Pas le problème. [calme] Une affûteuse correcte coûte quelques centaines d'euros. Avant de toucher au couteau d'un chef, tu t'entraînes un mois sur les tiens, et sur ceux des voisins. Gratuitement. [sérieux] Vraiment. Un chef te pardonne un retard. Pas une lame abîmée. [énergique] Ensuite, prenons un prix simple : quatre euros le couteau. Un restaurant, quinze couteaux, soixante euros. Trente-quatre passages dans le mois, soit deux par jour de travail, et tu dépasses les deux mille, avant tes charges. [posé] Et le vrai trésor, c'est que ça s'use. Tu reviens le mois prochain. Et le mois d'après. Tu ne cherches pas dix nouveaux clients par jour, tu gardes les mêmes. [complice] Le meilleur moment pour entrer ? Quinze heures, quand le service est fini. Tu dis juste : « Je vous en fais un gratuit, vous me dites. » [sourire] Tu entrerais dans quel restaurant en premier ?

**Visuel :** Un tiroir géant s'ouvre en perspective, les lames sont tracées à la craie, molles comme des spaghettis ; une meule tourne et projette des étincelles dorées, seules touches de couleur ; plan de rue dessiné vu du ciel, les restaurants s'allument et une flèche dorée les relie ; boucle « MOIS 1, 2, 3 » qui revient toujours aux mêmes portes.

**Légende :** Un métier disparu, un problème toujours là 🔪 Tu oserais entrer dans une cuisine ? #ideebusiness #entrepreneur #argent #metier

### cash#3 — Les chaussures sales des autres

**Pour qui :** 16 à 30 ans, petit budget

**Chiffres :** prix de départ trouvé en ligne

**Hook :** 2 880 € PAR AN. DANS TA SALLE DE BAIN. AVEC UNE BROSSE.

**Voix off**
[froid, posé] Deux mille huit cent quatre-vingts euros par an. Dans ta salle de bain. Avec une brosse. [choqué] Ton pote a payé ses baskets cent quatre-vingts euros. Il va les jeter, pour une semelle jaune. [direct] C'est là que tu arrives. [explicatif] À Paris, un nettoyage de baskets dans une boutique spécialisée, c'est autour de vingt-cinq euros. Enlever le jaune des semelles, une trentaine. [calme] Et le matériel ? Des brosses, un savon adapté, des chiffons, des embauchoirs. Tu commences avec moins de cinquante euros, au-dessus de la baignoire. [amusé] Désolé pour ta mère. [énergique] Faisons simple. Tu demandes quinze euros. Quatre paires le samedi, soixante euros. Deux cent quarante par mois. Sur un an, deux mille huit cent quatre-vingts, avant charges. Ce n'est pas un salaire. C'est ton permis, ton téléphone, ou le début d'autre chose. [malin] Et la pub ne te coûte rien. Tu nettoies une seule chaussure, tu laisses l'autre sale, et tu prends la photo. Personne ne résiste à cette photo. [sérieux] Une règle : entraîne-toi sur de vieilles paires. Le daim, tu n'y touches pas au début. Si tu abîmes une paire rare, tu la rembourses. [complice] Tes premiers clients sont dans ton lycée, ta salle de sport, ton équipe de foot. [sourire] Regarde tes pieds, là, maintenant. Honnêtement, sur dix, tu mets combien ?

**Visuel :** Une basket géante coupée en deux par un trait de craie : à gauche sale et griffonnée, à droite propre et lumineuse ; la brosse efface le gribouillage comme un graffiti qu'on nettoie ; quatre samedis cochés à la main, compteur 240 € ; une photo avant/après collée au mur avec du scotch.

**Légende :** Une chaussure propre, une sale, une photo. C'est toute la pub 👟 #ideebusiness #sneakers #argentdepoche #business

### cash#4 — Le canapé que personne ne veut regarder

**Pour qui :** 20 à 50 ans, service à domicile

**Chiffres :** prix de départ trouvé en ligne

**Hook :** 25 CANAPÉS SALES = 2 000 €.

**Voix off**
[froid, posé] Vingt-cinq canapés sales, deux mille euros. [accusateur, drôle] Prends le tien. Tu manges dessus, le chien dort dessus, ton cousin a renversé un soda dessus en 2022. [pause] Tu l'as lavé quand ? [rire] Voilà. Tout le monde fait cette tête. [explicatif] Et cette tête, c'est un business. À Nantes, un indépendant affiche quatre-vingt-dix-neuf euros pour un canapé droit. Une heure de travail. Un matelas deux places, quatre-vingt-neuf. [calme] La machine s'appelle un injecteur-extracteur. Elle envoie l'eau et le savon, et elle aspire la saleté. Tu peux même en louer une un week-end pour essayer, avant d'acheter. [malin] Et regarde ce qui vend : l'eau qui ressort. Noire. Tu la montres au client dans un bac transparent. [amusé] À ce moment-là, il te demande aussi pour le matelas. [énergique] Démarre à quatre-vingts euros. Vingt-cinq canapés, deux mille. À deux par samedi, c'est trois mois. À deux par jour, c'est deux semaines et demie. Retire ensuite l'essence, le produit et tes charges. [sérieux] Teste toujours un coin caché avant, et refuse le velours fragile tant que tu débutes. [complice] Le premier canapé, c'est le tien. Tu filmes. Le deuxième, c'est celui de ta tante. Le troisième te paie. [sourire] Alors, la vraie réponse : le tien, il date de quand ?

**Visuel :** Canapé dessiné au trait blanc ; un scanner lumineux passe et révèle des petits monstres gribouillés dedans ; l'eau noire remplit un bac et le niveau devient une courbe ; tarif « 99 € » peint au pochoir ; trois canapés en file : LE TIEN, TA TANTE, PAYÉ.

**Légende :** L'eau qui sort de ton canapé va te choquer 🛋️ Il date de quand, le tien ? #ideebusiness #nettoyage #argent #entrepreneur

### cash#5 — La remorque qui travaille le week-end

**Pour qui :** 30 à 65 ans, si tu as un garage ou un jardin

**Chiffres :** prix de départ trouvé en ligne

**Hook :** 2 160 € PAR AN. ET ELLE DORT DANS TON JARDIN.

**Voix off**
[froid, posé] Deux mille cent soixante euros par an. Et elle dort dans ton jardin. [calme, malin] Combien de fois dans ta vie as-tu eu besoin d'une remorque ? Deux fois ? Trois ? [explicatif] C'est exactement pour ça que personne n'en achète. Et que tout le monde en cherche une le samedi matin. Un déménagement, la déchetterie, un meuble trouvé en ligne. [direct] Une remorque simple, d'occasion, ça commence à quelques centaines d'euros. Et ça se loue entre quinze et cinquante euros la journée. [énergique] Prenons trente euros. Six locations par mois, cent quatre-vingts euros. Fois douze, deux mille cent soixante, avant charges et assurance. Si tu l'as payée neuf cents, elle est remboursée en cinq mois. Après, elle travaille pour toi. Enfin, presque. [amusé] Parce qu'elle, au moins, elle ne demande jamais de congés. [sérieux] Le presque est important. Il faut une caution, des photos avant et après, un contrat d'une page, et une assurance qui couvre la location. Appelle ton assureur avant ta première annonce, pas après. [malin] Et le secret, ce n'est pas la remorque. C'est d'être facile. Disponible tôt, réponse en cinq minutes, sangles incluses. Les gens paient pour ne pas galérer. [posé] Quand la première tourne toute seule, tu regardes la deuxième. [sourire] Et chez toi, il y a quoi qui dort et que les voisins cherchent ?

**Visuel :** Une remorque dessinée ronfle dans un jardin (zzz à la craie) ; samedi matin, des voisins au trait arrivent en courant ; calendrier où six cases se remplissent d'or ; courbe qui part sous zéro, coupe la ligne au mois 5 et continue en flèche ; maison vue en coupe avec les objets qui dorment.

**Légende :** Qu'est-ce qui dort chez toi et que tes voisins cherchent ? 🚗 #ideebusiness #revenupassif #argent #location

### cash#6 — Les tombes oubliées

**Pour qui :** 35 à 65 ans, travail calme et utile

**Chiffres :** prix de départ trouvé en ligne

**Hook :** SA TOMBE EST SALE. IL LE SAIT. IL VIT À 600 KM.

**Voix off**
[grave, lent] Sa tombe est sale. Il le sait. Il vit à six cents kilomètres. [doux, sérieux] Ce métier, personne n'ose en parler à table. Et pourtant, il rend un vrai service. [calme] Beaucoup de gens vivent loin de la tombe de leurs parents. Ils n'y vont plus. Ils sont trop loin, ou trop âgés. Et ils y pensent tous les ans, avec un pincement au cœur. [explicatif] Alors ils paient quelqu'un pour s'en occuper. Nettoyer la pierre doucement, enlever les mauvaises herbes, déposer des fleurs, et envoyer une photo. [posé] On trouve des nettoyages à partir de quatre-vingts euros, et même cent quatre-vingts chez certains. [malin] Le matériel, c'est presque rien : de l'eau, des brosses douces, des gants, un savon neutre. Jamais de javel, jamais de nettoyeur haute pression, ça détruit la pierre. [énergique] Imagine dix familles, quatre passages par an, à soixante euros. Deux mille quatre cents euros dans l'année, avant charges, pour quarante visites. [sérieux] Avant de commencer, passe à la mairie demander les règles du cimetière. Et travaille comme si c'était ta propre famille. Ici, ta réputation, c'est tout. [chaleureux] À la fin, tu envoies la photo. Et souvent, la réponse n'est pas « bien reçu ». C'est « merci ». [doux] Tu connais quelqu'un qui vit loin des siens ?

**Visuel :** Style très sobre, craie blanche fine, une seule couleur : l'or d'une fleur ; une carte de France, un long fil relie une maison à une pierre ; la pierre se nettoie trait par trait ; quatre saisons passent au-dessus ; un téléphone reçoit la photo, un seul mot s'écrit à la main : « Merci. » Aucun nom lisible, aucun gag.

**Légende :** Un métier discret qui compte vraiment pour quelqu'un 🌼 #ideebusiness #metier #entrepreneur #famille

### cash#7 — Les poubelles de ta rue

**Pour qui :** 18 à 45 ans, idéal en été

**Chiffres :** prix : hypothèse, à ajuster selon la ville

**Hook :** LA CRASSE DES AUTRES : 2 000 € PAR MOIS.

**Voix off**
[froid, posé] La crasse des autres. Deux mille euros par mois. [dégoûté, drôle] Ouvre ta poubelle en plein mois d'août. Vas-y, respire. [toux] Maintenant, réponds. Tu la laverais toi-même, ou tu donnerais dix euros à quelqu'un ? [malin] Voilà. Tu viens de comprendre tout le business. [explicatif] Les gens ne paient pas toujours pour ce qui est difficile. Ils paient surtout pour ce qu'ils n'ont pas envie de faire. À Verviers, en Belgique, un homme en a fait son entreprise : il lave les conteneurs à domicile. La presse belge en a même parlé. [énergique] Regarde ta rue. Vingt maisons. Si dix disent oui à dix euros, c'est cent euros, sans changer de trottoir. Pour deux mille, il te faut deux cents bacs dans le mois. Vingt rues comme la tienne, avant tes charges. [calme] Tu passes le jour du ramassage, juste après le camion, quand les bacs sont vides. Un nettoyeur haute pression, des gants, un désinfectant. [sérieux] Et l'eau sale, tu la récupères. Tu ne la laisses pas couler dans la rue. C'est ce qui fait la différence entre un voisin utile et un voisin détesté. [malin] Le vrai argent, c'est l'abonnement. Une fois par mois, d'avril à octobre. Le client ne pense plus à toi, il sent juste la différence. [amusé] Ce n'est pas glamour. Ta copine va rire. [pause] Jusqu'à la fin du mois. [sourire] Alors, dix euros ou tu la laves toi-même ?

**Visuel :** Une poubelle dessinée s'ouvre, un nuage vert griffonné envahit l'écran et fait fuir le bonhomme ; vue de dessus de la rue, dix maisons sur vingt s'allument, « + 10 € » taggé sur chaque porte ; jet d'eau qui efface la saleté comme une gomme ; courbe d'avril à octobre dessinée au marqueur.

**Légende :** 10 € ou tu la laves toi-même ? 🗑️ Réponds honnêtement. #ideebusiness #argent #business #complementderevenu

### cash#8 — Le meuble en kit et la vis en trop

**Pour qui :** 18 à 50 ans, soirs et week-ends

**Chiffres :** prix de départ trouvé en ligne

**Hook :** 46 MEUBLES EN KIT = 2 000 €.

**Voix off**
[froid, posé] Quarante-six meubles en kit. Deux mille euros. [stressé, drôle] Il est vingt-deux heures. L'armoire penche. Il reste trois vis, et le couple d'à côté ne se parle plus. [rire] Ce soir, ces gens paieraient n'importe qui. [direct] Autant que ce soit toi. [explicatif] Une petite intervention de bricolage à domicile, c'est environ quarante-quatre euros en moyenne cette année. Monter un meuble, fixer une étagère, poser une lampe. [calme] Le matériel, tu l'as peut-être déjà : une visseuse, un niveau, un maillet, un jeu d'embouts. [malin] Et tu as un avantage énorme. La première armoire te prend trois heures. La dixième, quarante-cinq minutes. Le prix, lui, ne baisse pas. Tu n'es pas payé à l'heure, tu es payé à la dispute évitée. [énergique] Deux meubles le samedi, un le dimanche, ça fait cent trente-deux euros le week-end. En quatre mois, tu passes les deux mille, avant tes charges. [complice] Où trouver les clients ? Là où les gens emménagent. Le panneau de l'immeuble neuf, le groupe du quartier, la résidence étudiante en septembre. [sérieux] Fixe toujours les meubles hauts au mur, et laisse l'électricité à un électricien. [sourire] Et avant de partir, tu ramasses les cartons. C'est ça qu'ils vont raconter aux voisins. [amusé] Dis-moi, c'était quoi, ton pire meuble ?

**Visuel :** Armoire de travers dessinée en gribouillis, trois vis qui roulent, deux bonshommes dos à dos avec un nuage noir ; notice de montage absurde qui se déplie à l'infini ; chrono qui passe de 3 h à 45 min pendant que « 44 € » reste gravé au mur ; l'armoire se redresse, le nuage s'efface.

**Légende :** Payé à la dispute évitée 🔩 C'était quoi, ton pire meuble à monter ? #ideebusiness #bricolage #argent #humour

### cash#9 — Le téléphone de mamie

**Pour qui :** 18 à 65 ans, il suffit de patience

**Chiffres :** prix : hypothèse, à ajuster selon la ville

**Hook :** ARRÊTE D'AIDER GRATUITEMENT. ÇA VAUT 30 € DE L'HEURE.

**Voix off**
[ferme] Arrête d'aider gratuitement. Ça vaut trente euros de l'heure. [tendre, amusé] « Allô ? L'internet est tombé. » [rire] Tu as déjà eu cet appel. Tu as répondu en deux minutes, en soupirant. Gratuitement. [direct] Et si ce soupir valait de l'argent ? [explicatif] Prendre un rendez-vous médical, envoyer une photo, reconnaître un faux message. Pour toi, c'est rien. Pour quelqu'un de soixante-quinze ans, c'est ce qui l'empêche de se débrouiller seul. [calme] Et les enfants, eux, sont loin, ou ils n'ont pas la patience. [énergique] Une heure, trente euros. Et si tu te déclares en service à la personne, ton client peut récupérer la moitié en crédit d'impôt. Pour lui, c'est quinze euros. [malin] Quatre personnes par semaine, une heure chacune : cent vingt euros la semaine, avant tes charges. Tu n'as rien acheté. Ton stock, c'est ce que tu sais déjà. [sérieux] Deux règles en or. Tu ne notes jamais ses mots de passe, et tu ne touches jamais à sa banque à sa place. La confiance, c'est ton seul capital. [complice] Va voir la bibliothèque, le club du quartier, la pharmacie. Laisse un papier. Oui, un vrai papier. Écrit gros. [chaleureux] Et tu vas découvrir un truc : la moitié du temps, ils te gardent pour le café. [sourire] La dernière fois qu'on t'a appelé pour ça, c'était pour quoi ?

**Visuel :** Bulle de téléphone « L'INTERNET EST TOMBÉ » qui s'écrase au sol ; une icône d'appli grossit jusqu'à devenir une montagne pour un petit bonhomme à canne, une corde dorée descend ; 30 € se plie en deux et devient 15 € ; annonce en papier avec languettes à arracher, elles partent une par une ; tasse de café fumante à la craie.

**Légende :** « Allô, l'internet est tombé » 📱 La dernière fois, c'était pour quoi ? #ideebusiness #seniors #argent #entraide

### cash#10 — Les vitrines vides

**Pour qui :** 16 à 40 ans, si tu sais dessiner ou écrire joliment

**Chiffres :** prix : hypothèse, à ajuster selon la ville

**Hook :** 30 € DE FEUTRES. 4 000 € PAR AN.

**Voix off**
[froid, posé] Trente euros de feutres. Quatre mille euros par an. [observateur] La prochaine fois que tu marches en ville, regarde les vitrines. Une feuille A4 scotchée. « Soldes ». De travers. [amusé] Ce commerçant paie un loyer énorme pour cet emplacement. Et sa pub ressemble à un avis de coupure d'eau. [direct] Toi, tu as des feutres pour vitre. Une trentaine d'euros, ça part avec un chiffon humide. [explicatif] Tu dessines une grande lettre, une tasse qui fume, un prix bien visible. En deux heures, la vitrine attire l'œil depuis le trottoir d'en face. [calme] Demande quatre-vingts euros pour commencer. Le commerçant compare avec une enseigne imprimée, et tu lui coûtes bien moins. [malin] Et surtout, une vitrine, ça change. Janvier, les soldes. Février, les amoureux. Puis Pâques, l'été, la rentrée, Noël. Un seul client peut te rappeler cinq ou six fois par an. [énergique] Dix commerces, cinq passages, quatre-vingts euros : quatre mille euros dans l'année, avant charges. Avec des feutres. [sérieux] Tu dessines mal ? Alors écris bien. Une belle écriture suffit pour un menu. Entraîne-toi sur la fenêtre de ta chambre. [complice] Et ta pub se fait toute seule : tu travailles dans la rue, devant tout le monde. Signe en bas, petit, avec ton numéro. [sourire] Quel commerce, près de chez toi, a la pire vitrine ? Ne donne pas son nom. Enfin... si, donne.

**Visuel :** C'est la vidéo la plus graffiti : tout est peint en direct sur une vitre ; feuille « SOLDES » de travers, puis un lettrage géant la recouvre à la bombe ; la caméra glisse le long de la rue, les vitrines s'allument une par une ; roue des saisons ; « 10 × 5 × 80 € = 4 000 € » peint en gros, coulures dorées.

**Légende :** 30 € de feutres et toute la rue devient ton client 🎨 #ideebusiness #dessin #graffiti #entrepreneur

### cash#11 — Le ménage entre deux Airbnb

**Pour qui :** 20 à 55 ans, en journée

**Chiffres :** prix de départ trouvé en ligne

**Hook :** 45 LITS REFAITS = 2 025 € PAR MOIS.

**Voix off**
[froid, posé] Quarante-cinq lits refaits. Deux mille vingt-cinq euros par mois. [tendu] Il est onze heures. Le voyageur part. Le suivant arrive à quinze heures. Et le propriétaire habite à trois cents kilomètres. [amusé] À ce moment-là, il ne cherche pas une femme de ménage. Il cherche un héros. [explicatif] En 2026, un ménage de studio entre deux locations se facture entre trente-cinq et cinquante euros. Prends quarante-cinq. Une quinzaine de passages par mois, et tu dépasses les six cents euros. Quarante-cinq passages, et tu dépasses les deux mille, avant tes charges. [malin] Ce qu'il paie vraiment, ce n'est pas la poussière. C'est la photo que tu envoies à quatorze heures : lit fait, serviettes pliées, tout est prêt. Il respire. [calme] Pour commencer, ouvre une plateforme de location, regarde ta ville, et note les logements qui ont des avis du genre « pas très propre ». [sérieux] Ceux-là ont un problème, et ils le savent. Écris-leur un message court : « Je peux le faire dès samedi, et je vous envoie les photos. » [posé] Reste dans un seul quartier. Le temps perdu en transport, personne ne te le paie. [sourire] À ton avis, il y a combien de logements comme ça, à dix minutes de chez toi ?

**Visuel :** Une horloge géante dont l'aiguille est un balai ; à 11 h une valise sort, à 15 h une autre arrive ; le lit se fait trait par trait ; le drap qu'on secoue devient la courbe dorée ; à 14 h, un téléphone reçoit la photo et le propriétaire dessiné s'effondre de soulagement ; carte d'un seul quartier entouré.

**Légende :** 11 h il part, 15 h l'autre arrive. Et toi, tu factures 🛏️ #ideebusiness #airbnb #argent #complementderevenu

### cash#12 — Garder les animaux

**Pour qui :** 18 à 70 ans, si tu aimes les bêtes

**Chiffres :** prix de départ trouvé en ligne

**Hook :** ILS PARTENT AUX MALDIVES. ET ILS TE PAIENT POUR DORMIR AVEC LEUR CHIEN.

**Voix off**
[incrédule] Ils partent aux Maldives. Et ils te paient pour dormir avec leur chien. [rire] Relis la phrase, elle est vraie. [explicatif] Garder un chien, c'est souvent entre vingt et trente euros par jour. Un chien, deux semaines d'août à vingt-cinq euros, trois cent cinquante euros. Pour des promenades et des poils sur ton pantalon. [malin] Pourquoi ils paient ? Parce que le chenil les fait culpabiliser. Et que la belle-sœur a dit non. Encore. [calme] Toi, tu n'es pas moins cher. Tu es rassurant. Une photo par jour, le soir. Le chien sur le canapé, avec une légende idiote. Ils vont la montrer à tout l'hôtel. [énergique] Deux chiens en même temps pendant les vacances, cinquante euros par jour. Sur les deux mois d'été, à moitié remplis, mille cinq cents euros, avant charges. [sérieux] C'est un vrai métier, donc fais-le proprement. Pour garder régulièrement, il y a une formation courte à passer. Et avant chaque garde, tu demandes le vétérinaire, les allergies, et ce qui lui fait peur. [chaleureux] Commence par les voisins, un week-end, pour voir si tu aimes ça à six heures du matin sous la pluie. [amusé] Parce que lui, il aime ça. [sourire] Dis-moi, chien ou chat ? Choisis ton camp.

**Visuel :** Avion dessiné qui s'envole, laisse dorée accrochée au chien resté au sol, la laisse se tend et devient la courbe ; chien au trait qui prend de plus en plus de place dans le lit ; pellicule de photos quotidiennes avec légendes griffonnées ; calendrier d'été où une case sur deux se remplit ; fin en écran partagé chien contre chat.

**Légende :** Chien ou chat ? Choisis ton camp 🐶🐱 #ideebusiness #petsitter #chien #argent

### cash#13 — Le photobooth

**Pour qui :** 22 à 50 ans, week-ends

**Chiffres :** prix de départ trouvé en ligne

**Hook :** 8 SOIRÉES. 2 000 €. ET C'EST UNE BOÎTE QUI TRAVAILLE.

**Voix off**
[froid, posé] Huit soirées. Deux mille euros. Et c'est une boîte qui travaille. [amusé] Tu l'as déjà vue. Le tonton avec une moustache en carton, la mariée avec des lunettes énormes. Le photobooth. [explicatif] Pour un anniversaire, la location tourne entre deux cents et cinq cents euros. Prends deux cent cinquante. Huit soirées, deux mille euros. [malin] Et ce n'est pas huit par semaine. C'est huit en tout. Deux par mois, et en quatre mois tu y es. [calme] Le matériel, c'est un écran ou une tablette, un appareil photo, une bonne lumière, une petite imprimante et une caisse solide. Compte plusieurs centaines d'euros, parfois plus de mille. Donc n'achète pas tout de suite. [sérieux] Vraiment. Loue-en un pour la fête d'un cousin, regarde ce qui plante, et décide après. [amusé] Parce que ça va planter. L'imprimante, toujours l'imprimante. Alors tu emportes du papier en double et un plan B. [énergique] Et chaque photo imprimée porte ton nom, en petit, en bas. Cent invités repartent avec ta pub dans la poche, et ils la collent sur leur frigo. [posé] Appelle deux salles des fêtes et un DJ. Eux savent qui se marie avant tout le monde. [sourire] La pire photo de toi à une fête, c'était quand ?

**Visuel :** Une boîte dessinée éternue des bandes de photos ; quatre cases comme un vrai ticket de photobooth, avec moustaches et lunettes griffonnées qui changent ; la bande de papier dorée sort de la machine et monte comme une courbe ; imprimante qui boude puis plan B ; frigo couvert de photos avec le petit nom entouré.

**Légende :** 100 invités repartent avec ta pub dans la poche 📸 #ideebusiness #photobooth #mariage #argent

### cash#14 — Le livre de mamie

**Pour qui :** 25 à 70 ans, si tu aimes écouter

**Chiffres :** prix de départ trouvé en ligne

**Hook :** QUAND ELLE PARTIRA, TOUTE SON HISTOIRE PARTIRA AVEC ELLE.

**Voix off**
[grave, lent] Quand elle partira, toute son histoire partira avec elle. [silence] Comment elle a rencontré ton grand-père. Ce qu'elle a mangé le jour où elle n'avait rien. Ce qu'elle n'a jamais osé dire. [doux] Tout le monde se dit : « Un jour, je l'enregistrerai. » Et un jour, c'est trop tard. [explicatif] Il existe un métier pour ça. Biographe familial. Tu poses un téléphone sur la table, tu poses des questions, et tu écoutes. Vraiment. Puis tu en fais un petit livre. [calme] Certains professionnels demandent mille à mille deux cents euros pour un petit livre, et bien plus pour un grand. [posé] Toi, tu débutes. Alors tu commences à quatre cents. Cinq familles, deux mille euros, avant charges et impression. Mais ce sont de vraies heures de travail, n'imagine pas finir ça en un week-end. [malin] Les bonnes questions ne sont pas « raconte-moi ta vie ». C'est : « Ça sentait quoi, dans ta cuisine, quand tu avais dix ans ? » [ému] Là, elle va s'arrêter. Et elle va te raconter ce que personne ne sait. [sérieux] Fais lire le texte avant d'imprimer. C'est son histoire, pas la tienne. [chaleureux] Et ton premier livre, tu l'offres. À ta famille. [doux] Si tu pouvais lui poser une seule question ce soir, ce serait laquelle ?

**Visuel :** Style sobre et tendre, craie blanche, une seule couleur or ; une vieille femme dessinée de profil, sa voix sort en fil doré et devient l'écriture d'un livre ; les souvenirs s'animent dans la vapeur d'une casserole ; les traits s'effacent doucement, puis le livre les rattrape ; dernière image : une chaise, un téléphone posé, une question.

**Légende :** Si tu pouvais lui poser une seule question ce soir ? 🤍 #ideebusiness #famille #grandsparents #souvenirs

### cash#15 — Les vitres des commerçants

**Pour qui :** 18 à 55 ans, tôt le matin

**Chiffres :** prix de départ trouvé en ligne

**Hook :** 15 € POUR 10 MINUTES. ET DEMAIN, C'EST DÉJÀ RESALE.

**Voix off**
[satisfait] Quinze euros pour dix minutes. Et demain, c'est déjà resale. [amusé] C'est le seul travail où la pluie est ton associée. [explicatif] Une vitrine de magasin, c'est entre quinze et trente euros le passage. Des doigts d'enfants, des traces de scotch, la buée, la poussière du bus. Le commerçant le voit. Il n'a juste pas envie de sortir avec un seau à sept heures du matin. [direct] Toi, si. [calme] Le matériel : un seau, un mouilleur, une raclette, un chiffon, un peu de liquide. Moins de cinquante euros pour commencer. Et une semaine d'entraînement chez toi, parce que les traces, au début, tu vas en faire. [énergique] Maintenant, regarde la rue. Trente-quatre commerces, une fois par semaine, à quinze euros. Ça fait cinq cent dix euros la semaine. Plus de deux mille par mois, avant tes charges. [sérieux] Tu n'auras pas trente-quatre clients lundi. Tu en auras deux. Puis leurs voisins, parce que ta vitrine propre rend celle d'à côté encore plus sale. [malin] C'est ça, ta meilleure publicité. [posé] Reste au rez-de-chaussée. En hauteur, c'est un autre métier, avec un autre matériel. [complice] Et passe toujours le même jour, à la même heure. On n'annule pas quelqu'un qu'on attend. [sourire] Le magasin le plus sale de ta rue, c'est lequel ?

**Visuel :** Écran entier couvert de traces griffonnées ; une raclette passe et révèle l'image nette derrière ; à chaque passage, « 15 € » apparaît dans la partie propre ; la goutte dorée qui coule remonte et devient la courbe ; rue en perspective, une vitrine propre rend les voisines honteuses ; petit nuage de pluie qui serre la main du bonhomme.

**Légende :** Le seul métier où la pluie est ton associée 🌧️ #ideebusiness #nettoyage #argent #entrepreneur

### cash#16 — Les trottinettes crevées

**Pour qui :** 17 à 45 ans, si tu es bricoleur

**Chiffres :** prix de départ trouvé en ligne

**Hook :** 700 € DANS LE COULOIR. MORTE POUR UN TROU D'UN MILLIMÈTRE.

**Voix off**
[désolé, drôle] Sept cents euros dans le couloir. Morte. Pour un trou d'un millimètre. [direct] Regarde dans les halls d'immeuble. Des trottinettes électriques qui attendent, pneu à plat, depuis trois mois. [explicatif] Leur propriétaire a regardé une vidéo, il a cassé deux démonte-pneus, il a juré, et il reprend le bus. [rire] Il paierait pour ne plus jamais voir ce pneu. [calme] Dans une grande enseigne, changer une chambre à air de trottinette, c'est trente à trente-cinq euros de main-d'œuvre, sans la pièce. Et il faut l'y porter. Quinze kilos. Dans le métro. [malin] Toi, tu descends dans le hall. Trente euros, sur place, dans l'heure. [énergique] Deux par soir, cinq soirs, trois cents euros la semaine, avant pièces et charges. Mais sois honnête avec toi : la première va te prendre deux heures et un doigt. La vingtième, vingt minutes. [sérieux] Une limite, et elle n'est pas négociable. Les pneus, les freins, les vis, oui. La batterie, non. Une batterie au lithium qu'on ouvre mal, ça prend feu. Tu l'envoies chez un spécialiste. [complice] Ta pub ? Une affiche dans le hall, à côté de la trottinette morte. « Je répare. Ce soir. » [sourire] Il y en a combien qui dorment dans ton immeuble ?

**Visuel :** Trottinette dessinée allongée comme un malade, moniteur cardiaque plat ; le pneu se regonfle et la ligne plate du moniteur devient la courbe dorée ; file d'attente dans le hall comme aux urgences ; chrono 2 h, puis 20 min ; batterie entourée d'un cercle rouge avec une flamme ; affiche « JE RÉPARE. CE SOIR. » taguée.

**Légende :** Combien de trottinettes mortes dans ton immeuble ? 🛴 #ideebusiness #trottinette #bricolage #argent

### cash#17 — Les meubles sur le trottoir

**Pour qui :** 20 à 60 ans, si tu aimes bricoler

**Chiffres :** prix : hypothèse, à ajuster selon la ville

**Hook :** ILS L'ONT MIS SUR LE TROTTOIR. IL L'A REVENDU 120 €.

**Voix off**
[observateur] Ils l'ont mis sur le trottoir. Quelqu'un l'a revendu cent vingt euros. [malin] La commode de la tante. Vernis orange, poignées dorées, une jambe un peu triste. Personne n'en veut. En photo. [explicatif] Mais dessous, c'est souvent du bois massif. Et le bois massif, dans un magasin, on ne le paie pas cent vingt euros. [calme] Alors tu ponces. Tu passes deux couches d'une couleur mate. Tu changes les poignées. Une trentaine d'euros de fournitures, un samedi de travail. [énergique] Si tu l'as eue gratuitement et que tu la vends cent vingt, il te reste quatre-vingt-dix euros. Fais-en deux par week-end, ça fait autour de sept cents euros par mois, avant charges. [sérieux] Et là, je te préviens, parce qu'on ne le dit jamais : le piège, ce n'est pas la peinture. C'est la place. Trois meubles dans le salon, et c'est toi qu'on va mettre sur le trottoir. [rire] Donc un seul à la fois. Tu vends, puis tu en prends un autre. [malin] Et ce qui fait le prix, c'est la photo. Une plante, un mur blanc, la lumière du matin. Le même meuble, deux prix différents. [posé] Regarde aussi s'il y a des petits trous. Si ça ressemble à des vers, tu le laisses où il est. [sourire] Le meuble le plus moche de ta famille, il est chez qui ?

**Visuel :** Commode triste dessinée sur un trottoir sous la pluie, avec des larmes ; le ponçage efface les gribouillis, la couleur arrive en un seul geste de bombe ; une poignée dorée se détache, roule et trace la courbe ; salon qui se remplit de meubles jusqu'à expulser le bonhomme ; même meuble, deux photos, deux prix.

**Légende :** Le meuble le plus moche de ta famille, il est chez qui ? 🪑 #ideebusiness #upcycling #secondemain #argent

### cash#18 — Le montage vidéo sans montrer ta tête

**Pour qui :** 16 à 40 ans, depuis un ordinateur

**Chiffres :** prix : hypothèse, à ajuster selon la ville

**Hook :** 4 CLIENTS. 2 000 € PAR MOIS. ET PERSONNE NE VERRA JAMAIS TA TÊTE.

**Voix off**
[froid, posé] Quatre clients. Deux mille euros par mois. Et personne ne verra jamais ta tête. [explicatif] Ouvre le compte de ta salle de sport. Trois vidéos en six mois. La dernière est floue. [amusé] Le patron sait soulever cent vingt kilos. Il ne sait pas couper un silence. [direct] Voilà ton client. [calme] Lui, il filme avec son téléphone, dix minutes, n'importe comment. Toi, tu en tires huit vidéos courtes, avec un bon début, des sous-titres propres, et les hésitations en moins. [énergique] Un forfait à cinq cents euros par mois, c'est une hypothèse raisonnable pour un travail régulier. Quatre clients, deux mille. [sérieux] Mais tu ne commences pas à cinq cents. Tu commences par une vidéo gratuite, faite avec ses anciennes images, sans qu'il demande rien. Tu l'envoies avec une seule phrase : « Voilà ce que ça pourrait donner. » [malin] Neuf ne répondront pas. Le dixième va te demander ton prix. [posé] Et choisis un seul métier au départ. Les coachs, ou les restaurants, ou les agents immobiliers. Au troisième, tu connais déjà leurs clients mieux qu'eux. [complice] Les logiciels gratuits suffisent largement. Ce qui se paie, ce n'est pas le logiciel, c'est de savoir où couper. [sourire] Quel compte près de chez toi mérite d'être sauvé en premier ?

**Visuel :** Bonhomme bâton avec un sac en papier sur la tête ; une bande de film dessinée pleine de « euh… » que des ciseaux font tomber ; les chutes s'empilent, la bande propre devient dorée et monte ; coach dessiné en train de porter son propre téléphone trop lourd ; dix messages envoyés, neuf restent gris, un s'allume.

**Légende :** Neuf ne répondront pas. Le dixième va demander ton prix ✂️ #ideebusiness #montagevideo #freelance #argent

### cash#19 — La panière de linge

**Pour qui :** 25 à 65 ans, depuis chez toi

**Chiffres :** prix de départ trouvé en ligne

**Hook :** 20 € DE L'HEURE. DEVANT TA SÉRIE.

**Voix off**
[détendu] Vingt euros de l'heure. Devant ta série. [amusé] Non, ce n'est pas une arnaque. C'est un fer à repasser. [explicatif] Pense à tous les gens qui portent une chemise au travail. Maintenant pense à la montagne sur la chaise de leur chambre. Celle qu'ils contournent depuis dimanche. [rire] On a tous cette chaise. [calme] Le repassage se facture souvent entre quinze et vingt-cinq euros de l'heure. Prends vingt. Dix heures par semaine, deux cents euros. Sur un mois, plus de huit cents, avant tes charges et l'électricité. [malin] Et tu peux faire mieux que l'heure : le prix à la panière. Le client sait ce qu'il paie, et toi, quand tu deviens rapide, tu gagnes plus sans travailler plus. [direct] Ton vrai service, c'est le trajet. Tu passes prendre la panière le mardi soir, tu la ramènes le jeudi, sur cintres. Le vendredi matin, il ouvre son placard, et il se prend pour un ministre. [sérieux] Lis les étiquettes. Une chemise en soie brûlée, ça coûte dix panières. Au moindre doute, tu demandes. [posé] Commence dans ton immeuble. Une affiche dans l'ascenseur, avec un petit dessin de la chaise. Tout le monde comprendra. [sourire] Sois honnête : elle est à combien de centimètres, ta montagne ?

**Visuel :** Une chaise dessinée ensevelie sous une montagne de linge avec un drapeau au sommet et un petit alpiniste ; un fer glisse et transforme les gribouillis froissés en lignes droites ; la vapeur dorée monte et forme la courbe ; bonhomme en chemise parfaite salué comme un ministre ; règle graduée le long de la montagne pour la question finale.

**Légende :** Elle est à combien de centimètres, ta montagne de linge ? 👔 #ideebusiness #repassage #argent #travailadomicile

### cash#20 — Le jardin de monsieur Robert

**Pour qui :** 18 à 60 ans, du printemps à l'automne

**Chiffres :** prix de départ trouvé en ligne

**Hook :** IL A 78 ANS, UNE PELOUSE, ET PLUS PERSONNE POUR L'AIDER.

**Voix off**
[doux] Il a soixante-dix-huit ans, une pelouse, et plus personne pour l'aider. [calme] Avant, il le faisait lui-même, tous les samedis. Maintenant il regarde l'herbe monter par la fenêtre. Et ça l'énerve plus que son genou. [explicatif] Un jardinier indépendant prend souvent entre vingt et trente-cinq euros de l'heure. Tondre, ramasser, tailler une petite haie. [malin] Et si tu te déclares en service à la personne, ton client peut récupérer la moitié en crédit d'impôt. Trente euros lui reviennent à quinze. [énergique] Une rue pavillonnaire, dix jardins, deux heures chacun, deux fois par mois. À vingt-cinq euros, ça fait mille euros par mois à la belle saison, avant tes charges. [amusé] Et tu n'as même pas besoin d'acheter une tondeuse. Monsieur Robert en a une. Il en est très fier. Il va te l'expliquer. Longtemps. [sérieux] Dis aussi la vérité sur l'hiver : de novembre à mars, ça se calme. Alors tu proposes les feuilles, le nettoyage de la terrasse, les petits rangements. [complice] Le premier samedi, tu passes à pied dans la rue, et tu cherches l'herbe haute. Tu sonnes. Tu dis ton prénom et ton prix. [chaleureux] Et tu acceptes le sirop. Le sirop, c'est le contrat. [sourire] Tu as un monsieur Robert dans ta rue, toi aussi ?

**Visuel :** Fenêtre dessinée, un vieux monsieur regarde l'herbe qui grandit jusqu'à cacher l'écran ; la tondeuse trace une bande propre qui dévoile « 25 €/h » ; une brindille dorée pousse et devient la courbe, ralentit en hiver puis repart ; mode d'emploi de la tondeuse interminable ; verre de sirop avec une signature au bas, comme un contrat.

**Légende :** Le sirop, c'est le contrat 🌿 Tu as un monsieur Robert dans ta rue ? #ideebusiness #jardinage #argent #entraide

### cash#21 — Le garage où la voiture ne rentre plus

**Pour qui :** 25 à 60 ans, si tu es organisé

**Chiffres :** prix : hypothèse, à ajuster selon la ville

**Hook :** SA VOITURE DORT DEHORS. SES CARTONS DORMENT AU CHAUD.

**Voix off**
[ironique] Sa voiture à vingt mille euros dort dehors. Ses cartons de 2009 dorment au chaud. [rire] Voilà l'état de la plupart des garages. [explicatif] Les gens ne manquent pas de place. Ils manquent de courage. Ouvrir la porte, voir la montagne, refermer la porte. [direct] Toi, tu vends du courage. À la journée. [calme] Tu arrives le samedi à neuf heures. Tout sort sur l'allée. Quatre tas : on garde, on vend, on donne, on jette. À dix-sept heures, la voiture rentre. Tu prends la photo. [énergique] Prenons deux cents euros la journée. Dix garages, deux mille euros, avant charges. Et sur ce qui se vend, tu peux proposer de t'en occuper contre un pourcentage, écrit à l'avance. [malin] Le secret, c'est une seule question. Pas « tu veux garder ça ? ». Là, il garde tout. Tu demandes : « Si tu devais le racheter aujourd'hui, tu paierais combien ? » [amusé] Un euro ? Direct dans le tas « on donne ». [sérieux] Une règle : tu ne jettes jamais rien sans son accord. Pour toi, c'est une boîte rouillée. Pour lui, c'est peut-être son père. [complice] Ton premier garage, c'est celui de tes parents. Tu verras, tu vas retrouver ton vélo. [sourire] Dans le garage de ta famille, le truc le plus inutile, c'est quoi ?

**Visuel :** Garage en coupe dessiné, tellement plein que la porte gonfle comme un ventre ; la porte explose et tout vole en ordre dans quatre cercles tracés au sol ; une voiture frigorifiée rentre enfin et soupire ; la corde qui tirait les cartons devient la courbe dorée ; question « TU LE RACHÈTERAIS COMBIEN ? » taguée sur le mur.

**Légende :** Le truc le plus inutile du garage de tes parents, c'est quoi ? 📦 #ideebusiness #rangement #argent #desencombrement

### cash#22 — La poussette des touristes

**Pour qui :** 28 à 60 ans, en ville touristique

**Chiffres :** prix : hypothèse, à ajuster selon la ville

**Hook :** ILS ONT PRIS L'AVION AVEC LE BÉBÉ. PAS AVEC LA POUSSETTE.

**Voix off**
[essoufflé, drôle] Ils ont pris l'avion avec le bébé. Pas avec la poussette. [amusé] Donc le papa porte treize kilos en plein soleil, devant un monument qu'il ne regarde même plus. [direct] Cet homme paierait n'importe quel prix. Sois raisonnable. [explicatif] Tu as une poussette pliée dans ta cave ? Un lit parapluie, une chaise haute, un siège auto ? Ça t'a coûté une fortune, et ça ne sert plus. [malin] À dix euros la journée, une poussette louée quinze jours dans le mois, c'est cent cinquante euros. Un lit parapluie, pareil. Quatre objets qui tournent, autour de six cents euros par mois en saison, avant tes charges. [calme] Et ton client, il est facile à trouver. Tu vas voir les hôtes qui louent leur appartement. Tu leur dis : « Vos familles peuvent réserver un lit bébé chez moi, je le livre. » Eux y gagnent un meilleur avis. Toi, un client par semaine. [sérieux] La sécurité passe avant tout. Matériel complet, propre, en bon état, et désinfecté entre deux familles. Le siège auto, si tu ne connais pas son histoire ou s'il a eu un choc, tu ne le loues pas. [posé] Une caution, une photo avant, une photo après. [chaleureux] Et tu glisses un petit papier avec les parcs du quartier. C'est ça qu'ils raconteront. [sourire] Qu'est-ce que tu as acheté pour bébé qui a servi trois fois ?

**Visuel :** Avion en papier dessiné, bébé dedans, poussette oubliée sur la piste ; père au trait qui fond au soleil, bébé tout frais ; cave ouverte, les objets pliés se déplient et partent en roulant ; la roue de la poussette laisse une trace dorée qui monte en pente ; tampon « PROPRE » sur chaque objet ; petit plan des parcs dessiné comme par un enfant.

**Légende :** Acheté 300 €, servi trois fois. C'est quoi, chez toi ? 👶 #ideebusiness #parents #location #argent

### cash#23 — Le meilleur artisan est invisible

**Pour qui :** 18 à 45 ans, avec un téléphone

**Chiffres :** prix : hypothèse, à ajuster selon la ville

**Hook :** LE MEILLEUR PLOMBIER DE TA VILLE PERD DES CLIENTS CHAQUE JOUR. IL NE LE SAIT PAS.

**Voix off**
[mystérieux] Le meilleur plombier de ta ville perd des clients chaque jour. Et il ne le sait pas. [explicatif] Cherche-le sur ton téléphone. Pas d'horaires. Pas de photo. Un numéro qui ne marche plus. Et un avis de 2019 auquel personne n'a répondu. [amusé] Pendant ce temps, son concurrent, moins bon, a quarante photos et un sourire. [direct] Devine qui on appelle. [calme] Créer sa fiche d'établissement est gratuit. Mais lui, il est sous un évier. Il n'a pas le temps, et il a un peu honte de demander. [malin] Tu arrives. Une heure avec lui. Dix belles photos de son travail, les bons horaires, le bon numéro, une description claire. Et une petite carte à donner aux clients contents, pour qu'ils laissent un avis. [énergique] À cent cinquante euros la mise en place, quatorze artisans, deux mille cent euros, avant tes charges. Puis trente euros par mois pour ceux qui veulent que tu t'en occupes. [sérieux] Jamais de faux avis. Jamais. C'est interdit, et ça finit par se voir. Et la fiche reste à son nom, pas au tien. [complice] Pour vendre, tu ne parles pas d'internet. Tu lui montres ton écran, et tu dis : « Regardez ce que voit votre prochain client. » [silence] Et tu attends. [sourire] Cherche ton propre métier dans ta ville. Tu tombes sur qui ?

**Visuel :** Rue de nuit dessinée, tous les commerces éclairés sauf un, complètement effacé ; le plombier est là, en pointillés, personne ne le voit ; à chaque information ajoutée, son trait devient plein ; l'épingle de carte dorée se plante et une courbe part d'elle ; une horde de téléphones se tourne vers lui ; faux avis barré en rouge.

**Légende :** Le meilleur de ta ville est peut-être invisible 📍 #ideebusiness #artisan #marketing #argent

### cash#24 — Les boutures

**Pour qui :** 14 à 70 ans, un rebord de fenêtre suffit

**Chiffres :** prix : hypothèse, à ajuster selon la ville

**Hook :** UNE PLANTE. UN CISEAU. 40 €.

**Voix off**
[calme, malin] Une plante. Un ciseau. Quarante euros. [explicatif] Certaines plantes ont un pouvoir un peu fou. Tu coupes une tige, tu la mets dans l'eau, et trois semaines plus tard, elle a des racines. Tu avais une plante. Tu en as deux. [amusé] La nature a inventé le copier-coller. [énergique] Cinq boutures d'un beau pothos, dans de jolis petits pots, à huit euros. Quarante euros. Et la plante mère repousse. Elle ne t'en veut même pas. [calme] Avec dix plantes sur une étagère, tu peux en vendre une dizaine par semaine. Quatre-vingts euros la semaine, avant la terre et les pots. Ce n'est pas un salaire. C'est un petit loyer qui pousse. [malin] Ce qui se vend, ce n'est pas la feuille. C'est l'histoire. Donne-lui un prénom, et une petite carte : « Je m'appelle Gérard. Un verre d'eau par semaine. J'aime la lumière, pas les courants d'air. » [rire] Personne ne laisse mourir Gérard. [sérieux] Deux précautions. Certaines variétés sont protégées, on n'a pas le droit de les reproduire pour les vendre. Et beaucoup de plantes sont toxiques pour les chats et les enfants : écris-le sur la carte. [posé] Pour vendre : un marché, une brocante, la sortie du lycée, tes voisins. [sourire] Et toi, tu as déjà tué combien de plantes ? Le vrai chiffre.

**Visuel :** Une plante au trait, un coup de ciseaux, la tige coupée se redessine toute seule en plante complète, puis se multiplie comme un copier-coller ; une tige dorée grimpe le long du bord de l'écran, c'est la courbe ; petit pot avec des yeux et une étiquette « GÉRARD » ; cimetière de plantes comique pour la question finale ; symbole chat barré clair.

**Légende :** Personne ne laisse mourir Gérard 🌱 Et toi, combien de victimes ? #ideebusiness #plantes #boutures #argentdepoche

### cash#25 — Le club du village

**Pour qui :** 20 à 55 ans, si tu connais un club

**Chiffres :** prix : hypothèse, à ajuster selon la ville

**Hook :** 120 JOUEURS. UN SURVÊTEMENT MOCHE. 960 €.

**Voix off**
[froid, posé] Cent vingt joueurs. Un survêtement moche. Neuf cent soixante euros. [amusé] Tu le connais, ce survêtement. Bleu et jaune, le logo décollé, taille unique pour un enfant de six ans et pour le gardien. [explicatif] Dans chaque village, il y a un club. De foot, de judo, de danse. Et une personne, bénévole, épuisée, qui s'occupe des tenues entre deux lessives. [direct] Va la voir. [calme] Tu trouves un atelier d'impression près de chez toi. Tu dessines un beau sweat, simple, avec le nom du club et celui du joueur. Tu montres une image. [malin] Et voici la clé : tu ne commandes rien tant que ce n'est pas payé. Une date limite, une liste, les familles précommandent. Zéro stock, zéro carton de tailles XS dans ton salon. [énergique] Avec huit euros de marge par sweat, cent vingt sweats, neuf cent soixante euros. Et tu peux en reverser une partie au club. Là, tout le monde en parle pour toi. [sérieux] Fais faire un exemplaire avant de lancer. Touche-le, lave-le trois fois. Et demande l'accord écrit du club pour utiliser son logo. [complice] L'année prochaine, il y a de nouveaux joueurs. Et la danse va être jalouse du foot. [rire] C'est exactement ce qu'on veut. [sourire] Ton club, quand tu étais petit, c'était quoi, les couleurs ?

**Visuel :** Photo d'équipe dessinée où tout le monde a honte, le même survêtement trop grand ou trop petit ; le graffiti repeint les tenues une par une ; la fermeture éclair dorée remonte et devient la courbe ; liste de noms cochés avant que l'imprimante démarre ; le groupe de danse regarde, jaloux, derrière la vitre.

**Légende :** C'était quoi, les couleurs de ton club ? ⚽ #ideebusiness #club #foot #argent

### cash#26 — La machine à laver jetée pour 8 €

**Pour qui :** 25 à 60 ans, si tu aimes démonter

**Chiffres :** prix : hypothèse, à ajuster selon la ville

**Hook :** ELLE EST À LA DÉCHARGE À CAUSE D'UNE PIÈCE À 8 €.

**Voix off**
[désolé] Elle est à la décharge à cause d'une pièce à huit euros. [explicatif] Une machine à laver qui ne vidange plus, ce n'est pas toujours une machine morte. Parfois, c'est une chaussette. [rire] Une chaussette dans le filtre. Et la famille en a racheté une à quatre cents euros. [malin] Tous les jours, sur les sites d'annonces, il y a des machines « en panne, à venir chercher ». Gratuites, ou vingt euros. [calme] Les pannes les plus simples se ressemblent : le filtre bouché, le joint fatigué, la pompe, les charbons du moteur. Des pièces souvent à moins de trente euros, et des centaines de tutoriels. [énergique] Tu la récupères à vingt, tu mets vingt de pièces, tu la testes, tu la vends cent vingt. Il te reste quatre-vingts euros. Une par semaine, trois cent vingt par mois, avant transport et charges. [sérieux] Écoute bien la suite. L'eau et l'électricité, ça tue. Tu débranches toujours avant d'ouvrir. Et si tu n'es pas formé, tu ne touches pas aux circuits électriques. Tu commences par ce qui est mécanique. [posé] Et tu ne vends jamais une machine sans trois lavages complets, avec une petite garantie écrite. C'est ce qui te sépare du type louche en camionnette. [complice] Première leçon, ce soir, chez toi : ouvre ton filtre. [grimace] Bon courage. [sourire] Tu y as trouvé quoi ?

**Visuel :** Décharge dessinée, une machine à laver lève la main « je vais bien ! » ; vue aux rayons X, une chaussette coincée comme un os ; opération chirurgicale avec tournevis ; le tambour tourne et le tourbillon doré devient la courbe ; éclair rouge et prise débranchée en très gros ; filtre qui révèle des objets absurdes pour la fin.

**Légende :** Ouvre ton filtre ce soir. Tu y as trouvé quoi ? 🧦 #ideebusiness #reparation #antigaspi #argent

### cash#27 — Les goûters d'anniversaire

**Pour qui :** 18 à 50 ans, mercredis et samedis

**Chiffres :** prix : hypothèse, à ajuster selon la ville

**Hook :** QUINZE ENFANTS. DU SUCRE. LES PARENTS TE SUPPLIENT.

**Voix off**
[horrifié, drôle] Quinze enfants. Du sucre. Un salon blanc. [cri étouffé] Les parents te supplient. [explicatif] Un goûter d'anniversaire, pour un parent, c'est trois semaines de stress pour deux heures de bruit. Et il y en a toujours un qui pleure. Souvent, c'est le père. [rire] [direct] Toi, tu arrives avec une valise. Une chasse au trésor, trois jeux, du maquillage pour enfants, une musique. À dix-sept heures, tu ranges et tu pars. [énergique] Prenons cent cinquante euros l'après-midi. Quatre par mois, six cents euros. Et quatorze anniversaires, deux mille cent, avant tes charges. [malin] La valise, tu l'achètes une fois. Et le même trésor peut resservir cinquante fois, il suffit de changer de quartier. [amusé] Ou d'école. Les enfants parlent entre eux, c'est une mafia. [calme] D'ailleurs, c'est ta publicité. Quinze enfants présents, quinze parents à la porte, et ils ont tous un anniversaire dans l'année. Tu donnes ta carte à ce moment-là. Pas avant, pas après. [sérieux] Un parent reste toujours sur place, tu demandes les allergies pour le maquillage, et tu prends une assurance. Avec des enfants, on ne fait pas à peu près. [complice] Ton premier, tu le fais pour un neveu. Tu vas transpirer. C'est normal. [sourire] Ton meilleur souvenir d'anniversaire, enfant, c'était quoi ?

**Visuel :** Salon blanc dessiné envahi par quinze petites tornades au crayon ; le bonhomme ouvre une valise, la lumière dorée en sort et le chaos devient une ronde ; la ficelle de la chasse au trésor parcourt l'écran et devient la courbe ; père dessiné caché sous la table ; sortie de 17 h, quinze parents, quinze cartes ; réseau d'enfants qui chuchotent comme des espions.

**Légende :** Souvent, celui qui pleure, c'est le père 🎂 #ideebusiness #anniversaire #parents #argent

### cash#28 — La cave vide

**Pour qui :** 30 à 70 ans, propriétaires ou locataires autorisés

**Chiffres :** prix : hypothèse, à ajuster selon la ville

**Hook :** TU PAIES CETTE PIÈCE TOUS LES MOIS. TU N'Y VAS JAMAIS.

**Voix off**
[accusateur, calme] Tu paies cette pièce tous les mois. Tu n'y vas jamais. [amusé] Tu as même un peu peur d'y aller. La cave. [explicatif] Pendant ce temps, à deux rues de chez toi, un couple vient d'avoir un bébé. Ils ont perdu une chambre, et ils ont des skis, des valises et un vélo dans le couloir. Ils cherchent quelques mètres carrés. [direct] Tu les as. Sous tes pieds. [calme] Des sites existent déjà pour louer une cave ou un garage entre particuliers. Selon la ville, le prix change beaucoup. Prenons soixante euros par mois. Sur un an, sept cent vingt euros. [malin] Et regarde ton travail : tu balaies, tu mets une étagère, une ampoule et un cadenas. Puis plus rien. Des valises, ça ne fait pas la fête, et ça n'appelle pas à minuit pour une fuite. [sérieux] Vérifie trois choses. Que c'est sec, sinon tu loues de la moisissure. Que ton assurance est d'accord. Et si tu es locataire, il te faut l'autorisation écrite du propriétaire. [posé] Tu fais aussi une liste de ce qui est stocké. Rien de dangereux, rien de périssable. [complice] Ce soir, tu descends. Tu allumes. Tu mesures. Et tu demandes le prix du box le plus proche, juste pour voir. [amusé] Tu risques de remonter en souriant. [sourire] Il y a quoi, dans ta cave, que tu n'as pas touché depuis trois ans ?

**Visuel :** Immeuble en coupe, tout est éclairé sauf la cave ; une ampoule s'allume et une araignée fait ses valises ; skis et cartons traversent la rue tout seuls ; le fil de l'ampoule, doré, remonte tous les étages en escalier : c'est la courbe ; douze cadenas qui claquent, un par mois ; mètre ruban qui déroule « 720 € ».

**Légende :** Il y a quoi dans ta cave depuis trois ans ? 🔦 #ideebusiness #revenupassif #argent #immobilier

### cash#29 — Livrer pour les commerçants

**Pour qui :** 18 à 45 ans, à vélo

**Chiffres :** prix : hypothèse, à ajuster selon la ville

**Hook :** LA FLEURISTE PERD UNE VENTE À CHAQUE FOIS QU'ELLE DIT « ON NE LIVRE PAS ».

**Voix off**
[constat froid] La fleuriste perd une vente à chaque fois qu'elle dit : « Désolée, on ne livre pas. » [explicatif] Et elle le dit dix fois par semaine. Le libraire aussi. Le caviste. La pharmacie. Le petit magasin de jouets. [calme] Les grandes plateformes, c'est fait pour les burgers. Personne n'a pensé à la fleuriste. [direct] Alors pense à elle. [malin] Tu ne travailles pas pour une application. Tu travailles pour ta rue. Six commerces, une seule tournée, tous les jours à dix-sept heures. [énergique] À six euros la livraison, payés par le client ou par la boutique, quinze livraisons par tournée, c'est quatre-vingt-dix euros en deux heures. Vingt jours dans le mois, mille huit cents euros, avant charges. [sérieux] Au début, tu en auras trois. Pas quinze. Trois. C'est pour ça qu'il faut plusieurs commerces, et une heure fixe : tu remplis la même tournée au lieu de courir partout. [calme] Il te faut un vélo solide, un gros sac ou une remorque, un antivol sérieux, et une assurance professionnelle. [chaleureux] Et puis il y a un truc que l'application ne fera jamais. Quand tu livres des fleurs, tu dis : « C'est de la part de Karim. » Et tu vois leur visage. [doux] Ça, c'est ta journée qui change aussi. [sourire] Tu voudrais que quel magasin de ton quartier livre enfin ?

**Visuel :** Fleuriste dessinée qui raye une vente au tableau noir, encore et encore ; six commerces s'accrochent l'un après l'autre à un seul fil derrière un vélo, comme un cerf-volant ; la trace de roue dorée monte la rue en pente et devient la courbe ; compteur qui commence honnêtement à 3 puis grimpe ; visage au trait qui s'illumine derrière un bouquet.

**Légende :** « Désolée, on ne livre pas. » Combien de fois tu l'as entendu ? 💐 #ideebusiness #livraison #velo #commerce

### cash#30 — Commence avec zéro

**Pour qui :** Tout le monde, la vidéo à épingler

**Chiffres :** prix : hypothèse, à ajuster selon la ville

**Hook :** 0 € EN POCHE. 7 JOURS. TON PREMIER CLIENT.

**Voix off**
[froid, posé] Zéro euro en poche. Sept jours. Ton premier client. [direct] Tu as vu toutes ces idées, et tu t'es dit : « Un jour. » [silence] Un jour, ce n'est pas dans le calendrier. J'ai vérifié. [explicatif] Lundi, tu en choisis une. Une seule. Pas la plus rentable, celle que tu peux faire samedi avec ce que tu as chez toi. [calme] Mardi, tu écris une phrase que ta grand-mère comprend. « Je lave ton canapé chez toi, samedi, quatre-vingts euros. » [énergique] Mercredi, tu t'entraînes sur le tien, et tu prends la photo avant et après. Jeudi, tu envoies cette photo à vingt personnes. Pas à des inconnus. À des gens qui connaissent ton prénom. [sérieux] Dix-huit ne vont rien répondre. Ça va piquer. C'est normal, ce n'est pas un non, c'est du silence. [malin] Vendredi, tu relances une fois, gentiment. Samedi, tu travailles. Même si c'est à moitié prix, même si tu trembles un peu. [chaleureux] Et dimanche, tu as quelque chose que personne ne peut t'enlever. Pas de l'argent. Une preuve. Quelqu'un que tu connais t'a payé pour quelque chose que tu sais faire. [posé] Après, tu te déclares, tu ajustes ton prix, et tu recommences. Ce n'est pas magique. C'est une semaine. [sourire] Alors, laquelle tu choisis ? Écris-la en commentaire. Si tu l'écris, tu ne pourras plus dire « un jour ».

**Visuel :** Poche retournée dessinée, un papillon en sort ; sept cases tracées à la craie, chacune s'ouvre comme une porte sur une mini-scène ; vingt messages partent, deux reviennent en or ; la courbe naît tout en bas, à zéro, et ne monte que d'un petit cran le samedi : c'est le plus beau cran de la série ; calendrier où la case « UN JOUR » se fait effacer au chiffon.

**Légende :** Écris ton idée en commentaire. Après, tu ne pourras plus dire « un jour » 👇 #ideebusiness #entrepreneur #motivation #argent

## Nouveaux hooks pour les 15 premières vidéos (`#finance 1` à `15`)

À utiliser seulement si Giresse demande de les refaire.

1. La machine à laver : **2 MACHINES À LAVER = 1 440 € PAR MOIS.** (8 lavages à 3 €, avant loyer, eau et électricité)
2. Ton salaire : **TON PATRON A DÉJÀ ÉCRIT LE MAXIMUM QUE TU GAGNERAS.** (ton contrat fixe ton plafond)
3. Les glaçons : **1 800 € PAR MOIS. EN VENDANT DE L'EAU.** (30 sacs à 2 € par jour, en pleine saison. Il faut plusieurs congélateurs : l'ancien script disait un seul, c'est faux)
4. Les trois comptes : **2 400 € PAR AN. SUR UN SALAIRE DE 1 000 €.** (20 % mis de côté chaque mois)
5. La sono : **800 € DE SONO. REMBOURSÉE EN 3 MOIS. LE RESTE EST POUR TOI.** (3 locations par mois à 100 €)
6. Les intérêts composés : **TU VERSES 18 000 €. TU RÉCUPÈRES 41 000 €.** (50 € par mois, 30 ans, hypothèse de 5 %. L'ancien script comptait 10 %, trop optimiste)
7. Le distributeur : **540 € PAR MOIS. ET IL NE DORT JAMAIS.** (30 canettes par jour, 0,60 € de marge, avant la part de l'emplacement)
8. La réparation d'écrans : **20 ÉCRANS CASSÉS = 1 000 €.** (environ 50 € de marge par écran)
9. Le crédit conso : **CE TÉLÉPHONE À 1 000 € T'EN COÛTE 1 250. ET TU AS SIGNÉ.** (36 mois à 15 %)
10. Le lavage auto : **20 VOITURES SALES = 1 400 € PAR MOIS.** (20 abonnés, 2 lavages à 35 €)
11. Le fonds d'urgence : **TU ES À UNE PANNE DE VOITURE DU CRÉDIT.** (vérité dure, sans montant)
12. L'impression à la demande : **200 T-SHIRTS = 2 000 €. TU N'EN TOUCHES AUCUN.** (10 € de marge par t-shirt)
13. La chambre en trop : **TA CHAMBRE D'AMIS TE FAIT PERDRE 5 400 € PAR AN.** (450 € par mois)
14. Vendre son temps : **MÊME TRAVAIL. LUI : 10 € DE L'HEURE. ELLE : 50.** (ce qui change, c'est le client)
15. Le petit-déjeuner : **FINI À 10 H DU MATIN. 1 540 € PAR MOIS.** (70 € de marge par matin, 22 jours, avant emplacement et charges)
