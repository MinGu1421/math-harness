'use strict';
/* NEIS 자동 입력 콘텐츠 스크립트.
   팝업에서 "입력 칸 고르기"를 누를 때만 activeTab 권한으로 주입된다.
   팝업을 열면 페이지 포커스가 팝업으로 옮겨가므로, 시작 칸은 팝업이 닫힌 뒤
   페이지 안에서 직접 클릭해 고른다. 고른 칸부터 DOM 순서의 다음
   textarea/텍스트 입력 칸으로 이동하며 문장을 채운다. select(단계 선택 등)는
   건너뛴다. NEIS 표처럼 클릭한 칸만 입력 칸으로 바뀌는 화면에서는
   목표 행(바로 다음 행) 하나만 정해 같은 열 셀을 한 번 클릭하고,
   열린 칸이 목표 행 안인지·행 번호가 목표 학생과 맞는지를 확인한
   뒤에만 채운다. 클릭을 누적하면 행이 밀려 엉뚱한 학생 행에 들어간다.
   문장은 페이지 밖으로 보내지 않는다. */
(function () {
  if (window.__neisFillInstalled) return;
  window.__neisFillInstalled = true;

  const state = {
    running: false,
    stop: false,
    picking: false,
    startEl: null,
    pending: null, // {students, interval, overwrite}
  };

  function isTextField(el) {
    if (!el || el.disabled || el.readOnly) return false;
    if (el.isContentEditable) return true;
    const tag = (el.tagName || '').toLowerCase();
    if (tag === 'textarea') return true;
    if (tag !== 'input') return false;
    const type = (el.getAttribute && el.getAttribute('type') || el.type || 'text').toLowerCase();
    return type === 'text' || type === 'search' || type === '';
  }

  function isVisible(el) {
    if (el.hidden) return false;
    if (typeof el.getClientRects === 'function' && el.getClientRects().length === 0) return false;
    if (typeof getComputedStyle === 'function') {
      const s = getComputedStyle(el);
      if (s.display === 'none' || s.visibility === 'hidden') return false;
    }
    return true;
  }

  /* DOM 순서의 입력 칸 목록. select는 애초에 포함되지 않는다. */
  function collectFields(root) {
    const scope = root || document;
    return Array.from(scope.querySelectorAll('textarea, input, [contenteditable]'))
      .filter((el) => isTextField(el) && isVisible(el));
  }

  function fieldValue(el) {
    return el.isContentEditable ? (el.textContent || '') : (el.value || '');
  }

  function dispatchInputChange(el, text) {
    let inputEv;
    try {
      inputEv = new InputEvent('input',
        { bubbles: true, cancelable: true, inputType: 'insertText', data: text });
    } catch (e) {
      inputEv = new Event('input', { bubbles: true });
    }
    el.dispatchEvent(inputEv);
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function nativeSetValue(el, text) {
    if (el.isContentEditable) {
      el.textContent = text;
    } else {
      const proto = el.tagName.toLowerCase() === 'textarea'
        ? window.HTMLTextAreaElement && window.HTMLTextAreaElement.prototype
        : window.HTMLInputElement && window.HTMLInputElement.prototype;
      const desc = proto && Object.getOwnPropertyDescriptor(proto, 'value');
      if (desc && desc.set) desc.set.call(el, text);
      else el.value = text;
    }
    dispatchInputChange(el, text);
  }

  /* 실제 타이핑처럼 넣는다. 코드로 value만 설정하면 NEIS가 포커스 이동/
     행 다시 그리기 때 커밋되지 않은 값으로 보고 버릴 수 있다(첫 학생만
     사라지고 마지막 학생만 남는 현상). 포커스 → 전체 선택 →
     execCommand('insertText')로 브라우저의 실제 편집 경로(beforeinput/
     input)를 타게 하고, 실패하면 네이티브 setter + input/change로
     대체한다. 포커스 뒤 행이 밀렸는지는 호출 쪽에서 다시 대조한다. */
  function setFieldValue(el, text) {
    let method = 'setter';
    try { if (el.focus) el.focus({ preventScroll: true }); } catch (e) {
      try { if (el.focus) el.focus(); } catch (e2) { /* 무시 */ }
    }
    let selected = false;
    try {
      if (el.isContentEditable) {
        const sel = window.getSelection && window.getSelection();
        if (sel && document.createRange) {
          const range = document.createRange();
          range.selectNodeContents(el);
          sel.removeAllRanges();
          sel.addRange(range);
          selected = true;
        }
      } else if (typeof el.select === 'function') {
        el.select();
        selected = true;
      } else if (typeof el.setSelectionRange === 'function') {
        el.setSelectionRange(0, (el.value || '').length);
        selected = true;
      }
    } catch (e) { /* 선택 실패 시 아래 대체 경로 */ }
    let inserted = false;
    if (selected && document.execCommand) {
      try {
        inserted = document.execCommand('insertText', false, text) &&
          fieldValue(el) === text;
      } catch (e) { inserted = false; }
    }
    if (inserted) {
      method = 'insertText';
      /* insertText는 input을 이미 발생시키지만, NEIS 커밋을 위해
         change만 한 번 더 알린다. */
      el.dispatchEvent(new Event('change', { bubbles: true }));
    } else {
      nativeSetValue(el, text);
    }
    return method;
  }

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------- 시작 칸 표시 ---------- */
  let markedEl = null, markedStyle = null;
  function markStart(el) {
    unmarkStart();
    markedEl = el;
    markedStyle = {
      outline: el.style.outline || '',
      outlineOffset: el.style.outlineOffset || '',
      boxShadow: el.style.boxShadow || '',
    };
    el.style.outline = '3px solid #e85d8a';
    el.style.outlineOffset = '1px';
    el.style.boxShadow = '0 0 0 4px rgba(232,93,138,.25)';
  }
  function unmarkStart() {
    if (!markedEl) return;
    if (markedStyle) {
      markedEl.style.outline = markedStyle.outline;
      markedEl.style.outlineOffset = markedStyle.outlineOffset;
      markedEl.style.boxShadow = markedStyle.boxShadow;
    }
    markedEl = null;
    markedStyle = null;
  }

  /* ---------- 페이지 안 안내 배너 ---------- */
  let banner = null, bannerText = null, bannerStartBtn = null;
  function firstLabel() {
    const s = state.pending && state.pending.students[0];
    if (!s) return '';
    return (s.no ? s.no + '번 ' : '') + (s.name || '');
  }
  function updateBanner() {
    if (!bannerText) return;
    const n = state.pending ? state.pending.students.length : 0;
    if (state.startEl) {
      bannerText.textContent =
        '표시된 칸부터 ' + n + '명을 입력합니다. 첫 학생: ' + firstLabel() +
        '. 맞으면 "입력 시작"을, 다른 칸을 클릭하면 시작점이 바뀝니다.';
      bannerStartBtn.disabled = false;
    } else {
      bannerText.textContent =
        '첫 학생 평가결과 칸을 클릭해 주세요. 그 칸부터 ' + n + '명을 순서대로 입력합니다.';
      bannerStartBtn.disabled = true;
    }
  }
  function showBanner() {
    if (banner) { updateBanner(); return; }
    banner = document.createElement('div');
    banner.dataset.neisFillUi = '1';
    banner.setAttribute('style',
      'position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:2147483647;' +
      'background:#3d3042;color:#fff;border-radius:16px;padding:12px 16px;' +
      'font:14px/1.5 "Malgun Gothic",system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.3);' +
      'display:flex;gap:10px;align-items:center;max-width:min(640px,94vw)');
    bannerText = document.createElement('span');
    bannerStartBtn = document.createElement('button');
    bannerStartBtn.type = 'button';
    bannerStartBtn.textContent = '입력 시작';
    bannerStartBtn.setAttribute('style',
      'border:0;border-radius:999px;padding:8px 16px;font:inherit;font-weight:700;' +
      'background:linear-gradient(135deg,#ff7bac,#8b7cf6);color:#fff;cursor:pointer;flex:none');
    bannerStartBtn.addEventListener('click', () => {
      if (!state.startEl || !state.pending || state.running) return;
      const job = state.pending;
      const startEl = state.startEl;
      endPick();
      fill(job.students, job.interval, job.overwrite, startEl);
    });
    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.textContent = '취소';
    cancelBtn.setAttribute('style',
      'border:1px solid rgba(255,255,255,.5);border-radius:999px;padding:8px 14px;font:inherit;' +
      'font-weight:700;background:transparent;color:#fff;cursor:pointer;flex:none');
    cancelBtn.addEventListener('click', () => endPick());
    banner.append(bannerText, bannerStartBtn, cancelBtn);
    document.body.appendChild(banner);
    updateBanner();
  }
  function hideBanner() {
    if (banner) banner.remove();
    banner = null; bannerText = null; bannerStartBtn = null;
  }

  /* ---------- 시작 칸 고르기 ---------- */
  function pickCandidate(target) {
    /* 클릭한 칸을 최우선으로 쓴다. document.activeElement를 먼저 쓰면
       이전에 활성화돼 있던 다른 행의 편집 칸이 시작 칸으로 잡혀
       첫 문장이 한 행 밀려 들어간다. */
    if (isTextField(target) && isVisible(target)) return target;
    if (target && target.querySelectorAll) {
      const inner0 = Array.from(target.querySelectorAll('textarea, input, [contenteditable]'))
        .filter((el) => isTextField(el) && isVisible(el));
      if (inner0.length) return inner0[0];
    }
    const cell = target && target.closest ? target.closest('td, th') : null;
    if (cell && cell.querySelector) {
      const inner = Array.from(cell.querySelectorAll('textarea, input, [contenteditable]'))
        .filter((el) => isTextField(el) && isVisible(el));
      if (inner.length) return inner[0];
    }
    /* activeElement는 클릭한 칸과 같은 행일 때만 인정한다. */
    const active = document.activeElement;
    if (isTextField(active) && isVisible(active)) {
      const targetRow = target && target.closest ? target.closest('tr, [role="row"]') : null;
      const activeRow = active.closest ? active.closest('tr, [role="row"]') : null;
      if (!targetRow || (activeRow && activeRow === targetRow)) return active;
    }
    return null;
  }

  function onPickClick(ev) {
    if (!state.picking) return;
    if (banner && ev.target && banner.contains && banner.contains(ev.target)) return;
    /* NEIS 표는 클릭 뒤에야 칸이 입력 칸으로 바뀌므로 잠깐 기다렸다 확인한다. */
    const target = ev.target;
    let tries = 0;
    const check = () => {
      if (!state.picking) return;
      const el = pickCandidate(target);
      if (el) {
        state.startEl = el;
        markStart(el);
        updateBanner();
        return;
      }
      if (++tries < 8) setTimeout(check, 110);
    };
    setTimeout(check, 90);
  }

  function startPick(students, interval, overwrite) {
    state.pending = { students: students || [], interval: interval || 0, overwrite: overwrite || 'ask' };
    state.startEl = null;
    unmarkStart();
    if (!state.picking) {
      state.picking = true;
      document.addEventListener('click', onPickClick, true);
    }
    showBanner();
    return { ok: true };
  }

  function endPick() {
    state.picking = false;
    state.startEl = null;
    state.pending = null;
    document.removeEventListener('click', onPickClick, true);
    unmarkStart();
    hideBanner();
  }

  /* ---------- 진행 상황 작은 창 ---------- */
  let overlay = null, overlayText = null;
  function showOverlay(text) {
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.dataset.neisFillUi = '1';
      overlay.setAttribute('style',
        'position:fixed;right:16px;bottom:16px;z-index:2147483647;background:#3d3042;color:#fff;' +
        'border-radius:16px;padding:12px 14px;font:14px/1.5 "Malgun Gothic",system-ui,sans-serif;' +
        'box-shadow:0 8px 24px rgba(0,0,0,.3);display:flex;gap:10px;align-items:center;max-width:340px');
      overlayText = document.createElement('span');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = '중단';
      btn.setAttribute('style',
        'border:0;border-radius:999px;padding:7px 14px;font:inherit;font-weight:700;' +
        'background:#ff7bac;color:#fff;cursor:pointer;flex:none');
      btn.addEventListener('click', () => { state.stop = true; });
      overlay.append(overlayText, btn);
      document.body.appendChild(overlay);
    }
    overlayText.textContent = text;
  }
  function hideOverlay(delay) {
    if (!overlay) return;
    const el = overlay;
    overlay = null; overlayText = null;
    setTimeout(() => el.remove(), delay || 0);
  }

  /* ---------- 다음 칸 찾기 (목표 행 고정) ----------
     NEIS 표는 클릭한 행만 실제 입력 칸이 되고 다른 행은 일반 셀이거나
     읽기 전용 칸으로 있다가 클릭하면 입력 칸으로 바뀌는 경우가 많다.
     이때 여러 전략을 차례로 시도하며 클릭을 누적하면 행이 계속 아래로
     이동해 엉뚱한 학생 행에 문장이 들어간다. 그래서 목표 행(현재 행의
     바로 다음 행) 하나만 정하고, 그 행의 같은 열 셀만 한 번 클릭한 뒤,
     열린 칸이 목표 행 안에 있고 행 번호가 목표 학생과 맞을 때만 채운다.
     어긋나면 채우지 않고 멈춘다. Tab 키는 쓰지 않는다. */
  function isAfter(el, ref) {
    if (!ref || el === ref) return false;
    if (typeof el.compareDocumentPosition !== 'function') return false;
    return !!(ref.compareDocumentPosition(el) & 4); /* FOLLOWING */
  }

  function rectOf(el) {
    if (!el || typeof el.getBoundingClientRect !== 'function') return null;
    const r = el.getBoundingClientRect();
    if (!r || (!r.width && !r.height)) return null;
    return r;
  }

  function isOurUi(el) {
    return !!(el && el.closest && el.closest('[data-neis-fill-ui]'));
  }

  function xOverlap(a, b) {
    if (!a || !b) return 0;
    return Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
  }

  function rowOf(el) {
    return el && el.closest ? el.closest('tr, [role="row"]') : null;
  }

  function findRowCell(ref) {
    if (!ref || !ref.closest) return { row: null, cell: null, colIdx: -1 };
    const row = rowOf(ref);
    let cell = ref.closest('td, th, [role="gridcell"], [role="cell"]');
    if (row && !cell) {
      let node = ref;
      while (node && node.parentElement !== row) node = node.parentElement;
      cell = node || null;
    }
    const colIdx = row && cell ? Array.from(row.children).indexOf(cell) : -1;
    return { row, cell, colIdx };
  }

  /* 부모 안에서의 행 순서. 다음 목표 행이 정확히 한 행 아래인지 확인용. */
  function rowIndex(row) {
    if (!row || !row.parentElement) return -1;
    return Array.from(row.parentElement.children).indexOf(row);
  }

  /* 헤더에서 열 위치를 찾는다. NEIS 표는 반/번호·성명 열이 고정돼 있어
     헤더 기준으로 읽는 편이 셀 텍스트를 훑는 것보다 안정적이다. */
  function headerColIndex(row, keywords) {
    const table = row && row.closest ? row.closest('table') : null;
    if (!table) return -1;
    const heads = Array.from(table.querySelectorAll('thead th, thead td'));
    for (let i = 0; i < heads.length; i++) {
      const t = (heads[i].textContent || '').replace(/\s+/g, '');
      if (keywords.some((k) => t.indexOf(k) !== -1)) return i;
    }
    return -1;
  }

  function cellNumber(cell) {
    if (!cell) return null;
    /* 체크박스·선택 칸이 섞인 셀은 번호 셀이 아니다. */
    if (cell.querySelector && cell.querySelector('select, textarea')) return null;
    const text = (cell.textContent || '').trim();
    let m = text.match(/^(\d{1,3})$/);
    if (m) return Number(m[1]);
    m = text.match(/(?:^|\s)(\d{1,3})번(?:\s|$)/);
    if (m) return Number(m[1]);
    /* "5-1"처럼 반-번호로 적힌 경우 뒤 숫자가 번호다. */
    m = text.match(/^(\d{1,2})\s*[-/]\s*(\d{1,3})$/);
    if (m) return Number(m[2]);
    return null;
  }

  /* 행 안 번호 셀에서 학생 번호를 읽는다. */
  function rowNumber(row) {
    if (!row || !row.children) return null;
    const cells = Array.from(row.children);
    const idx = headerColIndex(row, ['반/번호', '번호']);
    if (idx >= 0 && cells[idx]) {
      const n = cellNumber(cells[idx]);
      if (n !== null) return n;
    }
    for (const cell of cells) {
      const n = cellNumber(cell);
      if (n !== null) return n;
    }
    return null;
  }

  function rowName(row) {
    if (!row || !row.children) return '';
    const cells = Array.from(row.children);
    const idx = headerColIndex(row, ['성명', '이름']);
    if (idx >= 0 && cells[idx]) return (cells[idx].textContent || '').trim();
    return '';
  }

  /* 목표 행이 목표 학생의 행인지 대조한다. 번호나 이름을 읽을 수 있고
     어긋나면 채우지 않는다. 읽을 수 없으면 행 위치만으로 판단한다. */
  function verifyRow(row, student) {
    if (!row || !student) return { ok: true };
    const num = rowNumber(row);
    if (num !== null && student.no && num !== Number(student.no)) {
      return { ok: false, reason: '목표 행 번호가 ' + num + '번이라 ' + student.no + '번 학생과 달라요' };
    }
    const name = (student.name || '').trim();
    const cellName = rowName(row);
    if (name.length >= 2 && cellName && cellName !== name) {
      return { ok: false, reason: '목표 행 이름이 ' + cellName + '이라 ' + name + ' 학생과 달라요' };
    }
    const rowText = (row.textContent || '').replace(/\s+/g, ' ').trim();
    if (name.length >= 2 && !cellName && rowText && rowText.indexOf(name) === -1) {
      return { ok: false, reason: '목표 행에서 ' + name + ' 학생 이름을 찾지 못했어요' };
    }
    return { ok: true };
  }

  /* 범위(목표 행/셀) 안에서만 입력 칸을 찾는다. 포커스가 SPAN 같은
     비입력 요소에 가 있으면 그 요소 안도 살펴본다. 범위 밖 칸은
     아무리 가까워도 쓰지 않는다. */
  /* 입력 칸이 화면에 1개만 있고 행을 클릭할 때마다 그 칸이 해당 행으로
     옮겨 다니는 NEIS 구조에서는, 이미 쓴 칸(used)이라도 목표 행으로
     옮겨 왔으면 다음 학생 칸으로 다시 인정해야 한다. used 제외를
     그대로 적용하면 포커스는 TEXTAREA인데도 칸을 못 찾는다. */
  function fieldInScope(scope, used) {
    if (!scope) return null;
    const active = document.activeElement;
    if (active && scope.contains && scope.contains(active)) {
      if (isTextField(active) && isVisible(active)) return active;
      if (active.querySelectorAll) {
        const inner = collectFields(active);
        if (inner.length) return inner[0];
      }
    }
    if (isTextField(scope) && isVisible(scope)) return scope;
    if (scope.querySelectorAll) {
      const fields = collectFields(scope);
      const fresh = fields.filter((el) => !used.has(el));
      if (fresh.length) return fresh[0];
      /* 목표 행 안에 있는 칸뿐이라면 재사용된 단일 편집 칸이다. */
      if (fields.length) return fields[0];
    }
    return null;
  }

  /* 칸의 중심 y좌표가 들어 있는 행을 찾는다. 행이 다시 그려져
     rowOf()가 낡은 행을 가리키거나 null이 될 때 위치로 판정한다. */
  function rowByRect(el) {
    const r = rectOf(el);
    if (!r) return null;
    const cy = (r.top + r.bottom) / 2;
    const rows = Array.from(document.querySelectorAll('tr, [role="row"]'));
    for (const row of rows) {
      const rr = rectOf(row);
      if (rr && cy >= rr.top - 2 && cy <= rr.bottom + 2) return row;
    }
    return null;
  }

  function effectiveRow(el) {
    const row = rowOf(el);
    if (row && row.isConnected !== false) return row;
    return rowByRect(el) || row;
  }

  /* 클릭 뒤 표가 다시 그려져 목표 행 참조가 낡았을 수 있으므로,
     학생 번호·이름이 맞는 행을 현재 DOM에서 다시 찾는다. */
  function freshRowForStudent(student, refRect) {
    const rows = Array.from(document.querySelectorAll('tr, [role="row"]'));
    for (const row of rows) {
      const rr = rectOf(row);
      if (refRect && rr && rr.bottom <= refRect.top + 4) continue;
      if (verifyRow(row, student).ok &&
          (rowNumber(row) !== null || rowName(row))) return row;
    }
    return null;
  }

  /* 포커스된 칸이 목표 행 범위(위치) 안에 있으면 목표 칸으로 인정한다.
     행 번호 대조는 보조 수단일 뿐, 포커스+위치가 맞으면 채운다. */
  function focusedFieldInRow(targetRow, student, refRect) {
    const active = document.activeElement;
    if (!isTextField(active) || !isVisible(active)) return null;
    const row = effectiveRow(active);
    if (row && targetRow && row === targetRow) return active;
    const ar = rectOf(active);
    const tr = rectOf(targetRow);
    if (ar && tr) {
      const cy = (ar.top + ar.bottom) / 2;
      if (cy >= tr.top - 4 && cy <= tr.bottom + 4) return active;
    }
    if (row && verifyRow(row, student).ok && (rowNumber(row) !== null || rowName(row))) {
      return active;
    }
    /* 단일 편집 칸이 목표 행 아래쪽 위치로 옮겨 온 경우 */
    if (ar && refRect && ar.top > refRect.top + 8 &&
        xOverlap(ar, refRect) > Math.min(120, refRect.width * 0.5)) {
      const byRect = rowByRect(active);
      if (!byRect || verifyRow(byRect, student).ok) return active;
    }
    return null;
  }

  async function waitForFieldInScope(scope, used, timeout) {
    const until = Date.now() + (timeout || 900);
    for (;;) {
      const el = fieldInScope(scope, used);
      if (el) return el;
      if (Date.now() >= until) return null;
      await sleep(80);
    }
  }

  function fireMouse(el, type) {
    const r = rectOf(el);
    const init = { bubbles: true, cancelable: true, view: window };
    if (r) {
      init.clientX = Math.round((r.left + r.right) / 2);
      init.clientY = Math.round((r.top + r.bottom) / 2);
    }
    try { el.dispatchEvent(new MouseEvent(type, init)); } catch (e) { /* 무시 */ }
  }

  /* 목표 셀을 딱 한 번만 클릭한다. 클릭을 누적하면 행이 밀리므로
     더블클릭이나 다른 전략을 이어서 시도하지 않는다. */
  async function clickOnce(target) {
    if (!target || isOurUi(target) || state.stop) return;
    try {
      if (target.scrollIntoView) target.scrollIntoView({ block: 'center' });
    } catch (e) { /* 무시 */ }
    await sleep(60);
    /* 실제 사용자 클릭처럼 셀 안쪽 요소(SPAN 등)를 한 번만 클릭한다.
       NEIS는 셀(td)이 아니라 안쪽 요소의 클릭을 듣는 경우가 있다. */
    let hit = target;
    const r = rectOf(target);
    if (r && document.elementFromPoint) {
      const at = document.elementFromPoint(
        Math.round((r.left + r.right) / 2), Math.round((r.top + r.bottom) / 2));
      if (at && target.contains && target.contains(at) && !isOurUi(at)) hit = at;
    }
    fireMouse(hit, 'mousedown');
    fireMouse(hit, 'mouseup');
    if (hit.click) hit.click();
  }

  /* 행 구조가 없을 때만 쓰는 위치 기반 후보. 가장 가까운 아래쪽
     같은 열 요소 하나만 고른다(여러 개를 차례로 클릭하지 않는다). */
  function geometricCandidate(refInfo) {
    if (!refInfo.rect) return null;
    const pool = Array.from(document.querySelectorAll(
      'td, th, div, span, textarea, input, [role="gridcell"], [role="cell"]'));
    const hits = pool.filter((el) => {
      if (isOurUi(el) || !isVisible(el)) return false;
      const r = rectOf(el);
      if (!r) return false;
      if (r.top <= refInfo.rect.top + 8) return false;
      if (r.height < 16 || r.height > 110 || r.width < 80) return false;
      return xOverlap(r, refInfo.rect) > Math.min(120, refInfo.rect.width * 0.5);
    }).sort((a, b) => {
      const ra = rectOf(a), rb = rectOf(b);
      return (ra.top - rb.top) ||
        (Math.abs(ra.width - refInfo.rect.width) - Math.abs(rb.width - refInfo.rect.width));
    });
    return hits[0] || null;
  }

  /* NEIS에서는 평가결과 칸에서 Tab을 3번 눌러야 다음 학생 평가결과
     칸으로 이동한다(단계 선택 등 중간 요소를 거친다). 확장은 실제 Tab
     키를 합성할 수 없으므로, 포커스 가능한 요소들을 DOM 순서대로
     3단계 focus() 이동하는 것을 다음 칸 이동의 주 경로로 쓴다.
     중간 요소에 실제로 포커스를 줘야 NEIS 행 활성화가 따라온다. */
  const TAB_STEPS = 3;
  function focusableElements() {
    return Array.from(document.querySelectorAll(
      'textarea, input, select, button, a[href], [contenteditable], [tabindex]'))
      .filter((el) => {
        if (isOurUi(el) || el.disabled || !isVisible(el)) return false;
        const ti = el.getAttribute && el.getAttribute('tabindex');
        if (ti !== null && ti !== undefined && Number(ti) < 0) return false;
        const tag = (el.tagName || '').toLowerCase();
        if (tag === 'input') {
          const type = (el.getAttribute('type') || el.type || 'text').toLowerCase();
          if (type === 'hidden') return false;
        }
        return true;
      });
  }

  async function focusStepPath(refInfo, diag, student) {
    /* 단일 편집 칸이 이미 목표 행으로 옮겨 와 있으면 그대로 쓴다.
       여기서 3단계를 더 이동하면 한 행을 건너뛴다. */
    const cur = document.activeElement;
    const candidates = [cur, refInfo.el];
    for (const c of candidates) {
      if (isTextField(c) && isVisible(c)) {
        const row = effectiveRow(c);
        if (row && rowNumber(row) !== null && student.no &&
            rowNumber(row) === Number(student.no)) {
          diag.tried.push('목표행편집칸인정');
          return c;
        }
      }
    }
    const list = focusableElements();
    let idx = list.indexOf(refInfo.el);
    if (idx < 0 && document.activeElement) idx = list.indexOf(document.activeElement);
    if (idx < 0) {
      /* 단일 편집 칸이 다시 그려져 참조가 낡았으면 위치로 현재 칸을 찾는다. */
      const r = refInfo.rect;
      if (r) {
        idx = list.findIndex((el) => {
          const er = rectOf(el);
          const tag = (el.tagName || '').toLowerCase();
          const refTag = (refInfo.el && refInfo.el.tagName || '').toLowerCase();
          return er && tag === refTag &&
            Math.abs(er.top - r.top) < 6 && xOverlap(er, r) > 20 &&
            Math.abs(er.width - r.width) < Math.max(40, r.width * 0.3);
        });
      }
    }
    if (idx < 0 || idx + TAB_STEPS >= list.length + 1) return null;
    diag.tried.push('포커스3단계이동');
    let current = list[idx];
    for (let step = 0; step < TAB_STEPS; step++) {
      const next = list[idx + step + 1];
      if (!next) return null;
      try {
        current.dispatchEvent(new KeyboardEvent('keydown',
          { key: 'Tab', code: 'Tab', bubbles: true, cancelable: true }));
      } catch (e) { /* 무시 */ }
      if (next.focus) next.focus();
      await sleep(140);
      current = document.activeElement && document.activeElement !== document.body
        ? document.activeElement : next;
      /* 포커스 이동으로 표가 다시 그려져 목록이 바뀌었을 수 있어,
         남은 단계는 현재 포커스 위치 기준으로 다시 계산한다. */
      if (step < TAB_STEPS - 1) {
        const fresh = focusableElements();
        const curIdx = fresh.indexOf(current);
        if (curIdx >= 0) {
          list.length = 0;
          list.push(...fresh);
          idx = curIdx - step - 1;
        }
      }
    }
    const landed = document.activeElement;
    if (isTextField(landed) && isVisible(landed)) {
      const row = effectiveRow(landed);
      if (!row || verifyRow(row, student).ok) return landed;
      diag.stopReason = verifyRow(row, student).reason;
      return null;
    }
    /* 3단계 뒤에도 입력 칸이 아니면, 포커스 요소 안을 살펴본다. */
    if (landed && landed.querySelectorAll) {
      const inner = collectFields(landed);
      if (inner.length) return inner[0];
    }
    return null;
  }

  /* 다음 학생 칸 열기. 목표 행 하나만 정해 한 번 클릭하고,
     열린 칸이 그 행 안인지·행 번호가 맞는지를 확인한 뒤에만 돌려준다.
     실패하면 diag.stopReason에 이유를 남기고 null을 돌려준다. */
  async function openNextField(refInfo, used, diag, student) {
    /* 주 경로: Tab 3번에 해당하는 포커스 3단계 이동. */
    const viaFocus = await focusStepPath(refInfo, diag, student);
    if (viaFocus) return viaFocus;
    if (diag.stopReason) return null; /* 엉뚱한 행에 도착했으면 클릭을 누적하지 않는다 */
    const found = findRowCell(refInfo.el);
    /* 채운 뒤 단일 편집 칸이 이미 다음 행으로 옮겨 갔을 수 있어,
       기준 행은 채우기 전에 기록한 refInfo.row를 우선한다. */
    const row = (refInfo.row && refInfo.row.isConnected !== false)
      ? refInfo.row : found.row;
    const colIdx = found.colIdx;

    if (row) {
      const targetRow = row.nextElementSibling;
      if (!targetRow) {
        diag.stopReason = '다음 행이 없어요';
        return null;
      }
      /* 클릭 전에 목표 행이 목표 학생 행인지 먼저 대조한다. */
      const before = verifyRow(targetRow, student);
      if (!before.ok) {
        diag.stopReason = before.reason;
        return null;
      }
      const existing = fieldInScope(targetRow, used);
      if (existing) {
        diag.tried.push('목표행기존칸');
        return existing;
      }
      let cell = colIdx >= 0 && targetRow.children ? targetRow.children[colIdx] : null;
      if (!cell && targetRow.children && refInfo.rect) {
        let best = null, bestOverlap = 20;
        for (const c of Array.from(targetRow.children)) {
          const ov = xOverlap(rectOf(c), refInfo.rect);
          if (ov > bestOverlap) { bestOverlap = ov; best = c; }
        }
        cell = best;
      }
      if (!cell) {
        diag.stopReason = '목표 행에서 같은 열 셀을 찾지 못했어요';
        return null;
      }
      diag.tried.push('목표행셀한번클릭');
      await clickOnce(cell);
      /* 클릭 뒤 표가 다시 그려지면 targetRow 참조가 낡을 수 있다.
         포커스된 칸이 목표 행 위치에 있으면 그 칸을 인정하고,
         아니면 현재 DOM에서 목표 학생 행을 다시 찾아 그 안에서 찾는다. */
      let el = await waitForFieldInScope(targetRow, used, 500);
      if (!el) el = focusedFieldInRow(targetRow, student, refInfo.rect);
      if (!el) {
        const fresh = freshRowForStudent(student, refInfo.rect);
        if (fresh) {
          el = await waitForFieldInScope(fresh, used, 500) ||
            focusedFieldInRow(fresh, student, refInfo.rect);
        }
      }
      if (!el) {
        /* 마지막으로 포커스 칸 자체를 위치로 판정한다. */
        el = focusedFieldInRow(null, student, refInfo.rect);
      }
      if (!el) {
        diag.stopReason = '목표 행 셀을 클릭했지만 입력 칸이 열리지 않았어요';
        return null;
      }
      /* 행 번호 대조는 보조다. 포커스 칸 위치가 목표 행 범위 안이면
         행 참조가 낡았어도 채운다. 명백히 다른 학생 행일 때만 멈춘다. */
      const elRow = effectiveRow(el);
      if (elRow && elRow !== targetRow) {
        const check = verifyRow(elRow, student);
        const ar = rectOf(el), tr = rectOf(targetRow);
        const inTargetRect = ar && tr &&
          ((ar.top + ar.bottom) / 2) >= tr.top - 4 &&
          ((ar.top + ar.bottom) / 2) <= tr.bottom + 4;
        if (!check.ok && !inTargetRect) {
          diag.stopReason = check.reason;
          return null;
        }
      }
      return el;
    }

    /* 행 구조가 없는 화면: 가장 가까운 아래쪽 같은 열 요소 하나만 클릭하고,
       그 요소 범위 안에서 열린 칸만 쓴다. */
    const candidate = geometricCandidate(refInfo);
    if (!candidate) {
      diag.stopReason = '아래쪽 같은 열에서 다음 칸 후보를 찾지 못했어요';
      return null;
    }
    const candRect = rectOf(candidate);
    diag.tried.push('아래쪽셀한번클릭');
    await clickOnce(candidate);
    const el = await waitForFieldInScope(candidate, used, 900) ||
      collectFields().find((f) => {
        if (!isVisible(f)) return false;
        const r = rectOf(f);
        if (!r || !candRect) return false;
        const cy = (r.top + r.bottom) / 2;
        return cy >= candRect.top - 6 && cy <= candRect.bottom + 6 &&
          xOverlap(r, candRect) > 20;
      }) || null;
    if (!el) {
      diag.stopReason = '아래쪽 셀을 클릭했지만 입력 칸이 열리지 않았어요';
      return null;
    }
    const elRow = rowOf(el);
    if (elRow) {
      const check = verifyRow(elRow, student);
      if (!check.ok) {
        diag.stopReason = check.reason;
        return null;
      }
    }
    return el;
  }

  function diagSummary(refInfo, diag) {
    const active = document.activeElement;
    const { row } = refInfo && refInfo.el ? findRowCell(refInfo.el) : { row: null };
    const curNum = row ? rowNumber(row) : null;
    return '진단: 시작행 ' + (diag.startRowNum != null ? diag.startRowNum + '번' : '모름') +
      ' · 현재행 ' + (curNum != null ? curNum + '번' : '모름') +
      ' · 목표학생 ' + (diag.targetNo != null ? diag.targetNo + '번' : '모름') +
      ' · 입력칸 ' + collectFields().length + '개 · 현재칸 ' +
      ((refInfo && refInfo.el && refInfo.el.tagName) || '없음') +
      ' · 행구조 ' + (row ? '있음' : '없음') +
      ' · 시도 ' + (diag.tried.length ? diag.tried.join(',') : '없음') +
      ' · 값유지 ' + (diag.retained && diag.retained.length ? diag.retained.join(',') : '확인전') +
      ' · 포커스 ' + ((active && active.tagName) || '없음');
  }


  function normalizeText(t) {
    return (t || '').replace(/\s+/g, ' ').trim();
  }

  /* 행 안에 문장이 남아 있는지 본다. 단일 편집 칸이 다음 행으로 옮겨 간
     뒤에는 이전 행 셀 텍스트로 커밋 여부를 판단한다. */
  function rowContainsText(row, text) {
    if (!row) return false;
    const want = normalizeText(text);
    if (!want) return false;
    const fields = row.querySelectorAll
      ? Array.from(row.querySelectorAll('textarea, input, [contenteditable]')) : [];
    for (const f of fields) {
      if (normalizeText(fieldValue(f)) === want) return true;
    }
    const rowText = normalizeText(row.textContent);
    return rowText.indexOf(want) !== -1 ||
      rowText.indexOf(want.slice(0, 40)) !== -1;
  }

  function findRowForStudent(student) {
    const rows = Array.from(document.querySelectorAll('tr, [role="row"]'));
    for (const row of rows) {
      if ((rowNumber(row) !== null || rowName(row)) &&
          verifyRow(row, student).ok &&
          (student.no ? rowNumber(row) === Number(student.no) : true)) return row;
    }
    return null;
  }

  /* 입력한 학생 값이 아직 남아 있는지 확인한다.
     칸이 그 학생 행에 그대로 있고 값이 같거나, 행 셀에 문장이 보이면 유지. */
  function entryRetained(entry) {
    if (!entry) return false;
    const row = findRowForStudent(entry.student) || entry.row;
    if (rowContainsText(row, entry.student.text)) return true;
    const el = entry.el;
    if (el && el.isConnected !== false &&
        normalizeText(fieldValue(el)) === normalizeText(entry.student.text)) {
      const elRow = effectiveRow(el);
      if (!elRow || verifyRow(elRow, entry.student).ok) return true;
    }
    return false;
  }

  /* 실제 입력 후 짧게 기다려 NEIS 커밋을 확인한다. 값이 바로 사라지면
     같은 칸에 한 번만 다시 넣는다. */
  async function fillAndCommit(el, student, diag) {
    const method = setFieldValue(el, student.text);
    if (diag) diag.tried.push('입력방식:' + method);
    await sleep(260);
    const entry = {
      student, el, row: effectiveRow(el), rect: rectOf(el),
      colIdx: findRowCell(el).colIdx, retried: false,
    };
    if (!entryRetained(entry)) {
      entry.retried = true;
      if (diag) diag.tried.push('즉시재입력1회');
      setFieldValue(el, student.text);
      await sleep(260);
      entry.row = effectiveRow(el) || entry.row;
    }
    return entry;
  }

  /* 다음 학생으로 넘어간 뒤 이전 값이 사라졌을 때의 복구.
     이전 행 같은 열 셀을 한 번만 클릭해 다시 채운다(최대 1회). */
  async function refillEntry(entry, used, diag) {
    const row = findRowForStudent(entry.student) || entry.row;
    if (!row) return null;
    let cell = entry.colIdx >= 0 && row.children ? row.children[entry.colIdx] : null;
    if (!cell && row.children && entry.rect) {
      let best = null, bestOverlap = 20;
      for (const c of Array.from(row.children)) {
        const ov = xOverlap(rectOf(c), entry.rect);
        if (ov > bestOverlap) { bestOverlap = ov; best = c; }
      }
      cell = best;
    }
    if (!cell) return null;
    diag.tried.push('이전학생복구클릭');
    await clickOnce(cell);
    let el = await waitForFieldInScope(row, used, 700) ||
      focusedFieldInRow(row, entry.student, entry.rect);
    if (!el) {
      const fresh = findRowForStudent(entry.student);
      if (fresh && fresh !== row) {
        el = await waitForFieldInScope(fresh, used, 500) ||
          focusedFieldInRow(fresh, entry.student, entry.rect);
      }
    }
    if (!el) return null;
    if (!verifyRow(effectiveRow(el), entry.student).ok) return null;
    used.add(el);
    const again = await fillAndCommit(el, entry.student, diag);
    again.retried = true;
    return entryRetained(again) ? again : null;
  }

  async function fill(students, interval, overwrite, startEl) {
    const used = new Set();
    const lastTextByEl = new Map();
    let el = startEl || document.activeElement;
    if (!isTextField(el) || !isVisible(el)) {
      return { ok: false, error: '시작 칸을 찾지 못했어요. 입력 칸 고르기부터 다시 해 주세요.' };
    }
    const startCheck = verifyRow(rowOf(el), students[0]);
    if (!startCheck.ok) {
      const msg = '시작 칸이 첫 학생 행이 아닌 것 같아 멈췄어요. ' + startCheck.reason +
        '. 첫 학생 평가결과 칸을 다시 골라 주세요.';
      showOverlay(msg); hideOverlay(20000);
      return { ok: true };
    }
    const startRowNum = rowNumber(rowOf(el));
    let refInfo = { el, rect: rectOf(el), row: rowOf(el), rowIdx: rowIndex(rowOf(el)) };
    state.running = true;
    state.stop = false;
    let filled = 0, skipped = 0;
    const retainedLog = [];
    let prevEntry = null;
    try {
      for (let i = 0; i < students.length; i++) {
        if (state.stop) break;
        if (i > 0) {
          const diag = { tried: [], startRowNum, targetNo: students[i] && students[i].no, retained: retainedLog };
          el = await openNextField(refInfo, used, diag, students[i]);
          if (!el) {
            const msg = '다음 학생 칸을 안전하게 찾지 못해 ' + filled + '명까지만 입력했어요. ' +
              (diag.stopReason ? diag.stopReason + '. ' : '') +
              diagSummary(refInfo, diag) +
              ' — 이 화면을 캡처해 보내 주시면 고치는 데 도움이 됩니다.';
            showOverlay(msg); hideOverlay(20000);
            return { ok: true };
          }
          /* 다음 학생 칸으로 넘어온 뒤 이전 학생 값이 유지되는지 확인한다.
             사라졌으면 그 학생부터 한 번만 다시 입력하고 다시 넘어온다. */
          if (prevEntry) {
            const prevLabel = (prevEntry.student.no ? prevEntry.student.no + '번' : '이전학생');
            if (entryRetained(prevEntry)) {
              retainedLog.push(prevLabel + '유지');
            } else {
              retainedLog.push(prevLabel + '사라짐');
              if (!prevEntry.retried) {
                prevEntry.retried = true;
                const recovered = await refillEntry(prevEntry, used, diag);
                if (recovered) {
                  retainedLog.push(prevLabel + '복구유지');
                  prevEntry = recovered;
                  const backRef = {
                    el: recovered.el, rect: recovered.rect || refInfo.rect,
                    row: recovered.row, rowIdx: rowIndex(recovered.row),
                  };
                  el = await openNextField(backRef, used, diag, students[i]);
                  if (!el) {
                    const msg = '이전 학생 값을 복구했지만 다음 학생 칸을 다시 찾지 못해 ' +
                      filled + '명까지만 입력했어요. ' +
                      (diag.stopReason ? diag.stopReason + '. ' : '') +
                      diagSummary(backRef, diag);
                    showOverlay(msg); hideOverlay(20000);
                    return { ok: true };
                  }
                  refInfo = backRef;
                } else {
                  retainedLog.push(prevLabel + '복구실패');
                  const msg = '이전 학생 값이 사라져 복구를 시도했지만 유지되지 않아 멈췄어요. ' +
                    filled + '명 중 마지막 학생 값을 확인해 주세요. ' +
                    diagSummary(refInfo, diag);
                  showOverlay(msg); hideOverlay(20000);
                  return { ok: true };
                }
              }
            }
          }
          /* 목표 행이 정확히 한 행 아래인지 확인하되, 행 번호·이름이
             목표 학생과 맞으면 행 순서 계산이 어긋나도 진행한다.
             (표가 다시 그려지면 행 순서가 달라 보일 수 있다.) */
          const elRow = effectiveRow(el);
          const rowMatchesStudent = elRow && verifyRow(elRow, students[i]).ok &&
            (rowNumber(elRow) !== null || rowName(elRow));
          if (elRow && refInfo.rowIdx >= 0 && rowIndex(elRow) !== refInfo.rowIdx + 1 &&
              !rowMatchesStudent) {
            const msg = '열린 칸이 바로 다음 행이 아니라서 채우지 않고 멈췄어요. ' +
              filled + '명까지만 입력했어요. ' + diagSummary(refInfo, diag);
            showOverlay(msg); hideOverlay(20000);
            return { ok: true };
          }
          refInfo = { el, rect: rectOf(el) || refInfo.rect, row: elRow, rowIdx: rowIndex(elRow) };
        }
        const s = students[i];
        /* 채우기 직전 마지막 대조: 칸이 속한 행이 이 학생 행이 아니면
           채우지 않고 멈춘다. 한 행 밀려 들어가는 것을 여기서 막는다. */
        const preCheck = verifyRow(effectiveRow(el), s);
        if (!preCheck.ok) {
          const diag = { tried: [], startRowNum, targetNo: s && s.no, retained: retainedLog };
          const msg = '채우려는 칸의 행이 학생과 달라 멈췄어요. ' + preCheck.reason +
            '. ' + filled + '명까지만 입력했어요. ' + diagSummary(refInfo, diag);
          showOverlay(msg); hideOverlay(20000);
          return { ok: true };
        }
        used.add(el);
        const label = (s.no ? s.no + '번 ' : '') + (s.name || '');
        /* 단일 편집 칸이 재사용돼 이전 학생 문장이 그대로 보이면
           기존 내용이 아니라 방금 입력한 값으로 보고 확인 없이 교체한다.
           이전 값은 change 이벤트로 이미 NEIS 표에 반영된 뒤다. */
        const reusable = lastTextByEl.get(el) === fieldValue(el);
        if (!reusable && fieldValue(el).trim() && fieldValue(el).trim() !== s.text.trim()) {
          if (overwrite === 'skip') {
            skipped++;
            showOverlay((i + 1) + '/' + students.length + '명 · ' + label + ' 칸에 내용이 있어 건너뛰었어요.');
            if (interval) await sleep(interval);
            continue;
          }
          if (overwrite === 'ask' &&
              !confirm(label + ' 칸에 이미 내용이 있어요.\n\n기존: ' + fieldValue(el).slice(0, 80) +
                       '\n\n새 문장으로 덮어쓸까요? 취소를 누르면 이 학생은 건너뜁니다.')) {
            skipped++;
            continue;
          }
        }
        const rowBefore = effectiveRow(el);
        const rectBefore = rectOf(el) || refInfo.rect;
        const fillDiag = { tried: [], retained: retainedLog };
        const entry = await fillAndCommit(el, s, fillDiag);
        /* 포커스 입력 뒤 행이 밀렸으면 엉뚱한 행에 들어간 것이므로 멈춘다.
           이미 들어간 값은 지우지 않고 위치를 알린다. */
        const afterRow = effectiveRow(el);
        if (afterRow && !verifyRow(afterRow, s).ok &&
            !entryRetained(entry)) {
          const diag = { tried: fillDiag.tried, startRowNum, targetNo: s && s.no, retained: retainedLog };
          const msg = '입력 뒤 행이 밀린 것 같아 멈췄어요. ' +
            verifyRow(afterRow, s).reason + '. ' + diagSummary(refInfo, diag);
          showOverlay(msg); hideOverlay(20000);
          return { ok: true };
        }
        entry.row = rowBefore || entry.row;
        entry.rect = rectBefore;
        entry.colIdx = findRowCell(el).colIdx;
        prevEntry = entry;
        lastTextByEl.set(el, s.text);
        filled++;
        /* 채운 뒤 NEIS가 행을 다시 그리거나 단일 편집 칸이 옮겨 가도
           이미 들어간 값은 절대 지우지 않는다. 다음 목표 행 계산에는
           채우기 전 행 위치를 기준으로 쓴다. */
        refInfo = {
          el, rect: rectBefore,
          row: rowBefore || refInfo.row,
          rowIdx: rowIndex(rowBefore || refInfo.row),
        };
        showOverlay((i + 1) + '/' + students.length + '명 입력 중 · ' + label);
        if (interval && i < students.length - 1) await sleep(interval);
      }
      if (prevEntry && !state.stop) {
        /* 마지막 학생도 포커스를 빼 NEIS 커밋을 확정하고 유지 여부를 본다.
           blur 때 값이 버려지면 한 번만 다시 입력한다. */
        const lastLabel = (prevEntry.student.no ? prevEntry.student.no + '번' : '마지막학생');
        try { if (prevEntry.el && prevEntry.el.blur) prevEntry.el.blur(); } catch (e) { /* 무시 */ }
        await sleep(260);
        if (entryRetained(prevEntry)) {
          retainedLog.push(lastLabel + '유지');
        } else if (!prevEntry.retried) {
          prevEntry.retried = true;
          const diag = { tried: [], retained: retainedLog };
          const recovered = await refillEntry(prevEntry, used, diag);
          if (recovered) {
            try { if (recovered.el && recovered.el.blur) recovered.el.blur(); } catch (e) { /* 무시 */ }
            await sleep(260);
          }
          retainedLog.push(lastLabel + (recovered && entryRetained(recovered) ? '복구유지' : '확인필요'));
        } else {
          retainedLog.push(lastLabel + '확인필요');
        }
      }
      const retainedNote = retainedLog.length
        ? ' 값 유지: ' + retainedLog.join(', ') + '.' : '';
      const doneMsg = state.stop
        ? '중단했어요. ' + filled + '명 입력' + (skipped ? ', ' + skipped + '명 건너뜀' : '') + '. NEIS에서 내용을 확인한 뒤 저장해 주세요.'
        : '끝났어요. ' + filled + '명 입력' + (skipped ? ', ' + skipped + '명 건너뜀' : '') + '.' + retainedNote + ' NEIS에서 내용을 확인한 뒤 저장해 주세요.';
      showOverlay(doneMsg);
      hideOverlay(8000);
      return { ok: true };
    } finally {
      state.running = false;
    }
  }

  if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) {
    chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
      if (!msg) return;
      if (msg.type === 'neis-fill-stop') {
        state.stop = true;
        sendResponse({ ok: true });
        return;
      }
      if (msg.type === 'neis-fill-pick') {
        if (state.running) { sendResponse({ ok: false, error: '이미 입력 중이에요.' }); return; }
        sendResponse(startPick(msg.students, msg.interval, msg.overwrite));
      }
    });
  }

  /* 테스트용 노출 */
  window.__neisFill = { collectFields, isTextField, setFieldValue, fill, startPick, endPick, state, openNextField, verifyRow, rowNumber, rowOf, geometricCandidate, entryRetained, fillAndCommit };
})();
