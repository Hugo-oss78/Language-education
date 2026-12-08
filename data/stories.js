// Petites histoires graduées (lecture + écoute + compréhension), rangées par langue.
// Chaque paragraphe est une liste de phrases { t: texte, fr: traduction } ; le lexique reprend
// quelques mots utiles du texte ; les questions sont en français (réponse = index de la bonne option).
// Textes originaux écrits pour l'application.

export default {
  en: [
    {
      id: 'toms-morning',
      title: 'Le matin de Tom',
      level: 'A1',
      icon: 'sun',
      hue: '#f4c76b',
      summary: 'Une journée ordinaire commence… presque.',
      paragraphs: [
        [
          { t: 'Tom lives in a small flat in Leeds.', fr: 'Tom habite dans un petit appartement à Leeds.' },
          { t: 'Every morning, he gets up at seven.', fr: 'Chaque matin, il se lève à sept heures.' },
          { t: 'He drinks a cup of tea and eats some toast.', fr: 'Il boit une tasse de thé et mange des toasts.' },
        ],
        [
          { t: 'Today, there is no milk in the fridge.', fr: 'Aujourd’hui, il n’y a pas de lait dans le frigo.' },
          { t: 'Tom goes to the shop next door.', fr: 'Tom va au magasin d’à côté.' },
          { t: 'The shop is closed!', fr: 'Le magasin est fermé !' },
          { t: 'It is Sunday.', fr: 'C’est dimanche.' },
        ],
        [
          { t: 'Tom laughs and goes back home.', fr: 'Tom rit et rentre chez lui.' },
          { t: 'No work today: he can go back to bed.', fr: 'Pas de travail aujourd’hui : il peut retourner se coucher.' },
        ],
      ],
      glossary: [
        { term: 'a flat', fr: 'un appartement' },
        { term: 'to get up', fr: 'se lever' },
        { term: 'the fridge', fr: 'le frigo' },
        { term: 'next door', fr: 'à côté' },
        { term: 'closed', fr: 'fermé' },
      ],
      questions: [
        { q: 'À quelle heure Tom se lève-t-il ?', options: ['à sept heures', 'à huit heures', 'à midi'], answer: 0 },
        { q: 'Que manque-t-il dans le frigo ?', options: ['du lait', 'du thé', 'du pain'], answer: 0 },
        { q: 'Pourquoi le magasin est-il fermé ?', options: ['c’est dimanche', 'il est trop tôt', 'il est en travaux'], answer: 0 },
      ],
    },
    {
      id: 'weekend-sea',
      title: 'Un week-end à la mer',
      level: 'A2',
      icon: 'wave',
      hue: '#7fb6d9',
      summary: 'Anna et sa sœur partent à Brighton. La météo a d’autres projets.',
      paragraphs: [
        [
          { t: 'Last Saturday, Anna and her sister took the train to Brighton.', fr: 'Samedi dernier, Anna et sa sœur ont pris le train pour Brighton.' },
          { t: 'They wanted to swim and lie on the beach all day.', fr: 'Elles voulaient nager et rester allongées sur la plage toute la journée.' },
        ],
        [
          { t: 'When they arrived, it started to rain.', fr: 'Quand elles sont arrivées, il s’est mis à pleuvoir.' },
          { t: 'The beach was empty and the sea was grey.', fr: 'La plage était vide et la mer était grise.' },
          { t: 'They ran into a small café near the pier.', fr: 'Elles ont couru se réfugier dans un petit café près de la jetée.' },
        ],
        [
          { t: 'The owner gave them hot chocolate and told them about the town.', fr: 'Le patron leur a servi un chocolat chaud et leur a parlé de la ville.' },
          { t: 'In the afternoon, they visited a museum and an old theatre.', fr: 'L’après-midi, elles ont visité un musée et un vieux théâtre.' },
          { t: 'In the end, it was one of their best weekends.', fr: 'Finalement, ce fut l’un de leurs meilleurs week-ends.' },
        ],
      ],
      glossary: [
        { term: 'to lie on the beach', fr: 'être allongé sur la plage' },
        { term: 'empty', fr: 'vide' },
        { term: 'the pier', fr: 'la jetée' },
        { term: 'the owner', fr: 'le propriétaire / le patron' },
        { term: 'in the end', fr: 'finalement' },
      ],
      questions: [
        { q: 'Comment sont-elles allées à Brighton ?', options: ['en train', 'en voiture', 'en bus'], answer: 0 },
        { q: 'Que s’est-il passé à leur arrivée ?', options: ['il s’est mis à pleuvoir', 'le café était fermé', 'elles se sont perdues'], answer: 0 },
        { q: 'Qu’ont-elles fait l’après-midi ?', options: ['visiter un musée et un théâtre', 'nager', 'rentrer chez elles'], answer: 0 },
      ],
    },
    {
      id: 'wrong-train',
      title: 'Le mauvais train',
      level: 'B1',
      icon: 'compass',
      hue: '#9cc98a',
      summary: 'Un rendez-vous important, un quai bondé… et une erreur.',
      paragraphs: [
        [
          { t: 'Sam had a job interview in Manchester at ten o’clock.', fr: 'Sam avait un entretien d’embauche à Manchester à dix heures.' },
          { t: 'He had checked the timetable twice and left home early.', fr: 'Il avait vérifié les horaires deux fois et était parti tôt de chez lui.' },
        ],
        [
          { t: 'The platform was so crowded that he jumped on the first train without reading the sign.', fr: 'Le quai était tellement bondé qu’il est monté dans le premier train sans lire le panneau.' },
          { t: 'Twenty minutes later, he realised the train was going to Liverpool.', fr: 'Vingt minutes plus tard, il s’est rendu compte que le train allait à Liverpool.' },
          { t: 'His heart sank.', fr: 'Il a eu un coup au cœur.' },
        ],
        [
          { t: 'Instead of panicking, he called the company and explained what had happened.', fr: 'Au lieu de paniquer, il a appelé l’entreprise et expliqué ce qui s’était passé.' },
          { t: 'The manager laughed and offered to do the interview by video.', fr: 'La responsable a ri et a proposé de faire l’entretien en visio.' },
          { t: 'Sam got the job, and he now always reads the signs twice.', fr: 'Sam a obtenu le poste, et maintenant il lit toujours les panneaux deux fois.' },
        ],
      ],
      glossary: [
        { term: 'the timetable', fr: 'les horaires' },
        { term: 'crowded', fr: 'bondé' },
        { term: 'to realise', fr: 'se rendre compte' },
        { term: 'instead of', fr: 'au lieu de' },
        { term: 'to offer to do something', fr: 'proposer de faire quelque chose' },
      ],
      questions: [
        { q: 'Pourquoi Sam allait-il à Manchester ?', options: ['pour un entretien d’embauche', 'pour voir un ami', 'pour un match'], answer: 0 },
        { q: 'Pourquoi s’est-il trompé de train ?', options: ['il n’a pas lu le panneau', 'il s’est endormi', 'le train a changé de quai'], answer: 0 },
        { q: 'Comment l’histoire se termine-t-elle ?', options: ['il obtient le poste après un entretien en visio', 'il perd le poste', 'il arrive en retard à Manchester'], answer: 0 },
      ],
    },
    {
      id: 'the-neighbour',
      title: 'La voisine du dessus',
      level: 'B2',
      icon: 'home',
      hue: '#c9a0dc',
      summary: 'Des bruits étranges la nuit, et une rencontre inattendue.',
      paragraphs: [
        [
          { t: 'For weeks, Leila had been woken up every night by strange noises from the flat upstairs.', fr: 'Depuis des semaines, Leila était réveillée chaque nuit par des bruits étranges venant de l’appartement du dessus.' },
          { t: 'It sounded as if someone were moving furniture at two in the morning.', fr: 'On aurait dit que quelqu’un déplaçait des meubles à deux heures du matin.' },
        ],
        [
          { t: 'Exhausted, she finally made up her mind to complain.', fr: 'Épuisée, elle s’est enfin décidée à se plaindre.' },
          { t: 'An elderly woman opened the door, holding a paintbrush.', fr: 'Une femme âgée a ouvert la porte, un pinceau à la main.' },
          { t: 'Her living room was full of huge canvases she kept rearranging until they looked right.', fr: 'Son salon était plein d’immenses toiles qu’elle ne cessait de réarranger jusqu’à ce qu’elles lui conviennent.' },
        ],
        [
          { t: 'She apologised profusely: she had no idea the noise carried so far.', fr: 'Elle s’est confondue en excuses : elle ne se doutait pas que le bruit portait si loin.' },
          { t: 'They agreed on felt pads for the easels, and Leila left with an invitation to her next exhibition.', fr: 'Elles se sont mises d’accord sur des patins en feutre pour les chevalets, et Leila est repartie avec une invitation à sa prochaine exposition.' },
        ],
      ],
      glossary: [
        { term: 'upstairs', fr: 'à l’étage / au-dessus' },
        { term: 'to make up one’s mind', fr: 'se décider' },
        { term: 'a canvas', fr: 'une toile (de peinture)' },
        { term: 'to apologise profusely', fr: 'se confondre en excuses' },
        { term: 'an exhibition', fr: 'une exposition' },
      ],
      questions: [
        { q: 'D’où venaient les bruits ?', options: ['de l’appartement du dessus', 'de la rue', 'du chantier voisin'], answer: 0 },
        { q: 'Que faisait la voisine la nuit ?', options: ['elle déplaçait ses toiles', 'elle faisait la fête', 'elle déménageait'], answer: 0 },
        { q: 'Comment le problème est-il réglé ?', options: ['avec des patins en feutre', 'avec une plainte au syndic', 'Leila déménage'], answer: 0 },
      ],
    },
  ],
  es: [
    {
      id: 'familia-lucia',
      title: 'La famille de Lucía',
      level: 'A1',
      icon: 'users',
      hue: '#f0a07f',
      summary: 'Lucía présente sa famille… et un membre très spécial.',
      paragraphs: [
        [
          { t: 'Me llamo Lucía y vivo en Valencia.', fr: 'Je m’appelle Lucía et j’habite à Valence.' },
          { t: 'Tengo veinte años y estudio inglés.', fr: 'J’ai vingt ans et j’étudie l’anglais.' },
        ],
        [
          { t: 'Mi padre es cocinero y mi madre es profesora.', fr: 'Mon père est cuisinier et ma mère est professeure.' },
          { t: 'Tengo un hermano pequeño, Pablo.', fr: 'J’ai un petit frère, Pablo.' },
          { t: 'Pablo tiene ocho años y le gusta mucho el fútbol.', fr: 'Pablo a huit ans et il adore le football.' },
        ],
        [
          { t: 'También tenemos un perro, Toby.', fr: 'Nous avons aussi un chien, Toby.' },
          { t: 'Toby es blanco y negro, y duerme en mi cama.', fr: 'Toby est blanc et noir, et il dort dans mon lit.' },
          { t: '¡Mi madre no lo sabe!', fr: 'Ma mère ne le sait pas !' },
        ],
      ],
      glossary: [
        { term: 'el cocinero', fr: 'le cuisinier' },
        { term: 'el hermano pequeño', fr: 'le petit frère' },
        { term: 'le gusta', fr: 'il/elle aime' },
        { term: 'el perro', fr: 'le chien' },
        { term: 'dormir', fr: 'dormir' },
      ],
      questions: [
        { q: 'Où habite Lucía ?', options: ['à Valence', 'à Madrid', 'à Séville'], answer: 0 },
        { q: 'Quel est le métier de son père ?', options: ['cuisinier', 'professeur', 'médecin'], answer: 0 },
        { q: 'Qu’est-ce que sa mère ne sait pas ?', options: ['que le chien dort dans le lit', 'que Pablo joue au foot', 'que Lucía étudie l’anglais'], answer: 0 },
      ],
    },
    {
      id: 'perdidos-sevilla',
      title: 'Perdus à Séville',
      level: 'A2',
      icon: 'pin',
      hue: '#e8c26f',
      summary: 'Deux amis, un téléphone sans batterie et une ville inconnue.',
      paragraphs: [
        [
          { t: 'El verano pasado, Marc y su amigo Hugo fueron a Sevilla.', fr: 'L’été dernier, Marc et son ami Hugo sont allés à Séville.' },
          { t: 'El primer día, salieron a buscar un restaurante de tapas.', fr: 'Le premier jour, ils sont sortis chercher un restaurant de tapas.' },
        ],
        [
          { t: 'Después de una hora, el móvil de Hugo se quedó sin batería.', fr: 'Au bout d’une heure, le téléphone d’Hugo n’avait plus de batterie.' },
          { t: 'Las calles del centro son estrechas y todas parecen iguales.', fr: 'Les rues du centre sont étroites et se ressemblent toutes.' },
          { t: '¡Estaban perdidos!', fr: 'Ils étaient perdus !' },
        ],
        [
          { t: 'Una señora mayor los vio con el mapa al revés y se rió.', fr: 'Une dame âgée les a vus avec la carte à l’envers et a ri.' },
          { t: 'Los acompañó hasta un bar pequeño donde comieron las mejores tapas del viaje.', fr: 'Elle les a accompagnés jusqu’à un petit bar où ils ont mangé les meilleures tapas du voyage.' },
        ],
      ],
      glossary: [
        { term: 'el verano pasado', fr: 'l’été dernier' },
        { term: 'quedarse sin batería', fr: 'ne plus avoir de batterie' },
        { term: 'estrecho', fr: 'étroit' },
        { term: 'perdido', fr: 'perdu' },
        { term: 'al revés', fr: 'à l’envers' },
      ],
      questions: [
        { q: 'Que cherchaient Marc et Hugo ?', options: ['un restaurant de tapas', 'leur hôtel', 'la cathédrale'], answer: 0 },
        { q: 'Pourquoi se sont-ils perdus ?', options: ['le téléphone n’avait plus de batterie', 'ils ont raté le bus', 'il faisait nuit'], answer: 0 },
        { q: 'Qui les a aidés ?', options: ['une dame âgée', 'un policier', 'un serveur'], answer: 0 },
      ],
    },
    {
      id: 'entrevista',
      title: 'Un entretien inattendu',
      level: 'B1',
      icon: 'briefcase',
      hue: '#a0c4a8',
      summary: 'Clara prépare un entretien pendant des semaines. Rien ne se passe comme prévu.',
      paragraphs: [
        [
          { t: 'Clara llevaba semanas preparando la entrevista para trabajar en una editorial.', fr: 'Clara préparait depuis des semaines l’entretien pour travailler dans une maison d’édition.' },
          { t: 'Había leído todos los libros que publicaban y tenía respuestas para cada pregunta.', fr: 'Elle avait lu tous les livres qu’ils publiaient et avait une réponse à chaque question.' },
        ],
        [
          { t: 'Sin embargo, el día de la entrevista, el director no le hizo ninguna pregunta.', fr: 'Pourtant, le jour de l’entretien, le directeur ne lui a posé aucune question.' },
          { t: 'Le pidió que le contara su libro favorito como si fuera un cuento para niños.', fr: 'Il lui a demandé de raconter son livre préféré comme si c’était un conte pour enfants.' },
          { t: 'Al principio se quedó en blanco, pero luego empezó a hablar con entusiasmo.', fr: 'Au début, elle a eu un trou, puis elle s’est mise à parler avec enthousiasme.' },
        ],
        [
          { t: 'Una semana después, recibió una llamada: el puesto era suyo.', fr: 'Une semaine plus tard, elle a reçu un appel : le poste était à elle.' },
          { t: 'Aprendió que, a veces, la pasión convence más que la preparación.', fr: 'Elle a appris que, parfois, la passion convainc davantage que la préparation.' },
        ],
      ],
      glossary: [
        { term: 'una editorial', fr: 'une maison d’édition' },
        { term: 'sin embargo', fr: 'pourtant / cependant' },
        { term: 'quedarse en blanco', fr: 'avoir un trou (de mémoire)' },
        { term: 'el puesto', fr: 'le poste' },
        { term: 'convencer', fr: 'convaincre' },
      ],
      questions: [
        { q: 'Où Clara voulait-elle travailler ?', options: ['dans une maison d’édition', 'dans une école', 'dans une librairie'], answer: 0 },
        { q: 'Que lui a demandé le directeur ?', options: ['de raconter son livre préféré comme un conte', 'de traduire un texte', 'de parler de son CV'], answer: 0 },
        { q: 'Quelle leçon tire-t-elle ?', options: ['la passion convainc parfois plus que la préparation', 'il faut toujours lire le contrat', 'il ne faut jamais improviser'], answer: 0 },
      ],
    },
  ],
  id: [
    {
      id: 'pagi-bali',
      title: 'Un matin à Bali',
      level: 'A1',
      icon: 'sun',
      hue: '#f4c76b',
      summary: 'Made ouvre son petit warung, comme chaque matin.',
      paragraphs: [
        [
          { t: 'Nama saya Made.', fr: 'Je m’appelle Made.' },
          { t: 'Saya tinggal di desa kecil di Bali.', fr: 'J’habite dans un petit village à Bali.' },
          { t: 'Setiap pagi, saya bangun jam lima.', fr: 'Chaque matin, je me lève à cinq heures.' },
        ],
        [
          { t: 'Saya punya warung kecil di dekat pantai.', fr: 'J’ai un petit warung près de la plage.' },
          { t: 'Saya menjual kopi, teh, dan nasi goreng.', fr: 'Je vends du café, du thé et du riz frit.' },
          { t: 'Turis suka makan di warung saya.', fr: 'Les touristes aiment manger dans mon warung.' },
        ],
        [
          { t: 'Hari ini ada turis dari Prancis.', fr: 'Aujourd’hui, il y a des touristes de France.' },
          { t: 'Mereka bilang: "Terima kasih, enak sekali!"', fr: 'Ils disent : « Merci, c’est très bon ! »' },
          { t: 'Saya senang sekali.', fr: 'Je suis très content.' },
        ],
      ],
      glossary: [
        { term: 'tinggal', fr: 'habiter' },
        { term: 'desa', fr: 'le village' },
        { term: 'bangun', fr: 'se lever / se réveiller' },
        { term: 'menjual', fr: 'vendre' },
        { term: 'enak', fr: 'bon (au goût)' },
      ],
      questions: [
        { q: 'À quelle heure Made se lève-t-il ?', options: ['à cinq heures', 'à sept heures', 'à neuf heures'], answer: 0 },
        { q: 'Où est son warung ?', options: ['près de la plage', 'en ville', 'à l’aéroport'], answer: 0 },
        { q: 'D’où viennent les touristes aujourd’hui ?', options: ['de France', 'd’Australie', 'du Japon'], answer: 0 },
      ],
    },
    {
      id: 'ke-pasar',
      title: 'Au marché',
      level: 'A2',
      icon: 'bag',
      hue: '#e8a86f',
      summary: 'Sophie fait ses courses au marché de Yogyakarta et apprend à marchander.',
      paragraphs: [
        [
          { t: 'Kemarin Sophie pergi ke pasar di Yogyakarta.', fr: 'Hier, Sophie est allée au marché de Yogyakarta.' },
          { t: 'Dia mau membeli buah dan kain batik.', fr: 'Elle voulait acheter des fruits et un tissu batik.' },
        ],
        [
          { t: 'Penjual batik bilang harganya dua ratus ribu rupiah.', fr: 'Le vendeur de batik a dit que le prix était de deux cent mille roupies.' },
          { t: 'Sophie tersenyum dan bertanya: "Bisa kurang?"', fr: 'Sophie a souri et a demandé : « Vous pouvez faire moins cher ? »' },
          { t: 'Akhirnya dia membayar seratus lima puluh ribu.', fr: 'Finalement, elle a payé cent cinquante mille.' },
        ],
        [
          { t: 'Di jalan pulang, dia membeli mangga yang manis sekali.', fr: 'Sur le chemin du retour, elle a acheté des mangues très sucrées.' },
          { t: 'Sophie sangat senang dengan belanjaannya.', fr: 'Sophie était très contente de ses achats.' },
        ],
      ],
      glossary: [
        { term: 'kemarin', fr: 'hier' },
        { term: 'membeli', fr: 'acheter' },
        { term: 'harga', fr: 'le prix' },
        { term: 'bisa kurang?', fr: 'vous pouvez baisser le prix ?' },
        { term: 'manis', fr: 'sucré' },
      ],
      questions: [
        { q: 'Que voulait acheter Sophie ?', options: ['des fruits et un batik', 'des chaussures', 'un sac'], answer: 0 },
        { q: 'Combien a-t-elle payé le batik ?', options: ['150 000 roupies', '200 000 roupies', '100 000 roupies'], answer: 0 },
        { q: 'Comment étaient les mangues ?', options: ['très sucrées', 'trop mûres', 'chères'], answer: 0 },
      ],
    },
  ],
};
