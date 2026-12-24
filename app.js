const API_URL = "https://script.google.com/macros/s/AKfycbzOIsAXOkPAL44dOA8KFxZE7WI3TCtS0ceyswLovl3xpzIfZn6O3wr8lou7FLeHw4Ym3Q/exec";
const APP_NAME = "ระบบนิเทศออนไลน์ โรงเรียนเอกชน จ.นราธิวาส";
const MANUAL_NAME = "แผนนิเทศ ติดตาม และตรวจเยี่ยมชั้นเรียนโรงเรียนเอกชนในระบบ จ.นราธิวาส";

// -------------------------------------------------------------
// โครงสร้างแบบนิเทศตามคู่มือ (ข้อ 1-30 + ตรวจเยี่ยม + สุ่มตรวจ)
// 2 = ทำได้ชัดเจน, 1 = กำลังพัฒนา, 0 = ต้องได้รับการช่วยเหลือ, N/A = ไม่เกี่ยวข้อง
// ส่วนที่ 1 (ข้อ1-22) 5 ด้าน / ส่วนที่ 2 (ข้อ23-30) เฉพาะสามัญควบคู่ศาสนา
// -------------------------------------------------------------
const D1 = [
  { t: "1.1 ผู้บริหารมีวิสัยทัศน์ นโยบาย และแผนการพัฒนาคุณภาพสถานศึกษาที่ชัดเจน และสื่อสารสู่ผู้เกี่ยวข้องทุกฝ่าย", h: "วิสัยทัศน์/นโยบาย/แผน" },
  { t: "1.2 มีระบบประกันคุณภาพภายในสถานศึกษา และมีการนำผลไปใช้พัฒนาอย่างต่อเนื่อง", h: "ระบบประกันคุณภาพภายใน" },
  { t: "1.3 มีโครงสร้างการบริหารที่ชัดเจน ครอบคลุมวิชาการ บุคคล งบประมาณ และงานทั่วไป", h: "โครงสร้างการบริหาร" },
  { t: "1.4 มีระบบนิเทศภายในและการพัฒนาบุคลากรอย่างเป็นระบบและต่อเนื่อง", h: "นิเทศภายใน/พัฒนาบุคลากร" }
];
const D2 = [
  { t: "2.1 สถานศึกษามีหลักสูตรสถานศึกษาสอดคล้องกับบริบทและความต้องการของผู้เรียน", h: "หลักสูตรสถานศึกษา" },
  { t: "2.2 มีการวางแผนการใช้หลักสูตร และจัดทำหน่วยการเรียนรู้อิงมาตรฐานและตัวชี้วัด", h: "หลักสูตร/หน่วยการเรียนรู้" },
  { t: "2.3 มีการวิเคราะห์ผู้เรียนเป็นรายบุคคล และใช้ผลในการออกแบบการจัดการเรียนรู้", h: "วิเคราะห์ผู้เรียนรายบุคคล" },
  { t: "2.4 มีสื่อ นวัตกรรม และแหล่งเรียนรู้ที่เอื้อต่อการใช้หลักสูตร", h: "สื่อ/นวัตกรรม/แหล่งเรียนรู้" }
];
const D3 = [
  { t: "3.1 ผู้เรียนมีส่วนร่วมในการเรียนรู้อย่างกระตือรือร้น ผ่านกิจกรรมที่หลากหลาย", h: "ผู้เรียนมีส่วนร่วม" },
  { t: "3.2 ครูใช้เทคนิควิธีการที่หลากหลาย เหมาะสมกับธรรมชาติรายวิชาและความแตกต่างของผู้เรียน", h: "เทคนิค/วิธีการของครู" },
  { t: "3.3 มีการจัดการเรียนรู้ที่ส่งเสริมให้ผู้เรียนคิดวิเคราะห์ ลงมือปฏิบัติ และสื่อสาร", h: "คิดวิเคราะห์/ปฏิบัติจริง" },
  { t: "3.4 มีการบูรณาการหลักธรรม จริยธรรม และความเป็นพลเมืองดีในวิถีชีวิต", h: "บูรณาการหลักธรรม/คุณธรรม" },
  { t: "3.5 มีสภาพแวดล้อมและบรรยากาศที่เอื้อต่อการเรียนรู้ ปลอดภัยและอบอุ่น", h: "สภาพแวดล้อม/บรรยากาศ" },
  { t: "3.6 มีการนำเทคโนโลยีดิจิทัลมาใช้พัฒนาคุณภาพการจัดการเรียนรู้", h: "เทคโนโลยีดิจิทัล" }
];
const D4 = [
  { t: "4.1 ครูใช้วิธีประเมินที่สัมพันธ์กับสิ่งที่ต้องการให้ผู้เรียนเรียนรู้", h: "วิธีประเมินสัมพันธ์กับการเรียนรู้" },
  { t: "4.2 มีการตรวจสอบการเรียนรู้ระหว่างเรียน ไม่รอเฉพาะการสอบปลายหน่วยหรือปลายภาค", h: "ตรวจสอบระหว่างเรียน" },
  { t: "4.3 ผู้เรียนได้รับคำแนะนำหรือข้อมูลย้อนกลับเพื่อปรับปรุงตนเอง", h: "ข้อมูลย้อนกลับผู้เรียน" },
  { t: "4.4 ครูนำผลการประเมินไปปรับการสอนหรือช่วยเหลือผู้เรียน", h: "นำผลประเมินปรับการสอน" }
];
const D5 = [
  { t: "5.1 ผู้เรียนสามารถอธิบายหรือแสดงความรู้ตามเรื่องที่เรียน", h: "อธิบาย/แสดงความรู้" },
  { t: "5.2 ผู้เรียนสามารถนำความรู้หรือทักษะไปใช้ในภาระงานหรือสถานการณ์ที่เหมาะสม", h: "นำความรู้ไปใช้" },
  { t: "5.3 โรงเรียนสามารถระบุผู้เรียนที่ต้องได้รับการช่วยเหลือเพิ่มเติมได้", h: "ระบุผู้เรียนที่ต้องช่วยเหลือ" },
  { t: "5.4 มีหลักฐานแสดงความก้าวหน้าหรือพัฒนาการของผู้เรียน", h: "หลักฐานพัฒนาการผู้เรียน" }
];
const D6 = [
  { t: "6.1 โรงเรียนกำหนดโครงสร้างและเวลาเรียนของส่วนสามัญและศาสนาอิสลามอย่างชัดเจน", h: "โครงสร้าง/เวลาเรียนสองส่วน" },
  { t: "6.2 การจัดตารางเรียนคำนึงถึงภาระ เวลา และความเหมาะสมของผู้เรียน", h: "ตารางเรียนเหมาะสม" },
  { t: "6.3 ครูฝ่ายสามัญและครูฝ่ายศาสนามีการประสานหรือแลกเปลี่ยนข้อมูลเกี่ยวกับผู้เรียน", h: "ประสานข้อมูลผู้เรียน" },
  { t: "6.4 โรงเรียนมีระบบติดตามคุณภาพผู้เรียนที่ครอบคลุมทั้งการเรียนสามัญและศาสนา", h: "ติดตามคุณภาพสองส่วน" }
];
const D7 = [
  { t: "7.1 การจัดการเรียนรู้เปิดโอกาสให้ผู้เรียนเชื่อมโยงความรู้กับคุณธรรมและการดำเนินชีวิต", h: "เชื่อมโยงความรู้กับคุณธรรม" },
  { t: "7.2 มีการเชื่อมโยงสาระหรือประเด็นจากการเรียนสามัญกับหลักศาสนาในเรื่องที่เหมาะสม", h: "เชื่อมโยงสาระกับหลักศาสนา" },
  { t: "7.3 การพัฒนาผู้เรียนครอบคลุมทั้งความรู้ ทักษะ คุณธรรม ความรับผิดชอบ และการอยู่ร่วมกับผู้อื่น", h: "พัฒนาผู้เรียนรอบด้าน" },
  { t: "7.4 มีกิจกรรมหรือประสบการณ์ที่ช่วยให้ผู้เรียนนำความรู้และหลักคุณธรรมไปใช้จริง", h: "นำความรู้และคุณธรรมไปใช้" }
];
const PART1_GROUPS = [
  { group: "ด้านที่ 1 การบริหารและระบบคุณภาพ", items: D1 },
  { group: "ด้านที่ 2 การนำหลักสูตรไปใช้", items: D2 },
  { group: "ด้านที่ 3 การจัดการเรียนรู้", items: D3 },
  { group: "ด้านที่ 4 การวัดและประเมินผล", items: D4 },
  { group: "ด้านที่ 5 ผลที่เกิดขึ้นกับผู้เรียน", items: D5 }
];
const ALL_PART1 = [].concat(D1, D2, D3, D4, D5).map((x, i) => ({ ...x, n: i + 1 }));
const ALL_PART2 = [].concat(D6, D7).map((x, i) => ({ ...x, n: i + 23 }));
const NUMBERED_PART1_GROUPS = [
  { group: PART1_GROUPS[0].group, items: ALL_PART1.slice(0, 4) },
  { group: PART1_GROUPS[1].group, items: ALL_PART1.slice(4, 8) },
  { group: PART1_GROUPS[2].group, items: ALL_PART1.slice(8, 14) },
  { group: PART1_GROUPS[3].group, items: ALL_PART1.slice(14, 18) },
  { group: PART1_GROUPS[4].group, items: ALL_PART1.slice(18, 22) }
];
const CLASS3_ITEMS = [
  { t: "ผู้เรียนเข้าใจจุดประสงค์และเป้าหมายของการเรียนรู้", h: "เข้าใจเป้าหมายการเรียนรู้" },
  { t: "ผู้เรียนมีส่วนร่วมในกิจกรรมการเรียนรู้อย่างทั่วถึง", h: "ผู้เรียนมีส่วนร่วมทั่วถึง" },
  { t: "ผู้เรียนได้คิด ลงมือปฏิบัติ และสื่อสารสิ่งที่เรียนรู้", h: "คิด/ลงมือ/สื่อสาร" },
  { t: "กิจกรรมการเรียนรู้สอดคล้องกับบทเรียนและธรรมชาติรายวิชา", h: "กิจกรรมตรงบทเรียน" },
  { t: "ครูตรวจสอบ/สังเกตความเข้าใจผู้เรียนและให้ข้อมูลย้อนกลับ", h: "ตรวจสอบความเข้าใจ/ข้อมูลย้อนกลับ" },
  { t: "มีหลักฐานหรือร่องรอยการเรียนรู้ของผู้เรียนชัดเจน", h: "หลักฐานการเรียนรู้" },
  { t: "ครูใช้คำถามกระตุ้นการคิดและการมีส่วนร่วมของผู้เรียน", h: "คำถามกระตุ้นการคิด" },
  { t: "ครูจัดการชั้นเรียน บรรยากาศ และเวลาได้เหมาะสม", h: "การจัดการชั้นเรียน" }
];
const CHECK4_ITEMS = [
  { t: "สุ่มตรวจการอ่านออกเขียนได้ของผู้เรียนตามช่วงชั้น", h: "การอ่านออกเขียนได้" },
  { t: "สุ่มตรวจการคิดคำนวณและทักษะทางคณิตศาสตร์", h: "การคิดคำนวณ" },
  { t: "สุ่มตรวจทักษะการคิดวิเคราะห์/การแก้ปัญหา/การสื่อสาร", h: "ทักษะการคิด/การสื่อสาร" },
  { t: "สุ่มตรวจคุณลักษณะและพฤติกรรมที่พึงประสงค์", h: "คุณลักษณะที่พึงประสงค์" }
];
const SUPPORT_OPTIONS = [
  "การนิเทศภายในสถานศึกษา", "การพัฒนาครูโดยใช้วิจัยเป็นฐาน", "การอบรมเชิงปฏิบัติการจัดการเรียนรู้เชิงรุก",
  "การพัฒนาสื่อและนวัตกรรมการเรียนรู้", "เครื่องมือวัดและประเมินผลผู้เรียน", "การจัดทำหลักสูตรสถานศึกษา/หลักสูตรท้องถิ่น",
  "การบริหารจัดการชั้นเรียน", "เทคโนโลยีดิจิทัลเพื่อการเรียนรู้", "การสร้างเครือข่ายความร่วมมือระหว่างสถานศึกษา",
  "การนิเทศโดยใช้พี่เลี้ยง (Mentoring)", "การพัฒนาคุณธรรมจริยธรรมและอัตลักษณ์", "การสนับสนุนงบประมาณ/วัสดุอุปกรณ์"
];
const ROUNDS = [
  { v: "รอบที่ 1 (ภาคเรียนที่ 1)", note: "สำรวจสภาพปัจจุบัน กำหนดประเด็นพัฒนา / ตรวจเยี่ยมชั้นเรียน" },
  { v: "รอบที่ 2 (ภาคเรียนที่ 2)", note: "ติดตามผลการเปลี่ยนแปลงจากข้อตกลงครั้งก่อน" },
  { v: "รอบที่ 3 (เพิ่มเติม)", note: "ระบุรายละเอียดรอบการนิเทศเพิ่มเติม" }
];
const SUMMARY_Q = [
  "ประเด็นที่เห็นจุดแข็ง/สิ่งที่ทำได้ดีที่สุด คืออะไร",
  "ประเด็นที่ต้องเร่งพัฒนา/เป็นข้อกังวลหลัก คืออะไร",
  "การสนับสนุนที่สถานศึกษาต้องการมากที่สุด คืออะไร",
  "ข้อตกลงร่วมที่จะดำเนินต่อไปจนถึงการนิเทศครั้งหน้า คืออะไร",
  "ข้อเสนอแนะอื่น ๆ ต่อคณะนิเทศหรือหน่วยงานของท่าน"
];

// -------------------------------------------------------------
// Utility
// -------------------------------------------------------------
const $ = s => document.querySelector(s);
const el = id => document.getElementById(id);
function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function toast(msg, ok) {
  const t = $("#toast");
  if (!t) return;
  t.textContent = msg.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "");
  t.className = "toast show " + (ok ? "ok" : "err");
  clearTimeout(t._tm);
  t._tm = setTimeout(() => t.className = "toast", 3200);
}
function getLevel(pct) {
  if (pct >= 80) return "ดีมาก";
  if (pct >= 60) return "ดี";
  if (pct >= 40) return "พอใช้";
  return "ต้องปรับปรุง";
}
function getColor(pct) {
  if (pct >= 80) return "#0f766e";
  if (pct >= 60) return "#2563eb";
  if (pct >= 40) return "#d97706";
  return "#dc2626";
}

const API_STATUS_TITLES = {
  getSchoolList: 'กำลังเรียกใช้ข้อมูล',
  getSchoolData: 'กำลังเรียกใช้ข้อมูล',
  getSchoolEvaluations: 'กำลังเรียกใช้ข้อมูล',
  getAreaEvaluations: 'กำลังเรียกใช้ข้อมูล',
  getStatsSchool: 'กำลังเรียกใช้ข้อมูล',
  getStatsPublic: 'กำลังเรียกใช้ข้อมูล',
  getSchoolListPublic: 'กำลังเรียกใช้ข้อมูล',
  getUploads: 'กำลังเรียกใช้ข้อมูล',
  getUsers: 'กำลังเรียกใช้ข้อมูล',
  saveSchoolEvaluation: 'กำลังบันทึกข้อมูล',
  saveAreaEvaluation: 'กำลังบันทึกข้อมูล',
  saveSchoolPin: 'กำลังบันทึกข้อมูล',
  setUserStatus: 'กำลังบันทึกข้อมูล',
  getUploadFile: 'กำลังเปิดเอกสาร',
  uploadFile: 'กำลังอัปโหลดเอกสาร',
  deleteUpload: 'กำลังบันทึกข้อมูล',
  deleteSchoolEvaluation: 'กำลังบันทึกข้อมูล'
};

function openApiStatus(action) {
  const title = API_STATUS_TITLES[action];
  if (!title || !window.Swal || Swal.isVisible()) return false;
  Swal.fire({
    title,
    text: 'กรุณารอสักครู่',
    allowOutsideClick: false,
    allowEscapeKey: false,
    showConfirmButton: false,
    didOpen: () => Swal.showLoading()
  });
  return true;
}

// --- ยืนยันรหัสผ่านซ้ำเมื่อ session หมดอายุ (ไม่ล้างข้อมูลในแบบฟอร์ม) ---
let REAUTH_PROMISE = null;
function reauthenticate() {
  if (!REAUTH_PROMISE) REAUTH_PROMISE = askPasswordAgain().finally(() => { REAUTH_PROMISE = null; });
  return REAUTH_PROMISE;
}
async function askPasswordAgain() {
  if (!CURRENT_USER || !window.Swal) return false;
  const username = CURRENT_USER.username;
  const result = await Swal.fire({
    title: 'ยืนยันตัวตนอีกครั้ง',
    text: 'หมดเวลาเข้าสู่ระบบ ข้อมูลที่กรอกยังอยู่ครบ',
    input: 'password', inputLabel: 'รหัสผ่านของ ' + username, inputAttributes: { autocomplete: 'current-password' },
    showCancelButton: true, confirmButtonText: 'ยืนยัน', cancelButtonText: 'ยกเลิก',
    allowOutsideClick: false, showLoaderOnConfirm: true,
    preConfirm: async password => {
      const r = password ? await post('login', { username, password }) : null;
      if (r && r.success) return r.userData;
      Swal.showValidationMessage(esc((r && r.message) || 'กรุณากรอกรหัสผ่าน'));
      return false;
    }
  });
  if (!result.isConfirmed || !result.value || !CURRENT_USER || CURRENT_USER.username !== username) return false;
  CURRENT_USER = result.value;
  return true;
}

// --- Network retry (3 ครั้ง + exponential backoff) ---
async function post(action, payload, retries = 3) {
  const res = await sendRequest(action, payload, retries);
  const canRetry = res && res.code === 'AUTH_REQUIRED' && CURRENT_USER && action !== 'login' && action !== 'logout';
  if (canRetry && await reauthenticate()) return sendRequest(action, payload, retries);
  return res;
}
async function sendRequest(action, payload, retries) {
  const token = CURRENT_USER ? CURRENT_USER.sessionToken : undefined;
  const statusOpened = openApiStatus(action);
  for (let i = 0; i < retries; i++) {
    try {
      const r = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action, payload, token })
      });
      const result = await r.json();
      if (statusOpened && window.Swal) Swal.close();
      return result;
    } catch (e) {
      if (i === retries - 1) {
        if (statusOpened && window.Swal) Swal.close();
        return { success: false, message: "เชื่อมต่อระบบล้มเหลว โปรดตรวจอินเทอร์เน็ตแล้วลองใหม่ (" + e.message + ")" };
      }
      await new Promise(r => setTimeout(r, 1000 * Math.pow(2, i)));
    }
  }
}

// --- Image compression (canvas resize + quality 0.7) ---
function compressImage(file, maxW = 1600, quality = 0.7) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/') || file.size < 500 * 1024) { resolve(file); return; }
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let w = img.width, h = img.height;
      if (w > maxW) { h = Math.round(h * maxW / w); w = maxW; }
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      c.toBlob(b => {
        if (b && b.size < file.size) resolve(new File([b], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' }));
        else resolve(file);
      }, 'image/jpeg', quality);
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
    img.src = url;
  });
}

// -------------------------------------------------------------
// สถานะแอป
// -------------------------------------------------------------
let CURRENT_USER = null;
let SCHOOLS = [];
let SELECTED = null;        // ข้อมูลโรงเรียนที่เลือก (จาก getSchoolData)
let INSPECTION_MODE = 'general';
let INSPECTION_SCHOOL_PENDING = '';
let SELECTED_COORDS = '';
const PIN_MAPS = new Map();
let TABS = [];              // พาเนลแท็บที่ build ไว้
let scrollItems = [];
let sidebarTouched = false;
let AUTO_SAVE_KEY = 'opec_autosave';
let AUTO_SAVE_INTERVAL = null;
let LAST_SAVE_HASH = '';

// --- Auto-save to localStorage ---
function saveDraft() {
  if (!SELECTED || !CURRENT_USER) return;
  const hash = JSON.stringify(STATE).length + '' + Object.keys(STATE.answers).length;
  if (hash === LAST_SAVE_HASH) return;
  LAST_SAVE_HASH = hash;
  const draft = {
    schoolId: SELECTED.id,
    username: CURRENT_USER.username,
    timestamp: new Date().toISOString(),
    state: STATE
  };
  try { localStorage.setItem(AUTO_SAVE_KEY, JSON.stringify(draft)); } catch(e) {}
}
function loadDraft(schoolId) {
  try {
    const raw = localStorage.getItem(AUTO_SAVE_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw);
    if (d.schoolId === schoolId) return d;
  } catch(e) {}
  return null;
}
function clearDraft() {
  try { localStorage.removeItem(AUTO_SAVE_KEY); } catch(e) {}
}
function startAutoSave() {
  if (AUTO_SAVE_INTERVAL) clearInterval(AUTO_SAVE_INTERVAL);
  AUTO_SAVE_INTERVAL = setInterval(saveDraft, 30000);
}
function restoreDraftIfAny() {
  if (!SELECTED) return;
  const draft = loadDraft(SELECTED.id);
  if (!draft || !draft.state) return;
  if (!confirm('พบข้อมูลร่างล่าสุดจาก ' + new Date(draft.timestamp).toLocaleString('th') + '\nต้องการกู้คืนข้อมูลหรือไม่?')) { clearDraft(); return; }
  const s = draft.state;
  STATE.answers = s.answers || {};
  STATE.notes = s.notes || {};
  STATE.multibasic = s.multibasic || {};
  STATE.multiVals = s.multiVals || {};
  STATE.basic = s.basic || {};
  STATE.evalMeta = { formType: (s.evalMeta && s.evalMeta.formType) || ROUNDS[0].v, round: (s.evalMeta && s.evalMeta.round) || '', roundOther: (s.evalMeta && s.evalMeta.roundOther) || '' };
  const ft = STATE.evalMeta.formType;
  document.querySelectorAll(`input[name=formType][value="${esc(ft)}"]`).forEach(x => x.checked = true);
  applyAnswersToDom();
  updateScoreBar();
  if (typeof markFormDirty === 'function') markFormDirty();
  toast('กู้คืนข้อมูลร่างเรียบร้อย', true);
}

const SC0 = { label: '0', hint: 'ต้องได้รับการช่วยเหลือ', cls: 'sc0' };
const SC1 = { label: '1', hint: 'กำลังพัฒนา', cls: 'sc1' };
const SC2 = { label: '2', hint: 'ทำได้ชัดเจน', cls: 'sc2' };
const SNA = { label: 'N/A', hint: 'ไม่เกี่ยวข้อง', cls: 'scna' };
const ALL_SC = [SC0, SC1, SC2, SNA];

// ============================================================
// เข้าสู่ระบบ / สมัครสมาชิก
// ============================================================
const REMEMBER_KEY = "opec_login";

let CAPTCHA_A = 0, CAPTCHA_B = 0, CAPTCHA_OP = '+';
let LOGIN_SCHOOL_ID = '';
let LOGIN_INSPECTION_MODE = 'general';
let LOGIN_BUSY = false;

function genCaptcha() {
  CAPTCHA_A = Math.floor(Math.random() * 20) + 1;
  CAPTCHA_B = Math.floor(Math.random() * 20) + 1;
  CAPTCHA_OP = Math.random() < 0.5 ? '+' : '-';
  if (CAPTCHA_OP === '-' && CAPTCHA_A < CAPTCHA_B) { const t = CAPTCHA_A; CAPTCHA_A = CAPTCHA_B; CAPTCHA_B = t; }
}
function captchaAnswer() { return CAPTCHA_OP === '+' ? CAPTCHA_A + CAPTCHA_B : CAPTCHA_A - CAPTCHA_B; }
function checkCaptcha() {
  const v = parseInt($('#captchaAns').value, 10);
  return v === captchaAnswer();
}

function showLogin() {
  destroyPinMaps();
  LOGIN_SCHOOL_ID = '';
  LOGIN_INSPECTION_MODE = 'general';
  LOGIN_BUSY = false;
  const app = $('#app');
  app.innerHTML = `
  <div class="landing">
    <div class="container">
      <div class="brand">
        <div class="logo">🏫</div>
        <h1>ระบบนิเทศออนไลน์ โรงเรียนเอกชน จ.นราธิวาส</h1>
        <p class="sub-title">รูปแบบการจัดการศึกษา มี 3 รูปแบบ<br>สามัญศึกษา · อิสลามควบคู่สามัญ · การศึกษาสงเคราะห์</p>
        <div class="org-line">
          <span class="org">สำนักงานจังหวัดนราธิวาส</span> |
          <span class="org">สำนักงานศึกษาธิการจังหวัดนราธิวาส</span> |
          <span class="org">สำนักงานการศึกษาเอกชนจังหวัดนราธิวาส</span>
        </div>
        <div class="highlight">
          <div class="hl-tag">✨โรงเรียนเอกชนยุคใหม่ ✨</div>
          <div class="hl-big">เข้าใจ เข้าถึง พัฒนาคุณภาพผู้เรียน</div>
        </div>
        <div class="version-badge">📱 รุ่นพร้อมใช้งานภาคสนาม (Mobile Optimized)</div>
      </div>

      <div class="card home-login-card auth-card">
        <h4 class="text-center mb-3" style="color:#065f46;margin-top:0;">เข้าสู่ระบบ</h4>
        <div id="loginMsg" class="auth-msg"></div>
        <div class="sec-h" style="margin-top:8px">เลือกรูปแบบการนิเทศ</div>
        <div class="dash-stats" style="grid-template-columns:1fr 1fr;gap:8px;margin:8px 0">
          <button type="button" class="dash-stat-card mode-disabled" id="loginModeFull" disabled aria-disabled="true" title="ปิดการใช้งานชั่วคราว"><div class="dash-stat-icon">📋</div><div class="dash-stat-label">นิเทศเต็มรูปแบบ</div><small>🔒 ปิดการใช้งานชั่วคราว</small></button>
          <button type="button" class="dash-stat-card" id="loginModeGeneral" onclick="loginPickInspectionMode('general')"><div class="dash-stat-icon">🧭</div><div class="dash-stat-label">นิเทศทั่วไป</div></button>
        </div>
        <div id="loginModeHint" class="hint">กรุณาเลือกรูปแบบการนิเทศ</div>
        <label>Username</label>
        <input type="text" id="username" class="form-control mb-3" autocomplete="username">
        <label>Password</label>
        <input type="password" id="password" class="form-control" autocomplete="current-password" onkeypress="if(event.key==='Enter')doLogin(event)">
        <div class="checkbox-row">
          <label><input type="checkbox" id="showPass" onchange="togglePw()"> แสดงรหัสผ่าน</label>
          <label><input type="checkbox" id="rememberPass"> จดจำรหัสผ่าน</label>
        </div>
        <label>เลือกสถานศึกษาที่จะนิเทศ <span class="small text-muted">(พิมพ์ค้นหาได้)</span></label>
        <div class="position-relative">
          <input type="text" id="lgSchoolSearch" class="form-control" placeholder="ชื่อโรงเรียน / รหัส / ตำบล / อำเภอ..."
                 autocomplete="off" oninput="loginSchoolFilter(this.value)" onkeydown="loginSchoolKey(event)">
          <div id="lgSchoolSuggest" class="suggest-box d-none"></div>
        </div>
        <div id="lgSelInfo" class="info-box d-none">
          <b id="lgSelName"></b><br><span id="lgSelDetail" class="small text-muted"></span>
        </div>
        <button class="btn btn-primary w-100 mt-3" id="loginBtn" onclick="doLogin(event)">เข้าสู่ระบบ</button>
        <p class="text-center mt-3 mb-0 small">ยังไม่มีบัญชี? <a href="javascript:void(0)" class="login-link" onclick="showRegister()">สมัครสมาชิก</a></p>
      </div>

      <div class="card home-docs-card">
        <div class="card-title"><h4>📚 ดาวน์โหลดแผนและเครื่องมือนิเทศ</h4><span class="badge">PDF</span></div>
        <div class="doc-list">
          <a class="doc-item" href="https://drive.google.com/file/d/1gVkRj1wq8TjmxEZfq7cLJ035yUggpMaQ/view?usp=sharing" target="_blank" rel="noopener noreferrer">
            <span class="doc-icon" aria-hidden="true">🏫</span>
            <span class="doc-text"><b>โรงเรียนเอกชน</b></span>
          </a>
          <a class="doc-item" href="https://drive.google.com/file/d/1nuGVzZshKssSgGjSSEkkWkDU8FVSkwTP/view?usp=sharing" target="_blank" rel="noopener noreferrer">
            <span class="doc-icon" aria-hidden="true">🕌</span>
            <span class="doc-text"><b>ปอเนาะ</b></span>
          </a>
          <a class="doc-item" href="https://drive.google.com/file/d/1qm2s3AO5r7A2h7HKuUnB_QmI5tKuTJVC/view?usp=sharing" target="_blank" rel="noopener noreferrer">
            <span class="doc-icon" aria-hidden="true">📖</span>
            <span class="doc-text"><b>ตาดีกา</b></span>
          </a>
        </div>
      </div>

      <div class="card home-stats-card">
        <div class="card-title"><h4>📊 สถิติระบบนิเทศออนไลน์</h4><span class="badge">อัปเดตอัตโนมัติ</span></div>
        <div class="stat-grid">
          <div class="stat-card"><div class="lbl">🏫 สถานศึกษา</div><div class="val" id="st_schools">—</div></div>
           <div class="stat-card"><div class="lbl">📚 แบบสอนสามัญ</div><div class="val" id="st_common">—</div></div>
          <div class="stat-card"><div class="lbl">🕌 สามัญควบคู่ศาสนา</div><div class="val" id="st_commonRel">—</div></div>
          <div class="stat-card"><div class="lbl">🤲 การศึกษาสงเคราะห์</div><div class="val" id="st_welfare">—</div></div>
          <div class="stat-card"><div class="lbl">📝 ครั้งที่นิเทศ</div><div class="val" id="st_eval">—</div></div>
          <div class="stat-card"><div class="lbl">👨‍🏫 ครู/บุคลากร</div><div class="val" id="st_staff">—</div></div>
          <div class="stat-card"><div class="lbl">🎒 นักเรียน</div><div class="val" id="st_students">—</div></div>
        </div>
        <h5>🕒 การนิเทศครั้งล่าสุด (TOP 10)</h5>
        <div class="table-wrap">
          <table class="latest-table">
            <thead><tr><th>#</th><th>🏫 สถานศึกษา</th><th>📅 วันที่</th><th>💯 ร้อยละ</th><th>🏅 ระดับ</th></tr></thead>
            <tbody id="latestEvalBody"><tr><td colspan="5" class="text-center text-muted">กำลังโหลด...</td></tr></tbody>
          </table>
        </div>
      </div>

      <div class="card home-directory-card">
        <div class="card-title"><h4>🏫 ทำเนียบสถานศึกษาเอกชน</h4><span class="badge" id="dirCount">0 รายการ</span></div>
        <label>🔍 ค้นหาโรงเรียน <span class="small text-muted">(กรองข้อมูลแบบทันที)</span></label>
        <input type="text" id="dirSearch" class="form-control" placeholder="พิมพ์ รหัส / ชื่อโรงเรียน / ที่อยู่ / ตำบล / อำเภอ..." autocomplete="off" oninput="renderDir()">
        <div class="table-wrap mt-2">
          <table class="addr-table">
            <thead><tr><th scope="col"><span aria-hidden="true">🏫</span> รหัส / ชื่อสถานศึกษา</th><th scope="col">ที่อยู่</th><th scope="col">อำเภอ</th><th scope="col">ตำบล</th><th scope="col">โทรศัพท์</th><th scope="col"><span class="dir-count-heading"><span aria-hidden="true">👨‍🏫</span> บุคลากร</span><span class="dir-count-heading"><span aria-hidden="true">🎒</span> ผู้เรียน</span></th></tr></thead>
            <tbody id="dirBody"><tr><td colspan="6" class="text-center text-muted">กำลังโหลด...</td></tr></tbody>
          </table>
        </div>
      </div>

      <div class="app-footer">
        ระบบนิเทศออนไลน์สำหรับสถานศึกษาเอกชนในระบบ จังหวัดนราธิวาส<br>
        <span class="org">สำนักงานการศึกษาเอกชนจังหวัดนราธิวาส</span>
      </div>
    </div>
  </div>
  <div id="toast" class="toast"></div>`;
  restoreSavedLogin();
  loadLoginData();
  initLoginSuggestClose();
  loginPickInspectionMode('general');
}

let LOGIN_SCHOOLS = [];
function numbered(n) { const v = Number(n) || 0; return v ? v.toLocaleString() : '0'; }
function levelCls(l) { return ({ 'ดีมาก': 'lv-green', 'ดี': 'lv-blue', 'พอใช้': 'lv-amber' })[l] || 'lv-red'; }
function hideLoginSuggest() { const b = $('#lgSchoolSuggest'); if (b) b.classList.add('d-none'); }
function loginSchoolKey(e) { if (e.key === 'Escape') hideLoginSuggest(); }
function initLoginSuggestClose() {
  document.addEventListener('click', function(e) {
    const box = $('#lgSchoolSuggest');
    const inp = $('#lgSchoolSearch');
    if (box && !box.classList.contains('d-none') && inp && !box.contains(e.target) && e.target !== inp) {
      hideLoginSuggest();
    }
  });
  const inp = $('#lgSchoolSearch');
  if (inp) {
    inp.addEventListener('blur', function() { setTimeout(hideLoginSuggest, 200); });
    inp.addEventListener('focus', function() { if (this.value.trim()) loginSchoolFilter(this.value); });
  }
}
function loginSchoolFilter(q) {
  const kw = (q || '').toLowerCase().trim();
  const list = LOGIN_SCHOOLS.filter(s =>
    !kw || (s.name || '').toLowerCase().includes(kw) ||
    String(s.id || '').includes(kw) ||
    (s.dist || '').toLowerCase().includes(kw) ||
    (s.subdist || '').toLowerCase().includes(kw) ||
    (s.form || '').toLowerCase().includes(kw)).slice(0, 30);
  const box = $('#lgSchoolSuggest');
  if (!box) return;
  if (!list.length) { box.classList.add('d-none'); return; }
  box.classList.remove('d-none');
  box.innerHTML = list.map(s => `
    <button type="button" class="suggest-item ${s.id === LOGIN_SCHOOL_ID ? 'active' : ''}" onclick="loginPickSchool('${esc(s.id)}')">
      <span class="oppts">${esc(s.name)} <small>(${esc(s.id)})</small></span>
      <small>${esc(s.form || '')} · ${esc(s.dist || '')} ${esc(s.subdist || '')}</small>
    </button>`).join('');
}
function loginPickSchool(id) {
  LOGIN_SCHOOL_ID = id;
  const s = LOGIN_SCHOOLS.find(x => x.id === id);
  hideLoginSuggest();
  const info = $('#lgSelInfo'); if (info) info.classList.remove('d-none');
  const n = $('#lgSelName'); if (n) n.textContent = s ? s.name : id;
  const d = $('#lgSelDetail'); if (d) d.textContent = s ? (s.form + ' · ' + (s.dist || '') + ' ' + (s.subdist || '')) : '';
  const inp = $('#lgSchoolSearch'); if (inp) inp.value = s ? s.name : id;
  toast(s ? ('เลือก: ' + s.name) : 'เลือก: ' + id, true);
}
function loginPickInspectionMode(mode) {
  LOGIN_INSPECTION_MODE = 'general';
  const full = $('#loginModeFull');
  const general = $('#loginModeGeneral');
  if (full) full.classList.toggle('selected', LOGIN_INSPECTION_MODE === 'full');
  if (general) general.classList.toggle('selected', LOGIN_INSPECTION_MODE === 'general');
  const hint = $('#loginModeHint');
  if (hint) hint.textContent = 'เลือกนิเทศทั่วไป: บันทึกเฉพาะแบบนิเทศทั่วไประดับพื้นที่';
}
function inspectionModeText(mode) {
  return 'นิเทศทั่วไป';
}
function renderDir() {
  const body = $('#dirBody');
  if (!body) return;
  const kw = (($('#dirSearch') || {}).value || '').toLowerCase().trim();
  const list = LOGIN_SCHOOLS.filter(s =>
    !kw || String(s.id || '').includes(kw) ||
    (s.name || '').toLowerCase().includes(kw) ||
    (s.address || '').toLowerCase().includes(kw) ||
    (s.dist || '').toLowerCase().includes(kw) ||
    (s.subdist || '').toLowerCase().includes(kw) ||
    (s.form || '').toLowerCase().includes(kw));
  const c = $('#dirCount'); if (c) c.textContent = list.length + ' รายการ';
  if (!list.length) { body.innerHTML = `<tr><td colspan="6" class="text-center text-muted">ไม่พบสถานศึกษา</td></tr>`; return; }
  body.innerHTML = list.map(s => `
    <tr>
      <td><div class="dir-school"><span class="dir-school-icon" aria-hidden="true">🏫</span><div><b class="oppts">${esc(s.name)}</b><small class="dir-school-code">รหัส ${esc(s.id)}</small><small class="text-muted">${esc(s.form || '')}</small></div></div></td>
      <td data-label="ที่อยู่">${esc(s.address || '-')}</td>
      <td data-label="อำเภอ">${esc(s.dist || '-')}</td>
      <td data-label="ตำบล">${esc(s.subdist || '-')}</td>
      <td data-label="โทรศัพท์">${esc(s.phone || '-')}</td>
      <td><div class="dir-counts"><span class="dir-count dir-staff"><span aria-hidden="true">👨‍🏫</span><span class="dir-count-label">บุคลากร </span><b>${numbered(s.staff)}</b></span><span class="dir-count dir-students"><span aria-hidden="true">🎒</span><span class="dir-count-label">ผู้เรียน </span><b>${numbered(s.students)}</b></span></div></td>
    </tr>`).join('');
}
async function loadLoginData() {
  const st = await post('getStatsPublic');
  if (st && st.success && st.data) {
    const d = st.data;
    const set = (id, v) => { const e = el(id); if (e) e.textContent = v; };
    set('st_schools', numbered(d.totalSchools));
    set('st_common', numbered(d.typeCount && d.typeCount['แบบสอนสามัญ']));
    set('st_commonRel', numbered(d.typeCount && d.typeCount['แบบสอนสามัญควบคู่ศาสนาอิสลาม']));
    set('st_welfare', numbered(d.typeCount && d.typeCount['การศึกษาสงเคราะห์']));
    set('st_eval', numbered(d.totalEval));
    set('st_staff', numbered(d.staff));
    set('st_students', numbered(d.students));
    const lb = $('#latestEvalBody');
    if (lb) {
      const rows = Array.isArray(d.latest) ? d.latest : [];
      lb.innerHTML = rows.length ? rows.map((x, i) => `
        <tr>
          <td>${i + 1}</td>
          <td><b class="oppts">${esc(x.name || '')}</b><br><small class="text-muted">${esc(x.form || '')}</small></td>
          <td>${esc(x.timestamp || '-')}</td>
          <td>${x.pct === '' || x.pct == null ? '-' : x.pct}</td>
          <td><span class="lv ${levelCls(x.level)}">${esc(x.level || '-')}</span></td>
        </tr>`).join('') : `<tr><td colspan="5" class="text-center text-muted">ยังไม่มีข้อมูลการนิเทศ</td></tr>`;
    }
  }
  const r = await post('getSchoolListPublic');
  if (r && r.success && r.data) {
    LOGIN_SCHOOLS = r.data.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    renderDir();
  } else {
    const body = $('#dirBody');
    if (body) body.innerHTML = `<tr><td colspan="6" class="text-center text-muted">${esc((r || {}).message || 'ไม่สามารถโหลดรายชื่อได้')}</td></tr>`;
  }
}

function restoreSavedLogin() {
  try {
    const s = JSON.parse(localStorage.getItem(REMEMBER_KEY) || 'null');
    if (s && s.u) { $('#username').value = s.u; try { $('#password').value = s.p ? decodeURIComponent(escape(atob(s.p))) : ''; } catch(e) { $('#password').value = ''; } $('#rememberPass').checked = true; }
  } catch (e) {}
}

function togglePw() {
  const p = $('#password');
  if (!p) return;
  const isShow = $('#showPass') ? $('#showPass').checked : false;
  p.type = isShow ? 'text' : 'password';
}

function regRefreshCaptcha() {
  genCaptcha();
  const q = $('#regCaptchaQ');
  if (q) q.textContent = `${CAPTCHA_A} ${CAPTCHA_OP} ${CAPTCHA_B} = ?`;
  const i = $('#captchaAns');
  if (i) i.value = '';
}

function showRegister() {
  genCaptcha();
  const app = $('#app');
  app.innerHTML = `
  <div class="landing">
    <div class="container">
      <div class="card auth-card">
        <div class="brand" style="margin:0 0 6px;">
          <div class="logo" style="width:64px;height:64px;font-size:1.8rem;border-radius:20px;">🏫</div>
          <h1>สมัครสมาชิก</h1>
          <p class="sub-title">ระบบนิเทศออนไลน์ โรงเรียนเอกชน จ.นราธิวาส</p>
        </div>
        <div id="regMsg" class="auth-msg"></div>
        <label>ชื่อ-นามสกุล</label>
        <input type="text" id="rName" class="form-control mb-3">
        <label>เบอร์โทรศัพท์</label>
        <input type="tel" id="rTel" class="form-control mb-3">
        <label>Username</label>
        <input type="text" id="rUser" class="form-control mb-3">
        <label>Password</label>
        <input type="password" id="rPass" class="form-control">
        <label>ยืนยันตัวตน (กันสแปม)</label>
        <div class="captcha-row">
          <span id="regCaptchaQ" class="captcha-q">${CAPTCHA_A} ${CAPTCHA_OP} ${CAPTCHA_B} = ?</span>
          <input type="text" id="captchaAns" class="form-control" placeholder="กรอกคำตอบ" autocomplete="off" inputmode="numeric">
          <button type="button" class="captcha-refresh" onclick="regRefreshCaptcha()" title="เปลี่ยนคำถาม">🔄</button>
        </div>
        <button class="btn btn-primary w-100 mt-3" onclick="doRegister(event)">สมัครสมาชิก</button>
        <p class="text-center mt-3 mb-0 small">มีบัญชีแล้ว? <a href="javascript:void(0)" class="login-link" onclick="showLogin()">กลับไปเข้าสู่ระบบ</a></p>
      </div>
    </div>
  </div>
  <div id="toast" class="toast"></div>`;
}

async function doLogin(e) {
  if (e) e.preventDefault();
  if (LOGIN_BUSY) return false;
  const u = $('#username').value.trim();
  const p = $('#password').value;
  const msg = $('#loginMsg');
  const btn = $('#loginBtn');
  const alertLogin = (options) => window.Swal ? Swal.fire(options) : Promise.resolve();
  if (!u || !p) {
    msg.className = 'auth-msg err';
    msg.textContent = 'กรุณากรอก Username และ Password';
    await alertLogin({ icon: 'warning', title: 'ข้อมูลไม่ครบถ้วน', text: 'กรุณากรอก Username และ Password', confirmButtonText: 'ตกลง' });
    return false;
  }
  if (!LOGIN_INSPECTION_MODE) {
    await alertLogin({ icon: 'warning', title: 'กรุณาเลือกรูปแบบการนิเทศ', text: 'เลือกระหว่างนิเทศเต็มรูปแบบหรือนิเทศทั่วไปก่อนเข้าสู่ระบบ', confirmButtonText: 'ตกลง' });
    return false;
  }
  LOGIN_BUSY = true;
  if (btn) { btn.disabled = true; btn.textContent = 'กำลังเข้าสู่ระบบ...'; }
  msg.className = 'auth-msg err';
  msg.textContent = 'กำลังตรวจสอบข้อมูลและเรียกใช้ระบบ...';
  if (window.Swal) Swal.fire({ title: 'กำลังเข้าสู่ระบบ', text: 'กำลังตรวจสอบข้อมูล กรุณารอสักครู่', allowOutsideClick: false, allowEscapeKey: false, showConfirmButton: false, didOpen: () => Swal.showLoading() });
  const r = await post('login', { username: u, password: p });
  if (r && r.success) {
    CURRENT_USER = r.userData;
    INSPECTION_MODE = LOGIN_INSPECTION_MODE;
    if ($('#rememberPass') && $('#rememberPass').checked) {
      localStorage.setItem(REMEMBER_KEY, JSON.stringify({ u, p: btoa(unescape(encodeURIComponent(p))) }));
    } else {
      localStorage.removeItem(REMEMBER_KEY);
    }
    msg.className = 'auth-msg ok';
    msg.textContent = 'เข้าสู่ระบบสำเร็จ! กำลังโหลดระบบ...';
    await alertLogin({ icon: 'success', title: 'เข้าสู่ระบบสำเร็จ', text: 'กำลังโหลดระบบนิเทศออนไลน์', timer: 900, showConfirmButton: false, allowOutsideClick: false });
    if (LOGIN_SCHOOL_ID) {
      startDashWithSchool(LOGIN_SCHOOL_ID);
    } else {
      startDash();
    }
  } else {
    if (window.Swal) Swal.close();
    LOGIN_BUSY = false;
    if (btn) { btn.disabled = false; btn.textContent = 'เข้าสู่ระบบ'; }
    msg.className = 'auth-msg err';
    msg.textContent = (r && r.message) || 'เข้าสู่ระบบไม่สำเร็จ';
    await alertLogin({ icon: 'error', title: 'เข้าสู่ระบบไม่สำเร็จ', text: (r && r.message) || 'Username หรือ Password ไม่ถูกต้อง', confirmButtonText: 'ตกลง' });
  }
  return false;
}

async function doRegister(e) {
  if (e) e.preventDefault();
  if (!checkCaptcha()) {
    regRefreshCaptcha();
    const msg = $('#regMsg');
    msg.className = 'auth-msg err';
    msg.textContent = 'รหัสตรวจสอบไม่ถูกต้อง กรุณาลองใหม่';
    return false;
  }
  const msg = $('#regMsg');
  msg.className = 'auth-msg';
  msg.textContent = 'กำลังส่งข้อมูล...';
  const r = await post('register', {
    username: $('#rUser').value.trim(),
    password: $('#rPass').value,
    fname: $('#rName').value.trim(),
    tel: $('#rTel').value.trim()
  });
  msg.className = r && r.success ? 'auth-msg ok' : 'auth-msg err';
  msg.textContent = (r && r.message) || '';
  if (r && r.success) regRefreshCaptcha();
  return false;
}

function logout() {
  if (typeof confirmDiscardChanges === 'function' && !confirmDiscardChanges()) return;
  if (CURRENT_USER && CURRENT_USER.sessionToken) post('logout', {}, 1);
  CURRENT_USER = null;
  INSPECTION_MODE = '';
  INSPECTION_SCHOOL_PENDING = '';
  SCHOOLS = []; SELECTED = null; STATE = { answers: {}, notes: {}, multibasic: {}, multiVals: {}, basic: {}, evalMeta: { formType: ROUNDS[0].v, round: "" } };
  if (typeof setFormClean === 'function') setFormClean();
  if (AUTO_SAVE_INTERVAL) clearInterval(AUTO_SAVE_INTERVAL);
  localStorage.removeItem(REMEMBER_KEY);
  clearDraft();
  showLogin();
}

// ============================================================
// หน้าหลัก / Dashboard
// ============================================================
function sidebarSchoolPickerHtml() {
  return `<div id="sidebarSchoolPicker" class="side-school-picker">
    <label class="side-school-label" for="sidebarSchoolSearch">ค้นหาสถานศึกษา</label>
    <div class="side-school-search-row">
      <input type="search" id="sidebarSchoolSearch" placeholder="รหัส / ชื่อ / อำเภอ / ตำบล" autocomplete="off" aria-controls="sidebarSchoolResults" aria-describedby="sidebarSchoolCurrent" disabled>
      <button type="button" class="side-school-clear" aria-label="ล้างคำค้นสถานศึกษา" title="ล้างคำค้น" disabled>✕</button>
    </div>
    <div id="sidebarSchoolResults" class="side-school-results" hidden></div>
    <div id="sidebarSchoolCurrent" class="side-school-current" aria-live="polite">ยังไม่ได้เลือกสถานศึกษา</div>
    <input type="hidden" id="schoolSelect">
  </div>`;
}

function filterSidebarSchools(query) {
  const words = String(query || '').toLocaleLowerCase('th').trim().split(/\s+/).filter(Boolean);
  return SCHOOLS.filter(s => {
    const text = [s.id, s.name, s.dist, s.subdist, s.form].join(' ').toLocaleLowerCase('th');
    return words.every(word => text.includes(word));
  });
}

function syncSidebarSchoolPicker(id) {
  const school = SCHOOLS.find(s => String(s.id) === String(id || ''));
  const input = $('#sidebarSchoolSearch');
  const selected = $('#schoolSelect');
  const current = $('#sidebarSchoolCurrent');
  const results = $('#sidebarSchoolResults');
  if (input) input.value = school ? school.name : '';
  if (selected) selected.value = school ? school.id : '';
  if (current) current.textContent = school ? 'เลือกอยู่: ' + school.name + '\nรหัส ' + school.id : 'ยังไม่ได้เลือกสถานศึกษา';
  if (results) results.hidden = true;
}

function initSidebarSchoolPicker() {
  const host = $('#sidebarSchoolPicker');
  if (!host) return;
  const input = host.querySelector('#sidebarSchoolSearch');
  const results = host.querySelector('#sidebarSchoolResults');
  const clear = host.querySelector('.side-school-clear');
  const render = () => {
    const list = filterSidebarSchools(input.value);
    results.innerHTML = `<div class="side-school-count" role="status">${list.length ? 'พบ ' + list.length + ' สถานศึกษา' : 'ไม่พบสถานศึกษา ลองค้นหาด้วยคำอื่น'}</div>` + list.map(s => `
      <button type="button" class="side-school-option ${SELECTED && String(SELECTED.id) === String(s.id) ? 'selected' : ''}" data-school-id="${esc(s.id)}">
        <b>${esc(s.name)}</b><small>รหัส ${esc(s.id)}</small><small>${esc([s.dist, s.subdist].filter(Boolean).join(' · '))}</small>
      </button>`).join('');
    results.hidden = false;
  };
  input.oninput = render;
  input.onfocus = () => { input.select(); render(); };
  clear.onclick = () => { input.value = ''; input.focus(); render(); };
  host.onfocusout = e => {
    if (host.contains(e.relatedTarget)) return;
    // Allow touch browsers to deliver the result button's click before hiding it.
    setTimeout(() => { if (host.isConnected && !host.contains(document.activeElement)) results.hidden = true; }, 200);
  };
  host.onkeydown = e => {
    if (e.key === 'Escape') { e.preventDefault(); input.focus(); results.hidden = true; return; }
    if (!['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) return;
    if (e.target === input) {
      e.preventDefault();
      if (results.hidden) render();
      const buttons = results.querySelectorAll('button');
      if (e.key === 'Enter' && buttons.length === 1) buttons[0].click();
      else if (buttons.length) buttons[e.key === 'ArrowUp' ? buttons.length - 1 : 0].focus();
    } else if (e.key !== 'Enter' && e.target.matches('[data-school-id]')) {
      e.preventDefault();
      const buttons = Array.from(results.querySelectorAll('button'));
      const next = buttons.indexOf(e.target) + (e.key === 'ArrowDown' ? 1 : -1);
      if (next >= 0 && next < buttons.length) buttons[next].focus(); else input.focus();
    }
  };
  results.onclick = async e => {
    const button = e.target.closest('[data-school-id]');
    if (!button || host.dataset.loading === 'true') return;
    const id = button.dataset.schoolId;
    if (!INSPECTION_MODE) { startInspection(); toast('กรุณาเลือกรูปแบบการนิเทศก่อน', false); return; }
    if (SELECTED && String(SELECTED.id) === id && $('#basicPinCard')) {
      syncSidebarSchoolPicker(id);
      if ($('#sidebar')) $('#sidebar').classList.remove('open');
      return;
    }
    host.dataset.loading = 'true';
    input.disabled = true;
    clear.disabled = true;
    results.hidden = true;
    try {
      const loaded = await loadSchool(id);
      if (loaded && $('#sidebar')) $('#sidebar').classList.remove('open');
    } finally {
      host.dataset.loading = 'false';
      if (host.isConnected) {
        input.disabled = !SCHOOLS.length;
        clear.disabled = !SCHOOLS.length;
        syncSidebarSchoolPicker(SELECTED ? SELECTED.id : '');
      }
    }
  };
  input.disabled = !SCHOOLS.length;
  clear.disabled = !SCHOOLS.length;
  syncSidebarSchoolPicker(SELECTED ? SELECTED.id : '');
}

async function startDash() {
  destroyPinMaps();
  const app = $('#app');
  app.innerHTML = `
    <div class="topbar">
    <div style="display:flex;align-items:center;gap:8px">
      <button class="hamburger" onclick="toggleSidebar()" id="hamburgerBtn">☰</button>
      <div class="tb-brand">🏫 <b>${APP_NAME}</b></div>
    </div>
    <div class="tb-user">${esc(CURRENT_USER ? CURRENT_USER.fname : '')} <small class="role">${esc(CURRENT_USER ? CURRENT_USER.role : '')}</small><small class="role mode-role">${esc(inspectionModeText(INSPECTION_MODE))}</small>
      <button class="btn btn-mini" onclick="logout()">ออกจากระบบ</button>
    </div>
  </div>
  <div class="main">
    <aside class="side" id="sidebar">
      <div class="side-close"><button onclick="toggleSidebar()">✕ ปิด</button></div>
      <div class="side-card">
        <h4>เลือกสถานศึกษา</h4>
        ${sidebarSchoolPickerHtml()}
        <div id="pinCard"></div>
        <div class="side-actions">
          <button class="btn" id="saveFullBtn" onclick="saveResult()">💾 บันทึกผลการนิเทศ</button>
          <button class="btn btn-mini" id="cancelEditBtn" onclick="cancelEdit()" style="display:none;margin-top:6px">↩️ ยกเลิกการแก้ไข</button>
          <button class="btn btn-mini" id="inspectionNextBtn" onclick="nextInspectionSection()" style="margin-top:6px">ถัดไป</button>
          <button class="btn btn-mini" onclick="backToInspectionMode()" style="margin-top:6px">กลับหน้าแรก</button>
          <button class="btn" onclick="printReport()" style="margin-top:6px">🖨️ พิมพ์/Export PDF</button>
        </div>
      </div>
      <div class="nav">
        <button class="tb-nav tab-btn active" data-target="tab-1" onclick="switchTab('tab-1')">📁 ข้อมูลพื้นฐาน</button>
        <button class="tb-nav tab-btn" data-target="tab-2" onclick="switchTab('tab-2')">🏛️ บริหาร/ระบบคุณภาพ</button>
        <button class="tb-nav tab-btn" data-target="tab-3" onclick="switchTab('tab-3')">📚 หลักสูตร/จัดการเรียนรู้</button>
        <button class="tb-nav tab-btn" data-target="tab-4" onclick="switchTab('tab-4')">📊 วัดผล/ผลผู้เรียน</button>
        <button class="tb-nav tab-btn" data-target="tab-5" onclick="switchTab('tab-5')">🧐 ตรวจเยี่ยมชั้นเรียน</button>
        <button class="tb-nav tab-btn" data-target="tab-6" onclick="switchTab('tab-6')">🔧 สะท้อนผล/แผนพัฒนา</button>
        <button class="tb-nav tab-btn" data-target="tab-7" onclick="switchTab('tab-7')">✅ ติดตาม/สรุป</button>
        <button class="tb-nav tab-btn" data-target="tab-area" onclick="showAreaEvaluation()">🧭 นิเทศทั่วไประดับพื้นที่</button>
        <button class="tb-nav tab-btn" data-target="tab-files" onclick="showUploadsPanel()">📎 ไฟล์/หลักฐาน</button>
        <div class="nav-sep"></div>
        <button class="tb-nav tab-btn" data-target="tab-hist" onclick="showEvalHistory()">📜 ประวัติการนิเทศ</button>
        <button class="tb-nav tab-btn" data-target="tab-stats" onclick="showStatsPanel()">📊 สถิติระบบ</button>
        ${CURRENT_USER && CURRENT_USER.role === 'ผู้ดูแลระบบ' ? `<button class="tb-nav tab-btn" data-target="tab-users" onclick="showUsersPanel()">👥 จัดการผู้ใช้</button>` : ''}
        <button class="tb-nav tab-btn" data-target="tab-info" onclick="showInfo()">ℹ️ วิธีใช้</button>
      </div>
    </aside>
    <section class="content">
      <div id="scoreBar"></div>
      <div class="panels">
        <div id="tab-1" class="panel active"></div>
        <div id="tab-2" class="panel"></div>
        <div id="tab-3" class="panel"></div>
        <div id="tab-4" class="panel"></div>
        <div id="tab-5" class="panel"></div>
        <div id="tab-6" class="panel"></div>
        <div id="tab-7" class="panel"></div>
        <div id="tab-area" class="panel"><div id="areaWrap"></div></div>
        <div id="tab-files" class="panel"><div id="filesWrap"></div></div>
        <div id="tab-hist" class="panel"><div id="histWrap"></div></div>
        <div id="tab-stats" class="panel"><div id="statsWrap"></div></div>
        <div id="tab-users" class="panel"><div id="usersWrap"></div></div>
        <div id="tab-info" class="panel"><div id="infoWrap"></div></div>
      </div>
    </section>
  </div>
  <div id="toast" class="toast"></div>`;

  const r = await post('getSchoolList');
  if (r && r.success) {
    SCHOOLS = (r.data || []).sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    initSidebarSchoolPicker();
    if (!SCHOOLS.length) $('#pinCard').innerHTML = `<div class="empty">ยังไม่มีข้อมูลสถานศึกษาในระบบ <br>ผู้ดูแลสามารถพิมพ์ข้อมูลลงชีต ADDR_SCHOOL (เริ่มแถวที่ 2)</div>`;
  } else {
    $('#pinCard').innerHTML = `<div class="empty">${esc((r||{}).message || 'ไม่สามารถโหลดรายชื่อโรงเรียนได้')}</div>`;
  }

  // แสดง Dashboard หน้าแรก
  showDashboard();
  $('#toast').className = 'toast';
}

// ============================================================
// เข้าสู่ระบบแล้วเปิดโรงเรียนที่เลือกจากหน้า Login ทันที
// ============================================================
async function startDashWithSchool(schoolId) {
  destroyPinMaps();
  const app = $('#app');
  app.innerHTML = `
    <div class="topbar">
    <div style="display:flex;align-items:center;gap:8px">
      <button class="hamburger" onclick="toggleSidebar()" id="hamburgerBtn">☰</button>
      <div class="tb-brand">🏫 <b>${APP_NAME}</b></div>
    </div>
    <div class="tb-user">${esc(CURRENT_USER ? CURRENT_USER.fname : '')} <small class="role">${esc(CURRENT_USER ? CURRENT_USER.role : '')}</small><small class="role mode-role">${esc(inspectionModeText(INSPECTION_MODE))}</small>
      <button class="btn btn-mini" onclick="logout()">ออกจากระบบ</button>
    </div>
  </div>
  <div class="main">
    <aside class="side" id="sidebar">
      <div class="side-close"><button onclick="toggleSidebar()">✕ ปิด</button></div>
      <div class="side-card">
        <h4>เลือกสถานศึกษา</h4>
        ${sidebarSchoolPickerHtml()}
        <div id="pinCard"></div>
        <div class="side-actions">
          <button class="btn" id="saveFullBtn" onclick="saveResult()">💾 บันทึกผลการนิเทศ</button>
          <button class="btn btn-mini" id="cancelEditBtn" onclick="cancelEdit()" style="display:none;margin-top:6px">↩️ ยกเลิกการแก้ไข</button>
          <button class="btn btn-mini" id="inspectionNextBtn" onclick="nextInspectionSection()" style="margin-top:6px">ถัดไป</button>
          <button class="btn btn-mini" onclick="backToInspectionMode()" style="margin-top:6px">กลับหน้าแรก</button>
          <button class="btn" onclick="printReport()" style="margin-top:6px">🖨️ พิมพ์/Export PDF</button>
        </div>
      </div>
      <div class="nav">
        <button class="tb-nav tab-btn active" data-target="tab-1" onclick="switchTab('tab-1')">📁 ข้อมูลพื้นฐาน</button>
        <button class="tb-nav tab-btn" data-target="tab-2" onclick="switchTab('tab-2')">🏛️ บริหาร/ระบบคุณภาพ</button>
        <button class="tb-nav tab-btn" data-target="tab-3" onclick="switchTab('tab-3')">📚 หลักสูตร/จัดการเรียนรู้</button>
        <button class="tb-nav tab-btn" data-target="tab-4" onclick="switchTab('tab-4')">📊 วัดผล/ผลผู้เรียน</button>
        <button class="tb-nav tab-btn" data-target="tab-5" onclick="switchTab('tab-5')">🧐 ตรวจเยี่ยมชั้นเรียน</button>
        <button class="tb-nav tab-btn" data-target="tab-6" onclick="switchTab('tab-6')">🔧 สะท้อนผล/แผนพัฒนา</button>
        <button class="tb-nav tab-btn" data-target="tab-7" onclick="switchTab('tab-7')">✅ ติดตาม/สรุป</button>
        <button class="tb-nav tab-btn" data-target="tab-area" onclick="showAreaEvaluation()">🧭 นิเทศทั่วไประดับพื้นที่</button>
        <button class="tb-nav tab-btn" data-target="tab-files" onclick="showUploadsPanel()">📎 ไฟล์/หลักฐาน</button>
        <div class="nav-sep"></div>
        <button class="tb-nav tab-btn" data-target="tab-hist" onclick="showEvalHistory()">📜 ประวัติการนิเทศ</button>
        <button class="tb-nav tab-btn" data-target="tab-stats" onclick="showStatsPanel()">📊 สถิติระบบ</button>
        ${CURRENT_USER && CURRENT_USER.role === 'ผู้ดูแลระบบ' ? `<button class="tb-nav tab-btn" data-target="tab-users" onclick="showUsersPanel()">👥 จัดการผู้ใช้</button>` : ''}
        <button class="tb-nav tab-btn" data-target="tab-info" onclick="showInfo()">ℹ️ วิธีใช้</button>
      </div>
    </aside>
    <section class="content">
      <div id="scoreBar"></div>
      <div class="panels">
        <div id="tab-1" class="panel active"></div>
        <div id="tab-2" class="panel"></div>
        <div id="tab-3" class="panel"></div>
        <div id="tab-4" class="panel"></div>
        <div id="tab-5" class="panel"></div>
        <div id="tab-6" class="panel"></div>
        <div id="tab-7" class="panel"></div>
        <div id="tab-area" class="panel"><div id="areaWrap"></div></div>
        <div id="tab-files" class="panel"><div id="filesWrap"></div></div>
        <div id="tab-hist" class="panel"><div id="histWrap"></div></div>
        <div id="tab-stats" class="panel"><div id="statsWrap"></div></div>
        <div id="tab-users" class="panel"><div id="usersWrap"></div></div>
        <div id="tab-info" class="panel"><div id="infoWrap"></div></div>
      </div>
    </section>
  </div>
  <div id="toast" class="toast"></div>`;

  const r = await post('getSchoolList');
  if (r && r.success) {
    SCHOOLS = (r.data || []).sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    initSidebarSchoolPicker();
    if (!SCHOOLS.length) $('#pinCard').innerHTML = `<div class="empty">ยังไม่มีข้อมูลสถานศึกษาในระบบ</div>`;
  } else {
    $('#pinCard').innerHTML = `<div class="empty">${esc((r||{}).message || 'ไม่สามารถโหลดรายชื่อโรงเรียนได้')}</div>`;
  }

  // เลือกโรงเรียนที่เลือกจากหน้า Login ทันที
  const sel = $('#schoolSelect');
  if (sel && schoolId) {
    sel.value = schoolId;
    loadSchool(schoolId);
  } else {
    showDashboard();
  }
  $('#toast').className = 'toast';
}

// ============================================================
// Dashboard หน้าแรก (แสดงหลังเข้าสู่ระบบ)
// ============================================================
async function showDashboard() {
  const root = el('tab-1');
  // render ทั้งหน้าแบบ sync (ไม่รอ network) เพื่อกัน race กับ startInspection/loadSchool
  // ตัวเลขสถิติใช้ id เติมทีหลังใน dashFillStats()
  root.innerHTML = `
    <div class="dash-hero">
      <div class="dash-hero-text">
        <h1>👋 สวัสดี ${esc(CURRENT_USER ? CURRENT_USER.fname : '')}</h1>
        <p>ยินดีต้อนรับสู่ระบบนิเทศออนไลน์ โรงเรียนเอกชน จ.นราธิวาส</p>
      </div>
      <button class="btn-start" onclick="startInspection()">
        <span class="btn-start-icon">🚀</span>
        <span class="btn-start-text">เริ่มการนิเทศ</span>
        <span class="btn-start-sub">เลือกสถานศึกษาและเริ่มปฏิบัติงานภาคสนาม</span>
      </button>
    </div>

    <div class="dash-draft" id="dashDraft"></div>

    <div class="dash-stats">
      <div class="dash-stat-card" onclick="startInspection()">
        <div class="dash-stat-icon">🏫</div>
        <div class="dash-stat-num" id="ds_schools">…</div>
        <div class="dash-stat-label">สถานศึกษาทั้งหมด</div>
      </div>
      <div class="dash-stat-card" onclick="showEvalHistory()">
        <div class="dash-stat-icon">📋</div>
        <div class="dash-stat-num" id="ds_evals">…</div>
        <div class="dash-stat-label">ครั้งที่นิเทศแล้ว</div>
      </div>
      <div class="dash-stat-card">
        <div class="dash-stat-icon">👨‍🏫</div>
        <div class="dash-stat-num" id="ds_staff">…</div>
        <div class="dash-stat-label">ครู/บุคลากร</div>
      </div>
      <div class="dash-stat-card">
        <div class="dash-stat-icon">🎓</div>
        <div class="dash-stat-num" id="ds_students">…</div>
        <div class="dash-stat-label">นักเรียน</div>
      </div>
    </div>

    <div class="dash-section">
      <h3>📊 สถิติการนิเทศ</h3>
      <div class="dash-levels">
        <div class="dash-level-item"><span class="dl-dot" style="background:#0f766e"></span>ดีมาก (≥80%) <b id="ds_l_good">…</b></div>
        <div class="dash-level-item"><span class="dl-dot" style="background:#2563eb"></span>ดี (60-79%) <b id="ds_l_fine">…</b></div>
        <div class="dash-level-item"><span class="dl-dot" style="background:#d97706"></span>พอใช้ (40-59%) <b id="ds_l_ok">…</b></div>
        <div class="dash-level-item"><span class="dl-dot" style="background:#dc2626"></span>ต้องปรับปรุง (<40%) <b id="ds_l_bad">…</b></div>
      </div>
      <div class="dash-avg">ค่าเฉลี่ยร้อยละ: <b id="ds_avg" style="color:#64748b">…</b></div>
    </div>

    <div class="dash-section">
      <h3>📜 การนิเทศล่าสุด</h3>
      <div id="ds_recent"><div class="empty">กำลังโหลด...</div></div>
    </div>

    <div class="dash-section">
      <h3>🏫 รายชื่อสถานศึกษา (<span id="ds_scnt">${SCHOOLS.length}</span> แห่ง)</h3>
      <div class="dash-school-list" id="ds_schoolsList">
        ${SCHOOLS.slice(0, 10).map(s => `
          <div class="dash-school-item" onclick="startInspectionSchool('${esc(s.id)}')">
            <div class="dash-school-info">
              <b>${esc(s.name)}</b>
              <small>${esc(s.dist || '')} · ${esc(s.form || '')}</small>
            </div>
            <span class="btn btn-mini">เปิด →</span>
          </div>
        `).join('')}
        ${SCHOOLS.length > 10 ? `<div class="dash-more">และอีก ${SCHOOLS.length - 10} แห่ง... <a href="#" onclick="startInspection();return false;">ดูทั้งหมด</a></div>` : ''}
      </div>
    </div>
  `;
  // ข้อมูลร่างล่าสุด (จาก localStorage ไม่ต้องรอ network)
  try {
    const raw = localStorage.getItem(AUTO_SAVE_KEY);
    if (raw) {
      const draft = JSON.parse(raw);
      if (draft.schoolId && draft.timestamp) {
        const school = SCHOOLS.find(s => s.id === draft.schoolId);
        $('#dashDraft').innerHTML = `
          <span>📝</span>
          <div><b>พบข้อมูลร่างล่าสุด</b><small>${esc(school ? school.name : draft.schoolId)} · ${new Date(draft.timestamp).toLocaleString('th')}</small></div>
          <span class="btn btn-mini">กู้คืน →</span>`;
        $('#dashDraft').onclick = () => resumeDraft(draft.schoolId);
      }
    }
  } catch(e) {}
  // โหลดสถิติจริงแล้วเติมตัวเลข (เฉพาะ id ที่มี — ถ้า race ทับไปแล้วก็ข้าม)
  const stats = await post('getStatsSchool');
  const d = (stats && stats.success) ? stats.data : null;
  if (!d) return;
  const put = (id, val) => { const e = el(id); if (e) e.textContent = val; };
  put('ds_schools', d.totalSchools);
  put('ds_evals', d.totalEval);
  put('ds_staff', d.staff);
  put('ds_students', d.students);
  put('ds_l_good', d.levelCounts['ดีมาก'] || 0);
  put('ds_l_fine', d.levelCounts['ดี'] || 0);
  put('ds_l_ok', d.levelCounts['พอใช้'] || 0);
  put('ds_l_bad', d.levelCounts['ต้องปรับปรุง'] || 0);
  const avg = $('#ds_avg'); if (avg) { avg.textContent = d.avgPct + '%'; avg.style.color = getColor(d.avgPct); }
  const rc = $('#ds_recent');
  if (rc && d.latest && d.latest.length) {
    rc.innerHTML = d.latest.slice(0, 5).map(v => `
      <div class="dash-recent">
        <div class="dash-recent-info">
          <b>${esc(v.name)}</b>
          <small>${esc(v.form || '')} · ${esc(v.timestamp)}</small>
        </div>
        <div class="dash-recent-score">
          ${v.pct === '' || v.pct == null ? '<small>ยังให้คะแนนไม่ครบ</small>' : `<span class="chip" style="background:${getColor(v.pct)};font-size:12px">${v.pct}% ${esc(v.level)}</span>`}
        </div>
      </div>`).join('');
  } else if (rc) { rc.innerHTML = '<div class="empty">ยังไม่มีประวัติการนิเทศ</div>'; }
}

// ============================================================
// เริ่มการนิเทศ (เลือกสถานศึกษา)
// ============================================================
function startInspection() {
  if (typeof confirmDiscardChanges === 'function' && !confirmDiscardChanges()) return;
  const preselectedMode = 'general';
  INSPECTION_MODE = preselectedMode;
  // แสดงขั้นตอนเลือกโหมดก่อนเลือกสถานศึกษา
  const root = el('tab-1');
  root.innerHTML = `
    <div class="dash-hero inspection-start-hero">
      <div class="dash-hero-text">
        <h1>🚀 เริ่มการนิเทศ</h1>
        <p>ขั้นตอนที่ 1 จาก 2 · เลือกโหมดการนิเทศก่อนเลือกสถานศึกษา</p>
      </div>
    </div>
    <div class="dash-section inspection-mode-section">
      <h3>เลือกประเภทการนิเทศ</h3>
      <div class="dash-stats">
        <button class="dash-stat-card inspection-mode-full mode-disabled" type="button" disabled aria-disabled="true" title="ปิดการใช้งานชั่วคราว">
          <div class="dash-stat-icon">📋</div><div class="dash-stat-label">นิเทศเต็มรูปแบบ</div><small>🔒 ปิดการใช้งานชั่วคราว</small>
        </button>
        <button class="dash-stat-card inspection-mode-general" type="button" onclick="chooseInspectionMode('general')">
          <div class="dash-stat-icon">🧭</div><div class="dash-stat-label">นิเทศทั่วไป</div><small>บันทึกเฉพาะแบบนิเทศทั่วไประดับพื้นที่</small>
        </button>
      </div>
      <div id="inspectionModeHint" class="hint">กรุณาเลือกประเภทการนิเทศก่อนเลือกสถานศึกษา</div>
    </div>
    <div id="inspectionSchoolStep"></div>
  `;
  syncSidebarSchoolPicker('');
  if (preselectedMode) chooseInspectionMode(preselectedMode);
}

function renderInspectionSchoolStep() {
  const root = el('inspectionSchoolStep');
  if (!root) return;
  root.innerHTML = `<div class="dash-section">
    <h3>เลือกสถานศึกษา</h3>
    <p class="hint">ขั้นตอนที่ 2 จาก 2 · แตะสถานศึกษา ระบบจะเปิดแบบบันทึกให้อัตโนมัติ</p>
    <div class="school-pick-grid">
      ${SCHOOLS.map(s => `
        <div class="school-pick-card ${INSPECTION_SCHOOL_PENDING === s.id ? 'selected' : ''}" onclick="selectInspectionSchool('${esc(s.id)}')">
          <div class="school-pick-icon">🏫</div>
          <div class="school-pick-name">${esc(s.name)}</div>
          <div class="school-pick-dist">${esc(s.dist || '-')} · ${esc(s.subdist || '-')}</div>
          <div class="school-pick-form">${esc(s.form || '-')}</div>
        </div>
      `).join('')}
      ${!SCHOOLS.length ? '<div class="empty">ยังไม่มีข้อมูลสถานศึกษาในระบบ</div>' : ''}
    </div>
    <div class="form-actions" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px">
      <button class="btn btn-primary" type="button" onclick="nextToInspectionRecording()" ${INSPECTION_SCHOOL_PENDING ? '' : 'disabled'}>ถัดไป</button>
      <button class="btn" type="button" onclick="backToInspectionMode()">กลับหน้าแรก</button>
    </div>
  </div>`;
}

function selectInspectionSchool(id) {
  if (!INSPECTION_MODE) { toast('กรุณาเลือกประเภทการนิเทศก่อน', false); return; }
  INSPECTION_SCHOOL_PENDING = id;
  const sel = $('#schoolSelect');
  if (sel) sel.value = id;
  nextToInspectionRecording();
}

function nextToInspectionRecording() {
  if (!INSPECTION_SCHOOL_PENDING) { toast('กรุณาเลือกสถานศึกษาก่อน', false); return; }
  loadSchool(INSPECTION_SCHOOL_PENDING);
}

function backToInspectionMode() {
  INSPECTION_SCHOOL_PENDING = '';
  INSPECTION_MODE = '';
  startInspection();
}

function startInspectionSchool(id) {
  if (!INSPECTION_MODE) INSPECTION_MODE = 'general';
  selectInspectionSchool(id);
}

function pickSchool(id) {
  startInspectionSchool(id);
}

function chooseInspectionMode(mode) {
  INSPECTION_MODE = 'general';
  INSPECTION_SCHOOL_PENDING = '';
  const fullCard = document.querySelector('.inspection-mode-full');
  const generalCard = document.querySelector('.inspection-mode-general');
  if (fullCard) fullCard.classList.toggle('selected', INSPECTION_MODE === 'full');
  if (generalCard) generalCard.classList.toggle('selected', INSPECTION_MODE === 'general');
  const hint = $('#inspectionModeHint');
  if (hint) hint.textContent = 'เลือกสถานศึกษาเพื่อเปิดแบบนิเทศทั่วไปเท่านั้น';
  renderInspectionSchoolStep();
}

function applyInspectionModeUI() {
  const generalOnly = true;
  const fullTabs = ['tab-1','tab-2','tab-3','tab-4','tab-5','tab-6','tab-7','tab-files','tab-hist','tab-stats','tab-users'];
  document.querySelectorAll('.tab-btn').forEach(btn => {
    if (fullTabs.includes(btn.dataset.target)) btn.style.display = generalOnly ? 'none' : '';
  });
  const saveFull = $('#saveFullBtn');
  if (saveFull) saveFull.style.display = generalOnly ? 'none' : '';
  const nextBtn = $('#inspectionNextBtn');
  if (nextBtn) nextBtn.style.display = generalOnly ? 'none' : '';
}

function nextInspectionSection() {
  if (INSPECTION_MODE === 'general') {
    showAreaEvaluation();
    return;
  }
  const tabs = ['tab-1','tab-2','tab-3','tab-4','tab-5','tab-6','tab-7'];
  const active = tabs.findIndex(id => el(id) && el(id).classList.contains('active'));
  switchTab(tabs[Math.min(active < 0 ? 0 : active + 1, tabs.length - 1)]);
}

function resumeDraft(schoolName) {
  // ค้นหา school จากชื่อแล้วเปิด
  const s = SCHOOLS.find(x => x.name === schoolName || x.id === schoolName);
  if (s) pickSchool(s.id);
  else startInspection();
}

async function loadSchool(id, options = {}) {
  if (!options.skipConfirm && typeof confirmDiscardChanges === 'function' && SELECTED && id !== SELECTED.id && !confirmDiscardChanges()) {
    syncSidebarSchoolPicker(SELECTED.id);
    return false;
  }
  if (!id) { SELECTED = null; syncSidebarSchoolPicker(''); if (typeof setFormClean === 'function') setFormClean(); return false; }
  const r = await post('getSchoolData', id);
  if (!r || !r.success) { syncSidebarSchoolPicker(SELECTED ? SELECTED.id : ''); toast((r||{}).message || 'โหลดข้อมูลไม่สำเร็จ', false); return false; }
  SELECTED = r.data;
  SELECTED_COORDS = SELECTED.coords || '';
  SCHOOLS = SCHOOLS.map(s => s.id === SELECTED.id ? { ...s, ...r.data } : s);
  syncSidebarSchoolPicker(SELECTED.id);
  STATE = { answers: {}, notes: {}, multibasic: {}, multiVals: {}, basic: {}, evalMeta: { formType: ROUNDS[0].v, round: "" } };
  EDIT_ROW = null;
  buildAll();
  if (typeof setFormClean === 'function') setFormClean();
  switchTab('tab-1');
  applyInspectionModeUI();
  startAutoSave();
  if (!options.skipDraft && INSPECTION_MODE !== 'general') restoreDraftIfAny();
  if (INSPECTION_MODE === 'general') showAreaEvaluation();
  toast('เลือก ' + SELECTED.name + ' แล้ว', true);
  return true;
}

// -------- แผนที่ (Leaflet + GPS) --------
function destroyPinMaps() {
  PIN_MAPS.forEach(pin => pin.destroy());
  PIN_MAPS.clear();
}

function refreshPinMaps() {
  PIN_MAPS.forEach(pin => pin.refresh());
}

function initPinBar(targetId) {
  const card = (targetId && $('#' + targetId)) || $('#basicPinCard') || $('#pinCard');
  if (!card || !SELECTED) return;
  // Each form owns its map. Remove old instances before replacing their elements.
  PIN_MAPS.forEach((pin, host) => {
    if (host === card || !host.isConnected) {
      pin.destroy();
      PIN_MAPS.delete(host);
    }
  });
  const school = SELECTED;
  card.innerHTML = `<div class="pin-head"><b>📍 ที่ตั้งสถานศึกษา</b>
    <div class="pin-tools"><button type="button" class="btn btn-mini pin-gps">📌 หาพิกัดปัจจุบัน</button></div></div>
    <div id="${card.id}-map" class="map" aria-label="แผนที่ตั้งสถานศึกษา"></div>
    <div class="pin-coords"><input class="pin-coords-input" aria-label="ละติจูด, ลองจิจูด" placeholder="ละติจูด, ลองจิจูด" value="${esc(SELECTED_COORDS || school.coords || '')}">
    <button type="button" class="btn btn-mini pin-save">บันทึกพิกัด</button></div>`;
  const mapElement = card.querySelector('.map');
  const coordsInput = card.querySelector('.pin-coords-input');
  let map = null, marker = null, observer = null;
  const pin = {
    schoolId: school.id,
    setCoords(value) {
      coordsInput.value = value;
      const [lat, lng] = value.split(',').map(parseFloat);
      if (map && Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
        placeMarker(lat, lng);
        map.setView([lat, lng], 15);
      }
    },
    refresh() {
      if (map && mapElement.isConnected && mapElement.clientWidth && mapElement.clientHeight) {
        map.invalidateSize({ pan: false });
      }
    },
    destroy() {
      if (observer) observer.disconnect();
      if (map) map.remove();
      map = null;
    }
  };
  PIN_MAPS.set(card, pin);
  const isCurrent = () => card.isConnected && PIN_MAPS.get(card) === pin && SELECTED && SELECTED.id === school.id;
  const placeMarker = (lat, lng) => {
    if (!map) return;
    if (marker) marker.setLatLng([lat, lng]); else marker = L.marker([lat, lng]).addTo(map);
  };
  if (typeof L !== 'undefined') {
    map = L.map(mapElement).setView([6.4246, 101.8249], 10);
    const roadLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: '&copy; OpenStreetMap'
    });
    const satelliteLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19, attribution: 'Tiles &copy; Esri', className: 'satellite-layer'
    });
    satelliteLayer.addTo(map);
    L.control.layers({ '🛰️ แผนที่ดาวเทียม': satelliteLayer, '🗺️ แผนที่เส้นทาง': roadLayer }, null, { collapsed: false }).addTo(map);
    pin.setCoords(coordsInput.value);
    map.on('click', e => {
      if (!isCurrent()) return;
      coordsInput.value = e.latlng.lat.toFixed(6) + ', ' + e.latlng.lng.toFixed(6);
      placeMarker(e.latlng.lat, e.latlng.lng);
    });
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => pin.refresh());
      observer.observe(mapElement);
    }
    requestAnimationFrame(() => pin.refresh());
  } else {
    mapElement.innerHTML = '<div class="empty">โหลดแผนที่ไม่สำเร็จ กรุณารีเฟรชหน้าเว็บ หรือระบุพิกัดในช่องด้านล่าง</div>';
  }
  card.querySelector('.pin-gps').onclick = () => {
    if (!isCurrent()) return;
    if (!navigator.geolocation) { toast('อุปกรณ์ไม่รองรับ GPS', false); return; }
    toast('กำลังค้นหาพิกัด... (อาจใช้เวลา 15-30 วินาที)', false);
    navigator.geolocation.getCurrentPosition(p => {
      if (!isCurrent()) return;
      const lat = p.coords.latitude.toFixed(6), lng = p.coords.longitude.toFixed(6);
      coordsInput.value = lat + ', ' + lng;
      placeMarker(lat, lng);
      if (map) map.setView([lat, lng], 15);
      toast('ได้พิกัดจาก GPS แล้ว (' + lat + ', ' + lng + ')', true);
    }, (err) => {
      if (!isCurrent()) return;
      toast('GPS ไม่สำเร็จ: ' + (err.code === 2 ? 'ไม่พบสัญญาณ GPS' : err.code === 3 ? 'หมดเวลาค้นหา' : 'กรุณาพิมพ์พิกัดเอง') + ' — ลองคลิกบนแผนที่', false);
    }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 60000 });
  };
  card.querySelector('.pin-save').onclick = async () => {
    if (!isCurrent()) return;
    const v = coordsInput.value.trim();
    if (!v) { toast('กรุณาระบุพิกัด', false); return; }
    const r = await post('saveSchoolPin', { id: school.id, coords: v });
    if (!isCurrent()) return;
    if (r && r.success) {
      SELECTED_COORDS = v;
      SELECTED.coords = v;
      PIN_MAPS.forEach(other => { if (other.schoolId === school.id) other.setCoords(v); });
      toast(r.message, true);
    }
    else toast((r||{}).message || 'บันทึกไม่สำเร็จ', false);
  };
}

// boot
document.addEventListener('DOMContentLoaded', () => {
  window.addEventListener('beforeunload', e => {
    if (typeof hasUnsavedChanges === 'function' && hasUnsavedChanges()) {
      e.preventDefault();
      e.returnValue = 'มีข้อมูลนิเทศที่ยังไม่ได้บันทึก';
    }
  });
  if (API_URL === 'APPS_SCRIPT_API_URL') {
    toast('ยังไม่ได้กำหนด URL ของระบบ (ติดต่อผู้ดูแล)', false);
  }
  showLogin();
});

// --- Sidebar toggle สำหรับมือถือ ---
function toggleSidebar() {
  const sb = $('#sidebar');
  if (sb) sb.classList.toggle('open');
}

// --- Print / PDF export ---
function cloneReportPanel(panel) {
  const clone = panel.cloneNode(true);
  const originalAreaScores = panel.querySelectorAll('.area-score');
  clone.querySelectorAll('.area-score').forEach((score, i) => {
    const checked = originalAreaScores[i]?.querySelector('input:checked');
    score.innerHTML = `<span class="preview-score ${checked ? 'selected' : ''}">${checked ? esc(checked.value) : 'ยังไม่ได้ประเมิน'}</span>`;
  });
  const originalTextareas = panel.querySelectorAll('textarea');
  clone.querySelectorAll('textarea').forEach((field, i) => {
    field.textContent = originalTextareas[i] ? originalTextareas[i].value : '';
    const value = document.createElement('div');
    value.className = 'preview-value';
    value.textContent = field.textContent || '—';
    field.replaceWith(value);
  });
  const originalInputs = panel.querySelectorAll('input');
  clone.querySelectorAll('input').forEach((field, i) => {
    const original = originalInputs[i];
    const type = (field.type || '').toLowerCase();
    const label = field.closest('label');
    if ((type === 'radio' || type === 'checkbox') && !original?.checked) {
      if (label) label.remove(); else field.remove();
      return;
    }
    const value = document.createElement('span');
    value.className = 'preview-value';
    const labelText = label ? label.textContent.trim() : '';
    value.textContent = type === 'file' ? (original?.files?.[0]?.name || '—')
      : ((type === 'radio' || type === 'checkbox') ? (labelText || original?.value || '—') : (original?.value || '—'));
    if (label) {
      label.replaceChildren(value);
    } else {
      field.replaceWith(value);
    }
  });
  clone.querySelectorAll('select').forEach((field, i) => {
    const original = panel.querySelectorAll('select')[i];
    const value = document.createElement('span');
    value.className = 'preview-value';
    value.textContent = original?.selectedOptions?.[0]?.textContent || '—';
    field.replaceWith(value);
  });
  clone.querySelectorAll('.sc-row').forEach(row => {
    const selected = row.querySelector('.scsel');
    row.innerHTML = selected
      ? `<span class="preview-score selected">${esc(selected.dataset.sc || selected.textContent.trim())}</span>`
      : '<span class="preview-score">ยังไม่ได้ประเมิน</span>';
  });
  clone.querySelectorAll('.btn,.toolbar,.panel-actions,#areaHistory,.area-actions,.leaflet-container').forEach(node => node.remove());
  return clone;
}

function closePrintPreview() {
  document.body.classList.remove('print-preview-open');
  const preview = document.getElementById('printPreview');
  if (preview) preview.remove();
}

function printPreviewNow() {
  window.print();
}

function selectedPrintReportMode() {
  const preview = document.getElementById('printPreview');
  if (!preview) return 'all';
  const all = preview.querySelector('[data-report-mode="all"]')?.checked;
  const full = preview.querySelector('[data-report-mode="full"]')?.checked;
  const general = preview.querySelector('[data-report-mode="general"]')?.checked;
  if (all || (full && general) || (!full && !general)) return 'all';
  return full ? 'full' : 'general';
}

function renderPrintPreviewSections(mode) {
  const ids = mode === 'full'
    ? ['tab-1','tab-2','tab-3','tab-4','tab-5','tab-6','tab-7']
    : mode === 'general' ? ['tab-area']
      : ['tab-1','tab-2','tab-3','tab-4','tab-5','tab-6','tab-7','tab-area'];
  const sections = ids.map(id => document.getElementById(id))
    .filter(panel => panel && panel.textContent.trim() && !panel.querySelector('.empty'))
    .map(panel => cloneReportPanel(panel).outerHTML)
    .join('');
  const score = document.getElementById('scoreBar');
  const scoreHtml = mode === 'general' || !score || !score.textContent.trim() ? '' : cloneReportPanel(score).outerHTML;
  const host = document.querySelector('#printPreviewSections');
  const scoreHost = document.querySelector('#printPreviewScore');
  if (host) host.innerHTML = sections || '<div class="preview-empty">ยังไม่มีข้อมูลสำหรับรายงานแบบที่เลือก</div>';
  if (scoreHost) scoreHost.innerHTML = scoreHtml;
}

function changePrintReportMode(changed) {
  const preview = document.getElementById('printPreview');
  if (!preview) return;
  const all = preview.querySelector('[data-report-mode="all"]');
  const full = preview.querySelector('[data-report-mode="full"]');
  const general = preview.querySelector('[data-report-mode="general"]');
  if (changed.dataset.reportMode === 'all' && changed.checked) {
    full.checked = false; general.checked = false;
  } else {
    all.checked = false;
    if (!full.checked && !general.checked) all.checked = true;
    if (full.checked && general.checked) {
      all.checked = true; full.checked = false; general.checked = false;
    }
  }
  const mode = selectedPrintReportMode();
  const label = mode === 'full' ? 'รายงานแบบเต็มรูปแบบ' : mode === 'general' ? 'รายงานแบบนิเทศทั่วไป' : 'รายงานทั้งหมด';
  const current = preview.querySelector('#printPreviewModeLabel');
  if (current) current.textContent = label;
  renderPrintPreviewSections(mode);
}

function printReport() {
  if (!SELECTED) {
    toast('กรุณาเลือกสถานศึกษาก่อนพิมพ์รายงาน', false);
    return;
  }
  closePrintPreview();
  document.body.insertAdjacentHTML('beforeend', `<div id="printPreview" class="print-preview" role="dialog" aria-modal="true" aria-label="ตัวอย่างรายงานก่อนพิมพ์">
    <div class="print-preview-card">
      <div class="print-preview-toolbar preview-actions"><b>ตัวอย่างรายงานก่อนพิมพ์</b><div><button type="button" class="btn btn-primary" onclick="printPreviewNow()">🖨️ พิมพ์/บันทึก PDF</button><button type="button" class="btn" onclick="closePrintPreview()">ปิด</button></div></div>
      <article class="print-preview-page">
        <header class="print-preview-header"><h1>${esc(APP_NAME)}</h1><h2>รายงานผลการนิเทศ</h2><div class="preview-school">สถานศึกษา: <b>${esc(SELECTED.name || '')}</b> &nbsp; รหัส: <b>${esc(SELECTED.id || '')}</b></div><div class="preview-date">จัดทำเมื่อ ${new Date().toLocaleDateString('th-TH')}</div></header>
        <fieldset class="print-report-options"><legend>เลือกประเภทรายงาน</legend><label><input type="checkbox" id="reportModeFull" data-report-mode="full" onchange="changePrintReportMode(this)"> รายงานแบบเต็มรูปแบบ</label><label><input type="checkbox" id="reportModeGeneral" data-report-mode="general" onchange="changePrintReportMode(this)"> รายงานแบบนิเทศทั่วไป</label><label><input type="checkbox" id="reportModeAll" data-report-mode="all" checked onchange="changePrintReportMode(this)"> ทั้งหมด</label><span id="printPreviewModeLabel">รายงานทั้งหมด</span></fieldset>
        <div id="printPreviewScore"></div><div id="printPreviewSections" class="print-preview-sections"></div>
      </article>
    </div>
  </div>`);
  document.body.classList.add('print-preview-open');
  renderPrintPreviewSections('all');
  window.onafterprint = closePrintPreview;
}
