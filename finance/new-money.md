# New Money (EN) — 45 videos, English channel (US, UK, Australia)

Nouvelle chaîne en anglais, séparée de Finance.Gi. Même univers visuel et mêmes composants que New Finance (`finance/new-finance.md`), mais les sujets et les textes sont écrits pour un public anglophone : ce ne sont pas des traductions.

Commande Claude Code : `#newmoney N`. `NN` = N sur 2 chiffres. « New Money » est un nom de travail : ne l'affiche jamais dans les vidéos.

## Règles

- Applique les règles visuelles de `finance/new-finance.md` (formats FACE CAMÉRA et 2,5D, code couleur, hook, silences, fin), sauf ce qui est précisé ici.
- **Tout le texte à l'écran est en anglais américain.** Montants écrits `$1,000`, pourcentages `24%`. Quand la voix parle du Royaume-Uni ou de l'Australie, utilise £ ou A$.
- **Présentatrice, à partir de `#newmoney 5`** : `finance/presentateur/presentatrice-en.mp4` pour toutes les vidéos FACE CAMÉRA, avec une voix de femme. Prépare la piste avec `SRC=../finance/presentateur/presentatrice-en.mp4 bash outils/presentateur-en.sh …` (même cadrage que le présentateur) et enregistre-la sous un nom propre à la vidéo, sans écraser les pistes des vidéos 1 et 3.
- **Vidéos 1 à 4** : déjà faites avec le présentateur homme (`presentateur-en.mp4`) et une voix d'homme. Ne les refais pas sauf demande explicite.
- **Une mise en scène différente à chaque vidéo.** Pour FACE CAMÉRA, le script indique une mise en scène A à E :
  - **A** : Cartes latérales : le présentateur se décale, les cartes néon glissent à côté de lui.
  - **B** : Écran coupé : présentateur en bas (45 %), scène néon en haut (55 %).
  - **C** : Très gros plan : visage serré, un seul mot énorme à la fois, presque pas d'icônes.
  - **D** : Dans le décor : présentateur détouré, posé à l'intérieur de la scène néon, objets devant et derrière lui.
  - **E** : Écran derrière lui : un grand écran lumineux flotte derrière ses épaules et change à chaque idée.
- Hook : affiché en entier dès la première demi-seconde, chiffre clé en or 1,4 fois plus gros. Pas de pause avant 3 s.
- Sous-titres mot à mot en anglais, au-dessus des 380 derniers pixels (zone des boutons TikTok). Jamais de texte sur un visage.
- Ne coupe pas les silences demandés par la voix (`[pause]`, `[silence]`, `[beat]`) : garde 0,5 à 0,7 s. N'affiche jamais les balises entre crochets.
- La vidéo doit durer plus de 60 secondes.
- Dernière seconde : la question finale de la voix reste écrite à l'écran, pour donner envie de répondre.
- N'ajoute pas la mention « CHIFFRES EN VIGUEUR ». Quand le script est un calcul, écris `EXAMPLE` en petit en bas pendant le calcul.
- Musique très discrète (8-10 %) libre de droits, ou aucune.

## Étapes de `#newmoney N`

1. Lis le `### newmoney#N` ci-dessous.
2. Récupère la voix dans `videos/newmoney-NN/voix.wav` (ou `.mp3`). Si elle est absente, arrête-toi et dis-le-moi.
3. Calcule le timing mot à mot, puis construis la vidéo dans le format et la mise en scène indiqués.
4. Rends `out/newmoney-NN.mp4` et écris `videos/newmoney-NN/legende.txt` avec la ligne « Légende ».
5. Vérifie des images à 0 s, 0,5 s, 1 s, 2 s, 3 s, puis une planche de toute la vidéo. Corrige, commit et push sur la branche `new-money-en`.

## Prompt Veo du présentateur anglais (une seule fois)

```
Vertical 9:16 video, 8 seconds, one continuous shot, seamless loop. A man in his late thirties with light brown skin, short wavy dark hair, light stubble, calm confident face, wearing a plain navy overshirt over a white t-shirt. Framed from mid-chest up, centered, eyes on the camera, speaking naturally in English with small head movements and simple hand gestures at chest height. He starts and ends in the same neutral position. Dark studio background, almost black, very soft deep blue glow behind him, subtle rim light on both shoulders, soft key light on the face. Calm, warm, slightly amused, like a friend who is good with money. Static camera. No text, no logo, no music, no other person, sharp focus, realistic skin, natural lip movement.
```

## Les 45 scripts

### newmoney#1 — The money that already has your name on it

**Format :** FACE CAMÉRA, mise en scène A

**Hook :** 1 IN 7 AMERICANS HAS MONEY WAITING. MOST NEVER LOOK.

**Voix off**
[low, intriguing] There may be money out there with your name on it. And nobody is going to call you about it. [calm] In the United States, about one person in seven has unclaimed cash. An old paycheck. A deposit from an apartment. A bank account you forgot. When a company can't find you, it hands that money to the state, and the state just... holds it. [curious] Britain has the same problem with pensions. More than three million lost pension pots. Different jobs, different addresses, and the letters stopped coming. [impressed] And in Australia? Over twenty-one billion dollars in lost and unclaimed super. [direct] So here's tonight's job. In the US, go to missingmoney dot com. In the UK, use the Pension Tracing Service on gov dot uk. In Australia, log in to ATO online through myGov. [serious] All three are free. If anyone asks for your card before they show you a result, close the page. [warm, smiling] Search your name. Then search your mom's. Come back and tell me who found more.

**Visuel :** Name typed letter by letter in a gold search bar; three doors light up one after another (US, UK, Australia), each with its own number: 1 IN 7, 3 MILLION POTS, $21 BILLION; dusty envelopes slide out of a drawer; a red stamp PAID SEARCH = LEAVE; two name tags race, "YOU" and "MOM".

**Légende :** How to find unclaimed money in your name, for free, in the US, UK and Australia. Save this and search tonight. #unclaimedmoney #moneytok #personalfinance #lostsuper

### newmoney#2 — The call from your own bank

**Format :** 2,5D

**Hook :** THE CALL COMES FROM YOUR BANK'S REAL NUMBER. IT'S STILL A SCAM.

**Voix off**
[tense, quiet] Your phone rings. The screen shows your bank's name. The real one. [calm voice, imitating] "Hi, we've noticed a suspicious payment. Your money isn't safe where it is. Let's move it to a secure account." [firm] Stop. That sentence is the whole scam. A bank does not ask you to move your own money to protect it. Not today, not ever. [explaining] The number on your screen can be faked. Your name, your address, your last purchase, all of that can come from an old data leak. Knowing things about you proves nothing. [serious] In 2025, Americans reported losing three and a half billion dollars to people pretending to be someone else. [direct] So learn one move. Hang up. Don't argue, don't explain, just hang up. Wait a minute. Then call the number printed on the back of your card. In the UK, you can dial one five nine and get through to most banks. [reassuring] If the call was real, they'll still be there. If it wasn't, you just kept everything. [warm] Teach this to one person older than you today.

**Visuel :** Giant phone vibrating toward the camera with "YOUR BANK" on screen; the camera slides behind the glass and finds a figure in shadow holding a mask; the words SAFE ACCOUNT crack and turn red; a data-leak file with your name; a thumb hits the red button; the bank card flips to its back, number glowing green, then 159.

**Légende :** The one sentence that proves the call from your bank is fake. Send it to someone older than you. #scamalert #bankscam #fraudprevention #moneytok

### newmoney#3 — Payday order

**Format :** FACE CAMÉRA, mise en scène B

**Hook :** YOU'RE NOT BAD WITH MONEY. YOU'RE PAYING YOURSELF LAST.

**Voix off**
[direct] You're not bad with money. You're doing things in the wrong order. [calm] Look at a normal month. Money comes in. Rent goes out. Then food, a few nights out, something you needed, something you didn't. And you tell yourself, "I'll save whatever's left." [dry smile] And what's left? A receipt and a bad mood. [explaining] That's not weakness. If money sits in the same account as your spending, your brain reads it as available. So you spend it. Everybody does. [energy rising] Now flip the order. Payday. Before anything else, a small amount leaves on its own. Twenty dollars. Twenty pounds. It doesn't need to be impressive, it needs to be automatic. Then the bills. Then you live on the rest, without guilt. [serious] The date matters more than the amount. Set the transfer for the day your pay lands. Not the day after. By the day after, you've already made plans for it. [encouraging] Twenty a week is over a thousand in a year. From money you never saw leave. [friendly] Open your banking app right now, I'll wait. Set it up. Then tell me the number you picked.

**Visuel :** Two identical bank balances side by side on day 1; left one drains and SAVED stays at 0; right one, a small gold coin exits first, then bills fall into place; the word LEFTOVERS crumbles; calendar with payday circled in gold; counter 20 × 52 = 1,040.

**Légende :** Why you never have anything left to save, and the 2-minute fix. Tell me the amount you picked. #payday #savingmoney #budgeting #moneytok

### newmoney#4 — The subscription gap

**Format :** 2,5D

**Hook :** PEOPLE GUESS $86 A MONTH. THE REAL NUMBER WAS $219.

**Voix off**
[playful] Quick test. How much do you spend on subscriptions every month? Say it out loud. [pause] Got a number? Good. It's probably wrong. [impressed] In one US survey, people guessed about eighty-six dollars. When they went through the list, line by line, it was two hundred and nineteen. [explaining] The gap isn't stupidity. It's design. The price is small. The date is random. The name on your statement looks nothing like the app. And canceling takes six screens and one sad question: "Are you sure?" [dry] Yes. I'm sure. [direct] Here's the ten-minute fix. Open your bank statement, not your memory. Go back two full months. Write down every payment that comes back. Next to each one, ask a simple question: would I sign up for this again today, at this price? [firm] Not "do I use it sometimes". Would I buy it again. If it's no, cancel it now, while you're annoyed. [practical] And for free trials, set a reminder two days before the end. Not on the last day. Two days before. [smiling] Now give me your real number. I want to know who beat two nineteen.

**Visuel :** Tiny app icons drip like taps, each losing a small coin; the camera pulls back to reveal a whole wall of dripping taps and a flooded floor; a guess card "$86" flips to "$219"; six cancel screens stacked in depth and the camera pushes through all of them; taps close one by one, green.

**Légende :** Guess your monthly subscriptions, then check your statement. How far off were you? #subscriptions #savemoney #budgettips #moneytok

### newmoney#5 — The $1,000 question

**Format :** FACE CAMÉRA, mise en scène C

**Hook :** LESS THAN HALF OF AMERICANS CAN HANDLE A $1,000 SURPRISE. COULD YOU?

**Voix off**
[serious] The car dies tomorrow. Repair bill, one thousand dollars. Where does the money come from? [quiet] In a national survey, only forty-seven percent of Americans said they could cover that. The others would borrow, cut something, or ask family. [warm] So if your stomach just dropped, you're not the exception. You're the majority. [explaining] And you've probably heard the advice: save three to six months of expenses. Good advice. Terrible first step. When you have forty dollars, six months sounds like climbing a mountain in slippers. [energy] So forget the mountain. Your first goal is one bad day. Just one. The most likely one. A tire. A dentist. A broken phone. Look up what it really costs, and save that. Maybe it's two hundred and fifty. [satisfied] And something strange happens when you reach it. The next surprise is annoying... but it isn't a crisis. No card, no loan, no phone call you hate making. [practical] Keep it in a separate account, with a name. Not "savings". Call it "bad day". [gentle] What would your bad day be? Tell me, and tell me what it costs.

**Visuel :** A car stops, smoke, invoice $1,000 drops with a thud; 100 small figures, 47 light up; a mountain labelled 6 MONTHS shrinks into a single step labelled ONE BAD DAY; a jar with a handwritten label fills to 250; the same car stops again, and this time the figure just shrugs.

**Légende :** Forget 6 months of expenses. Save for one bad day first. What would yours cost? #emergencyfund #savingmoney #moneytips #moneytok

### newmoney#6 — Pay in four

**Format :** 2,5D

**Hook :** FOUR SMALL PAYMENTS IS HOW YOU BUY SOMETHING YOU SAID NO TO.

**Voix off**
[conversational] You look at the jacket. A hundred and sixty. You say no. Then a little line appears underneath: or four payments of forty. [amused] And suddenly you're a person who can afford a jacket. [explaining] Nothing changed. Not the jacket, not the price, not your bank balance. The only thing that moved is the number you're looking at. [serious] Used once, for something you planned, paying in parts can be fine. The trouble is the second one. And the third. Forty here, twenty-five there, thirty next week. Each one is small. Together, they've already spent your next paycheck, and it hasn't arrived yet. [firm] Miss a date, and depending on the company you can get a late fee, and in some cases a mark on your credit file. [direct] So before you tap, do two things. First, read the full price out loud. Not "forty". "One hundred and sixty." Second, count how many plans you already have open. If you can't answer without checking, that's your answer. [friendly] No lecture. Just the real price, out loud. Try it once in a store and watch people look at you.

**Visuel :** A jacket on a rotating stand with $160 in front; the tag flips to 4 × $40 and the figure smiles; the camera flies through a future calendar where small red blocks land on every payday until the green disappears; a speaker icon shouting "ONE HUNDRED AND SIXTY".

**Légende :** Read the full price out loud before you tap "pay in 4". How many plans do you have open right now? #buynowpaylater #debt #spendinghabits #moneytok

### newmoney#7 — The minimum payment

**Format :** FACE CAMÉRA, mise en scène D

**Hook :** $3,000 ON A CARD. PAY THE MINIMUM, AND YOU'LL PAY $7,400.

**Voix off**
[flat, factual] Three thousand dollars on a credit card. You pay the minimum every month, never late, never miss one. A model customer. [pause] It takes you twelve and a half years. And you hand over about four thousand four hundred dollars in interest. On top of the three thousand. [slow] More interest than debt. [explaining] Here's why. At twenty-four percent a year, most of that minimum payment is interest. The debt itself barely moves. You're not climbing out, you're treading water. And as the balance drops, the minimum drops too, so you go slower and slower. [energy] Now same card, same debt, one change. You pay a fixed one hundred and fifty a month, and you don't lower it. Done in twenty-six months. Interest, around eight hundred and seventy. [impressed] That's about three and a half thousand dollars kept, just by choosing the number yourself instead of letting the bank choose it. [serious] So find the word "minimum" on your statement and treat it like a warning label. Pay it if you must. But pick your own number above it, even ten more. [direct] What does your statement say?

**Visuel :** Two runners on parallel tracks, same start line $3,000; MINIMUM jogs on a treadmill that sinks, 150 MONTHS; $150 FIXED crosses at 26 MONTHS; stacked bars debt 3,000 vs interest 4,400 (red) and 870 (green); the word MINIMUM on a yellow warning label.

**Légende :** The minimum payment is not a suggestion, it's a trap door. Example: 24% APR, minimum of 1% plus interest, $35 floor. #creditcarddebt #debtfree #creditcard #moneytok

### newmoney#8 — The unit price

**Format :** 2,5D

**Hook :** THE BIG PACK ISN'T ALWAYS CHEAPER. THE PROOF IS IN TINY PRINT.

**Voix off**
[curious] Two boxes of the same cereal. The big one says "family size". So your hand goes to the big one. Everybody's does. [calm] Now look lower. Under the price, in print so small it feels like an apology, there's another number. Price per ounce. Per hundred grams. Per sheet. [reveal] That's the only number that tells the truth. And sometimes, the big box loses. [explaining] Stores know you use a shortcut: bigger means cheaper. Usually it does. But when the small one is on sale, or the box is just taller and full of air, the shortcut costs you money. [amused] Same with "two for seven". Great deal. Unless one was three forty. [practical] So here's the habit. Don't compare prices. Compare unit prices. Two seconds, same shelf, same units. [serious] And watch the products that quietly shrink. Same box, same price, fewer grams. The big number won't tell you. The small one will. [direct] Do it on just five things you buy every week: coffee, cereal, toilet paper, detergent, meat. Those five repeat all year. [grinning] Next time you're in the store, find one big pack that loses, and send me the photo.

**Visuel :** Shelf in deep layers, two neon boxes, one huge; the camera dives under the price tag into the tiny print, which becomes giant; a balance scale tips against the big box; a box opens and half of it is air; five everyday items line up with ticks.

**Légende :** The tiny number on the shelf that tells the truth. Find one big pack that loses and show me. #groceryhacks #savemoney #shoppingtips #moneytok

### newmoney#9 — Lending to a friend

**Format :** FACE CAMÉRA, mise en scène E

**Hook :** LEND A FRIEND $500 AND YOU CAN LOSE BOTH.

**Voix off**
[honest] A friend asks you for five hundred. You say yes, because you're a good person. And from that moment, something is sitting between you. [quiet] You see their vacation photos. You see the new shoes. You say nothing. They stop calling. And nobody ever says the number out loud. [serious] The money isn't what kills it. The silence is. [practical] So before you hand it over, two questions. One, for you: if this never comes back, am I okay? If the answer is no, you can't afford to lend it. You can only afford to say, "I can't do five hundred, but I can give you fifty." Give. Not lend. No strings. [calm] Two, for both of you: when, and how much each time? Then send it in a text. "Hey, just so we both remember, five hundred, fifty a month from March." [warm] That's not cold. That's what keeps you from doing the math in your head every time you see them at dinner. [thoughtful] And if they get offended by one text... you learned something for free. [soft] Have you ever lost a friend over money? You don't have to say the name.

**Visuel :** Bills pass from one hand to another and a thin crack appears in the table between them; phone feed with holiday photos; full screen: two choices, LEND 500 (question mark) or GIVE 50 (heart); a text message types itself; the crack closes.

**Légende :** Before you lend money to a friend, ask these two questions. Ever lost a friend over money? #friendship #moneyadvice #lendingmoney #moneytok

### newmoney#10 — Your credit score myth

**Format :** 2,5D

**Hook :** CHECKING YOUR OWN CREDIT DOES NOT HURT IT. IGNORING IT CAN.

**Voix off**
[clear, confident] Let's kill a myth. Checking your own credit score does not lower it. Not once, not ten times. [explaining] There are two kinds of checks. A soft check is you, looking at yourself. No effect. A hard check is a lender, looking at you because you applied for something. That one can cost a few points for a while. [amused] So people avoid the harmless one, and collect the other kind by applying for four store cards in December. [serious] And here's why it matters. Reports have mistakes. A loan that isn't yours. A debt you paid and nobody updated. An address where you never lived. You could be paying a higher rate because of someone else's life. [practical] In the US, annual credit report dot com gives you your reports for free. In the UK and Australia, the credit agencies have to give you a free copy too. [direct] Pull it. Check three things: your name and addresses, every open account, and every late payment. If something's wrong, dispute it in writing, with proof. [encouraging] It takes one evening. Do it before you need a loan, not the week you need it. [curious] When did you last look? Be honest.

**Visuel :** Myth card shatters; two magnifying glasses, a soft blue one that passes through, a hard red one that leaves a small dent; a file with a stranger's shadow attached to it; three checkpoints on a dark corridor light up: NAME, ACCOUNTS, LATE PAYMENTS.

**Légende :** Soft check vs hard check, and the 3 things to look for on your report. When did you last check yours? #creditscore #creditreport #moneymyths #moneytok

### newmoney#11 — The raise that disappeared

**Format :** FACE CAMÉRA, mise en scène A

**Hook :** YOU GOT A RAISE. SO WHY ARE YOU STILL BROKE?

**Voix off**
[amused] You got the raise. Three hundred more a month. You celebrated. Six months later, you're exactly as broke as before, just in nicer shoes. [explaining] It has a name: lifestyle creep. It doesn't arrive as one big mistake. It arrives as upgrades. The better coffee. The slightly bigger apartment. Delivery, because you're tired and hey, you can afford it now. [serious] Every one of those is reasonable. That's the problem. Nobody warns you about reasonable. [thoughtful] And upgrades have a strange property. They feel amazing for three weeks, and normal forever. Going back feels like losing something. [energy] So here's the trick, and you only get one chance to do it painlessly. Before the first bigger paycheck lands, split the raise. Half of it goes straight to your future: savings, debt, whatever hurts most. The other half, enjoy it. Really enjoy it. Upgrade something. [warm] You still live better than last month. And you kept half without feeling a thing, because you never got used to it. [direct] If you already had your raise and it's gone, do it with the next one. Write it down tonight: half. [curious] What did your last raise turn into?

**Visuel :** Paycheck grows, then coffee, sofa, delivery bag, bigger window attach themselves to it one by one until it's the same size as before; graph of happiness, a spike then flat; the raise is cut in two by a gold line, HALF FUTURE / HALF FUN; shoes in the spotlight.

**Légende :** Lifestyle creep, explained in one minute. What did your last raise turn into? #lifestylecreep #payrise #moneymindset #moneytok

### newmoney#12 — The text about your package

**Format :** 2,5D

**Hook :** "YOUR PACKAGE IS ON HOLD." YOU DIDN'T EVEN ORDER ANYTHING.

**Voix off**
[reading, neutral] "Your package is on hold. Please confirm your address and pay one ninety-nine." [amused] And you think, which package? Then you think... well, maybe. [explaining] That "maybe" is the business model. They send millions of these. They don't need to know what you ordered. They just need you to be waiting for something. And somebody always is. [serious] The two dollars isn't the target. The target is the page. It looks right, the logo's right, and you type in your card, the date, and the code on the back. Now they have everything they need. [firm] And sometimes, an hour later, "your bank" calls to help. Same people. Second act. [practical] So, one rule. Never use the link in the message. If you're really expecting something, open the store's app yourself and look at the order there. [direct] In the US and the UK, forward the text to seven seven two six. It spells SPAM. It's free. Then delete it. [calm] Already entered your card? Don't be embarrassed, be fast. Freeze it in your banking app, then call the bank. [friendly] What's the weirdest one you've received? Paste it below. Without the link, please.

**Visuel :** A parcel drops in foreground and turns hollow, a wireframe with nothing inside; the camera enters the phone, the payment page peels away like wallpaper to show a back room; second phone rings, ACT 2; 7726 typed on a keypad spelling S-P-A-M; a card frozen in ice.

**Légende :** The fake delivery text, and the one rule that beats it. What's the weirdest one you've got? #scamtext #deliveryscam #onlinesafety #moneytok

### newmoney#13 — Asking for more money

**Format :** FACE CAMÉRA, mise en scène B

**Hook :** MOST PEOPLE DON'T LOSE THE NEGOTIATION. THEY NEVER START IT.

**Voix off**
[calm, certain] Most people don't lose the salary negotiation. They never start it. [explaining] They get the offer, they feel lucky, they say yes in four seconds. And the person on the other side had room. They almost always leave a little room. [energy] Let's do the math on one uncomfortable minute. Five thousand more a year. Over ten years, that's fifty thousand, before any raise calculated on top of it. For one sentence. [practical] Here's the sentence. "Thank you, I'm excited about this. Based on the role and what I bring, I was hoping for closer to..." and you say your number. [firm] Then the hard part. You stop talking. [silence] Don't fill it. Don't apologize. Don't say "but I totally understand if not". Let them speak. [serious] Come with proof, not feelings. What similar jobs pay. One result you delivered, with a figure in it. And if the salary can't move, ask what can: start date, days off, training, a review in six months. In writing. [reassuring] When you ask politely, the usual worst answer is "no". And you were already living with no. [direct] Practice it out loud tonight. Did you ask last time? Yes or no.

**Visuel :** A yes button pressed in 4 SECONDS; the offer letter turned around shows a small space labelled ROOM; 5,000 × 10 = 50,000 as a rising staircase; the sentence typed in full, then a black screen with only a blinking cursor for the silence; four small levers when salary is locked.

**Légende :** One sentence, then silence. Did you negotiate your last offer? Yes or no. #salarynegotiation #careeradvice #jobs #moneytok

### newmoney#14 — Pay in your own currency

**Format :** 2,5D

**Hook :** ABROAD, THE MACHINE ASKS ONE QUESTION. MOST TOURISTS PICK WRONG.

**Voix off**
[cheerful] You're on vacation. You pay for dinner. The machine asks: pay in euros, or in your own currency? [confident, mistaken] And you think, my currency, obviously. I'll know exactly what I'm paying. [beat] Wrong button. [explaining] When you choose your own currency, the machine's company sets the exchange rate. And it's rarely kind. You're paying extra for the comfort of seeing a familiar symbol. [practical] Choose the local currency, and your own bank or card network does the conversion, usually at a better rate. Same dinner. Smaller bill. [serious] It happens at cash machines too, and there the screen can be sneaky. Big button: "accept conversion". Small gray text: "continue without conversion". You want the small gray one. [direct] Two more things before you fly. Check what your card charges for foreign purchases, some take around three percent, some take nothing. And take out cash once, not in five small withdrawals, because each one can carry a fee. [light] So remember it like this. In Rome, pay like the Romans. In euros. [smiling] Where are you going next? Tell me, and save this for the airport.

**Visuel :** Card terminal as tall as a building with two doors, YOUR CURRENCY (comfortable, warm light, floor that tilts) and LOCAL CURRENCY; the camera goes through both, two receipts compared; ATM screen with a huge button and tiny gray text that the camera zooms into; plane trail turns into a tick.

**Légende :** Always choose the local currency. Save this for the airport. Where are you going next? #travelhacks #travelmoney #exchangerate #moneytok

### newmoney#15 — Fifty-fifty isn't always fair

**Format :** FACE CAMÉRA, mise en scène C

**Hook :** HE EARNS $4,000. SHE EARNS $2,000. SPLITTING RENT 50/50 ISN'T EQUAL.

**Voix off**
[calm] He makes four thousand a month. She makes two. Rent is fifteen hundred. Fifty-fifty, seven fifty each. Fair, right? [pause] For him, that's under a fifth of his pay. For her, it's more than a third. Same apartment, same couch. One of them is saving, the other one is surviving. [thoughtful] And usually she won't say it. She'll just stop coming to dinner. [explaining] There's another way: split by income. Together they earn six thousand. He brings in two thirds of it, so he covers two thirds of the rent. A thousand. She covers five hundred. Now each of them pays a quarter of their salary. [warm] Same effort. That's what fair feels like. [balanced] It's not a rule. Some couples love fifty-fifty, some put everything in one pot, and both can work. What doesn't work is never having picked. [practical] So this weekend, one coffee, three numbers on the table. Your income, theirs, and what you spend together. Try both versions with the real figures. Then choose, on purpose. [light] It's fifteen awkward minutes against years of quiet resentment. [curious] How do you two split it? And who decided?

**Visuel :** Two figures carry the same sofa, one bends under it; pie charts 19% and 38%; the sofa is rebalanced, both walk straight, 25% and 25%; table with three number cards; three house icons, 50/50, BY INCOME, ONE POT, all lit equally.

**Légende :** 50/50 vs splitting by income, with real numbers. How do you two do it, and who decided? #couples #relationships #budgeting #moneytok

### newmoney#16 — The insurance loyalty tax

**Format :** 2,5D

**Hook :** YOU'VE BEEN WITH THEM FOR 8 YEARS. THAT MAY BE WHY YOU PAY MORE.

**Voix off**
[ironic] Eight years with the same insurer. Never a claim. Never late. You'd think they'd send flowers. [flat] They sent a renewal. It went up. [explaining] Companies know something about us: once it's on autopay, we stop looking. New customers compare, so new customers get the attractive price. Regulators in some places have limited this, but the habit of quietly raising the bill hasn't disappeared. [practical] So here's a one-hour job that can pay better than your actual job. Three weeks before renewal, take your current policy and get three quotes. Same cover, same deductible. That part matters, or you're comparing apples with a photo of apples. [energy] Then call your insurer. Say this: "I have a lower quote for the same cover. Can you match it, or should I cancel?" Friendly voice. Real quote in your hand. [serious] And don't cut the cover just to win. The cheapest policy is very expensive on the one day you need it. [direct] Do car first, then home. Then set a yearly reminder, same week, forever. [cheeky] Loyalty is beautiful. For people. And dogs. [curious] What did yours go up by this year?

**Visuel :** Bouquet of flowers dissolves into an invoice; staircase of eight steps, the price climbs one per year; the camera slides along a street of identical houses with different price tags, NEW versus YOU; phone line drawn as a rope, tug of war, the price comes down; a dog gets the medal.

**Légende :** Get 3 quotes, make one call. How much did your renewal go up this year? #insurance #carinsurance #savemoney #moneytok

### newmoney#17 — The pay stub nobody reads

**Format :** FACE CAMÉRA, mise en scène D

**Hook :** YOUR PAY STUB HAS 20 LINES. YOU READ ONE.

**Voix off**
[direct] When your pay comes in, you look at one line. The one at the bottom. And you close it. [calm] Everything that can go wrong is in the lines above. [explaining] Payroll is done by people and software, and both make mistakes. If the mistake is in the company's favor, nobody's going to run after you. You're the only one checking. [practical] Three lines, two minutes. First, hours and rate. If you worked extra, is it there, and at the right rate? Second, deductions. Do you recognize every single one? A gym you left, an insurance you never picked. Third, retirement. Is your contribution there, and is your employer's? [impressed] That third one is the sneaky one. In Britain and Australia, missing employer contributions are a real thing, and you may not notice for years. [serious] If something's off, write. An email, with the date and the line. Not a chat by the coffee machine. "Hi, can you help me understand this line?" works better than an accusation. [practical] And keep every pay stub. A folder on your phone is enough. [warm] Open the last one now. Is there a line you can't explain? Tell me which.

**Visuel :** Long receipt-like pay stub in the dark, only the bottom line lit; a torch climbs up and stops on three lines: clock, scissors, piggy bank; one line blinks red and an email envelope folds itself; folder snaps shut with a gold tick.

**Légende :** 3 lines to check on your payslip, in 2 minutes. Is there one you can't explain? #payslip #paycheck #workersrights #moneytok

### newmoney#18 — The voice of someone you love

**Format :** 2,5D

**Hook :** IT'S YOUR SON'S VOICE. IT ISN'T YOUR SON.

**Voix off**
[whisper, tense] It's two in the morning. Unknown number. And it's your son's voice. Crying. "Mom, I had an accident. I need money. Please don't tell Dad." [cold] It's not your son. [explaining] A few seconds of someone's voice, from a video they posted, can be enough to make a copy that says anything. It doesn't have to be perfect. At two in the morning, with your heart racing, you won't be listening for details. [firm] Everything in that call has one goal: that you don't stop to think. The crying. The hurry. "Don't tell anyone." [calm] So don't try to recognize the voice. You'll lose. Do this instead. Hang up, and call them on the number you already have. If they don't answer, call someone who's with them. [warm] And do one thing tonight, at dinner. Choose a family word. Something silly that isn't online. Not the dog's name, the dog is all over your profile. [practical] If someone calls in an emergency, you ask for the word. No word, no money. [serious] It takes ten seconds to agree on it, and it works with grandparents too. [gentle] Send this to your family chat. But don't write the word there. Say it.

**Visuel :** Dark bedroom, one phone lights up; sound wave in foreground splits in two identical waves, one turns red; a posted video is sliced into tiny audio beads that rebuild a mouth; dinner table seen from above, a word written on a napkin, blurred; the napkin is folded and put away.

**Légende :** Choose a family safe word tonight. Say it out loud, don't type it. #aiscam #voicecloning #familysafety #moneytok

### newmoney#19 — The job that pays you to click

**Format :** FACE CAMÉRA, mise en scène E

**Hook :** "EARN $300 A DAY FROM YOUR PHONE." YOU'RE NOT THE EMPLOYEE.

**Voix off**
[cheerful, imitating] "Hi! We saw your profile. Earn three hundred a day, working from your phone, one hour, no experience." [flat] You're not the employee. You're the product. [explaining] Here's how it plays out. They give you tiny tasks. Like videos, rate hotels. And they pay you. A real twenty dollars. Now you trust them. [tense] Then come the "premium tasks". You just have to put in a little money first. You put in fifty, you get seventy back. You put in five hundred... and the screen says you've made two thousand. [quiet] The screen. Not your bank. [serious] When you try to withdraw, there's a fee. Then a tax. Then another fee. That number on the screen was never money. It was bait with a nice font. [firm] So learn one rule and it kills nearly all of them: a job pays you. The day a job asks you to pay, it's not a job. [practical] Real companies interview you. They don't hire you over a chat app in six minutes. [calm] If you're in one right now, stop sending. Not one more dollar "to unlock the rest". Tell your bank today. [warm] Someone you know is job hunting. Send it to them.

**Visuel :** Chat bubbles with too many smiley faces; $20 lands with a green tick; staircase of tasks where each step costs more; fake balance $2,000 glows, then the screen is lifted like a stage set and there's a wall behind; two arrows, JOB → YOU green, YOU → JOB red.

**Légende :** If a job asks you to pay, it's not a job. Send this to someone who's job hunting. #jobscam #workfromhome #jobsearch #moneytok

### newmoney#20 — Your car payment

**Format :** 2,5D

**Hook :** "ONLY $468 A MONTH." FOR SEVEN YEARS.

**Voix off**
[salesman smile] "What monthly payment are you comfortable with?" [normal voice] That's the most expensive question in a car dealership. And it sounds so kind. [explaining] Take a thirty-thousand-dollar loan at eight percent. Over four years, it's about seven hundred and thirty a month. Ouch. So they stretch it. Seven years. Four hundred and sixty-eight. You breathe. [pause] In four years, you'd have paid about five thousand in interest. In seven, over nine thousand. Same car. Four thousand more, for the pleasure of a smaller number. [serious] And there's a second problem. The car loses value faster than you pay it off. So in year three, you could owe more than it's worth. If you need to sell, you pay to get rid of it. [practical] So change the question. Don't answer with a monthly amount. Say: "What's the total price, everything included, and the interest rate?" Total first. Then rate. Then months. In that order. [firm] And get a loan quote from your own bank before you walk in, so you have something to compare with. [direct] If the total makes you wince, that's not the wrong question. It's the wrong car. [curious] What's your monthly payment, and how long is left?

**Visuel :** Dealer's desk in foreground, a slider between MONTHLY and TOTAL, when one goes down the other goes up; the camera drives along a road with seven year-signs, the car shrinks while the debt bag stays large; receipts 5,155 vs 9,277; three cards in order: TOTAL, RATE, MONTHS.

**Légende :** Never answer "what monthly payment do you want?" Ask this instead. How long is left on yours? #carloan #carbuying #debt #moneytok

### newmoney#21 — Snowball or avalanche

**Format :** FACE CAMÉRA, mise en scène A

**Hook :** FIVE DEBTS. TWO WAYS OUT. ONE IS CHEAPER, ONE ACTUALLY GETS FINISHED.

**Voix off**
[calm] You have several debts and a little extra cash each month. Which one do you attack first? There are two schools, and they fight about it. [explaining] The avalanche says: highest interest rate first. Mathematically, it's the winner. You pay less in total. End of discussion... on paper. [smiling] The snowball says: smallest debt first, whatever the rate. It costs a bit more. But in two months, one debt is gone. Dead. You cross it out. And you feel something you haven't felt in a while: progress. [thoughtful] And debt isn't only a math problem. It's a "don't give up in month five" problem. [practical] So here's how to choose. If you're patient and the numbers keep you going, avalanche. If you've tried before and quit, snowball. The best method is the one you're still doing in a year. [energy] Both start the same way. List every debt: name, amount, rate, minimum. Pay all the minimums. Put every extra dollar on one target. Just one. When it dies, its payment moves to the next. [serious] If you can't even cover the minimums, stop here and call a free nonprofit debt advice service. That's what they're for. [direct] So. Snowball or avalanche?

**Visuel :** Two slopes side by side: a red avalanche hitting the biggest RATE block, a small white ball rolling and growing; list of five debts, the smallest is crossed out with a loud pen stroke; month 5 marker where one figure sits down; a single target with all arrows on it; final split-screen vote.

**Légende :** Snowball or avalanche? Pick your team in the comments. #debtfreejourney #debtpayoff #debtsnowball #moneytok

### newmoney#22 — The deposit you never got back

**Format :** 2,5D

**Hook :** YOUR LANDLORD KEPT YOUR DEPOSIT. ASK FOR ONE THING: THE LIST.

**Voix off**
[firm] You moved out. You cleaned everything. And your landlord says he's keeping the deposit. "Damages." [calm] Okay. Ask for one thing. The list. [explaining] In most places, a landlord can't just keep your money because he feels like it. He has to say what for, and how much. And there's a deadline that depends on where you live. In much of the US, it's somewhere between two weeks and two months. In England, deposits on most tenancies have to be protected in an official scheme, with free help if you disagree. In Australia, the bond is usually held by a state authority, not by him. [serious] And normal wear isn't damage. Faded paint, small marks on the floor, that's called living somewhere. A hole in the door is another story. [practical] So write, don't call. The date you left, your new address, and "please send me an itemized list of deductions". Keep it polite. Add your photos. [energy] No photos? For the next place, film every room the day you get the keys. Slowly. Open the oven. [direct] Two minutes of boring video can be worth a month's rent. [warm] Moving soon, or know someone who is? This one's for the save button.

**Visuel :** Door closes, keys drop, a deposit envelope slides behind a counter; stamp DAMAGES; a list unrolls and most lines are empty; three maps with three clocks; faded wall (green tick) versus hole in door (red); phone filming room after room in one travelling shot, oven door opens.

**Légende :** Security deposit not returned? Ask for the itemized list, in writing. Save this before you move. #renting #tenantrights #securitydeposit #moneytok

### newmoney#23 — Teaching a kid what money is

**Format :** FACE CAMÉRA, mise en scène B

**Hook :** YOUR KID THINKS MONEY COMES FROM A PHONE. FROM WHERE THEY SIT, IT DOES.

**Voix off**
[amused] A little kid sees you tap a phone, and food appears. Tap again, a toy appears. So of course they think the phone makes money. We'd think so too. [thoughtful] We grew up seeing bills leave a wallet. They never see anything leave. That's the lesson we have to put back. [practical] So, three small things. Under seven: use real coins. Three jars. Spend, save, give. Let them carry the coins to the counter themselves. Slow, yes. That's the point. [warm] Around ten: let them make a bad purchase. A cheap toy that breaks the same afternoon. Don't say "I told you so". Just ask, "Would you buy it again?" That question teaches more than any speech. [serious] Teenagers: show them one real bill. Electricity. Let them guess the amount first. Their face is worth the price of the video. And talk about the games that sell invisible things for real money. [quiet] And here's the uncomfortable part. They copy what you do, not what you say. If they see you compare, wait, or say "not today", they'll learn it for free. [curious] What did your parents teach you about money? Or did nobody ever talk about it?

**Visuel :** Child's-eye view, giant phone from which toys pop out; real coins, heavy, fall in three jars; toy breaks, question mark; electricity bill hidden behind a hand, guess $15, reveal; big shadow and small shadow making the same gesture.

**Légende :** 3 ways to teach kids about money, by age. What did your parents teach you? #parenting #kidsandmoney #moneylessons #moneytok

### newmoney#24 — The seven-day list

**Format :** 2,5D

**Hook :** PUT IT IN THE CART. THEN DO NOTHING FOR 7 DAYS.

**Voix off**
[mischievous] Put it in the cart. All of it. The headphones, the lamp, that thing you saw at midnight. Now close the tab, and do nothing for seven days. [explaining] When you want something, most of the pleasure is in the wanting. The picking, the imagining. You get that part for free. Then you pay, the box arrives, and two days later it's just an object that needs a drawer. [serious] And online stores have worked hard to remove every second between "I want" and "I bought". Saved card. One click. "Only three left." They're not selling you a lamp. They're selling you speed. [energy] So put the seconds back. Keep a list on your phone. Item, price, date. After seven days, look at it again. Two things happen. Either you still want it, and you buy it with no guilt at all. Or you read it and think, who wrote this? [amused] That's my favorite one. [practical] And delete your saved card from the sites that get you the most. Standing up to find your wallet is a surprisingly good financial advisor. [light] And yes, sometimes the store emails you a discount for the cart you left. [direct] What's in your cart right now? Confess.

**Visuel :** Cart fills in fast motion, then freezes in ice; timeline of seven doors, the camera passes through each, objects lose their glow one by one until one still shines; ONLY 3 LEFT sign seen from behind, propped up by a stick; a wallet at the end of a long corridor.

**Légende :** The 7-day cart rule. What's sitting in yours right now? Confess. #impulsebuying #nobuy #onlineshopping #moneytok

### newmoney#25 — The real price of waiting

**Format :** FACE CAMÉRA, mise en scène C

**Hook :** SAME $200 A MONTH. START 10 YEARS LATER, END WITH HALF.

**Voix off**
[calm] Two people save exactly the same amount. Two hundred a month. Same return, let's imagine six percent a year. The only difference: one starts at twenty-five, the other at thirty-five. [pause] At sixty-five, the second one has about two hundred thousand. Not bad. [slow] The first one has almost four hundred thousand. [explaining] She put in twenty-four thousand more. And ended up with nearly two hundred thousand more. The rest is time, doing the work while she slept. Growth on growth on growth. [honest] Now, two honest things. Six percent isn't a promise. Real life goes up, down, and sometimes makes you sick to your stomach. And inflation takes its share. This shows how the machine works, it isn't a forecast. [warm] Second. If you're forty and you just did the subtraction in your head, stop. The best moment was earlier. The second best moment is the boring one: this month. [serious] Clear expensive debt first. Then a small cushion. Then let time in. [practical] And you don't have to begin with two hundred. Start with an amount you won't notice, and raise it every year. [curious] How old were you when somebody first explained this to you?

**Visuel :** Two trees planted ten years apart on the same line; two stacks, contributions in white, growth in gold, the gold dwarfs the white; 398,000 vs 201,000; a bumpy road line labelled NOT A PROMISE; clock hands made of small coins.

**Légende :** What 10 years of waiting costs. Illustration at 6% a year, not a promise. How old were you when you learned this? #compoundinterest #investing101 #financialliteracy #moneytok

### newmoney#26 — One and a half percent

**Format :** 2,5D

**Hook :** 1.5% IN FEES SOUNDS LIKE NOTHING. ON $10,000, IT ATE $16,800.

**Voix off**
[soft] "It's only one and a half percent." It's the quietest sentence in finance. [calm] Take ten thousand dollars, left alone for thirty years, with a six percent return before fees. That's an assumption, not a promise. [explaining] In a fund that charges zero point two percent, you end up with about fifty-four thousand. In a fund that charges one point five, about thirty-seven thousand. [pause] Same money. Same market. Nearly seventeen thousand dollars of difference, and nobody ever sent you an invoice. [serious] That's the trick. You never see a fee leave. It's taken from the inside, a little every day. And you don't only lose the fee, you lose everything it would have grown into. [practical] So whatever you invest in, and that's your decision, ask three questions first. What's the total yearly cost, in percent? Is there a fee to get in or out? And who gets paid if I say yes? [dry] That last one makes meetings much shorter. [direct] You'll find the yearly cost in the fund's official document. Look for "expense ratio" or "ongoing charges". [curious] Do you know what yours is? Go look. I'll be in the comments.

**Visuel :** Two ice blocks under the same sun, one with a tiny drip; the camera descends thirty floors, one per year, the drip has carved the block; figures 54,300 and 37,500; an invoice that is blank; magnifier on EXPENSE RATIO; three question cards.

**Légende :** The fee you never see leave. Illustration: $10,000, 6% before fees, 30 years. Do you know yours? #investingtips #fees #expenseratio #moneytok

### newmoney#27 — Free money at work

**Format :** FACE CAMÉRA, mise en scène D

**Hook :** YOUR EMPLOYER MAY OWE YOU MONEY. BUT ONLY IF YOU GO FIRST.

**Voix off**
[conspiratorial] There's a kind of money at work that only shows up if you move first. [explaining] In the US, many employers match what you put in your retirement plan, up to a limit. You put in a hundred, they add fifty, or a hundred. If you put in nothing, they add nothing. And no one from HR is going to tap you on the shoulder. [energy] Think about it. Someone offers to add fifty cents to every dollar you save. You'd run. But because it's written on page fourteen of a PDF, we don't. [calm] In the UK, if you're enrolled in the workplace pension, your employer usually has to pay in at least three percent. Some match more if you raise yours. Ask. In Australia, employers must pay twelve percent super on top of ordinary earnings. There, your job is to check it's really arriving. [serious] Two cautions. The money is meant for later, so you usually can't touch it early without a cost. And in the US, the match can take a few years to be fully yours. Ask about "vesting". [direct] So tomorrow, one email. "What do you match, and am I getting all of it?" [curious] Does your company match? How much?

**Visuel :** Hand puts a coin on a desk, a second coin slides out from a drawer by itself; no coin, drawer stays shut, dust; giant PDF, page 14 glowing; three flags with MATCH, 3% MINIMUM, 12% SUPER; padlock with a small calendar; one-line email flies off.

**Légende :** One email to HR: "What do you match, and am I getting all of it?" Does yours match? #401k #workplacepension #superannuation #moneytok

### newmoney#28 — The same call, every year

**Format :** 2,5D

**Hook :** ONE PHONE CALL. FOUR SENTENCES. YOUR INTERNET BILL GOES DOWN.

**Voix off**
[confident] Your internet bill went up again. Nothing got faster. So let's make one phone call. Four sentences. Write them down. [clear, slow] One. "Hi, my bill went up and I'm thinking about leaving." Two. "I've seen this price at another company," and you name it. A real one. Three. "What can you do to keep me?" [pause] And four... is silence. [amused] Four is the hardest. They'll say "let me check". Let them check. [explaining] Often the first person can't do much. So ask, politely, for the cancellation or retention team. That's where the better offers tend to live. Their job is to keep you. [practical] Be nice. The person on the phone didn't raise your price, and people help people they like. [serious] When you get a deal, ask two things: how long does it last, and does it lock me in? Then get it in an email. Put the end date in your calendar, because on that day the price climbs back up. [balanced] And if they say no? You already found the other company. Leave. That's allowed. [direct] Twenty minutes, once a year. Internet, phone, TV. [cheeky] Report back. I want to see screenshots.

**Visuel :** Phone cord stretches through layered office corridors to a door RETENTION; the four sentences land as heavy blocks, the fourth block is empty; price needle trembles then drops; calendar with END DATE pinned; exit door wide open with a light behind.

**Légende :** The 4-sentence call. Try it this week and report back with your new price. #lowerbills #internetbill #lifehacks #moneytok

### newmoney#29 — When you die, your phone dies too

**Format :** FACE CAMÉRA, mise en scène E

**Hook :** IF YOU DISAPPEARED TOMORROW, COULD ANYONE PAY YOUR RENT?

**Voix off**
[gentle, serious] Strange question. If you were in the hospital tomorrow, unconscious for two weeks... could anyone pay your rent? [quiet] Would they know which bank? Which day? Would they even get past your lock screen? [explaining] We put our whole life behind one face and six digits. It's safe. So safe that the people who love us can be locked out when they need to help. [practical] So make one page. One. Not your passwords, never your passwords. Just a map. Which banks you use. Which bills leave, and when. Your insurance, with the policy number. Your landlord, your boss, one friend to call. Where the important papers are. [warm] Print it. Put it in an envelope, and tell one person you trust where that envelope is. [practical] On your phone, set up a legacy or emergency contact. It takes three minutes, both major systems have a version of it. And check who's named on your insurance and retirement accounts. You'd be amazed how many exes are still in there. [soft] It's not a dark thing to do. It's a love letter with account names in it. [gentle] Who would you give the envelope to?

**Visuel :** Phone locked in the dark, someone knocks on the glass from outside; one sheet of paper with a simple hand-drawn map: BANK, BILLS, INSURANCE, PEOPLE; the word PASSWORDS crossed out; envelope into a drawer; an old photo frame labelled EX still attached to a policy; two hands exchange the envelope.

**Légende :** One page, no passwords, one person you trust. Who would you give the envelope to? #lifeadmin #familyfinance #planning #moneytok

### newmoney#30 — Buying cheap, twice

**Format :** 2,5D

**Hook :** THE $30 SHOES COST MORE THAN THE $120 SHOES.

**Voix off**
[storyteller] Two people buy shoes. One pays thirty dollars. The other, a hundred and twenty. Who's better with money? [pause] Wait a year. [explaining] The thirty-dollar pair dies in three months. So he buys another. And another. By the end of year one, he's spent a hundred and twenty too. By the end of year two, two hundred and forty. And she's still wearing the same pair. [thoughtful] There's something unfair in this. Being short of money can make everything more expensive. You buy small, you buy often, you buy again. That's not a lack of discipline. It's a lack of a hundred and twenty dollars on the right day. [practical] So here's the tool: cost per use. Price, divided by how many times you'll really use it. The coat you'll wear a hundred times at two hundred is two dollars a wear. The party outfit at eighty, worn once, is eighty. [balanced] Careful, though. Expensive isn't the same as good. Read reviews from people who've owned it for a year, not a week. And secondhand quality often beats new and cheap. [direct] Spend on what's between you and the ground: shoes, mattress, tires. [curious] What's the best thing you ever bought, per use?

**Visuel :** Shoe graveyard, pairs fall one after another with a counter 30, 60, 90, 120, 150; one pair walks straight through all seasons; formula PRICE ÷ USES in neon; coat $2 vs party outfit $80; three objects touching the ground line.

**Légende :** Cost per use changes how you shop. What's the best thing you ever bought, per use? #costperuse #qualityoverquantity #smartshopping #moneytok

### newmoney#31 — What the jackpot really looks like

**Format :** FACE CAMÉRA, mise en scène A

**Hook :** 1 IN 292 MILLION. LET ME SHOW YOU HOW FAR THAT IS.

**Voix off**
[curious] The odds of winning the US Powerball jackpot: one in two hundred and ninety-two million. It's just a sentence. So let's make it a place. [slow, vivid] Imagine every second is one ticket. You start checking them, day and night, no sleep. One ticket per second. You'd finish after about nine years. And only one of those seconds was the winner. [impressed] The UK Lotto is about one in forty-five million. Kinder. At one ticket a second, that's still nearly a year and a half of not sleeping. [balanced] I'm not here to take away your ticket. Two dollars for three days of imagining a different life, honestly, there are worse deals. That's entertainment. [serious] The problem starts when it becomes the plan. When it's thirty a week, and it's the rent, and "this time I feel it". The balls don't know you. They don't remember last week. No number is due. [practical] So give it a budget, like a movie. When the movie's over, you go home. [gentle] And if you're playing to win back what you lost, that's not a game anymore. There are free, confidential gambling helplines in every one of our countries. Use them. [light] If you won, who would you call first?

**Visuel :** Black screen, one white dot per second, the camera pulls back over years, a sea of 292 million dots, one gold; calendar pages flying, 9 YEARS; UK version 1.4 YEARS; lottery balls with no eyes and no memory; cinema ticket next to lottery ticket; helpline icon, calm blue.

**Légende :** 1 in 292 million, in seconds. If you won, who would you call first? #lottery #powerball #odds #moneytok

### newmoney#32 — The house edge in your pocket

**Format :** 2,5D

**Hook :** YOU CAN BE RIGHT HALF THE TIME AND STILL LOSE EVERY YEAR.

**Voix off**
[calm] Flip a coin. Heads or tails. If I pay you fair, you bet a hundred to win a hundred. Now watch what a sportsbook does with the same coin. [explaining] You bet a hundred and ten... to win a hundred. That's it. That's the whole business. That little ten is where they live. [slow] So you can be right five times out of ten, exactly like a coin, and be down fifty dollars. To just break even, you need to be right more than fifty-two percent of the time. For years. Against people whose full-time job is setting those lines. [serious] And then there are parlays. Three, four, five picks together, big number on the screen. The edge multiplies with every leg you add. That's why they put them on the front page. [honest] Can you win tonight? Sure. That's what keeps it alive. Over a season, the math collects. [practical] If you bet, make it a fun budget you've already said goodbye to. Never chase a loss. And once a month, open your history and look at the total. Not the wins you remember. The total. [quiet] If you're scared to open that page, you already know. Free help exists, use it. [direct] Send this to the friend with "a system".

**Visuel :** Coin spinning in close-up, two sides glow equally; a thin slice is shaved off the coin at every spin; scoreboard 5-5 and yet −$50; tower of parlay blocks leaning more with each leg; phone page HISTORY behind a curtain, the curtain opens.

**Légende :** 5 right, 5 wrong, down $50. That's the edge. Send it to the friend with "a system". #sportsbetting #parlay #gamblingawareness #moneytok

### newmoney#33 — Doubling your money, the quick math

**Format :** FACE CAMÉRA, mise en scène B

**Hook :** SOMEONE PROMISES TO DOUBLE YOUR MONEY IN A YEAR. DO THIS IN YOUR HEAD.

**Voix off**
[quick, playful] Here's a trick that takes two seconds and has saved people their savings. It's called the rule of seventy-two. [explaining] Take seventy-two. Divide it by the yearly rate. That's roughly how many years your money takes to double. Four percent? Eighteen years. Six percent? Twelve. Eight? Nine. [curious] Now run it backwards. Someone in your messages says he'll double your money in one year. Seventy-two divided by one. He's promising you seventy-two percent. Every year. With a photo of a rented car. [flat] No one who can do that needs your five hundred dollars. [serious] And it works against you, too. A credit card at twenty-four percent? Seventy-two divided by twenty-four. If nothing gets paid, the debt doubles in about three years. [thoughtful] Even prices follow it. At three percent inflation, what costs a hundred today costs about two hundred in twenty-four years. Money under a mattress is quietly melting. [practical] It's an approximation, and it drifts at very high rates. But it's enough to know when somebody is lying to you at a barbecue. [energy] So, quick quiz. Your savings account pays three percent. How many years to double? First right answer wins my respect.

**Visuel :** Big gold 72 on a chalk-black background, divisions snap in: 4→18, 6→12, 8→9; message bubble DOUBLE IN 1 YEAR gets scanned by the 72 and turns red; card at 24% doubles in 3 years; mattress with melting bills; final quiz card 72 ÷ 3 = ?

**Légende :** Rule of 72. Quick quiz: at 3%, how many years to double? #ruleof72 #mentalmath #investing101 #moneytok

### newmoney#34 — The extended warranty question

**Format :** 2,5D

**Hook :** "DO YOU WANT TO PROTECT IT?" SAY THIS BACK.

**Voix off**
[cashier voice] "Would you like to protect it for just thirty-nine ninety-nine?" [normal] Notice the verb. Protect. Say no and you feel like a bad parent to a toaster. [explaining] That extra warranty is often very good business for the store, because so many people never use it. And part of what it covers, you may already have. [calm] In the UK and Australia, the law already gives you rights when something is faulty, for a reasonable time, and the seller can't talk you out of them. In the US, there's the manufacturer's warranty, and some credit cards add extra time on top for free. [practical] So say this: "What does it cover that I don't already have?" Then wait. Theft? Drops? Water? If you get a clear answer and you truly need it, fine, it might be worth it. If the answer is "peace of mind", keep your forty dollars. [energy] Better idea. Put that forty in a "things break" jar every time you say no. After three or four gadgets, you've insured everything yourself. [smiling] And if nothing breaks, you keep it. Try getting that from the store. [practical] One habit though: photograph every receipt. [curious] Ever actually used an extended warranty? Tell me the story.

**Visuel :** Toaster wrapped in a tiny blanket with sad eyes; the camera passes behind the checkout: layers of shields already around it, LAW, MAKER, CARD, a fourth identical shield with a price tag; jar THINGS BREAK gets $40 each time a NO stamp lands; receipt photographed, flash.

**Légende :** Ask "what does it cover that I don't already have?" Ever actually used one? #extendedwarranty #consumerrights #shoppinghacks #moneytok

### newmoney#35 — Quitting without falling

**Format :** FACE CAMÉRA, mise en scène C

**Hook :** BEFORE YOU QUIT YOUR JOB, BUY YOURSELF ONE MONTH.

**Voix off**
[understanding] You want to quit. I know. You've written the message in your head forty times. [calm] Before you send it, buy yourself one month. [explaining] Not a month of patience. A month of money. Because the difference between quitting and escaping is how long you can say no to the next bad job. [practical] So do this quietly. Step one: your survival number. Rent, food, power, phone, transport, minimum debt payments. Nothing else. That's the cost of one month of freedom. [energy] Step two: this month, live on that number, while you're still paid. It's a rehearsal. And whatever's left goes into the freedom pot. [serious] Step three: check what you lose. In the US, health insurance may be tied to your job, so know the date it ends and what replacing it costs. In the UK and Australia, check your notice period and unused vacation days. And in most places, quitting can block or delay unemployment money, so find out before, not after. [firm] Step four: apply while employed. It's easier to negotiate when you don't need it. [warm] Then send the message. Calm. Two lines. No revenge. Industries are small. [curious] How many months could you last if you quit today?

**Visuel :** Draft message I QUIT with a trembling thumb; an hourglass filled with coins; full screen checklist of six essentials, everything else greys out; four stepping stones across dark water, the figure crosses without falling; short, polite message sent, green.

**Légende :** Quit with a runway, not a parachute you hope opens. How many months could you last? #quitmyjob #careerchange #financialfreedom #moneytok

### newmoney#36 — A side hustle that starts tonight

**Format :** 2,5D

**Hook :** STOP LOOKING FOR A BUSINESS IDEA. PEOPLE ALREADY ASK YOU FOR IT.

**Voix off**
[energetic] Stop looking for a business idea. Seriously. Close the video about dropshipping. [curious] Tell me something. What do people ask you for help with? For free? Fixing a phone. Writing a CV. Braiding hair. Moving a couch. Explaining a form. [direct] That's it. That's the business. You've already done the market research, and you didn't even charge for it. [practical] Here's how you start this week. One: choose one thing. Not five. Two: write a sentence your aunt would understand. "I fix slow laptops, in one evening, sixty dollars." Three: send it to twenty people who know you. Not strangers, people who already trust you. [honest] Most won't answer. Two will say "my cousin needs that". That's how it begins. No logo, no website, no business cards. [serious] Then two grown-up rules. Put part of every payment aside for tax, in a separate account, from the first dollar. And check that your job contract allows it. [thoughtful] Will it make you rich? Probably not. But an extra two hundred a month that you control changes how you walk into work on Monday. [direct] So, one sentence. What do people always ask you to do? Write it below. You might get your first client.

**Visuel :** Folder BUSINESS IDEAS thrown into deep space; speech bubbles from friends fly in layers toward the camera (phone, scissors, sofa, form); one bubble turns gold; the sentence writes itself; 20 envelopes leave, 2 come back lit; coin splits, part goes into a box TAX.

**Légende :** What do people always ask you to do for free? Write it in one sentence below. #sidehustle #extraincome #smallbusiness #moneytok

### newmoney#37 — Crypto, before the first click

**Format :** FACE CAMÉRA, mise en scène D

**Hook :** BEFORE YOUR FIRST CRYPTO, ANSWER ONE QUESTION. OUT LOUD.

**Voix off**
[neutral, steady] I'm not going to tell you to buy crypto. I'm not going to tell you not to. I'm going to ask you one question. [pause] If this money is gone in the morning, all of it, what changes in your life? [quiet] If the answer is rent, food, or a fight at home, you have your answer. [explaining] It can climb fast. It can also lose more than half of its value, and it has, several times, including the biggest names. Smaller coins can go to zero and simply never come back. [serious] It isn't a bank account. If a platform collapses or gets hacked, the protection that covers your savings usually doesn't cover this. If you send it to the wrong address, there's no number to call. [firm] And the scams follow the hype. Anyone who guarantees a return, anyone who messages you first, anyone who needs you to hurry. Three times no. [practical] If you still want to try, go small, use a platform that's registered in your country, never with borrowed money. And write down today the price at which you'd stop, both up and down. Because in the moment, you won't be thinking. [calm] And yes, in our countries, gains are usually taxed. [curious] What made you want to get in?

**Visuel :** Single question on black; roller-coaster line that the presenter watches without expression; safety net labelled SAVINGS PROTECTION that stops just before the crypto platform; three red no-signs: GUARANTEED, THEY MESSAGED FIRST, HURRY; paper note with two handwritten limits, folded.

**Légende :** Not advice, just the question nobody asks first. What made you want to get in? #crypto #cryptobeginner #investingbasics #moneytok

### newmoney#38 — The fake version of a store

**Format :** 2,5D

**Hook :** 80% OFF, CLOSING DOWN, FREE SHIPPING. THE STORE NEVER EXISTED.

**Voix off**
[friendly, then darker] A cute little family store. "After twenty-six years, we're closing. Everything eighty percent off." An old couple in the photo. You're touched. You buy a coat. [cold] The couple was generated. The store doesn't exist. And the coat, if it comes at all, is a thin copy of the picture. [explaining] These sites are built in an afternoon, pushed with ads, and gone in a few weeks. New name, same photo, same tears. [practical] So thirty seconds, before you pay. One: look for a real address and a returns policy, and read it. If returns go to the other side of the world at your cost, that's the answer. Two: search the store's name with the word "scam" or "reviews". Three: check the photos with an image search. The same coat on forty sites? Leave. [serious] Four: how do they want to be paid? Card or a service with buyer protection, fine. Bank transfer, gift cards, crypto? Close it. [firm] And be careful with the emotion. A sad story plus a countdown isn't a sale. It's a script. [practical] Already paid? Ask your card company about a chargeback, quickly. [curious] What did you order, and what actually arrived? Show us.

**Visuel :** Cozy storefront in warm layers; the camera moves sideways and reveals it's a flat stage set with poles behind; coat in photo vs thin coat; countdown resets by itself; four checks light up; payment icons sorted, green and red; the set is folded into a suitcase and rolled away to a new street.

**Légende :** What you ordered vs what arrived. Show us the damage. #onlineshopping #fakestore #scamalert #moneytok

### newmoney#39 — Buying time from yourself

**Format :** FACE CAMÉRA, mise en scène E

**Hook :** YOU DON'T EARN $20 AN HOUR. DO THE REAL MATH.

**Voix off**
[calm] You think you earn twenty dollars an hour. Let's check. [explaining] Take your pay after tax. Say, sixteen. Now add the hours nobody pays you for. The commute. Getting ready. The hour on the couch when you're too tired to speak. Eight paid hours became ten and a half. [practical] Then subtract what the job costs you. Gas, lunch, parking, those clothes. Say fifteen a day. [slow] So, a hundred and twenty-eight dollars, minus fifteen, divided by ten and a half. You earn... ten dollars and seventy-six cents an hour. [pause] That's your real number. [thoughtful] And it's not to depress you. It's the most useful number you own. Because now, prices speak your language. That two-hundred-dollar gadget isn't two hundred dollars. It's nineteen hours of your life. Almost two full days. [warm] Sometimes the answer is yes! Nineteen hours for a weekend with your friends? Take my hours. [serious] And it works on job offers too. A job that pays a bit less but is ten minutes away can pay you more. [direct] Calculate yours tonight. Then look at the last thing you bought and count it in hours. [curious] How many hours was it? And was it worth it?

**Visuel :** Hourly rate $20 peels like an onion: tax, commute, tired sofa, gas, lunch; clock stretches from 8 to 10.5; formula on full screen (128 − 15) ÷ 10.5 = 10.76; gadget's price tag flips to 19 HOURS; weekend with friends, tag 19 HOURS in green.

**Légende :** Your real hourly wage. Count the last thing you bought in hours. Was it worth it? #hourlywage #worklifebalance #moneymindset #moneytok

### newmoney#40 — The money mule

**Format :** 2,5D

**Hook :** "CAN I USE YOUR ACCOUNT FOR ONE TRANSFER?" SAY NO. EVEN TO A FRIEND.

**Voix off**
[casual, imitating] "Hey, quick favor. My account's blocked. Can someone send my money to you? Keep a hundred for the trouble." [firm] Say no. Even if you like him. Especially if you like him. [explaining] That money probably belongs to someone who just got scammed. A retired teacher. A family's deposit. It needs to pass through clean accounts so nobody can follow it. Yours is clean. For now. [serious] It's called being a money mule. And when the bank follows the trail, it doesn't stop at him. He's gone, he used a fake name. It stops at you. [heavy] Your account can be closed. Opening another one gets very hard. And you can be prosecuted, even if you say you didn't know. [quiet] They look for students, people who are new in the country, people who need a hundred. They're patient. They're friendly. Sometimes they're dating you. [practical] So the rule has no exceptions. Nobody else's money goes through your account. Nobody else uses your card, your login, or your phone. [direct] If it already happened, don't send the money on. Don't spend it. Call your bank and tell them everything. Being first to speak matters. [warm] Send this to someone in their first year of college.

**Visuel :** Friendly chat bubble with a hook hidden inside; the camera follows a red thread through four accounts in depth, and the thread knots around one figure while the others vanish; bank door closes, second and third doors too; stone-solid NO; phone call to the bank, thread cut, green.

**Légende :** Nobody else's money goes through your account. No exceptions. Send this to a student. #moneymule #studentlife #scamawareness #moneytok

### newmoney#41 — What rich looks like

**Format :** FACE CAMÉRA, mise en scène A

**Hook :** THE GUY WITH THE CAR ISN'T RICH. HE'S RENTING THE FEELING.

**Voix off**
[observing] You see the car. You see the watch. You think, he's made it. [calm] What you're seeing is money that already left. [explaining] A sixty-thousand-dollar car doesn't tell you someone has sixty thousand dollars. It tells you that they had it, or that they owe it. Real wealth is the part you can't see. The bill that doesn't scare you. The boss you can say no to. The Sunday evening with no knot in your stomach. [amused] None of that photographs well. That's why nobody posts it. [serious] And the danger isn't envy. It's comparison. You take your whole messy month and you compare it with someone's best eleven seconds. You'll always lose. Then you buy something to feel less behind, and now you really are. [practical] So try this. Unfollow three accounts that make you want to buy things. Just three. Watch what happens to your cart in a month. [thoughtful] And choose your own signs of rich. Mine is boring. It's filling the tank without looking at the price. [warm] You don't have to want what they want. You're allowed to want less, louder. [curious] So what does rich mean to you? Not the internet's answer. Yours.

**Visuel :** Supercar in full neon, a side view shows it's a cardboard cut-out with a rope and a bill at the end; invisible things drawn in thin white line: calm, sleep, NO; the 11 seconds as a tiny window in a wall of thirty days; three accounts swiped away; petrol pump counter blurred, figure whistling.

**Légende :** What does rich mean to you? Not the internet's answer. Yours. #richvswealthy #moneymindset #comparison #moneytok

### newmoney#42 — The one-page money map

**Format :** 2,5D

**Hook :** 3 ACCOUNTS. 3 JOBS. YOU NEVER HAVE TO BUDGET AGAIN.

**Voix off**
[bright] If you've quit every budgeting app you ever downloaded, good news. You don't need an app. You need three accounts. [explaining] Right now, probably, everything lives in one. Rent money next to pizza money. So when you look at your balance, it's lying to you. It says eight hundred. Six hundred of that already belongs to somebody else. [practical] So give each dollar a room. Account one: bills. Your pay lands here. Rent, power, phone, insurance all leave from here. You don't carry its card. [energy] Account two: life. Every week, same day, a fixed amount moves in. Groceries, coffee, fun. This is the only card in your pocket. When it's empty, the week is over. No math, no guilt. [calm] Account three: later. A small automatic transfer on payday. You don't look at it. Different bank if you're weak. I am. [honest] The first month will be wrong. You'll set the weekly amount too low, or forget a yearly bill. Fix it, keep going. By month three, it runs without you. [reassuring] Check that the accounts have no monthly fee. Plenty don't. [direct] One hour to set up. Which one are you missing? One, two, or three?

**Visuel :** One glass jar with all coins mixed, label 800 flickers and lies; the camera flies inside and the jar becomes a house with three rooms: BILLS (locked), LIFE (door open, weekly tap), LATER (attic, dark, growing); a single card in a pocket; dials adjusted from month 1 to month 3; one hour clock.

**Légende :** Bills, life, later. Which account are you missing: 1, 2 or 3? #budgetingtips #moneysystem #bankaccounts #moneytok

### newmoney#43 — The words that cost money

**Format :** FACE CAMÉRA, mise en scène B

**Hook :** FOUR WORDS ON A MENU, A CONTRACT AND AN APP. ALL COST YOU MONEY.

**Voix off**
[detective tone] Some words are there to make you spend. Once you hear them, you can't unhear them. [energy] Number one: "up to". Up to seventy percent off. One sock is seventy off. The rest is ten. [quick] Number two: "from". From nineteen dollars. The seat with no legroom, no bag, on a Tuesday at five in the morning. [amused] Number three: "free". Free with a purchase. Free for thirty days. Free shipping over fifty, so you add a candle you don't want to save six dollars on delivery. You didn't save six. You spent eighteen. [serious] And number four, the dangerous one. "Introductory". Introductory rate, introductory price. It means the real price is hiding behind it, with a date. Always ask: and after that? [explaining] None of this is illegal. It's just language doing its job. It works because we read the big word and let our eyes slide over the small one. [practical] So train yourself. When you see one of those four, stop, and find the number behind it. How many items? Which day? After how long? How much then? [grinning] Try it for one day. You'll see them everywhere, it's like a curse. [direct] Which word gets you every time?

**Visuel :** Neon street sign alphabet; each of the four words lights up as a trap door: UP TO (one sock), FROM (tiny seat), FREE (candle pushes the total up: +18 to save 6), INTRODUCTORY (curtain with a date behind); subtitles hunt for the small word; the city at the end full of the four words.

**Légende :** Up to. From. Free. Introductory. Which one gets you every time? #marketingtricks #consumerpsychology #shoppingtips #moneytok

### newmoney#44 — Your statement in three colors

**Format :** 2,5D

**Hook :** PRINT ONE BANK STATEMENT. THREE HIGHLIGHTERS. BRACE YOURSELF.

**Voix off**
[inviting] This one's a little game, and it stings. You need one bank statement and three highlighters. [practical] Blue for fixed. Rent, insurance, phone, loans. The things that come back every month whether you're happy or not. [calm] Green for needed, but flexible. Food, transport, pharmacy. You need them, you control how much. [pause] And red... for "I didn't really decide that". Deliveries. Fees. The app that renewed. The four small purchases on a sad Thursday. [explaining] Go line by line. Don't judge, just color. Then add up each one. [quiet] Most people aren't shocked by one big red thing. It's the small one that shows up nineteen times. [serious] Now don't kill all the red. A life with no red is a punishment, and you'll quit in a week. Pick one line. The most frequent. Cut it in half next month. Only that one. [energy] Then look for two more things: a payment you don't recognize, question it with your bank today, and a day when it all goes wrong. For a lot of people, it's payday itself. [warm] Do it with someone, it's funnier. Compare your reds. No judging. [curious] What's the thing that showed up the most on yours?

**Visuel :** Statement unrolls like a road in depth; the camera drives over it while three colors paint the lines; totals rise as three towers, the red one made of tiny bricks; one brick type repeated 19 times lights up and halves; unknown payment with a question mark; two statements side by side, laughter icon.

**Légende :** Blue, green, red. What showed up the most on yours? No judging. #bankstatement #spendingcheck #budgeting #moneytok

### newmoney#45 — If I had to start again

**Format :** FACE CAMÉRA, mise en scène C

**Hook :** ZERO DOLLARS. NO SAVINGS. HERE ARE MY FIRST FIVE MOVES.

**Voix off**
[steady] Zero in the bank. Nobody to call. If I had to start again tomorrow, here's exactly what I'd do, in this order. [clear] Move one: find my survival number. Rent, food, power, transport. One number. You can't fight something you haven't measured. [energy] Move two: go get what's already mine. Unclaimed money, a deposit I never got back, the match at work, a mistake on my pay stub. Nobody's going to bring it to me. [practical] Move three: one bad day. Before investing, before anything clever, enough cash for the most likely disaster. [firm] Move four: kill the most expensive debt. Every extra dollar on one target. The minimum on the rest. [thoughtful] Move five: buy one skill. Not a course that promises freedom. A skill somebody pays for this month, that I can practice in the evening. [serious] And one thing I'd protect like a passport: my name. No loans I don't understand, no strangers' money in my account, no codes read over the phone. [warm] None of it is clever. It's five boring moves, and boring works. You don't need to be ahead. You just need to be one move further than last month. [direct] Which move are you on? One to five. I read all of them.

**Visuel :** Empty black room, a single 0 on the floor; five floor tiles light up one after another under the presenter's voice, each with its icon: ruler, magnifier, umbrella, target, tool; the 0 becomes the start of a road; passport with a name glowing; final row 1 2 3 4 5 waiting for an answer.

**Légende :** Five moves from zero. Which one are you on, 1 to 5? I read all of them. #startingover #personalfinance #moneyplan #moneytok
