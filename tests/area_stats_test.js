// Run: node tests/area_stats_test.js — แบบระดับพื้นที่ต้องถูกนับในสถิติ และหน้าสาธารณะไม่เห็นคะแนนรายโรงเรียน
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = f => fs.readFileSync(path.join(__dirname, '../apps-script', f), 'utf8');
const ratings = (score, upTo = 22) => JSON.stringify({ ratings: Object.fromEntries(Array.from({ length: upTo }, (_, i) => [i + 1, score])) });
const day = n => new Date(2026, 11, n);
const full = (d, pct, level) => { const r = Array(15).fill(''); r[0] = day(d); r[1] = 'A'; r[2] = 'โรงเรียน ก'; r[9] = pct; r[10] = level; return r; };
const area = (d, details) => [day(d), 'B', 'โรงเรียน ข', '', '', details];
const load = sheets => {
  const wrap = rows => ({
    getLastRow: () => rows.length + 1,
    getRange: (r, c, h, w) => ({ getValues: () => Array.from({ length: h }, (_, i) => Array.from({ length: w }, (_, j) => (rows[r - 2 + i] || [])[c - 1 + j] ?? '')) })
  });
  const ctx = vm.createContext({ console, SpreadsheetApp: { openById: () => ({
    getSheetByName: n => (sheets[n] ? wrap(sheets[n]) : null), insertSheet: () => { throw new Error('Statistics must not create sheets'); } }) } });
  vm.runInContext(read('auth.js') + '\n' + read('รหัส.js'), ctx);
  return ctx;
};

const ctx = load({
  DATA_SCHOOL: [full(1, 50, 'พอใช้')],
  AREA_EVALUATIONS: [area(3, ratings('2')), area(5, ratings('1', 10)), area(2, 'not json'), ['', '', '', '', '', '']]
});
const d = JSON.parse(JSON.stringify(ctx.getStatsSchool().data));
assert.equal(d.totalEval, 4);
assert.equal(d.areaEval, 3);
assert.equal(d.avgPct, 75, 'Incomplete forms must not lower the average');
assert.deepEqual(d.levelCounts, { 'ดีมาก': 1, 'ดี': 0, 'พอใช้': 1, 'ต้องปรับปรุง': 0 });
assert.deepEqual(d.latest.map(x => x.pct), ['', 100, '', 50], 'Newest first');
assert.equal('at' in d.latest[0], false);
assert.equal(ctx.areaPercent_({ ...JSON.parse(ratings('2')).ratings, 5: 'N/A' }), 95);

const pub = JSON.parse(JSON.stringify(ctx.apiRoutes_().getStatsPublic.run().data));
assert.equal(pub.avgPct, 75);
assert.deepEqual(pub.latest.filter(x => x.name === 'โรงเรียน ข').map(x => [x.pct, x.level]), [['', ''], ['', ''], ['', '']]);
assert.equal(load({}).getStatsSchool().data.totalEval, 0);
console.log('PASS: area evaluations in statistics');
