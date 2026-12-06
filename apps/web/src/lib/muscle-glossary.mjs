// Maps an exercise's primaryMuscle / muscleGroup to its glossary anatomy term.
const MAP = [
  [/chest|pectoral/i, 'pectoralis-major'],
  [/triceps/i, 'triceps-brachii'],
  [/erector/i, 'erector-spinae'],
  [/gluteus medius/i, 'gluteus-medius'],
  [/glute/i, 'gluteus-maximus'],
  [/latissimus|^back$/i, 'latissimus-dorsi'],
  [/delt|shoulder/i, 'deltoid'],
  [/brachialis/i, 'brachialis'],
  [/biceps femoris|hamstring/i, 'hamstrings'],
  [/biceps/i, 'biceps-brachii'],
  [/forearm|brachioradialis/i, 'forearm-flexors'],
  [/quad/i, 'quadriceps'],
  [/gastrocnemius|^calves$/i, 'gastrocnemius'],
  [/soleus/i, 'soleus'],
  [/oblique/i, 'obliques'],
  [/transverse/i, 'transverse-abdominis'],
  [/rectus abdominis|^core$/i, 'rectus-abdominis'],
  [/trap/i, 'trapezius'],
];

/** @param {{primaryMuscle: string, muscleGroup: string}} ex */
export function muscleTerm(ex) {
  for (const [re, slug] of MAP) if (re.test(ex.primaryMuscle)) return slug;
  for (const [re, slug] of MAP) if (re.test(ex.muscleGroup)) return slug;
  return null;
}
