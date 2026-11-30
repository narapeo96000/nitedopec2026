const fs = require('fs');
const assert = require('assert');

const backend = fs.readFileSync('apps-script/รหัส.js', 'utf8');
const frontend = fs.readFileSync('tabs.js', 'utf8');

assert.match(backend, /function\s+updateAreaEvaluation\s*\(/,
  'AREA_EVALUATIONS ต้องมีฟังก์ชันอัปเดตรายการเดิม');
assert.match(backend, /action\s*===\s*['"]updateAreaEvaluation['"]|updateAreaEvaluation\s*\(/,
  'Apps Script ต้องเปิด action สำหรับแก้ไข AREA_EVALUATIONS');
assert.match(frontend, /editAreaEvaluation\s*\(/,
  'ประวัติแบบนิเทศทั่วไปต้องมีปุ่มแก้ไข');
assert.match(frontend, /editRow|areaEditRow/,
  'ฟอร์มต้องจำแถว AREA_EVALUATIONS ที่กำลังแก้ไข');

console.log('area edit contract passed');
