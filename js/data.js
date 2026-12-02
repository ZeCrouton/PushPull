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

export const EQUIPMENT = [
  { id: 'barre', label: 'Barre olympique', sub: 'Avec disques' },
  { id: 'rack', label: 'Rack / cage', sub: 'Squat, développé' },
  { id: 'banc', label: 'Banc', sub: 'Plat ou réglable' },
  { id: 'halteres', label: 'Haltères', sub: 'Paire réglable ou fixes' },
  { id: 'poulie', label: 'Poulie', sub: 'Haute et basse' },
  { id: 'machines', label: 'Machines guidées', sub: 'Pec deck, leg curl…' },
  { id: 'presse', label: 'Presse à cuisses', sub: 'Guidée' },
  { id: 'traction', label: 'Barre de traction', sub: 'Fixe ou de porte' },
  { id: 'kettlebell', label: 'Kettlebell', sub: 'Au moins une' },
  { id: 'elastiques', label: 'Élastiques', sub: 'Plusieurs tensions' }
];

export const EQUIPMENT_PRESETS = [
  { id: 'salle', label: 'Salle complète', items: EQUIPMENT.map((e) => e.id) },
  { id: 'home', label: 'Home gym', items: ['barre', 'rack', 'banc', 'halteres', 'traction', 'elastiques'] },
  { id: 'halt', label: 'Haltères seuls', items: ['halteres', 'banc'] },
  { id: 'pdc', label: 'Poids du corps', items: [] },
  { id: 'elast', label: 'Élastiques', items: ['elastiques'] }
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

export const WEEKDAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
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
