# Lingua

Application web installable (PWA) pour **apprendre des langues depuis le français** :
anglais, espagnol, indonésien, népalais et arabe.

- Fonctionne sur téléphone et ordinateur, **hors ligne** une fois ouverte.
- Aucun compte : la progression reste **sur l’appareil** (export / import possible).
- **1 435 cartes** (mots, lettres, phrases) en 93 paquets et **32 dialogues**, du niveau A1 au B2 (niveaux indicatifs).

| Langue | Paquets | Cartes | Remarque |
|---|---|---|---|
| Anglais | 32 | 485 | A1–A2 : bases pour débutants (exemples traduits) · B1–B2 : conversation, voyage, montagne, plongée, faux amis, phrasal verbs, tournures |
| Espagnol | 16 | 255 | A1–B2 : famille, maison, santé, montagne, mer & plongée, récit au passé |
| Indonésien | 14 | 230 | A1–B1 : famille, marché, volcans, mer & plongée, phrases polies |
| Népalais | 16 | 243 | Alphabet devanagari + A1–B1 (santé, trek, lacs & rivières…) · **à faire relire** |
| Arabe | 15 | 222 | Alphabet + arabe standard (montagne & désert, mer & plongée…) · **à faire relire** |

Chaque langue a aussi 5 à 10 **dialogues** (audio, traduction, questions de compréhension)
et un paquet **« Construire des phrases »** avec sa fiche de grammaire.

## Test de niveau

Sur la page d’une langue, « Test de niveau » propose 5 mots par niveau (A1, puis A2, B1…), dans les deux sens.
On monte d’un niveau tant qu’on répond juste à 4 mots sur 5 ; au premier niveau raté, on s’arrête. « Je ne sais pas » évite de deviner.
Le niveau trouvé devient le **point de départ** : le parcours et les nouveaux mots du jour commencent là, et les unités d’avant restent ouvertes.
C’est une estimation à partir du vocabulaire de Lingua, pas un test officiel ; on peut le refaire à tout moment.

## Parcours

Chaque langue a un **parcours** en unités courtes : l’alphabet (népalais, arabe), puis A1 → B2.
Une unité regroupe 2 ou 3 thèmes et se termine par un **dialogue** qui sert d’étape de validation.
Un thème est validé quand chaque carte a été réussie au moins une fois ; un dialogue, avec au moins 2 bonnes réponses sur 3.
L’étape suivante est mise en avant, mais toutes restent ouvertes ; chaque unité a son quiz.

## TOEIC blanc (anglais)

Sur la page Anglais, « TOEIC blanc » reprend le **format du TOEIC Listening & Reading**. Il compte 7 parties :

| Section | Parties |
|---|---|
| Écoute | 1 photographies, 2 questions-réponses, 3 conversations, 4 exposés |
| Lecture | 5 phrases à compléter, 6 textes à compléter, 7 compréhension écrite |

Deux tests blancs sont proposés (n°1 et n°2), chacun en version réduite : 50 questions originales au lieu de 200.

- **Test blanc** (environ 35 min) :
  - l'audio est joué une seule fois et, aux parties 1 et 2, les réponses ne sont pas écrites, comme à l'examen ;
  - la lecture est chronométrée (19 min) ;
  - à la fin : un score **estimé** sur 990 avec une fourchette, le niveau CECRL de chaque section, le détail par partie et une correction expliquée en français.
- **Entraînement par partie** : les questions des deux tests, avec correction immédiate, réécoute et transcription.
- Les voix alternent plusieurs accents anglais quand l'appareil en a.

La partie 1 utilise de vraies photos sous licence libre (CC0, CC BY, CC BY-SA) venant de Wikimedia Commons, réduites à 960 px, avec l’auteur, la licence et la page source affichés sous chaque photo et dans « Crédits des photos » (accueil du TOEIC).

Ce ne sont pas les questions officielles : elles appartiennent à ETS et ne sont pas publiques. Le score n'a donc rien d'officiel.

La conversion des bonnes réponses en score est une estimation de Lingua. ETS, lui, utilise une table propre à chaque version du test, qui n'est pas publiée.

Les niveaux CECRL suivent les seuils minimaux publiés par ETS :

| Section | A1 | A2 | B1 | B2 | C1 |
|---|---|---|---|---|---|
| Écoute | 60 | 110 | 275 | 400 | 490 |
| Lecture | 60 | 115 | 275 | 385 | 455 |

Sources :
- ETS, « Mapping the TOEIC tests on the CEFR » ;
- IIBC (organisme du TOEIC au Japon), page « TOEIC Listening & Reading Test : format » ;
- brochure ETS sur le format (accents).

ETS propose aussi des tests d'exemple officiels gratuits sur sa page de préparation.

## Mode Enfant (2–5 ans, 5 langues)

Un espace séparé pour éveiller un tout-petit francophone à l’anglais, l’espagnol, l’indonésien, le népalais ou l’arabe, **avec un parent à côté** :

- séances de 2 à 7 minutes : bonjour, découverte en contexte (« Look! A ball! »), « Where is the ball? », toucher l’image, « What’s this? » (facultatif), même mot sous une autre image, **mission dans la vraie vie**, au revoir ;
- **jamais de correction négative** : après une erreur ou un silence, l’app montre et redit la bonne réponse ;
- 20 premiers mots et 5 missions dans chaque langue (népalais et arabe **à faire relire**, avec transcription pour le parent) ; la progression est gardée séparément pour chaque langue ; sept scores par mot (compréhension, production… suivis séparément) ; un mot n’est « acquis » qu’après des réussites sur plusieurs jours ;
- pas de vies, de séries ni de chrono : juste un autocollant par séance ;
- sortie protégée : appui long sur « Parent » puis un petit calcul ;
- espace parent : conseil du jour, résumé de la semaine, mots compris / dits, missions, suppression complète du profil ;
- données minimales (prénom ou surnom, mois de naissance), stockées sur l’appareil, séparément de la progression adulte. Ni photo, ni voix.

Lingua ne peut pas évaluer le développement du langage : pour toute question, parlez-en à un professionnel de santé.
Détails, architecture et plan V1 : [`docs/mode-enfant.md`](docs/mode-enfant.md).

## Ajouter ses propres mots

Sur la page d’une langue, « Ajouter un mot » : on saisit un mot découvert (en français ou dans la langue).
Lingua cherche d’abord dans sa base (paquets officiels et mots déjà ajoutés, dans les deux sens, translittération comprise) :

- **déjà présent** → sa traduction s’affiche, et on peut l’ajouter aux mots du jour (ou le réviser aujourd’hui s’il est déjà appris) ;
- **orthographe proche** → « Tu voulais dire… ? » ;
- **nouveau** → on saisit la traduction, ou on demande une proposition au service gratuit MyMemory
  (le mot lui est alors envoyé ; limites publiées : environ 5 000 caractères par jour). Une traduction automatique est marquée « à vérifier ».

Les mots ajoutés rejoignent le paquet « Mes mots » et passent **en premier** dans les nouveaux mots du jour, en plus du quota.

## Exercices

La séance du jour mélange révisions et nouveaux mots. Chaque mot suit une **difficulté progressive** :

1. **Découverte** : le mot, sa traduction, une phrase d’exemple traduite, l’audio.
2. **Reconnaître** : QCM dans les deux sens (intrus pris dans le même thème).
3. **En contexte** : phrase à trous, en QCM puis à écrire.
4. **Produire** : écrire la traduction (petites fautes de frappe tolérées, translittération acceptée pour le népalais et l’arabe), comprendre à l’oral.

Les **phrases** se remettent dans l’ordre, s’écrivent et se **répètent à voix haute** (« À toi de le dire »).

**Sauvegarde complète** (Réglages) : un seul fichier JSON réunit tous les profils et leur progression, les TOEIC blancs, le Mode Enfant et les voix choisies ; « Restaurer » le remet sur un autre appareil (les anciennes sauvegardes d’un seul profil restent importables). L’accueil rappelle de sauvegarder quand au moins 20 mots ont été vus et qu’aucune sauvegarde n’a été faite depuis 30 jours (« Plus tard » repousse d’une semaine).

**Mots qui coincent** (page d’une langue, dès qu’il y en a) : une séance ciblée sur les mots déjà vus mais oubliés plusieurs fois ou jugés difficiles par FSRS (15 au plus, les plus coriaces d’abord).

**Lire & écouter** (page d’une langue) : une partie dédiée qui regroupe les **histoires graduées** (A1 à B2 ; anglais, espagnol, indonésien) et les **dialogues**. Dans une histoire, toucher une phrase la fait lire, la traduction s’affiche à la demande, les mots utiles s’ajoutent à « Mes mots » d’un appui, et trois questions vérifient la compréhension.

**Production de phrases entières** (mots bien connus, alphabet latin) : *Reconstruis la phrase* (chaque mot réduit à son initiale), *Traduis la phrase* (depuis le français) et *Dictée* (écouter puis écrire). La correction tolère fautes de frappe et ponctuation ; une phrase ratée compte « Difficile » pour le mot, qui revient avec le mot seul à écrire. La **Séance écriture** (page d’une langue) ne propose que ces exercices, sur les mots déjà appris.
Les **lettres** (népalais, arabe) : reconnaître la lettre, la retrouver, écrire son son.
La **reconnaissance vocale** est facultative et désactivée par défaut : selon le navigateur,
l’audio peut être envoyé au service de Google ou d’Apple. Sans elle, on s’auto-évalue.

Aussi : **Quiz éclair** (10 questions de tous types), mode **Cartes seules** (auto-évaluation), indices, « J’avais raison » pour faire accepter un synonyme.

## La méthode

L’onglet « Méthode » de l’application l’explique en détail, avec les sources :

- **Se tester** plutôt que relire (effet de test : Roediger & Karpicke, 2006).
- **Espacer** les révisions (Cepeda et al., 2006) : algorithme FSRS-6 (Free Spaced Repetition Scheduler, libre), avec ses paramètres par défaut ; les cartes suivies avec l’ancien algorithme (SM-2) sont converties automatiquement.
- Ces deux techniques sont jugées les plus utiles par la revue de Dunlosky et al. (2013).
- **Mélanger** les thèmes, **du contexte** partout, **correction immédiate**.

Lingua construit le vocabulaire et les automatismes ; pour parler couramment, il faut le compléter par de vraies conversations.

## Statistiques

Série de jours, mots vus et maîtrisés, taux de réussite sur 30 jours, activité sur 14 jours,
prévision des révisions sur 7 jours, progression par langue.

## Lancer en local

Les modules JavaScript ne fonctionnent pas en ouvrant simplement le fichier : il faut un petit serveur.

```bash
npm start          # équivaut à : python3 -m http.server 8000
# puis ouvrir http://localhost:8000
npm test           # tests unitaires (Node 20+)
npm run test:e2e   # tests navigateur (Playwright, téléphone simulé) : npm ci puis npx playwright install chromium
```

## Installer sur téléphone

1. Publier le site (voir ci-dessous), puis l’ouvrir sur le téléphone.
2. **iPhone (Safari)** : Partager → « Sur l’écran d’accueil ».
   **Android (Chrome)** : menu ⋮ → « Installer l’application ».

L’audio utilise les voix installées sur l’appareil : l’onglet Réglages indique lesquelles sont disponibles.
Sans voix pour une langue, les exercices d’écoute sont simplement désactivés pour celle-ci.

## Publier avec GitHub Pages

Le workflow `.github/workflows/pages.yml` lance les tests puis publie le site à chaque push sur `main`
(à activer une fois : **Settings → Pages → Source : GitHub Actions**).

## Ajouter une langue ou des mots

1. Créer `data/<code>.js` sur le modèle des autres fichiers. Paquet : `id`, `title`, `icon`
   (voir `js/icons.js`), `hue`, `level`, `description`, `cards`. Carte : `fr`, `term`, et en option
   `translit`, `example`, `exampleTr`, `exampleFr`, `note`. Un paquet `type: 'script'` (lettres, champ `key`)
   ou `type: 'sentences'` (phrases, avec `tips`) change les exercices proposés. Les dialogues vont dans `dialogues`.
2. L’ajouter dans `data/languages.js` et dans la liste `FILES` de `sw.js` (et changer `VERSION`).
3. `npm test` vérifie le contenu (champs, doublons, icônes, niveaux).

On peut aussi créer ses propres paquets depuis l’application (import CSV).

⚠️ **Qualité du contenu** : les listes de népalais et d’arabe doivent être relues par un locuteur natif.

## Structure

```
index.html            page unique
css/style.css         styles (thème sombre, verre, lueurs)
js/app.js             point d’entrée : routeur et mises à jour
js/ui/                outils d’affichage partagés (core.js) et voix (speech.js)
js/views/             une page par fichier (accueil, séance, dialogue, réglages…)
js/exercises.js       choix et construction des exercices
js/path.js            découpage du parcours en unités et étapes
js/placement.js       test de niveau (point de départ)
js/lookup.js          recherche d’un mot dans la base (doublons, traductions)
js/translate.js       suggestion de traduction en ligne (MyMemory, sur demande)
js/srs.js             répétition espacée
js/text.js            correction des réponses, lecture CSV
js/storage.js         sauvegarde locale
js/kids/              Mode Enfant (moteur, stockage, écrans)
js/toeic/             TOEIC blanc (score estimé, écrans)
js/icons.js           icônes et drapeaux (SVG)
data/                 langues et paquets (data/kids : Mode Enfant, data/stories.js : histoires)
css/kids.css          styles du Mode Enfant
docs/                 documentation (Mode Enfant)
fonts/                Fraunces + IBM Plex Sans (licence SIL OFL)
icons/                icône de l’application
sw.js                 mode hors ligne
tests/                tests unitaires (node --test)
e2e/                  tests navigateur (Playwright) : pages, séances, Mode Enfant, TOEIC, hors ligne
```
