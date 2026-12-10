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
    setTimeout(() => {
      if (!state.picking) return;
      const el = pickCandidate(target);
      if (!el) return;
      state.startEl = el;
      markStart(el);
      updateBanner();
    }, 90);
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

  /* ---------- 다음 칸 찾기 (동적 표 대응) ---------- */
  function isAfter(el, ref) {
    if (!ref || el === ref) return false;
    if (typeof el.compareDocumentPosition !== 'function') return false;
    /* DOCUMENT_POSITION_FOLLOWING = 4 */
    return !!(ref.compareDocumentPosition(el) & 4);
  }

  function nextFieldAfter(ref, used) {
    const fields = collectFields().filter((el) => !used.has(el));
    if (!ref) return fields[0] || null;
    return fields.find((el) => isAfter(el, ref)) || null;
  }

  /* 다음 칸이 아직 입력 칸으로 안 바뀌었으면 열어 본다.
     1) Tab 키를 보내 표가 다음 칸으로 이동하게 하고
     2) 그래도 안 되면 다음 행 같은 열의 칸을 클릭한다. */
  async function openNextField(ref, used) {
    try {
      for (const type of ['keydown', 'keyup']) {
        ref.dispatchEvent(new KeyboardEvent(type, {
          key: 'Tab', code: 'Tab', keyCode: 9, which: 9, bubbles: true, cancelable: true,
        }));
      }
    } catch (e) { /* 키 이벤트를 못 보내면 아래 클릭 방식으로 넘어간다 */ }
    await sleep(160);
    let el = nextFieldAfter(ref, used);
    if (el) return el;
    const active = document.activeElement;
    if (isTextField(active) && isVisible(active) && !used.has(active)) return active;

    const cell = ref.closest ? ref.closest('td, th') : null;
    const row = cell && cell.parentElement;
    if (cell && row) {
      const colIdx = Array.from(row.children).indexOf(cell);
      let nextRow = row.nextElementSibling;
      while (nextRow) {
        const nextCell = nextRow.children && nextRow.children[colIdx];
        if (nextCell) {
          nextCell.click();
          await sleep(160);
          el = nextFieldAfter(ref, used);
          if (el) return el;
          const nowActive = document.activeElement;
          if (isTextField(nowActive) && isVisible(nowActive) && !used.has(nowActive)) return nowActive;
          const inner = Array.from(nextCell.querySelectorAll('textarea, input, [contenteditable]'))
            .filter((x) => isTextField(x) && isVisible(x) && !used.has(x));
          if (inner.length) return inner[0];
        }
        nextRow = nextRow.nextElementSibling;
      }
    }
    return null;
  }

  async function fill(students, interval, overwrite, startEl) {
    const used = new Set();
    let el = startEl || document.activeElement;
    if (!isTextField(el) || !isVisible(el)) {
      return { ok: false, error: '시작 칸을 찾지 못했어요. 입력 칸 고르기부터 다시 해 주세요.' };
    }
    state.running = true;
    state.stop = false;
    let filled = 0, skipped = 0;
    try {
      for (let i = 0; i < students.length; i++) {
        if (state.stop) break;
        if (i > 0) {
          el = nextFieldAfter(el, used) || await openNextField(el, used);
          if (!el) {
            const msg = '다음 입력 칸을 찾지 못해 ' + filled + '명까지만 입력했어요. 화면을 스크롤해 다음 학생 칸이 보이는지 확인해 주세요.';
            showOverlay(msg); hideOverlay(8000);
            return { ok: true };
          }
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
  window.__neisFill = { collectFields, isTextField, setFieldValue, fill, startPick, endPick, state };
})();
