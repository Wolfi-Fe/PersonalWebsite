import assert from 'node:assert/strict';
await import('../season.js');
const { seasonState, resolveSeason } = globalThis.whitewelpeSeason;
const at = (y, m, d) => new Date(y, m - 1, d, 12);
const cases = [
  ['30. November: noch nicht', at(2026, 11, 30), null],
  ['1. Dezember: Advent', at(2026, 12, 1), ['advent', 'Noch 23 Tage bis Heiligabend']],
  ['8. Dezember', at(2026, 12, 8), ['advent', 'Noch 16 Tage bis Heiligabend']],
  ['23. Dezember', at(2026, 12, 23), ['advent', 'Morgen ist Heiligabend']],
  ['Heiligabend', at(2026, 12, 24), ['fest', 'Frohe Weihnachten']],
  ['2. Feiertag', at(2026, 12, 26), ['fest', 'Frohe Weihnachten']],
  ['27. Dezember', at(2026, 12, 27), ['jahreswechsel', 'Guten Rutsch ins neue Jahr']],
  ['Silvester', at(2026, 12, 31), ['jahreswechsel', 'Guten Rutsch ins neue Jahr']],
  ['Neujahr', at(2027, 1, 1), ['neujahr', 'Frohes neues Jahr']],
  ['6. Januar', at(2027, 1, 6), ['neujahr', 'Frohes neues Jahr']],
  ['7. Januar: vorbei', at(2027, 1, 7), null],
  ['Sommer', at(2027, 7, 19), null],
];
for (const [name, date, expected] of cases) {
  const state = seasonState(date);
  if (expected === null) assert.equal(state, null, name);
  else assert.deepEqual([state.phase, state.status], expected, name);
}
assert.equal(resolveSeason(at(2026, 12, 8), 'aus'), null, 'Override aus');
assert.equal(resolveSeason(at(2027, 7, 19), 'weihnachten').phase, 'fest', 'Override Vorschau');
assert.equal(resolveSeason(at(2027, 7, 19), null), null, 'Ohne Override');
console.log(`${cases.length + 3} season checks passed.`);
