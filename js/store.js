// Stockage local : tout reste sur l'appareil, aucun compte, aucun serveur.

import { setPlates } from './plates.js';
import { setOwned } from './gear.js';

const KEY = 'pushpull.v1';

export const DEFAULT_PROFILE = {
  prenom: '',
  age: '',
  sexe: '',
  taille: '',
  poids: '',
  niveau: '',
  objectif: '',
  jours: [0, 2, 4],
  duree: 60,
  materiel: [],
  halteresMax: '',
  kettlebellMax: '',
  poulieMax: '',
  poulieType: '',
  bancType: '',
  supportsType: '',
  legType: '',
  elastiquesType: '',
  machinesMax: '',
  presseMax: '',
  legMax: '',
  butterflyMax: '',
  disques: [],
  tractionsMax: '',
  pompesMax: '',
  dipsMax: '',
  poidsCible: '',
  presetMateriel: null,
  bancMulti: false,
  musclesMode: 'all',
  muscles: {},
  zones: [],
  sante: [null, null, null, null, null, null, null],
  exclus: [],
  remplacements: {}
};

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    const data = JSON.parse(raw);
    setPlates((data.profile || {}).disques);
    setOwned(data.profile || {});
    return { ...fresh(), ...data, profile: { ...DEFAULT_PROFILE, ...(data.profile || {}) }, settings: { ...fresh().settings, ...(data.settings || {}) } };
  } catch {
    return fresh();
  }
}

export function save(state) {
  try {
    const { profile, program, startDate, settings, log, weights, goals, onboarded, live, customDay, customWeek } = state;
    setPlates(profile.disques);
    setOwned(profile);
    localStorage.setItem(KEY, JSON.stringify({ profile, program, startDate, settings, log, weights, goals, onboarded, live, customDay, customWeek }));
    return true;
  } catch {
    return false;
  }
}

export function reset() {
  try { localStorage.removeItem(KEY); } catch { /* rien */ }
  return fresh();
}

export function fresh() {
  return {
    profile: { ...DEFAULT_PROFILE },
    program: null,
    startDate: null,
    settings: { accent: '#E3171B', style: 'original', sound: true, vibrate: true },
    live: null,
    customDay: null,
    customWeek: null,
    log: [],
    weights: [],
    goals: [],
    onboarded: false
  };
}

export function exportData(state) {
  const { profile, program, startDate, settings, log, weights, goals, customDay, customWeek } = state;
  return JSON.stringify({ app: 'PushPull', version: 1, exportedAt: new Date().toISOString(), profile, program, startDate, settings, log, weights, goals, customDay, customWeek }, null, 2);
}

export function parseImport(text) {
  const data = JSON.parse(text);
  if (data.app !== 'PushPull' || !data.profile) throw new Error('Fichier non reconnu');
  return data;
}
