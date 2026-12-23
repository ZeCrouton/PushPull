// Base d'exercices.
// m : muscle principal · s : muscles secondaires
// eq : matériel requis (chaque élément est obligatoire ; « a|b » = l'un ou l'autre)
// t : 'c' polyarticulaire, 'i' isolation · d : difficulté 1 à 3
// no : zones sensibles pour lesquelles l'exercice est écarté
// u : 'reps' ou 'sec' (exercice tenu en temps)

const X = (id, name, m, s, eq, t, d, no, cues, u = 'reps') => ({ id, name, m, s, eq, t, d, no, cues, u });

export const EXERCISES = [
  // Pectoraux
  X('dc_barre', 'Développé couché barre', 'pecs', ['triceps', 'epaules'], ['barre', 'banc', 'rack|supports_barre'], 'c', 2, ['epaules', 'poignets'],
    ['Omoplates serrées et basses', 'Barre vers le bas des pecs', 'Pieds ancrés au sol']),
  X('dc_halteres', 'Développé couché haltères', 'pecs', ['triceps', 'epaules'], ['halteres', 'banc'], 'c', 1, [],
    ['Coudes à 45° du buste', 'Descends jusqu’à l’étirement des pecs', 'Pousse en rapprochant les haltères']),
  X('di_halteres', 'Développé incliné haltères', 'pecs', ['epaules', 'triceps'], ['halteres', 'banc'], 'c', 1, [],
    ['Banc à 30°', 'Omoplates serrées', 'Contrôle la descente']),
  X('di_barre', 'Développé incliné barre', 'pecs', ['epaules', 'triceps'], ['barre', 'banc', 'rack|supports_barre'], 'c', 2, ['epaules', 'poignets'],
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
  X('pec_deck', 'Pec deck', 'pecs', [], ['machines|butterfly'], 'i', 1, [],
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
  X('dm_barre', 'Développé militaire barre', 'epaules', ['triceps', 'abdos'], ['barre', 'rack|supports_barre'], 'c', 2, ['epaules', 'dos'],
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
  X('curl_barre', 'Curl barre', 'biceps', ['avantbras'], ['barre|barre_ez'], 'i', 1, ['poignets'],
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
  X('barre_front', 'Barre au front', 'triceps', [], ['barre|barre_ez', 'banc'], 'i', 2, ['coudes'],
    ['Bras verticaux', 'Barre vers le front, coudes fixes', 'Tends sans bouger les épaules']),
  X('ext_nuque', 'Extension nuque haltère', 'triceps', [], ['halteres'], 'i', 1, ['epaules', 'coudes'],
    ['Haltère tenue à deux mains', 'Coudes pointés vers le haut', 'Descends derrière la tête']),
  X('kickback', 'Kickback haltère', 'triceps', [], ['halteres', 'banc'], 'i', 1, [],
    ['Buste penché, bras collé au corps', 'Tends l’avant-bras vers l’arrière', 'Marque l’arrêt bras tendu']),
  X('dips_banc', 'Dips sur un banc', 'triceps', ['pecs'], ['banc'], 'c', 1, ['epaules', 'poignets'],
    ['Mains au bord du banc', 'Descends coudes vers l’arrière', 'Épaules basses']),
  X('pompes_serrees', 'Pompes prise serrée', 'triceps', ['pecs'], [], 'c', 2, ['poignets', 'coudes'],
    ['Mains sous les épaules', 'Coudes le long du corps', 'Corps gainé']),
  X('dc_serre', 'Développé couché prise serrée', 'triceps', ['pecs'], ['barre', 'banc', 'rack|supports_barre'], 'c', 2, ['poignets', 'coudes'],
    ['Mains à largeur d’épaules', 'Coudes près du corps', 'Barre vers le bas des pecs']),
  X('ext_elastique', 'Extension triceps à l’élastique', 'triceps', [], ['elastiques'], 'i', 1, [],
    ['Élastique fixé en hauteur', 'Coudes collés au corps', 'Tends complètement']),

  // Avant-bras
  X('curl_poignets', 'Curl poignets haltères', 'avantbras', [], ['halteres', 'banc'], 'i', 1, ['poignets'],
    ['Avant-bras posés sur le banc', 'Seul le poignet bouge', 'Amplitude complète']),
  X('farmer', 'Marche du fermier', 'avantbras', ['abdos'], ['halteres|kettlebell|trap_bar'], 'c', 1, [],
    ['Charges lourdes de chaque côté', 'Épaules basses, buste droit', 'Petits pas réguliers'], 'sec'),
  X('suspension', 'Suspension à la barre', 'avantbras', ['dos'], ['traction|anneaux'], 'i', 1, ['epaules'],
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
  X('releve_jambes', 'Relevé de jambes suspendu', 'abdos', [], ['traction|anneaux'], 'i', 2, ['epaules', 'dos'],
    ['Pas de balancier', 'Enroule le bassin', 'Descends lentement']),
  X('crunch_poulie', 'Crunch à la poulie', 'abdos', [], ['poulie'], 'i', 2, ['nuque'],
    ['À genoux, corde près de la tête', 'Enroule le buste', 'Les hanches ne bougent pas']),
  X('crunch_elastique', 'Crunch à genoux à l’élastique', 'abdos', [], ['elastiques'], 'i', 1, ['nuque'],
    ['Élastique fixé en hauteur, mains près de la tête', 'À genoux, enroule le buste', 'Les hanches ne bougent pas']),
  X('pallof', 'Pallof press', 'abdos', [], ['poulie|elastiques|landmine'], 'i', 1, [],
    ['Debout de profil', 'Pousse les mains devant toi', 'Résiste à la rotation']),

  // Lombaires
  X('bird_dog', 'Bird dog', 'lombaires', ['abdos', 'fessiers'], [], 'i', 1, [],
    ['À quatre pattes, dos plat', 'Tends bras et jambe opposés', 'Garde le bassin immobile']),
  X('superman', 'Superman', 'lombaires', ['fessiers'], [], 'i', 1, ['dos', 'nuque'],
    ['Allongé sur le ventre', 'Décolle bras et jambes', 'Regard vers le sol']),
  X('extension_lombaires', 'Extension lombaires au banc', 'lombaires', ['fessiers', 'ischios'], ['banc_lombaires|machines|chaise_romaine'], 'i', 1, ['dos'],
    ['Hanches au bord de l’appui', 'Remonte jusqu’à l’alignement', 'Pas d’hyperextension']),

  // Quadriceps
  X('squat_barre', 'Squat barre', 'quadris', ['fessiers', 'lombaires'], ['barre', 'rack|supports_barre'], 'c', 2, ['genoux', 'dos', 'hanches'],
    ['Barre sur le haut du dos', 'Genoux dans l’axe des pieds', 'Descends au moins cuisses parallèles']),
  X('squat_goblet', 'Squat goblet', 'quadris', ['fessiers'], ['halteres|kettlebell'], 'c', 1, [],
    ['Charge contre la poitrine', 'Buste droit, coudes entre les genoux', 'Descends sans douleur']),
  X('presse', 'Presse à cuisses', 'quadris', ['fessiers'], ['presse'], 'c', 1, [],
    ['Pieds à largeur de hanches', 'Bas du dos collé au dossier', 'Amplitude contrôlée']),
  X('fentes', 'Fentes avant haltères', 'quadris', ['fessiers'], ['halteres'], 'c', 1, ['genoux'],
    ['Grand pas en avant', 'Genou arrière vers le sol', 'Pousse sur le talon avant']),
  X('fentes_bulgares', 'Fentes bulgares', 'quadris', ['fessiers'], ['halteres', 'banc'], 'c', 2, ['genoux', 'hanches'],
    ['Pied arrière sur le banc', 'Buste légèrement penché', 'Descends à la verticale']),
  X('leg_ext', 'Leg extension', 'quadris', [], ['machines|leg_ext_curl'], 'i', 1, ['genoux'],
    ['Genou aligné avec l’axe de la machine', 'Tends complètement', 'Redescends lentement']),
  X('squat_pdc', 'Squat au poids du corps', 'quadris', ['fessiers'], [], 'c', 1, [],
    ['Pieds à largeur d’épaules', 'Fesses en arrière', 'Talons au sol']),
  X('chaise', 'Chaise contre un mur', 'quadris', [], [], 'i', 1, [],
    ['Dos collé au mur', 'Cuisses parallèles au sol si possible', 'Genoux au-dessus des chevilles'], 'sec'),
  X('step_up', 'Montées sur banc', 'quadris', ['fessiers'], ['banc|step'], 'c', 1, ['genoux', 'chevilles'],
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
  X('kick_elastique', 'Kickback fessier à l’élastique', 'fessiers', [], ['elastiques'], 'i', 1, [],
    ['Élastique fixé en bas, à la cheville', 'Jambe vers l’arrière', 'Le dos ne cambre pas']),
  X('abduction_elastique', 'Abduction à l’élastique', 'fessiers', [], ['elastiques|mini_bandes'], 'i', 1, [],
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
  X('leg_curl', 'Leg curl à la machine', 'ischios', [], ['machines|leg_ext_curl'], 'i', 1, [],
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
    ['Genoux sous l’appui', 'Monte haut', 'Descends lentement']),
  // Matériel complémentaire
  X('dips', 'Dips aux barres parallèles', 'pecs', ['triceps', 'epaules'], ['barres_paralleles|chaise_romaine'], 'c', 2, ['epaules', 'poignets'],
    ['Buste légèrement penché en avant', 'Descends jusqu’à 90° aux coudes', 'Épaules basses, loin des oreilles']),
  X('dips_triceps', 'Dips buste droit', 'triceps', ['pecs'], ['barres_paralleles|chaise_romaine'], 'c', 2, ['epaules', 'coudes'],
    ['Buste bien droit', 'Coudes le long du corps', 'Tends complètement en haut']),
  X('dips_anneaux', 'Dips aux anneaux', 'pecs', ['triceps'], ['anneaux'], 'c', 3, ['epaules', 'poignets'],
    ['Anneaux serrés contre le corps', 'Contrôle chaque centimètre', 'Bras verrouillés en haut']),
  X('pompes_poignees', 'Pompes sur poignées', 'pecs', ['triceps', 'epaules'], ['poignees_pompes'], 'c', 1, [],
    ['Poignets droits sur les poignées', 'Descends plus bas qu’au sol', 'Corps gainé']),
  X('pompes_lestees', 'Pompes lestées', 'pecs', ['triceps', 'epaules'], ['gilet_leste'], 'c', 2, ['poignets'],
    ['Gilet bien ajusté', 'Corps gainé, bassin aligné', 'Poitrine près du sol']),
  X('pompes_trx', 'Pompes aux sangles', 'pecs', ['triceps', 'abdos'], ['trx|anneaux'], 'c', 2, ['epaules'],
    ['Poignées à hauteur de poitrine', 'Corps incliné et gainé', 'Plus tu es bas, plus c’est dur']),
  X('dc_smith', 'Développé couché à la Smith', 'pecs', ['triceps', 'epaules'], ['smith', 'banc'], 'c', 1, ['epaules'],
    ['Barre au-dessus du bas des pecs', 'Omoplates serrées', 'Descente contrôlée']),
  X('tractions_lestees', 'Tractions lestées', 'dos', ['biceps'], ['traction', 'gilet_leste'], 'c', 3, ['epaules', 'coudes'],
    ['Lest bien fixé', 'Pars bras tendus', 'Menton au-dessus de la barre']),
  X('rowing_trx', 'Rowing aux sangles', 'dos', ['biceps'], ['trx|anneaux'], 'c', 1, [],
    ['Corps incliné et gainé', 'Tire les coudes en arrière', 'Plus tes pieds avancent, plus c’est dur']),
  X('rowing_landmine', 'Rowing landmine', 'dos', ['biceps'], ['barre', 'landmine'], 'c', 1, ['dos'],
    ['À cheval sur la barre, dos plat', 'Tire la barre vers la poitrine', 'Serre les omoplates']),
  X('landmine_press', 'Développé landmine', 'epaules', ['pecs', 'triceps'], ['barre', 'landmine'], 'c', 1, [],
    ['Un genou au sol ou debout', 'Pousse la barre en diagonale', 'Doux pour les épaules']),
  X('elev_front_disque', 'Élévation frontale au disque', 'epaules', [], ['disque'], 'i', 1, ['epaules'],
    ['Disque tenu à deux mains', 'Monte jusqu’à hauteur des yeux', 'Pas d’élan']),
  X('curl_trx', 'Curl aux sangles', 'biceps', [], ['trx|anneaux'], 'i', 1, [],
    ['Paumes vers le haut', 'Coudes hauts et fixes', 'Ramène les mains vers le front']),
  X('ext_triceps_trx', 'Extension triceps aux sangles', 'triceps', [], ['trx|anneaux'], 'i', 2, ['coudes'],
    ['Corps incliné, bras tendus', 'Plie les coudes, mains vers le front', 'Tends en gardant les coudes fixes']),
  X('roulette_genoux', 'Roulette à abdos à genoux', 'abdos', ['lombaires'], ['roue_abdos'], 'i', 2, ['dos'],
    ['À genoux, bras tendus', 'Avance sans creuser le dos', 'Reviens en enroulant le bassin']),
  X('roulette', 'Roulette à abdos debout', 'abdos', ['lombaires', 'epaules'], ['roue_abdos'], 'i', 3, ['dos', 'epaules'],
    ['Pieds écartés, fessiers serrés', 'Va aussi loin que le dos reste plat', 'Remonte en contractant les abdos']),
  X('releve_genoux_chaise', 'Relevé de genoux à la chaise romaine', 'abdos', [], ['chaise_romaine'], 'i', 1, [],
    ['Dos collé au dossier', 'Monte les genoux vers la poitrine', 'Enroule le bassin en haut']),
  X('crunch_swiss', 'Crunch sur swiss ball', 'abdos', [], ['swiss_ball'], 'i', 1, ['nuque'],
    ['Bas du dos sur le ballon', 'Enroule le buste', 'Mains sur la poitrine']),
  X('russian_twist', 'Russian twist', 'abdos', [], ['disque|medecine_ball|halteres|kettlebell'], 'i', 1, ['dos'],
    ['Assis, buste incliné en arrière', 'Tourne les épaules, pas que les bras', 'Pieds au sol pour commencer']),
  X('slam_ball', 'Slam ball', 'abdos', ['dos', 'epaules'], ['medecine_ball'], 'c', 1, ['dos', 'epaules'],
    ['Ballon au-dessus de la tête', 'Lance au sol de toutes tes forces', 'Fléchis les genoux en ramassant']),
  X('squat_smith', 'Squat à la Smith', 'quadris', ['fessiers'], ['smith'], 'c', 1, ['genoux'],
    ['Pieds légèrement en avant', 'Descends en contrôle', 'Pousse dans les talons']),
  X('sdt_trap', 'Soulevé de terre barre hexagonale', 'quadris', ['fessiers', 'ischios', 'dos'], ['trap_bar'], 'c', 2, ['dos'],
    ['Au centre de la barre, poignées au milieu', 'Dos plat, poitrine sortie', 'Pousse le sol avec les jambes']),
  X('box_jump', 'Sauts sur box', 'quadris', ['fessiers', 'mollets'], ['step'], 'c', 2, ['genoux', 'chevilles'],
    ['Box à hauteur raisonnable', 'Atterris en douceur, genoux souples', 'Redescends en marchant']),
  X('marche_laterale', 'Marche latérale à la mini-bande', 'fessiers', [], ['mini_bandes'], 'i', 1, [],
    ['Bande au-dessus des genoux', 'Légère flexion, pas chassés', 'Garde la tension tout du long']),
  X('pont_mini_bande', 'Pont fessier à la mini-bande', 'fessiers', ['ischios'], ['mini_bandes'], 'i', 1, [],
    ['Bande au-dessus des genoux', 'Écarte les genoux en montant', 'Marque l’arrêt en haut']),
  X('leg_curl_swiss', 'Leg curl sur swiss ball', 'ischios', ['fessiers'], ['swiss_ball'], 'i', 2, [],
    ['Talons sur le ballon, bassin haut', 'Ramène le ballon vers les fesses', 'Garde le bassin levé']),
  X('leg_curl_trx', 'Leg curl aux sangles', 'ischios', ['fessiers'], ['trx'], 'i', 2, [],
    ['Talons dans les sangles', 'Bassin haut', 'Ramène les talons vers les fesses']),
  X('mollets_smith', 'Mollets à la Smith', 'mollets', [], ['smith'], 'i', 1, ['chevilles'],
    ['Avant des pieds sur un disque', 'Monte haut', 'Étirement complet en bas']),
  X('curl_pupitre', 'Curl au pupitre', 'biceps', [], ['pupitre', 'barre|barre_ez|halteres'], 'i', 1, ['coudes'],
    ['Aisselles calées en haut du pupitre', 'Descends sans verrouiller les coudes', 'Monte sans décoller les bras']),
  // Petits accessoires
  X('pap_serrage', 'Serrage poitrine au papillon', 'pecs', [], ['papillon'], 'i', 1, [],
    ['Charnière en bas, avant-bras contre les boucles', 'Rapproche les coudes devant la poitrine', 'Retiens le retour']),
  X('pap_curl', 'Curl au papillon', 'biceps', [], ['papillon'], 'i', 1, ['coudes'],
    ['Charnière au creux du coude', 'Plie le bras jusqu’à fermer l’appareil', 'Retiens le retour, puis change de bras']),
  X('pap_flanc', 'Serrage bras contre le flanc au papillon', 'dos', [], ['papillon'], 'i', 1, [],
    ['Charnière sous l’aisselle', 'Ramène le bras contre les côtes', 'Retiens le retour, puis change de côté']),
  X('pap_leg_curl', 'Flexion jambe au papillon', 'ischios', [], ['papillon'], 'i', 1, ['genoux'],
    ['Allongé sur le ventre, appareil derrière le genou', 'Ramène le talon vers la fesse', 'Retiens le retour, puis change de jambe']),
  X('lest_kickback', 'Coup de pied arrière à quatre pattes (lests)', 'fessiers', [], ['lests'], 'i', 1, ['poignets'],
    ['Lests aux chevilles, dos plat', 'Pousse le talon vers le plafond, genou plié', 'Change de jambe sans cambrer']),
  X('lest_abduction', 'Jambe sur le côté, allongé (lests)', 'fessiers', [], ['lests'], 'i', 1, ['hanches'],
    ['Couché sur le côté, corps aligné', 'Monte la jambe du dessus, tendue', 'Redescends lentement, puis change de côté']),
  X('lest_releve', 'Levée de jambes allongé (lests)', 'abdos', [], ['lests'], 'i', 2, ['dos'],
    ['Bas du dos plaqué au sol', 'Monte les jambes ensemble', 'Descends lentement sans cambrer']),
  X('disque_curl', 'Leg curl glissé', 'ischios', ['fessiers'], ['disques_glisse'], 'i', 2, [],
    ['Sur le dos, talons sur les disques', 'Bassin levé, ramène les talons', 'Repousse lentement']),
  X('disque_fente', 'Fente arrière glissée', 'quadris', ['fessiers'], ['disques_glisse'], 'c', 1, ['genoux'],
    ['Un pied sur le disque', 'Glisse-le loin derrière en pliant la jambe avant', 'Reviens en poussant sur le talon avant']),
  X('disque_grimpeur', 'Grimpeur glissé', 'abdos', ['epaules'], ['disques_glisse'], 'c', 2, ['poignets', 'epaules'],
    ['En planche, pieds sur les disques', 'Ramène un genou vers la poitrine, puis l’autre', 'Bassin stable']),
  X('ballon_crunch', 'Crunch sur petit ballon', 'abdos', [], ['petit_ballon'], 'i', 1, ['nuque'],
    ['Ballon sous le bas du dos', 'Enroule le buste', 'Expire en montant']),
  X('ballon_pont', 'Pont fessier, ballon entre les genoux', 'fessiers', ['ischios'], ['petit_ballon'], 'i', 1, [],
    ['Ballon serré entre les genoux', 'Monte le bassin', 'Serre les fessiers en haut']),
  X('ballon_deadbug', 'Dead bug au ballon', 'abdos', ['lombaires'], ['petit_ballon'], 'i', 1, [],
    ['Ballon tenu entre une main et le genou opposé', 'Allonge l’autre bras et l’autre jambe', 'Dos plaqué, change de côté']),
  X('pince_serrage', 'Serrage de la pince', 'avantbras', [], ['pince'], 'i', 1, ['poignets'],
    ['Coude à 90°, poignet droit', 'Serre jusqu’à fermer la pince', 'Relâche lentement, puis change de main']),
  X('ext_ecarte', 'Écartement devant à l’extenseur', 'epaules', ['dos'], ['extenseur'], 'i', 1, ['epaules'],
    ['Bras tendus devant à hauteur de poitrine', 'Écarte les mains en serrant les omoplates', 'Ne lâche pas les poignées au retour']),
  X('ext_tirage', 'Tirage derrière la tête à l’extenseur', 'dos', ['epaules'], ['extenseur'], 'c', 2, ['epaules', 'nuque'],
    ['Bras en V au-dessus de la tête', 'Tire les coudes vers le bas, ressort derrière', 'Cheveux et nuque à l’écart du ressort']),
  X('ext_curl', 'Curl à l’extenseur, pied sur la poignée', 'biceps', [], ['extenseur'], 'i', 1, [],
    ['Pied bien à plat dans la poignée', 'Coude fixe, monte la main', 'Retiens le retour, puis change de bras']),
  X('barre_pecs', 'Barre à ressort, pliée devant la poitrine', 'pecs', [], ['barre_ressort'], 'i', 2, ['poignets'],
    ['Prise ferme aux deux bouts', 'Rapproche les mains pour plier la barre', 'Retiens le retour, ne lâche jamais un bout']),
  X('barre_triceps', 'Barre à ressort, pliée vers le bas', 'triceps', [], ['barre_ressort'], 'i', 2, ['poignets'],
    ['Coudes au corps', 'Tends les bras pour plier la barre', 'Retiens le retour, ne lâche jamais un bout']),
  X('bosu_planche', 'Gainage sur Bosu', 'abdos', ['lombaires'], ['bosu'], 'i', 2, [],
    ['Avant-bras sur le dôme', 'Corps aligné, fessiers serrés', 'Respire sans relâcher'], 'sec'),
  X('bosu_squat', 'Squat sur Bosu', 'quadris', ['fessiers'], ['bosu'], 'c', 2, ['genoux', 'chevilles'],
    ['Pieds à plat sur le dôme', 'Descends fesses en arrière', 'Un appui à portée de main au début']),
  X('bosu_pompes', 'Pompes sur Bosu', 'pecs', ['triceps', 'abdos'], ['bosu'], 'c', 2, ['poignets'],
    ['Mains sur le dôme', 'Corps gainé, bassin aligné', 'Poitrine vers les mains'])
];

// Variantes plus faciles d'un exercice : écartées pour les niveaux intermédiaire et avancé
// quand la version de référence est faisable.
const REGRESSIONS = { tractions_assistees: 'tractions', pompes_inclinees: 'pompes', squat_pdc: 'squat_goblet', roulette_genoux: 'roulette' };

// Schémas de mouvement : évitent deux exercices identiques dans une même séance.
const PATTERNS = {
  plat: ['dc_barre', 'dc_halteres', 'presse_pecs', 'pompes', 'pompes_inclinees', 'dc_elastique', 'pompes_poignees', 'pompes_lestees', 'pompes_trx', 'dc_smith', 'bosu_pompes'],
  dips: ['dips', 'dips_anneaux'],
  incline: ['di_halteres', 'di_barre'],
  ecarte: ['ecarte_halteres', 'ecarte_poulie', 'pec_deck', 'ecarte_elastique', 'pap_serrage', 'barre_pecs'],
  vertical: ['tractions', 'tractions_assistees', 'tirage_vertical', 'tirage_vertical_elastique', 'tractions_lestees', 'ext_tirage'],
  horizontal: ['rowing_barre', 'rowing_haltere', 'rowing_poulie', 'rowing_machine', 'rowing_inverse', 'tirage_elastique', 'rowing_kb', 'rowing_table', 'rowing_trx', 'rowing_landmine'],
  press: ['dm_halteres', 'dm_barre', 'dm_machine', 'dm_elastique', 'pike_pushup', 'landmine_press'],
  lateral: ['elev_lat', 'elev_lat_poulie', 'elev_lat_elastique'],
  arriere: ['oiseau', 'face_pull', 'face_pull_elastique', 'ytw', 'ext_ecarte'],
  squat: ['squat_barre', 'squat_goblet', 'presse', 'squat_pdc', 'squat_elastique', 'squat_smith', 'sdt_trap', 'bosu_squat'],
  fente: ['fentes', 'fentes_bulgares', 'step_up', 'disque_fente'],
  charniere: ['sdt_roumain_barre', 'sdt_roumain_halt', 'sdt', 'swing_kb'],
  flexion: ['leg_curl', 'leg_curl_elastique', 'pont_1jambe', 'pont_ischios_sol', 'leg_curl_swiss', 'leg_curl_trx', 'pap_leg_curl', 'disque_curl'],
  thrust: ['hip_thrust_barre', 'hip_thrust_halt', 'pont_fessier', 'ballon_pont'],
  abduction: ['abduction_elastique', 'abduction_machine', 'kick_poulie', 'kick_elastique', 'marche_laterale', 'lest_kickback', 'lest_abduction'],
  roue: ['roulette', 'roulette_genoux'],
  crunch_haut: ['crunch_poulie', 'crunch_elastique']
};
// Variantes de dépannage, utiles surtout sans matériel.
const FALLBACKS = ['rowing_table', 'ytw', 'dips_chaise', 'curl_serviette', 'squat_pdc', 'pont_ischios_sol', 'chaise'];

// Exercices mis en avant quand l'utilisateur possède le matériel dédié.
const BOOSTED = ['curl_pupitre', 'pec_deck', 'leg_ext', 'leg_curl', 'roulette', 'roulette_genoux', 'releve_genoux_chaise', 'crunch_swiss', 'pompes_poignees', 'pompes_lestees', 'rowing_trx', 'leg_curl_swiss', 'sdt_trap', 'landmine_press'];

// Ordre de préférence d'un coach : les fondamentaux d'abord, les variantes ensuite.
// Composés : cet ordre prime. Isolation : le matériel dédié passe devant, puis cet ordre.
const PRIORITY = [
  'dc_barre', 'dc_halteres', 'di_halteres', 'di_barre', 'presse_pecs', 'dc_smith', 'dips', 'pompes_lestees', 'dips_anneaux', 'pompes', 'pompes_trx', 'pompes_poignees', 'dc_elastique', 'pompes_inclinees', 'bosu_pompes',
  'pec_deck', 'ecarte_poulie', 'ecarte_halteres', 'ecarte_elastique', 'pap_serrage', 'barre_pecs',
  'tractions', 'tirage_vertical', 'rowing_barre', 'rowing_haltere', 'rowing_poulie', 'rowing_machine', 'tractions_lestees', 'tractions_assistees', 'rowing_landmine', 'rowing_trx', 'rowing_inverse', 'rowing_kb', 'tirage_vertical_elastique', 'tirage_elastique', 'ext_tirage', 'rowing_table', 'pullover', 'pap_flanc',
  'dm_halteres', 'dm_barre', 'dm_machine', 'landmine_press', 'pike_pushup', 'dm_elastique',
  'elev_lat', 'elev_lat_poulie', 'face_pull', 'oiseau', 'elev_lat_elastique', 'face_pull_elastique', 'ytw', 'ext_ecarte', 'elev_front_disque',
  'squat_barre', 'presse', 'squat_goblet', 'fentes_bulgares', 'squat_smith', 'fentes', 'sdt_trap', 'step_up', 'squat_elastique', 'disque_fente', 'bosu_squat', 'squat_pdc', 'box_jump', 'leg_ext', 'chaise',
  'sdt_roumain_barre', 'sdt_roumain_halt', 'sdt', 'leg_curl', 'leg_curl_swiss', 'pont_1jambe', 'leg_curl_trx', 'disque_curl', 'leg_curl_elastique', 'pap_leg_curl', 'pont_ischios_sol',
  'hip_thrust_barre', 'hip_thrust_halt', 'swing_kb', 'abduction_machine', 'kick_poulie', 'abduction_elastique', 'kick_elastique', 'pont_fessier', 'marche_laterale', 'pont_mini_bande', 'ballon_pont', 'lest_abduction', 'lest_kickback',
  'dc_serre', 'dips_triceps', 'pompes_serrees', 'dips_banc', 'dips_chaise', 'ext_poulie', 'barre_front', 'ext_nuque', 'kickback', 'ext_triceps_trx', 'ext_elastique', 'barre_triceps',
  'curl_barre', 'curl_halteres', 'curl_incline', 'curl_poulie', 'curl_marteau', 'curl_pupitre', 'curl_kb', 'curl_trx', 'curl_elastique', 'ext_curl', 'pap_curl', 'curl_serviette',
  'mollets_presse', 'mollets_smith', 'mollets_assis', 'mollets_halt', 'mollets_debout',
  'roulette', 'roulette_genoux', 'releve_jambes', 'releve_genoux_chaise', 'crunch_poulie', 'crunch_elastique', 'pallof', 'dead_bug', 'gainage', 'crunch_swiss', 'crunch', 'gainage_lat',
  'extension_lombaires', 'bird_dog', 'superman',
  'farmer', 'curl_poignets', 'suspension', 'pince_serrage'
];

for (const e of EXERCISES) {
  e.boost = BOOSTED.includes(e.id) ? 1 : 0;
  e.pr = PRIORITY.includes(e.id) ? PRIORITY.indexOf(e.id) : 999;
  e.r = REGRESSIONS[e.id] || null;
  e.fb = FALLBACKS.includes(e.id) ? 1 : 0;
  e.p = Object.keys(PATTERNS).find((k) => PATTERNS[k].includes(e.id)) || e.id;
}

export const EXERCISE = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));

// Même mouvement, poulie remplacée par un élastique : proposé en premier au remplacement.
export const BAND_TWIN = {
  crunch_poulie: 'crunch_elastique', kick_poulie: 'kick_elastique', ecarte_poulie: 'ecarte_elastique',
  tirage_vertical: 'tirage_vertical_elastique', rowing_poulie: 'tirage_elastique', elev_lat_poulie: 'elev_lat_elastique',
  face_pull: 'face_pull_elastique', curl_poulie: 'curl_elastique', ext_poulie: 'ext_elastique'
};

// Lest à enfiler avant de commencer (ou null) : annoncé partout où l'exercice est présenté.
export const lestOf = (id) => {
  const eq = EXERCISE[id]?.eq || [];
  return eq.includes('lests') ? 'Lests aux chevilles' : eq.includes('gilet_leste') ? 'Gilet ou ceinture de lest' : null;
};

// Exercices faits d'un côté puis de l'autre (mêmes répétitions de chaque côté) : le membre à nommer.
export const UNILATERAL = {
  rowing_haltere: 'bras', rowing_kb: 'bras', kickback: 'bras', elev_lat_poulie: 'bras', landmine_press: 'bras',
  pap_curl: 'bras', pap_flanc: 'bras', ext_curl: 'bras', pince_serrage: 'main',
  fentes: 'jambe', fentes_bulgares: 'jambe', step_up: 'jambe', disque_fente: 'jambe', kick_poulie: 'jambe', kick_elastique: 'jambe',
  mollets_halt: 'jambe', pap_leg_curl: 'jambe', lest_kickback: 'jambe', lest_abduction: 'jambe'
};
const SIDES = { bras: ['Bras droit', 'Bras gauche'], jambe: ['Jambe droite', 'Jambe gauche'], main: ['Main droite', 'Main gauche'] };
// Libellés des deux côtés d'un exercice (ou null s'il se fait des deux côtés à la fois).
export const sidesOf = (id) => SIDES[UNILATERAL[id]] || null;
