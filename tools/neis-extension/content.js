'use strict';
/* NEIS 자동 입력 콘텐츠 스크립트.
   팝업에서 "입력 칸 고르기"를 누를 때만 activeTab 권한으로 주입된다.
   팝업을 열면 페이지 포커스가 팝업으로 옮겨가므로, 시작 칸은 팝업이 닫힌 뒤
   페이지 안에서 직접 클릭해 고른다. 고른 칸부터 DOM 순서의 다음
   textarea/텍스트 입력 칸으로 이동하며 문장을 채운다. select(단계 선택 등)는
   건너뛴다. NEIS 표처럼 클릭한 칸만 입력 칸으로 바뀌는 화면을 위해
   매번 칸 목록을 다시 모으고, 다음 칸이 없으면 Tab 키와 다음 행 클릭으로
   칸을 열어 본다. 문장은 페이지 밖으로 보내지 않는다. */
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

  function setFieldValue(el, text) {
    el.focus();
    if (el.isContentEditable) {
      el.textContent = text;
    } else {
      /* React 등 프레임워크가 값 변경을 인식하도록 원래 setter를 쓴다. */
      const proto = el.tagName.toLowerCase() === 'textarea'
        ? window.HTMLTextAreaElement && window.HTMLTextAreaElement.prototype
        : window.HTMLInputElement && window.HTMLInputElement.prototype;
      const desc = proto && Object.getOwnPropertyDescriptor(proto, 'value');
      if (desc && desc.set) desc.set.call(el, text);
      else el.value = text;
    }
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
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
    const active = document.activeElement;
    if (isTextField(active) && isVisible(active)) return active;
    if (isTextField(target) && isVisible(target)) return target;
    /* 클릭한 칸(td 등) 안에 입력 칸이 생겼으면 그것을 쓴다. */
    const cell = target && target.closest ? target.closest('td, th') : null;
    if (cell && cell.querySelector) {
      const inner = Array.from(cell.querySelectorAll('textarea, input, [contenteditable]'))
        .filter((el) => isTextField(el) && isVisible(el));
      if (inner.length) return inner[0];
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

  /* ---------- 다음 칸 찾기 (동적 표 대응) ----------
     NEIS 표는 클릭한 행만 실제 입력 칸이 되고 다른 행은 일반 셀(div/td)이거나
     읽기 전용 칸으로 있다가 클릭하면 입력 칸으로 바뀌는 경우가 많다.
     그래서 (1) 이미 있는 입력 칸, (2) 읽기 전용 칸 클릭, (3) 다음 행 같은 열
     셀 클릭, (4) 조상 요소의 다음 형제에서 같은 x 위치 클릭, (5) 화면 위치
     기준 아래쪽 같은 열 클릭, (6) Tab 키 순서로 다음 칸을 열어 본다. */
  function isAfter(el, ref) {
    if (!ref || el === ref) return false;
    if (typeof el.compareDocumentPosition !== 'function') return false;
    /* DOCUMENT_POSITION_FOLLOWING = 4 */
    return !!(ref.compareDocumentPosition(el) & 4);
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

  /* 읽기 전용·비활성까지 포함한 텍스트 칸인지. 클릭하면 편집 가능해지는
     NEIS 칸을 후보로 잡기 위해 쓴다. */
  function isLooseTextField(el) {
    if (!el || isOurUi(el)) return false;
    if (el.isContentEditable) return true;
    const tag = (el.tagName || '').toLowerCase();
    if (tag === 'textarea') return true;
    if (tag !== 'input') return false;
    const type = (el.getAttribute && el.getAttribute('type') || el.type || 'text').toLowerCase();
    return type === 'text' || type === 'search' || type === '';
  }

  function xOverlap(a, b) {
    if (!a || !b) return 0;
    return Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
  }

  /* refInfo: {el, rect} — 채운 뒤 칸이 DOM에서 사라져도 위치로 찾을 수 있게
     rect를 함께 들고 다닌다. */
  function usableField(el, refInfo, used) {
    if (!el || used.has(el) || isOurUi(el)) return false;
    if (!isTextField(el) || !isVisible(el)) return false;
    const r = rectOf(el);
    if (r && refInfo && refInfo.rect && r.top < refInfo.rect.top - 4) return false;
    return true;
  }

  function nextFieldAfter(refInfo, used) {
    const fields = collectFields().filter((el) => usableField(el, refInfo, used));
    if (!refInfo || !refInfo.el) return fields[0] || null;
    return fields.find((el) => isAfter(el, refInfo.el)) ||
      fields.find((el) => {
        const r = rectOf(el);
        return r && refInfo.rect && r.top > refInfo.rect.top + 4;
      }) || null;
  }

  function fieldNearRect(rect, refInfo, used) {
    if (!rect) return null;
    return collectFields().find((el) => {
      if (!usableField(el, refInfo, used)) return false;
      const r = rectOf(el);
      if (!r) return false;
      const cy = (r.top + r.bottom) / 2;
      return cy >= rect.top - 6 && cy <= rect.bottom + 6 && xOverlap(r, rect) > 20;
    }) || null;
  }

  /* 클릭 뒤 입력 칸이 생길 때까지 잠깐 기다리며 확인한다. */
  async function waitForField(refInfo, used, targetRect, timeout) {
    const until = Date.now() + (timeout || 700);
    for (;;) {
      const active = document.activeElement;
      if (usableField(active, refInfo, used)) return active;
      const near = fieldNearRect(targetRect, refInfo, used);
      if (near) return near;
      const next = nextFieldAfter(refInfo, used);
      if (next) return next;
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

  /* 셀/칸을 클릭해 입력 칸으로 만들고, 생긴 칸을 돌려준다.
     한 번 클릭으로 안 열리면 더블클릭도 시도한다. */
  async function tryActivate(target, refInfo, used, diag, label) {
    if (!target || isOurUi(target) || state.stop) return null;
    diag.tried.push(label);
    const targetRect = rectOf(target);
    try {
      if (target.scrollIntoView) target.scrollIntoView({ block: 'center' });
    } catch (e) { /* 무시 */ }
    await sleep(60);
    if (isLooseTextField(target) && target.focus) {
      try { target.focus(); } catch (e) { /* 무시 */ }
    }
    fireMouse(target, 'mousedown');
    fireMouse(target, 'mouseup');
    if (target.click) target.click();
    let el = await waitForField(refInfo, used, targetRect, 650);
    if (el) return el;
    fireMouse(target, 'dblclick');
    if (target.dispatchEvent) {
      try {
        target.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true, view: window }));
      } catch (e) { /* 무시 */ }
    }
    el = await waitForField(refInfo, used, targetRect, 650);
    return el;
  }

  function findRowCell(ref) {
    if (!ref || !ref.closest) return { row: null, cell: null, colIdx: -1 };
    const row = ref.closest('tr, [role="row"]');
    let cell = ref.closest('td, th, [role="gridcell"], [role="cell"]');
    if (row && !cell) {
      let node = ref;
      while (node && node.parentElement !== row) node = node.parentElement;
      cell = node || null;
    }
    const colIdx = row && cell ? Array.from(row.children).indexOf(cell) : -1;
    return { row, cell, colIdx };
  }

  /* 다음 행들의 같은 열 셀 후보. 열 번호를 모르면 x 위치가 겹치는 셀을 고른다. */
  function rowCellCandidates(refInfo) {
    const { row, colIdx } = findRowCell(refInfo.el);
    if (!row) return [];
    const out = [];
    let nextRow = row.nextElementSibling;
    while (nextRow && out.length < 4) {
      let cell = colIdx >= 0 && nextRow.children ? nextRow.children[colIdx] : null;
      if (!cell && nextRow.children && refInfo.rect) {
        let best = null, bestOverlap = 20;
        for (const c of Array.from(nextRow.children)) {
          const ov = xOverlap(rectOf(c), refInfo.rect);
          if (ov > bestOverlap) { bestOverlap = ov; best = c; }
        }
        cell = best;
      }
      if (cell && isVisible(cell)) out.push(cell);
      nextRow = nextRow.nextElementSibling;
    }
    return out;
  }

  /* tr이 없는 div 표: 조상 요소의 다음 형제(다음 행) 안에서
     같은 x 위치에 있는 요소를 후보로 잡는다. */
  function ancestorCandidates(refInfo) {
    const out = [];
    if (!refInfo.el || !refInfo.rect) return out;
    let node = refInfo.el;
    for (let depth = 0; depth < 8 && node && node.parentElement; depth++) {
      const sib = node.nextElementSibling;
      if (sib && !isOurUi(sib)) {
        const pool = [sib];
        if (sib.querySelectorAll) {
          pool.push(...Array.from(sib.querySelectorAll('td, th, div, span, textarea, input, [role="gridcell"], [role="cell"]')));
        }
        const hits = pool.filter((el) => {
          const r = rectOf(el);
          return r && isVisible(el) && r.top > refInfo.rect.top + 4 &&
            xOverlap(r, refInfo.rect) > Math.min(120, refInfo.rect.width * 0.5);
        }).sort((a, b) => {
          const ra = rectOf(a), rb = rectOf(b);
          return (ra.top - rb.top) || ((ra.width * ra.height) - (rb.width * rb.height));
        });
        if (hits.length) out.push(hits[0]);
      }
      node = node.parentElement;
      if (node && (node.tagName === 'BODY' || node.tagName === 'HTML')) break;
    }
    return out;
  }

  /* 화면 위치 기준: 현재 칸 아래쪽, 같은 열(x 겹침)에 있는 셀 모양 요소들. */
  function geometricCandidates(refInfo) {
    if (!refInfo.rect) return [];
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
    /* 같은 줄(top 비슷)에서는 하나만 남긴다. */
    const out = [];
    for (const el of hits) {
      const r = rectOf(el);
      if (out.some((o) => Math.abs(rectOf(o).top - r.top) < 8)) continue;
      out.push(el);
      if (out.length >= 5) break;
    }
    return out;
  }

  async function openNextField(refInfo, used, diag) {
    /* 1) 읽기 전용·비활성 칸이 이미 있으면 클릭해 편집 가능하게 만든다. */
    const loose = Array.from(document.querySelectorAll('textarea, input, [contenteditable]'))
      .filter((el) => isLooseTextField(el) && isVisible(el) && !used.has(el) &&
        !(isTextField(el)) &&
        (!refInfo.el || isAfter(el, refInfo.el) ||
          (rectOf(el) && refInfo.rect && rectOf(el).top > refInfo.rect.top + 4)));
    for (const el of loose.slice(0, 3)) {
      const got = await tryActivate(el, refInfo, used, diag, '읽기전용칸');
      if (got) return got;
    }

    /* 2) 다음 행 같은 열 셀 클릭 (tr/role=row 표) */
    for (const cell of rowCellCandidates(refInfo)) {
      const got = await tryActivate(cell, refInfo, used, diag, '다음행셀');
      if (got) return got;
    }

    /* 3) div 표: 조상의 다음 형제에서 같은 열 클릭 */
    for (const el of ancestorCandidates(refInfo)) {
      const got = await tryActivate(el, refInfo, used, diag, '다음행요소');
      if (got) return got;
    }

    /* 4) 화면 위치 기준 아래쪽 같은 열 클릭 */
    for (const el of geometricCandidates(refInfo)) {
      const got = await tryActivate(el, refInfo, used, diag, '아래쪽셀');
      if (got) return got;
    }

    /* 5) Tab 키 보조 시도 (실제 포커스 이동은 브라우저가 막을 수 있다) */
    if (refInfo.el && refInfo.el.dispatchEvent) {
      diag.tried.push('Tab키');
      try {
        if (refInfo.el.focus) refInfo.el.focus();
        for (const type of ['keydown', 'keyup']) {
          refInfo.el.dispatchEvent(new KeyboardEvent(type, {
            key: 'Tab', code: 'Tab', keyCode: 9, which: 9, bubbles: true, cancelable: true,
          }));
        }
      } catch (e) { /* 무시 */ }
      const got = await waitForField(refInfo, used, null, 500);
      if (got) return got;
    }
    return null;
  }

  function diagSummary(refInfo, diag) {
    const active = document.activeElement;
    const { row } = refInfo && refInfo.el ? findRowCell(refInfo.el) : { row: null };
    return '진단: 입력칸 ' + collectFields().length + '개 · 현재칸 ' +
      ((refInfo && refInfo.el && refInfo.el.tagName) || '없음') +
      ' · 행구조 ' + (row ? '있음' : '없음') +
      ' · 시도 ' + (diag.tried.length ? diag.tried.join(',') : '없음') +
      ' · 포커스 ' + ((active && active.tagName) || '없음');
  }

  async function fill(students, interval, overwrite, startEl) {
    const used = new Set();
    let el = startEl || document.activeElement;
    if (!isTextField(el) || !isVisible(el)) {
      return { ok: false, error: '시작 칸을 찾지 못했어요. 입력 칸 고르기부터 다시 해 주세요.' };
    }
    let refInfo = { el, rect: rectOf(el) };
    state.running = true;
    state.stop = false;
    let filled = 0, skipped = 0;
    try {
      for (let i = 0; i < students.length; i++) {
        if (state.stop) break;
        if (i > 0) {
          const diag = { tried: [] };
          el = nextFieldAfter(refInfo, used) || await openNextField(refInfo, used, diag);
          if (!el) {
            const msg = '다음 입력 칸을 찾지 못해 ' + filled + '명까지만 입력했어요. ' +
              diagSummary(refInfo, diag) +
              ' — 이 화면을 캡처해 보내 주시면 고치는 데 도움이 됩니다.';
            showOverlay(msg); hideOverlay(20000);
            return { ok: true };
          }
          refInfo = { el, rect: rectOf(el) || refInfo.rect };
        }
        used.add(el);
        const s = students[i];
        const label = (s.no ? s.no + '번 ' : '') + (s.name || '');
        if (fieldValue(el).trim() && fieldValue(el).trim() !== s.text.trim()) {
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
        refInfo = { el, rect: rectOf(el) || refInfo.rect };
        setFieldValue(el, s.text);
        filled++;
        showOverlay((i + 1) + '/' + students.length + '명 입력 중 · ' + label);
        if (interval && i < students.length - 1) await sleep(interval);
      }
      const doneMsg = state.stop
        ? '중단했어요. ' + filled + '명 입력' + (skipped ? ', ' + skipped + '명 건너뜀' : '') + '. NEIS에서 내용을 확인한 뒤 저장해 주세요.'
        : '끝났어요. ' + filled + '명 입력' + (skipped ? ', ' + skipped + '명 건너뜀' : '') + '. NEIS에서 내용을 확인한 뒤 저장해 주세요.';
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
  window.__neisFill = { collectFields, isTextField, setFieldValue, fill, startPick, endPick, state, openNextField, nextFieldAfter, geometricCandidates, rowCellCandidates };
})();
