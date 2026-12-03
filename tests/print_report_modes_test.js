const fs = require('fs');
const source = fs.readFileSync('app.js', 'utf8');

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

assert(source.includes('reportModeFull'), 'ต้องมีตัวเลือกแบบเต็มรูปแบบ');
assert(source.includes('reportModeGeneral'), 'ต้องมีตัวเลือกแบบนิเทศทั่วไป');
assert(source.includes('reportModeAll'), 'ต้องมีตัวเลือกแสดงทั้งหมด');
assert(source.includes('renderPrintPreviewSections'), 'ต้องมีฟังก์ชันกรองส่วนรายงานตามตัวเลือก');
assert(source.includes('data-report-mode'), 'ตัวเลือกต้องเป็น checkbox ในหน้า preview');

console.log('print report modes contract passed');
