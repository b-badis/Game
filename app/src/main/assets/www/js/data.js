/* Données du jeu : animaux, couleurs, textes parlés. Aucun accès au DOM ici :
   ce fichier est aussi lu par tools/build_voices.py pour générer les voix. */
(function (root) {
  // id: [emoji, nom avec article, phrase « le saviez-vous », image en pied éventuelle]
  const ANIMALS = {
    lion: ['1f981', 'Le lion', "Le lion rugit très fort. On l'entend de très loin !"],
    tigre: ['1f42f', 'Le tigre', 'Le tigre adore nager dans l\'eau.', '1f405'],
    elephant: ['1f418', "L'éléphant", "L'éléphant boit et se douche avec sa trompe."],
    girafe: ['1f992', 'La girafe', "La girafe est l'animal le plus grand du monde."],
    zebre: ['1f993', 'Le zèbre', 'Chaque zèbre a des rayures différentes.'],
    singe: ['1f435', 'Le singe', 'Le singe grimpe aux arbres avec ses mains et ses pieds.', '1f412'],
    gorille: ['1f98d', 'Le gorille', 'Le gorille est le plus grand de tous les singes.'],
    panda: ['1f43c', 'Le panda', 'Le panda mange du bambou presque toute la journée.'],
    ours: ['1f43b', "L'ours", "L'ours dort bien au chaud pendant l'hiver."],
    ourspolaire: ['1f43b-200d-2744-fe0f', "L'ours polaire", "L'ours polaire vit dans la neige et la glace."],
    koala: ['1f428', 'Le koala', 'Le koala dort presque toute la journée dans son arbre.'],
    lapin: ['1f430', 'Le lapin', 'Le lapin saute quand il est content.', '1f407'],
    renard: ['1f98a', 'Le renard', 'Le renard a une belle queue toute douce qui lui tient chaud.'],
    loup: ['1f43a', 'Le loup', 'Le loup vit en famille. Sa famille s\'appelle une meute.'],
    chien: ['1f436', 'Le chien', 'Le chien remue la queue quand il est content.', '1f415'],
    chat: ['1f431', 'Le chat', 'Le chat ronronne quand on le caresse.', '1f408'],
    vache: ['1f42e', 'La vache', 'La vache nous donne du lait.', '1f404'],
    cochon: ['1f437', 'Le cochon', 'Le cochon se roule dans la boue pour avoir moins chaud.', '1f416'],
    mouton: ['1f411', 'Le mouton', 'Avec la laine du mouton, on fait des pulls bien chauds.'],
    chevre: ['1f410', 'La chèvre', 'La chèvre sait grimper sur les rochers.'],
    cheval: ['1f434', 'Le cheval', 'Le cheval peut dormir debout.', '1f40e'],
    poule: ['1f414', 'La poule', 'La poule pond des œufs.'],
    coq: ['1f413', 'Le coq', 'Le coq chante très tôt le matin.'],
    poussin: ['1f425', 'Le poussin', "Le poussin sort de l'œuf en cassant la coquille."],
    canard: ['1f986', 'Le canard', "Les plumes du canard ne se mouillent pas dans l'eau."],
    grenouille: ['1f438', 'La grenouille', "Quand elle est bébé, la grenouille s'appelle un têtard."],
    tortue: ['1f422', 'La tortue', 'La tortue se cache dans sa carapace.'],
    serpent: ['1f40d', 'Le serpent', "Le serpent n'a pas de pattes. Il rampe !"],
    crocodile: ['1f40a', 'Le crocodile', 'Le crocodile a beaucoup de dents très pointues.'],
    poisson: ['1f420', 'Le poisson', "Le poisson respire sous l'eau."],
    dauphin: ['1f42c', 'Le dauphin', "Le dauphin saute hors de l'eau pour jouer."],
    baleine: ['1f433', 'La baleine', 'La baleine bleue est le plus gros animal du monde.'],
    requin: ['1f988', 'Le requin', 'Quand le requin perd une dent, une autre repousse.'],
    pieuvre: ['1f419', 'La pieuvre', 'La pieuvre a huit bras.'],
    crabe: ['1f980', 'Le crabe', 'Le crabe marche sur le côté.'],
    manchot: ['1f427', 'Le manchot', 'Le manchot ne vole pas, mais il nage très bien.'],
    phoque: ['1f9ad', 'Le phoque', "Le phoque peut rester longtemps sous l'eau."],
    hibou: ['1f989', 'Le hibou', 'Le hibou se réveille quand il fait nuit.'],
    aigle: ['1f985', "L'aigle", "L'aigle voit très bien, même de très haut."],
    perroquet: ['1f99c', 'Le perroquet', 'Le perroquet peut répéter des mots.'],
    flamant: ['1f9a9', 'Le flamant rose', 'Le flamant rose dort debout, sur une seule patte.'],
    paon: ['1f99a', 'Le paon', 'Le paon ouvre ses plumes comme un éventail.'],
    abeille: ['1f41d', "L'abeille", "L'abeille fabrique du miel."],
    coccinelle: ['1f41e', 'La coccinelle', 'La coccinelle a des petits points sur le dos.'],
    papillon: ['1f98b', 'Le papillon', 'Avant de voler, le papillon était une chenille.'],
    escargot: ['1f40c', "L'escargot", "L'escargot porte sa maison sur son dos."],
    souris: ['1f42d', 'La souris', 'La souris a de longues moustaches pour se guider dans le noir.', '1f401'],
    ecureuil: ['1f43f-fe0f', "L'écureuil", "L'écureuil cache des noisettes pour l'hiver."],
    herisson: ['1f994', 'Le hérisson', 'Le hérisson se met en boule quand il a peur.'],
    kangourou: ['1f998', 'Le kangourou', 'Maman kangourou porte son bébé dans sa poche.'],
    hippopotame: ['1f99b', "L'hippopotame", "L'hippopotame reste dans l'eau pour ne pas avoir trop chaud."],
    rhinoceros: ['1f98f', 'Le rhinocéros', 'Le rhinocéros a une corne sur le nez.'],
    paresseux: ['1f9a5', 'Le paresseux', 'Le paresseux bouge tout doucement.'],
    cerf: ['1f98c', 'Le cerf', 'Le cerf perd ses bois chaque année, et ils repoussent.'],
    dromadaire: ['1f42a', 'Le dromadaire', 'Le dromadaire a une seule bosse.'],
    chauvesouris: ['1f987', 'La chauve-souris', 'La chauve-souris dort la tête en bas.'],
    licorne: ['1f984', 'La licorne', 'La licorne est un animal magique des contes de fées.'],
    dragon: ['1f432', 'Le dragon', 'Le dragon crache du feu dans les histoires.'],
    trex: ['1f996', 'Le tyrannosaure', 'Le tyrannosaure avait des bras tout petits.'],
    diplo: ['1f995', 'Le diplodocus', 'Le diplodocus avait un très long cou et mangeait des plantes.']
  };
  const LEGEND = ['licorne', 'dragon', 'trex', 'diplo'];

  // id: [nom, code couleur clair, code couleur foncé, pluriel masculin]
  const COLORS = {
    rouge: ['rouge', '#ff5a5f', '#d92b3a', 'rouges'],
    bleu: ['bleu', '#3fa2ff', '#1569d6', 'bleus'],
    jaune: ['jaune', '#ffd93b', '#f0a800', 'jaunes'],
    vert: ['vert', '#4fd06b', '#1f9a45', 'verts'],
    orange: ['orange', '#ff9d3c', '#ea6a0c', 'orange'],
    violet: ['violet', '#a56bff', '#6d32d1', 'violets'],
    rose: ['rose', '#ff94c9', '#ee4f9c', 'roses'],
    marron: ['marron', '#a9714b', '#6f4226', 'marron'],
    blanc: ['blanc', '#ffffff', '#cfd9e8', 'blancs'],
    noir: ['noir', '#4a4f5e', '#1d2029', 'noirs'],
    gris: ['gris', '#b4bccb', '#7d8799', 'gris'],
    bleuclair: ['bleu clair', '#a5e0ff', '#63bdf0', 'bleu clair'],
    vertclair: ['vert clair', '#c0f5a0', '#8fdc6a', 'vert clair'],
    mauve: ['mauve', '#dcc4ff', '#b996f2', 'mauves'],
    beige: ['beige', '#ecd3ac', '#d0b080', 'beiges'],
    bleufonce: ['bleu foncé', '#26479c', '#13296b', 'bleu foncé'],
    vertfonce: ['vert foncé', '#1f6b3c', '#0f4424', 'vert foncé'],
    bordeaux: ['bordeaux', '#94213f', '#621029', 'bordeaux'],
    turquoise: ['turquoise', '#2ed3c6', '#129c93', 'turquoise'],
    orangeclair: ['orange clair', '#ffc09a', '#f29b6c', 'orange clair']
  };
  // Du plus simple au plus difficile
  const MIXES = [
    ['rouge', 'jaune', 'orange'], ['bleu', 'jaune', 'vert'], ['rouge', 'bleu', 'violet'],
    ['rouge', 'blanc', 'rose'], ['bleu', 'blanc', 'bleuclair'], ['noir', 'blanc', 'gris'],
    ['vert', 'blanc', 'vertclair'], ['violet', 'blanc', 'mauve'], ['marron', 'blanc', 'beige'],
    ['bleu', 'noir', 'bleufonce'], ['vert', 'noir', 'vertfonce'], ['rouge', 'noir', 'bordeaux'],
    ['bleu', 'vert', 'turquoise'], ['rouge', 'vert', 'marron'], ['orange', 'blanc', 'orangeclair']
  ];
  const TRIPLES = [['rouge', 'bleu', 'blanc', 'mauve'], ['bleu', 'jaune', 'blanc', 'vertclair'], ['rouge', 'jaune', 'blanc', 'orangeclair'], ['bleu', 'jaune', 'noir', 'vertfonce'], ['rouge', 'vert', 'blanc', 'beige']];
  // Teintes trop proches pour être proposées ensemble
  const NEAR = [['beige', 'orangeclair'], ['turquoise', 'bleuclair'], ['marron', 'bordeaux'], ['noir', 'bleufonce'], ['mauve', 'rose'], ['vertfonce', 'noir'], ['orange', 'orangeclair'], ['bordeaux', 'violet'], ['vertclair', 'turquoise'], ['vertclair', 'vert'], ['mauve', 'violet'], ['gris', 'bleuclair']];

  // Objets à compter : id: [emoji, « de … » au pluriel]
  const COUNT = {
    lapins: ['1f430', 'de lapins'], pommes: ['1f34e', 'de pommes'], etoiles: ['2b50', "d'étoiles"],
    poussins: ['1f425', 'de poussins'], papillons: ['1f98b', 'de papillons'], poissons: ['1f420', 'de poissons'],
    fraises: ['1f353', 'de fraises'], coccinelles: ['1f41e', 'de coccinelles'], voitures: ['1f697', 'de voitures'],
    ballons: ['26bd', 'de ballons'], grenouilles: ['1f438', 'de grenouilles'], fleurs: ['1f338', 'de fleurs'],
    gateaux: ['1f36a', 'de biscuits'], canards: ['1f986', 'de canards']
  };

  // Aliments et repas. « aussi » = aliments plausibles, donc jamais proposés comme mauvaise réponse.
  const FOODS = {
    carotte: ['1f955', 'des carottes'], banane: ['1f34c', 'des bananes'], os: ['1f9b4', 'des os'],
    bambou: ['1f38d', 'du bambou'], noisette: ['1f330', 'des noisettes'], miel: ['1f36f', 'du miel'],
    herbe: ['1f33f', "de l'herbe"], mais: ['1f33d', 'du maïs'], poisson: ['1f41f', 'du poisson'],
    viande: ['1f969', 'de la viande'], feuilles: ['1f343', 'des feuilles'], ver: ['1fab1', 'des vers de terre'],
    fromage: ['1f9c0', 'du fromage'], glace: ['1f366', 'une glace'], bonbon: ['1f36d', 'une sucette']
  };
  const MEALS = {
    lapin: ['carotte', 'herbe feuilles'], singe: ['banane', 'noisette feuilles carotte mais miel ver'],
    chien: ['os', 'viande poisson fromage carotte'], panda: ['bambou', 'feuilles herbe carotte'],
    ecureuil: ['noisette', 'mais carotte feuilles'], ours: ['miel', 'poisson viande herbe noisette ver mais feuilles carotte'],
    vache: ['herbe', 'mais feuilles carotte bambou'], poule: ['mais', 'ver herbe feuilles fromage'],
    chat: ['poisson', 'viande fromage os'], lion: ['viande', 'os poisson'],
    koala: ['feuilles', 'herbe bambou'], herisson: ['ver', 'viande poisson'], phoque: ['poisson', 'viande ver'],
    mouton: ['herbe', 'mais feuilles carotte bambou'], souris: ['fromage', 'mais noisette carotte ver'],
    manchot: ['poisson', 'viande ver'], cheval: ['herbe', 'carotte mais feuilles'], girafe: ['feuilles', 'herbe'],
    elephant: ['feuilles', 'herbe banane mais bambou carotte'], crocodile: ['viande', 'poisson os'], requin: ['poisson', 'viande'],
    cochon: ['mais', 'carotte noisette ver fromage herbe feuilles banane'], tortue: ['feuilles', 'herbe carotte ver'], dauphin: ['poisson', 'viande'],
    loup: ['viande', 'os poisson'], tigre: ['viande', 'os poisson'], canard: ['mais', 'herbe ver feuilles poisson'], perroquet: ['noisette', 'mais banane feuilles carotte']
  };

  const HABITATS = {
    ferme: ['À la ferme !', 'vache cochon mouton poule coq cheval chevre'],
    mer: ['Dans la mer !', 'poisson dauphin baleine requin pieuvre'],
    savane: ['Dans la savane !', 'lion girafe zebre elephant rhinoceros'],
    banquise: ['Sur la banquise !', 'manchot ourspolaire'],
    foret: ['Dans la forêt !', 'ecureuil renard loup ours hibou cerf herisson'],
    jungle: ['Dans la jungle !', 'singe gorille paresseux perroquet'],
    mare: ['Dans la mare !', 'grenouille canard']
  };

  // Lieux qu'on ne propose pas ensemble (réponse discutable)
  const HNEAR = { jungle: 'savane foret', savane: 'jungle', foret: 'jungle', mare: 'ferme mer foret', ferme: 'mare', mer: 'mare banquise', banquise: 'mer' };

  // Vrais cris enregistrés
  const CRIES = {
    chien: 'dog', chat: 'cat', vache: 'cow', cochon: 'pig', mouton: 'sheep',
    coq: 'rooster', poule: 'hen', grenouille: 'frog', oiseau: 'bird', corbeau: 'crow'
  };
  const EXTRA = { oiseau: ['1f426', "L'oiseau"], corbeau: ['1f426-200d-2b1b', 'Le corbeau'] };

  const SORT = {
    rouge: ['1f34e', '1f353', '2764-fe0f', '1f345', '1f352', '1f339'],
    jaune: ['1f34c', '1f34b', '2b50', '1f425', '1f49b', '1f9c0'],
    bleu: ['1f499', '1f41f', '1f9e2', '1f456', '1f433', '1f48e'],
    vert: ['1f966', '1f340', '1f438', '1f952', '1f49a', '1f422'],
    orange: ['1f955', '1f34a', '1f3c0', '1f9e1', '1f383'],
    violet: ['1f346', '1f347', '1f49c', '1f9e4'],
    rose: ['1f338', '1f437', '1f380', '1f9a9'],
    marron: ['1f43b', '1f36b', '1f330', '1f954']
  };

  const CATS = {
    animaux: ['1f981', '1f418', '1f430', '1f436', '1f431', '1f42e', '1f43c', '1f437', '1f992', '1f427'],
    fruits: ['1f34e', '1f34c', '1f353', '1f347', '1f34a', '1f34b', '1f349', '1f350', '1f34d'],
    vehicules: ['1f697', '1f68c', '1f692', '1f69c', '1f680', '1f682', '1f681', '1f6b2'],
    habits: ['1f455', '1f456', '1f457', '1f9e6', '1f9e2', '1f45f', '1f9e4'],
    musique: ['1f3b8', '1f941', '1f3ba', '1f3b9']
  };
  // Familles voisines, pour les niveaux difficiles de « l'intrus »
  const KIN = [
    { oiseaux: ['1f986', '1f414', '1f985', '1f99c', '1f989', '1f9a9', '1f99a'], mer: ['1f420', '1f42c', '1f433', '1f988', '1f419', '1f980'], insectes: ['1f41d', '1f41e', '1f98b', '1f41c'], ferme: ['1f42e', '1f437', '1f434', '1f411', '1f410'] },
    { fruits: ['1f34e', '1f34c', '1f353', '1f347', '1f34a', '1f34d', '1f350'], legumes: ['1f955', '1f966', '1f33d', '1f346', '1f952', '1f954', '1f9c5'], sucre: ['1f370', '1f36d', '1f36c', '1f369', '1f36b', '1f366'] },
    { route: ['1f697', '1f68c', '1f692', '1f69c', '1f6b2'], sport: ['26bd', '1f3c0', '1f3be', '1f3c8', '1f3d0'], habits: ['1f455', '1f456', '1f457', '1f9e6', '1f9e2'], maison: ['1f6cf-fe0f', '1fa91', '1f6cb-fe0f', '1f6c1', '1f4a1'] }
  ];

  const DECOR = ['1f333', '1f332', '1f334', '1f33b', '1f337', '1f344', '1f3e1', '1f3f0', '26fa', '1f308', '1f388', '1f966', '26bd', '1f682'];

  const NUM = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze',
    'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf', 'vingt', 'vingt et un', 'vingt-deux',
    'vingt-trois', 'vingt-quatre', 'vingt-cinq', 'vingt-six', 'vingt-sept', 'vingt-huit', 'vingt-neuf', 'trente'];
  const DIZ = { 30: 'trente', 40: 'quarante' };
  for (let i = 31; i < 50; i++) { const d = i - i % 10; NUM[i] = i % 10 ? DIZ[d] + (i % 10 === 1 ? ' et un' : '-' + NUM[i % 10]) : DIZ[d]; }
  Object.assign(NUM, { 50: 'cinquante', 60: 'soixante', 70: 'soixante-dix', 80: 'quatre-vingts', 90: 'quatre-vingt-dix', 100: 'cent' });

  const cap = s => s[0].toUpperCase() + s.slice(1);
  const low = s => s[0].toLowerCase() + s.slice(1);

  // ---- Tous les textes parlés : id -> phrase ----
  const V = {
    title: 'Safari Malin !',
    hello1: 'Bonjour ! Je suis Filou le renard. On joue ensemble ?',
    hello2: 'Coucou ! Quel plaisir de te revoir !',
    hello3: 'Te revoilà ! Choisis une île pour jouer !',
    who: 'Qui va jouer ?',
    pick: 'Choisis ton animal préféré !',
    w_logique: "L'île des énigmes !", w_maths: "L'île des nombres !",
    w_couleurs: "Bienvenue sur l'île des couleurs !", w_animaux: "L'île des animaux !",
    q_suite: "Qu'est-ce qui vient après ?", q_trou: "Qu'est-ce qui manque dans la suite ?",
    q_intrus: "Trouve l'intrus ! Lequel n'est pas comme les autres ?",
    q_miroir: 'Trouve celui qui regarde de l\'autre côté !',
    q_memo: 'Retrouve les images qui sont pareilles !',
    q_sudoku: 'Chaque image est une seule fois par ligne et par colonne. Laquelle manque ici ?',
    q_plus: 'Où y en a-t-il le plus ?', q_moins: 'Où y en a-t-il le moins ?',
    q_grand: 'Quel est le plus grand nombre ?', q_petit: 'Quel est le plus petit nombre ?',
    q_train: 'Quel nombre manque dans le train ?',
    q_tri: 'Range chaque objet dans le panier de sa couleur !',
    q_simon: 'Regarde bien, et refais la même chose !', simon_go: 'À toi !',
    q_ombre: 'À qui appartient cette ombre ?', q_ombre2: "Où est l'ombre de cet animal ?", q_cache: 'Qui se cache ici ?',
    q_memo2: 'Retrouve chaque animal et son image noire !', q_memo3: 'Retrouve chaque nombre et ses points !',
    q_autant: 'Où y en a-t-il autant ?', q_ordre: 'Touche les nombres, du plus petit au plus grand !', q_ordre2: 'Touche les nombres, du plus grand au plus petit !',
    x_plus: 'Plus.', x_moins: 'Moins.', x_fait: 'Ça fait combien ?', x_reste: 'Il en reste combien ?', q_ajoute: 'Combien faut-il ajouter ?', q_trains: 'Quels nombres manquent dans le train ?',
    q_melm: 'Quelle couleur faut-il ajouter ?', q_clair: 'Touche les couleurs, de la plus claire à la plus foncée !', q_tripl: 'On mélange ces trois couleurs. Ça donne quelle couleur ?',
    q_famille: 'Range chaque image avec sa famille !', q_simonr: 'Regarde bien, puis refais tout en commençant par la fin !',
    q_crio: "Écoute bien, puis touche les animaux dans l'ordre !", q_crin: "Écoute bien ! Quel animal n'a rien dit ?",
    q_servir: 'Donne à chaque animal son repas !', q_rentre: 'Ramène chaque animal dans sa maison !',
    q_cri: 'Écoute bien ! Quel animal fait ce bruit ?',
    ok1: 'Bravo !', ok2: 'Super !', ok3: 'Génial !', ok4: 'Oui, bien joué !', ok5: 'Magnifique !', ok6: 'Tu as trouvé !', ok7: 'Fantastique !', ok8: 'Excellent !',
    no1: 'Essaie encore une fois !', no2: 'Presque ! Regarde bien.', no3: "Ce n'est pas tout à fait ça. Tu vas y arriver !", no4: 'Oh, ce n\'est pas ça. Cherche encore !',
    hint: 'Regarde, je t\'aide !',
    end3: 'Incroyable ! Trois étoiles ! Quel talent !',
    end2: 'Bravo ! Deux étoiles ! Continue comme ça !', end1: "Bien joué ! Tu as gagné une étoile !",
    level: 'Tu passes au niveau suivant !',
    gift: 'Un cadeau pour toi ! Touche-le pour l\'ouvrir !', newa: 'Tu as gagné un nouvel animal !',
    album: 'Voici ta collection !', locked: 'Cet animal est encore caché. Gagne des étoiles pour le trouver !',
    park: 'Bienvenue dans ton parc ! Fais glisser les animaux où tu veux !',
    parkempty: 'Joue pour gagner des animaux, et ils viendront dans ton parc !',
    parents: 'Cette partie est pour les parents.',
    pause: "C'est l'heure de faire une pause. À très bientôt !",
    all: 'Incroyable ! Tu as trouvé tous les animaux !'
  };
  NUM.forEach((n, i) => { V['n' + i] = cap(n) + '.'; if (i > 1 && i < 13) V['q_g_' + i] = `Où y en a-t-il ${n} ?`; });
  for (const k in ANIMALS) { V['a_' + k] = ANIMALS[k][1] + ' !'; V['f_' + k] = ANIMALS[k][2]; }
  for (const k in EXTRA) V['a_' + k] = EXTRA[k][1] + ' !';
  for (const k in COUNT) V['q_c_' + k] = 'Combien y a-t-il ' + COUNT[k][1] + ' ?';
  for (const k of ['rouge', 'bleu', 'jaune', 'vert', 'orange', 'violet', 'rose', 'marron', 'bleuclair', 'bleufonce', 'vertclair', 'vertfonce']) {
    V['q_b_' + k] = 'Touche tous les ballons ' + COLORS[k][3] + ' !'; if (/(clair|fonce)$/.test(k)) continue;
    V['q_x_' + k] = `Touche tous les ballons, mais pas les ${COLORS[k][3]} !`; V['q_e_' + k] = `Et aussi les ${COLORS[k][3]} !`;
  }
  for (const k in COLORS) V['c_' + k] = "Ça, c'est " + COLORS[k][0] + ' !';
  MIXES.forEach(([a, b, c]) => {
    const A = COLORS[a][0], B = COLORS[b][0], C = COLORS[c][0];
    V[`q_m_${c}`] = `Si on mélange ${A === 'orange' ? "de l'" : 'du '}${A} et du ${B}, ça donne quelle couleur ?`;
    V[`r_m_${c}`] = `Du ${A} et du ${B}, ça donne du ${C} !`;
    V[`q_f_${c}`] = `Comment fait-on ${/^orange/.test(c) ? "de l'" : 'du '}${C} ?`;
    V[`q_v_${c}`] = `Choisis deux couleurs pour faire ${/^orange/.test(c) ? "de l'" : 'du '}${C} !`;
    if (/^orange/.test(c)) V['r_m_' + c] = `${A === 'orange' ? "De l'" : 'Du '}${A} et du ${B}, ça donne de l'${C} !`;
  });
  for (const k in MEALS) {
    V['q_r_' + k] = `Que mange ${low(ANIMALS[k][1])} ?`;
    V['r_r_' + k] = `${ANIMALS[k][1]} mange ${FOODS[MEALS[k][0]][1]} !`;
  }
  for (const f in FOODS) if (Object.keys(MEALS).some(a => MEALS[a][0] === f)) V['q_q_' + f] = `Qui mange ${FOODS[f][1]} ?`;
  for (const h in HABITATS) {
    const lieu = low(HABITATS[h][0]).replace(' !', ''); V['q_w_' + h] = `Qui habite ${lieu} ?`; V['q_wn_' + h] = `Qui n'habite pas ${lieu} ?`;
    V['h_' + h] = HABITATS[h][0];
    HABITATS[h][1].split(' ').forEach(a => { V['q_h_' + a] = `Où habite ${low(ANIMALS[a][1])} ?`; });
  }
  for (let a = 1; a <= 9; a++) for (let b = 1; a + b <= 10; b++) V[`q_p_${a}_${b}`] = `${cap(NUM[a])} plus ${NUM[b]}, ça fait combien ?`;
  for (let a = 2; a <= 10; a++) for (let b = 1; b < a; b++) V[`q_s_${a}_${b}`] = `${cap(NUM[a])} moins ${NUM[b]}, il en reste combien ?`;

  // Mini-leçons (l_<jeu>_<notion>) et multiplication
  Object.assign(V, {
    q_box: "Combien y en a-t-il dans la boîte ?",
    q_x: "Combien vaut x ?",
    q_img: "Combien vaut cette image ?",
    x_x: "X.",
    x_egal: "Égal.",
    l_trouvex_bal: "La balance est bien droite. On enlève pareil des deux côtés, et la boîte reste toute seule !",
    l_trouvex_plus: "On cherche le nombre caché. On compte ce qui manque !",
    l_trouvex_moins: "On en a enlevé. Pour retrouver le début, on les remet !",
    l_trouvex_moins2: "On cherche combien on en a enlevé.",
    l_trouvex_img: "Les deux images sont pareilles, elles valent le même nombre.",
    l_trouvex_par: "Il y a deux boîtes pareilles. On partage en deux parts égales !",
    l_trouvex_deux: "On commence par la première ligne, puis on passe à la suivante !",
    l_trouvex_lettre: "La boîte s'appelle maintenant x. C'est le nombre qu'on cherche !",
    l_trouvex_mul: "On cherche combien il y en a dans un seul paquet.",
    l_trouvex_pas2: "D'abord, on enlève ce qui est tout seul. Ensuite, on partage en deux !",
    l_show: "Regarde, je te montre !",
    l_toi: "Maintenant, à toi !",
    q_tout: "Combien y en a-t-il en tout ?",
    q_part: "On partage ! Combien pour chacun ?",
    q_man: "Quel nombre manque ?",
    x_fois: "Fois.",
    l_suite_img: "Les images reviennent toujours dans le même ordre.",
    l_suite_taille: "Grand, petit, grand, petit. Regarde bien la taille !",
    l_suite_couleur: "Les couleurs reviennent toujours dans le même ordre.",
    l_suite_sens: "Regarde bien de quel côté il est tourné !",
    l_suite_nombre: "Il y en a de plus en plus. Compte bien !",
    l_suite_deux: "Regarde l'image, et regarde aussi sa taille !",
    l_intrus_cat: "Les autres vont ensemble. Celui-là est différent !",
    l_intrus_taille: "L'un d'eux n'a pas la même taille.",
    l_intrus_nb: "Compte dans chaque case : il y en a une qui n'a pas le même nombre.",
    l_intrus_teinte: "Une couleur est plus claire, ou plus foncée que les autres.",
    l_memo_img: "Retourne deux cartes. Si elles sont pareilles, tu les gagnes !",
    l_sudoku_grille: "Regarde la ligne : quelle image n'y est pas encore ?",
    l_compte_seul: "Touche chaque image pour la compter !",
    l_compte_groupe: "Compte chaque groupe, puis choisis le bon.",
    l_compte_tri: "Compte seulement ce que je te demande !",
    l_compte_dix: "Une ligne pleine, ça fait dix. Et on continue à compter !",
    l_compare_autant: "Autant, ça veut dire le même nombre.",
    l_compare_chiffre: "Plus on compte loin, plus le nombre est grand.",
    l_compare_ordre: "On commence par le plus petit, puis on monte !",
    l_compare_ordre2: "On commence par le plus grand, puis on descend !",
    l_calcul_p: "Plus, ça veut dire : on met tout ensemble, et on compte.",
    l_calcul_s: "Moins, ça veut dire : on en enlève, et on compte ce qui reste.",
    l_calcul_manque: "On compte ce qui manque pour arriver au total.",
    l_calcul_double: "Un double, c'est deux fois le même nombre.",
    l_calcul_dix: "Dix, c'est facile : on part de dix, et on continue à compter !",
    l_calcul_nu: "Tu peux compter sur tes doigts !",
    l_train_pas1: "On ajoute un à chaque wagon.",
    l_train_moins: "Attention, cette fois on compte à l'envers !",
    l_train_pas2: "On saute de deux en deux !",
    l_train_pas5: "On saute de cinq en cinq !",
    l_train_pas10: "On saute de dix en dix !",
    l_fois_paq: "Chaque assiette en a autant. On compte tout !",
    l_fois_trouve: "On compte les assiettes, puis ce qu'il y a dans chaque assiette.",
    l_fois_add: "On ajoute le même nombre, plusieurs fois.",
    l_fois_lig: "On compte les lignes, puis combien il y en a dans chaque ligne.",
    l_fois_fois: "Cette petite croix se dit fois. Trois fois deux, ce sont trois paquets de deux !",
    l_fois_part: "On donne un à chacun, jusqu'à la fin. Tout le monde en a autant !",
    l_fois_dix: "On compte de dix en dix !",
    l_fois_man: "On cherche combien il y en a dans chaque paquet.",
    l_fois_nu: "Imagine les paquets dans ta tête, et compte !",
    l_ballons_sauf: "On laisse cette couleur, et on touche toutes les autres !",
    l_ballons_ton: "Clair, il y a beaucoup de lumière. Foncé, il fait plus sombre.",
    l_melange_donne: "Quand on mélange deux peintures, une nouvelle couleur apparaît !",
    l_melange_clair: "Avec du blanc, la couleur devient claire. Avec du noir, elle devient foncée.",
    l_melange_verse: "On verse deux pots dans le bol, et on regarde !",
    l_tri_f: "Regarde l'image sur le panier, et trouve ce qui va avec !",
    l_simon_rev: "La dernière couleur d'abord, puis on revient en arrière !",
    l_ombre_sil: "Regarde bien la forme !",
    l_ombre_cache: "On ne voit qu'un petit morceau. Regarde bien les couleurs !",
    l_ombre_mir: "L'ombre est tournée de l'autre côté !",
    l_cri_ordre: "On touche d'abord le premier qui a parlé.",
    l_cri_muet: "Cherche celui qui est resté silencieux.",
  });
  for (const [a, b] of [[2, 2], [2, 3], [2, 4], [3, 2], [3, 3], [3, 4]]) V[`q_t_${a}_${b}`] = `Où y a-t-il ${NUM[a]} paquets de ${NUM[b]} ?`;

  V.q_h_hibou = 'Où habite le petit hibou ?'; // « le hibou » seul s'entend « l'ibou »
  // Atelier libre : 5 pots (R rouge, J jaune, B bleu, W blanc, N noir), 1 à 3 par bol. Contenu du bol → couleur obtenue
  const LAB = {
    pots: { R: 'rouge', J: 'jaune', B: 'bleu', W: 'blanc', N: 'noir' },
    colors: { jauneclair: ['jaune clair', '#fff4ae', '#ecd766'], olive: ['vert olive', '#8f8f33', '#62621d'], violetfonce: ['violet foncé', '#50308f', '#321a66'], rosefonce: ['rose foncé', '#b9607f', '#8d4060'], bleugris: ['bleu gris', '#8199b8', '#586d8e'] },
    mix: {
      R: 'rouge', RR: 'rouge', RRR: 'rouge', J: 'jaune', JJ: 'jaune', JJJ: 'jaune', B: 'bleu', BB: 'bleu', BBB: 'bleu', W: 'blanc', WW: 'blanc', WWW: 'blanc', N: 'noir', NN: 'noir', NNN: 'noir',
      RJ: 'orange', RRJ: 'orange', RJJ: 'orange', RB: 'violet', RRB: 'violet', RBB: 'violet', RW: 'rose', RRW: 'rose', RWW: 'rose', RN: 'bordeaux', RRN: 'bordeaux', RNN: 'noir',
      JB: 'vert', JJB: 'vertclair', JBB: 'turquoise', JW: 'jauneclair', JJW: 'jauneclair', JWW: 'jauneclair', JN: 'olive', JJN: 'olive', JNN: 'noir',
      BW: 'bleuclair', BBW: 'bleuclair', BWW: 'bleuclair', BN: 'bleufonce', BBN: 'bleufonce', BNN: 'noir', WN: 'gris', WWN: 'gris', WNN: 'gris',
      RJB: 'marron', RJW: 'orangeclair', RJN: 'marron', RBW: 'mauve', RBN: 'violetfonce', RWN: 'rosefonce', JBW: 'vertclair', JBN: 'vertfonce', JWN: 'olive', BWN: 'bleugris'
    }
  };
  const labName = k => (COLORS[k] || LAB.colors[k])[0], du = n => (/^orange/.test(n) ? "de l'" : 'du ') + n;
  for (const k in LAB.colors) V['c_' + k] = `Ça, c'est ${LAB.colors[k][0]} !`;
  for (const q in LAB.mix) if (q.length > 1 && new Set(q).size === q.length && !MIXES.some(m => m[2] === LAB.mix[q] && [...q].every(x => m.includes(LAB.pots[x])))) {
    const n = [...q].map(x => du(LAB.pots[x])); V['r_l_' + q] = `${cap(n.slice(0, -1).join(', '))} et ${n[n.length - 1]}, ça donne ${du(labName(LAB.mix[q]))} !`;
  }
  Object.assign(V, { lab_go: "Voici ton atelier de peinture ! Touche un pot pour verser la couleur.", lab_stir: 'Maintenant, tourne avec ton doigt pour mélanger !', lab_new: 'Nouvelle couleur ! Elle va dans ton carnet.', lab_all: 'Bravo ! Tu as trouvé toutes les couleurs !' });

  root.DATA = { LAB, ANIMALS, EXTRA, LEGEND, COLORS, MIXES, TRIPLES, NEAR, COUNT, FOODS, MEALS, HABITATS, HNEAR, CRIES, SORT, CATS, KIN, DECOR, NUM, VOICE: V };
})(globalThis);
