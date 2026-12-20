import {validate} from './data-validation.js';

const $ = id => document.getElementById(id);
const langs = ['zh-CN', 'zh-TW', 'en', 'ja', 'ko'];
const langLabels = ['简体中文', '繁體中文', 'English', '日本語', '한국어'];
const WEEKDAYS = [
  {d: 1, label: '周一'},
  {d: 2, label: '周二'},
  {d: 3, label: '周三'},
  {d: 4, label: '周四'},
  {d: 5, label: '周五'},
  {d: 6, label: '周六'},
  {d: 0, label: '周日'}
];
const DAY_PRESETS = [
  {label: '周一至周六', days: [1, 2, 3, 4, 5, 6]},
  {label: '仅周日', days: [0]},
  {label: '仅周三', days: [3]},
  {label: '仅周六', days: [6]},
  {label: '每日', days: [0, 1, 2, 3, 4, 5, 6]}
];
const ROUTE_NAMES_ZH = {
  'red-north': 'Red · Tumon 北向',
  'red-south': 'Red · Tumon 南向',
  'red-shopping': 'Red · 购物中心环线',
  'red-night': 'Red · 查莫洛村夜市（周三）',
  'red-flea': 'Red · 跳蚤市场早市（周六）',
  'red-lovers': 'Red · 恋人岬周日专线（周日）',
  'donki-loop': 'DONKI · 酒店接驳（免费）',
  'donki-airport': 'DONKI · 机场专线（服务时段）'
};
const ROUND_TRIP_ROUTES = new Set(['red-night', 'red-flea', 'red-lovers']);
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

let data, original;
let tab = 'trips';
let selected = '';
let dirty = false;

// State for the Excel timetable matrix editor
let sheetRouteId = 'red-north';
let sheetCalId = 'red-mon-sat';
let sheetDir = 'outbound'; // 'outbound' | 'return' | 'all' (for round-trip split routes)
let shiftMinutes = 45;
let showPasteDrawer = false;
// Working editable matrix synced to data.trips on every edit
// sheetState = { rows: [{key, stopId, occ}], cols: [{tripId, cells: {[rowKey]: string}}], routeId, calId, dir }
let sheetState = null;

const tabs = [
  ['trips', '班次时刻表（Excel 表格）'],
  ['stops', '站点管理'],
  ['calendars', '运营日历'],
  ['exceptions', '特殊日期'],
  ['serviceWindows', '服务时段（机场）']
];

function msg(text, kind = 'info') {
  const m = $('message');
  m.textContent = text;
  m.className = text ? kind : '';
}

function el(tag, text, cls) {
  const n = document.createElement(tag);
  if (text !== undefined) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}

function button(text, fn, cls = '') {
  const b = el('button', text, cls);
  b.type = 'button';
  b.onclick = fn;
  return b;
}

function changed(customMsg) {
  dirty = true;
  msg(customMsg || '有未保存的修改。请点击上方「保存到本地服务」或「下载 JSON」。', 'warn');
}

function field(parent, label, value, fn, type = 'text') {
  const l = el('label', label, 'field');
  const i = el('input');
  i.type = type;
  i.value = value ?? '';
  i.oninput = () => {
    fn(i.value);
    changed();
  };
  l.append(i);
  parent.append(l);
  return i;
}

function selectEl(parent, label, items, value, fn) {
  const l = el('label', label, 'field');
  const s = el('select');
  for (const [id, name] of items) {
    const o = el('option', name);
    o.value = id;
    s.append(o);
  }
  s.value = value;
  s.onchange = () => {
    fn(s.value);
  };
  l.append(s);
  parent.append(l);
  return s;
}

function stopBadge(stopId) {
  if (stopId.startsWith('red-')) {
    const code = stopId.slice(4);
    if (/^\d+[A-Z]?$/.test(code)) return code;
    if (code === 'market') return 'CV';
    if (code === 'flea') return 'FM';
    if (code === 'lovers') return 'TL';
  }
  if (stopId === 'donki') return 'D';
  if (stopId === 'airport') return '✈';
  return '•';
}

function stopDisplayName(s) {
  if (!s) return '';
  return s.names?.['zh-CN'] || s.name || s.id;
}

function routeDisplayName(r) {
  return ROUTE_NAMES_ZH[r.id] || r.name || r.id;
}

function daysSummary(days) {
  const set = new Set(days || []);
  if (set.size === 7) return '每日';
  if (set.size === 6 && !set.has(0)) return '周一至周六';
  if (set.size === 1 && set.has(0)) return '仅周日';
  if (set.size === 0) return '未勾选星期';
  return WEEKDAYS.filter(w => set.has(w.d)).map(w => w.label).join('、');
}

function normalizeTime(raw) {
  const s = String(raw ?? '').trim().replace(/[：．.]/g, ':');
  if (!s || s === '—' || s === '-' || s === '--') return '';
  // e.g. "907" -> "09:07", "0907" -> "09:07", "1430" -> "14:30"
  if (/^\d{3,4}$/.test(s)) {
    const hh = s.length === 3 ? s.slice(0, 1) : s.slice(0, 2);
    const mm = s.slice(-2);
    const candidate = hh.padStart(2, '0') + ':' + mm;
    if (TIME_RE.test(candidate)) return candidate;
  }
  // e.g. "9:7" or "9:07" -> "09:07"
  const m = s.match(/^(\d{1,2}):(\d{1,2})$/);
  if (m) {
    const candidate = m[1].padStart(2, '0') + ':' + m[2].padStart(2, '0');
    if (TIME_RE.test(candidate)) return candidate;
  }
  return s;
}

function addMinutesToTime(hhmm, delta) {
  if (!TIME_RE.test(hhmm)) return '';
  const [h, m] = hhmm.split(':').map(Number);
  const total = ((h * 60 + m + delta) % 1440 + 1440) % 1440;
  return String(Math.floor(total / 60)).padStart(2, '0') + ':' + String(total % 60).padStart(2, '0');
}

const options = key => data[key].map(x => [x.id, key === 'routes' ? routeDisplayName(x) : (x.names?.['zh-CN'] || x.name || x.id)]);

function uniqueId(arr, prefix) {
  let n = 1;
  while (arr.some(x => x.id === prefix + n)) n++;
  return prefix + n;
}

function titleOf(x) {
  return x.names?.['zh-CN'] || x.name || x.id || (x.date + ' · ' + x.calendarId);
}

function keyOf(x) {
  return x.id || x.date + '|' + x.calendarId;
}

// ---------- Round-trip direction filter ----------
function tripDirection(trip) {
  if (trip.id.includes('-back')) return 'return';
  if (trip.id.includes('-out')) return 'outbound';
  return 'outbound';
}

function getScopedTrips(routeId, calId, dir) {
  const all = data.trips.filter(t => t.routeId === routeId && t.calendarId === calId);
  if (!ROUND_TRIP_ROUTES.has(routeId) || dir === 'all') return all;
  return all.filter(t => tripDirection(t) === dir);
}

// ---------- Build ordered Excel rows (handles repeated loop stops like red-shopping) ----------
function buildSheetState(routeId, calId, dir) {
  const trips = getScopedTrips(routeId, calId, dir);
  // Build longest backbone order preserving repeated stop occurrences
  const rows = [];
  const rowKeys = new Set();
  const sortedByLen = [...trips].sort((a, b) => b.calls.length - a.calls.length);

  for (const trip of sortedByLen) {
    const seen = new Map();
    let lastInsertedIdx = -1;
    for (const c of trip.calls) {
      const occ = (seen.get(c.stopId) || 0) + 1;
      seen.set(c.stopId, occ);
      const rk = `${c.stopId}#${occ}`;
      const existingIdx = rows.findIndex(r => r.key === rk);
      if (existingIdx !== -1) {
        lastInsertedIdx = Math.max(lastInsertedIdx, existingIdx);
      } else {
        const insertAt = Math.min(rows.length, lastInsertedIdx + 1);
        rows.splice(insertAt, 0, {key: rk, stopId: c.stopId, occ});
        rowKeys.add(rk);
        lastInsertedIdx = insertAt;
      }
    }
  }

  // Fallback starter rows if creating a brand-new empty schedule
  if (!rows.length && data.stops.length) {
    rows.push({key: `${data.stops[0].id}#1`, stopId: data.stops[0].id, occ: 1});
  }

  const cols = trips.map(trip => {
    const seen = new Map();
    const cells = {};
    for (const c of trip.calls) {
      const occ = (seen.get(c.stopId) || 0) + 1;
      seen.set(c.stopId, occ);
      cells[`${c.stopId}#${occ}`] = c.time;
    }
    return {tripId: trip.id, cells};
  });

  // Always show at least 1 editable column so user can type right away
  if (!cols.length) {
    cols.push({
      tripId: nextTripIdFor(routeId, calId, dir),
      cells: {}
    });
  }

  return {routeId, calId, dir, rows, cols};
}

function nextTripIdFor(routeId, calId, dir, extraCols = []) {
  const dirTag = ROUND_TRIP_ROUTES.has(routeId) ? (dir === 'return' ? '-back' : '-out') : '';
  const prefix = `${routeId}-${calId}${dirTag}-`;
  const used = new Set([
    ...data.trips.map(t => t.id),
    ...extraCols.map(c => c.tripId)
  ]);
  let n = 1;
  while (used.has(prefix + n)) n++;
  return prefix + n;
}

// Recompute duplicate occurrence numbers after row reorder/change
function normalizeRowKeys(state) {
  const seen = new Map();
  const oldToNew = new Map();
  for (const r of state.rows) {
    const occ = (seen.get(r.stopId) || 0) + 1;
    seen.set(r.stopId, occ);
    const nk = `${r.stopId}#${occ}`;
    oldToNew.set(r.key, nk);
    r.occ = occ;
    r.key = nk;
  }
  for (const col of state.cols) {
    const nextCells = {};
    for (const [ok, val] of Object.entries(col.cells)) {
      const nk = oldToNew.get(ok) || ok;
      if (val) nextCells[nk] = val;
    }
    col.cells = nextCells;
  }
}

// Sync Excel grid back into data.trips seamlessly
function commitSheetState() {
  if (!sheetState) return;
  const {routeId, calId, dir, rows, cols} = sheetState;
  const isSplit = ROUND_TRIP_ROUTES.has(routeId) && dir !== 'all';

  // Preserve trips outside the currently edited scope
  const kept = data.trips.filter(t => {
    if (t.routeId !== routeId || t.calendarId !== calId) return true;
    if (isSplit && tripDirection(t) !== dir) return true;
    return false;
  });

  // Preserve ordering: keep untouched trips first, append updated trips
  const built = [];
  for (const col of cols) {
    const calls = [];
    for (const row of rows) {
      const val = (col.cells[row.key] || '').trim();
      if (!val) continue;
      calls.push({
        stopId: row.stopId,
        time: val,
        type: 'departure'
      });
    }
    if (!calls.length) continue;
    // Mark final stop as arrival when there are >= 2 stops
    if (calls.length >= 2) {
      calls[calls.length - 1].type = 'arrival';
    }
    built.push({
      id: col.tripId,
      routeId,
      calendarId: calId,
      calls
    });
  }

  data.trips = [...kept, ...built];
}

// Ensure draft JSON validates cleanly
function buildDraftJson() {
  commitSheetState();
  // Validate ignoring nothing — give human-friendly errors for bad cell times
  return JSON.stringify(validate(data), null, 2) + '\n';
}

function getCalendarsForRoute(routeId) {
  const used = new Set();
  for (const t of data.trips) if (t.routeId === routeId) used.add(t.calendarId);
  for (const w of data.serviceWindows || []) if (w.routeId === routeId) used.add(w.calendarId);
  const list = data.calendars.filter(c => used.has(c.id));
  return list;
}

function getOtherRoutesUsingCalendar(calId, currentRouteId) {
  const others = new Set();
  for (const t of data.trips) if (t.calendarId === calId && t.routeId !== currentRouteId) others.add(t.routeId);
  for (const w of data.serviceWindows || []) if (w.calendarId === calId && w.routeId !== currentRouteId) others.add(w.routeId);
  return [...others];
}

function ensureValidSheetSelection() {
  if (!data.routes.some(r => r.id === sheetRouteId)) {
    sheetRouteId = data.routes[0]?.id || '';
  }
  const routeCals = getCalendarsForRoute(sheetRouteId);
  if (routeCals.length && !routeCals.some(c => c.id === sheetCalId)) {
    sheetCalId = routeCals[0].id;
  } else if (!data.calendars.some(c => c.id === sheetCalId)) {
    sheetCalId = data.calendars[0]?.id || '';
  }
  if (!ROUND_TRIP_ROUTES.has(sheetRouteId)) {
    sheetDir = 'all';
  } else if (sheetDir === 'all') {
    sheetDir = 'outbound';
  }
}

// ---------- CSV Helpers (UTF-8 BOM so Microsoft Excel opens Chinese cleanly) ----------
function csvEscape(v) {
  const s = String(v ?? '');
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function exportSheetCsv() {
  if (!sheetState) return;
  const stopMap = new Map(data.stops.map(s => [s.id, s]));
  const header = ['站点编号(勿删)', '站点名称', ...sheetState.cols.map((_, i) => `第${i + 1}班`)];
  const lines = [header.map(csvEscape).join(',')];
  for (const row of sheetState.rows) {
    const s = stopMap.get(row.stopId);
    const cols = sheetState.cols.map(c => c.cells[row.key] || '');
    lines.push([row.stopId, stopDisplayName(s), ...cols].map(csvEscape).join(','));
  }
  const csv = '\uFEFF' + lines.join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], {type: 'text/csv;charset=utf-8'}));
  const a = el('a');
  a.href = url;
  a.download = `${sheetRouteId}_${sheetCalId}${ROUND_TRIP_ROUTES.has(sheetRouteId) ? '_' + sheetDir : ''}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  msg('已导出 Excel 表格（CSV），可直接用 Excel/WPS/Numbers 编辑后再粘贴或导入回来。', 'ok');
}

function parseDelimitedText(text) {
  const trimmed = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  if (!trimmed) return [];
  const firstLine = trimmed.split('\n')[0];
  const delim = firstLine.includes('\t') ? '\t' : ',';
  const rows = [];
  for (const line of trimmed.split('\n')) {
    if (!line.trim()) continue;
    if (delim === '\t') {
      rows.push(line.split('\t').map(x => x.trim()));
    } else {
      const cells = [];
      let cur = '', inQ = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"' && inQ && line[i + 1] === '"') { cur += '"'; i++; }
        else if (ch === '"') inQ = !inQ;
        else if (ch === ',' && !inQ) { cells.push(cur.trim()); cur = ''; }
        else cur += ch;
      }
      cells.push(cur.trim());
      rows.push(cells);
    }
  }
  return rows;
}

function applyPastedGrid(text, replaceWholeSheet) {
  const grid = parseDelimitedText(text);
  if (!grid.length) {
    msg('未检测到可导入的表格内容。', 'warn');
    return;
  }
  // Check if first row looks like a CSV header exported by us
  const hasHeader = /第\s*\d+\s*班|trip|站点|stop/i.test(grid[0].join(' '));
  const body = hasHeader ? grid.slice(1) : grid;
  if (!body.length) {
    msg('表格里没有数据行。', 'warn');
    return;
  }

  // Detect if first column contains valid stop IDs
  const stopIdSet = new Set(data.stops.map(s => s.id));
  const stopByName = new Map();
  for (const s of data.stops) {
    stopByName.set(stopDisplayName(s).toLowerCase(), s.id);
    if (s.names) for (const nm of Object.values(s.names)) stopByName.set(nm.toLowerCase(), s.id);
    stopByName.set(s.name.toLowerCase(), s.id);
  }
  const hasIdCol = body.every(r => stopIdSet.has(r[0]));
  const hasNameCol = !hasIdCol && body.every(r => stopByName.has((r[0] || '').toLowerCase()));
  const skipCols = hasIdCol ? (stopIdSet.has(body[0][0]) && body[0].length > 2 && !/^\d{1,2}[:：.]?\d{2}$/.test(body[0][1]) ? 2 : 1) : (hasNameCol ? 1 : 0);

  if (replaceWholeSheet && (hasIdCol || hasNameCol)) {
    const newRows = [];
    const seen = new Map();
    const maxTrips = Math.max(...body.map(r => Math.max(0, r.length - skipCols)), 1);
    const newCols = Array.from({length: maxTrips}, (_, i) => {
      const prefix = `${sheetRouteId}-${sheetCalId}${ROUND_TRIP_ROUTES.has(sheetRouteId) ? (sheetDir === 'return' ? '-back' : '-out') : ''}-`;
      return {tripId: prefix + (i + 1), cells: {}};
    });
    for (const r of body) {
      const sid = hasIdCol ? r[0] : stopByName.get((r[0] || '').toLowerCase());
      if (!sid) continue;
      const occ = (seen.get(sid) || 0) + 1;
      seen.set(sid, occ);
      const rk = `${sid}#${occ}`;
      newRows.push({key: rk, stopId: sid, occ});
      for (let c = 0; c < maxTrips; c++) {
        const val = normalizeTime(r[c + skipCols] ?? '');
        if (val) newCols[c].cells[rk] = val;
      }
    }
    sheetState.rows = newRows;
    sheetState.cols = newCols;
  } else {
    // Pure time matrix paste: align rows & columns to existing table
    const maxColsNeeded = Math.max(...body.map(r => r.length - skipCols));
    while (sheetState.cols.length < maxColsNeeded) {
      sheetState.cols.push({
        tripId: nextTripIdFor(sheetRouteId, sheetCalId, sheetDir, sheetState.cols),
        cells: {}
      });
    }
    for (let rIdx = 0; rIdx < body.length && rIdx < sheetState.rows.length; rIdx++) {
      const rk = sheetState.rows[rIdx].key;
      for (let cIdx = 0; cIdx < maxColsNeeded; cIdx++) {
        const raw = body[rIdx][cIdx + skipCols];
        if (raw === undefined) continue;
        const val = normalizeTime(raw);
        if (val) sheetState.cols[cIdx].cells[rk] = val;
        else delete sheetState.cols[cIdx].cells[rk];
      }
    }
  }

  commitSheetState();
  showPasteDrawer = false;
  changed('已从 Excel/表格批量填入时刻，请核对后点击「保存到本地服务」或「下载 JSON」。');
  render();
}

// ---------- Main Excel Timetable Editor Renderer ----------
function renderTripsEditor(root) {
  ensureValidSheetSelection();
  const routeObj = data.routes.find(r => r.id === sheetRouteId);
  const isRed = routeObj?.operatorId === 'red';
  const isAirportWindow = (data.serviceWindows || []).some(w => w.routeId === sheetRouteId);

  // Step 1: Select Route
  const step1 = el('div', undefined, 'step-box');
  const s1h = el('div', undefined, 'step-head');
  s1h.append(el('span', '1', 'step-num'), el('span', '选择线路', 'step-title'), el('span', '先点选要编辑的班车线路', 'step-hint'));
  step1.append(s1h);

  const routePills = el('div', undefined, 'pill-group');
  for (const r of data.routes) {
    const cls = `pill-btn ${r.operatorId === 'red' ? 'red' : ''} ${sheetRouteId === r.id ? 'active' : ''}`;
    routePills.append(button(routeDisplayName(r), () => {
      commitSheetState();
      sheetRouteId = r.id;
      const rc = getCalendarsForRoute(r.id);
      if (rc.length) sheetCalId = rc[0].id;
      sheetDir = ROUND_TRIP_ROUTES.has(r.id) ? 'outbound' : 'all';
      sheetState = null;
      showPasteDrawer = false;
      render();
    }, cls));
  }
  step1.append(routePills);
  root.append(step1);

  // If DONKI Airport service window is selected, guide cleanly to Service Windows tab
  if (isAirportWindow) {
    const box = el('div', undefined, 'empty-box');
    box.append(el('p', '「DONKI 机场专线」采用每日服务时段模式（12:45–14:30），没有固定单班时刻表。'));
    box.append(button('前往「服务时段（机场）」修改', () => {
      tab = 'serviceWindows';
      render();
    }, 'primary'));
    root.append(box);
    return;
  }

  // Step 2: Select Schedule Record (Calendar) + Checkable Weekdays (Mon–Sun)
  const routeCals = getCalendarsForRoute(sheetRouteId);
  const activeCal = data.calendars.find(c => c.id === sheetCalId) || routeCals[0] || data.calendars[0];
  if (activeCal) sheetCalId = activeCal.id;

  const step2 = el('div', undefined, 'step-box');
  const s2h = el('div', undefined, 'step-head');
  s2h.append(el('span', '2', 'step-num'), el('span', '选择运行记录并勾选适用星期', 'step-title'), el('span', '可切换现有班期，或直接勾选周一～周日', 'step-hint'));
  step2.append(s2h);

  const calBar = el('div', undefined, 'bar');
  for (const c of routeCals) {
    const tripCount = data.trips.filter(t => t.routeId === sheetRouteId && t.calendarId === c.id).length;
    const label = `${daysSummary(c.days)}（${c.id} · ${tripCount}班）`;
    calBar.append(button(label, () => {
      commitSheetState();
      sheetCalId = c.id;
      sheetState = null;
      render();
    }, `pill-btn ${sheetCalId === c.id ? 'active' : ''}`));
  }
  calBar.append(button('+ 新增运行记录（日历）', () => {
    commitSheetState();
    const newId = uniqueId(data.calendars, `${sheetRouteId}-cal-`);
    const newCal = {id: newId, days: [1, 2, 3, 4, 5]};
    data.calendars.push(newCal);
    sheetCalId = newId;
    sheetState = buildSheetState(sheetRouteId, newId, sheetDir);
    // Start with current route's stop skeleton if available
    const sampleTrip = data.trips.find(t => t.routeId === sheetRouteId);
    if (sampleTrip) {
      const seen = new Map();
      sheetState.rows = sampleTrip.calls.map(c => {
        const occ = (seen.get(c.stopId) || 0) + 1;
        seen.set(c.stopId, occ);
        return {key: `${c.stopId}#${occ}`, stopId: c.stopId, occ};
      });
      sheetState.cols = [{tripId: nextTripIdFor(sheetRouteId, newId, sheetDir), cells: {}}];
    }
    changed('已新增运行记录，请勾选适用星期并在下方表格填写发车时间。');
    render();
  }, 'mini'));
  step2.append(calBar);

  if (activeCal) {
    // Weekday checkboxes (Mon–Sun)
    const wdRow = el('div', undefined, 'weekday-grid');
    wdRow.append(el('span', '适用星期：', 'muted'));
    for (const w of WEEKDAYS) {
      const checked = activeCal.days.includes(w.d);
      const lbl = el('label', undefined, `day-check ${checked ? 'checked' : ''}`);
      const cb = el('input');
      cb.type = 'checkbox';
      cb.checked = checked;
      cb.onchange = () => {
        if (cb.checked) {
          if (!activeCal.days.includes(w.d)) activeCal.days = [...activeCal.days, w.d].sort((a, b) => a - b);
        } else {
          activeCal.days = activeCal.days.filter(d => d !== w.d);
        }
        changed(`已更新「${activeCal.id}」的适用星期：${daysSummary(activeCal.days)}`);
        render();
      };
      lbl.append(cb, el('span', w.label));
      wdRow.append(lbl);
    }
    step2.append(wdRow);

    // Quick weekday presets + effective dates
    const metaRow = el('div', undefined, 'bar');
    metaRow.style.marginTop = '6px';
    metaRow.append(el('span', '快捷勾选：', 'muted'));
    for (const p of DAY_PRESETS) {
      metaRow.append(button(p.label, () => {
        activeCal.days = [...p.days];
        changed(`已设为「${p.label}」`);
        render();
      }, 'mini'));
    }
    const sdWrap = el('label', '生效开始', 'field');
    sdWrap.style.maxWidth = '155px';
    sdWrap.style.flex = '0 0 auto';
    const sdIn = el('input');
    sdIn.type = 'date';
    sdIn.value = activeCal.startDate || '';
    sdIn.oninput = () => { activeCal.startDate = sdIn.value || undefined; changed(); };
    sdWrap.append(sdIn);
    metaRow.append(sdWrap);

    const edWrap = el('label', '生效结束', 'field');
    edWrap.style.maxWidth = '155px';
    edWrap.style.flex = '0 0 auto';
    const edIn = el('input');
    edIn.type = 'date';
    edIn.value = activeCal.endDate || '';
    edIn.oninput = () => { activeCal.endDate = edIn.value || undefined; changed(); };
    edWrap.append(edIn);
    metaRow.append(edWrap);
    step2.append(metaRow);

    // Warn gently if calendar is shared by other routes
    const otherRoutes = getOtherRoutesUsingCalendar(activeCal.id, sheetRouteId);
    if (otherRoutes.length) {
      const note = el('div', undefined, 'shared-note');
      const names = otherRoutes.map(id => {
        const r = data.routes.find(x => x.id === id);
        return r ? routeDisplayName(r) : id;
      }).join('、');
      note.append(el('span', `注意：此日历（${activeCal.id}）同时被以下线路共用：${names}。修改星期会同步影响它们。`));
      note.append(button('复制为本线路独立日历', () => {
        commitSheetState();
        const newId = uniqueId(data.calendars, `${sheetRouteId}-cal-`);
        data.calendars.push({
          id: newId,
          days: [...activeCal.days],
          ...(activeCal.startDate ? {startDate: activeCal.startDate} : {}),
          ...(activeCal.endDate ? {endDate: activeCal.endDate} : {})
        });
        for (const t of data.trips) {
          if (t.routeId === sheetRouteId && t.calendarId === activeCal.id) {
            t.calendarId = newId;
          }
        }
        sheetCalId = newId;
        sheetState = null;
        changed(`已独立复制为新日历「${newId}」，现在可以单独调整星期而不影响其他线路。`);
        render();
      }, 'mini'));
      step2.append(note);
    }
  }
  root.append(step2);

  // Build Excel sheet state if not loaded
  if (!sheetState || sheetState.routeId !== sheetRouteId || sheetState.calId !== sheetCalId || sheetState.dir !== sheetDir) {
    sheetState = buildSheetState(sheetRouteId, sheetCalId, sheetDir);
  }

  // Step 3: Excel-style matrix editor
  const step3 = el('div', undefined, 'step-box');
  step3.style.background = '#fff';
  const s3h = el('div', undefined, 'step-head');
  s3h.append(
    el('span', '3', 'step-num'),
    el('span', 'Excel 表格填写时刻', 'step-title'),
    el('span', `当前 ${sheetState.rows.length} 站 × ${sheetState.cols.length} 班（留空表示该班不停靠）`, 'step-hint')
  );
  step3.append(s3h);

  // Round-trip direction sub-tabs
  if (ROUND_TRIP_ROUTES.has(sheetRouteId)) {
    const dirBar = el('div', undefined, 'bar');
    dirBar.style.marginBottom = '10px';
    dirBar.append(el('span', '往返方向：', 'muted'));
    for (const [k, label] of [['outbound', '去程（Outbound）'], ['return', '回程（Return）']]) {
      dirBar.append(button(label, () => {
        commitSheetState();
        sheetDir = k;
        sheetState = null;
        render();
      }, `pill-btn ${sheetDir === k ? 'active' : ''}`));
    }
    step3.append(dirBar);
  }

  // Toolbar above spreadsheet
  const tb = el('div', undefined, 'sheet-toolbar');
  const leftBtns = el('div', undefined, 'bar');
  leftBtns.append(button('+ 新增一班（空白列）', () => {
    sheetState.cols.push({
      tripId: nextTripIdFor(sheetRouteId, sheetCalId, sheetDir, sheetState.cols),
      cells: {}
    });
    commitSheetState();
    changed();
    render();
  }, 'primary mini'));

  // Smart interval shift duplicate button
  const shiftWrap = el('span', undefined, 'interval-box');
  const shiftIn = el('input');
  shiftIn.type = 'number';
  shiftIn.min = '1';
  shiftIn.max = '240';
  shiftIn.value = String(shiftMinutes);
  shiftIn.oninput = () => { shiftMinutes = Math.max(1, Number(shiftIn.value) || 45); };
  shiftWrap.append(
    button('复制末班并顺延', () => {
      const lastCol = sheetState.cols[sheetState.cols.length - 1];
      const newCells = {};
      if (lastCol) {
        for (const [rk, val] of Object.entries(lastCol.cells)) {
          const shifted = addMinutesToTime(val, shiftMinutes);
          if (shifted) newCells[rk] = shifted;
        }
      }
      sheetState.cols.push({
        tripId: nextTripIdFor(sheetRouteId, sheetCalId, sheetDir, sheetState.cols),
        cells: newCells
      });
      commitSheetState();
      changed(`已复制末班并整体顺延 +${shiftMinutes} 分钟。`);
      render();
    }, 'mini'),
    shiftIn,
    el('span', '分钟')
  );
  leftBtns.append(shiftWrap);

  leftBtns.append(button('+ 添加站点行', () => {
    const sid = data.stops[0]?.id;
    if (!sid) return;
    sheetState.rows.push({key: `${sid}#tmp-${Date.now()}`, stopId: sid, occ: 1});
    normalizeRowKeys(sheetState);
    commitSheetState();
    changed();
    render();
  }, 'mini'));

  const rightBtns = el('div', undefined, 'bar');
  rightBtns.append(button(showPasteDrawer ? '收起批量粘贴' : '从 Excel 粘贴 / 导入 CSV', () => {
    showPasteDrawer = !showPasteDrawer;
    render();
  }, 'mini'));
  rightBtns.append(button('导出 Excel (CSV)', exportSheetCsv, 'mini'));

  tb.append(leftBtns, rightBtns);
  step3.append(tb);

  // Optional Excel paste / CSV import drawer
  if (showPasteDrawer) {
    const dr = el('div', undefined, 'paste-drawer');
    dr.append(el('strong', '从 Excel / Google Sheets 批量粘贴，或上传 CSV 文件：'));
    dr.append(el('div', '提示：直接从 Excel 复制多行多列时间粘贴到下方，或直接选中表格里某个格子按 Ctrl+V / Cmd+V 也能批量填入！支持 907、9:07、09:07 自动格式化。', 'muted'));
    const ta = el('textarea');
    ta.placeholder = '在此粘贴 Excel 复制的表格内容（制表符或逗号分隔）...';
    dr.append(ta);

    const dBar = el('div', undefined, 'bar');
    dBar.append(button('填入当前表格（覆盖对应行列）', () => applyPastedGrid(ta.value, false), 'primary mini'));
    dBar.append(button('整表替换（需包含首列站点编号或站名）', () => applyPastedGrid(ta.value, true), 'mini'));

    const csvLbl = el('label', '选择 CSV 文件导入', 'import-label');
    csvLbl.style.padding = '4px 10px';
    csvLbl.style.fontSize = '12px';
    const csvIn = el('input');
    csvIn.type = 'file';
    csvIn.accept = '.csv,text/csv,.tsv,.txt';
    csvIn.onchange = async () => {
      const f = csvIn.files?.[0];
      if (!f) return;
      ta.value = await f.text();
      applyPastedGrid(ta.value, true);
    };
    csvLbl.append(csvIn);
    dBar.append(csvLbl);
    dr.append(dBar);
    step3.append(dr);
  }

  // Render Spreadsheet Table
  const wrap = el('div', undefined, 'sheet-wrap');
  const table = el('table', undefined, 'sheet');
  const thead = el('thead');
  const htr = el('tr');
  htr.append(el('th', '站点（冻结首列，可调顺序）', 'sticky-col'));

  sheetState.cols.forEach((col, cIdx) => {
    const th = el('th');
    const inner = el('div', undefined, 'trip-col-head');
    inner.append(el('span', `第 ${cIdx + 1} 班`));
    const del = button('×', () => {
      if (sheetState.cols.length <= 1) {
        if (!confirm('只剩最后一班了，确定清空该班所有时刻？')) return;
        col.cells = {};
      } else {
        sheetState.cols.splice(cIdx, 1);
      }
      commitSheetState();
      changed();
      render();
    }, 'trip-del-btn');
    del.title = `删除第 ${cIdx + 1} 班`;
    inner.append(del);
    th.append(inner);
    htr.append(th);
  });
  thead.append(htr);
  table.append(thead);

  const tbody = el('tbody');
  const stopChoices = data.stops.map(s => [s.id, `${stopBadge(s.id)} ${stopDisplayName(s)}`]);

  sheetState.rows.forEach((row, rIdx) => {
    const tr = el('tr');
    const sth = el('th', undefined, 'sticky-col');
    const ctrl = el('div', undefined, 'stop-cell-ctrl');
    ctrl.append(el('span', stopBadge(row.stopId), `stop-badge ${isRed ? 'red' : ''}`));

    const sel = el('select', undefined, 'stop-select-inline');
    for (const [sid, sLabel] of stopChoices) {
      const o = el('option', sLabel);
      o.value = sid;
      sel.append(o);
    }
    sel.value = row.stopId;
    sel.onchange = () => {
      row.stopId = sel.value;
      normalizeRowKeys(sheetState);
      commitSheetState();
      changed();
      render();
    };
    ctrl.append(sel);

    const up = button('↑', () => {
      if (rIdx === 0) return;
      [sheetState.rows[rIdx - 1], sheetState.rows[rIdx]] = [sheetState.rows[rIdx], sheetState.rows[rIdx - 1]];
      normalizeRowKeys(sheetState);
      commitSheetState();
      changed();
      render();
    }, 'row-act-btn');
    up.title = '上移此站';
    const dn = button('↓', () => {
      if (rIdx === sheetState.rows.length - 1) return;
      [sheetState.rows[rIdx], sheetState.rows[rIdx + 1]] = [sheetState.rows[rIdx + 1], sheetState.rows[rIdx]];
      normalizeRowKeys(sheetState);
      commitSheetState();
      changed();
      render();
    }, 'row-act-btn');
    dn.title = '下移此站';
    const rm = button('×', () => {
      if (!confirm('移除此站点行？该行所有时刻将被删除。')) return;
      sheetState.rows.splice(rIdx, 1);
      for (const col of sheetState.cols) delete col.cells[row.key];
      normalizeRowKeys(sheetState);
      commitSheetState();
      changed();
      render();
    }, 'row-act-btn del');
    rm.title = '删除此站点行';

    ctrl.append(up, dn, rm);
    sth.append(ctrl);
    tr.append(sth);

    sheetState.cols.forEach((col, cIdx) => {
      const td = el('td');
      const input = el('input', undefined, 'cell-input');
      input.type = 'text';
      input.inputMode = 'numeric';
      input.placeholder = '—';
      input.maxLength = 5;
      input.dataset.r = String(rIdx);
      input.dataset.c = String(cIdx);
      const curVal = col.cells[row.key] || '';
      input.value = curVal;
      if (curVal && !TIME_RE.test(curVal)) input.classList.add('invalid');

      input.oninput = () => {
        const raw = input.value.trim();
        if (!raw) {
          delete col.cells[row.key];
          input.classList.remove('invalid');
        } else {
          col.cells[row.key] = raw;
          const norm = normalizeTime(raw);
          input.classList.toggle('invalid', !TIME_RE.test(norm));
        }
        commitSheetState();
        dirty = true;
      };

      input.onblur = () => {
        const norm = normalizeTime(input.value);
        input.value = norm;
        if (!norm) {
          delete col.cells[row.key];
          input.classList.remove('invalid');
        } else {
          col.cells[row.key] = norm;
          const valid = TIME_RE.test(norm);
          input.classList.toggle('invalid', !valid);
          input.title = valid ? '' : '格式应为 HH:MM（例如 09:07 或 907）';
        }
        commitSheetState();
        if (dirty) msg('有未保存的修改。请点击上方「保存到本地服务」或「下载 JSON」。', 'warn');
      };

      // Excel-style keyboard navigation (Enter / Arrow keys)
      input.onkeydown = e => {
        let nr = rIdx, nc = cIdx;
        if (e.key === 'ArrowDown' || (e.key === 'Enter' && !e.shiftKey)) {
          nr = rIdx + 1;
        } else if (e.key === 'ArrowUp' || (e.key === 'Enter' && e.shiftKey)) {
          nr = rIdx - 1;
        } else if (e.key === 'ArrowRight' && input.selectionStart === input.value.length) {
          nc = cIdx + 1;
        } else if (e.key === 'ArrowLeft' && input.selectionStart === 0) {
          nc = cIdx - 1;
        } else {
          return;
        }
        const target = table.querySelector(`input.cell-input[data-r="${nr}"][data-c="${nc}"]`);
        if (target) {
          e.preventDefault();
          target.focus();
          target.select();
        }
      };

      // Direct multi-cell paste from Excel / Google Sheets!
      input.onpaste = e => {
        const clip = e.clipboardData?.getData('text/plain') || '';
        if (!clip.includes('\t') && !clip.includes('\n')) return;
        e.preventDefault();
        const rowsData = parseDelimitedText(clip);
        if (!rowsData.length) return;
        const maxPasteW = Math.max(...rowsData.map(x => x.length));
        while (cIdx + maxPasteW > sheetState.cols.length) {
          sheetState.cols.push({
            tripId: nextTripIdFor(sheetRouteId, sheetCalId, sheetDir, sheetState.cols),
            cells: {}
          });
        }
        let filled = 0;
        for (let dr = 0; dr < rowsData.length && rIdx + dr < sheetState.rows.length; dr++) {
          const rk = sheetState.rows[rIdx + dr].key;
          for (let dc = 0; dc < rowsData[dr].length; dc++) {
            const val = normalizeTime(rowsData[dr][dc]);
            if (val) {
              sheetState.cols[cIdx + dc].cells[rk] = val;
              filled++;
            } else {
              delete sheetState.cols[cIdx + dc].cells[rk];
            }
          }
        }
        commitSheetState();
        changed(`已从剪贴板批量粘贴 ${filled} 个时间单元格。`);
        render();
      };

      td.append(input);
      tr.append(td);
    });
    tbody.append(tr);
  });
  table.append(tbody);
  wrap.append(table);
  step3.append(wrap);

  step3.append(el('p', '操作技巧：① 方向键 / 回车键像 Excel 一样切换格子；② 输入 907 或 9:7 会自动变成 09:07；③ 在 Excel 复制一片区域后，点中左上角格子直接 Ctrl+V / Cmd+V 即可整块粘贴！', 'sheet-help'));
  root.append(step3);
}

// ---------- Standard Editors for Stops / Calendars / Exceptions / Service Windows ----------
function renderStandardEditor(root) {
  data[tab] ??= [];
  const bar = el('div', undefined, 'bar');
  bar.style.marginBottom = '12px';
  root.append(bar);

  if (!selected && data[tab].length) selected = keyOf(data[tab][0]);
  selectEl(bar, '选择记录', data[tab].map(x => [keyOf(x), titleOf(x)]), selected || keyOf(data[tab][0] || {}), v => {
    selected = v;
    render();
  });

  bar.append(button('新增', () => {
    let x;
    switch (tab) {
      case 'stops':
        x = {id: uniqueId(data.stops, 'stop-'), name: '新站点', names: Object.fromEntries(langs.map(l => [l, ''])), position: null, positionStatus: 'unverified'};
        break;
      case 'calendars':
        x = {id: uniqueId(data.calendars, 'calendar-'), days: [1, 2, 3, 4, 5]};
        break;
      case 'exceptions':
        x = {date: '2026-01-01', calendarId: data.calendars[0].id, active: false};
        break;
      default:
        x = {id: uniqueId(data.serviceWindows, 'window-'), routeId: data.routes[0].id, fromStopId: data.stops[0].id, toStopId: data.stops[0].id, calendarId: data.calendars[0].id, start: '12:45', end: '14:30', fareUSD: 5, freeThroughAge: 5, sourceId: data.sources[0].id};
    }
    data[tab].push(x);
    selected = keyOf(x);
    changed();
    render();
  }, 'primary'));

  const x = data[tab].find(y => keyOf(y) === selected);
  if (!x) return;

  bar.append(button('删除记录', () => {
    if (!confirm('确定删除此记录？')) return;
    if (tab === 'stops' && (data.trips.some(t => t.calls.some(c => c.stopId === x.id)) || (data.serviceWindows || []).some(w => w.fromStopId === x.id || w.toStopId === x.id))) {
      msg('此站点仍被班次或服务时段引用，请先调整引用。', 'err');
      return;
    }
    if (tab === 'calendars' && (data.trips.some(t => t.calendarId === x.id) || data.exceptions.some(e => e.calendarId === x.id) || (data.serviceWindows || []).some(w => w.calendarId === x.id))) {
      msg('此日历仍被线路或特殊日期引用，无法删除。', 'err');
      return;
    }
    data[tab] = data[tab].filter(y => y !== x);
    selected = '';
    changed();
    render();
  }, 'danger'));

  const form = el('div');
  root.append(form);
  const row = () => { const r = el('div', undefined, 'row'); form.append(r); return r; };

  if (tab === 'stops') {
    field(row(), '站点 ID', x.id, v => x.id = v);
    field(row(), '默认名称（英文）', x.name, v => x.name = v);
    x.names ??= {};
    const namesRow = row();
    langs.forEach((l, i) => field(namesRow, langLabels[i], x.names[l], v => x.names[l] = v));
    let lat = x.position?.[0] ?? '', lon = x.position?.[1] ?? '';
    const update = () => {
      x.position = lat !== '' && lon !== '' ? [Number(lat), Number(lon)] : null;
      x.positionStatus = x.position ? 'user-supplied' : 'unverified';
    };
    const r = row();
    field(r, '纬度', lat, v => { lat = v; update(); }, 'number').step = 'any';
    field(r, '经度', lon, v => { lon = v; update(); }, 'number').step = 'any';
    form.append(el('p', '坐标请填写已核实的上车点。留空表示位置尚未确认。', 'muted'));
  }

  if (tab === 'calendars') {
    const wdRow = el('div', undefined, 'weekday-grid');
    for (const w of WEEKDAYS) {
      const checked = x.days.includes(w.d);
      const lbl = el('label', undefined, `day-check ${checked ? 'checked' : ''}`);
      const cb = el('input');
      cb.type = 'checkbox';
      cb.checked = checked;
      cb.onchange = () => {
        x.days = cb.checked ? [...new Set([...x.days, w.d])].sort((a, b) => a - b) : x.days.filter(d => d !== w.d);
        changed();
        render();
      };
      lbl.append(cb, el('span', w.label));
      wdRow.append(lbl);
    }
    form.append(wdRow);
    const dr = row();
    field(dr, '开始日期', x.startDate, v => x.startDate = v || undefined, 'date');
    field(dr, '结束日期', x.endDate, v => x.endDate = v || undefined, 'date');
  }

  if (tab === 'exceptions') {
    const r = row();
    field(r, '日期', x.date, v => x.date = v, 'date');
    selectEl(r, '运营日历', options('calendars'), x.calendarId, v => { x.calendarId = v; changed(); });
    selectEl(r, '当天运营', [['true', '运营'], ['false', '停运或暂不显示']], String(x.active), v => { x.active = v === 'true'; changed(); });
    field(r, '备注', x.reason, v => x.reason = v);
  }

  if (tab === 'serviceWindows') {
    const r1 = row();
    selectEl(r1, '线路', options('routes'), x.routeId, v => { x.routeId = v; changed(); });
    selectEl(r1, '起点', options('stops'), x.fromStopId, v => { x.fromStopId = v; changed(); });
    selectEl(r1, '终点', options('stops'), x.toStopId, v => { x.toStopId = v; changed(); });
    selectEl(r1, '日历', options('calendars'), x.calendarId, v => { x.calendarId = v; changed(); });
    const r2 = row();
    field(r2, '时段开始', x.start, v => x.start = v, 'time');
    field(r2, '时段结束', x.end, v => x.end = v, 'time');
    field(r2, '成人票价 USD', x.fareUSD, v => x.fareUSD = Number(v), 'number');
    field(r2, '免费儿童最高年龄', x.freeThroughAge, v => x.freeThroughAge = Number(v), 'number');
  }
}

function render() {
  $('tabs').replaceChildren(
    ...tabs.map(([k, n]) => button(n, () => {
      if (tab === 'trips') commitSheetState();
      tab = k;
      selected = '';
      render();
    }, tab === k ? 'active' : ''))
  );
  const root = $('editor');
  root.replaceChildren(el('h2', tabs.find(x => x[0] === tab)[1]));
  if (tab === 'trips') renderTripsEditor(root);
  else renderStandardEditor(root);
}

async function load() {
  const r = await fetch('./schedule.json', {cache: 'no-store'});
  if (!r.ok) throw Error('无法读取时刻数据。');
  original = validate(await r.json());
  const saved = localStorage.getItem('guam-schedule-draft');
  data = saved ? validate(JSON.parse(saved)) : structuredClone(original);
  selected = '';
  sheetState = null;
  render();
  msg(saved ? '已载入浏览器草稿。' : '已载入当前数据。', 'info');
}

$('save').onclick = () => {
  try {
    localStorage.setItem('guam-schedule-draft', buildDraftJson());
    dirty = false;
    msg('草稿已保存在此浏览器。', 'ok');
  } catch (e) {
    msg(e.message, 'err');
  }
};

$('export').onclick = () => {
  try {
    const url = URL.createObjectURL(new Blob([buildDraftJson()], {type: 'application/json'}));
    const a = el('a');
    a.href = url;
    a.download = 'schedule.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    msg('已下载时刻数据（schedule.json）。', 'ok');
  } catch (e) {
    msg(e.message, 'err');
  }
};

$('publish').onclick = async () => {
  try {
    const body = buildDraftJson();
    const r = await fetch('./api/schedule', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body
    });
    if (!r.ok || !r.headers.get('content-type')?.includes('application/json')) {
      throw Error('当前是静态网站。请下载 JSON 并更新项目，或使用本地管理服务。');
    }
    const result = await r.json();
    if (!result.saved) {
      throw Error(result.error || '保存失败。');
    }
    localStorage.removeItem('guam-schedule-draft');
    dirty = false;
    msg('已保存到项目数据并自动备份旧版，返回地图刷新即可看到新时刻！', 'ok');
  } catch (e) {
    msg(e.message, 'err');
  }
};

$('import').onchange = async e => {
  try {
    const file = e.target.files?.[0];
    if (!file) return;
    data = validate(JSON.parse(await file.text()));
    selected = '';
    sheetState = null;
    changed('已导入 JSON，请保存草稿或点击「保存到本地服务」。');
    render();
  } catch (err) {
    msg(err.message, 'err');
  }
};

$('reset').onclick = () => {
  if (!confirm('丢弃当前草稿并重新加载原始数据？')) return;
  localStorage.removeItem('guam-schedule-draft');
  dirty = false;
  load().catch(e => msg(e.message, 'err'));
};

window.addEventListener('beforeunload', e => {
  if (dirty) e.preventDefault();
});

load().catch(e => msg(e.message, 'err'));
