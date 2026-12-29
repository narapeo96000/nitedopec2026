const SHEET_ID = '1qk9eLhwKgPvh2fLwWNSthV4JKyDkJGqJojhLDus5460';
// โฟลเดอร์ Drive สำหรับเก็บไฟล์หลักฐานการนิเทศ (opec-uploads)
const DRIVE_FOLDER_ID = '1R__WEisrqbmLu3OKsRbih_yqBX_s_09O';
// แปลงค่ารูปแบบจริงจากคอลัมน์ G → ค่าภายใน
function normalizeForm(v) {
  const s = String(v || '').trim();
  if (s.includes('อิสลามควบคู่สามัญ')) return 'แบบสอนสามัญควบคู่ศาสนาอิสลาม';
  if (s.includes('การศึกษาสงเคราะห์')) return 'การศึกษาสงเคราะห์';
  if (s.includes('สามัญศึกษา')) return 'แบบสอนสามัญ';
  return s || '';
}
// ============================================================
// ระบบนิเทศออนไลน์ สถานศึกษาเอกชนในระบบ จ.นราธิวาส
// ใช้ชีต ADDR_SCHOOL + DATA_SCHOOL + USERS (USERS ร่วมกับระบบอื่น ภายใน Spreadsheet เดียวกัน)
// อ้างอิง: แผนนิเทศ ติดตาม และตรวจเยี่ยมชั้นเรียนโรงเรียนเอกชนในระบบ จ.นราธิวาส
// โครงสร้างชีต ADDR_SCHOOL (หัวตารางแถว 1, ข้อมูลเริ่มแถว 2):
//   A=รหัส, B=ชื่อโรงเรียน, C=ที่อยู่, D=อำเภอ, E=ตำบล, F=โทรศัพท์,
//   G=รูปแบบการจัดการศึกษา (แบบสอนสามัญ / แบบสอนสามัญควบคู่ศาสนาอิสลาม),
//   H=ผู้บริหาร, I=จำนวนครู, J=จำนวนนักเรียน, K=พิกัดแผนที่
// คะแนนตามคู่มือ ระดับ 2/1/0/N-A:
//   ส่วนที่ 1 ประเด็นกลาง (ทุกโรงเรียน): ข้อ 1-22 (5 ด้าน) รวมสูงสุด 44
//   ส่วนที่ 2 เพิ่มเติมสำหรับสามัญควบคู่ศาสนา: ข้อ 23-30 (2 ด้าน) สูงสุด 16
//   ส่วนที่ 3 ตรวจเยี่ยมชั้นเรียนฉบับสั้น: 8 ข้อ สูงสุด 16
//   ส่วนที่ 4 สุ่มตรวจผลการเรียนรู้: 4 ข้อ สูงสุด 8
//   ร้อยละ = รวมส่วนที่ 1 / 44 x 100 ; ระดับ: >=80 ดีมาก, 60-79 ดี, 40-59 พอใช้, <40 ต้องปรับปรุง
// ============================================================
const SHEET_DATA_SCHOOL = 'DATA_SCHOOL';
const SHEET_ADDR_SCHOOL = 'ADDR_SCHOOL';
const SHEET_USERS = 'USERS';
const SCHOOL_ADDR_COLS = 11;
const SCHOOL_DATA_START_ROW = 2;
const SHEET_LOGFILE = 'logfile_opec';
const LOGFILE_HEADERS = ['Timestamp', 'Action', 'Sheet', 'Row', 'Record ID', 'Actor', 'Before Data'];

// DATA_SCHOOL (15 คอลัมน์): Timestamp, ID, ชื่อโรงเรียน, รูปแบบ, ส1(0-44), ส2(0-16), ตรวจเยี่ยม(0-16), สุ่มตรวจ(0-8), รวมส1, ร้อยละ, ระดับ, รายละเอียด, ผู้นิเทศ, แก้ไขครั้งล่าสุด, ผู้แก้ไขล่าสุด
const DATA_HEADERS = ['Timestamp', 'ID', 'ชื่อโรงเรียน', 'รูปแบบ', 'ส่วนที่1/44', 'ส่วนที่2/16', 'ตรวจเยี่ยม/16', 'สุ่มตรวจ/8', 'รวมส1', 'ร้อยละ', 'ระดับ', 'รายละเอียด', 'ผู้นิเทศ', 'แก้ไขครั้งล่าสุด', 'ผู้แก้ไขล่าสุด'];

function ensureLogfileSheet() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sheet = ss.getSheetByName(SHEET_LOGFILE);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_LOGFILE);
    sheet.getRange(1, 1, 1, LOGFILE_HEADERS.length).setValues([LOGFILE_HEADERS]);
  } else if (sheet.getLastColumn() < LOGFILE_HEADERS.length) {
    sheet.getRange(1, 1, 1, LOGFILE_HEADERS.length).setValues([LOGFILE_HEADERS]);
  }
  return sheet;
}

// สำรองข้อมูลแถวเดิมก่อนแก้ไขหรือลบ หากเขียน logfile ไม่สำเร็จให้หยุดรายการหลัก
function backupSheetRow(sheet, row, action, actor, recordId) {
  if (!sheet) throw new Error('ไม่พบชีตสำหรับสำรองข้อมูล');
  row = Number(row);
  if (!row || row < 2 || row > sheet.getLastRow()) throw new Error('ไม่พบแถวข้อมูลที่ต้องการสำรอง');
  const values = sheet.getRange(row, 1, 1, Math.max(sheet.getLastColumn(), 1)).getValues()[0];
  if (sheet.getName() === SHEET_USERS) values[1] = '[REDACTED]'; // ห้ามคัดลอกรหัสผ่านลง log
  ensureLogfileSheet().appendRow([new Date(), String(action || ''), sheet.getName(), row, String(recordId || values[1] || ''), String(actor || ''), JSON.stringify(values)]);
}

function getPing() { return 'pong ' + new Date().toISOString(); }

// ตอบเป็นข้อความเท่านั้น ห้ามกลับไปใช้ HtmlService: หน้า HTML ของ Apps Script เปิดให้ผู้เข้าชม
// เรียกฟังก์ชันใดก็ได้ในโปรเจกต์ผ่าน google.script.run โดยไม่ผ่านการตรวจสิทธิ์ใน doPost
function doGet() {
  return ContentService.createTextOutput('API ระบบนิเทศออนไลน์ สถานศึกษาเอกชนในระบบ จ.นราธิวาส')
    .setMimeType(ContentService.MimeType.TEXT);
}

// สิทธิ์ของแต่ละ action (ตรวจใน auth.js) — เพิ่ม action ใหม่ต้องระบุ access เสมอ
function apiRoutes_() {
  return {
    login: { access: 'public', run: p => loginUser(p) },
    register: { access: 'public', run: p => registerUser(p) },
    getPing: { access: 'public', run: () => ({ success: true, message: getPing() }) },
    getSchoolListPublic: { access: 'public', run: () => getSchoolList() },
    getStatsPublic: { access: 'public', run: () => getStatsSchool(true) },

    getSchoolList: { access: 'user', run: () => getSchoolList() },
    getStatsSchool: { access: 'user', run: () => getStatsSchool() },
    getSchoolData: { access: 'user', run: p => getSchoolData(p) },
    getSchoolEvaluations: { access: 'user', run: (p, user) => getSchoolEvaluations(p, user) },
    saveSchoolEvaluation: { access: 'user', run: (p, user) => withWriteLock_(() => saveSchoolEvaluation(p, user)) },
    getAreaEvaluations: { access: 'user', run: (p, user) => getAreaEvaluations(p, user) },
    saveAreaEvaluation: { access: 'user', run: (p, user) => withWriteLock_(() => saveAreaEvaluation(p, user)) },
    updateAreaEvaluation: { access: 'user', run: (p, user) => withWriteLock_(() => updateAreaEvaluation(p, user)) },
    deleteAreaEvaluation: { access: 'user', run: (p, user) => withWriteLock_(() => deleteAreaEvaluation(p, user)) },
    saveSchoolPin: { access: 'user', run: (p, user) => withWriteLock_(() => saveSchoolPin(p, user)) },
    getUploads: { access: 'user', run: p => getUploads(p) },
    getUploadFile: { access: 'user', run: p => getUploadFile(p) },
    uploadFile: { access: 'user', run: (p, user) => uploadFile(p, user) },
    deleteUpload: { access: 'user', run: (p, user) => deleteUpload(p, user) },
    chat: { access: 'user', run: p => processChatbot(p) },

    getUsers: { access: 'admin', run: () => listUsers_() },
    setUserStatus: {
      access: 'admin',
      run: (p, user) => changeUserStatus_(p, (sheet, row, target) => backupSheetRow(sheet, row, 'USER_STATUS_EDIT_BEFORE', user.username, target))
    },
    deleteSchoolEvaluation: { access: 'admin', run: (p, user) => withWriteLock_(() => deleteSchoolEvaluation(p, user)) },
    debugSchools: { access: 'admin', run: () => debugSchools() }
  };
}

function doPost(e) {
  try {
    const req = JSON.parse(e.postData.contents);
    const res = req.action === 'logout'
      ? logoutUser_(req.token)
      : dispatchSecure_(apiRoutes_(), req.action, req.payload, req.token);

    return ContentService.createTextOutput(JSON.stringify(res))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify(serverError_(error)))
      .setMimeType(ContentService.MimeType.JSON);
  }
}


// --- เตรียมชีต DATA_SCHOOL + ADDR_SCHOOL (สร้างถ้ายังไม่มี + จัดเรียง Header) ---
function ensureSheets() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let data = ss.getSheetByName(SHEET_DATA_SCHOOL);
  if(!data) {
    data = ss.insertSheet(SHEET_DATA_SCHOOL);
    data.getRange(1, 1, 1, DATA_HEADERS.length).setValues([DATA_HEADERS]);
  } else {
    data.getRange(1, 1, 1, DATA_HEADERS.length).setValues([DATA_HEADERS]);
  }

  const ADDR_HEADERS = ['รหัส','ชื่อโรงเรียน','ที่อยู่','อำเภอ','ตำบล','โทรศัพท์','รูปแบบ','ผู้บริหาร','จำนวนครู','จำนวนนักเรียน','พิกัดแผนที่'];
  const addr = ss.getSheetByName(SHEET_ADDR_SCHOOL);
  if(!addr) {
    const ns = ss.insertSheet(SHEET_ADDR_SCHOOL);
    ns.getRange(1, 1, 1, ADDR_HEADERS.length).setValues([ADDR_HEADERS]);
  } else if(addr.getLastRow() < SCHOOL_DATA_START_ROW) {
    addr.getRange(1, 1, 1, ADDR_HEADERS.length).setValues([ADDR_HEADERS]);
  }
  return ss;
}

function formatDate(d) {
  if(!d) return '';
  if(!(d instanceof Date)) d = new Date(d);
  const pad = n => ('0' + n).slice(-2);
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' +
         pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
}

// --- ดึงประวัติการนิเทศของโรงเรียนที่เลือก (จาก DATA_SCHOOL) ---
function getSchoolEvaluations(id, user) {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  id = String(id).trim();
  const list = [];

  const sheet = ss.getSheetByName(SHEET_DATA_SCHOOL);
  if(sheet) {
    const lastRow = sheet.getLastRow();
    if(lastRow >= 2) {
      const rows = sheet.getRange(2, 1, lastRow - 1, DATA_HEADERS.length).getValues();
      for(let i = 0; i < rows.length; i++) {
        if(String(rows[i][1]).trim() === id) {
          let details = null;
          try { details = JSON.parse(rows[i][11] || 'null'); } catch(e) { details = null; }
          list.push({
            row: i + 2,
            timestamp: formatDate(rows[i][0]),
            id: rows[i][1],
            name: rows[i][2],
            form: String(rows[i][3] || ''),
            s1: rows[i][4],
            s2: rows[i][5],
            s3: rows[i][6],
            s4: rows[i][7],
            totalScore: rows[i][8],
            pct: rows[i][9],
            level: rows[i][10],
            details: details,
            supervisor: rows[i][12],
            canEdit: canEditRecord_(user, rows[i][12], details),
            lastEdit: formatDate(rows[i][13]),
            lastEditor: rows[i][14]
          });
        }
      }
    }
  }
  list.sort((a, b) => a.timestamp < b.timestamp ? 1 : -1);
  return {success: true, data: list};
}

// --- รายชื่อสถานศึกษา (ADDR_SCHOOL แถว 2 เป็นต้นไป) ---
function getSchoolList() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const sheet = ss.getSheetByName(SHEET_ADDR_SCHOOL);
  if(!sheet) return {success: true, data: []};
  const lastRow = sheet.getLastRow();
  if(lastRow < SCHOOL_DATA_START_ROW) return {success: true, data: []};
  const rows = sheet.getRange(SCHOOL_DATA_START_ROW, 1, lastRow - SCHOOL_DATA_START_ROW + 1, SCHOOL_ADDR_COLS).getValues();
  const list = [];
  for(let i = 0; i < rows.length; i++) {
    if(String(rows[i][0]).trim() === '') continue;
    list.push({
      id: String(rows[i][0]).trim(),
      name: String(rows[i][1] || ''),
      address: String(rows[i][2] || ''),
      dist: String(rows[i][3] || ''),
      subdist: String(rows[i][4] || ''),
      phone: String(rows[i][5] || ''),
      form: normalizeForm(rows[i][6]),
      admin: String(rows[i][7] || ''),
      staff: String(rows[i][8] || ''),
      students: String(rows[i][9] || ''),
      coords: String(rows[i][10] || '')
    });
  }
  return {success: true, data: list};
}

// --- ข้อมูลรายละเอียดของโรงเรียนที่เลือก ---
function getSchoolData(id) {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  id = String(typeof id === 'object' && id !== null ? (id.id || '') : id).trim();
  const sheet = ss.getSheetByName(SHEET_ADDR_SCHOOL);
  if(sheet) {
    const lastRow = sheet.getLastRow();
    if(lastRow >= SCHOOL_DATA_START_ROW) {
      const rows = sheet.getRange(SCHOOL_DATA_START_ROW, 1, lastRow - SCHOOL_DATA_START_ROW + 1, SCHOOL_ADDR_COLS).getValues();
      for(let i = 0; i < rows.length; i++) {
        if(String(rows[i][0]).trim() === id) {
          return {
            success: true,
            data: {
              row: i + SCHOOL_DATA_START_ROW,
              id: rows[i][0], name: rows[i][1], address: rows[i][2],
              dist: rows[i][3], subdist: rows[i][4], phone: rows[i][5],
              form: normalizeForm(rows[i][6]),
              admin: rows[i][7], staff: rows[i][8], students: rows[i][9],
              coords: String(rows[i][10] || '')
            }
          };
        }
      }
    }
  }
  return {success: false, message: "ไม่พบข้อมูลโรงเรียน"};
}

// --- บันทึกพิกัดแผนที่ลงคอลัมน์ K ของ ADDR_SCHOOL (ไม่แตะคอลัมน์อื่น) ---
function saveSchoolPin(payload, user) {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const p = (typeof payload === 'object' && payload !== null) ? payload : {};
  const id = String(p.id || '').trim();
  const coords = String(p.coords || '').trim();
  if (!id) return {success: false, message: 'ไม่พบรหัสโรงเรียน'};
  if (!coords) return {success: false, message: 'ไม่พบพิกัดแผนที่'};
  const sheet = ss.getSheetByName(SHEET_ADDR_SCHOOL);
  if (!sheet) return {success: false, message: 'ไม่พบชีต ADDR_SCHOOL'};
  const lastRow = sheet.getLastRow();
  if (lastRow < SCHOOL_DATA_START_ROW) return {success: false, message: 'ไม่มีข้อมูลโรงเรียน'};
  const ids = sheet.getRange(SCHOOL_DATA_START_ROW, 1, lastRow - SCHOOL_DATA_START_ROW + 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0]).trim() === id) {
      try {
        backupSheetRow(sheet, SCHOOL_DATA_START_ROW + i, 'PIN_EDIT_BEFORE', supervisorLabel_(user), id);
      } catch (backupError) {
        return { success: false, message: 'สำรองข้อมูลก่อนแก้ไขพิกัดไม่สำเร็จ จึงยกเลิกการแก้ไข: ' + backupError.message };
      }
      sheet.getRange(SCHOOL_DATA_START_ROW + i, 11).setValue(cellText_(coords));
      return {success: true, message: 'บันทึกพิกัดแผนที่เรียบร้อย'};
    }
  }
  return {success: false, message: 'ไม่พบรหัสโรงเรียนในข้อมูล'};
}

// --- บันทึก/แก้ไขผลการนิเทศ + อัปเดตข้อมูลโรงเรียนเฉพาะช่องที่แก้ (พิกัดมีคำสั่งแยก) ---
const SCHOOL_REGISTER_COLUMNS = { name: 2, address: 3, dist: 4, subdist: 5, phone: 6, form: 7, admin: 8, staff: 9, students: 10 };
function saveSchoolEvaluation(payload, user) {
  payload = payload || {};
  const t = payload.schoolData || {};
  const e = payload.evalData || {};
  const id = String(t.id || '').trim();
  const isEdit = !!payload.editRow;
  const requestId = requestIdOf_(payload);
  const checked = checkScores_(e, ['s1', 's2', 's3', 's4']);
  if (checked.error) return { success: false, message: checked.error };

  const ss = ensureSheets();
  const addrSheet = ss.getSheetByName(SHEET_ADDR_SCHOOL);
  const dataSheet = ss.getSheetByName(SHEET_DATA_SCHOOL);
  const addrRow = findIdRow_(addrSheet, 1, SCHOOL_DATA_START_ROW, id, t.row);
  if (!isEdit && !addrRow) return { success: false, message: 'ไม่พบรหัสโรงเรียนในทะเบียน กรุณาเลือกโรงเรียนใหม่' };
  const supervisor = supervisorLabel_(user); // จาก session ไม่ใช้ชื่อที่หน้าเว็บส่งมา
  const now = new Date();
  const details = {
    formType: e.formType || '',
    round: e.round || '',
    answers: e.answers || {},
    notes: e.notes || {},
    multiVals: e.multiVals || {},
    basic: e.basic || {},
    strengths: e.strengths || [],
    develop: e.develop || [],
    support: e.support || [],
    agreements: e.agreements || [],
    followUp: e.followUp || {},
    fiveQ: e.fiveQ || {},
    sigAdmin: e.sigAdmin || '',
    sigLead: e.sigLead || '',
    sigRecord: e.sigRecord || '',
    evalDate: e.evalDate || '',
    comment: e.comment || ''
  };

  let row = 0;
  if (isEdit) {
    row = findRecordRow_(dataSheet, id, payload.editRow, payload.editTimestamp);
    if (!row) return RECORD_GONE;
  } else {
    const saved = findSavedRow_(dataSheet, id, user, requestId, details, 12, e.formType);
    if (saved && saved.same) return { success: true, duplicate: true, message: 'รายการนี้บันทึกไว้แล้ว ระบบไม่ได้บันทึกซ้ำ' };
    if (saved) row = saved.row;
  }
  const old = row ? dataSheet.getRange(row, 1, 1, DATA_HEADERS.length).getValues()[0] : null;
  const oldDetails = old ? parseDetails_(old[11]) : {};
  if (old && !canEditRecord_(user, old[12], oldDetails)) return NOT_OWNER;
  details._meta = Object.assign({}, old ? oldDetails._meta : { owner: user.username, requestId: requestId });
  if (old) { details._meta.editedBy = user.username; details._meta.editedAt = formatDate(now); }
  const detailsJSON = JSON.stringify(details);
  const tooLong = detailsTooLong_(detailsJSON);
  if (tooLong) return { success: false, message: tooLong };

  const register = addrRow ? registerChanges_(addrSheet, addrRow, SCHOOL_REGISTER_COLUMNS, ['staff', 'students'], t, payload.schoolBase) : { cells: [] };
  if (register.error) return { success: false, message: register.error };
  try {
    if (old) backupSheetRow(dataSheet, row, 'EDIT_BEFORE', supervisor, id);
    if (register.cells.length) backupSheetRow(addrSheet, addrRow, 'EDIT_ADDR_BEFORE', supervisor, id);
  } catch (backupError) {
    return { success: false, message: 'สำรองข้อมูลก่อนแก้ไขไม่สำเร็จ จึงยกเลิกการแก้ไข: ' + backupError.message };
  }
  writeCells_(addrSheet, addrRow, register.cells);

  const result = [cellText_(e.formType)].concat(checked.scores, checked.total, checked.pct, checked.level, detailsJSON);
  const registerNote = register.cells.length ? ' และปรับปรุงทะเบียนโรงเรียนแล้ว' : '';
  if (old) {
    dataSheet.getRange(row, 4, 1, 9).setValues([result]);
    dataSheet.getRange(row, 14, 1, 2).setValues([[now, cellText_(supervisor)]]);
    return {
      success: true,
      message: 'แก้ไขผลการนิเทศเรียบร้อยแล้ว' + registerNote + '<br>แก้ไขครั้งล่าสุด: ' + formatDate(now) + ' โดย ' + supervisor,
      lastEdit: formatDate(now),
      lastEditor: supervisor
    };
  }
  dataSheet.appendRow([now, registerId_(addrSheet, addrRow, 1), cellText_(t.name)].concat(result, cellText_(supervisor), now, cellText_(supervisor)));
  return { success: true, message: 'บันทึกผลการนิเทศเรียบร้อยแล้ว' + registerNote, lastEdit: formatDate(now), lastEditor: supervisor };
}

// --- ผู้ดูแลระบบ: ลบบันทึกผลนิเทศ (แถวใน DATA_SCHOOL) ---
function deleteSchoolEvaluation(payload, user) {
  const p = (typeof payload === 'object' && payload !== null) ? payload : {};
  const ds = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_DATA_SCHOOL);
  if (!ds) return {success: false, message: 'ไม่พบชีต DATA_SCHOOL'};
  const row = findRecordRow_(ds, p.id, p.row, p.timestamp);
  if (!row) return RECORD_GONE;
  try {
    const recordId = ds.getRange(row, 2).getValue();
    backupSheetRow(ds, row, 'DELETE_BEFORE', user.username, recordId);
  } catch (backupError) {
    return { success: false, message: 'สำรองข้อมูลก่อนลบไม่สำเร็จ จึงยกเลิกการลบ: ' + backupError.message };
  }
  ds.deleteRow(row);
  return {success: true, message: 'ลบผลการนิเทศเรียบร้อยแล้ว'};
}

// --- debug: ดู row count และข้อมูลดิบ ---
function debugSchools() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const addr = ss.getSheetByName(SHEET_ADDR_SCHOOL);
  if (!addr) return { success: true, message: 'no sheet' };
  const lastRow = addr.getLastRow();
  const totalCols = addr.getLastColumn();
  // อ่านข้อมูลตั้งแต่แถวเริ่มต้น โดยจำกัดผลตรวจไว้ 200 แถว
  const dataRows = Math.max(0, lastRow - SCHOOL_DATA_START_ROW + 1);
  const maxRows = Math.min(200, dataRows);
  const vals = maxRows ? addr.getRange(SCHOOL_DATA_START_ROW, 1, maxRows, SCHOOL_ADDR_COLS).getValues() : [];
  let count = 0;
  const emptyIds = [];
  for (let i = 0; i < vals.length; i++) {
    const id = String(vals[i][0]).trim();
    if (id === '') { emptyIds.push(i + SCHOOL_DATA_START_ROW); continue; }
    count++;
  }
  return { success: true, lastRow, totalCols, SCHOOL_ADDR_COLS, maxRows, totalDataRows: vals.length, nonEmptyIds: count, emptyIdRows: emptyIds };
}

// --- สถิติระบบนิเทศโรงเรียนเอกชน (ADDR_SCHOOL + DATA_SCHOOL + USERS) ---
// ร้อยละส่วนที่ 1 ของแบบนิเทศทั่วไประดับพื้นที่: รวมข้อ 1-22 / 44 ตามคู่มือ (N/A = 0 เหมือนแบบเต็มรูปแบบ)
// ตอบไม่ครบ 22 ข้อคืนค่า null เพื่อไม่ให้ดึงค่าเฉลี่ยลงโดยไม่ตรงความจริง
function areaPercent_(ratings) {
  let sum = 0;
  for (let n = 1; n <= 22; n++) {
    const v = ratings && ratings[n];
    if (v === undefined || v === null || v === '') return null;
    sum += Number(v) || 0;
  }
  return Math.round(sum / 44 * 100);
}
function levelOfPercent_(pct) {
  return pct >= 80 ? 'ดีมาก' : pct >= 60 ? 'ดี' : pct >= 40 ? 'พอใช้' : 'ต้องปรับปรุง';
}

// isPublic: หน้าสาธารณะได้เฉพาะภาพรวม ไม่เปิดเผยคะแนนรายโรงเรียนของแบบระดับพื้นที่
function getStatsSchool(isPublic) {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let totalSchools = 0, totalEval = 0, areaEval = 0, sumPct = 0, sumPctN = 0;
  let staff = 0, students = 0;
  const typeCount = { 'แบบสอนสามัญ': 0, 'แบบสอนสามัญควบคู่ศาสนาอิสลาม': 0, 'การศึกษาสงเคราะห์': 0 };
  const levelCounts = { 'ดีมาก': 0, 'ดี': 0, 'พอใช้': 0, 'ต้องปรับปรุง': 0 };
  const latest = [];

  const addr = ss.getSheetByName(SHEET_ADDR_SCHOOL);
  if(addr) {
    const lastRow = addr.getLastRow();
    if(lastRow >= SCHOOL_DATA_START_ROW) {
      const vals = addr.getRange(SCHOOL_DATA_START_ROW, 1, lastRow - SCHOOL_DATA_START_ROW + 1, SCHOOL_ADDR_COLS).getValues();
      for(let i = 0; i < vals.length; i++) {
        if(String(vals[i][0]).trim() === '') continue;
        totalSchools++;
        staff += Number(vals[i][8]) || 0;
        students += Number(vals[i][9]) || 0;
        const f = normalizeForm(vals[i][6]);
        if(f) typeCount[f] = (typeCount[f] || 0) + 1;
      }
    }
  }

  const data = ss.getSheetByName(SHEET_DATA_SCHOOL);
  if(data) {
    const lastRow = data.getLastRow();
    if(lastRow >= 2) {
      const vals = data.getRange(2, 1, lastRow - 1, DATA_HEADERS.length).getValues();
      for(let i = 0; i < vals.length; i++) {
        if(String(vals[i][0] || '') === '') continue;
        totalEval++;
        const pct = Number(vals[i][9]);
        if(!isNaN(pct) && vals[i][9] !== '') {
          sumPct += pct; sumPctN++;
          const lv = String(vals[i][10] || '').trim();
          if(levelCounts[lv] !== undefined) levelCounts[lv]++;
        }
        latest.push({
          at: new Date(vals[i][0]).getTime() || 0,
          timestamp: formatDate(vals[i][0]),
          id: vals[i][1], name: vals[i][2],
          form: vals[i][3], pct: vals[i][9], level: vals[i][10]
        });
      }
    }
  }

  const area = ss.getSheetByName(SHEET_AREA_EVALUATIONS);
  if(area && area.getLastRow() >= 2) {
    const vals = area.getRange(2, 1, area.getLastRow() - 1, AREA_EVALUATION_HEADERS.length).getValues();
    for(let i = 0; i < vals.length; i++) {
      if(String(vals[i][1] || '').trim() === '') continue;
      totalEval++; areaEval++;
      let details = {};
      try { details = JSON.parse(vals[i][5] || '{}') || {}; } catch (e) {}
      const pct = areaPercent_(details.ratings);
      const level = pct === null ? '' : levelOfPercent_(pct);
      if(pct !== null) { sumPct += pct; sumPctN++; levelCounts[level]++; }
      latest.push({
        at: new Date(vals[i][0]).getTime() || 0,
        timestamp: formatDate(vals[i][0]),
        id: vals[i][1], name: vals[i][2], form: 'นิเทศทั่วไประดับพื้นที่',
        pct: pct === null || isPublic ? '' : pct, level: isPublic ? '' : level
      });
    }
  }
  latest.sort((a, b) => b.at - a.at);

  let totalUsers = 0;
  const users = ss.getSheetByName(SHEET_USERS);
  if(users) {
    const lastRow = users.getLastRow();
    if(lastRow >= 2) {
      const vals = users.getRange(2, 1, lastRow, 6).getValues();
      for(let i = 0; i < vals.length; i++) {
        if(String(vals[i][0] || '').trim() !== '') totalUsers++;
      }
    }
  }

  return {
    success: true,
    data: {
      totalSchools: totalSchools,
      totalEval: totalEval,
      areaEval: areaEval,
      totalUsers: totalUsers,
      staff: staff,
      students: students,
      typeCount: typeCount,
      avgPct: sumPctN ? Math.round(sumPct / sumPctN) : 0,
      levelCounts: levelCounts,
      latest: latest.slice(0, 10).map(({ at, ...rest }) => rest)
    }
  };
}

// ============================================================
// ไฟล์หลักฐาน (อัปโหลดเก็บใน Drive โฟลเดอร์ opec-uploads — แยกโฟลเดอร์ย่อยตามรหัสโรงเรียน)
// ============================================================
function uploadFolder() {
  return DriveApp.getFolderById(DRIVE_FOLDER_ID);
}
// เรียกใช้ครั้งเดียวจาก Apps Script Editor เพื่อขออนุมัติสิทธิ์ Google Drive
function authorizeDriveAccess() {
  ScriptApp.requireScopes(ScriptApp.AuthMode.FULL, ['https://www.googleapis.com/auth/drive']);
  const folder = uploadFolder();
  const result = { success: true, folderId: folder.getId(), folderName: folder.getName(), driveScope: 'granted' };
  console.log(JSON.stringify(result));
  return result;
}
// เรียกจาก Editor เท่านั้น: ปิดการแชร์แบบ "ทุกคนที่มีลิงก์" ของที่เก็บข้อมูลนิเทศ (ไม่ลบไฟล์ ไม่ถอดสิทธิ์รายบัญชี)
// รันซ้ำได้ โฟลเดอร์แม่ต้องปิดก่อนเพราะไฟล์ข้างในรับสิทธิ์สืบทอด
function closePublicSharing() {
  const folder = id => DriveApp.getFolderById(id), file = id => DriveApp.getFileById(id);
  const PRIVATE = DriveApp.Access.PRIVATE, LINK = DriveApp.Access.ANYONE_WITH_LINK;
  const lines = [
    ['โฟลเดอร์แม่', folder, '1wn8-ezsaGWznPEmW-HzIOSj7TgdRYKdN', PRIVATE],
    ['โฟลเดอร์หลักฐานเอกชน', folder, DRIVE_FOLDER_ID, PRIVATE],
    ['โฟลเดอร์อัปโหลดตาดีกา', folder, '1VtD4QR04CNQ8haJTPsu-k7uqWwIPvc17', PRIVATE],
    ['โฟลเดอร์อัปโหลดปอเนาะ', folder, '1dOhXS2i6iKO4_sT97ilspJhNLHYk1r15', PRIVATE],
    ['ชีตกลาง', file, SHEET_ID, PRIVATE],
    ['ชีตมัธยมศึกษา', file, '1ojkushQJ6-ueIvmTwhxqOQbsYAXMzVNMKS-UcyKfAQ0', PRIVATE],
    // เอกสารที่หน้าเว็บทั้งสามระบบมีปุ่มดาวน์โหลดสาธารณะ
    ['แผนนิเทศเอกชน (PDF)', file, '1gVkRj1wq8TjmxEZfq7cLJ035yUggpMaQ', LINK],
    ['แผนนิเทศปอเนาะ (PDF)', file, '1nuGVzZshKssSgGjSSEkkWkDU8FVSkwTP', LINK],
    ['แผนนิเทศตาดีกา (PDF)', file, '1qm2s3AO5r7A2h7HKuUnB_QmI5tKuTJVC', LINK]
  ].map(([label, open, id, access]) => {
    try {
      open(id).setSharing(access, DriveApp.Permission.VIEW);
      const ok = open(id).getSharingAccess() === access;
      return (ok ? 'สำเร็จ' : 'ไม่สำเร็จ') + ': ' + label + (access === LINK ? ' เปิดให้ดาวน์โหลด' : ' ปิดแชร์');
    } catch (e) {
      return 'ไม่สำเร็จ: ' + label + ' - ' + e.message;
    }
  });
  const summary = lines.join('\n');
  console.log(summary);
  return summary;
}
// เรียกจาก Editor เท่านั้น: ตรวจการสร้างโฟลเดอร์/ไฟล์ด้วยข้อมูลทดสอบ แล้วนำไปไว้ในถังขยะ
function verifyUploadAccess() {
  authorizeDriveAccess();
  let probe;
  try {
    probe = uploadFolder().createFolder('_permission-check-' + Utilities.getUuid());
    const file = probe.createFile(Utilities.newBlob('OPEC upload permission check', 'text/plain', 'permission-check.txt'));
    const result = { success: file.getSize() > 0, createFolder: true, createFile: true };
    console.log(JSON.stringify(result));
    return result;
  } finally {
    if (probe) probe.setTrashed(true);
  }
}
function driveUploadError(error) {
  const message = String(error && error.message || error || 'ไม่ทราบสาเหตุ');
  if (/googleapis\.com\/auth\/drive|Authorization is required|อนุญาตให้เรียกใช้ DriveApp/i.test(message)) {
    return { success: false, code: 'DRIVE_AUTH_REQUIRED', message: 'บัญชีผู้เผยแพร่ระบบยังไม่ได้อนุญาตสิทธิ์ Google Drive สำหรับจัดเก็บไฟล์ กรุณาแจ้งผู้ดูแลให้เรียกใช้ authorizeDriveAccess ใน Apps Script และอนุญาตสิทธิ์ Drive ก่อนลองใหม่' };
  }
  return { success: false, code: 'DRIVE_UPLOAD_ERROR', message: 'เข้าถึงไฟล์หลักฐานไม่สำเร็จ: ' + message };
}
function schoolFolder(schoolId, createIfMissing) {
  const base = uploadFolder();
  const it = base.getFoldersByName(schoolId);
  if (it.hasNext()) return it.next();
  if (!createIfMissing) return null;
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const existing = base.getFoldersByName(schoolId);
    return existing.hasNext() ? existing.next() : base.createFolder(schoolId);
  } finally {
    lock.releaseLock();
  }
}
function getUploads(payload) {
  const p = (typeof payload === 'object' && payload !== null) ? payload : {};
  const id = String(p.schoolId || '').trim();
  if (!id) return { success: false, message: 'ไม่พบรหัสโรงเรียน' };
  try {
    const folder = schoolFolder(id, false);
    if (!folder) return { success: true, data: [] };
    const list = [];
    const it = folder.getFiles();
    while (it.hasNext()) {
      const f = it.next();
      list.push({
        id: f.getId(),
        name: f.getName(),
        sizeKb: Math.max(1, Math.round(f.getSize() / 1024)),
        date: formatDate(f.getDateCreated()),
        mime: f.getMimeType(),
        urll: f.getUrl(),
        dl: f.getDownloadUrl()
      });
    }
    return { success: true, data: list.sort((a, b) => a.date < b.date ? 1 : -1) };
  } catch (error) {
    return driveUploadError(error);
  }
}
function uploadFile(payload, user) {
  const p = (typeof payload === 'object' && payload !== null) ? payload : {};
  const id = String(p.schoolId || '').trim();
  const filename = String(p.filename || '').trim();
  const data64 = String(p.data64 || '').replace(/\s+/g, '');
  if (!id) return { success: false, message: 'ไม่พบรหัสโรงเรียน' };
  if (!filename || !data64) return { success: false, message: 'ไม่พบข้อมูลไฟล์' };
  const allowedTypes = {
    jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', pdf: 'application/pdf',
    doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  };
  const extension = filename.split('.').pop().toLowerCase();
  if (!Object.prototype.hasOwnProperty.call(allowedTypes, extension)) {
    return { success: false, message: 'รองรับเฉพาะ JPG, JPEG, PNG, PDF, Word (.doc/.docx) และ Excel (.xls/.xlsx)' };
  }
  const mime = String(p.mime || '').toLowerCase().split(';')[0].trim();
  if (mime && mime !== 'application/octet-stream' && mime !== allowedTypes[extension] && !(extension === 'jpg' && mime === 'image/jpg')) {
    return { success: false, message: 'ชนิดไฟล์ไม่ตรงกับนามสกุล กรุณาเลือกไฟล์ต้นฉบับอีกครั้ง' };
  }
  const maxBytes = 8 * 1024 * 1024;
  if (data64.length > Math.ceil(maxBytes / 3) * 4) return { success: false, message: 'ไฟล์ใหญ่เกิน 8MB' };
  // ตรวจสอบว่าโรงเรียนมีในระบบ
  const inList = getSchoolList().data || [];
  let found = false;
  for (let i = 0; i < inList.length; i++) { if (inList[i].id === id) { found = true; break; } }
  if (!found) return { success: false, message: 'ไม่พบรหัสโรงเรียนในข้อมูล' };
  try {
    const bytes = Utilities.base64Decode(data64);
    if (!bytes.length) return { success: false, message: 'ไฟล์ว่างหรือข้อมูลไฟล์ไม่ถูกต้อง' };
    if (bytes.length > maxBytes) return { success: false, message: 'ไฟล์ใหญ่เกิน 8MB' };
    const blob = Utilities.newBlob(bytes, allowedTypes[extension], filename);
    const file = schoolFolder(id, true).createFile(blob);
    if (user) file.setDescription(UPLOADER_TAG + user.username); // ใช้ตรวจสิทธิ์ตอนลบ
    return { success: true, message: 'อัปโหลด "' + filename + '" เรียบร้อยแล้ว', file: { id: file.getId(), name: file.getName() } };
  } catch (e) {
    return driveUploadError(e);
  }
}
// หาไฟล์เฉพาะในโฟลเดอร์ของโรงเรียนที่ระบุ จึงเข้าถึงไฟล์อื่นใน Drive ไม่ได้
function findUpload_(schoolId, fileId) {
  const folder = schoolFolder(schoolId, false);
  const it = folder ? folder.getFiles() : null;
  while (it && it.hasNext()) {
    const f = it.next();
    if (f.getId() === fileId) return f;
  }
  return null;
}
// ส่งเนื้อไฟล์ผ่าน API ให้ผู้ที่เข้าสู่ระบบแล้ว เพราะโฟลเดอร์ใน Drive ไม่แชร์สาธารณะ
function getUploadFile(payload) {
  const p = (typeof payload === 'object' && payload !== null) ? payload : {};
  const fileId = String(p.id || '').trim();
  const schoolId = String(p.schoolId || '').trim();
  if (!fileId || !schoolId) return { success: false, message: 'ข้อมูลไม่ครบถ้วน' };
  try {
    const file = findUpload_(schoolId, fileId);
    if (!file) return { success: false, message: 'ไม่พบไฟล์นี้ในโฟลเดอร์ของโรงเรียน' };
    if (file.getSize() > 20 * 1024 * 1024) return { success: false, message: 'ไฟล์ใหญ่เกิน 20MB กรุณาติดต่อผู้ดูแลระบบ' };
    return { success: true, data: { name: file.getName(), mime: file.getMimeType(), data64: Utilities.base64Encode(file.getBlob().getBytes()) } };
  } catch (e) {
    return driveUploadError(e);
  }
}
// ลบได้เฉพาะผู้ดูแลระบบหรือผู้อัปโหลด และเฉพาะไฟล์ในโฟลเดอร์ของโรงเรียนที่ระบุ
const UPLOADER_TAG = 'uploader:';
function deleteUpload(payload, user) {
  const p = (typeof payload === 'object' && payload !== null) ? payload : {};
  const fileId = String(p.id || '').trim();
  const schoolId = String(p.schoolId || '').trim();
  if (!fileId || !schoolId) return { success: false, message: 'ข้อมูลไม่ครบถ้วน' };
  try {
    const file = findUpload_(schoolId, fileId);
    if (!file) return { success: false, message: 'ไม่พบไฟล์นี้ในโฟลเดอร์ของโรงเรียน' };
    if (user.role !== ROLE_ADMIN && file.getDescription() !== UPLOADER_TAG + user.username) {
      return { success: false, message: 'ลบได้เฉพาะผู้อัปโหลดไฟล์หรือผู้ดูแลระบบ' };
    }
    file.setTrashed(true);
    return { success: true, message: 'ลบไฟล์เรียบร้อยแล้ว' };
  } catch (e) {
    return driveUploadError(e);
  }
}

// ============================================================
// ผู้ช่วย AI "นิเทศก์" — ใช้ Gemini API (key จาก Script Properties: geminiKey / GEMINI_API_KEY)
// ============================================================
function getGeminiApiKey() {
  const k = PropertiesService.getScriptProperties().getProperty('geminiKey') || PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
  return k ? String(k).trim() : '';
}

function getSystemSettings() {
  const p = PropertiesService.getScriptProperties();
  const geminiKey = p.getProperty('geminiKey') || p.getProperty('GEMINI_API_KEY') || '';
  return {
    geminiKey: String(geminiKey).trim(),
    models: ['gemini-3.5-flash', 'gemini-3-flash', 'gemini-3.1-flash-lite', 'gemini-1.5-flash']
  };
}

function processChatbot(userMessage) {
  const msg = String(userMessage || '').toLowerCase();
  const settings = getSystemSettings();

  if (!settings.geminiKey || settings.geminiKey.trim() === '') {
    return { reply: offlineChatReply(msg) };
  }

  const contextData = fetchStatisticsForAISchool();
  return { reply: callGeminiAPI(userMessage, contextData, settings) };
}

function offlineChatReply(msg) {
  if (msg.includes('สวัสดี') || msg.includes('hello') || msg.includes('hi') || msg.includes('เป็นใคร') || msg.includes('อะไร') || msg.includes('ชื่ออะไร') || msg.length <= 10) {
    return 'สวัสดีครับ/ค่ะ ฉันคือ "นิเทศก์ AI" ผู้ช่วยระบบนิเทศออนไลน์สถานศึกษาเอกชนในระบบ จ.นราธิวาส<br>ยินดีให้คำแนะนำเกี่ยวกับเครื่องมือนิเทศ 6 ฉบับ ส่วนประเด็นการนิเทศ 9 ส่วน เกณฑ์การให้คะแนน (2/1/0/N-A) วงรอบการนิเทศ (ปีละ 2 ครั้ง) และวิธีสรุปผลได้เลยครับ';
  }
  if (msg.includes('เครื่องมือ') || msg.includes('ฉบับ') || msg.includes('ชุด')) {
    return 'เครื่องมือกลาง 6 ฉบับของจังหวัดครับ:<br>1) แบบข้อมูลพื้นฐานสถานศึกษา<br>2) แบบนิเทศการบริหารและระบบคุณภาพ<br>3) แบบนิเทศหลักสูตรและการจัดการเรียนรู้<br>4) แบบตรวจเยี่ยมหรือสังเกตการจัดการเรียนรู้ในชั้นเรียน<br>5) แบบสะท้อนผลและแผนพัฒนาเฉพาะประเด็น<br>6) แบบติดตามความก้าวหน้าและผลลัพธ์';
  }
  if (msg.includes('ส่วน') || msg.includes('ประเด็น') || msg.includes('ด้าน')) {
    return 'แบบนิเทศระดับพื้นที่ ประกอบด้วย 9 ส่วนครับ:<br>ส่วนที่ 1 ประเด็นกลางทุกโรงเรียน (5 ด้าน: บริหาร/หลักสูตร/จัดการเรียนรู้/วัดประเมินผล/ผลผู้เรียน — ข้อ 1-22)<br>ส่วนที่ 2 เพิ่มเติมสำหรับสามัญควบคู่ศาสนา (ด้าน 6-7, ข้อ 23-30)<br>ส่วนที่ 3 ตรวจเยี่ยมชั้นเรียนฉบับสั้น (8 ข้อ)<br>ส่วนที่ 4 สุ่มตรวจผลการเรียนรู้ผู้เรียน (4 ข้อ)<br>ส่วนที่ 5 สรุปผลรายโรงเรียน (จุดแข็ง/ประเด็นพัฒนา)<br>ส่วนที่ 6 ความต้องการการสนับสนุน<br>ส่วนที่ 7 ข้อตกลงเพื่อการพัฒนา<br>ส่วนที่ 8 การติดตามในภาคเรียนถัดไป<br>ส่วนที่ 9 สรุป 5 คำถามก่อนจบการนิเทศ';
  }
  if (msg.includes('เกณฑ์') || msg.includes('คะแนน')) {
    return 'เกณฑ์คะแนนตามคู่มือครับ:<br>2 = ทำได้ชัดเจน (มีหลักฐานผลการปฏิบัติ)<br>1 = กำลังพัฒนา (ทำแล้วบางส่วน)<br>0 = ต้องได้รับการช่วยเหลือ<br>N/A = ไม่เกี่ยวข้องหรือไม่มีข้อมูล<br>ส่วนที่ 1 (ข้อ 1-22) มีค่าสูงสุด 44 คะแนน คิดเป็นร้อยละ: ≥80 = ดีมาก, 60-79 = ดี, 40-59 = พอใช้, <40 = ต้องปรับปรุง';
  }
  if (msg.includes('รอบ') || msg.includes('ครั้ง') || msg.includes('ภาคเรียน')) {
    return 'วงรอบการนิเทศปีการศึกษาละ 2 ครั้งครับ:<br>• ครั้งที่ 1 (ภาคเรียนที่ 1): ศึกษาสภาพ กำหนดประเด็นพัฒนา 1-3 เรื่อง<br>• ช่วงระหว่างภาคเรียน: สนับสนุน/Coaching/PLC ตามความเหมาะสม<br>• ครั้งที่ 2 (ภาคเรียนที่ 2): ติดตามการเปลี่ยนแปลง สรุปผลการพัฒนา เริ่มจากข้อตกลงครั้งก่อน ไม่ต้องประเมินใหม่ทั้งหมด';
  }
  if (msg.includes('ตรวจเยี่ยม') || msg.includes('ชั้นเรียน') || msg.includes('สังเกต')) {
    return 'การตรวจเยี่ยมชั้นเรียนใช้เวลา 30-45 นาทีต่อชั้นครับ เน้น 6 ประเด็น: ผู้เรียนเข้าใจเป้าหมาย/มีส่วนร่วม/ได้คิด-ลงมือ-สื่อสาร/กิจกรรมสัมพันธ์กับบทเรียน/ครูตรวจสอบความเข้าใจและให้ข้อมูลย้อนกลับ/มีหลักฐานผู้เรียนเกิดการเรียนรู้ พร้อมบันทึก ชั้นเรียน รายวิชา เรื่อง จำนวนผู้เรียน และระยะเวลาที่สังเกต';
  }
  if (msg.includes('ข้อตกลง') || msg.includes('พัฒน')) {
    return 'ส่วนที่ 7 ข้อตกลงเพื่อการพัฒนา ประกอบด้วยตาราง: ประเด็นที่จะพัฒนา / สิ่งที่จะดำเนินการ / ผู้รับผิดชอบ / ผู้สนับสนุน / หลักฐานที่จะดูครั้งต่อไป / กำหนดติดตาม ครับ';
  }
  return 'สวัสดีครับ ฉัน "นิเทศก์ AI" พร้อมช่วยเรื่องเกณฑ์คะแนน ส่วนการนิเทศทั้ง 9 ส่วน เครื่องมือ 6 ฉบับ วงรอบการนิเทศ และการสรุปผล ได้เลยครับ';
}

function fetchStatisticsForAISchool() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const sheet = ss.getSheetByName(SHEET_ADDR_SCHOOL);
  const stats = { count: 0, staff: 0, students: 0 };
  const lines = [];
  if (sheet) {
    const lastRow = sheet.getLastRow();
    if (lastRow >= SCHOOL_DATA_START_ROW) {
      const data = sheet.getRange(SCHOOL_DATA_START_ROW, 1, lastRow - SCHOOL_DATA_START_ROW + 1, SCHOOL_ADDR_COLS).getValues();
      for (let i = 0; i < data.length; i++) {
        if (String(data[i][0]).trim() === '') continue;
        stats.count++;
        stats.staff += Number(data[i][8]) || 0;
        stats.students += Number(data[i][9]) || 0;
        const f = String(data[i][6] || '').trim();
        lines.push("• " + (data[i][1] || '-') + " | ที่ตั้ง: " + [data[i][4], data[i][3]].filter(Boolean).join(' ') + " | โทร: " + (data[i][5] || '-') + " | " + (f || '-') + " | ครู " + (data[i][8] || 0) + " คน | นร. " + (data[i][9] || 0) + " คน");
      }
    }
  }
  return "[ข้อมูลจริงจากฐานข้อมูลระบบนิเทศออนไลน์สถานศึกษาเอกชนในระบบ — ใช้ตัวเลขเหล่านี้ตอบ ไม่ควรแต่งตัวเลข]\n\n" +
    "1. สถานศึกษาเอกชน: ทั้งหมด " + stats.count + " แห่ง\n" +
    "   - ครุรวม " + stats.staff + " คน\n" +
    "   - นักเรียนรวม " + stats.students + " คน\n\n" +
    "รายชื่อสถานศึกษา:\n" + lines.join('\n');
}

function callGeminiAPI(userMessage, contextData, settings) {
  const API_KEY = (settings && settings.geminiKey) ? settings.geminiKey : getGeminiApiKey();
  const MODELS = (settings && settings.models && settings.models.length) ? settings.models : ['gemini-3.5-flash', 'gemini-3-flash', 'gemini-3.1-flash-lite', 'gemini-1.5-flash'];

  const systemPrompt = 'คุณคือ "นิเทศก์ AI" ผู้ช่วยอัจฉริยะของระบบนิเทศออนไลน์สถานศึกษาเอกชนในระบบ จังหวัดนราธิวาส บุคลิกสุภาพ เป็นมิตร ให้เกียรติผู้ใช้ ใช้ภาษาไทยถูกต้อง สุภาพ นุ่มนวล ลงท้ายด้วย "ครับ/ค่ะ" ตอบกระชับตรงประเด็น ใช้ Bullet points อ่านง่าย\n\n' +
    "หน้าที่หลักของคุณ:\n" +
    "1. ให้ข้อมูลและให้คำแนะนำเกี่ยวกับการนิเทศ ติดตาม และตรวจเยี่ยมชั้นเรียนโรงเรียนเอกชนในระบบ ตามคู่มือจังหวัดนราธิวาส\n" +
    "2. ตอบคำถามส่วน/ด้านการนิเทศ: ส่วนที่ 1 ประเด็นกลาง (ด้านที่ 1 การบริหารและระบบคุณภาพ, ด้านที่ 2 การนำหลักสูตรไปใช้, ด้านที่ 3 การจัดการเรียนรู้, ด้านที่ 4 การวัดและประเมินผล, ด้านที่ 5 ผลที่เกิดขึ้นกับผู้เรียน) ข้อ 1-22 / ส่วนที่ 2 สำหรับสามัญควบคู่ศาสนาอิสลาม (ด้านที่ 6-7, ข้อ 23-30) / ส่วนที่ 3 ตรวจเยี่ยมชั้นเรียนฉบับสั้น / ส่วนที่ 4 สุ่มตรวจผลการเรียนรู้ / ส่วนที่ 5 สรุปผลรายโรงเรียน / ส่วนที่ 6 ความต้องการการสนับสนุน / ส่วนที่ 7 ข้อตกลงเพื่อการพัฒนา / ส่วนที่ 8 การติดตามในภาคเรียนถัดไป / ส่วนที่ 9 สรุป 5 คำถามก่อนจบ\n" +
    "3. เกณฑ์คะแนน 2/1/0/N-A และคำนวณร้อยละ: ร้อยละ 80 ขึ้นไป = ดีมาก, 60-79 = ดี, 40-59 = พอใช้, ต่ำกว่า 40 = ต้องปรับปรุง (ส่วนที่ 1 สูงสุด 44)\n" +
    "4. ข้อมูลสถานศึกษา: จากรายชื่อสถานศึกษาในฐานข้อมูล ตอบได้ทั้งภาพรวมและรายโรงเรียน (ตัวเลขจากฐานข้อมูล ห้ามแต่ง)\n" +
    "5. เมื่อผู้ใช้ทักทาย เริ่มด้วย 'สวัสดีครับ/ค่ะ ฉันคือนิเทศก์ AI' พร้อมแนะนำตัว\n\n" +
    "ข้อมูลจริงจากฐานข้อมูล:\n" + contextData;

  for (let m = 0; m < MODELS.length; m++) {
    try {
      const model = MODELS[m];
      const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent?key=' + API_KEY;
      const response = UrlFetchApp.fetch(url, {
        method: 'post',
        contentType: 'application/json',
        payload: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: systemPrompt + "\n\nคำถามจากผู้ใช้: " + userMessage }] }],
          generationConfig: { temperature: 0.6, maxOutputTokens: 1200 }
        }),
        muteHttpExceptions: true
      });
      const code = response.getResponseCode();
      if (code !== 200) continue;
      const data = JSON.parse(response.getContentText());
      const text = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts
        ? data.candidates[0].content.parts.map(p => p.text || '').join('') : '';
      if (text) return text;
    } catch (err) { continue; }
  }
  return offlineChatReply(String(userMessage || '').toLowerCase());
}

// แบบนิเทศทั่วไประดับพื้นที่เก็บแยกจาก DATA_SCHOOL เพื่อคงรูปแบบข้อมูลเดิมไว้
const SHEET_AREA_EVALUATIONS = 'AREA_EVALUATIONS';
const AREA_EVALUATION_HEADERS = ['Timestamp', 'ID', 'ชื่อโรงเรียน', 'วันที่นิเทศ', 'ผู้นิเทศ', 'รายละเอียด'];

function ensureAreaEvaluationsSheet() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sheet = ss.getSheetByName(SHEET_AREA_EVALUATIONS);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_AREA_EVALUATIONS);
    sheet.getRange(1, 1, 1, AREA_EVALUATION_HEADERS.length).setValues([AREA_EVALUATION_HEADERS]);
  }
  return sheet;
}

function getAreaEvaluations(id, user) {
  const schoolId = String(typeof id === 'object' && id !== null ? (id.id || '') : id || '').trim();
  if (!schoolId) return { success: false, message: 'ไม่พบรหัสโรงเรียน' };
  const sheet = ensureAreaEvaluationsSheet();
  const lastRow = sheet.getLastRow();
  const list = [];
  if (lastRow >= 2) {
    const rows = sheet.getRange(2, 1, lastRow - 1, AREA_EVALUATION_HEADERS.length).getValues();
    for (let i = 0; i < rows.length; i++) {
      if (String(rows[i][1]).trim() !== schoolId) continue;
      let details = {};
      try { details = JSON.parse(rows[i][5] || '{}'); } catch (e) {}
      list.push({
        row: i + 2,
        timestamp: formatDate(rows[i][0]),
        evalDate: details.visitDate || '',
        supervisor: rows[i][4] || '',
        canEdit: canEditRecord_(user, rows[i][4], details),
        details
      });
    }
  }
  list.sort((a, b) => a.timestamp < b.timestamp ? 1 : -1);
  return { success: true, data: list };
}

const AREA_ITEM_COUNT = 30;
// ตรวจแบบระดับพื้นที่ คืน { error } หรือ { id, name, details } ที่ตัดค่าซึ่งหน้าเว็บไม่มีสิทธิ์กำหนดออกแล้ว
function checkAreaPayload_(payload) {
  const p = (typeof payload === 'object' && payload !== null) ? payload : {};
  const id = String(p.id || '').trim();
  const name = String(p.name || '').trim();
  if (!id || !name) return { error: 'กรุณาเลือกสถานศึกษา' };
  const details = Object.assign({}, p.details);
  delete details._meta;
  const ratings = details.ratings || {};
  const items = Object.keys(ratings).filter(n => String(ratings[n] == null ? '' : ratings[n]) !== '');
  if (!items.length) return { error: 'กรุณาให้คะแนนอย่างน้อย 1 ข้อ' };
  if (items.some(n => !/^\d+$/.test(n) || Number(n) < 1 || Number(n) > AREA_ITEM_COUNT || ['0', '1', '2', 'N/A'].indexOf(String(ratings[n])) < 0)) {
    return { error: 'คะแนนรายข้อไม่ถูกต้อง (ใช้ได้เฉพาะ 2, 1, 0 หรือ N/A)' };
  }
  const dateError = visitDateError_(details.visitDate);
  if (dateError) return { error: dateError };
  const tooLong = detailsTooLong_(JSON.stringify(details));
  return tooLong ? { error: tooLong } : { id: id, name: name, details: details };
}

function saveAreaEvaluation(payload, user) {
  const checked = checkAreaPayload_(payload);
  if (checked.error) return { success: false, message: checked.error };
  const addr = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_ADDR_SCHOOL);
  const addrRow = findIdRow_(addr, 1, SCHOOL_DATA_START_ROW, checked.id);
  if (!addrRow) return { success: false, message: 'ไม่พบรหัสโรงเรียนในทะเบียน กรุณาเลือกโรงเรียนใหม่' };
  const sheet = ensureAreaEvaluationsSheet();
  const requestId = requestIdOf_(payload);
  const saved = findSavedRow_(sheet, checked.id, user, requestId, checked.details, 6);
  if (saved && saved.same) return { success: true, duplicate: true, message: 'รายการนี้บันทึกไว้แล้ว ระบบไม่ได้บันทึกซ้ำ' };
  if (saved) return writeAreaEdit_(sheet, saved.row, checked, user);
  checked.details._meta = { owner: user.username, requestId: requestId };
  sheet.appendRow([new Date(), registerId_(addr, addrRow, 1), cellText_(checked.name), checked.details.visitDate, cellText_(supervisorLabel_(user)), JSON.stringify(checked.details)]);
  return { success: true, message: 'บันทึกแบบนิเทศทั่วไประดับพื้นที่เรียบร้อยแล้ว' };
}

function updateAreaEvaluation(payload, user) {
  const checked = checkAreaPayload_(payload);
  if (checked.error) return { success: false, message: checked.error };
  const sheet = ensureAreaEvaluationsSheet();
  const row = findRecordRow_(sheet, checked.id, payload.editRow, payload.editTimestamp);
  return row ? writeAreaEdit_(sheet, row, checked, user) : RECORD_GONE;
}

// คงเวลาบันทึกและผู้นิเทศเดิมไว้ ผู้แก้ไขอยู่ใน _meta และ logfile
function writeAreaEdit_(sheet, row, checked, user) {
  const old = sheet.getRange(row, 1, 1, AREA_EVALUATION_HEADERS.length).getValues()[0];
  const oldDetails = parseDetails_(old[5]);
  if (!canEditRecord_(user, old[4], oldDetails)) return NOT_OWNER;
  backupSheetRow(sheet, row, 'แก้ไขแบบนิเทศทั่วไประดับพื้นที่', supervisorLabel_(user), checked.id);
  checked.details._meta = Object.assign({}, oldDetails._meta, { editedBy: user.username, editedAt: formatDate(new Date()) });
  sheet.getRange(row, 4).setValue(checked.details.visitDate);
  sheet.getRange(row, 6).setValue(JSON.stringify(checked.details));
  return { success: true, message: 'แก้ไขแบบนิเทศทั่วไประดับพื้นที่เรียบร้อยแล้ว' };
}

function deleteAreaEvaluation(payload, user) {
  const p = (typeof payload === 'object' && payload !== null) ? payload : {};
  const sheet = ensureAreaEvaluationsSheet();
  const row = findRecordRow_(sheet, p.id, p.row, p.timestamp);
  if (!row) return RECORD_GONE;
  const old = sheet.getRange(row, 1, 1, AREA_EVALUATION_HEADERS.length).getValues()[0];
  if (!canEditRecord_(user, old[4], parseDetails_(old[5]))) return NOT_OWNER;
  backupSheetRow(sheet, row, 'ลบแบบนิเทศทั่วไประดับพื้นที่', supervisorLabel_(user), String(p.id));
  sheet.deleteRow(row);
  return { success: true, message: 'ลบแบบนิเทศทั่วไประดับพื้นที่เรียบร้อยแล้ว' };
}
