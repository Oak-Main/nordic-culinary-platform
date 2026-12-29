// Restrict refreshes to reviewed local identities and values. A different
// food form, data type, nutrient value or unit requires a fresh review.
import { isDeepStrictEqual } from 'node:util'
const reviewed = {
  "pickled herring": {
    "display": "Pickled herring",
    "resolved": true,
    "fdcId": 175118,
    "name": "Fish, herring, Atlantic, pickled",
    "dataType": "SR Legacy",
    "per100g": {
      "sugar_g": 7.71,
      "protein_g": 14.2,
      "fiber_g": 0,
      "iron_mg": 1.22,
      "sodium_mg": 870,
      "calcium_mg": 77,
      "fat_g": 18,
      "carbs_g": 9.64,
      "kcal": 262,
      "potassium_mg": 69
    }
  },
  "herring": {
    "display": "herring",
    "resolved": true,
    "fdcId": 2706261,
    "name": "Fish, herring",
    "dataType": "Survey (FNDDS)",
    "per100g": {
      "protein_g": 20.1,
      "fat_g": 14.32,
      "carbs_g": 7.79,
      "kcal": 245,
      "sugar_g": 0.14,
      "fiber_g": 0.3,
      "calcium_mg": 70,
      "iron_mg": 1.74,
      "potassium_mg": 359,
      "sodium_mg": 357
    }
  },
  "barley": {
    "display": "Barley",
    "resolved": true,
    "fdcId": 2708361,
    "name": "Barley",
    "dataType": "Survey (FNDDS)",
    "per100g": {
      "protein_g": 2.2,
      "fat_g": 2.74,
      "carbs_g": 27.23,
      "kcal": 139,
      "sugar_g": 0.28,
      "fiber_g": 3.7,
      "calcium_mg": 11,
      "iron_mg": 1.28,
      "potassium_mg": 90,
      "sodium_mg": 199
    }
  }
}

// Generic catalog terms cannot identify a branded product or its serving.
export function publishable(key, row) {
  const withheld = { display: key, resolved: false, fdcId: null, name: null,
    dataType: null, per100g: {}, status: 'unavailable' }
  if (row?.resolved !== true || !Number.isSafeInteger(row.fdcId) || row.fdcId < 1 ||
      !Object.hasOwn(reviewed, key) || !isDeepStrictEqual(reviewed[key], row) ||
      !row.name || typeof row.display !== 'string' || row.display.toLowerCase().trim() !== key ||
      ['mint', 'turmeric', 'black pepper'].includes(key) ||
      [2157220, 2314174, 2157235].includes(row.fdcId)) return withheld
  const n = row.per100g
  if (!n || ![n.protein_g, n.fat_g, n.carbs_g, n.kcal].every(Number.isFinite) ||
      n.protein_g + n.fat_g + n.carbs_g > 100 || n.kcal > 1000 ||
      n.sugar_g > n.carbs_g || Object.entries(n).some(([k,v]) =>
        !Number.isFinite(v) || v < 0 || (k.endsWith('_g') && v > 100))) return withheld
  const {display, resolved, fdcId, name, dataType, per100g} = row
  return {display, resolved, fdcId, name, dataType, per100g}
}
