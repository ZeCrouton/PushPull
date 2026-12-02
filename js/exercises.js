// Base d'exercices.
// m : muscle principal · s : muscles secondaires
// eq : matériel requis (chaque élément est obligatoire ; « a|b » = l'un ou l'autre)
// t : 'c' polyarticulaire, 'i' isolation · d : difficulté 1 à 3
// no : zones sensibles pour lesquelles l'exercice est écarté
// u : 'reps' ou 'sec' (exercice tenu en temps)

const X = (id, name, m, s, eq, t, d, no, cues, u = 'reps') => ({ id, name, m, s, eq, t, d, no, cues, u });

export const EXERCISES = [
  // Pectoraux
  X('dc_barre', 'Développé couché barre', 'pecs', ['triceps', 'epaules'], ['barre', 'banc', 'rack'], 'c', 2, ['epaules', 'poignets'],
    ['Omoplates serrées et basses', 'Barre vers le bas des pecs', 'Pieds ancrés au sol']),
  X('dc_halteres', 'Développé couché haltères', 'pecs', ['triceps', 'epaules'], ['halteres', 'banc'], 'c', 1, [],
    ['Coudes à 45° du buste', 'Descends jusqu’à l’étirement des pecs', 'Pousse en rapprochant les haltères']),
  X('di_halteres', 'Développé incliné haltères', 'pecs', ['epaules', 'triceps'], ['halteres', 'banc'], 'c', 1, [],
    ['Banc à 30°', 'Omoplates serrées', 'Contrôle la descente']),
  X('di_barre', 'Développé incliné barre', 'pecs', ['epaules', 'triceps'], ['barre', 'banc', 'rack'], 'c', 2, ['epaules', 'poignets'],
    ['Banc à 30°', 'Barre vers le haut des pecs', 'Fesses collées au banc']),
  X('presse_pecs', 'Développé assis à la machine', 'pecs', ['triceps', 'epaules'], ['machines'], 'c', 1, [],
    ['Poignées à hauteur de poitrine', 'Dos collé au dossier', 'Ne verrouille pas les coudes']),
  X('pompes', 'Pompes', 'pecs', ['triceps', 'epaules', 'abdos'], [], 'c', 1, ['poignets'],
    ['Corps gainé, bassin aligné', 'Mains un peu plus larges que les épaules', 'Poitrine près du sol']),
  X('pompes_inclinees', 'Pompes mains surélevées', 'pecs', ['triceps', 'epaules'], [], 'c', 1, [],
    ['Mains sur un banc ou une table', 'Corps bien droit', 'Plus c’est haut, plus c’est facile']),
  X('ecarte_halteres', 'Écarté couché haltères', 'pecs', [], ['halteres', 'banc'], 'i', 1, ['epaules'],
    ['Coudes légèrement fléchis', 'Ouvre jusqu’à l’étirement, pas plus', 'Referme en arc de cercle']),
  X('ecarte_poulie', 'Écarté à la poulie', 'pecs', [], ['poulie'], 'i', 1, [],
    ['Un pied en avant, buste légèrement penché', 'Bras en arc de cercle', 'Serre les pecs en fin de mouvement']),
  X('pec_deck', 'Pec deck', 'pecs', [], ['machines'], 'i', 1, [],
    ['Siège réglé : poignées à hauteur de poitrine', 'Dos collé au dossier', 'Contrôle le retour']),
  X('ecarte_elastique', 'Écarté debout à l’élastique', 'pecs', [], ['elastiques'], 'i', 1, [],
    ['Élastique fixé derrière toi', 'Bras légèrement fléchis', 'Ramène les mains devant la poitrine']),
  X('dc_elastique', 'Développé debout à l’élastique', 'pecs', ['triceps', 'epaules'], ['elastiques'], 'c', 1, [],
    ['Élastique dans le dos', 'Pousse droit devant', 'Gaine le tronc']),

  // Dos
  X('tractions', 'Tractions', 'dos', ['biceps', 'avantbras'], ['traction'], 'c', 2, ['epaules', 'coudes'],
    ['Pars bras tendus', 'Tire les coudes vers les hanches', 'Menton au-dessus de la barre']),
  X('tractions_assistees', 'Tractions assistées à l’élastique', 'dos', ['biceps'], ['traction', 'elastiques'], 'c', 1, ['epaules'],
    ['Élastique sous les genoux ou les pieds', 'Tire les coudes vers les hanches', 'Descends lentement']),
  X('tirage_vertical', 'Tirage vertical à la poulie', 'dos', ['biceps'], ['poulie'], 'c', 1, [],
    ['Prise un peu plus large que les épaules', 'Barre vers le haut de la poitrine', 'Buste légèrement incliné']),
  X('tirage_vertical_elastique', 'Tirage vertical à l’élastique', 'dos', ['biceps'], ['elastiques'], 'c', 1, [],
    ['Élastique fixé en hauteur', 'Tire les coudes vers le bas', 'Serre les omoplates']),
  X('rowing_barre', 'Rowing barre buste penché', 'dos', ['biceps', 'lombaires'], ['barre'], 'c', 2, ['dos'],
    ['Dos plat, buste à 45°', 'Barre vers le nombril', 'Serre les omoplates en haut']),
  X('rowing_haltere', 'Rowing haltère un bras', 'dos', ['biceps'], ['halteres', 'banc'], 'c', 1, [],
    ['Main et genou en appui sur le banc', 'Coude le long du corps', 'Haltère vers la hanche']),
  X('rowing_poulie', 'Tirage horizontal à la poulie', 'dos', ['biceps'], ['poulie'], 'c', 1, [],
    ['Buste droit', 'Poignée vers le nombril', 'Serre les omoplates']),
  X('rowing_machine', 'Rowing à la machine', 'dos', ['biceps'], ['machines'], 'c', 1, [],
    ['Poitrine contre l’appui', 'Tire les coudes en arrière', 'Contrôle le retour']),
  X('rowing_inverse', 'Rowing inversé sous une barre', 'dos', ['biceps', 'abdos'], ['barre', 'rack'], 'c', 1, [],
    ['Barre à hauteur de taille dans le rack', 'Corps gainé', 'Poitrine vers la barre']),
  X('tirage_elastique', 'Tirage horizontal à l’élastique', 'dos', ['biceps'], ['elastiques'], 'c', 1, [],
    ['Élastique fixé devant toi', 'Coudes le long du corps', 'Serre les omoplates']),
  X('rowing_kb', 'Rowing kettlebell un bras', 'dos', ['biceps'], ['kettlebell'], 'c', 1, ['dos'],
    ['Buste penché, dos plat', 'Main libre sur la cuisse', 'Kettlebell vers la hanche']),
  X('pullover', 'Pull-over haltère', 'dos', ['pecs'], ['halteres', 'banc'], 'i', 1, ['epaules'],
    ['Bras légèrement fléchis', 'Descends derrière la tête sans forcer', 'Ramène au-dessus de la poitrine']),

  X('rowing_table', 'Rowing inversé sous une table', 'dos', ['biceps'], [], 'c', 1, [],
    ['Table solide, allongé dessous', 'Corps gainé, talons au sol', 'Tire la poitrine vers le bord']),
  X('ytw', 'Y-T-W allongé', 'epaules', ['dos'], [], 'i', 1, ['nuque'],
    ['Allongé sur le ventre, front au sol', 'Lève les bras en Y, puis T, puis W', 'Serre les omoplates']),
  X('dips_chaise', 'Dips sur une chaise', 'triceps', ['pecs'], [], 'c', 1, ['epaules', 'poignets'],
    ['Chaise stable contre un mur', 'Coudes vers l\u2019arrière', 'Descends sans douleur']),
  X('curl_serviette', 'Curl isométrique à la serviette', 'biceps', [], [], 'i', 1, [],
    ['Serviette sous un pied', 'Tire vers le haut, coudes à 90°', 'Résiste avec le pied'], 'sec'),

  // Épaules
  X('dm_halteres', 'Développé militaire haltères', 'epaules', ['triceps'], ['halteres'], 'c', 1, ['epaules'],
    ['Assis ou debout, tronc gainé', 'Haltères à hauteur d’oreilles', 'Pousse sans cambrer']),
  X('dm_barre', 'Développé militaire barre', 'epaules', ['triceps', 'abdos'], ['barre', 'rack'], 'c', 2, ['epaules', 'dos'],
    ['Debout, fessiers serrés', 'Barre devant le visage', 'Tête qui passe sous la barre en haut']),
  X('dm_machine', 'Développé épaules à la machine', 'epaules', ['triceps'], ['machines'], 'c', 1, [],
    ['Poignées à hauteur d’épaules', 'Dos collé', 'Ne verrouille pas les coudes']),
  X('dm_elastique', 'Développé épaules à l’élastique', 'epaules', ['triceps'], ['elastiques'], 'c', 1, ['epaules'],
    ['Élastique sous les pieds', 'Pousse au-dessus de la tête', 'Gaine le tronc']),
  X('elev_lat', 'Élévations latérales haltères', 'epaules', [], ['halteres'], 'i', 1, [],
    ['Coudes légèrement fléchis', 'Monte jusqu’à hauteur d’épaules', 'Descends lentement']),
  X('elev_lat_poulie', 'Élévations latérales à la poulie', 'epaules', [], ['poulie'], 'i', 1, [],
    ['Poulie basse, côté opposé', 'Bras légèrement fléchi', 'Tension continue']),
  X('elev_lat_elastique', 'Élévations latérales à l’élastique', 'epaules', [], ['elastiques'], 'i', 1, [],
    ['Élastique sous les pieds', 'Monte jusqu’à hauteur d’épaules', 'Contrôle la descente']),
  X('oiseau', 'Oiseau haltères', 'epaules', ['dos'], ['halteres'], 'i', 1, [],
    ['Buste penché, dos plat', 'Ouvre les bras sur les côtés', 'Pense à l’arrière des épaules']),
  X('face_pull', 'Face pull à la poulie', 'epaules', ['dos'], ['poulie'], 'i', 1, [],
    ['Corde à hauteur de visage', 'Tire vers le front, coudes hauts', 'Écarte les mains en fin de mouvement']),
  X('face_pull_elastique', 'Face pull à l’élastique', 'epaules', ['dos'], ['elastiques'], 'i', 1, [],
    ['Élastique à hauteur de visage', 'Tire vers le front', 'Coudes hauts']),
  X('pike_pushup', 'Pompes piquées', 'epaules', ['triceps'], [], 'c', 2, ['epaules', 'poignets', 'nuque'],
    ['Bassin haut, en V inversé', 'Tête vers le sol entre les mains', 'Pousse en remontant']),

  // Biceps
  X('curl_halteres', 'Curl haltères', 'biceps', ['avantbras'], ['halteres'], 'i', 1, [],
    ['Coudes fixes le long du corps', 'Tourne les paumes vers le haut', 'Descends complètement']),
  X('curl_barre', 'Curl barre', 'biceps', ['avantbras'], ['barre'], 'i', 1, ['poignets'],
    ['Coudes fixes', 'Pas d’élan avec le dos', 'Contrôle la descente']),
  X('curl_marteau', 'Curl marteau', 'biceps', ['avantbras'], ['halteres'], 'i', 1, [],
    ['Pouces vers le haut', 'Coudes fixes', 'Monte sans balancer']),
  X('curl_incline', 'Curl incliné haltères', 'biceps', [], ['halteres', 'banc'], 'i', 2, ['epaules'],
    ['Banc à 45°, bras pendants', 'Monte sans avancer les coudes', 'Étirement complet en bas']),
  X('curl_poulie', 'Curl à la poulie', 'biceps', [], ['poulie'], 'i', 1, [],
    ['Poulie basse', 'Coudes fixes', 'Tension continue']),
  X('curl_elastique', 'Curl à l’élastique', 'biceps', [], ['elastiques'], 'i', 1, [],
    ['Élastique sous les pieds', 'Coudes fixes', 'Contrôle le retour']),
  X('curl_kb', 'Curl kettlebell', 'biceps', ['avantbras'], ['kettlebell'], 'i', 1, [],
    ['Kettlebell tenue par les cornes', 'Coudes fixes', 'Descends lentement']),

  // Triceps
  X('ext_poulie', 'Extension triceps à la poulie', 'triceps', [], ['poulie'], 'i', 1, [],
    ['Coudes collés au corps', 'Tends complètement les bras', 'Remonte lentement']),
  X('barre_front', 'Barre au front', 'triceps', [], ['barre', 'banc'], 'i', 2, ['coudes'],
    ['Bras verticaux', 'Barre vers le front, coudes fixes', 'Tends sans bouger les épaules']),
  X('ext_nuque', 'Extension nuque haltère', 'triceps', [], ['halteres'], 'i', 1, ['epaules', 'coudes'],
    ['Haltère tenue à deux mains', 'Coudes pointés vers le haut', 'Descends derrière la tête']),
  X('kickback', 'Kickback haltère', 'triceps', [], ['halteres', 'banc'], 'i', 1, [],
    ['Buste penché, bras collé au corps', 'Tends l’avant-bras vers l’arrière', 'Marque l’arrêt bras tendu']),
  X('dips_banc', 'Dips sur un banc', 'triceps', ['pecs'], ['banc'], 'c', 1, ['epaules', 'poignets'],
    ['Mains au bord du banc', 'Descends coudes vers l’arrière', 'Épaules basses']),
  X('pompes_serrees', 'Pompes prise serrée', 'triceps', ['pecs'], [], 'c', 2, ['poignets', 'coudes'],
    ['Mains sous les épaules', 'Coudes le long du corps', 'Corps gainé']),
  X('dc_serre', 'Développé couché prise serrée', 'triceps', ['pecs'], ['barre', 'banc', 'rack'], 'c', 2, ['poignets', 'coudes'],
    ['Mains à largeur d’épaules', 'Coudes près du corps', 'Barre vers le bas des pecs']),
  X('ext_elastique', 'Extension triceps à l’élastique', 'triceps', [], ['elastiques'], 'i', 1, [],
    ['Élastique fixé en hauteur', 'Coudes collés au corps', 'Tends complètement']),

  // Avant-bras
  X('curl_poignets', 'Curl poignets haltères', 'avantbras', [], ['halteres', 'banc'], 'i', 1, ['poignets'],
    ['Avant-bras posés sur le banc', 'Seul le poignet bouge', 'Amplitude complète']),
  X('farmer', 'Marche du fermier', 'avantbras', ['abdos'], ['halteres|kettlebell'], 'c', 1, [],
    ['Charges lourdes de chaque côté', 'Épaules basses, buste droit', 'Petits pas réguliers'], 'sec'),
  X('suspension', 'Suspension à la barre', 'avantbras', ['dos'], ['traction'], 'i', 1, ['epaules'],
    ['Bras tendus, épaules engagées', 'Respire calmement', 'Lâche avant de glisser'], 'sec'),

  // Abdos
  X('gainage', 'Gainage planche', 'abdos', ['lombaires'], [], 'i', 1, [],
    ['Coudes sous les épaules', 'Bassin aligné, fessiers serrés', 'Respire sans relâcher'], 'sec'),
  X('gainage_lat', 'Gainage latéral', 'abdos', [], [], 'i', 1, ['epaules'],
    ['Coude sous l’épaule', 'Corps bien aligné', 'Change de côté à mi-temps'], 'sec'),
  X('dead_bug', 'Dead bug', 'abdos', ['lombaires'], [], 'i', 1, [],
    ['Dos plaqué au sol', 'Tends bras et jambe opposés', 'Mouvement lent']),
  X('crunch', 'Crunch', 'abdos', [], [], 'i', 1, ['nuque'],
    ['Mains sur la poitrine', 'Enroule le haut du dos', 'Expire en montant']),
  X('releve_jambes', 'Relevé de jambes suspendu', 'abdos', [], ['traction'], 'i', 2, ['epaules', 'dos'],
    ['Pas de balancier', 'Enroule le bassin', 'Descends lentement']),
  X('crunch_poulie', 'Crunch à la poulie', 'abdos', [], ['poulie'], 'i', 2, ['nuque'],
    ['À genoux, corde près de la tête', 'Enroule le buste', 'Les hanches ne bougent pas']),
  X('pallof', 'Pallof press', 'abdos', [], ['poulie|elastiques'], 'i', 1, [],
    ['Debout de profil', 'Pousse les mains devant toi', 'Résiste à la rotation']),

  // Lombaires
  X('bird_dog', 'Bird dog', 'lombaires', ['abdos', 'fessiers'], [], 'i', 1, [],
    ['À quatre pattes, dos plat', 'Tends bras et jambe opposés', 'Garde le bassin immobile']),
  X('superman', 'Superman', 'lombaires', ['fessiers'], [], 'i', 1, ['dos', 'nuque'],
    ['Allongé sur le ventre', 'Décolle bras et jambes', 'Regard vers le sol']),
  X('extension_lombaires', 'Extension lombaires au banc', 'lombaires', ['fessiers', 'ischios'], ['machines'], 'i', 1, ['dos'],
    ['Hanches au bord de l’appui', 'Remonte jusqu’à l’alignement', 'Pas d’hyperextension']),

  // Quadriceps
  X('squat_barre', 'Squat barre', 'quadris', ['fessiers', 'lombaires'], ['barre', 'rack'], 'c', 2, ['genoux', 'dos', 'hanches'],
    ['Barre sur le haut du dos', 'Genoux dans l’axe des pieds', 'Descends au moins cuisses parallèles']),
  X('squat_goblet', 'Squat goblet', 'quadris', ['fessiers'], ['halteres|kettlebell'], 'c', 1, [],
    ['Charge contre la poitrine', 'Buste droit, coudes entre les genoux', 'Descends sans douleur']),
  X('presse', 'Presse à cuisses', 'quadris', ['fessiers'], ['presse'], 'c', 1, [],
    ['Pieds à largeur de hanches', 'Bas du dos collé au dossier', 'Amplitude contrôlée']),
  X('fentes', 'Fentes avant haltères', 'quadris', ['fessiers'], ['halteres'], 'c', 1, ['genoux'],
    ['Grand pas en avant', 'Genou arrière vers le sol', 'Pousse sur le talon avant']),
  X('fentes_bulgares', 'Fentes bulgares', 'quadris', ['fessiers'], ['halteres', 'banc'], 'c', 2, ['genoux', 'hanches'],
    ['Pied arrière sur le banc', 'Buste légèrement penché', 'Descends à la verticale']),
  X('leg_ext', 'Leg extension', 'quadris', [], ['machines'], 'i', 1, ['genoux'],
    ['Genou aligné avec l’axe de la machine', 'Tends complètement', 'Redescends lentement']),
  X('squat_pdc', 'Squat au poids du corps', 'quadris', ['fessiers'], [], 'c', 1, [],
    ['Pieds à largeur d’épaules', 'Fesses en arrière', 'Talons au sol']),
  X('chaise', 'Chaise contre un mur', 'quadris', [], [], 'i', 1, [],
    ['Dos collé au mur', 'Cuisses parallèles au sol si possible', 'Genoux au-dessus des chevilles'], 'sec'),
  X('step_up', 'Montées sur banc', 'quadris', ['fessiers'], ['banc'], 'c', 1, ['genoux', 'chevilles'],
    ['Pied entier sur le banc', 'Pousse sur la jambe haute', 'Redescends en contrôle']),
  X('squat_elastique', 'Squat à l’élastique', 'quadris', ['fessiers'], ['elastiques'], 'c', 1, [],
    ['Élastique sous les pieds, aux épaules', 'Buste droit', 'Pousse dans les talons']),

  // Fessiers
  X('hip_thrust_barre', 'Hip thrust barre', 'fessiers', ['ischios'], ['barre', 'banc'], 'c', 2, [],
    ['Haut du dos sur le banc', 'Pousse les hanches vers le haut', 'Serre les fessiers en haut']),
  X('hip_thrust_halt', 'Hip thrust haltère', 'fessiers', ['ischios'], ['halteres', 'banc'], 'c', 1, [],
    ['Haltère sur les hanches', 'Menton rentré', 'Marque l’arrêt en haut']),
  X('pont_fessier', 'Pont fessier au sol', 'fessiers', ['ischios'], [], 'i', 1, [],
    ['Pieds proches des fesses', 'Monte le bassin', 'Serre les fessiers en haut']),
  X('kick_poulie', 'Kickback fessier à la poulie', 'fessiers', [], ['poulie'], 'i', 1, [],
    ['Sangle à la cheville', 'Jambe vers l’arrière', 'Le dos ne cambre pas']),
  X('abduction_elastique', 'Abduction à l’élastique', 'fessiers', [], ['elastiques'], 'i', 1, [],
    ['Élastique au-dessus des genoux', 'Écarte les genoux', 'Garde la tension']),
  X('abduction_machine', 'Abduction à la machine', 'fessiers', [], ['machines'], 'i', 1, [],
    ['Dos collé', 'Écarte en contrôle', 'Retour lent']),
  X('swing_kb', 'Kettlebell swing', 'fessiers', ['ischios', 'lombaires'], ['kettlebell'], 'c', 2, ['dos'],
    ['Mouvement de charnière de hanche', 'L’élan vient des hanches, pas des bras', 'Dos plat tout du long']),

  // Ischios
  X('sdt_roumain_barre', 'Soulevé de terre roumain barre', 'ischios', ['fessiers', 'lombaires'], ['barre'], 'c', 2, ['dos'],
    ['Genoux légèrement fléchis', 'Fesses en arrière, dos plat', 'Barre le long des cuisses']),
  X('sdt_roumain_halt', 'Soulevé de terre roumain haltères', 'ischios', ['fessiers', 'lombaires'], ['halteres|kettlebell'], 'c', 1, ['dos'],
    ['Genoux légèrement fléchis', 'Fesses en arrière, dos plat', 'Descends jusqu’à l’étirement']),
  X('sdt', 'Soulevé de terre', 'ischios', ['fessiers', 'dos', 'lombaires'], ['barre'], 'c', 3, ['dos', 'hanches'],
    ['Barre au-dessus du milieu du pied', 'Dos plat, poitrine sortie', 'Pousse le sol avec les jambes']),
  X('leg_curl', 'Leg curl à la machine', 'ischios', [], ['machines'], 'i', 1, [],
    ['Genou aligné avec l’axe', 'Ramène les talons vers les fesses', 'Retour lent']),
  X('leg_curl_elastique', 'Leg curl à l’élastique', 'ischios', [], ['elastiques'], 'i', 1, [],
    ['Allongé sur le ventre', 'Élastique fixé devant', 'Talons vers les fesses']),
  X('pont_1jambe', 'Pont ischios pieds surélevés', 'ischios', ['fessiers'], ['banc'], 'i', 1, [],
    ['Talons sur le banc', 'Monte le bassin', 'Une jambe pour corser']),
  X('pont_ischios_sol', 'Pont ischios au sol', 'ischios', ['fessiers'], [], 'i', 1, [],
    ['Talons loin des fesses', 'Pousse dans les talons', 'Garde le bassin haut']),

  // Mollets
  X('mollets_debout', 'Extensions mollets debout', 'mollets', [], [], 'i', 1, ['chevilles'],
    ['Avant des pieds sur une marche', 'Monte sur la pointe', 'Descends sous la marche']),
  X('mollets_halt', 'Extensions mollets haltère', 'mollets', [], ['halteres'], 'i', 1, ['chevilles'],
    ['Haltère dans une main', 'Monte haut, pause d’une seconde', 'Étirement complet en bas']),
  X('mollets_presse', 'Mollets à la presse', 'mollets', [], ['presse'], 'i', 1, [],
    ['Avant des pieds sur le plateau', 'Genoux tendus mais pas verrouillés', 'Amplitude complète']),
  X('mollets_assis', 'Mollets assis à la machine', 'mollets', [], ['machines'], 'i', 1, [],
    ['Genoux sous l’appui', 'Monte haut', 'Descends lentement'])
];

// Variantes plus faciles d'un exercice : écartées pour les niveaux intermédiaire et avancé
// quand la version de référence est faisable.
const REGRESSIONS = { tractions_assistees: 'tractions', pompes_inclinees: 'pompes', squat_pdc: 'squat_goblet' };

// Schémas de mouvement : évitent deux exercices identiques dans une même séance.
const PATTERNS = {
  plat: ['dc_barre', 'dc_halteres', 'presse_pecs', 'pompes', 'pompes_inclinees', 'dc_elastique'],
  incline: ['di_halteres', 'di_barre'],
  ecarte: ['ecarte_halteres', 'ecarte_poulie', 'pec_deck', 'ecarte_elastique'],
  vertical: ['tractions', 'tractions_assistees', 'tirage_vertical', 'tirage_vertical_elastique'],
  horizontal: ['rowing_barre', 'rowing_haltere', 'rowing_poulie', 'rowing_machine', 'rowing_inverse', 'tirage_elastique', 'rowing_kb', 'rowing_table'],
  press: ['dm_halteres', 'dm_barre', 'dm_machine', 'dm_elastique', 'pike_pushup'],
  lateral: ['elev_lat', 'elev_lat_poulie', 'elev_lat_elastique'],
  arriere: ['oiseau', 'face_pull', 'face_pull_elastique', 'ytw'],
  squat: ['squat_barre', 'squat_goblet', 'presse', 'squat_pdc', 'squat_elastique'],
  fente: ['fentes', 'fentes_bulgares', 'step_up'],
  charniere: ['sdt_roumain_barre', 'sdt_roumain_halt', 'sdt', 'swing_kb'],
  flexion: ['leg_curl', 'leg_curl_elastique', 'pont_1jambe', 'pont_ischios_sol'],
  thrust: ['hip_thrust_barre', 'hip_thrust_halt', 'pont_fessier'],
  abduction: ['abduction_elastique', 'abduction_machine', 'kick_poulie']
};
// Variantes de dépannage, utiles surtout sans matériel.
const FALLBACKS = ['rowing_table', 'ytw', 'dips_chaise', 'curl_serviette', 'squat_pdc', 'pont_ischios_sol', 'chaise'];

for (const e of EXERCISES) {
  e.r = REGRESSIONS[e.id] || null;
  e.fb = FALLBACKS.includes(e.id) ? 1 : 0;
  e.p = Object.keys(PATTERNS).find((k) => PATTERNS[k].includes(e.id)) || e.id;
}

export const EXERCISE = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
