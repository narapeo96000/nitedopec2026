const fs = require('fs');
const source = fs.readFileSync('tabs.js', 'utf8');

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

assert(source.includes("ด้านที่ 4 การวัดผลและประเมินผล"), 'แบบนิเทศทั่วไปต้องมีด้านที่ 4');
assert(source.includes("ด้านที่ 5 ผลที่เกิดขึ้นกับผู้เรียน"), 'แบบนิเทศทั่วไปต้องมีด้านที่ 5');
assert(source.includes("ด้านที่ 6 การบริหารหลักสูตรสามัญควบคู่ศาสนาอิสลาม"), 'แบบนิเทศทั่วไปต้องมีด้านที่ 6');
assert(source.includes("ด้านที่ 7 การเชื่อมโยงการเรียนรู้สามัญกับศาสนาอิสลาม"), 'แบบนิเทศทั่วไปต้องมีด้านที่ 7');
assert(source.includes("ข้อ 15-22"), 'ต้องระบุข้อ 15-22');
assert(source.includes("ข้อ 23-30"), 'ต้องระบุข้อ 23-30');
assert(source.includes('const areaGroups = isReligiousArea'), 'ต้องแยกส่วนที่ 2 ตามรูปแบบการจัดการศึกษา');

console.log('area sections contract passed');
