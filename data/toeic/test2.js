// TOEIC blanc n°2 : questions ORIGINALES écrites pour Lingua, au format du TOEIC Listening & Reading.
// Ce ne sont pas des questions officielles d'ETS (elles sont protégées et non publiques).
// Même format réduit que le n°1 : 25 questions d'écoute + 25 de lecture.
// Identifiants préfixés « b2- » pour ne jamais se mélanger avec ceux du test n°1.
//
// answer : index de la bonne réponse (0 = A). explain : explication en français, montrée à la correction.
// Rôles des voix : N = narrateur, M = homme, W = femme.

export default {
  id: 'blanc-2',
  title: 'TOEIC blanc n°2',
  readingMinutes: 19,
  parts: [
    {
      part: 1,
      items: [
        {
          id: 'b2-p1-1',
          photo: { src: 'img/toeic/t2-cook.jpg', credit: 'Juan Salvador Fernández Tamayo', license: 'CC BY 3.0', page: 'https://commons.wikimedia.org/wiki/File:Hell_S_Kitchen_(49450996).jpeg' },
          sceneAlt: 'Un cuisinier tient une poêle d’où s’élèvent de grandes flammes, dans une cuisine.',
          statements: [
            'A man is washing some dishes.',
            'A cook is holding a frying pan.',
            'A waiter is serving customers.',
            'Some food is being delivered.',
          ],
          answer: 1,
          explain: 'On voit un cuisinier qui tient une poêle (« holding a frying pan »), d’où montent des flammes. Ni vaisselle (A), ni service en salle (C).',
        },
        {
          id: 'b2-p1-2',
          photo: { src: 'img/toeic/t2-meeting-room.jpg', credit: 'Breather (Unsplash)', license: 'CC0', page: 'https://commons.wikimedia.org/wiki/File:Minimalist_meeting_room_(Unsplash).jpg' },
          sceneAlt: 'Une salle de réunion vide : une longue table blanche entourée de chaises noires, devant de grandes fenêtres.',
          statements: [
            'People are sitting in a meeting.',
            'Some chairs are being moved.',
            'Chairs have been placed around a long table.',
            'A man is giving a presentation.',
          ],
          answer: 2,
          explain: 'Personne n’est visible : seules les phrases qui décrivent un état sont possibles. « Chairs have been placed around a long table » (des chaises ont été placées autour d’une longue table). « Are being moved » suppose quelqu’un en train de les déplacer.',
        },
        {
          id: 'b2-p1-3',
          photo: { src: 'img/toeic/t2-market.jpg', credit: 'Acabashi', license: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Outdoor_market_fruit_stall_Market_Place_Romford_London_01.jpg' },
          sceneAlt: 'Un étal de marché : des fruits (pastèques, oranges, raisin, pommes) rangés dans des barquettes et des cagettes ; quelques passants au fond.',
          statements: [
            'A vendor is closing a stall.',
            'Some fruit is being weighed on a scale.',
            'Fruit has been arranged in bowls and boxes.',
            'Some fruit is being peeled.',
          ],
          answer: 2,
          explain: 'Les fruits sont disposés dans des barquettes et des cagettes : « arranged in bowls and boxes ». On voit quelques passants au fond, mais personne ne ferme l’étal (A), ne pèse de fruits (B) ni n’en épluche (D).',
        },
      ],
    },
    {
      part: 2,
      items: [
        {
          id: 'b2-p2-1',
          prompt: 'How long does it take to get to the airport?',
          responses: ['Terminal two, I think.', 'It’s a long flight.', 'About forty minutes by taxi.'],
          answer: 2,
          explain: '« How long » demande une durée : « about forty minutes ». (A) répond à « Which terminal », (B) reprend le mot « long ».',
        },
        {
          id: 'b2-p2-2',
          prompt: 'Could you send me the updated price list?',
          responses: ['The prices went up.', 'Sure, I’ll e-mail it right away.', 'It’s on the top shelf.'],
          answer: 1,
          explain: 'Une demande polie (« Could you… ? ») : on accepte. (A) reprend « price », (C) répondrait à « Where ».',
        },
        {
          id: 'b2-p2-3',
          prompt: 'Which hotel did you book for the conference?',
          responses: ['The one next to the convention center.', 'I read that book last year.', 'For three nights.'],
          answer: 0,
          explain: '« Which hotel » : on désigne un hôtel. (B) joue sur « book » (réserver / livre), (C) répondrait à « How long ».',
        },
        {
          id: 'b2-p2-4',
          prompt: 'You’ve already signed the contract, haven’t you?',
          responses: ['Yes, yesterday afternoon.', 'A new sign on the door.', 'The contractor is late.'],
          answer: 0,
          explain: 'Question-tag (« …, haven’t you? ») : on confirme par oui ou non. (B) reprend « sign », (C) joue sur « contract / contractor ».',
        },
        {
          id: 'b2-p2-5',
          prompt: 'Why was the training session canceled?',
          responses: ['On the fifth floor.', 'The trainer was ill.', 'Yes, it was.'],
          answer: 1,
          explain: '« Why » demande une raison : le formateur était malade. On ne répond pas « Yes » à une question en Wh- (C).',
        },
        {
          id: 'b2-p2-6',
          prompt: 'Should we order lunch now or wait for the others?',
          responses: ['Let’s wait a few more minutes.', 'A sandwich and a salad.', 'They ordered it online.'],
          answer: 0,
          explain: 'Question à choix : on choisit une option (attendre). (B) détaille un repas sans choisir, (C) reprend « ordered ».',
        },
        {
          id: 'b2-p2-7',
          prompt: 'I can’t find the key to the storage room.',
          responses: ['The room is very large.', 'It’s a key decision.', 'Ask Maria, she had it this morning.'],
          answer: 2,
          explain: 'Une constatation, pas une question : la bonne réponse propose une solution. (B) joue sur le double sens de « key » (clé / essentiel).',
        },
      ],
    },
    {
      part: 3,
      sets: [
        {
          id: 'b2-p3-1',
          lines: [
            { who: 'M', text: 'Hi, Sarah. Have you seen the schedule for the product launch? The presentation has been moved up to Tuesday.' },
            { who: 'W', text: 'Tuesday? That’s two days earlier than planned. The brochures won’t be ready by then.' },
            { who: 'M', text: 'I know. Could you call the printer and ask if they can rush the order?' },
            { who: 'W', text: 'I’ll call them now. If they can’t do it, we could hand out digital copies instead.' },
          ],
          questions: [
            { q: 'What has changed?', options: ['The location of a presentation', 'The design of a brochure', 'The price of a product', 'The date of a presentation'], answer: 3, explain: '« The presentation has been moved up to Tuesday » : la présentation est avancée.' },
            { q: 'What is the woman concerned about?', options: ['Some brochures will not be ready.', 'A client is unhappy.', 'The budget is too small.', 'A colleague is absent.'], answer: 0, explain: '« The brochures won’t be ready by then » : les brochures ne seront pas prêtes.' },
            { q: 'What does the woman suggest as an alternative?', options: ['Postponing the launch', 'Changing printers', 'Providing digital copies', 'Hiring more staff'], answer: 2, explain: '« We could hand out digital copies instead » : distribuer des copies numériques.' },
          ],
        },
        {
          id: 'b2-p3-2',
          lines: [
            { who: 'W', text: 'Excuse me, I bought this jacket here last week, but the zipper is already broken.' },
            { who: 'M', text: 'I’m sorry about that. Do you have your receipt?' },
            { who: 'W', text: 'Yes, here it is. I’d like to exchange it for the same jacket in the same size, if possible.' },
            { who: 'M', text: 'Let me check our stock… We’re out of your size in blue, but we have it in black. Would that be OK?' },
          ],
          questions: [
            { q: 'Why is the woman at the store?', options: ['To buy a gift', 'To return a damaged item', 'To ask about a sale', 'To apply for a job'], answer: 1, explain: 'La fermeture éclair est cassée : elle rapporte un article abîmé.' },
            { q: 'What does the man ask for?', options: ['A receipt', 'An ID card', 'A phone number', 'A credit card'], answer: 0, explain: '« Do you have your receipt? » : le ticket de caisse.' },
            { q: 'What does the man offer?', options: ['A full refund', 'A discount', 'The same jacket in another color', 'A larger size'], answer: 2, explain: 'La taille n’existe plus en bleu, mais en noir : même veste, autre couleur.' },
          ],
        },
        {
          id: 'b2-p3-3',
          graphic: {
            title: 'Room bookings — Friday',
            head: ['Room', 'Seats', 'Projector'],
            rows: [['Oak', '6', 'No'], ['Maple', '10', 'Yes'], ['Pine', '20', 'Yes'], ['Cedar', '40', 'Yes']],
          },
          lines: [
            { who: 'M', text: 'I need to book a room for Friday’s training. We’ll have twelve participants, and I’ll need a projector.' },
            { who: 'W', text: 'Let me see. Maple has a projector, but it only seats ten.' },
            { who: 'M', text: 'Then I’ll take the next size up. Cedar would be far too big.' },
            { who: 'W', text: 'Done. I’ll send you a confirmation e-mail with the access code for the door.' },
          ],
          questions: [
            { q: 'Look at the graphic. Which room will the man use?', options: ['Oak', 'Maple', 'Pine', 'Cedar'], answer: 2, explain: '12 personnes + projecteur : Maple (10 places) est trop petite, Cedar trop grande. La taille au-dessus de Maple, c’est Pine.' },
            { q: 'What is the room needed for?', options: ['A job interview', 'A board meeting', 'A client lunch', 'A training session'], answer: 3, explain: '« Friday’s training » : une formation.' },
            { q: 'What will the woman send?', options: ['A floor plan', 'An invoice', 'A list of participants', 'An access code'], answer: 3, explain: '« A confirmation e-mail with the access code for the door ».' },
          ],
        },
      ],
    },
    {
      part: 4,
      sets: [
        {
          id: 'b2-p4-1',
          kind: 'Annonce',
          who: 'M',
          text: 'Attention, passengers on flight two-eighteen to Lisbon. Due to a technical inspection, departure has been delayed by approximately ninety minutes. The new boarding time is eleven forty-five, and boarding will now take place at gate fourteen instead of gate nine. Passengers who will miss a connecting flight should speak to our staff at the transfer desk. Meal vouchers are available at the information counter. We apologize for the inconvenience.',
          questions: [
            { q: 'Why has the flight been delayed?', options: ['Bad weather', 'A security alert', 'A crew shortage', 'A technical inspection'], answer: 3, explain: '« Due to a technical inspection » : une inspection technique.' },
            { q: 'Where will boarding take place?', options: ['Gate nine', 'Gate eleven', 'Gate fourteen', 'Gate eighteen'], answer: 2, explain: '« At gate fourteen instead of gate nine » : piège classique, l’ancienne porte est aussi citée.' },
            { q: 'What is available at the information counter?', options: ['Meal vouchers', 'Hotel rooms', 'New tickets', 'Free Wi-Fi codes'], answer: 0, explain: '« Meal vouchers are available at the information counter » : des bons repas.' },
          ],
        },
        {
          id: 'b2-p4-2',
          kind: 'Visite guidée',
          who: 'W',
          text: 'Welcome to the Hartley Chocolate Factory. I’m Nina, and I’ll be your guide for the next hour. We’ll begin in the roasting room, where cocoa beans are prepared, and finish in our shop, where you can taste six different chocolates. For safety reasons, please wear the hairnet you were given at the entrance and don’t touch any of the machines. Photos are allowed everywhere except in the packaging area. Let’s get started.',
          questions: [
            { q: 'Where does the tour begin?', options: ['In the shop', 'In the packaging area', 'In the roasting room', 'At the entrance'], answer: 2, explain: '« We’ll begin in the roasting room » : la salle de torréfaction.' },
            { q: 'What are listeners asked to wear?', options: ['A hairnet', 'Gloves', 'Safety glasses', 'A badge'], answer: 0, explain: '« Please wear the hairnet you were given » : une charlotte.' },
            { q: 'Where are photos NOT allowed?', options: ['In the shop', 'In the roasting room', 'In the tasting room', 'In the packaging area'], answer: 3, explain: '« Photos are allowed everywhere except in the packaging area ».' },
          ],
        },
      ],
    },
    {
      part: 5,
      items: [
        { id: 'b2-p5-1', sentence: 'The new branch office will open ------- the end of the year.', options: ['at', 'on', 'in', 'to'], answer: 0, explain: '« At the end of » = à la fin de. « In the end » existe aussi, mais signifie « finalement ».' },
        { id: 'b2-p5-2', sentence: 'Mr. Okafor is responsible ------- training all new sales staff.', options: ['of', 'for', 'to', 'with'], answer: 1, explain: '« Responsible for + nom / -ing » = responsable de. Piège pour les francophones : pas « of ».' },
        { id: 'b2-p5-3', sentence: 'The committee will announce ------- decision next Monday.', options: ['it', 'itself', 'it’s', 'its'], answer: 3, explain: 'Déterminant possessif devant un nom : « its decision ». « It’s » = it is.' },
        { id: 'b2-p5-4', sentence: 'If the shipment ------- on time, we will start production immediately.', options: ['arrives', 'arrived', 'will arrive', 'arriving'], answer: 0, explain: 'Conditionnel de type 1 : « if + présent, will + verbe ». Jamais « will » après « if » dans ce sens.' },
        { id: 'b2-p5-5', sentence: 'Applicants should have at least three years of ------- experience.', options: ['relate', 'relevantly', 'relevance', 'relevant'], answer: 3, explain: 'Il faut un adjectif devant le nom « experience » : « relevant » (pertinent, en rapport).' },
        { id: 'b2-p5-6', sentence: 'The report was so long that nobody had time to read it -------.', options: ['entire', 'entirety', 'entirely', 'entireness'], answer: 2, explain: 'Un adverbe modifie le verbe « read » : « entirely » (entièrement).' },
        { id: 'b2-p5-7', sentence: '------- you need any assistance, please contact the front desk.', options: ['Should', 'Would', 'Unless', 'Whether'], answer: 0, explain: '« Should you need… » est une inversion soutenue qui signifie « If you need… ». Très fréquent dans les courriers du TOEIC.' },
        { id: 'b2-p5-8', sentence: 'The marketing team has been working on the campaign ------- three months.', options: ['since', 'for', 'during', 'ago'], answer: 1, explain: 'Present perfect continu + durée : « for three months ». « Since » s’emploie avec un point de départ (since March).' },
      ],
    },
    {
      part: 6,
      sets: [
        {
          id: 'b2-p6-1',
          title: 'Lettre',
          text: 'Dear Mr. Grant,\n\nThank you for your interest in the position of Accounting Assistant at Delmore Industries. We were very impressed with your application and would like to invite you {1} an interview on Thursday, May 16, at 10 a.m. The interview will last approximately one hour and will take place at our main office. {2} Please bring a copy of your diploma and a form of photo identification. If this time is not {3} for you, kindly let us know by Tuesday so that we can arrange another appointment.\n\nWe look forward to {4} you.\n\nSincerely,\nAngela Ruiz, Human Resources',
          questions: [
            { options: ['at', 'for', 'on', 'with'], answer: 1, explain: '« Invite someone for an interview » : inviter quelqu’un à un entretien.' },
            { options: ['Our company was founded more than fifty years ago.', 'You will meet with the head of the finance department.', 'The position has already been filled.', 'Accounting software is expensive.'], answer: 1, explain: 'Phrase à insérer : elle doit préciser le déroulement de l’entretien. (C) contredirait l’invitation.' },
            { options: ['convenience', 'convenient', 'conveniently', 'convene'], answer: 1, explain: 'Après « is not », il faut un adjectif : « convenient » (qui convient).' },
            { options: ['meet', 'meeting', 'met', 'be met'], answer: 1, explain: '« Look forward to + -ing » : « to » est ici une préposition, d’où « meeting ».' },
          ],
        },
      ],
    },
    {
      part: 7,
      sets: [
        {
          id: 'b2-p7-1',
          passages: [{
            kind: 'Publicité',
            body: 'FRESHWAY GYM — Spring offer!\n\nJoin before April 30 and pay no registration fee (normally $50). Membership includes unlimited access to the fitness room, two free sessions with a personal trainer, and group classes such as yoga and spinning. The gym is open from 6 a.m. to 10 p.m. on weekdays and from 8 a.m. to 6 p.m. on weekends. Students receive an additional 15% discount with a valid student card.',
          }],
          questions: [
            { q: 'What is offered to people who join before April 30?', options: ['A free month', 'Unlimited personal training', 'A free T-shirt', 'No registration fee'], answer: 3, explain: '« Pay no registration fee » : pas de frais d’inscription.' },
            { q: 'What time does the gym close on Saturdays?', options: ['At 6 p.m.', 'At 8 p.m.', 'At 10 p.m.', 'At midnight'], answer: 0, explain: 'Le samedi fait partie du week-end : ouverture de 8 h à 18 h.' },
          ],
        },
        {
          id: 'b2-p7-2',
          passages: [{
            kind: 'Note interne',
            body: 'MEMO\nTo: All employees\nFrom: Daniel Brooks, Office Manager\nRe: Kitchen renovation\n\nThe staff kitchen on the third floor will be renovated from July 8 to July 19. During this period, the kitchen on the fifth floor will remain open, and coffee machines will be available in the lobby. The renovated kitchen will include a larger refrigerator, a second microwave, and new seating for twelve people. We ask that you remove all personal items from the third-floor refrigerator by July 5. Anything left after that date will be thrown away.',
          }],
          questions: [
            { q: 'What is the purpose of the memo?', options: ['To announce a new coffee supplier', 'To change working hours', 'To introduce a new office manager', 'To inform staff about a renovation'], answer: 3, explain: 'Le mémo annonce la rénovation de la cuisine du 3e étage.' },
            { q: 'What will NOT be part of the renovated kitchen?', options: ['A larger refrigerator', 'A second microwave', 'A dishwasher', 'New seating'], answer: 2, explain: 'Question « NOT » : le lave-vaisselle n’est pas mentionné.' },
            { q: 'What must employees do by July 5?', options: ['Remove their personal items', 'Order new furniture', 'Move to the fifth floor', 'Sign up for coffee'], answer: 0, explain: '« Remove all personal items… by July 5 » : vider le réfrigérateur.' },
          ],
        },
        {
          id: 'b2-p7-3',
          passages: [{
            kind: 'Messagerie',
            body: 'Priya Shah [14:10]: The client just called. They want to see the design drafts tomorrow instead of Friday.\nLeo Martin [14:12]: Tomorrow? We still haven’t finished the logo.\nPriya Shah [14:13]: I know. Can you focus on the logo this afternoon? I’ll prepare the rest of the slides.\nLeo Martin [14:15]: OK. I’ll have a first version by 6.\nPriya Shah [14:16]: Perfect. Let’s review it together before we leave.',
          }],
          questions: [
            { q: 'What has the client requested?', options: ['A lower price', 'An earlier meeting', 'A new logo designer', 'More slides'], answer: 1, explain: 'Voir les maquettes demain au lieu de vendredi : un rendez-vous avancé.' },
            { q: 'At 14:12, what does Mr. Martin imply when he writes, “Tomorrow?”', options: ['He is surprised by the short deadline.', 'He forgot the meeting.', 'He is not available tomorrow.', 'He wants to call the client.'], answer: 0, explain: 'Sa phrase suivante (« We still haven’t finished the logo ») montre qu’il trouve le délai très court.' },
            { q: 'What will Ms. Shah work on?', options: ['The logo', 'The invoice', 'The slides', 'The client’s website'], answer: 2, explain: '« I’ll prepare the rest of the slides ».' },
          ],
        },
        {
          id: 'b2-p7-4',
          passages: [
            {
              kind: 'Programme',
              body: 'GREEN BUSINESS FORUM — Saturday, September 21\nVenue: Carlton Hall\n\n9:00 Registration and coffee\n9:30 Keynote: “Reducing waste in small companies” — Dr. Helen Ward\n10:45 Workshop A: Sustainable packaging (Room 2)\n10:45 Workshop B: Energy savings in the office (Room 3)\n12:30 Lunch\n14:00 Panel discussion: Financing green projects\n\nTickets: $60 (members: $40). Lunch included.',
            },
            {
              kind: 'E-mail',
              body: 'To: info@greenbusinessforum.org\nFrom: Marco Silva\nSubject: Registration\n\nHello,\nI registered for the forum as a member, but I was charged $60 instead of the member price. Could you refund the difference? Also, I would like to attend the workshop on packaging, as my company is redesigning its product boxes. Finally, I may have to leave before the afternoon panel, so I would appreciate it if the slides could be shared afterwards.\n\nBest regards,\nMarco Silva',
            },
          ],
          questions: [
            { q: 'Who is Helen Ward?', options: ['A panel moderator', 'The venue manager', 'A forum member', 'The keynote speaker'], answer: 3, explain: 'Le programme indique « Keynote… — Dr. Helen Ward » : elle donne la conférence d’ouverture.' },
            { q: 'How much money should be refunded to Mr. Silva?', options: ['$20', '$40', '$60', '$100'], answer: 0, explain: 'Question sur deux documents : il a payé 60 $ au lieu de 40 $ (tarif membre) ; la différence est de 20 $.' },
            { q: 'In which room will Mr. Silva most likely be at 10:45?', options: ['Room 1', 'Room 2', 'Room 3', 'Carlton Hall lobby'], answer: 1, explain: 'Il veut l’atelier sur l’emballage (Workshop A), qui a lieu salle 2.' },
            { q: 'Why does Mr. Silva want the slides?', options: ['He is writing an article.', 'He may miss the panel discussion.', 'He lost his notes.', 'His colleague is presenting.'], answer: 1, explain: '« I may have to leave before the afternoon panel » : il risque de manquer la table ronde.' },
            { q: 'What is indicated about lunch?', options: ['It costs extra.', 'It is only for members.', 'It is served at 14:00.', 'It is included in the ticket price.'], answer: 3, explain: '« Lunch included » : le déjeuner est compris dans le billet.' },
          ],
        },
      ],
    },
  ],
};
