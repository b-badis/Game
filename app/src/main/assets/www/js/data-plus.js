/* Mots, vie quotidienne, formes, chemin, défi. Chaque texte est écrit [français, arabe], côte à côte, pour les relire facilement. */
(function (D) {
  const A = D.AR, put = (id, fr, ar) => { D.VOICE[id] = fr; A.VOICE[id] = ar; };

  // ---- Mots : id: [image, français, son du début, syllabes, rime, arabe, thème] ----
  const WORDS = {
    maison: ['1f3e0', 'maison', 'm', 'mai-son', 'on', 'بَيْت', 'objet'], mouton: ['1f411', 'mouton', 'm', 'mou-ton', 'on', 'خَرُوف', 'animal'], main: ['270b', 'main', 'm', 'main', 'in', 'يَد', 'corps'], montre: ['231a', 'montre', 'm', 'montre', '', 'سَاعَة', 'objet'], mais: ['1f33d', 'maïs', 'm', 'ma-ïs', '', 'ذُرَة', 'manger'],
    lion: ['1f981', 'lion', 'l', 'lion', 'on', 'أَسَد', 'animal'], lapin: ['1f430', 'lapin', 'l', 'la-pin', 'in', 'أَرْنَب', 'animal'], lune: ['1f319', 'lune', 'l', 'lune', '', 'قَمَر', 'nature'], livre: ['1f4d6', 'livre', 'l', 'livre', '', 'كِتَاب', 'objet'], lit: ['1f6cf-fe0f', 'lit', 'l', 'lit', 'i', 'سَرِير', 'objet'], lait: ['1f95b', 'lait', 'l', 'lait', '', 'حَلِيب', 'manger'], loup: ['1f43a', 'loup', 'l', 'loup', 'ou', 'ذِئْب', 'animal'],
    ballon: ['1f388', 'ballon', 'b', 'bal-lon', 'on', 'بَالُون', 'objet'], bateau: ['26f5', 'bateau', 'b', 'ba-teau', 'o', 'قَارِب', 'route'], banane: ['1f34c', 'banane', 'b', 'ba-nane', '', 'مَوْز', 'manger'], bus: ['1f68c', 'bus', 'b', 'bus', '', 'حَافِلَة', 'route'], bebe: ['1f476', 'bébé', 'b', 'bé-bé', 'é', 'رَضِيع', 'corps'],
    chat: ['1f431', 'chat', 'ch', 'chat', 'a', 'قِطّ', 'animal'], cheval: ['1f434', 'cheval', 'ch', 'che-val', '', 'حِصَان', 'animal'], chien: ['1f436', 'chien', 'ch', 'chien', 'in', 'كَلْب', 'animal'], chapeau: ['1f452', 'chapeau', 'ch', 'cha-peau', 'o', 'قُبَّعَة', 'objet'], chateau: ['1f3f0', 'château', 'ch', 'châ-teau', 'o', 'قَصْر', 'objet'], chaussure: ['1f45f', 'chaussure', 'ch', 'chaus-sure', 'ure', 'حِذَاء', 'objet'],
    tortue: ['1f422', 'tortue', 't', 'tor-tue', '', 'سُلَحْفَاة', 'animal'], tomate: ['1f345', 'tomate', 't', 'to-mate', '', 'طَمَاطِم', 'manger'], train: ['1f686', 'train', 't', 'train', 'in', 'قِطَار', 'route'], tigre: ['1f42f', 'tigre', 't', 'tigre', '', 'نَمِر', 'animal'], telephone: ['1f4f1', 'téléphone', 't', 'té-lé-phone', '', 'هَاتِف', 'objet'],
    pomme: ['1f34e', 'pomme', 'p', 'pomme', '', 'تُفَّاحَة', 'manger'], poisson: ['1f41f', 'poisson', 'p', 'pois-son', 'on', 'سَمَكَة', 'animal'], papillon: ['1f98b', 'papillon', 'p', 'pa-pil-lon', 'on', 'فَرَاشَة', 'animal'], pain: ['1f35e', 'pain', 'p', 'pain', 'in', 'خُبْز', 'manger'], panda: ['1f43c', 'panda', 'p', 'pan-da', 'a', 'بَانْدَا', 'animal'], porte: ['1f6aa', 'porte', 'p', 'porte', '', 'بَاب', 'objet'],
    soleil: ['2600-fe0f', 'soleil', 's', 'so-leil', 'eil', 'شَمْس', 'nature'], souris: ['1f42d', 'souris', 's', 'sou-ris', 'i', 'فَأْر', 'animal'], serpent: ['1f40d', 'serpent', 's', 'ser-pent', 'an', 'ثُعْبَان', 'animal'], citron: ['1f34b', 'citron', 's', 'ci-tron', 'on', 'لَيْمُون', 'manger'], singe: ['1f435', 'singe', 's', 'singe', '', 'قِرْد', 'animal'],
    voiture: ['1f697', 'voiture', 'v', 'voi-ture', 'ure', 'سَيَّارَة', 'route'], vache: ['1f42e', 'vache', 'v', 'vache', '', 'بَقَرَة', 'animal'], velo: ['1f6b2', 'vélo', 'v', 'vé-lo', 'o', 'دَرَّاجَة', 'route'],
    fleur: ['1f338', 'fleur', 'f', 'fleur', '', 'زَهْرَة', 'nature'], fraise: ['1f353', 'fraise', 'f', 'fraise', '', 'فَرَاوْلَة', 'manger'], fromage: ['1f9c0', 'fromage', 'f', 'fro-mage', 'age', 'جُبْن', 'manger'], fusee: ['1f680', 'fusée', 'f', 'fu-sée', 'é', 'صَارُوخ', 'route'],
    robot: ['1f916', 'robot', 'r', 'ro-bot', 'o', 'رُوبُوت', 'objet'], robe: ['1f457', 'robe', 'r', 'robe', '', 'فُسْتَان', 'objet'], renard: ['1f98a', 'renard', 'r', 're-nard', 'ar', 'ثَعْلَب', 'animal'], raisin: ['1f347', 'raisin', 'r', 'rai-sin', 'in', 'عِنَب', 'manger'], roue: ['1f6de', 'roue', 'r', 'roue', 'ou', 'عَجَلَة', 'objet'],
    carotte: ['1f955', 'carotte', 'k', 'ca-rotte', '', 'جَزَر', 'manger'], camion: ['1f69a', 'camion', 'k', 'ca-mion', 'on', 'شَاحِنَة', 'route'], cadeau: ['1f381', 'cadeau', 'k', 'ca-deau', 'o', 'هَدِيَّة', 'objet'], canard: ['1f986', 'canard', 'k', 'ca-nard', 'ar', 'بَطَّة', 'animal'], cle: ['1f511', 'clé', 'k', 'clé', 'é', 'مِفْتَاح', 'objet'], crayon: ['270f-fe0f', 'crayon', 'k', 'cra-yon', 'on', 'قَلَم', 'objet'],
    dauphin: ['1f42c', 'dauphin', 'd', 'dau-phin', 'in', 'دُلْفِين', 'animal'], dent: ['1f9b7', 'dent', 'd', 'dent', 'an', 'سِنّ', 'corps'], dragon: ['1f432', 'dragon', 'd', 'dra-gon', 'on', 'تِنِّين', 'animal'],
    nez: ['1f443', 'nez', 'n', 'nez', 'é', 'أَنْف', 'corps'], nuage: ['2601-fe0f', 'nuage', 'n', 'nu-age', 'age', 'غَيْمَة', 'nature'], nid: ['1fab9', 'nid', 'n', 'nid', 'i', 'عُشّ', 'nature'],
    girafe: ['1f992', 'girafe', 'j', 'gi-rafe', '', 'زَرَافَة', 'animal'], gateau: ['1f382', 'gâteau', 'g', 'gâ-teau', 'o', 'كَعْكَة', 'manger'], guitare: ['1f3b8', 'guitare', 'g', 'gui-tare', 'ar', 'جِيتَار', 'objet'], glace: ['1f366', 'glace', 'g', 'glace', '', 'مُثَلَّجَات', 'manger'], grenouille: ['1f438', 'grenouille', 'g', 'gre-nouille', '', 'ضِفْدَع', 'animal'],
    avion: ['2708-fe0f', 'avion', 'a', 'a-vion', 'on', 'طَائِرَة', 'route'], arbre: ['1f333', 'arbre', 'a', 'arbre', '', 'شَجَرَة', 'nature'], abeille: ['1f41d', 'abeille', 'a', 'a-beille', 'eil', 'نَحْلَة', 'animal'], ananas: ['1f34d', 'ananas', 'a', 'a-na-nas', '', 'أَنَانَاس', 'manger'],
    etoile: ['2b50', 'étoile', 'é', 'é-toile', '', 'نَجْمَة', 'nature'], elephant: ['1f418', 'éléphant', 'é', 'é-lé-phant', 'an', 'فِيل', 'animal'], ecole: ['1f3eb', 'école', 'é', 'é-cole', '', 'مَدْرَسَة', 'objet'],
    orange: ['1f34a', 'orange', '', 'o-range', '', 'بُرْتُقَال', 'manger'], ours: ['1f43b', 'ours', '', 'ours', '', 'دُبّ', 'animal'], oeil: ['1f441-fe0f', 'œil', '', 'œil', '', 'عَيْن', 'corps'], oeuf: ['1f95a', 'œuf', '', 'œuf', '', 'بَيْضَة', 'manger']
  };
  for (const k in WORDS) put('m_' + k, WORDS[k][1][0].toUpperCase() + WORDS[k][1].slice(1) + '.', WORDS[k][5] + '.');
  // Sons qui se ressemblent : jamais ensemble dans les premiers niveaux
  const SNEAR = { fr: ['pb', 'td', 'kg', 'fv', 'mn', ['s', 'ch', 'j', 'z'], ['é', 'a']], ar: ['طتد', 'سصثش', 'قكغ', 'حهخع', 'دضذز', 'ظذز', 'أع'] };

  // ---- Lettres ----
  const LETTERS = {
    fr: [...'ABCDEFGHIJKLMNOPQRSTUVWXYZÉÇ'],
    ar: [...'أبتثجحخدذرزسشصضطظعغفقكلمنهوي']
  };
  const ARN = ['الْأَلِف', 'الْبَاء', 'التَّاء', 'الثَّاء', 'الْجِيم', 'الْحَاء', 'الْخَاء', 'الدَّال', 'الذَّال', 'الرَّاء', 'الزَّاي', 'السِّين', 'الشِّين', 'الصَّاد', 'الضَّاد', 'الطَّاء', 'الظَّاء', 'الْعَيْن', 'الْغَيْن', 'الْفَاء', 'الْقَاف', 'الْكَاف', 'اللَّام', 'الْمِيم', 'النُّون', 'الْهَاء', 'الْوَاو', 'الْيَاء'];
  LETTERS.fr.forEach((l, i) => put('let_' + i, l === 'É' ? 'La lettre E accent aigu.' : l === 'Ç' ? 'La lettre C cédille.' : `La lettre ${l}.`, `حَرْفُ ${ARN[i]}.`));

  // ---- La journée et l'heure ----
  const MOMENTS = { matin: ['1f305', 'Le matin.', 'فِي الصَّبَاح.'], midi: ['1f31e', 'À midi.', 'عِنْدَ الظُّهْر.'], nuit: ['1f303', 'La nuit.', 'فِي اللَّيْل.'] };
  // Dans l'ordre de la journée : [image, moment, français, arabe]
  const DAY = {
    reveil: ['23f0', 'matin', 'On se réveille.', 'نَسْتَيْقِظُ مِنَ النَّوْم.'], petitdej: ['1f950', 'matin', 'On prend le petit déjeuner.', 'نَأْكُلُ الْفَطُور.'], partir: ['1f392', 'matin', "On part à l'école.", 'نَذْهَبُ إِلَى الْمَدْرَسَة.'],
    dejeuner: ['1f37d-fe0f', 'midi', 'On prend le déjeuner.', 'نَأْكُلُ الْغَدَاء.'], gouter: ['1f36a', '', 'On prend le goûter.', 'نَأْكُلُ وَجْبَةً خَفِيفَة.'], bain: ['1f6c1', '', 'On prend son bain.', 'نَسْتَحِمّ.'], dodo: ['1f634', 'nuit', 'On dort dans son lit.', 'نَنَامُ فِي السَّرِير.']
  };
  const HA = ['', 'الْوَاحِدَة', 'الثَّانِيَة', 'الثَّالِثَة', 'الرَّابِعَة', 'الْخَامِسَة', 'السَّادِسَة', 'السَّابِعَة', 'الثَّامِنَة', 'التَّاسِعَة', 'الْعَاشِرَة', 'الْحَادِيَةَ عَشْرَة', 'الثَّانِيَةَ عَشْرَة'];
  for (const k in MOMENTS) put('mo_' + k, MOMENTS[k][1], MOMENTS[k][2]);
  for (const k in DAY) put('da_' + k, DAY[k][2], DAY[k][3]);
  for (let h = 1; h <= 12; h++) {
    const f = h === 12 ? 'midi' : h === 1 ? 'une heure' : D.NUM[h] + ' heures';
    put('h_' + h, `Il est ${f}.`, `السَّاعَةُ ${HA[h]}.`); put('hd_' + h, `Il est ${f} et ${h === 12 ? 'demi' : 'demie'}.`, `السَّاعَةُ ${HA[h]}${h > 10 ? 'َ' : 'ُ'} وَالنِّصْف.`);
  }

  // ---- Émotions : [visages, chat, question, phrase] ----
  const EMO = {
    content: [['1f604', '1f600', '1f601'], '1f638', 'Qui est content ?', 'Il est content.', 'مَنْ هُوَ السَّعِيد؟', 'هُوَ سَعِيد.'], triste: [['1f622', '1f62d'], '1f63f', 'Qui est triste ?', 'Il est triste.', 'مَنْ هُوَ الْحَزِين؟', 'هُوَ حَزِين.'],
    colere: [['1f621', '1f620'], '1f63e', 'Qui est en colère ?', 'Il est en colère.', 'مَنْ هُوَ الْغَاضِب؟', 'هُوَ غَاضِب.'], peur: [['1f628', '1f631'], '1f640', 'Qui a peur ?', 'Il a peur.', 'مَنْ هُوَ الْخَائِف؟', 'هُوَ خَائِف.'],
    surpris: [['1f62e', '1f632'], '', 'Qui est surpris ?', 'Il est surpris.', 'مَنْ هُوَ الْمُتَفَاجِئ؟', 'هُوَ مُتَفَاجِئ.'], fatigue: [['1f971'], '', 'Qui est fatigué ?', 'Il est fatigué.', 'مَنْ هُوَ الْمُتْعَب؟', 'هُوَ مُتْعَب.'], malade: [['1f912', '1f927'], '', 'Qui est malade ?', 'Il est malade.', 'مَنْ هُوَ الْمَرِيض؟', 'هُوَ مَرِيضٌ الْيَوْم.']
  };
  const ENEAR = [['peur', 'surpris'], ['triste', 'malade'], ['triste', 'fatigue'], ['malade', 'fatigue'], ['triste', 'colere'], ['triste', 'peur'], ['content', 'surpris']];
  // Petites histoires : [image, émotion, français, arabe]
  const STORY = {
    cadeau: ['1f381', 'content', 'Il reçoit un beau cadeau.', 'وَصَلَتْهُ هَدِيَّةٌ جَمِيلَة.'], glace: ['1f366', 'triste', 'Sa glace est tombée par terre.', 'سَقَطَتْ مُثَلَّجَاتُهُ عَلَى الْأَرْض.'], jouet: ['1f9f8', 'colere', 'On lui a pris son jouet sans demander.', 'أَخَذُوا لُعْبَتَهُ بِدُونِ إِذْن.'],
    orage: ['26c8-fe0f', 'peur', 'Il entend un gros orage dans le noir.', 'يَسْمَعُ صَوْتَ الرَّعْدِ فِي الظَّلَام.'], magie: ['1f3a9', 'surpris', 'Un lapin sort du chapeau !', 'خَرَجَ أَرْنَبٌ مِنَ الْقُبَّعَة!'], tard: ['1f319', 'fatigue', 'Il est très tard, et il bâille.', 'تَأَخَّرَ الْوَقْت، وَهُوَ يَتَثَاءَب.'],
    fievre: ['1f321-fe0f', 'malade', 'Il a de la fièvre.', 'حَرَارَتُهُ مُرْتَفِعَة.'], fete: ['1f382', 'content', "C'est son anniversaire !", 'الْيَوْمَ عِيدُ مِيلَادِه!'], ballon: ['1f388', 'triste', "Son ballon s'est envolé.", 'طَارَ بَالُونُهُ بَعِيدًا.'], araignee: ['1f577-fe0f', 'peur', 'Il voit une énorme araignée.', 'يَرَى عَنْكَبُوتًا كَبِيرًا.'],
    course: ['1f45f', 'fatigue', 'Il a couru toute la journée.', 'رَكَضَ طُولَ النَّهَار.'], dessin: ['1f58d-fe0f', 'colere', 'On a gribouillé exprès sur son dessin.', 'خَرْبَشُوا عَلَى رَسْمَتِهِ عَمْدًا.'], ventre: ['1f48a', 'malade', 'Il a très mal au ventre.', 'بَطْنُهُ يُؤْلِمُهُ كَثِيرًا.'], ami: ['26bd', 'content', 'Son ami vient jouer avec lui.', 'جَاءَ صَدِيقُهُ لِيَلْعَبَ مَعَه.'], boite: ['1f4e6', 'surpris', 'Quelque chose bouge dans la boîte !', 'شَيْءٌ يَتَحَرَّكُ دَاخِلَ الصُّنْدُوق!']
  };
  for (const k in EMO) { put('q_em_' + k, EMO[k][2], EMO[k][4]); put('em_' + k, EMO[k][3], EMO[k][5]); }
  for (const k in STORY) put('st_' + k, STORY[k][2], STORY[k][3]);

  // ---- Formes ----
  const SHAPES = { rond: ['Le rond.', 'الدَّائِرَة.'], carre: ['Le carré.', 'الْمُرَبَّع.'], triangle: ['Le triangle.', 'الْمُثَلَّث.'], rectangle: ['Le rectangle.', 'الْمُسْتَطِيل.'], etoile: ["L'étoile.", 'النَّجْمَة.'], coeur: ['Le cœur.', 'الْقَلْب.'], ovale: ["L'ovale.", 'الشَّكْلُ الْبَيْضَوِيّ.'], losange: ['Le losange.', 'الْمُعَيَّن.'], hexagone: ["L'hexagone.", 'الشَّكْلُ السُّدَاسِيّ.'] };
  const LOOKS = { rond: ['26bd', '1f36a', '1f3c0'], triangle: ['1f4d0', '1f355'], rectangle: ['1f6aa', '1f4f1'], etoile: ['2b50', '1f31f'], coeur: ['2764-fe0f', '1f49b'], ovale: ['1f95a', '1f3c9'] };
  for (const k in SHAPES) put('fo_' + k, ...SHAPES[k]);

  // ---- Consignes, mini-leçons, noms des jeux ----
  const T = {
    w_mots: ["Bienvenue sur l'île des mots !", 'جَزِيرَةُ الْكَلِمَات!'], w_vie: ["Bienvenue sur l'île de la journée !", 'جَزِيرَةُ الْيَوْم!'],
    q_comme: ['Qu\'est-ce qui commence comme…', 'مَا الَّذِي يَبْدَأُ مِثْلَ…'], q_rime: ['Qu\'est-ce qui finit comme…', 'مَا الَّذِي يَنْتَهِي مِثْلَ…'], q_sonint: ['Lequel ne commence pas comme les autres ?', 'أَيُّ كَلِمَةٍ لَا تَبْدَأُ مِثْلَ الْبَاقِي؟'], q_sontri: ['Range ensemble les mots qui commencent pareil !', 'هَيَّا نَجْمَعِ الْكَلِمَاتِ الَّتِي تَبْدَأُ بِنَفْسِ الصَّوْت!'], q_syl: ['Combien de syllabes y a-t-il dans…', 'كَمْ مَقْطَعًا فِي كَلِمَةِ…'],
    q_let: ['Touche la bonne lettre !', 'هَيَّا نَلْمِسِ الْحَرْفَ الصَّحِيح!'], q_par: ['Quel mot commence par cette lettre ?', 'أَيُّ كَلِمَةٍ تَبْدَأُ بِهٰذَا الْحَرْف؟'], q_quelle: ['Par quelle lettre commence ce mot ?', 'بِأَيِّ حَرْفٍ تَبْدَأُ هٰذِهِ الْكَلِمَة؟'], q_debut: ['Quelle lettre manque au début du mot ?', 'أَيُّ حَرْفٍ يَنْقُصُ فِي أَوَّلِ الْكَلِمَة؟'], q_ass: ["Touche les morceaux dans l'ordre pour écrire…", 'هَيَّا نُرَتِّبِ الْحُرُوفَ لِنَكْتُبَ…'], q_mot: ['Où est écrit le mot…', 'أَيْنَ كُتِبَتْ كَلِمَةُ…'], q_lire: ['Lis le mot, et trouve la bonne image !', 'هَيَّا نَقْرَأِ الْكَلِمَة، ثُمَّ نَجِدِ الصُّورَة!'],
    q_lang: ['Écoute le mot en arabe. Où est la bonne image ?', 'هَيَّا نَسْمَعِ الْكَلِمَةَ بِالْفَرَنْسِيَّة. أَيْنَ الصُّورَة؟'], q_parle: ["Comment dit-on ce mot en arabe ? Écoute bien !", 'كَيْفَ نَقُولُ هٰذِهِ الْكَلِمَةَ بِالْفَرَنْسِيَّة؟'], q_ecrit: ['Voici un mot écrit en arabe. Où est la bonne image ?', 'هٰذِهِ كَلِمَةٌ بِالْفَرَنْسِيَّة. أَيْنَ الصُّورَة؟'],
    q_quand: ["À quel moment de la journée ?", 'مَتَى يَكُونُ ذٰلِك؟'], q_jour: ['Touche les images dans l\'ordre de la journée !', 'هَيَّا نُرَتِّبِ الصُّوَرَ مِنَ الصَّبَاحِ إِلَى اللَّيْل!'], q_heure: ['Quelle heure est-il ?', 'كَمِ السَّاعَة؟'], q_horl: ['Trouve la bonne horloge !', 'أَيْنَ السَّاعَةُ الصَّحِيحَة؟'], q_regle: ["Mets la petite aiguille sur la bonne heure !", 'هَيَّا نَضَعِ الْعَقْرَبَ الصَّغِيرَ فِي مَكَانِه!'], q_1h: ['Quelle heure sera-t-il dans une heure ?', 'كَمْ تَكُونُ السَّاعَةُ بَعْدَ سَاعَةٍ وَاحِدَة؟'],
    sh_cout: ['Ça coûte…', 'السِّعْرُ هُوَ…'], sh_paye: ['Mets les pièces pour payer !', 'هَيَّا نَضَعِ النُّقُودَ لِنَدْفَع!'], sh_piece: ['Trouve la pièce de…', 'أَيْنَ الْقِطْعَةُ الَّتِي قِيمَتُهَا…'], sh_tot: ['Combien ça coûte en tout ?', 'كَمْ نَدْفَعُ فِي الْمَجْمُوع؟'], sh_donne: ['Tu donnes…', 'نُعْطِي الْبَائِعَ…'], sh_rend: ['Combien doit-on te rendre ?', 'كَمْ يُرْجِعُ لَنَا الْبَائِع؟'], sh_as: ['Tu as…', 'عِنْدَنَا…'], sh_achat: ['Que peux-tu acheter ?', 'مَاذَا يُمْكِنُ أَنْ نَشْتَرِي؟'], sh_cher: ["Qu'est-ce qui coûte le plus cher ?", 'مَا هُوَ الْأَغْلَى؟'], sh_merci: ['Merci ! Et à bientôt !', 'شُكْرًا! إِلَى اللِّقَاء!'],
    q_fo: ['Trouve cette forme !', 'أَيْنَ هٰذَا الشَّكْل؟'], q_foo: ['Quel objet a cette forme ?', 'أَيُّ صُورَةٍ لَهَا هٰذَا الشَّكْل؟'], q_moi: ["Trouve l'autre moitié !", 'أَيْنَ النِّصْفُ الْآخَر؟'], q_pie: ["Quel morceau manque à l'image ?", 'أَيُّ قِطْعَةٍ تَنْقُصُ الصُّورَة؟'], q_puz: ['Finis le puzzle, morceau par morceau !', 'هَيَّا نُكْمِلِ الصُّورَةَ قِطْعَةً قِطْعَة!'], q_cof: ['Compte bien cette forme ! Combien y en a-t-il ?', 'هَيَّا نَعُدَّ هٰذَا الشَّكْل! كَمِ الْعَدَد؟'], q_tou: ['Trouve la même forme, mais tournée !', 'أَيْنَ نَفْسُ الشَّكْلِ بَعْدَ أَنْ دَار؟'],
    q_tan: ["Mets chaque forme à sa place !", 'هَيَّا نَضَعْ كُلَّ شَكْلٍ فِي مَكَانِه!'],
    ro_go: ["Guide le renard jusqu'à la fraise !", 'هَيَّا نُوصِلِ الثَّعْلَبَ إِلَى الْفَرَاوْلَة!'], ro_prog: ['Prépare tout le chemin, puis touche le bouton vert !', 'هَيَّا نَخْتَرِ الطَّرِيقَ كُلَّه، ثُمَّ نَضْغَطْ عَلَى الزِّرِّ الْأَخْضَر!'], ro_star: ["Prends l'étoile, puis va jusqu'à la fraise !", 'نَأْخُذُ النَّجْمَةَ أَوَّلًا، ثُمَّ نَذْهَبُ إِلَى الْفَرَاوْلَة!'], ro_bum: ["Oups ! On ne peut pas passer par là.", 'لَا يُمْكِنُ الْمُرُورُ مِنْ هُنَا.'],
    q_sent: ['Comment se sent-il ?', 'كَيْفَ يَشْعُر؟'], q_meme: ['Qui se sent comme lui ?', 'مَنْ يَشْعُرُ بِنَفْسِ الشُّعُور؟'], q_emi: ['Qui ne ressent pas la même chose que les autres ?', 'مَنْ لَا يَشْعُرُ مِثْلَ الْبَاقِي؟'],
    df_go: ['Voici ton défi du jour ! Trois questions, et un cadeau à ouvrir !', 'هٰذَا تَحَدِّي الْيَوْم! ثَلَاثَةُ أَسْئِلَة، ثُمَّ نَفْتَحُ الْهَدِيَّة!'], df_ok: ['Défi réussi ! Ouvre ton cadeau !', 'نَجَحْنَا فِي التَّحَدِّي! هَيَّا نَفْتَحِ الْهَدِيَّة!'], df_done: ["Bravo, ton défi est déjà réussi ! Reviens demain !", 'نَجَحْنَا فِي تَحَدِّي الْيَوْم! نَلْتَقِي غَدًا!'],
    l_sons_comme: ['Écoute bien le tout début du mot. Les deux mots commencent pareil !', 'نَسْمَعُ أَوَّلَ الْكَلِمَةِ جَيِّدًا. الْكَلِمَتَانِ تَبْدَآنِ بِنَفْسِ الصَّوْت!'], l_sons_rime: ['Écoute bien la fin du mot. Les deux mots finissent pareil !', 'نَسْمَعُ آخِرَ الْكَلِمَةِ جَيِّدًا. الْكَلِمَتَانِ تَنْتَهِيَانِ بِنَفْسِ الصَّوْت!'], l_sons_syll: ['On frappe dans ses mains pour chaque morceau du mot !', 'نُصَفِّقُ لِكُلِّ جُزْءٍ مِنَ الْكَلِمَة!'], l_sons_int: ['Écoute le début de chaque mot. Un seul est différent !', 'نَسْمَعُ أَوَّلَ كُلِّ كَلِمَة. وَاحِدَةٌ فَقَطْ مُخْتَلِفَة!'],
    l_lettres_lettre: ['Chaque lettre fait un son. Écoute le début du mot !', 'لِكُلِّ حَرْفٍ صَوْت. نَسْمَعُ أَوَّلَ الْكَلِمَة!'], l_lettres_ass: ["On commence par le début du mot, puis on continue jusqu'à la fin !", 'نَبْدَأُ بِالْحَرْفِ الْأَوَّل، ثُمَّ نُكْمِلُ حَتَّى آخِرِ الْكَلِمَة!'], l_lettres_mot: ['Regarde la première lettre, puis les autres !', 'نَنْظُرُ إِلَى الْحَرْفِ الْأَوَّل، ثُمَّ إِلَى بَاقِي الْحُرُوف!'],
    l_langues_ec: ['Le même objet a un nom dans chaque langue. Écoute !', 'كُلُّ شَيْءٍ لَهُ اسْمٌ فِي كُلِّ لُغَة. هَيَّا نَسْمَع!'], l_horloge_lire: ["La petite aiguille montre l'heure !", 'الْعَقْرَبُ الصَّغِيرُ يَدُلُّ عَلَى السَّاعَة!'], l_horloge_demie: ["Quand la grande aiguille est tout en bas, c'est la demie !", 'عِنْدَمَا يَكُونُ الْعَقْرَبُ الْكَبِيرُ فِي الْأَسْفَل، نَقُول: وَالنِّصْف!'],
    l_marchand_paye: ["On ajoute des pièces jusqu'à arriver au prix !", 'نُضِيفُ النُّقُودَ حَتَّى نَصِلَ إِلَى السِّعْر!'], l_marchand_rend: ['On part du prix, et on compte jusqu\'à ce que tu as donné !', 'نَبْدَأُ مِنَ السِّعْر، وَنَعُدُّ حَتَّى نَصِلَ إِلَى مَا أَعْطَيْنَاه!'], l_marchand_achat: ['Le prix ne doit pas être plus grand que ce que tu as !', 'السِّعْرُ لَا يَكُونُ أَكْبَرَ مِمَّا عِنْدَنَا!'],
    l_formes_tou: ['La forme a tourné, mais elle n\'a pas changé !', 'الشَّكْلُ دَار، لٰكِنَّهُ لَمْ يَتَغَيَّر!'], l_robot_prog: ['On met les flèches une par une, et le renard suit le chemin !', 'نَضَعُ الْأَسْهُمَ وَاحِدًا وَاحِدًا، وَالثَّعْلَبُ يَتْبَعُ الطَّرِيق!'], l_emotions_sit: ["Imagine que ça t'arrive à toi !", 'نَتَخَيَّلُ أَنَّ هٰذَا حَدَثَ لَنَا!']
  };
  for (const k in T) put(k, ...T[k]);
  // Nom de chaque jeu : affiché sur sa carte et dit par la voix
  const TITLES = {
    suite: ['Les suites', 'مَا التَّالِي؟'], intrus: ["L'intrus", 'الْمُخْتَلِف'], memo: ['Les paires', 'الْمُتَشَابِهَات'], sudoku: ['La grille', 'الشَّبَكَة'], formes: ['Les formes', 'الْأَشْكَال'], robot: ['Le chemin', 'الطَّرِيق'],
    compte: ['Compter', 'الْعَدّ'], compare: ['Plus ou moins', 'أَكْثَر أَمْ أَقَلّ'], calcul: ['Calculer', 'الْحِسَاب'], train: ['Le train', 'الْقِطَار'], fois: ['Multiplier', 'الضَّرْب'], trouvex: ['Trouve x', 'الْمُعَادَلَات'],
    atelier: ['Mon atelier', 'مَرْسَمِي'], ballons: ['Les ballons', 'الْبَالُونَات'], melange: ['Les mélanges', 'مَزْجُ الْأَلْوَان'], tri: ['Ranger', 'التَّرْتِيب'], simon: ['La mélodie', 'اللَّحْن'],
    ombre: ['Les ombres', 'الظِّلَال'], cri: ['Les cris', 'أَصْوَاتُ الْحَيَوَانَات'], repas: ['Les repas', 'الطَّعَام'], maison: ['Les maisons', 'الْبُيُوت'],
    sons: ['Les sons', 'أَوَّلُ الْكَلِمَة'], lettres: ['Les lettres', 'الْحُرُوف'], langues: ['Deux langues', 'لُغَتَان'], emotions: ['Les émotions', 'الْمَشَاعِر'], horloge: ["L'heure", 'السَّاعَة'], marchand: ['Le marchand', 'الدُّكَّان'], defi: ['Le défi du jour', 'تَحَدِّي الْيَوْم']
  };
  for (const k in TITLES) put('g_' + k, TITLES[k][0] + (/\?$/.test(TITLES[k][0]) ? '' : '.'), TITLES[k][1] + (/؟$/.test(TITLES[k][1]) ? '' : '.'));

  Object.assign(D, { WORDS, SNEAR, LETTERS, MOMENTS, DAY, EMO, ENEAR, STORY, SHAPES, LOOKS, TITLES });
})(DATA);
