// Référentiels communs : muscles, matériel, zones sensibles, objectifs, niveaux, santé.

export const MUSCLES = [
  { id: 'pecs', label: 'Pectoraux', region: 'haut', small: false },
  { id: 'dos', label: 'Dos', region: 'haut', small: false },
  { id: 'epaules', label: 'Épaules', region: 'haut', small: false },
  { id: 'biceps', label: 'Biceps', region: 'haut', small: true },
  { id: 'triceps', label: 'Triceps', region: 'haut', small: true },
  { id: 'avantbras', label: 'Avant-bras', region: 'haut', small: true },
  { id: 'abdos', label: 'Abdos', region: 'tronc', small: true },
  { id: 'lombaires', label: 'Lombaires', region: 'tronc', small: true },
  { id: 'fessiers', label: 'Fessiers', region: 'bas', small: false },
  { id: 'quadris', label: 'Quadriceps', region: 'bas', small: false },
  { id: 'ischios', label: 'Ischios', region: 'bas', small: false },
  { id: 'mollets', label: 'Mollets', region: 'bas', small: true }
];
export const MUSCLE = Object.fromEntries(MUSCLES.map((m) => [m.id, m]));

// Paires agoniste / antagoniste : signalées si l'utilisateur n'en cible qu'une.
export const BALANCE = [
  ['pecs', 'dos', 'Pectoraux sans le dos : risque d’épaules enroulées.'],
  ['quadris', 'ischios', 'Quadriceps sans ischios : déséquilibre autour du genou.'],
  ['abdos', 'lombaires', 'Abdos sans lombaires : le tronc gagne à être travaillé des deux côtés.'],
  ['biceps', 'triceps', 'Biceps sans triceps : le bras se développe de façon déséquilibrée.']
];

export const EQUIPMENT_GROUPS = [
  { id: 'libres', label: 'Barres et poids libres' },
  { id: 'supports', label: 'Bancs, racks et barres' },
  { id: 'machines', label: 'Machines' },
  { id: 'accessoires', label: 'Accessoires' },
  { id: 'cardio', label: 'Cardio (échauffement et finishers)' }
];

export const EQUIPMENT = [
  { id: 'barre', g: 'libres', label: 'Barre olympique', sub: 'Avec disques' },
  { id: 'barre_ez', g: 'libres', label: 'Barre EZ', sub: 'Barre coudée pour bras' },
  { id: 'trap_bar', g: 'libres', label: 'Barre hexagonale', sub: 'Trap bar' },
  { id: 'halteres', g: 'libres', label: 'Haltères', sub: 'Paire réglable ou fixes' },
  { id: 'kettlebell', g: 'libres', label: 'Kettlebell', sub: 'Au moins une' },
  { id: 'disque', g: 'libres', label: 'Disques en fonte', sub: 'Utilisés seuls' },
  { id: 'medecine_ball', g: 'libres', label: 'Médecine-ball', sub: 'Ou slam ball' },
  { id: 'gilet_leste', g: 'libres', label: 'Gilet ou ceinture de lest', sub: 'Pour lester le poids du corps' },
  { id: 'banc', g: 'supports', label: 'Banc', sub: 'Plat ou réglable' },
  { id: 'rack', g: 'supports', label: 'Rack / cage', sub: 'Avec sécurités' },
  { id: 'supports_barre', g: 'supports', label: 'Supports de barre', sub: 'Chandelles, montants de banc' },
  { id: 'traction', g: 'supports', label: 'Barre de traction', sub: 'Fixe ou de porte' },
  { id: 'barres_paralleles', g: 'supports', label: 'Barres parallèles', sub: 'Station de dips' },
  { id: 'chaise_romaine', g: 'supports', label: 'Chaise romaine', sub: 'Relevés de genoux, dips' },
  { id: 'banc_lombaires', g: 'supports', label: 'Banc à lombaires', sub: 'Extension à 45°' },
  { id: 'step', g: 'supports', label: 'Step / box', sub: 'Caisse ou marche stable' },
  { id: 'landmine', g: 'supports', label: 'Landmine', sub: 'Support de barre au sol' },
  { id: 'poulie', g: 'machines', label: 'Poulie', sub: 'Haute, basse ou tirage' },
  { id: 'machines', g: 'machines', label: 'Machines guidées', sub: 'Pec deck, leg curl…' },
  { id: 'smith', g: 'machines', label: 'Smith machine', sub: 'Barre guidée' },
  { id: 'leg_ext_curl', g: 'machines', label: 'Leg extension / leg curl', sub: 'Module de banc ou machine' },
  { id: 'butterfly', g: 'machines', label: 'Butterfly', sub: 'Bras pour écartés pecs' },
  { id: 'pupitre', g: 'machines', label: 'Pupitre à biceps', sub: 'Curl au pupitre' },
  { id: 'presse', g: 'machines', label: 'Presse à cuisses', sub: 'Guidée' },
  { id: 'elastiques', g: 'accessoires', label: 'Élastiques', sub: 'Bandes à poignées ou longues' },
  { id: 'mini_bandes', g: 'accessoires', label: 'Mini-bandes', sub: 'Élastiques de hanches' },
  { id: 'trx', g: 'accessoires', label: 'Sangles de suspension', sub: 'Type TRX' },
  { id: 'anneaux', g: 'accessoires', label: 'Anneaux de gym', sub: 'À suspendre' },
  { id: 'roue_abdos', g: 'accessoires', label: 'Roulette à abdos', sub: 'Ab wheel' },
  { id: 'swiss_ball', g: 'accessoires', label: 'Swiss ball', sub: 'Ballon de gym' },
  { id: 'poignees_pompes', g: 'accessoires', label: 'Poignées de pompes', sub: 'Ou parallettes' },
  { id: 'papillon', g: 'accessoires', label: 'Papillon à ressort', sub: 'Type Thigh Master' },
  { id: 'lests', g: 'accessoires', label: 'Poids chevilles / poignets', sub: 'Lests à scratch' },
  { id: 'disques_glisse', g: 'accessoires', label: 'Disques de glisse', sub: 'Sliders' },
  { id: 'petit_ballon', g: 'accessoires', label: 'Petit ballon', sub: 'Ballon souple pilates' },
  { id: 'pince', g: 'accessoires', label: 'Pince de force', sub: 'Hand grip' },
  { id: 'extenseur', g: 'accessoires', label: 'Extenseur à ressorts', sub: 'Pour la poitrine et le dos' },
  { id: 'barre_ressort', g: 'accessoires', label: 'Barre à ressort', sub: 'Barre flexible à tordre' },
  { id: 'bosu', g: 'accessoires', label: 'Bosu', sub: 'Demi-ballon d’équilibre' },
  { id: 'corde_sauter', g: 'cardio', label: 'Corde à sauter', sub: '' },
  { id: 'rameur', g: 'cardio', label: 'Rameur', sub: '' },
  { id: 'velo', g: 'cardio', label: 'Vélo d\u2019appartement', sub: 'Ou vélo de biking' },
  { id: 'tapis_course', g: 'cardio', label: 'Tapis de course', sub: '' },
  { id: 'elliptique', g: 'cardio', label: 'Vélo elliptique', sub: '' },
  { id: 'stepper', g: 'cardio', label: 'Mini stepper', sub: '' }
];

// Banc multifonction : banc + modules qu'on trouve sur la plupart des modèles.
export const MULTI_BENCH = ['banc', 'supports_barre', 'poulie', 'leg_ext_curl', 'butterfly', 'pupitre'];

export const CARDIO = ['rameur', 'velo', 'elliptique', 'tapis_course', 'corde_sauter', 'stepper'];

export const EQUIPMENT_PRESETS = [
  { id: 'salle', label: 'Salle complète', items: EQUIPMENT.map((e) => e.id).filter((id) => !['gilet_leste', 'anneaux', 'papillon', 'lests', 'disques_glisse', 'petit_ballon', 'pince', 'extenseur', 'barre_ressort', 'bosu', 'stepper'].includes(id)) },
  { id: 'home', label: 'Home gym', items: ['barre', 'barre_ez', 'disque', 'rack', 'banc', 'halteres', 'traction', 'elastiques', 'roue_abdos'] },
  { id: 'halt', label: 'Haltères et banc', items: ['halteres', 'banc'] },
  { id: 'pdc', label: 'Poids du corps', items: [] },
  { id: 'nomade', label: 'Nomade', items: ['elastiques', 'mini_bandes', 'trx', 'corde_sauter'] }
];

export const ZONES = [
  { id: 'epaules', label: 'Épaules' },
  { id: 'coudes', label: 'Coudes' },
  { id: 'poignets', label: 'Poignets' },
  { id: 'nuque', label: 'Nuque' },
  { id: 'dos', label: 'Bas du dos' },
  { id: 'hanches', label: 'Hanches' },
  { id: 'genoux', label: 'Genoux' },
  { id: 'chevilles', label: 'Chevilles' }
];

export const LEVELS = [
  { id: 'debutant', label: 'Débutant', desc: 'Moins de 6 mois de musculation régulière', tag: 'D' },
  { id: 'intermediaire', label: 'Intermédiaire', desc: '6 mois à 2 ans, tu connais les mouvements de base', tag: 'I' },
  { id: 'avance', label: 'Avancé', desc: 'Plus de 2 ans, entraînement structuré', tag: 'A' }
];

export const GOALS = [
  { id: 'muscle', label: 'Prendre du muscle', desc: 'Volume, 6 à 12 répétitions', tag: 'M+' },
  { id: 'force', label: 'Gagner en force', desc: 'Charges lourdes, 4 à 6 répétitions', tag: 'F' },
  { id: 'seche', label: 'Perdre du gras', desc: 'Garder le muscle, séances denses', tag: 'S' },
  { id: 'forme', label: 'Remise en forme', desc: 'Bases solides, progression douce', tag: 'R' },
  { id: 'sante', label: 'Santé et mobilité', desc: 'Posture, articulations, énergie', tag: 'S+' }
];
export const GOAL = Object.fromEntries(GOALS.map((g) => [g.id, g]));
export const LEVEL = Object.fromEntries(LEVELS.map((l) => [l.id, l]));

// Questionnaire d'aptitude inspiré du PAR-Q+ (questions générales).
export const HEALTH_QUESTIONS = [
  'Un médecin t’a-t-il déjà parlé d’un problème cardiaque ou d’hypertension ?',
  'As-tu des douleurs à la poitrine au repos, au quotidien ou pendant un effort ?',
  'As-tu perdu l’équilibre à cause de vertiges, ou perdu connaissance, ces 12 derniers mois ?',
  'As-tu une autre maladie chronique diagnostiquée ?',
  'Prends-tu un traitement prescrit pour une maladie chronique ?',
  'As-tu (ou as-tu eu ces 12 derniers mois) un problème d’os, d’articulation ou de muscle qui pourrait s’aggraver avec le sport ?',
  'Un médecin t’a-t-il dit de ne faire du sport que sous surveillance médicale ?'
];

export const WEEKDAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
export const WEEKDAYS_SHORT = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

// Jours d'entraînement proposés par défaut selon le nombre de séances.
export const DEFAULT_DAYS = {
  2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5]
};

export const ACCENTS = [
  { id: 'rouge', label: 'Rouge', color: '#E3171B' },
  { id: 'orange', label: 'Orange', color: '#FF6A2B' },
  { id: 'jaune', label: 'Jaune', color: '#F5C518' },
  { id: 'vert', label: 'Vert', color: '#22C55E' },
  { id: 'bleu', label: 'Bleu', color: '#3B82F6' },
  { id: 'violet', label: 'Violet', color: '#8B5CF6' },
  { id: 'rose', label: 'Rose', color: '#EC4899' }
];
