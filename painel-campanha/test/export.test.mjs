import assert from 'node:assert/strict'
import test from 'node:test'

import { breakdownCsv } from '../src/lib/export.js'

test('breakdownCsv exports campaign metrics and escapes spreadsheet values', () => {
  const csv = breakdownCsv([{
    campaign: 'Search "Profissional"',
    adGroup: 'Grupo, principal',
    variant: 'profissional',
    investment: 10,
    clicks: 4,
    purchases: 1,
    netRevenue: 40,
  }])
  assert.match(csv, /^campanha,grupo_de_anuncios,variante/)
  assert.match(csv, /"Search ""Profissional""","Grupo, principal",profissional,10,4,1,40/)
})
