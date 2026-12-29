import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {publishable} from './nutrition-policy.mjs'

test('legacy, unverified and impossible values cannot publish', () => {
  const good = {"display": "Pickled herring", "resolved": true, "fdcId": 175118, "name": "Fish, herring, Atlantic, pickled", "dataType": "SR Legacy", "per100g": {"sugar_g": 7.71, "protein_g": 14.2, "fiber_g": 0, "iron_mg": 1.22, "sodium_mg": 870, "calcium_mg": 77, "fat_g": 18, "carbs_g": 9.64, "kcal": 262, "potassium_mg": 69}}
  assert.deepEqual(publishable('pickled herring',good),good)
  for (const r of [undefined, {...good, name:'Different food form'}, {...good,per100g:{...good.per100g,kcal:123}}, {...good,dataType:'Branded'}, {...good,fdcId:2157220},
    {...good,per100g:{...good.per100g, carbs_g:101}}, {...good,resolved:false}]) {
    assert.equal(publishable('pickled herring',r).status,'unavailable')
  }
  const {entries,counts}=JSON.parse(readFileSync('data/ingredient-nutrition.json'))
  assert.equal(counts.resolved,3)
  assert.equal(Object.values(entries).filter(x=>x.resolved).length,counts.resolved)
  for(const [key,value] of Object.entries(entries)) assert.deepEqual(publishable(key,value),value)
})
