const fs = require('fs');
const assert = require('assert');

const app = fs.readFileSync('app.js', 'utf8');
const tabs = fs.readFileSync('tabs.js', 'utf8');

assert.match(app, /id="loginModeFull"[^>]*disabled/, 'ปุ่มนิเทศเต็มรูปแบบหน้าเข้าสู่ระบบต้อง disabled');
assert.match(app, /class="dash-stat-card inspection-mode-full[^"]*"[^>]*disabled/, 'การ์ดนิเทศเต็มรูปแบบในเมนูเริ่มนิเทศต้อง disabled');
assert.match(app, /class="[^"]*mode-disabled[^"]*"[^>]*id="loginModeFull"/, 'ปุ่มนิเทศเต็มรูปแบบต้องแสดงสถานะปิดใช้งาน');
assert.match(app, /LOGIN_INSPECTION_MODE\s*=\s*['"]general['"]/, 'ค่าเริ่มต้นหน้าเข้าสู่ระบบต้องเป็นนิเทศทั่วไป');
assert.match(app, /INSPECTION_MODE\s*=\s*['"]general['"]/, 'ค่าเริ่มต้นการทำงานต้องเป็นนิเทศทั่วไป');
assert.match(app, /function\s+loginPickInspectionMode[\s\S]*LOGIN_INSPECTION_MODE\s*=\s*['"]general['"]/, 'การเลือกโหมดหน้าเข้าสู่ระบบต้องบังคับเป็นนิเทศทั่วไป');
assert.match(app, /function\s+chooseInspectionMode[\s\S]*INSPECTION_MODE\s*=\s*['"]general['"]/, 'การเลือกโหมดเริ่มนิเทศต้องบังคับเป็นนิเทศทั่วไป');
assert.doesNotMatch(tabs, /เลือกรูปแบบการนิเทศก่อนเข้าสู่ระบบ:[^<]*<b>นิเทศเต็มรูปแบบ<\/b>/, 'คู่มือออนไลน์ไม่ควรแนะนำให้เลือกนิเทศเต็มรูปแบบ');

console.log('general-only mode contract passed');
