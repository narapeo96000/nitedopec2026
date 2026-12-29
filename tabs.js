// ============================================================
// แท็บการนิเทศ 7 แท็บ (ตามเครื่องมือ/ส่วนของคู่มือ) + บันทึกผล + ประวัติ + สถิติ
// ============================================================
let STATE = { answers: {}, notes: {}, multibasic: {}, multiVals: {}, basic: {}, evalMeta: { formType: ROUNDS[0].v, round: "" } };
let EDIT_ROW = null;
let AREA_FORM_STATE = {};
let AREA_ACTIVE_SCHOOL = '';
let AREA_EDIT_ROW = null;
let AREA_EDIT_TIMESTAMP = '';
let AREA_REQUEST_ID = '';
let AREA_HISTORY = [];
let AREA_SAVING = false;
let EDIT_TIMESTAMP = '';
let SAVE_REQUEST_ID = '';
let HIST_LIST = [];
let FORM_DIRTY = false;

function markFormDirty() {
  FORM_DIRTY = true;
  queueAreaDraft();
  const btn = $('#cancelEditBtn');
  if (btn) btn.style.display = EDIT_ROW ? 'block' : 'none';
}

function setFormClean() {
  FORM_DIRTY = false;
  const btn = $('#cancelEditBtn');
  if (btn) btn.style.display = 'none';
}

function hasUnsavedChanges() {
  return !!FORM_DIRTY;
}

function confirmDiscardChanges() {
  if (!hasUnsavedChanges()) return true;
  if (!window.confirm('มีการแก้ไขข้อมูลนิเทศที่ยังไม่ได้บันทึก\nต้องการยกเลิกการแก้ไขและทิ้งข้อมูลหรือไม่?')) return false;
  clearAreaDraft();
  setFormClean();
  return true;
}

// ---------- ร่างอัตโนมัติของแบบระดับพื้นที่ (เก็บในเครื่องนี้ ไม่เกิน 7 วัน เฉพาะผู้ใช้คนเดิม) ----------
const AREA_DRAFT_KEY = 'opec_area_draft';
let AREA_DRAFT_TIMER = null;
function queueAreaDraft() {
  if (!AREA_REQUEST_ID) return;
  clearTimeout(AREA_DRAFT_TIMER);
  AREA_DRAFT_TIMER = setTimeout(saveAreaDraft, 800);
}
function saveAreaDraft() {
  clearTimeout(AREA_DRAFT_TIMER);
  if (!FORM_DIRTY || !SELECTED || !CURRENT_USER || !AREA_REQUEST_ID || AREA_ACTIVE_SCHOOL !== SELECTED.id) return;
  try {
    localStorage.setItem(AREA_DRAFT_KEY, JSON.stringify({
      schoolId: SELECTED.id, username: CURRENT_USER.username, timestamp: new Date().toISOString(),
      requestId: AREA_REQUEST_ID, editRow: AREA_EDIT_ROW, editTimestamp: AREA_EDIT_TIMESTAMP, state: AREA_FORM_STATE
    }));
  } catch (e) {}
}
function readAreaDraft(schoolId) {
  try {
    const d = JSON.parse(localStorage.getItem(AREA_DRAFT_KEY) || 'null');
    if (!d || !d.state || !CURRENT_USER || d.username !== CURRENT_USER.username) return null;
    if (Date.now() - new Date(d.timestamp).getTime() > 7 * 86400000) { clearAreaDraft(); return null; }
    return schoolId === undefined || d.schoolId === schoolId ? d : null;
  } catch (e) { return null; }
}
function clearAreaDraft() {
  clearTimeout(AREA_DRAFT_TIMER);
  try { localStorage.removeItem(AREA_DRAFT_KEY); } catch (e) {}
}
function resetAreaForm() {
  AREA_FORM_STATE = {};
  AREA_ACTIVE_SCHOOL = '';
  AREA_EDIT_ROW = null;
  AREA_EDIT_TIMESTAMP = '';
  AREA_REQUEST_ID = '';
}
document.addEventListener('visibilitychange', () => { if (document.hidden) saveAreaDraft(); });

function todayLocal() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

async function cancelEdit() {
  if (!confirmDiscardChanges()) return;
  const row = EDIT_ROW;
  setFormClean();
  if (row) await loadHistoryRow(row);
  else if (SELECTED) await loadSchool(SELECTED.id, { skipConfirm: true, skipDraft: true });
}

function sumSc(prefix) {
  let s = 0;
  for (const [k, v] of Object.entries(STATE.answers)) {
    const kb = k.split(":");
    if (kb[0] === prefix && typeof v === 'number') s += v;
  }
  return s;
}

// ---------- ส่วนที่ 1 (ส่วนกลางทุกโรงเรียน ข้อ1-22) ----------
function part1ItemsHtml() {
  return NUMBERED_PART1_GROUPS.map(g => {
    const vals = g.items.map(it => {
      const key = "part1:" + it.n;
      return `<div class="it" data-key="${key}">
        <div class="i-head"><span class="i-n">${String(it.n).padStart(2, '0')}</span><b>${esc(it.t)}</b></div>
        <div class="i-body">
          <div class="sc-row" data-key="${key}">${ALL_SC.map(s => scBtn(key, s)).join('')}</div>
          <div class="note-cont"><span class="lbl">หลักฐาน/ข้อสังเกต</span><textarea class="note" data-key="n:${key}" rows="2" placeholder="บันทึกหลักฐาน ข้อสังเกต หรือสิ่งที่สังเกตได้"></textarea></div>
        </div>
      </div>`;
    }).join('');
    return `<div class="grp"><div class="grp-h">${esc(g.group)}</div>${vals}</div>`;
  }).join('');
}

// ---------- ส่วนที่ 2 (สามัญควบคู่ศาสนา ข้อ23-30) ----------
function part2ItemsHtml() {
  return ALL_PART2.map(it => {
    const key = "part2:" + it.n;
    return `<div class="it">
      <div class="i-head"><span class="i-n">${String(it.n).padStart(2, '0')}</span><b>${esc(it.t)}</b></div>
      <div class="i-body">
        <div class="sc-row" data-key="${key}">${ALL_SC.map(s => scBtn(key, s)).join('')}</div>
        <div class="note-cont"><span class="lbl">หลักฐาน/ข้อสังเกต</span><textarea class="note" data-key="n:${key}" rows="2" placeholder="บันทึกหลักฐาน ข้อสังเกต"></textarea></div>
      </div>
    </div>`;
  }).join('');
}

function scBtn(key, s) {
  return `<button type="button" class="sc ${s.cls}" data-key="${key}" data-sc="${s.label}">${s.label}<small>${s.hint}</small></button>`;
}

function noteInputHtml(label) {
  return `<div class="note-cont"><span class="lbl">${esc(label)}</span><textarea class="note" rows="3" placeholder="กรอกรายละเอียด"></textarea></div>`;
}

// ---------- การเลือก / state ----------
function bindPanelEvents(root) {
  root.addEventListener('click', e => {
    const btn = e.target.closest('button.sc');
    if (btn) {
      const key = btn.dataset.key, v = btn.dataset.sc;
      root.querySelectorAll(`button.sc[data-key="${key}"]`).forEach(b => b.classList.remove('scsel'));
      btn.classList.add('scsel');
      if (v === 'N/A') STATE.answers[key] = null; else STATE.answers[key] = Number(v);
      markFormDirty();
      updateScoreBar();
      return;
    }
    const download = e.target.closest('.btn-download, .btn-print');
    if (download) return;
  });
  root.addEventListener('input', e => {
    const ta = e.target.closest('textarea.note');
    if (ta) {
      const key = ta.dataset.key;
      if (key) STATE.notes[key] = ta.value;
    }
    const kv = e.target.closest('.kv-v');
    if (kv) {
      const t = kv.closest('[data-key]');
      if (t) STATE.basic[t.dataset.key] = kv.value;
    }
    if (e.target.matches('input, textarea, select')) markFormDirty();
  });
  root.addEventListener('change', e => {
    if (e.target.matches('input, select, textarea')) markFormDirty();
  });
}

function updateScoreBar() {
  const bar = $('#scoreBar');
  if (!bar) return;
  const s1 = sumSc('part1');
  const pct = Math.round(s1 / 44 * 100);
  const lv = getLevel(pct);
  bar.innerHTML = `<span class="chip" style="background:${getColor(pct)}">ส่วนที่ 1: ${s1}/44 (${pct}%) — ${lv}</span>`;
}

// โยน STATE กลับเป็น DOM: ปุ่มคะแนน scsel + textarea note (ใช้ตอน buildAll/switchTab/loadHistory)
function applyAnswersToDom(scope) {
  const root = scope || document;
  for (const [k, v] of Object.entries(STATE.answers)) {
    const target = v === null ? 'N/A' : String(v);
    root.querySelectorAll(`button.sc[data-key="${k}"]`).forEach(b => {
      b.classList.toggle('scsel', b.dataset.sc === target);
    });
  }
  for (const [k, v] of Object.entries(STATE.notes)) {
    const ta = root.querySelector(`textarea[data-key="${k}"]`);
    if (ta) ta.value = v;
  }
}

// ข้อมูลโรงเรียนเสมอสำหรับทุกรอบ
function schoolMetaHeader() {
  return `<div class="meta-box">
    <div class="meta-row"><label>ชื่อสถานศึกษา:<b>${esc(SELECTED ? SELECTED.name : '')}</b></label>
      <label>รหัส:<b>${esc(SELECTED ? SELECTED.id : '')}</b></label>
      <label>รูปแบบ:<b>${esc(SELECTED ? (SCHOOLS.find(x=>x.id===SELECTED.id)||{}).form : '')}</b></label>
    </div>
  </div>`;
}

// ============================================================
// แท็บ 1: ข้อมูลพื้นฐาน + เครื่องมือที่ 1
// ============================================================
function buildTab1() {
  const root = el('tab-1');
  root.innerHTML = `<div class="panel-head"><h2>📁 เครื่องมือที่ 1 แบบบันทึกข้อมูลพื้นฐานสถานศึกษา</h2></div>
  <div class="note" style="background:#ecfeff;border-left:4px solid #0e7490">บันทึกเป็นรอบปีการศึกษา (ปีละ 2 ครั้ง) เมื่อเลือกสถานศึกษาและรอบการนิเทศแล้ว ระบบจะแสดงข้อมูลพื้นฐานให้ตรวจทาน และบันทึกข้อมูลอื่น ๆ ที่เกี่ยวข้อง</div>
  <div class="form-wrap">
    <div class="kv-grid">${renderKeyvals([
      { k: "ชื่อสถานศึกษา", value: SELECTED ? (SELECTED.name||'') : '', p: "ชื่อเต็มของสถานศึกษา", dk: 'name' },
      { k: "อำเภอ", value: SELECTED ? (SELECTED.dist||'') : '', p: "อำเภอ", dk: 'dist' },
      { k: "ตำบล", value: SELECTED ? (SELECTED.subdist||'') : '', p: "ตำบล", dk: 'subdist' },
      { k: "ที่อยู่", value: SELECTED ? (SELECTED.address||'') : '', p: "บ้านเลขที่ หมู่ ตำบล อำเภอ", dk: 'address' },
      { k: "โทรศัพท์", value: SELECTED ? (SELECTED.phone||'') : '', p: "เบอร์ติดต่อ", dk: 'phone' }
    ])}
    </div>
    <div class="sec-h">รูปแบบการจัดการศึกษา มี 3 รูปแบบ</div>
    <div class="edu-type-list">${[
      'สามัญศึกษา', 'อิสลามควบคู่สามัญ', 'การศึกษาสงเคราะห์'
    ].map((label, i) => {
      const value = ['แบบสอนสามัญ', 'แบบสอนสามัญควบคู่ศาสนาอิสลาม', 'การศึกษาสงเคราะห์'][i];
      const current = STATE.basic.form || (SCHOOLS.find(x=>x.id===SELECTED.id)||{}).form || 'แบบสอนสามัญ';
      return `<label class="round edu-type"><input type="radio" name="educationForm" value="${esc(value)}" ${current === value ? 'checked' : ''}><span><b>${label}</b></span></label>`;
    }).join('')}</div>
    <div class="sec-h">ปักหมุด พิกัดแผนที่</div>
    <div id="basicPinCard"></div>
    <div class="sep"></div>
    <div class="sec-h">ข้อมูล ณ วันที่นิเทศ</div>
    <div class="kv-grid">${renderKeyvals([
      { k: "จำนวนนักเรียน", value: SELECTED ? (SELECTED.students||'') : '', p: "จำนวนนักเรียนทั้งหมด", dk: 'students' },
      { k: "จำนวนครู", value: SELECTED ? (SELECTED.staff||'') : '', p: "จำนวนครู/บุคลากร", dk: 'staff' },
      { k: "ผู้บริหาร", value: SELECTED ? (SELECTED.admin||'') : '', p: "ชื่อผู้บริหาร", dk: 'admin' },
      { k: "ผู้ให้ข้อมูล", value: '', p: "ชื่อ-ตำแหน่งผู้ให้ข้อมูล", dk: 'informant' },
      { k: "วันที่นิเทศ", value: todayLocal(), dk: 'evalDate' }
    ])}
    </div>
    <div class="sec-h">รอบการนิเทศ / ประเภทการนิเทศ</div>
    <div class="kv-grid">${ROUNDS.map(r => {
      const currentRound = STATE.evalMeta.formType || ROUNDS[0].v;
      const checked = currentRound === r.v || (r.v === 'รอบที่ 3 (เพิ่มเติม)' && currentRound.indexOf(r.v) === 0);
      return `<label class="round"><input type="radio" name="formType" value="${esc(r.v)}" ${checked ? 'checked' : ''}><span><b>${esc(r.v)}</b><small>${esc(r.note)}</small></span></label>`;
    }).join('')}</div>
    <label class="area-field" id="roundOtherWrap" style="display:${(STATE.evalMeta.formType || '').indexOf('รอบที่ 3 (เพิ่มเติม)') === 0 ? 'block' : 'none'};margin-top:10px"><span>รายละเอียดรอบที่ 3</span><input type="text" id="roundOther" class="form-control" placeholder="ระบุรายละเอียดรอบการนิเทศเพิ่มเติม" value="${esc(STATE.evalMeta.roundOther || '')}"></label>
  </div>`;
  root.querySelectorAll('input[name=formType]').forEach(r => r.addEventListener('change', () => {
    STATE.evalMeta.formType = r.value;
    const other = root.querySelector('#roundOtherWrap');
    if (other) other.style.display = r.value === 'รอบที่ 3 (เพิ่มเติม)' ? 'block' : 'none';
    if (typeof markFormDirty === 'function') markFormDirty();
  }));
  const roundOther = root.querySelector('#roundOther');
  if (roundOther) roundOther.addEventListener('input', () => {
    STATE.evalMeta.roundOther = roundOther.value;
    if (typeof markFormDirty === 'function') markFormDirty();
  });
  root.querySelectorAll('input[name=educationForm]').forEach(r => r.addEventListener('change', () => {
    STATE.basic.form = r.value;
    if (typeof markFormDirty === 'function') markFormDirty();
  }));
  root.querySelectorAll('.kv-v').forEach(x => {
    const dk = x.closest('label').dataset.key;
    x.addEventListener('input', () => {
      STATE.basic[dk] = x.value;
      if (dk === 'name') { /* แสดงผลเมื่อบันทึกแล้ว */ }
    });
  });
  // ย้าย: ใช้ updateScoreBar display ได้ (bar อยู่ด้านบนทุกแท็บ)
}

// ============================================================
// แท็บ 2: การบริหารและระบบคุณภาพ (ส่วนที่ 1 ด้าน 1-5 + วนให้ครบข้อ1-22)
// ============================================================
function buildTab2() {
  const root = el('tab-2');
  const f = (SCHOOLS.find(x => x.id === SELECTED.id) || {}).form || '';
  const isReligious = f !== 'แบบสอนสามัญ';
  root.innerHTML = `<div class="panel-head"><h2>🏛️ ส่วนที่ 1 ประเด็นกลาง (ข้อ 1-22) — ทุกสถานศึกษา</h2>
    <div class="hint">ให้คะแนน: <b>2</b>=ทำได้ชัดเจน <b>1</b>=กำลังพัฒนา <b>0</b>=ต้องได้รับการช่วยเหลือ <b>N/A</b>=ไม่เกี่ยวข้อง</div></div>
  <div class="form-wrap">${part1ItemsHtml()}${isReligious ? '<div class="sep"></div><div class="grp-h">ส่วนที่ 2 เพิ่มเติม (สามัญควบคู่ศาสนาอิสลาม — ข้อ 23-30)</div>' + part2ItemsHtml() : ''}</div>`;
  bindPanelEvents(root);
}

// ============================================================
// แท็บ 3: หลักสูตรและการจัดการเรียนรู้ (ส่วนที่ 1 ด้าน 2-3 → ข้อ 5-14)
// ============================================================
function buildTab3() {
  const keyRange = [5,6,7,8,9,10,11,12,13,14]; // D2 (ข้อ5-8) + D3 (ข้อ9-14)
  const items = keyRange.map(n => ALL_PART1[n-1]);
  const root = el('tab-3');
  root.innerHTML = `<div class="panel-head"><h2>📚 หลักสูตรและการจัดการเรียนรู้ (ด้าน 2-3)</h2>
    <div class="hint">ให้คะแนน <b>2/1/0/N-A</b> พร้อมบันทึกหลักฐาน</div></div>
  <div class="form-wrap">${
    NUMBERED_PART1_GROUPS.filter(g => g.items.some(i => keyRange.includes(i.n))).map(g =>
      `<div class="grp"><div class="grp-h">${esc(g.group)}${g.items.some(i=>i.n>=5&&i.n<=8)?' (ข้อ 5-8)':'(ข้อ 9-14)'}</div>${
        g.items.filter(i=>keyRange.includes(i.n)).map(it=>{
          const key="part1:"+it.n;
          return `<div class="it"><div class="i-head"><span class="i-n">${String(it.n).padStart(2,'0')}</span><b>${esc(it.t)}</b></div>
            <div class="i-body"><div class="sc-row" data-key="${key}">${ALL_SC.map(s=>scBtn(key,s)).join('')}</div>
            <div class="note-cont"><span class="lbl">หลักฐาน/ข้อสังเกต</span><textarea class="note" data-key="n:${key}" rows="2"></textarea></div></div></div>`;
        }).join('')
      }</div>`
    ).join('')
  }</div>`;
  bindPanelEvents(root);
}

// ============================================================
// แท็บ 4: การวัดประเมินผลและผลผู้เรียน (ด้าน 4-5 → ข้อ 15-22) + ส่วนที่ 4 สุ่มตรวจ
// ============================================================
function buildTab4() {
  const k1 = [15,16,17,18,19,20,21,22];
  const root = el('tab-4');
  root.innerHTML = `<div class="panel-head"><h2>📊 การวัดประเมินผลและผลที่เกิดขึ้นกับผู้เรียน (ด้าน 4-5)</h2>
    <div class="hint">ให้คะแนน <b>2/1/0/N-A</b> + ส่วนที่ 4 การสุ่มตรวจผลการเรียนรู้ของผู้เรียน (พบชัดเจน/พบบางส่วน/ควรพัฒนา)</div></div>
  <div class="form-wrap">
    ${NUMBERED_PART1_GROUPS.filter(g=>g.items.some(i=>k1.includes(i.n))).map(g=>`
      <div class="grp"><div class="grp-h">${esc(g.group)} (ข้อ ${Math.min(...g.items.map(i=>i.n))}-${Math.max(...g.items.map(i=>i.n))})</div>
      ${g.items.filter(i=>k1.includes(i.n)).map(it=>{const key="part1:"+it.n;return `
        <div class="it"><div class="i-head"><span class="i-n">${String(it.n).padStart(2,'0')}</span><b>${esc(it.t)}</b></div>
        <div class="i-body"><div class="sc-row" data-key="${key}">${ALL_SC.map(s=>scBtn(key,s)).join('')}</div>
        <div class="note-cont"><span class="lbl">หลักฐาน/ข้อสังเกต</span><textarea class="note" data-key="n:${key}" rows="2"></textarea></div></div></div>`;
      }).join('')}</div>`).join('')}
    <div class="sep"></div>
    <div class="grp"><div class="grp-h">ส่วนที่ 4 การสุ่มตรวจผลการเรียนรู้ของผู้เรียน (2=พบชัดเจน 1=พบบางส่วน 0=ควรพัฒนา)</div>
    ${CHECK4_ITEMS.map((c,i)=>{const key="ck4:"+(i+1);return `
      <div class="it"><div class="i-head"><span class="i-n">${String(i+1).padStart(2,'0')}</span><b>${esc(c.t)}</b></div>
      <div class="i-body"><div class="sc-row" data-key="${key}">${([SC2,SC1,SC0]).map(s=>scBtn(key,s)).join('')}</div>
      <div class="note-cont"><span class="lbl">ผลการตรวจ/หลักฐาน</span><textarea class="note" data-key="n:${key}" rows="2"></textarea></div></div></div>`;
    }).join('')}</div>
  </div>`;
  bindPanelEvents(root);
}

// ============================================================
// แท็บ 5: การตรวจเยี่ยมชั้นเรียน (ส่วนที่ 3 ฉบับสั้น) + ข้อมูลชั้นเรียน
// ============================================================
function buildTab5() {
  const root = el('tab-5');
  root.innerHTML = `<div class="panel-head"><h2>🧐 ส่วนที่ 3 การตรวจเยี่ยมชั้นเรียน (ฉบับสั้น 8 ข้อ)</h2>
    <div class="hint">ระดับ: <b>2</b>=พบชัดเจน <b>1</b>=พบบางส่วน <b>0</b>=ควรพัฒนา — ใช้เวลาสังเกต 30-45 นาที/ชั้น</div></div>
  <div class="form-wrap">
    <div class="grp"><div class="grp-h">ข้อมูลการสังเกตชั้นเรียน</div>
      <div class="kv-grid">${renderKeyvals([
        { k: "ชั้นที่ตรวจเยี่ยม", value: '', p: "เช่น ป.4 / ม.3", dk: 'clsLevel' },
        { k: "รายวิชา", value: '', p: "วิชาที่สังเกต", dk: 'clsSubject' },
        { k: "เรื่องที่สอน", value: '', p: "เนื้อหาบทเรียน", dk: 'clsTopic' },
        { k: "จำนวนผู้เรียน", value: '', p: "จำนวนนักเรียนในห้อง", dk: 'clsCount' },
        { k: "ระยะเวลาที่สังเกต (นาที)", value: '', p: "เช่น 40", dk: 'clsTime' }
      ])}</div>
    </div>
    ${CLASS3_ITEMS.map((c,i)=>{const key="cl3:"+(i+1);return `
      <div class="it"><div class="i-head"><span class="i-n">${String(i+1).padStart(2,'0')}</span><b>${esc(c.t)}</b></div>
      <div class="i-body"><div class="sc-row" data-key="${key}">${([SC2,SC1,SC0]).map(s=>scBtn(key,s)).join('')}</div>
      <div class="note-cont"><span class="lbl">ข้อสังเกต</span><textarea class="note" data-key="n:${key}" rows="2"></textarea></div></div></div>`;
    }).join('')}
  </div>`;
  bindPanelEvents(root);
}

// ============================================================
// แท็บ 6: สะท้อนผลและแผนพัฒนา (ส่วนที่ 5-7) + AI
// ============================================================
function buildTab6() {
  const root = el('tab-6');
  root.innerHTML = `<div class="panel-head"><h2>🔧 ส่วนที่ 5-7 การสะท้อนผล จุดแข็ง ประเด็นพัฒนา และข้อตกลงเพื่อการพัฒนา</h2>
    <div class="hint">กรอกตามเกณฑ์ของคู่มือ จากนั้นใช้ปุ่ม "✨ ประมวลผลด้วย AI" เพื่อร่างข้อตกลงการพัฒนาอัตโนมัติ</div></div>
  <div class="form-wrap">
    <div class="grp"><div class="grp-h">ส่วนที่ 5 สรุปผลการนิเทศรายโรงเรียน</div>
      <div class="strength-wrap">
        ${[1,2,3].map(i=>`
          <div class="strength-row" data-i="${i}"><b>จุดแข็งที่ ${i}</b>
            <input type="text" class="strength-inp" data-i="${i}" placeholder="จุดแข็ง (ถ้ามี)">
            <button type="button" class="btn mins" data-del="${i}" title="ลบ">🗑</button>
          </div>`).join('')}
      </div>
      <div class="note-cont"><span class="lbl">ประเด็นที่ควรพัฒนา (1-3 ประเด็น)</span><textarea class="note" data-key="develop" rows="3" placeholder="เช่น 1. ... 2. ... 3. ..."></textarea></div>
    </div>
    <div class="grp"><div class="grp-h">ส่วนที่ 6 ความต้องการการสนับสนุน (เลือกได้หลายข้อ)</div>
      <div class="chk-grid">${SUPPORT_OPTIONS.map((o,i)=>`<label class="supchk"><input type="checkbox" value="${esc(o)}" data-i="${i}"><span>${esc(o)}</span></label>`).join('')}</div>
      <div class="note-cont"><span class="lbl">อื่น ๆ / ข้อเสนอเพิ่มเติม</span><textarea class="note" data-key="support_etc" rows="2"></textarea></div>
    </div>
    <div class="grp"><div class="grp-h">ส่วนที่ 7 ข้อตกลงเพื่อการพัฒนา (Agreement)</div>
      <table class="agree-tb" id="agreeTb">
        <thead><tr><th>ประเด็นที่จะพัฒนา</th><th>สิ่งที่จะดำเนินการ</th><th>ผู้รับผิดชอบ</th><th>ผู้สนับสนุน</th><th>หลักฐานที่จะดูครั้งต่อไป</th><th>กำหนดติดตาม</th><th></th></tr></thead>
        <tbody></tbody>
      </table>
      <div class="toolbar"><button type="button" class="btn btn-add" id="agreeAdd">+ เพิ่มแถวข้อตกลง</button>
      <button type="button" class="btn" id="aiDraft">✨ ประมวลผลด้วย AI (ร่างข้อตกลง)</button></div>
    </div>
  </div>`;
  bindPanelEvents(root);
  root.querySelector('#agreeAdd').addEventListener('click', () => addAgreeRow({}));
  root.querySelector('#aiDraft').addEventListener('click', aiDraftAgreement);
  addAgreeRow({});
}
function addAgreeRow(row) {
  const tb = $('#agreeTb tbody');
  const tr = document.createElement('tr');
  tr.innerHTML = ['agree_1','agree_2','agree_3','agree_4','agree_5','agree_6'].map((k,i)=>{
    const val = row[k] || '';
    return `<td><input class="agree-inp" data-k="${k}" value="${esc(val)}"></td>`;
  }).join('') + `<td><button type="button" class="btn mins del-row">✕</button></td>`;
  tb.appendChild(tr);
  return tr;
}

// ---------- แท็บ 7: ติดตามและสรุป (ส่วนที่ 8-9 + ลงชื่อ) ----------
function buildTab7() {
  const root = el('tab-7');
  root.innerHTML = `<div class="panel-head"><h2>✅ ส่วนที่ 8-9 การติดตามในภาคเรียนถัดไป และสรุปการนิเทศ</h2>
    <div class="hint">รอบที่ 2 (ภาคเรียนที่ 2) ใช้ตอบการติดตามผลจากข้อตกลงครั้งก่อน ไม่ต้องประเมินใหม่ทุกเรื่อง</div></div>
  <div class="form-wrap">
    <div class="grp"><div class="grp-h">ส่วนที่ 8 การติดตามในภาคเรียนถัดไป</div>
      <div class="kv-grid">${renderKeyvals([
        { k: "ผลการดำเนินงานตาม" , value: '', p: "ข้อตกลงครั้งก่อน", dk: 'f1' },
        { k: "ปัญหา/อุปสรรค", value: '', p: "อุปสรรคระหว่างดำเนินการ", dk: 'f2' },
        { k: "การช่วยเหลือจากหน่วยงาน", value: '', p: "ข้อช่วยเหลือ/สนับสนุน", dk: 'f3' },
        { k: "สถานะการพัฒนาสถานศึกษา", value: '', p: "สรุปสถานะ", dk: 'fStatus' }
      ])}</div>
      <div class="sec-h">สถานะการพัฒนา (สรุปตาม 4 เกณฑ์)</div>
      <div class="status-row">${['ได้รับการพัฒนาอย่างต่อเนื่อง','กำลังพัฒนา','ยังไม่พัฒนา','ถดถอย'].map((s,i)=>`<label class="rstatus"><input type="radio" name="statusDev" value="${esc(s)}"><span>${esc(s)}</span></label>`).join('')}</div>
    </div>
    <div class="grp"><div class="grp-h">ส่วนที่ 9 สรุป 5 คำถามก่อนจบการนิเทศ</div>
      ${SUMMARY_Q.map((q,i)=>`
        <div class="q"><b>${i+1}. ${esc(q)}</b><textarea class="note" data-key="sum:${i+1}" rows="2"></textarea></div>`).join('')}
    </div>
    <div class="grp"><div class="grp-h">ลงชื่อ / ผู้รับรอง</div>
      <div class="kv-grid">${renderKeyvals([
        { k: "ผู้บริหารสถานศึกษา", value: '', p: "ชื่อ - ลายมือชื่อ", dk: 'sigAdmin' },
        { k: "หัวหน้าคณะนิเทศ", value: CURRENT_USER ? CURRENT_USER.fname : '', p: "ชื่อหัวหน้าคณะนิเทศ", dk: 'sigLead' },
        { k: "ผู้บันทึกข้อมูล", value: CURRENT_USER ? CURRENT_USER.fname : '', p: "ชื่อผู้บันทึก", dk: 'sigRecord' },
        { k: "วันที่", value: todayLocal(), dk: 'sigDate' }
      ])}</div>
    </div>
  </div>`;
  bindPanelEvents(root);
}

// ============================================================
// จัดการการแสดง panel + switchTab
// ============================================================
function switchTab(id) {
  ['tab-1','tab-2','tab-3','tab-4','tab-5','tab-6','tab-7','tab-area','tab-files','tab-hist','tab-stats','tab-users','tab-info'].forEach(t =>
    $(`#${t}`).classList.toggle('active', t === id));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.target === id));
  applyAnswersToDom($(`#${id}`));
  requestAnimationFrame(refreshPinMaps);
  sidebarTouched = true;
}

// แบบนิเทศทั่วไประดับพื้นที่ (เครื่องมือแยกจากแบบนิเทศเดิม)
const AREA_ITEMS = [
  { group: 'ด้านที่ 1 การบริหารและระบบคุณภาพ', question: 'โรงเรียนมีเป้าหมายการพัฒนาคุณภาพผู้เรียนที่ชัดเจน', items: [
    'โรงเรียนมีเป้าหมายการพัฒนาคุณภาพผู้เรียนที่ชัดเจน',
    'มีการใช้ข้อมูลผู้เรียนและผลการประเมินในการวางแผนพัฒนา',
    'มีการติดตามการดำเนินงานและนำผลไปปรับปรุง',
    'มีระบบนิเทศภายในหรือการพัฒนาครูอย่างต่อเนื่อง'
  ]},
  { group: 'ด้านที่ 2 การนำหลักสูตรไปใช้', items: [
    'โรงเรียนมีหลักสูตรสถานศึกษาที่ใช้เป็นกรอบในการจัดการเรียนรู้จริง',
    'โครงสร้างรายวิชา เวลาเรียน และระดับชั้นมีความชัดเจน',
    'ครูเข้าใจว่าในรายวิชาหรือชั้นที่สอน ผู้เรียนควรรู้อะไรและทำอะไรได้',
    'ครูมีการเตรียมหน่วย แผน กิจกรรม หรือสื่อที่สัมพันธ์กับเป้าหมายการเรียนรู้'
  ]},
  { group: 'ด้านที่ 3 การจัดการเรียนรู้', items: [
    'ครูทำให้ผู้เรียนเข้าใจว่าเรียนเรื่องอะไรและต้องการให้เกิดการเรียนรู้อะไร',
    'กิจกรรมเหมาะสมกับวัย ระดับ และความแตกต่างของผู้เรียน',
    'ผู้เรียนส่วนใหญ่มีส่วนร่วมในการคิด พูด อ่าน เขียน ทำงานหรือปฏิบัติ',
    'ครูใช้คำถาม สื่อ หรือกิจกรรมที่ช่วยให้ผู้เรียนเกิดความเข้าใจ',
    'ครูเชื่อมโยงสิ่งที่เรียนกับสถานการณ์หรือชีวิตจริงตามความเหมาะสม',
    'ครูตรวจสอบความเข้าใจและช่วยเหลือผู้เรียนที่ยังเรียนรู้ไม่ถึงเป้าหมาย'
  ]},
  { group: 'ด้านที่ 4 การวัดและประเมินผล', items: [
    'ครูใช้วิธีประเมินที่สัมพันธ์กับสิ่งที่ต้องการให้ผู้เรียนเรียนรู้',
    'มีการตรวจสอบการเรียนรู้ระหว่างเรียน ไม่รอเฉพาะการสอบปลายหน่วยหรือปลายภาค',
    'ผู้เรียนได้รับคำแนะนำหรือข้อมูลย้อนกลับเพื่อปรับปรุงตนเอง',
    'ครูนำผลการประเมินไปปรับการสอนหรือช่วยเหลือผู้เรียน'
  ]},
  { group: 'ด้านที่ 5 ผลที่เกิดขึ้นกับผู้เรียน', items: [
    'ผู้เรียนสามารถอธิบายหรือแสดงความรู้ตามเรื่องที่เรียน',
    'ผู้เรียนสามารถนำความรู้หรือทักษะไปใช้ในภาระงานหรือสถานการณ์ที่เหมาะสม',
    'โรงเรียนสามารถระบุผู้เรียนที่ต้องได้รับการช่วยเหลือเพิ่มเติมได้',
    'มีหลักฐานแสดงความก้าวหน้าหรือพัฒนาการของผู้เรียน'
  ]},
  { group: 'ด้านที่ 6 การบริหารหลักสูตรสามัญควบคู่ศาสนาอิสลาม', items: [
    'โรงเรียนกำหนดโครงสร้างและเวลาเรียนของส่วนสามัญและศาสนาอิสลามอย่างชัดเจน',
    'การจัดตารางเรียนคำนึงถึงภาระ เวลา และความเหมาะสมของผู้เรียน',
    'ครูฝ่ายสามัญและครูฝ่ายศาสนามีการประสานหรือแลกเปลี่ยนข้อมูลเกี่ยวกับผู้เรียน',
    'โรงเรียนมีระบบติดตามคุณภาพผู้เรียนที่ครอบคลุมทั้งการเรียนสามัญและศาสนา'
  ]},
  { group: 'ด้านที่ 7 การเชื่อมโยงการเรียนรู้สามัญกับศาสนาอิสลาม', items: [
    'การจัดการเรียนรู้เปิดโอกาสให้ผู้เรียนเชื่อมโยงความรู้กับคุณธรรมและการดำเนินชีวิต',
    'มีการเชื่อมโยงสาระหรือประเด็นจากการเรียนสามัญกับหลักศาสนาในเรื่องที่เหมาะสม',
    'การพัฒนาผู้เรียนครอบคลุมทั้งความรู้ ทักษะ คุณธรรม ความรับผิดชอบ และการอยู่ร่วมกับผู้อื่น',
    'มีกิจกรรมหรือประสบการณ์ที่ช่วยให้ผู้เรียนนำความรู้และหลักคุณธรรมไปใช้จริง'
  ]}
];

function areaTextField(key, label, value, type) {
  const current = AREA_FORM_STATE[key] !== undefined ? AREA_FORM_STATE[key] : (value || '');
  return `<label class="area-field"><span>${esc(label)}</span><input data-area-field="${key}" type="${type || 'text'}" value="${esc(current)}"></label>`;
}

async function showAreaEvaluation() {
  const wasDirty = hasUnsavedChanges();
  if (!confirmDiscardChanges()) return;
  if (wasDirty) setFormClean();
  switchTab('tab-area');
  const wrap = $('#areaWrap');
  if (!SELECTED) {
    wrap.innerHTML = `<div class="empty">กรุณาเลือกสถานศึกษาจากเมนูด้านซ้ายก่อนเริ่มทำแบบนิเทศทั่วไประดับพื้นที่</div>`;
    return;
  }
  if (AREA_ACTIVE_SCHOOL !== SELECTED.id) {
    resetAreaForm();
    AREA_ACTIVE_SCHOOL = SELECTED.id;
  }
  const schoolId = SELECTED.id;
  const history = await post('getAreaEvaluations', schoolId);
  if (!SELECTED || SELECTED.id !== schoolId) return;
  AREA_HISTORY = history && history.success && Array.isArray(history.data) ? history.data : [];
  const editing = AREA_EDIT_ROW ? AREA_HISTORY.find(x => x.timestamp === AREA_EDIT_TIMESTAMP) : null;
  if (AREA_EDIT_ROW && !editing) {
    AREA_EDIT_ROW = null; AREA_EDIT_TIMESTAMP = '';
    toast('ไม่พบรายการที่เลือกแก้ไขแล้ว อาจถูกลบไป', false);
  }
  const form = SCHOOLS.find(s => s.id === SELECTED.id) || SELECTED;
  const types = [
    { label: 'สามัญศึกษา', value: 'แบบสอนสามัญ' },
    { label: 'อิสลามควบคู่สามัญ', value: 'แบบสอนสามัญควบคู่ศาสนาอิสลาม' },
    { label: 'การศึกษาสงเคราะห์', value: 'การศึกษาสงเคราะห์' }
  ];
  const formValue = String(form.form || '');
  // แสดงด้านที่ 6-7 ให้ทุกโรงเรียนเห็นเพื่อให้ตรวจสอบได้ แต่ไม่บังคับกรอกคะแนน
  const areaGroups = AREA_ITEMS;
  const isDefaultType = value => {
    if (value === 'แบบสอนสามัญควบคู่ศาสนาอิสลาม') return formValue.includes('ควบคู่');
    if (value === 'การศึกษาสงเคราะห์') return formValue.includes('สงเคราะห์');
    return !formValue.includes('ควบคู่') && !formValue.includes('สงเคราะห์');
  };
  // แบบใหม่เริ่มว่างเสมอ (นำมาเฉพาะข้อมูลทั่วไปของโรงเรียนจากครั้งก่อน) ส่วนการแก้ไขโหลดรายการเดิม
  const latest = AREA_HISTORY[0] && AREA_HISTORY[0].details || {};
  AREA_REQUEST_ID = newRequestId();
  AREA_FORM_STATE = Object.assign({ schoolName: form.name, district: form.dist, formTypes: types.filter(x => isDefaultType(x.value)).map(x => x.value) },
    editing ? JSON.parse(JSON.stringify(editing.details || {}))
      : { visitDate: todayLocal(), gradeLevels: latest.gradeLevels || '', studentCount: latest.studentCount || '', teacherCount: latest.teacherCount || '' });
  const draft = editing ? null : readAreaDraft(schoolId);
  if (draft) {
    if (window.confirm('พบแบบนิเทศของโรงเรียนนี้ที่ยังไม่ได้บันทึก เมื่อ ' + new Date(draft.timestamp).toLocaleString('th') + '\nต้องการทำต่อหรือไม่? (ยกเลิก = ทิ้งร่างแล้วเริ่มใหม่)')) {
      AREA_FORM_STATE = draft.state;
      AREA_REQUEST_ID = draft.requestId || AREA_REQUEST_ID;
      AREA_EDIT_ROW = draft.editRow || null;
      AREA_EDIT_TIMESTAMP = draft.editTimestamp || '';
      FORM_DIRTY = true;
    } else clearAreaDraft();
  }
  delete AREA_FORM_STATE._meta;
  const checks = AREA_FORM_STATE.formTypes || [];
  const areaEditBanner = AREA_EDIT_ROW
    ? `<span class="hint" style="color:#92400e">กำลังแก้ไขรายการที่บันทึกเมื่อ ${esc(AREA_EDIT_TIMESTAMP)}</span><button type="button" class="btn btn-mini" onclick="cancelAreaEdit()">ยกเลิกแก้ไข</button>`
    : '';
  wrap.innerHTML = `<div class="panel-head"><h2>🧭 แบบนิเทศทั่วไประดับพื้นที่</h2><div class="panel-actions">${areaEditBanner}</div></div>
    <div class="note" style="background:#ecfeff;border-left:4px solid #0e7490">แบบนิเทศนี้เป็นเครื่องมือแยกสำหรับการนิเทศระดับพื้นที่ อ้างอิงคู่มือ หน้า 11–15 โดยมีข้อ 1–22 สำหรับทุกสถานศึกษา และข้อ 23–30 ด้านที่ 6–7 แสดงให้ทุกโรงเรียนเห็นเพื่อประกอบการพิจารณา แต่ไม่บังคับตอบ โดยข้อมูลจะบันทึกแยกจากแบบนิเทศเดิม</div>
    <div class="form-wrap area-form">
      <div class="grp"><div class="grp-h">1. ข้อมูลทั่วไป</div><div class="area-grid">
        ${areaTextField('schoolName','ชื่อโรงเรียน',form.name)}
        ${areaTextField('district','อำเภอ',form.dist)}
        <div class="area-field"><span>รูปแบบการจัดการศึกษา มี 3 รูปแบบ</span><div class="area-checks">${types.map((t,i)=>`<label><input type="checkbox" data-area-type="${i}" ${checks.includes(t.value)?'checked':''}> ${esc(t.label)}</label>`).join('')}</div></div>
        <div class="area-field"><span>ปักหมุด พิกัดแผนที่</span><div id="areaPinCard"></div></div>
        ${areaTextField('gradeLevels','ระดับชั้นที่เปิดสอน','')}
        ${areaTextField('studentCount','จำนวนนักเรียน','')}
        ${areaTextField('teacherCount','จำนวนครู','')}
        ${areaTextField('visitDate','วันที่นิเทศ *','','date')}
        ${areaTextField('classVisited','ชั้นเรียนที่ตรวจเยี่ยม','')}
        ${areaTextField('subject','รายวิชา','')}
        ${areaTextField('informant','ชื่อผู้ให้ข้อมูล','')}
        ${areaTextField('supervisionTeam','คณะนิเทศ','')}
      </div></div>
      <div class="grp"><div class="grp-h">2. จุดมุ่งหมายและวิธีดำเนินการ</div><p>ใช้สำหรับติดตามคุณภาพการบริหาร การนำหลักสูตรไปใช้ การจัดการเรียนรู้ และผลที่เกิดขึ้นกับผู้เรียน เพื่อค้นหาจุดแข็ง ประเด็นที่ควรพัฒนา และความต้องการสนับสนุนอย่างต่อเนื่อง</p><p>กระบวนการประกอบด้วยการสอบถามและสนทนา การพิจารณาข้อมูลและหลักฐานที่เกี่ยวข้อง การตรวจเยี่ยมชั้นเรียน และการสรุปสะท้อนผลร่วมกัน เครื่องมือนี้ใช้เพื่อพัฒนา ไม่ใช้จัดอันดับโรงเรียนหรือบุคลากร</p></div>
      <div class="grp"><div class="grp-h">เกณฑ์การพิจารณา</div><div class="table-wrap"><table class="tb"><thead><tr><th>ระดับ</th><th>ความหมาย</th></tr></thead><tbody><tr><td>2 ทำได้ชัดเจน</td><td>มีการดำเนินงานจริงและเห็นหลักฐานหรือผลจากการปฏิบัติ</td></tr><tr><td>1 กำลังพัฒนา</td><td>มีการดำเนินงานแล้วบางส่วน แต่ยังไม่ต่อเนื่องหรือไม่ชัดเจน</td></tr><tr><td>0 ต้องได้รับการช่วยเหลือ</td><td>ยังไม่พบการดำเนินงาน หรือเป็นประเด็นที่ควรได้รับการช่วยเหลือ</td></tr><tr><td>N/A</td><td>ไม่เกี่ยวข้องหรือมีข้อมูลไม่เพียงพอในการพิจารณาครั้งนี้</td></tr></tbody></table></div><p class="small text-muted">ไม่จำเป็นต้องตรวจเอกสารทุกฉบับ ให้เลือกเฉพาะหลักฐานที่สัมพันธ์กับประเด็นที่กำลังนิเทศ</p></div>
      ${areaGroups.map((g,gi)=>`<div class="grp"><div class="grp-h">${esc(g.group)} <span class="small text-muted">(ข้อ ${gi < 5 ? (gi === 0 ? '1-4' : gi === 1 ? '5-8' : gi === 2 ? '9-14' : gi === 3 ? '15-18' : '19-22') : gi === 5 ? '23-26' : '27-30'}${gi >= 5 ? ' — ไม่บังคับตอบ' : ''})</span></div><div class="area-question">${gi===0?'คำถาม: โรงเรียนรู้หรือไม่ว่าต้องการพัฒนาผู้เรียนเรื่องใด และใช้ข้อมูลในการพัฒนาโรงเรียนจริงหรือไม่':gi===1?'คำถาม: หลักสูตรที่โรงเรียนกำหนดถูกนำไปใช้ในการจัดการเรียนรู้จริงหรือไม่':gi===2?'คำถาม: ในชั้นเรียน ผู้เรียนได้คิด ลงมือทำ และเกิดการเรียนรู้หรือไม่':gi===3?'คำถาม: ครูรู้ได้อย่างไรว่าผู้เรียนเกิดการเรียนรู้ และนำข้อมูลนั้นไปทำอะไรต่อ':gi===4?'คำถาม: มีหลักฐานอะไรแสดงว่าผู้เรียนเกิดการเรียนรู้และมีพัฒนาการ':gi===5?'':'คำถาม: การเรียนสองส่วนช่วยกันพัฒนาผู้เรียนหรือดำเนินไปคนละส่วน'}</div><div class="area-items">${g.items.map((q,qi)=>{const n=g.items.slice(0,qi).length+areaGroups.slice(0,gi).reduce((s,x)=>s+x.items.length,0)+1;const v=(AREA_FORM_STATE.ratings||{})[n]||'';const note=(AREA_FORM_STATE.notes||{})[n]||'';return `<div class="area-item"><div class="area-q"><b>${n}.</b> ${esc(q)}</div><div class="area-score" role="radiogroup" aria-label="คะแนนข้อ ${n}">${['2','1','0','N/A'].map(x=>`<label class="score-choice score-${x==='N/A'?'na':x}"><input type="radio" name="area-score-${n}" value="${x}" data-area-score="${n}" ${v===x?'checked':''}> <span>${x}</span></label>`).join('')}</div><label class="area-field"><span>สิ่งที่พบ/หมายเหตุ</span><textarea data-area-note="${n}" rows="2" placeholder="บันทึกหลักฐานหรือข้อสังเกต">${esc(note)}</textarea></label>${n<=4?`<div class="area-evidence"><b>ตัวอย่างหลักฐาน:</b> แผนพัฒนาคุณภาพ แผนปฏิบัติการ ข้อมูลผู้เรียนและผลประเมิน SAR บันทึกนิเทศภายใน หรือการสนทนากับผู้บริหารและครู</div>`:''}</div>`}).join('')}</div></div>`).join('')}
      <div class="area-actions"><span id="areaProgress" class="small text-muted" aria-live="polite"></span><button class="btn btn-primary" id="areaSaveBtn" onclick="saveAreaEvaluation()">💾 ${AREA_EDIT_ROW ? 'บันทึกการแก้ไข' : 'บันทึกแบบนิเทศทั่วไประดับพื้นที่'}</button></div>
    </div><div class="form-wrap"><div class="grp"><div class="grp-h">ประวัติแบบนิเทศทั่วไประดับพื้นที่</div><div id="areaHistory" class="loading">กำลังโหลดประวัติ...</div></div></div>`;
  initPinBar('areaPinCard');
  wrap.querySelectorAll('[data-area-field]').forEach(x=>x.addEventListener('input',()=>{AREA_FORM_STATE[x.dataset.areaField]=x.value; markFormDirty();}));
  wrap.querySelectorAll('[data-area-type]').forEach(x=>x.addEventListener('change',()=>{AREA_FORM_STATE.formTypes=Array.from(wrap.querySelectorAll('[data-area-type]:checked')).map(c=>types[Number(c.dataset.areaType)].value); markFormDirty();}));
  wrap.querySelectorAll('[data-area-score]').forEach(x=>x.addEventListener('change',()=>{AREA_FORM_STATE.ratings=AREA_FORM_STATE.ratings||{};AREA_FORM_STATE.ratings[x.dataset.areaScore]=x.value; markFormDirty(); updateAreaProgress();}));
  wrap.querySelectorAll('[data-area-note]').forEach(x=>x.addEventListener('input',()=>{AREA_FORM_STATE.notes=AREA_FORM_STATE.notes||{};AREA_FORM_STATE.notes[x.dataset.areaNote]=x.value; markFormDirty();}));
  $('#areaHistory').className = '';
  $('#areaHistory').innerHTML = history && history.success ? areaHistoryHtml()
    : '<div class="empty">โหลดประวัติไม่สำเร็จ กรุณาตรวจอินเทอร์เน็ตแล้วเปิดแบบนิเทศใหม่</div>';
  updateAreaProgress();
}

function missingAreaItems() {
  const r = AREA_FORM_STATE.ratings || {};
  return Array.from({ length: 22 }, (_, i) => i + 1).filter(n => r[n] === undefined || r[n] === '');
}
function updateAreaProgress() {
  const box = $('#areaProgress');
  if (!box) return;
  const missing = missingAreaItems();
  if (missing.length) { box.textContent = 'ให้คะแนนแล้ว ' + (22 - missing.length) + ' จาก 22 ข้อ'; return; }
  const sum = Object.keys(AREA_FORM_STATE.ratings).filter(n => Number(n) <= 22).reduce((s, n) => s + (Number(AREA_FORM_STATE.ratings[n]) || 0), 0);
  const pct = Math.round(sum / 44 * 100);
  box.textContent = 'ครบ 22 ข้อ · ร้อยละ ' + pct + ' ระดับ ' + getLevel(pct);
}

function areaHistoryHtml() {
  if (!AREA_HISTORY.length) return '<div class="empty">ยังไม่มีประวัติแบบนิเทศนี้สำหรับสถานศึกษาที่เลือก</div>';
  return `<div class="table-wrap"><table class="tb"><thead><tr><th>วันที่บันทึก</th><th>วันที่นิเทศ</th><th>ผู้นิเทศ</th><th>จัดการ</th></tr></thead><tbody>${AREA_HISTORY.map((x, i) => `<tr><td>${esc(x.timestamp)}</td><td>${esc(x.evalDate || '—')}</td><td>${esc(x.supervisor || '—')}</td><td>${x.canEdit === false ? '<span class="small text-muted">เฉพาะผู้บันทึก</span>' : `<button type="button" class="btn btn-mini" onclick="editAreaEvaluation(${i})">✏️ แก้ไข</button> <button type="button" class="btn btn-mini btn-del" onclick="deleteAreaEvaluation(${i})">🗑 ลบ</button>`}</td></tr>`).join('')}</tbody></table></div>`;
}

async function editAreaEvaluation(index) {
  const item = AREA_HISTORY[index];
  if (!SELECTED || !item) return;
  if (!confirmDiscardChanges()) return;
  AREA_ACTIVE_SCHOOL = SELECTED.id;
  AREA_EDIT_ROW = Number(item.row);
  AREA_EDIT_TIMESTAMP = item.timestamp;
  await showAreaEvaluation();
}

async function deleteAreaEvaluation(index) {
  const item = AREA_HISTORY[index];
  if (!SELECTED || !item) return;
  if (!confirmDiscardChanges()) return;
  if (!confirm('ยืนยันลบแบบนิเทศที่บันทึกเมื่อ ' + item.timestamp + ' ?')) return;
  const onHistoryTab = $('#tab-hist') && $('#tab-hist').classList.contains('active');
  const res = await post('deleteAreaEvaluation', { id: SELECTED.id, row: item.row, timestamp: item.timestamp });
  toast((res && res.message) || 'ลบไม่สำเร็จ', !!(res && res.success));
  AREA_EDIT_ROW = null;
  AREA_EDIT_TIMESTAMP = '';
  if (onHistoryTab) showEvalHistory(); else showAreaEvaluation();
}

async function cancelAreaEdit() {
  if (!confirmDiscardChanges()) return;
  AREA_EDIT_ROW = null;
  AREA_EDIT_TIMESTAMP = '';
  await showAreaEvaluation();
}

async function confirmMissingAreaItems() {
  const missing = missingAreaItems();
  if (!missing.length) return true;
  const text = 'ยังไม่ได้ให้คะแนน ' + missing.length + ' ข้อ (ข้อ ' + missing.join(', ') + ') รายการนี้จะยังไม่มีร้อยละและระดับ';
  if (!window.Swal) return confirm(text + '\nต้องการบันทึกต่อหรือไม่?');
  const r = await Swal.fire({ icon: 'warning', title: 'ให้คะแนนยังไม่ครบ', text, showCancelButton: true, focusCancel: true, confirmButtonText: 'บันทึกทั้งที่ไม่ครบ', cancelButtonText: 'กลับไปกรอกต่อ' });
  return r.isConfirmed;
}

async function saveAreaEvaluation() {
  if (AREA_SAVING) return;
  if (!SELECTED) { toast('กรุณาเลือกสถานศึกษาก่อน', false); return; }
  if (!Object.keys(AREA_FORM_STATE.ratings || {}).length) { toast('กรุณาให้คะแนนอย่างน้อย 1 ข้อ', false); return; }
  const date = $('[data-area-field="visitDate"]');
  const dateError = !AREA_FORM_STATE.visitDate ? 'กรุณาระบุวันที่นิเทศ' : AREA_FORM_STATE.visitDate > todayLocal() ? 'วันที่นิเทศต้องไม่เป็นวันในอนาคต' : '';
  if (dateError) { toast(dateError, false); if (date) date.focus(); return; }
  AREA_SAVING = true;
  const btn = $('#areaSaveBtn');
  if (btn) btn.disabled = true;
  try {
    if (!await confirmMissingAreaItems()) return;
    saveAreaDraft();
    const payload = { id: SELECTED.id, name: SELECTED.name, requestId: AREA_REQUEST_ID, details: AREA_FORM_STATE };
    if (AREA_EDIT_ROW) { payload.editRow = AREA_EDIT_ROW; payload.editTimestamp = AREA_EDIT_TIMESTAMP; }
    const res = await post(AREA_EDIT_ROW ? 'updateAreaEvaluation' : 'saveAreaEvaluation', payload);
    if (res && res.success) {
      setFormClean();
      clearAreaDraft();
      AREA_EDIT_ROW = null;
      AREA_EDIT_TIMESTAMP = '';
      await showAreaEvaluation();
      window.scrollTo(0, 0);
      toast(res.message || 'บันทึกแบบนิเทศแล้ว', true);
    } else toast((res && res.message) || 'บันทึกไม่สำเร็จ', false);
  } finally {
    AREA_SAVING = false;
    if (btn && btn.isConnected) btn.disabled = false;
  }
}

function buildAll() {
  destroyPinMaps();
  buildTab1(); buildTab2(); buildTab3(); buildTab4(); buildTab5(); buildTab6(); buildTab7();
  if (SELECTED) { initPinBar(); }
  updateScoreBar();
  applyAnswersToDom();
}

// ============================================================
// บันทึกผลการนิเทศ
// ============================================================
function collectResult() {
  if (!SELECTED) return null;
  const t = SELECTED;
  const f = SCHOOLS.find(x => x.id === SELECTED.id) || {};
  const basic = {};
  document.querySelectorAll('input.kv-v').forEach(x => {
    const dk = x.closest('label').dataset.key;
    if (dk) basic[dk] = x.value;
  });
  document.querySelectorAll('input[name=formType]:checked').forEach(r => STATE.evalMeta.formType = r.value);

  // จุดแข็ง (สูงสุด 3)
  const strengths = [];
  document.querySelectorAll('input.strength-inp').forEach(x => {
    if (x.value.trim()) strengths.push(x.value.trim());
  });
  // ความต้องการสนับสนุน
  const support = [];
  document.querySelectorAll('.supchk input:checked').forEach(x => support.push(x.value));
  const support_etc = (document.querySelector('[data-key=support_etc]') || {}).value || '';

  // ข้อตกลง
  const agreements = [];
  document.querySelectorAll('#agreeTb tbody tr').forEach(tr => {
    const row = {};
    tr.querySelectorAll('input.agree-inp').forEach(inp => row[inp.dataset.k] = inp.value);
    if (Object.values(row).some(v => v)) agreements.push(row);
  });

  const fiveQ = {};
  for (let i = 1; i <= 5; i++) fiveQ[i] = ((document.querySelector(`[data-key="sum:${i}"]`) || {}).value || '');

  const s1 = sumSc('part1');
  const s2 = sumSc('part2');
  const s3 = sumSc('cl3');
  const s4 = sumSc('ck4');
  const pct = Math.round(s1 / 44 * 100);
  const level = getLevel(pct);

  const basicData = {
    name: basic.name !== undefined && basic.name !== '' ? basic.name : t.name,
    id: t.id,
    evalDate: basic.evalDate || todayLocal(),
    informant: basic.informant || ''
  };
  const selectedRound = STATE.evalMeta.formType || ROUNDS[0].v;
  const roundOther = String(STATE.evalMeta.roundOther || '').trim();
  const fullRound = selectedRound === 'รอบที่ 3 (เพิ่มเติม)' && roundOther ? selectedRound + ': ' + roundOther : selectedRound;
  const evalData = {
    formType: fullRound,
    round: fullRound,
    answers: STATE.answers,
    notes: { support_etc, develop: (document.querySelector('[data-key=develop]')||{}).value || '' , ...STATE.notes },
    basic: { ...basic, ...t },
    strengths, develop: (document.querySelector('[data-key=develop]')||{}).value || '',
    support, agreements, fiveQ,
    basicData,
    s1, s2, s3, s4, totalScore: s1, pct, level,
    avgS1: s1
  };
  evalData.followUp = {
    f1: basic.f1, f2: basic.f2, f3: basic.f3, fStatus: basic.fStatus || '',
    statusDev: (document.querySelector('input[name=statusDev]:checked') || {}).value || ''
  };
  evalData.sigAdmin = basic.sigAdmin || '';
  evalData.sigLead = basic.sigLead || '';
  evalData.sigRecord = basic.sigRecord || '';
  evalData.evalDate = basic.sigDate || basic.evalDate || todayLocal();
  return { schoolData: { row: t.row, id: t.id, name: basicData.name, address: basic.address, dist: basic.dist, subdist: basic.subdist, phone: basic.phone, form: basic.form || f.form, admin: basic.admin, staff: basic.staff, students: basic.students }, evalData };
}

async function saveResult(editRow) {
  if (typeof INSPECTION_MODE !== 'undefined' && INSPECTION_MODE === 'general') {
    toast('โหมดนิเทศทั่วไปให้บันทึกผ่านแบบนิเทศทั่วไประดับพื้นที่เท่านั้น', false);
    return;
  }
  const payload = collectResult();
  if (!payload) { toast("กรุณาเลือกสถานศึกษาก่อน", false); return; }
  if (payload.evalData.s1 === 0 && Object.keys(STATE.answers).length === 0) {
    toast("ยังไม่มีการให้คะแนนหรือบันทึกข้อมูล — หากต้องการบันทึก โปรดให้คะแนนอย่างน้อย 1 ข้อ", false);
    return;
  }
  const res = await post('saveSchoolEvaluation', { ...payload, supervisor: CURRENT_USER ? (CURRENT_USER.fname + ' (' + CURRENT_USER.username + ')') : '', editRow: editRow || EDIT_ROW || null, editTimestamp: EDIT_TIMESTAMP, requestId: SAVE_REQUEST_ID || (SAVE_REQUEST_ID = newRequestId()), schoolBase: SELECTED });
  if (res && res.success) {
    toast(res.message || 'บันทึกเรียบร้อยแล้ว', true);
    clearDraft();
    EDIT_ROW = null;
    EDIT_TIMESTAMP = '';
    SAVE_REQUEST_ID = '';
    setFormClean();
    if (SELECTED) SELECTED = { ...SELECTED, ...payload.schoolData };
    showEvalHistory();
  } else {
    toast((res && res.message) || 'บันทึกไม่สำเร็จ', false);
  }
}

// ============================================================
// AI: ร่างข้อตกลงเพื่อการพัฒนา
// ============================================================
async function aiDraftAgreement() {
  const collect = collectResult();
  if (!collect) return;
  const c = collect.evalData;
  const prompt = "โรงเรียน " + c.basicData.name + " ผลการนิเทศ: ส่วนที่1 " + c.s1 + "/44 (" + c.pct + "%) ระดับ " + c.level +
    "\nจุดแข็ง: " + (c.strengths.join(', ') || '-') +
    "\nประเด็นพัฒนา: " + (c.develop || '-') +
    "\nความต้องการสนับสนุน: " + (c.support.join(', ') || '-') +
    "\n\nจงร่างตารางข้อตกลงเพื่อการพัฒนา (Agreement) ไม่เกิน 3 แถว โดยแต่ละแถวประกอบด้วย: ประเด็นที่จะพัฒนา, สิ่งที่จะดำเนินการ, ผู้รับผิดชอบ, ผู้สนับสนุน, หลักฐานที่จะดูครั้งต่อไป, กำหนดติดตาม — ตอบเป็น JSON array เช่น [{\"agree_1\":\"...\",\"agree_2\":\"...\",\"agree_3\":\"...\",\"agree_4\":\"...\",\"agree_5\":\"...\",\"agree_6\":\"...\"}]";
  toast("กำลังประมวลผลด้วย AI ...", false);
  const r = await post('chat', prompt);
  const replyText = (r && r.reply) || '';
  try {
    const data = JSON.parse(replyText.replace(/```json|```/g, '').trim());
    if (Array.isArray(data)) {
      document.querySelectorAll('#agreeTb tbody tr').forEach(tr => tr.remove());
      data.forEach(row => addAgreeRow(row));
      toast("AI ร่างข้อตกลง เรียบร้อย — ตรวจทานและแก้ไขก่อนบันทึก", true);
    }
  } catch (e) {
    toast("AI ตอบไม่สามารถแปลงเป็นตารางได้: " + (replyText.slice(0, 80) || (r && r.message) || 'ติดต่อ AI ไม่สำเร็จ'), false);
  }
}

// ============================================================
// ไฟล์หลักฐาน (เก็บใน Drive opec-uploads)
// ============================================================
async function showUploadsPanel() {
  switchTab('tab-files');
  const wrap = $('#filesWrap');
  if (!wrap) return;
  if (!SELECTED) { wrap.innerHTML = `<div class="empty">กรุณาเลือกสถานศึกษา เพื่อจัดการไฟล์หลักฐาน</div>`; return; }
  const schoolId = String(SELECTED.id);
  const existingInput = $('#filePick');
  if (wrap.dataset.schoolId === schoolId && existingInput && existingInput.dataset.uploading === 'true') return;
  wrap.dataset.schoolId = schoolId;
  wrap.innerHTML = `<div class="form-wrap">
    <div class="grp">
      <div class="grp-h">📎 ไฟล์หลักฐานการนิเทศ — ${esc(SELECTED.name)}</div>
      <div class="upload-row">
        <input type="file" id="filePick" multiple accept=".jpg,.jpeg,.png,.pdf,.doc,.docx,.xls,.xlsx">
        <button id="uploadButton" class="btn btn-primary" onclick="doUpload()">⬆️ อัปโหลด</button>
      </div>
      <div class="hint" style="margin:6px 0 10px">รองรับภาพถ่าย เอกสาร PDF/Word/Excel ในโฟลเดอร์ Drive "opec-uploads" (แยกตามรหัสโรงเรียน) — ไม่เกิน 8MB/ไฟล์</div>
      <div id="fileList" class="file-list"></div>
    </div>
  </div>`;
  await refreshFiles(schoolId);
}

function isUploadPanelCurrent(schoolId, box) {
  const panel = $('#tab-files');
  return Boolean(SELECTED && String(SELECTED.id) === schoolId && panel && panel.classList.contains('active') && box && box.isConnected && $('#fileList') === box);
}

async function showUploadPermissionError(schoolId, box) {
  if (!isUploadPanelCurrent(schoolId, box)) return;
  const message = 'ระบบยังไม่ได้รับสิทธิ์จัดเก็บไฟล์ใน Google Drive กรุณาแจ้งผู้ดูแลระบบให้อนุมัติสิทธิ์ Drive สำหรับระบบนิเทศ แล้วลองใหม่';
  box.innerHTML = `<div class="empty">${esc(message)}</div>`;
  if (window.Swal) await Swal.fire({ icon: 'warning', title: 'ยังไม่พร้อมใช้งานไฟล์หลักฐาน', text: message, confirmButtonText: 'รับทราบ' });
  else toast(message, false);
}

async function refreshFiles(schoolId = SELECTED ? String(SELECTED.id) : '') {
  const box = $('#fileList');
  if (!isUploadPanelCurrent(schoolId, box)) return;
  box.innerHTML = `<div class="loading">กำลังโหลดไฟล์...</div>`;
  const r = await post('getUploads', { schoolId });
  if (!isUploadPanelCurrent(schoolId, box)) return;
  if (r && r.code === 'DRIVE_AUTH_REQUIRED') { await showUploadPermissionError(schoolId, box); return; }
  if (!r || !r.success) { box.innerHTML = `<div class="empty">${esc((r||{}).message || 'โหลดไม่สำเร็จ')}</div>`; return; }
  const list = r.data || [];
  if (!list.length) { box.innerHTML = `<div class="empty">ยังไม่มีไฟล์หลักฐานของโรงเรียนนี้</div>`; return; }
  box.innerHTML = list.map(f => `<div class="file-row">
    <span class="file-ic">📄</span>
    <div class="file-info"><b>${esc(f.name)}</b><small>${f.sizeKb} KB · ${esc(f.date)}</small></div>
    <div class="file-act">
      <button class="btn btn-mini" onclick="openUpload('${esc(f.id)}', this)">⬇️ เปิด/ดาวน์โหลด</button>
      <button class="btn btn-mini btn-del" onclick="deleteUpload('${esc(f.id)}')">🗑 ลบ</button>
    </div>
  </div>`).join('');
}

async function doUpload() {
  const input = $('#filePick');
  const button = $('#uploadButton');
  const box = $('#fileList');
  const schoolId = SELECTED ? String(SELECTED.id) : '';
  if (!input || input.dataset.uploading === 'true' || !isUploadPanelCurrent(schoolId, box)) return;
  const files = Array.from(input.files || []);
  if (!files.length) { toast('เลือกไฟล์ก่อน', false); return; }
  const maxBytes = 8 * 1024 * 1024;
  const allowedExtension = /\.(jpe?g|png|pdf|docx?|xlsx?)$/i;
  const failures = [];
  let uploaded = 0;
  let permissionRequired = false;
  input.dataset.uploading = 'true';
  input.disabled = true;
  if (button) { button.disabled = true; button.textContent = 'กำลังอัปโหลด...'; }
  try {
    for (const f of files) {
      if (!isUploadPanelCurrent(schoolId, box)) break;
      if (!allowedExtension.test(f.name)) { failures.push('"' + f.name + '": รองรับ JPG/PNG/PDF/Word/Excel เท่านั้น'); continue; }
      if (f.size > maxBytes) { failures.push('"' + f.name + '": ใหญ่เกิน 8MB'); continue; }
      if (!f.size) { failures.push('"' + f.name + '": ไฟล์ว่าง'); continue; }
      try {
        const compressed = await compressImage(f);
        const data64 = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
          reader.onerror = () => reject(new Error('อ่านไฟล์ไม่สำเร็จ'));
          reader.onabort = () => reject(new Error('การอ่านไฟล์ถูกยกเลิก'));
          reader.readAsDataURL(compressed);
        });
        if (!isUploadPanelCurrent(schoolId, box)) break;
        if (!data64) throw new Error('ไม่พบข้อมูลไฟล์');
        const r = await post('uploadFile', { schoolId, filename: compressed.name, mime: compressed.type || 'application/octet-stream', data64 });
        if (r && r.code === 'DRIVE_AUTH_REQUIRED') {
          permissionRequired = true;
          await showUploadPermissionError(schoolId, box);
          break;
        }
        if (r && r.success) uploaded++;
        else failures.push('"' + f.name + '": ' + ((r || {}).message || 'อัปโหลดไม่สำเร็จ'));
      } catch (e) {
        failures.push('"' + f.name + '": ' + (e.message || 'อัปโหลดไม่สำเร็จ'));
      }
    }
    if (isUploadPanelCurrent(schoolId, box) && !permissionRequired) {
      if (uploaded) await refreshFiles(schoolId);
      if (!isUploadPanelCurrent(schoolId, box)) return;
      if (failures.length && window.Swal) await Swal.fire({ icon: 'warning', title: uploaded ? 'อัปโหลดสำเร็จ ' + uploaded + ' ไฟล์' : 'อัปโหลดไม่สำเร็จ', text: failures.join('\n'), confirmButtonText: 'รับทราบ' });
      else if (failures.length) toast(failures.join(' · '), false);
      else if (uploaded) toast('อัปโหลดสำเร็จ ' + uploaded + ' ไฟล์', true);
    }
  } finally {
    input.dataset.uploading = 'false';
    if (isUploadPanelCurrent(schoolId, box) && $('#filePick') === input) {
      input.disabled = false;
      input.value = '';
      if (button) { button.disabled = false; button.textContent = '⬆️ อัปโหลด'; }
    }
  }
}

// โหลดไฟล์ผ่าน API หลังเข้าสู่ระบบ (ลิงก์ Drive ไม่แชร์สาธารณะ)
async function openUpload(id, button) {
  if (!SELECTED || !SELECTED.id) return;
  if (button) button.disabled = true;
  try {
    const r = await post('getUploadFile', { id, schoolId: SELECTED.id });
    if (!r || !r.success) { toast((r || {}).message || 'เปิดไฟล์ไม่สำเร็จ', false); return; }
    const bytes = Uint8Array.from(atob(r.data.data64), c => c.charCodeAt(0));
    const url = URL.createObjectURL(new Blob([bytes], { type: r.data.mime }));
    const a = document.createElement('a');
    a.href = url;
    a.download = r.data.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } finally {
    if (button) button.disabled = false;
  }
}

async function deleteUpload(id) {
  if (!SELECTED || !SELECTED.id) return;
  if (!confirm('ยืนยันลบไฟล์นี้?')) return;
  const r = await post('deleteUpload', { id, username: CURRENT_USER ? CURRENT_USER.username : '', schoolId: SELECTED.id });
  if (r && r.success) { toast(r.message, true); refreshFiles(); }
  else toast((r || {}).message || 'ลบไม่สำเร็จ', false);
}

// ============================================================
// ประวัติการนิเทศ
// ============================================================
async function showEvalHistory() {
  if (!confirmDiscardChanges()) return;
  switchTab('tab-hist');
  const wrap = $('#histWrap');
  if (!SELECTED) { wrap.innerHTML = `<div class="empty">กรุณาเลือกสถานศึกษา เพื่อดูประวัติการนิเทศ</div>`; return; }
  wrap.innerHTML = `<div class="loading">กำลังโหลดข้อมูล...</div>`;
  const schoolId = SELECTED.id;
  const area = await post('getAreaEvaluations', schoolId);
  const r = await post('getSchoolEvaluations', schoolId);
  if (!SELECTED || SELECTED.id !== schoolId) return;
  if (!r || !r.success || !area || !area.success) { wrap.innerHTML = `<div class="empty">โหลดไม่สำเร็จ</div>`; return; }
  AREA_HISTORY = area.data;
  const list = HIST_LIST = r.data;
  const areaHtml = `<div class="panel-head"><h2>📜 ประวัติการนิเทศ</h2></div><div class="grp"><div class="grp-h">แบบนิเทศทั่วไประดับพื้นที่ · ${esc(SELECTED.name)}</div>${areaHistoryHtml()}</div>`;
  if (!list.length) { wrap.innerHTML = areaHtml; return; }
  wrap.innerHTML = areaHtml + `<div class="grp-h" style="margin-top:16px">แบบเต็มรูปแบบ (ปิดรับบันทึกใหม่ ดูได้อย่างเดียว)</div><div class="hist-list">` + list.map((h, i) => {
    const d = h.details || {};
    return `<div class="hist-card">
      <div class="hist-top"><b>${esc(h.form || '')}</b><span>${esc(h.timestamp)}</span></div>
      <div class="hist-scores">ส่วนที่1 ${h.s1}/44 · ผ่าน ${h.pct}% · ระดับ ${esc(h.level)}</div>
      <div class="hist-notes">
        <div><b>จุดแข็ง:</b> ${esc((d.strengths || []).length ? d.strengths.join(' · ') : '-')}</div>
        <div><b>ประเด็นพัฒนา:</b> ${esc(d.develop || '-')}</div>
        <div><b>ความต้องการสนับสนุน:</b> ${esc((d.support || []).join(' · ') || '-')}</div>
      </div>
      <div class="hist-actions">
        ${INSPECTION_MODE === 'full' ? `<button class="btn" onclick="loadHistoryRow(${h.row})">🔎 เห็นรายละเอียด / แก้ไข</button>` : ''}
        ${CURRENT_USER && CURRENT_USER.role === 'ผู้ดูแลระบบ' ? `<button class="btn btn-del" onclick="deleteEvalRow(${h.row})">🗑 ลบ</button>` : ''}
      </div>
    </div>`;
  }).join('') + `</div>`;
}

async function deleteEvalRow(row) {
  if (!confirm("ยืนยันลบผลการนิเทศแถวนี้? (ทำแล้วไม่สามารถกู้คืน)")) return;
  const item = HIST_LIST.find(x => Number(x.row) === Number(row)) || {};
  const r = await post('deleteSchoolEvaluation', { row, timestamp: item.timestamp, id: SELECTED ? SELECTED.id : '', admin: CURRENT_USER ? CURRENT_USER.username : '' });
  if (r && r.success) { toast("ลบเรียบร้อย", true); showEvalHistory(); }
  else toast((r && r.message) || "ลบไม่สำเร็จ", false);
}

async function loadHistoryRow(row) {
  if (!SELECTED) return;
  toast('กำลังโหลดรายละเอียด...', false);
  const r = await post('getSchoolEvaluations', SELECTED.id);
  if (!r || !r.success) { toast((r||{}).message || 'โหลดไม่สำเร็จ', false); return; }
  const rec = (r.data || []).find(x => Number(x.row) === Number(row));
  if (!rec) { toast('ไม่พบรายการนี้แล้ว', false); return; }
  const d = rec.details || {};
  STATE = {
    answers: d.answers || {},
    notes: d.notes || {},
    multibasic: d.multibasic || {},
    multiVals: d.multiVals || {},
    basic: d.basic || {},
    evalMeta: { formType: (d.formType || '').indexOf('รอบที่ 3 (เพิ่มเติม)') === 0 ? 'รอบที่ 3 (เพิ่มเติม)' : (d.formType || 'รอบที่ 1 (ภาคเรียนที่ 1)'), round: d.round || '', roundOther: (d.formType || '').indexOf('รอบที่ 3 (เพิ่มเติม): ') === 0 ? d.formType.replace('รอบที่ 3 (เพิ่มเติม): ', '') : '' }
  };
  EDIT_ROW = Number(row);
  EDIT_TIMESTAMP = rec.timestamp;
  SAVE_REQUEST_ID = newRequestId();
  buildAll();
  // คืนค่า radios/checkbox อื่น ๆ ที่ buildTab ไม่ได้ render จาก STATE
  const ft = STATE.evalMeta.formType;
  if (ft) {
    document.querySelectorAll(`input[name=formType][value="${esc(ft)}"]`).forEach(x => x.checked = true);
  }
  // ค่าพื้นฐาน (kv-v) ที่เก็บใน STATE.basic ผ่าน dataset.key
  document.querySelectorAll('label.keyval').forEach(lb => {
    const dk = lb.dataset.key;
    if (dk && STATE.basic[dk] !== undefined && STATE.basic[dk] !== null) {
      const inp = lb.querySelector('.kv-v');
      if (inp) inp.value = STATE.basic[dk];
    }
  });
  // ลงชื่อ/วันที่
  ['sigAdmin','sigLead','sigRecord','sigDate','evalDate'].forEach(k => {
    if (STATE.basic[k]) {
      const inp = document.querySelector(`label[data-key="${k}"] .kv-v`);
      if (inp) inp.value = STATE.basic[k];
    }
  });
  // สถานะการพัฒนา (statusDev) radio
  const sd = (d.followUp && d.followUp.statusDev) || '';
  if (sd) {
    const rb = document.querySelector(`input[name=statusDev][value="${esc(sd)}"]`);
    if (rb) rb.checked = true;
  }
  // followUp f1-f3/fStatus
  const fu = d.followUp || {};
  ['f1','f2','f3','fStatus'].forEach(k => {
    if (fu[k]) {
      const inp = document.querySelector(`label[data-key="${k}"] .kv-v`);
      if (inp) inp.value = fu[k];
    }
  });
  // 5 คำถาม (sum:1-5)
  for (let i = 1; i <= 5; i++) {
    const v = (d.fiveQ && d.fiveQ[i]) || '';
    if (v) {
      const ta = document.querySelector(`[data-key="sum:${i}"]`);
      if (ta) ta.value = v;
    }
  }
  // จุดแข็ง / ประเด็นพัฒนา / สนับสนุน
  (d.strengths || []).forEach((s, i) => {
    const inp = document.querySelector(`input.strength-inp[data-i="${i+1}"]`);
    if (inp) inp.value = s;
  });
  if (d.develop) {
    const dv = document.querySelector('[data-key=develop]');
    if (dv) dv.value = d.develop;
  }
  if (d.support && d.support.length) {
    d.support.forEach(v => {
      const cb = document.querySelector(`.supchk input[value="${esc(v)}"]`);
      if (cb) cb.checked = true;
    });
  }
  // ข้อตกลง (agreements) — ลบแถวเปล่าที่ buildTab6 สร้าง แล้วเพิ่มแถวจากข้อมูล
  const tbody = document.querySelector('#agreeTb tbody');
  if (tbody) {
    tbody.querySelectorAll('tr').forEach(tr => tr.remove());
    (d.agreements || []).forEach(row => addAgreeRow(row || {}));
    if (!(d.agreements || []).length) addAgreeRow({});
  }
  switchTab('tab-1');
  updateScoreBar();
  applyAnswersToDom();
  setFormClean();
  EDIT_ROW = Number(row);
  const cancelBtn = $('#cancelEditBtn');
  if (cancelBtn) cancelBtn.style.display = 'block';
  toast('โหลดผลการนิเทศครั้งนี้เข้าฟอร์มแล้ว — แก้ไขแล้วกด "บันทึกผลการนิเทศ" เพื่ออัปเดต', true);
}

// ============================================================
// สถิติ
// ============================================================
async function showStatsPanel() {
  switchTab('tab-stats');
  const wrap = $('#statsWrap');
  wrap.innerHTML = `<div class="loading">กำลังโหลดสถิติ...</div>`;
  const r = await post('getStatsSchool');
  if (!r || !r.success) { wrap.innerHTML = `<div class="empty">โหลดไม่สำเร็จ</div>`; return; }
  const d = r.data;
  wrap.innerHTML = `
    <div class="stat-grid">
      <div class="stat-card"><b>${d.totalSchools}</b><span>สถานศึกษา</span></div>
      <div class="stat-card"><b>${d.totalEval}</b><span>ครั้งที่นิเทศ${d.areaEval ? ` (ทั่วไป ${d.areaEval})` : ''}</span></div>
      <div class="stat-card"><b>${d.totalUsers}</b><span>ผู้ใช้ระบบ</span></div>
      <div class="stat-card"><b>${d.avgPct}</b><span>ค่าเฉลี่ย (%)</span></div>
    </div>
    <div class="stat-grid">
      <div class="stat-card"><b>${d.staff}</b><span>ครู/บุคลากรรวม</span></div>
      <div class="stat-card"><b>${d.students}</b><span>นักเรียนรวม</span></div>
      <div class="stat-card"><b>${d.typeCount['แบบสอนสามัญ'] || 0}</b><span>แบบสามัญ</span></div>
      <div class="stat-card"><b>${d.typeCount['แบบสอนสามัญควบคู่ศาสนาอิสลาม'] || 0}</b><span>สามัญควบคู่ศาสนา</span></div>
      <div class="stat-card"><b>${d.typeCount['การศึกษาสงเคราะห์'] || 0}</b><span>การศึกษาสงเคราะห์</span></div>
    </div>
    <div class="hist-list">` +
    (d.latest.length ? d.latest.map(v => `<div class="hist-card"><b>${esc(v.name)}</b> · ${esc(v.form)} · ${v.pct === '' || v.pct == null ? 'ยังให้คะแนนไม่ครบ' : `ส่วนที่1 ${v.pct}% (${esc(v.level)})`} · ${esc(v.timestamp)}</div>`).join('') : `<div class="empty">ยังไม่มีข้อมูลการนิเทศ</div>`) +
    `</div>`;
}

// ============================================================
// ผู้ใช้ (admin)
// ============================================================
async function showUsersPanel() {
  switchTab('tab-users');
  const wrap = $('#usersWrap');
  if (!CURRENT_USER || CURRENT_USER.role !== 'ผู้ดูแลระบบ') { wrap.innerHTML = `<div class="empty">เฉพาะผู้ดูแลระบบ</div>`; return; }
  wrap.innerHTML = `<div class="loading">กำลังโหลด...</div>`;
  const r = await post('getUsers', { username: CURRENT_USER.username });
  if (!r || !r.success) { wrap.innerHTML = `<div class="empty">${esc((r||{}).message || 'โหลดไม่สำเร็จ')}</div>`; return; }
  wrap.innerHTML = `<table class="tb">
    <thead><tr><th>Username</th><th>ชื่อ-นามสกุล</th><th>โทร</th><th>บทบาท</th><th>สถานะ</th><th>จัดการ</th></tr></thead>
    <tbody>${r.data.map(u => `<tr>
      <td>${esc(u.username)}</td><td>${esc(u.fname)}</td><td>${esc(u.tel)}</td>
      <td>${esc(u.role)}</td><td><span class="stt ${u.status}">${esc(u.status)}</span></td>
      <td>${u.role !== 'ผู้ดูแลระบบ' ?
        `<button class="btn btn-mini" onclick="userStatus('${esc(u.username)}','ใช้งาน')">เปิดใช้</button>
         <button class="btn btn-mini btn-del" onclick="userStatus('${esc(u.username)}','ระงับ')">ระงับ</button>` : '—'}</td>
    </tr>`).join('')}</tbody></table>`;
}

async function userStatus(u, s) {
  const r = await post('setUserStatus', { admin: CURRENT_USER.username, username: u, status: s });
  if (r && r.success) { toast(r.message, true); showUsersPanel(); }
  else toast((r || {}).message || 'ไม่สำเร็จ', false);
}

// ============================================================
// ช่วยเหลือ / คู่มือ
// ============================================================
function showInfo() {
  switchTab('tab-info');
  $('#infoWrap').innerHTML = `
    <div class="help-card"><h3>📘 คู่มือการใช้งานระบบนิเทศออนไลน์ โรงเรียนเอกชน จ.นราธิวาส</h3>
    <p class="note">คู่มือนี้ใช้สำหรับการทำงานภาคสนามบนคอมพิวเตอร์ แท็บเล็ต และโทรศัพท์มือถือ</p>
    <h4>1. เข้าสู่ระบบ</h4>
    <ol>
      <li>ระบบเปิดใช้งานเฉพาะ <b>นิเทศทั่วไป</b> ในขณะนี้ ตัวเลือก <b>นิเทศเต็มรูปแบบ</b> ปิดการใช้งานชั่วคราว</li>
      <li>พิมพ์ Username และ Password แล้วกด <b>เข้าสู่ระบบ</b></li>
      <li>ถ้าต้องการเปิดโรงเรียนทันที ให้ค้นหาจากช่องเลือกสถานศึกษาบนหน้าเข้าสู่ระบบ แล้วเลือกรายการที่พบ</li>
    </ol>
    <h4>2. เลือกสถานศึกษา</h4>
    <ol>
      <li>ที่เมนูซ้าย ใช้ช่อง <b>ค้นหาสถานศึกษา</b> กรองด้วยรหัส ชื่อ อำเภอ หรือตำบล</li>
      <li>กดรายการโรงเรียนที่ต้องการ ระบบจะโหลดข้อมูลและเปิดแบบบันทึกให้อัตโนมัติ</li>
      <li>หากมีข้อมูลที่แก้ไขแล้วยังไม่บันทึก ระบบจะแจ้งเตือนก่อนเปลี่ยนโรงเรียน</li>
    </ol>
    <h4>3. นิเทศเต็มรูปแบบ</h4>
    <p>ตัวเลือกนี้ปิดการใช้งานชั่วคราว ให้ใช้เมนู <b>🧭 นิเทศทั่วไป</b> จนกว่าจะมีการเปิดใช้งานอีกครั้ง</p>
    <ol>
      <li><b>📁 ข้อมูลพื้นฐาน:</b> ตรวจทานรูปแบบการจัดการศึกษา ข้อมูล ณ วันที่นิเทศ รอบการนิเทศ และข้อมูลโรงเรียน</li>
      <li><b>🏛️ บริหาร/ระบบคุณภาพ:</b> ประเมินส่วนที่ 1</li>
      <li><b>📚 หลักสูตร/จัดการเรียนรู้:</b> ประเมินส่วนที่ 2 และ 3</li>
      <li><b>📊 วัดผล/ผลผู้เรียน:</b> ประเมินผลการเรียนรู้</li>
      <li><b>🧐 ตรวจเยี่ยมชั้นเรียน:</b> บันทึกผลการตรวจเยี่ยม</li>
      <li><b>🔧 สะท้อนผล/แผนพัฒนา:</b> บันทึกจุดแข็ง ประเด็นพัฒนา และข้อตกลง</li>
      <li><b>✅ ติดตาม/สรุป:</b> บันทึกการติดตามและสรุปผล</li>
    </ol>
    <h4>4. นิเทศทั่วไป</h4>
    <p>ระบบจะแสดงแบบ <b>🧭 นิเทศทั่วไประดับพื้นที่</b> เท่านั้น ให้กรอกข้อมูลทั่วไป เลือกรูปแบบการจัดการศึกษา ให้คะแนน 2/1/0/N/A และกด <b>บันทึกแบบนิเทศทั่วไประดับพื้นที่</b> เมื่อเปิดแบบฟอร์มอีกครั้ง ระบบจะเรียกข้อมูลรายการล่าสุดจาก <b>AREA_EVALUATIONS</b> กลับมาแสดงให้ตรวจสอบหรือแก้ไขต่อได้</p>
    <p>แบบบันทึกตามเอกสารฉบับล่าสุด หน้า 14–15 ครอบคลุมข้อ <b>1–22</b> สำหรับทุกสถานศึกษา โดยมี <b>ด้านที่ 4 การวัดและประเมินผล (ข้อ 15–18)</b> และ <b>ด้านที่ 5 ผลที่เกิดขึ้นกับผู้เรียน (ข้อ 19–22)</b> เพิ่มต่อจากด้านที่ 1–3 ส่วนที่ 2 ข้อ <b>23–30</b> ได้แก่ <b>ด้านที่ 6 การบริหารหลักสูตรสามัญควบคู่ศาสนาอิสลาม</b> และ <b>ด้านที่ 7 การเชื่อมโยงการเรียนรู้สามัญกับศาสนาอิสลาม</b> จะแสดงให้ทุกโรงเรียนเห็น แต่ไม่บังคับตอบ สามารถเว้นว่างได้</p>
    <h4>5. พิมพ์รายงาน / Export PDF</h4>
    <p>กด <b>🖨️ พิมพ์/Export PDF</b> เพื่อเปิดตัวอย่างรายงานก่อนพิมพ์ เลือก checkbox ได้ระหว่าง <b>รายงานแบบเต็มรูปแบบ</b>, <b>รายงานแบบนิเทศทั่วไป</b> หรือ <b>ทั้งหมด</b> จากนั้นกด <b>🖨️ พิมพ์/บันทึก PDF</b> และเลือก Save as PDF</p>
    <h4>6. คะแนนและการบันทึก</h4>
    <p>เกณฑ์คะแนน: <b>2</b>=ทำได้ชัดเจน, <b>1</b>=กำลังพัฒนา, <b>0</b>=ต้องได้รับการช่วยเหลือ, <b>N/A</b>=ไม่เกี่ยวข้องหรือข้อมูลไม่เพียงพอ</p>
    <p>เมื่อแก้ไขข้อมูลแล้วให้กดปุ่ม <b>💾 บันทึก</b> ทุกครั้ง หากกดเปลี่ยนเมนูหรือกลับหน้าแรกก่อนบันทึก ระบบจะแจ้งเตือน</p>
    <h4>7. ปักหมุดพิกัด</h4>
    <ol>
      <li>กดแผนที่หรือปุ่ม <b>📌 หาพิกัดปัจจุบัน</b></li>
      <li>เลือกดูได้ทั้ง <b>แผนที่ดาวเทียม</b> และ <b>แผนที่เส้นทาง</b></li>
      <li>ตรวจค่าละติจูด/ลองจิจูด แล้วกด <b>บันทึกพิกัด</b></li>
    </ol>
    <h4>8. ไฟล์หลักฐาน</h4>
    <p>ที่เมนู <b>📎 ไฟล์/หลักฐาน</b> รองรับ JPG, JPEG, PNG, PDF, Word และ Excel ขนาดไม่เกิน <b>8MB ต่อไฟล์</b> ไฟล์จะเก็บใน Drive โฟลเดอร์ <b>opec-uploads</b> แยกตามรหัสโรงเรียน</p>
    <h4>9. เมนูประวัติและสถิติ</h4>
    <p><b>📜 ประวัติการนิเทศ</b> ใช้ตรวจรายการที่เคยบันทึก และ <b>📊 สถิติระบบ</b> ใช้ดูจำนวนสถานศึกษา บุคลากร ผู้เรียน และจำนวนครั้งที่นิเทศ</p>
    <p>ในส่วน <b>ประวัติแบบนิเทศทั่วไประดับพื้นที่</b> กดปุ่ม <b>✏️ แก้ไข</b> เพื่อโหลดข้อมูลเดิมกลับเข้าแบบฟอร์ม แก้ไขแล้วกดบันทึก ระบบจะอัปเดตแถวเดิมและสำรองข้อมูลก่อนแก้ไข หากไม่ต้องการแก้ไขต่อ ให้กด <b>ยกเลิกแก้ไข</b></p>
    <p><b>กรณีอัปโหลดไม่ได้:</b> ให้แจ้งผู้ดูแลระบบตรวจสิทธิ์ Google Drive ของบัญชีผู้เผยแพร่ระบบก่อนทดลองใหม่</p>
    <h4>📘 คู่มือฉบับสมบูรณ์</h4>
    <p>ดาวน์โหลดคู่มือพร้อมคำอธิบายและภาพประกอบ: <a href="คู่มือการใช้งานระบบนิเทศออนไลน์_ฉบับสมบูรณ์.pdf" target="_blank" rel="noopener">PDF</a> · <a href="คู่มือการใช้งานระบบนิเทศออนไลน์_ฉบับสมบูรณ์.docx" target="_blank" rel="noopener">Word</a></p>
    <hr>
    <p><b>ขั้นตอนแนะนำแบบย่อ :</b></p>
    <ol>
      <li><b>แท็บที่ 1 📁</b> กรอก/ตรวจทานข้อมูลพื้นฐาน และเลือกรอบการนิเทศ (ครั้งที่ 1 หรือ 2)</li>
      <li><b>แท็บที่ 2-5</b> ประเมินตามส่วนที่ 1-4 ของคู่มือ โดยให้คะแนน 2/1/0/N/A พร้อมบันทึกหลักฐาน</li>
      <li><b>แท็บที่ 6 🔧</b> บันทึกจุดแข็ง ประเด็นพัฒนา ความต้องการสนับสนุน และข้อตกลงเพื่อการพัฒนา (ใช้ AI ช่วยร่างได้)</li>
      <li><b>แท็บที่ 7 ✅</b> บันทึกการติดตามภาคเรียนถัดไป สรุป 5 คำถาม และลงชื่อ</li>
      <li><b>แท็บ 📎 ไฟล์/หลักฐาน</b> อัปโหลดภาพถ่าย/เอกสารหลักฐานการนิเทศ เก็บในโฟลเดอร์ Drive "opec-uploads" (แยกตามรหัสโรงเรียน)</li>
      <li>กด <b>💾 บันทึกผลการนิเทศ</b> ที่เมนูด้านบน เพื่อส่งข้อมูลเข้าระบบ</li>
    </ol>
    <p><b>เกณฑ์คะแนน :</b> 2=ทำได้ชัดเจน, 1=กำลังพัฒนา, 0=ต้องได้รับการช่วยเหลือ, N/A=ไม่เกี่ยวข้อง<br>
    ส่วนที่ 1 (ข้อ 1-22) สูงสุด 44 คะแนน → ร้อยละ ≥80 ดีมาก / 60-79 ดี / 40-59 พอใช้ / <40 ต้องปรับปรุง</p>
    <p><b>รอบการนิเทศ :</b> ปีการศึกษาละ 2 ครั้ง (ครั้งที่ 1 ภาคเรียนที่ 1 : ศึกษาสภาพ / ครั้งที่ 2 ภาคเรียนที่ 2 : ติดตามการเปลี่ยนแปลง)</p></div>`;
}
