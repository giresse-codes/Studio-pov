# DevsTeach — Série « Cours en classe » (20 leçons)

Une vraie salle de classe en 3D. Le spectateur est assis au fond de la classe : il suit le cours comme un élève. Une seule voix off, celle du prof, qui parle à la 2e personne. Deux élèves récurrents réagissent sans parler (leurs questions sont rapportées par le prof ou affichées dans une petite bulle) :

- **Léo** : curieux, lève la main, pose la question que tout le monde se pose.
- **Inès** : maligne, trouve vite, fait parfois un petit sourire en coin.

Ordre d'apprentissage : leçons 1 à 8 = HTML, 9 à 14 = CSS, 15 à 19 = JavaScript, 20 = projet. La série suivante couvrira Git et GitHub, la mise en ligne, PHP et les bases de données.

Indice de production : `cours#N`. Dans Claude Code, la commande est `#cours N`.

## Règles du hook

1. Le hook s'affiche EN ENTIER dès la première demi-seconde, en haut de l'écran (beaucoup de gens regardent sans le son), puis les sous-titres reprennent mot à mot.
2. Du mouvement dès la première seconde : craie qui écrit, élève qui lève la main, caméra qui avance vers le tableau. Jamais de plan vide et immobile au début.
3. Un problème concret + une promesse, compréhensible en une seule lecture.
4. La promesse est tenue avant la 15e seconde : le code apparaît au tableau.
5. Fin : le résultat visible au tableau, une mini-question pour les commentaires et l'annonce de la leçon suivante.

## Tableau des leçons

| N | Leçon | Notion |
|---|---|---|
| 1 | C'est quoi, un site web ? | navigateur, serveur, fichiers |
| 2 | Le squelette, les vêtements, les muscles | HTML, CSS, JavaScript |
| 3 | Ton premier fichier | structure d'une page HTML |
| 4 | Titres et paragraphes | h1 à h6, p |
| 5 | Les liens | a, href |
| 6 | Les images | img, src, alt, chemins |
| 7 | Les listes | ul, ol, li |
| 8 | Ranger sa page | header, main, footer, div |
| 9 | Ton premier CSS | link, sélecteur, propriété |
| 10 | Couleurs et polices | color, background, font |
| 11 | Classes et id | . et # |
| 12 | Les boîtes invisibles | margin, padding, border |
| 13 | Aligner sans pleurer | flexbox |
| 14 | Le site sur téléphone | responsive, media queries |
| 15 | Ton premier JavaScript | script, console.log |
| 16 | Les variables | let, const |
| 17 | Si… sinon | if, else |
| 18 | Les fonctions | function |
| 19 | Le bouton qui réagit | addEventListener |
| 20 | Projet : ta carte de visite | tout réuni |

---

### cours#1 — C'est quoi, un site web ?

**Hook (affiché en entier de 0 à 0,5 s) :** UN SITE WEB, C'EST JUSTE 3 FICHIERS. JE TE MONTRE.

**Voix off**
[complice] Asseyez-vous, on commence. Toi aussi, au fond. [amusé] Oui, toi. [explicatif] Un site web, ce n'est pas de la magie. C'est juste des fichiers. Des fichiers texte, rangés sur un ordinateur quelque part dans le monde. Cet ordinateur, on l'appelle un serveur. [enthousiaste] Quand tu tapes une adresse dans ton navigateur, Chrome, Safari ou Firefox, voilà ce qui se passe : ton navigateur envoie une demande au serveur. « Bonjour, je voudrais la page d'accueil, s'il te plaît. » [amusé] Oui, il est poli. [explicatif] Le serveur répond en envoyant les fichiers. Et ton navigateur les lit, et les transforme en ce que tu vois : des titres, des images, des boutons. [intrigué] Léo lève la main : « Donc mon navigateur, c'est un traducteur ? » [satisfait] Exactement, Léo. Il traduit du texte en page. [sérieux] Et ces fichiers, il y en a trois grands types. Un fichier HTML, un fichier CSS, et un fichier JavaScript. Chacun a un rôle bien précis, et c'est le sujet de la prochaine leçon. [motivant] Retiens juste ça pour aujourd'hui : un site, c'est un dialogue. Le navigateur demande, le serveur répond. Et à la fin de cette série, c'est toi qui écriras les fichiers que le serveur envoie. [complice] Question pour les commentaires : quel est ton navigateur préféré ? Prochaine leçon : le squelette, les vêtements et les muscles.

**Tableau :** schéma à la craie : à gauche un ordinateur « NAVIGATEUR », à droite un gros boîtier « SERVEUR », une flèche « DEMANDE » vers la droite, une flèche « FICHIERS » vers la gauche ; sous le serveur, trois petits fichiers : `index.html`, `style.css`, `script.js`.

**Prompt de scène :** plan large de la classe, la caméra avance doucement vers le tableau ; le prof se retourne vers le fond de la classe sur « Oui, toi » (léger clin d'œil caméra) ; le schéma se dessine à la craie au rythme de la voix ; une enveloppe « DEMANDE » voyage de gauche à droite, puis trois fichiers reviennent ; Léo lève la main, petite bulle « Mon navigateur, c'est un traducteur ? » ; dézoom final sur la classe, texte « LEÇON 2 : LE SQUELETTE, LES VÊTEMENTS, LES MUSCLES ».

**Légende :** Un site web, c'est juste des fichiers. Leçon 1/20 pour apprendre à créer ton site 💻 #apprendreacoder #developpementweb #html #coding #devweb #programmation #cours

---

### cours#2 — Le squelette, les vêtements, les muscles

**Hook (affiché en entier de 0 à 0,5 s) :** HTML, CSS, JAVASCRIPT : COMPRIS EN 1 MINUTE.

**Voix off**
[enthousiaste] HTML, CSS, JavaScript. Trois noms qui font peur. Et pourtant, tu vas les comprendre en une minute, avec un seul dessin. [complice] Regarde le tableau. Je dessine un bonhomme. [explicatif] D'abord, le squelette. Sans squelette, rien ne tient debout. Le squelette d'un site, c'est le HTML. Il dit ce qu'il y a sur la page : un titre ici, un texte là, une image, un bouton. Le HTML ne s'occupe pas de la beauté. Juste du contenu. [amusé] Un site en HTML tout seul, c'est un squelette. Ça marche… mais ça fait peur. [explicatif] Ensuite, les vêtements. C'est le CSS. Les couleurs, les polices, les tailles, la position des éléments. Le CSS habille le squelette. Même squelette, vêtements différents : un site totalement différent. [intrigué] Et enfin, les muscles. C'est le JavaScript. C'est lui qui fait bouger les choses : un menu qui s'ouvre, un message qui apparaît quand tu cliques, un compteur qui monte. [satisfait] Inès résume déjà dans son cahier : « HTML, je suis. CSS, je suis beau. JavaScript, je bouge. » [rire] Parfait, Inès, tu peux faire le cours à ma place. [sérieux] Et l'ordre compte : on commence toujours par le squelette. Donc on va passer les prochaines leçons sur le HTML. [motivant] Dès la prochaine leçon, tu crées ton tout premier fichier. Question pour les commentaires : lequel des trois te fait le plus peur ?

**Tableau :** un bonhomme dessiné en trois étapes : 1) squelette, étiquette `HTML = le contenu` ; 2) le même bonhomme habillé, étiquette `CSS = le style` ; 3) le bonhomme qui fait un geste avec des petits traits de mouvement, étiquette `JS = l'action`.

**Prompt de scène :** craie qui dessine le squelette dès la première seconde ; zoom sur le tableau ; les vêtements se dessinent par-dessus ; puis traits de mouvement autour du bras ; petit plan sur le cahier d'Inès avec les trois phrases ; le prof rit doucement ; dézoom, texte « LEÇON 3 : TON PREMIER FICHIER ».

**Légende :** Le squelette, les vêtements, les muscles : HTML, CSS et JS enfin clairs. Leçon 2/20 🦴 #apprendreacoder #html #css #javascript #developpementweb #coding #devweb

---

### cours#3 — Ton premier fichier

**Hook (affiché en entier de 0 à 0,5 s) :** TA PREMIÈRE PAGE WEB TIENT EN 8 LIGNES.

**Voix off**
[enthousiaste] Ta première page web tient en huit lignes. Et tu vas les écrire aujourd'hui. [explicatif] Il te faut deux choses : un éditeur de texte, je te conseille Visual Studio Code, gratuit, et ton navigateur. [sérieux] Crée un dossier « mon-site ». Dedans, un fichier qui s'appelle exactement « index point html ». Index, c'est le nom de la page d'accueil. Le serveur la cherche toujours en premier. [complice] Maintenant, regarde le tableau, ligne par ligne. [explicatif] Première ligne, le doctype : il dit au navigateur « attention, ceci est une page HTML moderne ». Ensuite, la balise html, qui enveloppe tout. Dedans, deux parties. La tête, head : ce qui ne se voit pas dans la page, comme le titre de l'onglet. Et le corps, body : tout ce qui s'affiche. [amusé] Comme une personne : la tête réfléchit, le corps se montre. [explicatif] Tu remarques ? Chaque balise s'ouvre et se ferme. Ouverture sans barre, fermeture avec une barre oblique. [intrigué] Léo lève la main : « Et si j'oublie de fermer ? » [amusé] Le navigateur essaie de deviner, Léo. Et parfois, il devine mal. Ferme toujours. [satisfait] Enregistre, double-clique sur le fichier. Ton navigateur s'ouvre, et affiche : « Bonjour le monde ». Ta première page. [motivant] Écris en commentaire ce que tu as mis dans ta page. Prochaine leçon : les titres et les paragraphes.

**Tableau :**
```html
<!DOCTYPE html>
<html>
  <head>
    <title>Mon site</title>
  </head>
  <body>
    Bonjour le monde
  </body>
</html>
```

**Prompt de scène :** la craie écrit `<!DOCTYPE html>` dès la première seconde ; zoom sur le tableau, chaque ligne s'écrit au moment où la voix l'explique ; `head` et `body` entourés de deux couleurs de craie différentes ; Léo lève la main, bulle « Et si j'oublie de fermer ? » ; petite fenêtre de navigateur dessinée à droite du tableau, l'onglet affiche « Mon site » et la page « Bonjour le monde » ; dézoom, texte « LEÇON 4 : TITRES ET PARAGRAPHES ».

**Légende :** Ta toute première page web, en 8 lignes. Leçon 3/20 ✍️ #html #apprendreacoder #developpementweb #coding #premierepage #devweb #vscode

---

### cours#4 — Titres et paragraphes

**Hook (affiché en entier de 0 à 0,5 s) :** POURQUOI TON TEXTE EST TOUT PETIT ? LA BALISE QUI CHANGE TOUT.

**Voix off**
[intrigué] Tu as écrit ton texte, et il est tout petit, perdu en haut de la page. [complice] Normal : tu n'as pas encore dit au navigateur ce qu'est ce texte. [explicatif] En HTML, chaque morceau de texte a un rôle. Le plus important : le titre principal, la balise h1. H, comme « heading », titre en anglais. Et 1, parce que c'est le niveau 1, le plus grand. [explicatif] Ensuite, tu as h2 pour les sous-titres, h3 pour les sous-sous-titres, et ainsi de suite jusqu'à h6. Comme le sommaire d'un livre : le titre du livre, les chapitres, les parties. [sérieux] Et pour le texte normal, la balise p, comme paragraphe. Chaque paragraphe dans sa propre balise p. [amusé] Inès lève la main : « Je peux mettre trois h1 pour que tout soit grand ? » [complice] Bien essayé, Inès. Mais non. Un seul h1 par page. C'est le titre de ta page, et Google s'en sert pour comprendre de quoi elle parle. [explicatif] Et si tu veux du texte plus grand ou plus petit, ce n'est pas le rôle du HTML : c'est le CSS qui gère la taille. Le HTML dit juste « ceci est un titre ». [satisfait] Regarde le résultat à droite : un vrai titre, un sous-titre, un paragraphe. Ça ressemble déjà à une page. [motivant] Ajoute un h1 avec ton prénom et un paragraphe sur toi, et dis-moi en commentaire ce que tu as écrit. Prochaine leçon : les liens.

**Tableau :**
```html
<h1>Giresse</h1>
<h2>Qui suis-je ?</h2>
<p>J'apprends à créer des sites web.</p>
```

**Prompt de scène :** au début, un petit texte minuscule perdu en haut d'une fenêtre de navigateur dessinée au tableau, la caméra zoome dessus ; la craie écrit les trois lignes une à une ; dans la fenêtre à droite, le titre apparaît grand, puis le sous-titre, puis le paragraphe ; Inès lève la main, bulle « 3 h1 pour que tout soit grand ? » ; le prof barre deux h1 sur trois d'un trait de craie ; petit sommaire de livre dessiné en parallèle (titre, chapitres, parties) ; dézoom, texte « LEÇON 5 : LES LIENS ».

**Légende :** h1, h2, p : la base de chaque page web. Leçon 4/20 📝 #html #apprendreacoder #developpementweb #coding #devweb #seo

---

### cours#5 — Les liens

**Hook (affiché en entier de 0 à 0,5 s) :** SANS CETTE BALISE, INTERNET N'EXISTERAIT PAS.

**Voix off**
[intrigué] Sans cette balise, internet n'existerait pas. [explicatif] Le web, c'est une immense toile de pages reliées entre elles. Et ce qui les relie, ce sont les liens. La balise a. [explicatif] Elle s'écrit comme ça : a, puis un attribut, href, qui contient l'adresse où on va. Et entre l'ouverture et la fermeture, le texte sur lequel on clique. [complice] Un attribut, c'est une information en plus, qu'on met dans la balise d'ouverture. Nom de l'attribut, égal, et la valeur entre guillemets. [explicatif] Tu peux faire un lien vers un autre site, avec l'adresse complète, qui commence par https. Ou vers une autre page de ton propre site, en mettant juste le nom du fichier, par exemple « contact point html ». [amusé] Léo lève la main : « Et si je veux que le site s'ouvre dans un nouvel onglet ? » [satisfait] Bonne question, Léo. Tu ajoutes l'attribut target, égal, underscore blank. Comme ça, ton visiteur ne quitte pas ton site. [sérieux] Un conseil de pro : le texte du lien doit dire où il mène. Pas « cliquez ici », mais « voir mes projets ». C'est plus clair pour tout le monde, et Google aime ça aussi. [motivant] Crée une deuxième page, contact point html, et relie-la à ta page d'accueil. Question pour les commentaires : quel site tu mettrais en lien sur ta page ? Prochaine leçon : les images.

**Tableau :**
```html
<a href="contact.html">Me contacter</a>

<a href="https://wikipedia.org" target="_blank">
  Wikipédia
</a>
```

**Prompt de scène :** dès la première seconde, une toile d'araignée de pages reliées se dessine au tableau ; zoom ; la craie écrit la balise a, l'attribut `href` entouré et légendé « L'ADRESSE » ; dans la fenêtre de navigateur dessinée, le texte « Me contacter » souligné en bleu, un curseur clique et la fenêtre passe à une page « Contact » ; Léo lève la main, bulle « Nouvel onglet ? » ; `target="_blank"` s'écrit, un deuxième onglet apparaît dans la fenêtre ; « CLIQUEZ ICI » barré, « VOIR MES PROJETS » coché ; dézoom, texte « LEÇON 6 : LES IMAGES ».

**Légende :** La balise qui relie tout internet. Leçon 5/20 🔗 #html #apprendreacoder #developpementweb #coding #devweb #liens

---

### cours#6 — Les images

**Hook (affiché en entier de 0 à 0,5 s) :** TON IMAGE NE S'AFFICHE PAS ? C'EST SÛREMENT ÇA.

**Voix off**
[intrigué] Ton image ne s'affiche pas, et tu ne comprends pas pourquoi. Dans neuf cas sur dix, c'est un problème de chemin. [explicatif] D'abord, la balise image : img. Elle a une particularité : elle ne se ferme pas. Pas de texte à l'intérieur, juste l'image. [explicatif] Elle a besoin de deux attributs. src, pour source : l'endroit où se trouve l'image. Et alt, pour alternative : une description de l'image. [sérieux] Le alt est important. Il s'affiche si l'image ne charge pas, et il est lu à voix haute aux personnes aveugles qui utilisent un lecteur d'écran. Ne l'oublie jamais. [complice] Maintenant, le fameux chemin. Imagine ton dossier mon-site. Dedans, ton fichier index et un dossier images, avec ta photo. Pour aller de l'index à la photo, tu écris : images, barre oblique, photo point jpg. [amusé] Le navigateur suit le chemin comme un GPS. Une seule lettre fausse, et il se perd. [explicatif] Les erreurs les plus courantes : une majuscule, Photo au lieu de photo. Une extension différente, jpeg au lieu de jpg. Ou un espace dans le nom du fichier. [satisfait] Inès vérifie : son fichier s'appelait « Photo Vacances point JPG ». Trois erreurs en un seul nom. [rire] Renomme-le en minuscules, sans espace, et tout marche. [motivant] Ajoute ta photo sur ta page, et dis-moi si elle s'est affichée du premier coup. Prochaine leçon : les listes.

**Tableau :**
```html
<img src="images/photo.jpg"
     alt="Photo de moi en train de coder">
```
À côté, l'arborescence :
```
mon-site/
├── index.html
└── images/
    └── photo.jpg
```

**Prompt de scène :** dès la première seconde, une fenêtre de navigateur au tableau avec une petite icône d'image cassée qui clignote ; zoom ; la craie écrit la balise img, `src` légendé « OÙ ? », `alt` légendé « QUOI ? » ; l'arborescence se dessine, une petite flèche suit le chemin `images/photo.jpg` comme un GPS ; trois versions fausses du nom sont barrées (Photo.jpg, photo.jpeg, photo vacances.jpg) ; plan sur le cahier d'Inès avec « Photo Vacances.JPG » et trois croix ; l'image apparaît enfin dans la fenêtre ; dézoom, texte « LEÇON 7 : LES LISTES ».

**Légende :** Image qui ne s'affiche pas ? Vérifie ton chemin. Leçon 6/20 🖼️ #html #apprendreacoder #developpementweb #coding #devweb #debug

---

### cours#7 — Les listes

**Hook (affiché en entier de 0 à 0,5 s) :** TOUS LES MENUS DE SITES SONT DES LISTES. LA PREUVE.

**Voix off**
[intrigué] Le menu en haut de presque tous les sites ? C'est une liste. Une simple liste. [explicatif] En HTML, il existe deux grandes listes. La liste à puces, ul, pour « unordered list », liste non ordonnée. Quand l'ordre n'a pas d'importance : des ingrédients, des compétences, des liens de menu. [explicatif] Et la liste numérotée, ol, pour « ordered list ». Quand l'ordre compte : les étapes d'une recette, un classement, un tutoriel. [complice] Dans les deux cas, chaque élément est dans une balise li, pour « list item ». La liste, c'est la boîte. Les li, ce sont les objets dans la boîte. [amusé] Léo lève la main : « Je peux mettre une liste dans une liste ? » [satisfait] Oui, Léo ! Ça s'appelle une liste imbriquée. Tu mets une nouvelle ul à l'intérieur d'un li. C'est comme ça qu'on fait les sous-menus. [sérieux] Et voilà le secret des menus : une liste ul de liens. Le HTML dit « voici une liste de liens ». Ensuite, le CSS l'alignera à l'horizontale et retirera les puces. Mais ça, c'est pour plus tard. [satisfait] Regarde à droite : la liste de tes compétences, et les étapes pour faire un café. [motivant] Ajoute sur ta page la liste de trois choses que tu veux apprendre cette année, et écris-les en commentaire. Prochaine leçon : ranger sa page.

**Tableau :**
```html
<ul>
  <li>HTML</li>
  <li>CSS</li>
  <li>JavaScript</li>
</ul>

<ol>
  <li>Moudre le café</li>
  <li>Verser l'eau chaude</li>
  <li>Boire</li>
</ol>
```

**Prompt de scène :** dès la première seconde, un menu de site (Accueil, Projets, Contact) dessiné au tableau, puis il se « déplie » à la verticale en liste à puces ; zoom ; la craie écrit `ul` et ses trois `li`, puis `ol` ; une boîte dessinée avec des objets dedans illustre « la liste = la boîte, li = les objets » ; Léo lève la main, bulle « Une liste dans une liste ? » ; une petite liste s'imbrique sous un élément ; résultat dans la fenêtre à droite, puces et numéros ; dézoom, texte « LEÇON 8 : RANGER SA PAGE ».

**Légende :** Le secret de tous les menus de sites ? Une liste. Leçon 7/20 📋 #html #apprendreacoder #developpementweb #coding #devweb

---

### cours#8 — Ranger sa page

**Hook (affiché en entier de 0 à 0,5 s) :** TA PAGE EST UN DÉBARRAS ? VOICI LES 3 BOÎTES.

**Voix off**
[amusé] Ta page commence à ressembler à un débarras : des titres, des images, des listes, tout mélangé. [complice] On va ranger. [explicatif] Presque tous les sites ont la même structure. En haut, l'en-tête : le logo et le menu. Au milieu, le contenu principal. En bas, le pied de page : les contacts, les mentions légales. [explicatif] Le HTML a une balise pour chaque zone. header pour l'en-tête. main pour le contenu principal. footer pour le pied de page. [sérieux] On les appelle des balises sémantiques : elles disent ce que contient chaque zone. Le navigateur, Google et les lecteurs d'écran comprennent tout de suite comment ta page est organisée. [intrigué] Et à l'intérieur, pour regrouper des éléments sans sens particulier, il existe la boîte à tout faire : div. Une boîte vide, sans rôle, que tu remplis comme tu veux. [amusé] Inès lève la main : « Et si je mets des div partout ? » [complice] Ça marche, Inès. Mais c'est comme ranger toute ta maison dans des cartons sans étiquette. Le jour où tu cherches quelque chose… bon courage. [satisfait] Règle simple : une balise sémantique quand elle existe, une div quand rien d'autre ne convient. [motivant] Range ta page en header, main et footer. Et c'est la fin du HTML de base, bravo ! Dès la prochaine leçon, on habille tout ça avec le CSS.

**Tableau :**
```html
<header>
  <h1>Giresse</h1>
</header>

<main>
  <p>Bienvenue sur mon site.</p>
</main>

<footer>
  <p>Contact : moi@exemple.fr</p>
</footer>
```

**Prompt de scène :** dès la première seconde, des éléments en vrac (titre, image, liste) tombent en désordre dans une fenêtre dessinée au tableau ; zoom ; trois grandes boîtes se dessinent (EN-TÊTE, CONTENU, PIED DE PAGE), les éléments glissent chacun à leur place ; la craie écrit le code, chaque balise entourée de la couleur de sa boîte ; Inès lève la main, bulle « Des div partout ? » ; petit dessin de cartons sans étiquette empilés ; dézoom, la classe applaudit doucement, texte « LEÇON 9 : TON PREMIER CSS ».

**Légende :** header, main, footer : range ta page comme un pro. Leçon 8/20 📦 #html #apprendreacoder #developpementweb #coding #devweb #semantique

---

### cours#9 — Ton premier CSS

**Hook (affiché en entier de 0 à 0,5 s) :** 3 LIGNES DE CSS, ET TA PAGE CHANGE COMPLÈTEMENT.

**Voix off**
[enthousiaste] Trois lignes de CSS, et ta page change complètement. On habille enfin le squelette. [explicatif] Crée un nouveau fichier dans ton dossier : style point css. Ensuite, dans la partie head de ton HTML, tu le relies avec la balise link. rel égal stylesheet, ça veut dire « feuille de style ». Et href, le chemin vers ton fichier. [complice] Sans cette ligne, ton HTML et ton CSS ne se connaissent pas. Comme deux voisins qui ne se sont jamais dit bonjour. [explicatif] Maintenant, une règle CSS. Elle a trois parties. Le sélecteur : à qui on parle. Par exemple, h1. Puis, entre accolades, une propriété, deux-points, une valeur, et un point-virgule. [explicatif] Ici, color, deux-points, purple : le titre devient violet. Et font-size, deux-points, 48px : il fait 48 pixels de haut. [amusé] Léo lève la main : « J'ai écrit colour avec un u, et rien ne marche. » [complice] Le CSS parle anglais américain, Léo. Color, sans u. Une seule lettre en trop, et le navigateur ignore toute la ligne sans rien dire. [sérieux] C'est le piège numéro un du CSS : il ne te signale pas les erreurs. Si rien ne change, vérifie l'orthographe, les deux-points et les points-virgules. [satisfait] Regarde à droite : même HTML, mais le titre a de l'allure. [motivant] Change la couleur de ton titre, et dis-moi en commentaire laquelle tu as choisie. Prochaine leçon : couleurs et polices.

**Tableau :**
Dans le HTML, partie head :
```html
<link rel="stylesheet" href="style.css">
```
Dans style.css :
```css
h1 {
  color: purple;
  font-size: 48px;
}
```

**Prompt de scène :** dès la première seconde, la fenêtre de navigateur dessinée au tableau montre une page grise et triste, puis un coup de craie et le titre devient violet et grand (avant / après) ; zoom ; deux fichiers dessinés (index.html, style.css) reliés par un trait « link » ; la règle CSS s'écrit, avec trois étiquettes : SÉLECTEUR, PROPRIÉTÉ, VALEUR ; Léo lève la main, bulle « colour ne marche pas » ; le u de colour est barré ; dézoom, texte « LEÇON 10 : COULEURS ET POLICES ».

**Légende :** Ton premier CSS : 3 lignes qui changent tout. Leçon 9/20 🎨 #css #apprendreacoder #developpementweb #coding #devweb #webdesign

---

### cours#10 — Couleurs et polices

**Hook (affiché en entier de 0 à 0,5 s) :** POURQUOI TON SITE FAIT « AMATEUR » ? SOUVENT, C'EST ÇA.

**Voix off**
[intrigué] Pourquoi certains sites font tout de suite « amateur » ? Souvent, à cause de deux choses : trop de couleurs, et une police mal choisie. [explicatif] En CSS, il y a plusieurs façons d'écrire une couleur. Avec un nom : red, blue. C'est simple, mais limité. Avec un code hexadécimal : un dièse et six caractères, comme dièse 1E293B. C'est ce que les designers utilisent. [complice] Pas besoin de les apprendre par cœur : tous les outils de couleur te donnent le code. [explicatif] Deux propriétés à retenir : color, pour la couleur du texte, et background-color, pour la couleur du fond. [sérieux] Le secret des beaux sites : peu de couleurs. Une couleur principale, une couleur de fond, une couleur pour le texte. Et c'est tout. Trois couleurs, maximum quatre. [explicatif] Pour la police, la propriété font-family. Tu en mets plusieurs, séparées par des virgules : si la première n'existe pas sur l'ordinateur du visiteur, le navigateur prend la suivante. Et tu termines par une famille générique, comme sans-serif. [amusé] Inès montre son site : fond rose, titre vert, texte orange, en police Comic Sans. [complice] Inès… c'est courageux. [rire] [satisfait] Regarde la version à droite : fond sombre, texte clair, une seule couleur d'accent. Tout de suite plus pro. [motivant] Choisis tes trois couleurs, et écris leurs codes en commentaire. Prochaine leçon : les classes et les id.

**Tableau :**
```css
body {
  background-color: #0F172A;
  color: #E2E8F0;
  font-family: Arial, sans-serif;
}

h1 {
  color: #38BDF8;
}
```
À côté, trois ronds de couleur : FOND, TEXTE, ACCENT.

**Prompt de scène :** dès la première seconde, une page « arc-en-ciel » au tableau qui clignote de couleurs criardes, puis elle se calme en version sobre ; zoom ; la craie écrit les règles, trois ronds de couleur se remplissent à côté ; petit plan sur l'écran d'Inès avec le site rose, vert, orange en Comic Sans, le prof hausse doucement les sourcils ; résultat sobre dans la fenêtre à droite ; dézoom, texte « LEÇON 11 : CLASSES ET ID ».

**Légende :** 3 couleurs, une bonne police : ton site passe de amateur à pro. Leçon 10/20 🎨 #css #webdesign #apprendreacoder #developpementweb #coding #devweb

---

### cours#11 — Classes et id

**Hook (affiché en entier de 0 à 0,5 s) :** TU VEUX CHANGER UN SEUL PARAGRAPHE ? VOICI COMMENT.

**Voix off**
[intrigué] Tu veux mettre un seul paragraphe en rouge. Mais quand tu écris p en CSS, tous les paragraphes deviennent rouges. [complice] Il te faut un moyen de viser. C'est le rôle des classes et des id. [explicatif] Une classe, c'est une étiquette que tu colles sur un élément HTML, avec l'attribut class. Par exemple, class égal « important ». Dans le CSS, tu la vises avec un point devant : point important. [explicatif] Et la force des classes : tu peux coller la même étiquette sur autant d'éléments que tu veux. Trois paragraphes avec la classe « important » ? Les trois changent d'un coup. [explicatif] Un id, c'est pareil, mais unique. Un seul élément par page peut avoir un id donné. Comme un numéro de carte d'identité. Dans le CSS, tu le vises avec un dièse : dièse contact. [amusé] Léo lève la main : « Donc la classe, c'est l'uniforme de l'équipe, et l'id, c'est le numéro sur le maillot ? » [satisfait] Parfait, Léo. Je te la vole pour mes prochains cours. [sérieux] Le conseil des pros : pour le style, utilise surtout des classes. Elles sont réutilisables. Garde les id pour des cas précis, comme un lien qui fait descendre vers une section de ta page. [motivant] Crée une classe « carte » et colle-la sur deux éléments de ta page. Question pour les commentaires : quel nom de classe tu as choisi ? Prochaine leçon : les boîtes invisibles.

**Tableau :**
```html
<p class="important">Lis ceci !</p>
<p>Texte normal.</p>
<section id="contact">...</section>
```
```css
.important { color: red; }
#contact { background-color: #1E293B; }
```

**Prompt de scène :** dès la première seconde, trois paragraphes dessinés au tableau deviennent tous rouges d'un coup, le prof se gratte la tête ; zoom ; la craie colle une petite étiquette « important » sur un seul paragraphe, qui devient rouge seul ; le point et le dièse entourés ; Léo lève la main, bulle « L'uniforme et le numéro sur le maillot ? » ; dessin de trois maillots identiques avec des numéros différents ; dézoom, texte « LEÇON 12 : LES BOÎTES INVISIBLES ».

**Légende :** Classe = l'uniforme, id = le numéro sur le maillot. Leçon 11/20 🏷️ #css #apprendreacoder #developpementweb #coding #devweb

---

### cours#12 — Les boîtes invisibles

**Hook (affiché en entier de 0 à 0,5 s) :** TOUT EST COLLÉ SUR TA PAGE ? TU AS OUBLIÉ ÇA.

**Voix off**
[intrigué] Tout est collé sur ta page. Le texte touche les bords, les éléments se marchent dessus. [complice] Tu as oublié un secret : en CSS, tout est une boîte. Même un titre. Même un lien. [explicatif] Chaque boîte a quatre couches, de l'intérieur vers l'extérieur. Au centre, le contenu : ton texte ou ton image. Autour, le padding : l'espace intérieur, entre le contenu et le bord. Ensuite, la border : la bordure, le cadre. Et tout autour, la margin : l'espace extérieur, qui éloigne la boîte des autres. [amusé] Imagine un tableau accroché au mur. La peinture, c'est le contenu. Le passe-partout blanc autour, c'est le padding. Le cadre, c'est la border. Et l'espace entre deux tableaux sur le mur, c'est la margin. [intrigué] Inès lève la main : « Et comment je vois ces boîtes, si elles sont invisibles ? » [satisfait] Excellente question. Fais un clic droit sur ta page, puis « Inspecter ». Les outils du navigateur te montrent chaque boîte, avec ses marges en orange et son padding en vert. C'est ton meilleur ami. [sérieux] Ajoute aussi cette règle magique en haut de ton CSS : box-sizing, deux-points, border-box. Elle rend les tailles beaucoup plus simples à calculer. Presque tous les pros l'utilisent. [motivant] Donne du padding à tes cartes, et ouvre l'inspecteur pour voir tes boîtes. Prochaine leçon : aligner sans pleurer.

**Tableau :**
```css
* { box-sizing: border-box; }

.carte {
  padding: 20px;
  border: 2px solid #38BDF8;
  margin: 16px;
}
```
À côté, le schéma des 4 couches emboîtées : CONTENU, PADDING, BORDER, MARGIN.

**Prompt de scène :** dès la première seconde, des éléments tassés les uns contre les autres dans la fenêtre dessinée, ils s'écartent doucement quand les marges arrivent ; zoom ; le schéma des quatre rectangles emboîtés se dessine couche par couche ; dessin d'un tableau accroché au mur avec passe-partout et cadre ; Inès lève la main, bulle « Comment je les vois ? » ; le tableau montre un faux inspecteur avec la boîte en orange (margin) et vert (padding) ; dézoom, texte « LEÇON 13 : ALIGNER SANS PLEURER ».

**Légende :** En CSS, tout est une boîte. Même ton titre. Leçon 12/20 📐 #css #boxmodel #apprendreacoder #developpementweb #coding #devweb

---

### cours#13 — Aligner sans pleurer

**Hook (affiché en entier de 0 à 0,5 s) :** CENTRER UN ÉLÉMENT, LE CAUCHEMAR DES DÉBUTANTS. 3 LIGNES SUFFISENT.

**Voix off**
[amusé] Centrer un élément en CSS. Pendant des années, c'était le cauchemar des développeurs. Il y a même des blagues là-dessus. [enthousiaste] Bonne nouvelle : aujourd'hui, trois lignes suffisent, grâce à flexbox. [explicatif] Le principe : tu as une boîte parent, et des enfants à l'intérieur. Sur le parent, tu écris display, deux-points, flex. Et d'un coup, tous ses enfants se mettent en ligne, côte à côte. [explicatif] Ensuite, deux propriétés pour les placer. justify-content : l'alignement sur la ligne, de gauche à droite. center pour centrer, space-between pour les écarter au maximum. Et align-items : l'alignement dans l'autre sens, de haut en bas. [complice] Avec justify-content center et align-items center, ton élément est parfaitement centré. Dans les deux sens. [intrigué] Léo lève la main : « Et pour mettre de l'espace entre les éléments ? » [satisfait] La propriété gap, Léo. gap, deux-points, 20px, et il y a 20 pixels entre chaque enfant. Plus besoin de jouer avec les marges. [sérieux] Et tu te souviens du menu en liste de la leçon 7 ? Display flex sur la liste, et les liens se mettent à l'horizontale. Ton premier vrai menu. [motivant] Centre ton titre au milieu de l'écran, et dis-moi en commentaire si ça a marché du premier coup. Prochaine leçon : le site sur téléphone.

**Tableau :**
```css
.menu {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
}
```
À côté, trois petites boîtes qui passent de « empilées » à « en ligne et centrées ».

**Prompt de scène :** dès la première seconde, une petite boîte au tableau qui glisse partout sauf au centre, le prof soupire ; zoom ; la craie écrit `display: flex` et trois boîtes empilées se mettent en ligne ; `justify-content` puis `align-items` les amènent au centre, deux flèches (horizontale, verticale) les accompagnent ; Léo lève la main, bulle « De l'espace entre eux ? » ; l'espace `gap` apparaît ; le menu de la leçon 7 passe à l'horizontale ; dézoom, texte « LEÇON 14 : LE SITE SUR TÉLÉPHONE ».

**Légende :** Centrer en CSS ? 3 lignes de flexbox. Leçon 13/20 🎯 #css #flexbox #apprendreacoder #developpementweb #coding #devweb

---

### cours#14 — Le site sur téléphone

**Hook (affiché en entier de 0 à 0,5 s) :** LA MAJORITÉ DES GENS VONT VOIR TON SITE SUR UN TÉLÉPHONE.

**Voix off**
[sérieux] La majorité des gens qui vont visiter ton site le feront sur un téléphone. Pas sur un ordinateur. Si ton site casse sur un petit écran, tu perds la moitié de tes visiteurs. [explicatif] Première étape, indispensable : une ligne dans le head de ton HTML, la balise meta viewport. Sans elle, le téléphone affiche ta page comme sur un ordinateur, en tout petit. [amusé] Tes visiteurs devront zoomer avec deux doigts. Et ils ne le feront pas. Ils partiront. [explicatif] Deuxième étape : les media queries. C'est une condition en CSS. « Si l'écran fait moins de 600 pixels de large, alors applique ces règles. » [explicatif] Par exemple, ton menu en flexbox, à l'horizontale sur ordinateur. Sur téléphone, il n'y a pas la place. Alors dans la media query, tu écris flex-direction, deux-points, column. Et les liens se remettent les uns sous les autres. [intrigué] Inès lève la main : « Comment je teste sans avoir dix téléphones ? » [satisfait] L'inspecteur, encore lui. Clique sur la petite icône de téléphone, et tu peux voir ton site sur toutes les tailles d'écran. [sérieux] Un conseil de pro : pense d'abord au téléphone, puis agrandis vers l'ordinateur. C'est plus simple que l'inverse. On appelle ça le « mobile first ». [motivant] Ajoute la balise viewport et une media query, puis teste ton site sur ton téléphone. C'est la fin du CSS de base : bravo ! Prochaine leçon : on donne des muscles à ta page avec JavaScript.

**Tableau :**
```html
<meta name="viewport"
      content="width=device-width, initial-scale=1">
```
```css
@media (max-width: 600px) {
  .menu {
    flex-direction: column;
  }
}
```

**Prompt de scène :** dès la première seconde, une grande page d'ordinateur dessinée au tableau qui rétrécit dans un téléphone et devient minuscule et illisible ; zoom ; la craie écrit la balise meta, la page se remet à la bonne taille dans le téléphone ; la media query s'écrit, le menu passe de l'horizontale à la verticale ; Inès lève la main, bulle « Sans 10 téléphones ? » ; dessin d'un faux inspecteur avec des tailles d'écran ; dézoom, la classe applaudit doucement, texte « LEÇON 15 : TON PREMIER JAVASCRIPT ».

**Légende :** Ton site casse sur téléphone ? Voici la solution. Leçon 14/20 📱 #css #responsive #apprendreacoder #developpementweb #coding #devweb #mobilefirst

---

### cours#15 — Ton premier JavaScript

**Hook (affiché en entier de 0 à 0,5 s) :** TA PAGE VA ENFIN TE PARLER. 1 LIGNE DE JAVASCRIPT.

**Voix off**
[enthousiaste] Jusqu'ici, ta page était belle, mais immobile. Aujourd'hui, elle prend vie. On attaque les muscles : JavaScript. [explicatif] Crée un fichier script point js dans ton dossier. Et relie-le à ton HTML avec la balise script, juste avant la fermeture du body. Pourquoi à la fin ? Parce que le navigateur lit la page de haut en bas. Il vaut mieux que ta page soit chargée avant que le script essaie de la modifier. [explicatif] Maintenant, ta première ligne de JavaScript : console point log, et entre parenthèses et guillemets, ton message. [intrigué] Léo regarde sa page : « Il ne se passe rien. » [complice] Normal, Léo. console point log n'écrit pas sur la page. Il écrit dans la console : un espace caché pour les développeurs. Clic droit, Inspecter, onglet Console. Et là… ton message. [amusé] C'est le journal intime de ton code. Personne ne le voit, sauf toi. [sérieux] La console, c'est ton outil numéro un en JavaScript. Quand quelque chose ne marche pas, c'est là que s'affichent les erreurs, en rouge, avec le numéro de la ligne. [explicatif] Et pour un message visible par tout le monde, essaie alert. Une petite fenêtre s'ouvre avec ton texte. Pratique pour tester, mais n'en abuse pas : c'est vite agaçant pour tes visiteurs. [motivant] Écris ton premier console point log, ouvre la console, et dis-moi en commentaire ce que ton code t'a dit. Prochaine leçon : les variables.

**Tableau :**
Dans le HTML, juste avant `</body>` :
```html
<script src="script.js"></script>
```
Dans script.js :
```js
console.log("Bonjour depuis JavaScript !");
alert("Bienvenue sur mon site");
```

**Prompt de scène :** dès la première seconde, un bonhomme squelette habillé (rappel de la leçon 2) dessiné au tableau qui se met à bouger le bras ; zoom ; la craie écrit la balise script ; la fenêtre de navigateur dessinée ne montre rien, Léo hausse les épaules, bulle « Il ne se passe rien » ; un panneau « CONSOLE » s'ouvre sous la fenêtre et le message apparaît ; petit carnet « journal intime » dessiné ; une fenêtre alert apparaît dans le navigateur ; dézoom, texte « LEÇON 16 : LES VARIABLES ».

**Légende :** Ta première ligne de JavaScript. Ta page se met à parler. Leçon 15/20 ⚡ #javascript #apprendreacoder #developpementweb #coding #devweb #programmation

---

### cours#16 — Les variables

**Hook (affiché en entier de 0 à 0,5 s) :** UNE VARIABLE, C'EST UNE BOÎTE AVEC UNE ÉTIQUETTE.

**Voix off**
[complice] Une variable, c'est une boîte avec une étiquette. C'est tout. Et c'est la base de toute la programmation. [explicatif] Tu veux retenir le prénom de ton visiteur ? Tu prends une boîte, tu écris « prenom » sur l'étiquette, et tu mets « Inès » dedans. En JavaScript : let prenom égal « Inès ». [explicatif] Ensuite, partout dans ton code, tu écris juste prenom, et JavaScript va chercher ce qu'il y a dans la boîte. [explicatif] Une boîte peut contenir du texte, entre guillemets. Ou un nombre, sans guillemets. Ou vrai et faux, true et false. Ce sont les types de données. [intrigué] Il existe deux mots pour créer une boîte. let : une boîte dont tu peux changer le contenu plus tard. Et const : une boîte scellée. Une fois remplie, on n'y touche plus. [amusé] Léo lève la main : « Pourquoi ne pas tout mettre en let, au cas où ? » [satisfait] Parce que const te protège de toi-même, Léo. Si tu essaies de changer une const par erreur, JavaScript t'arrête tout de suite. Règle des pros : const par défaut, let seulement si la valeur doit changer. [sérieux] Et tu verras peut-être un troisième mot dans de vieux tutoriels : var. C'est l'ancienne façon de faire. Oublie-la. [satisfait] Regarde la console : « Bonjour Inès, tu as 3 messages. » Le texte et les variables se mélangent grâce aux accents graves et au dollar. [motivant] Crée une variable avec ton prénom et affiche-la dans la console. Prochaine leçon : si… sinon.

**Tableau :**
```js
const prenom = "Inès";
let messages = 3;
messages = messages + 1;

console.log(`Bonjour ${prenom}, tu as ${messages} messages`);
```

**Prompt de scène :** dès la première seconde, une boîte en carton dessinée au tableau, une étiquette « prenom » se colle dessus et « Inès » tombe dedans ; zoom ; la craie écrit les lignes ; une deuxième boîte « messages » avec le chiffre 3 qui devient 4 ; une troisième boîte fermée par un cadenas pour `const` ; Léo lève la main, bulle « Tout en let, au cas où ? » ; le mot `var` barré ; le panneau console affiche le message final ; Inès fait un petit sourire en voyant son prénom ; dézoom, texte « LEÇON 17 : SI… SINON ».

**Légende :** Une variable = une boîte avec une étiquette. Leçon 16/20 📦 #javascript #variables #apprendreacoder #developpementweb #coding #devweb

---

### cours#17 — Si… sinon

**Hook (affiché en entier de 0 à 0,5 s) :** TON CODE PEUT PRENDRE DES DÉCISIONS. AVEC 2 MOTS.

**Voix off**
[intrigué] Ton code peut prendre des décisions. Avec seulement deux mots : if et else. Si, et sinon. [explicatif] Tu fais ça tous les jours sans y penser. S'il pleut, je prends un parapluie. Sinon, je prends mes lunettes de soleil. [explicatif] En JavaScript : if, puis entre parenthèses la condition. Entre accolades, ce qui se passe si la condition est vraie. Puis else, et entre accolades, ce qui se passe sinon. [explicatif] Pour comparer, tu as des opérateurs. Supérieur, inférieur. Et pour vérifier l'égalité : trois signes égal. [sérieux] Attention, piège classique. Un seul signe égal, c'est pour mettre une valeur dans une boîte. Trois signes égal, c'est pour comparer. [amusé] Léo lève la main : « J'ai mis un seul égal dans mon if, et mon code dit oui à tout. » [complice] Voilà, Léo. Tu n'as pas posé une question, tu as donné un ordre. [rire] [explicatif] Et si tu as plus de deux cas, tu peux enchaîner avec else if. Par exemple : s'il est moins de midi, « Bonjour ». Sinon, s'il est moins de 18 heures, « Bon après-midi ». Sinon, « Bonsoir ». [satisfait] Regarde la console : ton site salue ton visiteur selon l'heure. Ton code commence à réfléchir. [motivant] Écris un if qui dit « Bonjour » ou « Bonsoir » selon l'heure, et dis-moi en commentaire ce que ta console affiche. Prochaine leçon : les fonctions.

**Tableau :**
```js
const heure = new Date().getHours();

if (heure < 12) {
  console.log("Bonjour !");
} else if (heure < 18) {
  console.log("Bon après-midi !");
} else {
  console.log("Bonsoir !");
}
```

**Prompt de scène :** dès la première seconde, un panneau de carrefour dessiné au tableau avec deux flèches « SI » et « SINON » ; zoom ; petit dessin parapluie / lunettes de soleil ; la craie écrit le code, chaque branche suit sa flèche ; `=` barré, `===` entouré ; Léo lève la main, bulle « Mon code dit oui à tout » ; une horloge dessinée change d'heure et le panneau console affiche « Bonjour », puis « Bon après-midi », puis « Bonsoir » ; dézoom, texte « LEÇON 18 : LES FONCTIONS ».

**Légende :** Si… sinon : ton code apprend à décider. Leçon 17/20 🔀 #javascript #apprendreacoder #developpementweb #coding #devweb #programmation

---

### cours#18 — Les fonctions

**Hook (affiché en entier de 0 à 0,5 s) :** ARRÊTE DE COPIER-COLLER TON CODE. FAIS UNE FONCTION.

**Voix off**
[provocateur] Tu copies-colles le même code à dix endroits ? Arrête. Tout de suite. [complice] Il existe un outil fait exactement pour ça : la fonction. [explicatif] Une fonction, c'est une recette. Tu l'écris une seule fois, tu lui donnes un nom, et ensuite tu l'utilises autant de fois que tu veux. [explicatif] En JavaScript : le mot function, le nom de ta recette, des parenthèses, et entre accolades les instructions. Pour l'utiliser, on dit « appeler la fonction » : tu écris son nom, suivi des parenthèses. [intrigué] Et le plus puissant : les paramètres. Ce sont les ingrédients que tu donnes à ta recette. Entre les parenthèses, tu écris prenom. Et quand tu appelles saluer de Léo, la fonction dit « Bonjour Léo ». Saluer d'Inès : « Bonjour Inès ». Une seule recette, des résultats différents. [explicatif] Une fonction peut aussi rendre un résultat, avec le mot return. Par exemple, une fonction qui calcule un prix avec la TVA, et te renvoie le total. [amusé] Inès lève la main : « Donc si je dois changer le message, je change une seule ligne au lieu de dix ? » [satisfait] Exactement. Et c'est là qu'on voit la différence entre un débutant et un développeur : le développeur est paresseux. Intelligemment paresseux. [rire] [sérieux] Donne toujours à tes fonctions un nom qui dit ce qu'elles font : saluer, calculerPrix, afficherMenu. Un verbe d'action. [motivant] Écris une fonction saluer, appelle-la avec trois prénoms, et mets ton prénom en commentaire. Prochaine leçon : le bouton qui réagit.

**Tableau :**
```js
function saluer(prenom) {
  console.log(`Bonjour ${prenom} !`);
}

saluer("Léo");
saluer("Inès");

function prixTTC(prix) {
  return prix * 1.2;
}
console.log(prixTTC(50)); // 60
```

**Prompt de scène :** dès la première seconde, la même ligne de code recopiée dix fois au tableau qui déborde jusqu'en bas, le prof l'efface d'un grand geste ; zoom ; une fiche recette dessinée « saluer », avec une case « ingrédient : prenom » ; la craie écrit la fonction ; deux appels, la console affiche « Bonjour Léo ! » puis « Bonjour Inès ! », Léo et Inès lèvent la tête en entendant leur nom ; une petite machine dessinée : 50 entre, 60 sort (`return`) ; Inès lève la main, bulle « Une seule ligne au lieu de dix ? » ; dézoom, texte « LEÇON 19 : LE BOUTON QUI RÉAGIT ».

**Légende :** Les développeurs sont paresseux. Intelligemment. Leçon 18/20 🧑‍🍳 #javascript #fonctions #apprendreacoder #developpementweb #coding #devweb

---

### cours#19 — Le bouton qui réagit

**Hook (affiché en entier de 0 à 0,5 s) :** TON BOUTON NE FAIT RIEN ? IL LUI MANQUE UNE OREILLE.

**Voix off**
[intrigué] Ton bouton est beau, bien centré… mais quand tu cliques, il ne se passe rien. [complice] Normal : il lui manque une oreille. [explicatif] Aujourd'hui, on relie tout ce qu'on a appris : HTML, variables, fonctions. Trois étapes. [explicatif] Un : attraper l'élément. Avec document point querySelector, et entre guillemets, le même sélecteur qu'en CSS. Point bouton pour une classe, dièse titre pour un id. Tu ranges l'élément dans une const. [explicatif] Deux : lui donner une oreille. C'est addEventListener : « écouteur d'événement ». Tu lui dis quoi écouter, ici « click », et quelle fonction lancer quand ça arrive. [explicatif] Trois : modifier la page. Dans la fonction, tu changes le texte du titre avec textContent. [satisfait] Résultat : tu cliques, et le titre change. Ta page réagit à ton visiteur. C'est ça, un site interactif. [amusé] Léo clique douze fois sur son bouton de suite. [complice] Oui Léo, il marche à chaque fois. Tu peux arrêter. [rire] [explicatif] Et il n'y a pas que le clic. Tu peux écouter le survol de la souris, une touche du clavier, l'envoi d'un formulaire. Le principe est toujours le même : attraper, écouter, réagir. [sérieux] Ces trois mots, retiens-les : c'est la base de presque toutes les interactions sur le web. [motivant] Crée un bouton qui change ton titre, et dis-moi en commentaire quel texte apparaît quand tu cliques. Prochaine leçon : on réunit tout dans ton premier vrai projet.

**Tableau :**
```html
<h1 id="titre">Bonjour</h1>
<button class="bouton">Clique-moi</button>
```
```js
const bouton = document.querySelector(".bouton");
const titre = document.querySelector("#titre");

bouton.addEventListener("click", function () {
  titre.textContent = "Tu as cliqué !";
});
```
En gros à côté : ATTRAPER → ÉCOUTER → RÉAGIR.

**Prompt de scène :** dès la première seconde, un bouton dessiné au tableau, un curseur clique dessus, rien ne se passe, un petit « ... » apparaît ; zoom ; une oreille dessinée à la craie se colle sur le bouton ; la craie écrit le code étape par étape avec les étiquettes 1, 2, 3 ; dans la fenêtre de navigateur dessinée, le clic change le titre en « Tu as cliqué ! » ; Léo clique en boucle, un petit compteur « x12 » au-dessus de lui ; les trois mots ATTRAPER, ÉCOUTER, RÉAGIR s'écrivent en grand ; dézoom, texte « LEÇON 20 : TON PREMIER PROJET ».

**Légende :** Attraper, écouter, réagir : ton bouton prend vie. Leçon 19/20 🖱️ #javascript #apprendreacoder #developpementweb #coding #devweb #dom

---

### cours#20 — Projet : ta carte de visite

**Hook (affiché en entier de 0 à 0,5 s) :** EN 19 LEÇONS, TU AS APPRIS À FAIRE ÇA.

**Voix off**
[fier] En dix-neuf leçons, tu as appris tout ce qu'il faut pour faire ça : ta propre carte de visite en ligne. On la construit ensemble, maintenant. [explicatif] Le HTML d'abord, le squelette. Un main avec une classe carte. Dedans, ta photo avec son alt, ton prénom en h1, ton métier en paragraphe, une liste de tes compétences, et un bouton. [explicatif] Le CSS ensuite, les vêtements. Le body en flexbox, pour centrer la carte au milieu de l'écran. Un fond sombre, une couleur d'accent. Et la carte, avec du padding, une bordure arrondie grâce à border-radius, et une petite ombre. [explicatif] Et le JavaScript, les muscles. On attrape le bouton, on écoute le clic, et on affiche ton adresse e-mail, cachée jusque-là. [satisfait] Regarde le tableau. Une vraie carte, centrée, propre, qui réagit. Et tu comprends chaque ligne. [ému] Léo et Inès comparent leurs cartes. Celle d'Inès est violette. Celle de Léo… a douze boutons. [rire] [sérieux] Mais pour l'instant, ta carte vit seulement sur ton ordinateur. Personne d'autre ne peut la voir. Et si ton ordinateur tombe en panne, tout disparaît. [intrigué] C'est exactement le sujet de la prochaine série : sauvegarder ton code avec Git et GitHub, et mettre ton site en ligne, pour que le monde entier puisse le voir. [motivant] Fais ta carte, et décris-la en commentaire. Je veux voir vos couleurs. Bravo, tu as terminé la série. On se retrouve dans la prochaine.

**Tableau :**
```html
<main class="carte">
  <img src="images/photo.jpg" alt="Ma photo">
  <h1>Giresse</h1>
  <p>Développeur web en devenir</p>
  <ul><li>HTML</li><li>CSS</li><li>JavaScript</li></ul>
  <button class="bouton">Me contacter</button>
  <p id="email"></p>
</main>
```
```css
body { display: flex; justify-content: center;
       align-items: center; min-height: 100vh;
       background-color: #0F172A; }
.carte { padding: 32px; border-radius: 16px;
         background-color: #1E293B; }
```
```js
document.querySelector(".bouton")
  .addEventListener("click", function () {
    document.querySelector("#email").textContent = "moi@exemple.fr";
  });
```

**Prompt de scène :** dès la première seconde, la carte de visite finale apparaît dans la fenêtre dessinée au tableau, puis s'efface pour être reconstruite ; zoom ; trois zones du tableau : HTML (squelette), CSS (vêtements), JS (muscles), qui se remplissent l'une après l'autre ; la carte se construit en direct dans la fenêtre : éléments, puis style, puis clic qui révèle l'e-mail ; plan sur les écrans de Léo et Inès : une carte violette, une carte avec plein de boutons ; une page qui s'envole vers un petit nuage dessiné « EN LIGNE » ; dézoom final sur toute la classe qui applaudit, le prof salue ; texte « PROCHAINE SÉRIE : GIT, GITHUB ET MISE EN LIGNE ».

**Légende :** Ta première carte de visite en ligne, en HTML, CSS et JS. Fin de la série 🎓 #apprendreacoder #developpementweb #html #css #javascript #coding #devweb #projet
