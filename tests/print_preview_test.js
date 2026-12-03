const fs = require('fs');
const source = fs.readFileSync('app.js', 'utf8');
const css = fs.readFileSync('index.html', 'utf8');

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

assert(source.includes('function printReport()'), 'ต้องมีฟังก์ชันพิมพ์รายงาน');
assert(source.includes('printPreview'), 'ปุ่มพิมพ์ต้องเปิดหน้า preview');
assert(source.includes('พิมพ์/บันทึก PDF'), 'หน้า preview ต้องมีปุ่มพิมพ์/บันทึก PDF');
assert(source.includes('cloneReportPanel'), 'preview ต้องจัดรูปแบบจากแผงแบบฟอร์ม');
assert(css.includes('.print-preview'), 'ต้องมี CSS สำหรับหน้า preview');
assert(css.includes('@media print'), 'ต้องมีรูปแบบสำหรับการพิมพ์');

console.log('print preview contract passed');
