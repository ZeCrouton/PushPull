// Matériel réellement utilisable : ce que l'utilisateur possède, moins ce que son modèle ne permet pas.

const PULLEY_LOW = ['ecarte_poulie', 'rowing_poulie', 'elev_lat_poulie', 'curl_poulie', 'kick_poulie', 'pallof'];

// Limites déclarables par matériel. not : exercices impossibles avec ce matériel quand la limite est choisie.
export const GEAR_LIMITS = {
  banc: { field: 'bancType', ask: 'Ton banc s’incline ?', options: [['', 'Oui'], ['plat', 'Non, plat seulement']],
    not: { plat: ['di_halteres', 'di_barre', 'curl_incline'] } },
  supports_barre: { field: 'supportsType', ask: 'Tes supports de barre montent assez haut pour le squat ?', options: [['', 'Oui'], ['bas', 'Non, développé couché seulement']],
    not: { bas: ['squat_barre', 'dm_barre'] } },
  poulie: { field: 'poulieType', ask: 'Que permet ta poulie ?', options: [['', 'Tous les exercices'], ['haute', 'Poulie haute seulement'], ['tirage', 'Tirage vertical assis seulement']],
    not: { haute: PULLEY_LOW, tirage: [...PULLEY_LOW, 'ext_poulie', 'crunch_poulie', 'face_pull'] } },
  leg_ext_curl: { field: 'legType', ask: 'Ton module jambes permet…', options: [['', 'Les deux'], ['ext', 'Leg extension seulement'], ['curl', 'Leg curl seulement']],
    not: { ext: ['leg_curl'], curl: ['leg_ext'] } },
  elastiques: { field: 'elastiquesType', ask: 'Peux-tu accrocher tes élastiques (en haut, en bas) ?', options: [['', 'Oui'], ['sans', 'Non']],
    not: { sans: ['ecarte_elastique', 'tirage_vertical_elastique', 'tirage_elastique', 'face_pull_elastique', 'ext_elastique', 'crunch_elastique', 'kick_elastique', 'leg_curl_elastique', 'pallof'] } }
};

export function gearSet(p) {
  const gear = new Set(p.materiel || []);
  gear.not = {};
  for (const [id, l] of Object.entries(GEAR_LIMITS)) if (l.not[p[l.field]]) gear.not[id] = l.not[p[l.field]];
  return gear;
}

const usable = (ex, g, gear) => gear.has(g) && !gear.not?.[g]?.includes(ex.id);

export function hasGear(ex, gear) {
  return ex.eq.every((req) => req.split('|').some((g) => usable(ex, g, gear)));
}

// Matériel du profil en cours : sert à savoir avec quoi un exercice « a ou b » se fait vraiment.
let owned = null;
export function setOwned(p) { owned = p ? gearSet(p) : null; }

// Pour chaque besoin de l'exercice, les options que l'utilisateur a (toutes s'il n'en a aucune).
export function ownedEq(ex) {
  return ex.eq.map((req) => {
    const all = req.split('|');
    const mine = owned ? all.filter((g) => usable(ex, g, owned)) : [];
    return mine.length ? mine : all;
  });
}
