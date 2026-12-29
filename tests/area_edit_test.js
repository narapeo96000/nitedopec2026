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
assert.match(frontend, /cancelAreaEdit\s*\(/,
  'แบบนิเทศทั่วไปต้องยกเลิกโหมดแก้ไขย้อนหลังได้เหมือนนิเทศเต็มรูปแบบ');
assert.match(frontend, /AREA_EDIT_ROW\s*=\s*null/,
  'ต้องล้างแถวแก้ไขเมื่อยกเลิกหรือเปลี่ยนสถานศึกษา');

console.log('area edit contract passed');

// ส่งซ้ำได้เฉพาะคำสั่งที่มี requestId และไม่เก็บรหัสผ่านไว้ในเครื่อง
{
  const assert = require('node:assert/strict');
  const read = f => require('node:fs').readFileSync(require('node:path').join(__dirname, '..', f), 'utf8');
  const app = read('app.js'), tabs = read('tabs.js');
  assert.match(app, /if \(!isRead && !\(payload && payload\.requestId\)\) retries = 1;/);
  assert(!/REMEMBER_KEY, JSON\.stringify\(\{ u, p/.test(app));
  assert.match(tabs, /requestId: AREA_REQUEST_ID/);
  assert.match(tabs, /'deleteAreaEvaluation', \{ id: SELECTED\.id, row: item\.row, timestamp: item\.timestamp \}/);
  assert.match(tabs, /x\.canEdit === false/);
  console.log('PASS: safe retry, stored login, area delete');
}
