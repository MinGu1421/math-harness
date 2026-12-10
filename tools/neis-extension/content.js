'use strict';
/* NEIS 자동 입력 콘텐츠 스크립트.
   팝업에서 "입력 시작"을 누를 때만 activeTab 권한으로 주입된다.
   현재 포커스된 입력 칸부터 DOM 순서의 다음 textarea/텍스트 입력 칸으로
   이동하며 문장을 채운다. select(단계 선택 등)는 건너뛴다.
   문장은 페이지 밖으로 보내지 않는다. */
(function () {
  if (window.__neisFillInstalled) return;
  window.__neisFillInstalled = true;

  const state = { running: false, stop: false };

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

  function report(text, done) {
    try {
      const p = chrome.runtime.sendMessage({ type: 'neis-fill-progress', text, done: !!done });
      if (p && p.catch) p.catch(() => {});
    } catch (e) { /* 팝업이 닫혀 있어도 페이지 표시로 진행 상황을 알 수 있다 */ }
  }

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

  async function fill(students, interval, overwrite) {
    const fields = collectFields();
    const startEl = document.activeElement;
    const startIdx = fields.indexOf(startEl);
    if (startIdx < 0) {
      return { ok: false, error: '현재 클릭한 입력 칸을 찾지 못했어요. NEIS 첫 학생 평가결과 칸을 클릭한 뒤 다시 시작해 주세요.' };
    }
    state.running = true;
    state.stop = false;
    let filled = 0, skipped = 0, fieldIdx = startIdx;
    try {
      for (let i = 0; i < students.length; i++) {
        if (state.stop) break;
        if (fieldIdx >= fields.length) {
          const msg = '입력 칸이 부족해 ' + filled + '명까지만 입력했어요. 화면을 스크롤해 다음 학생 칸이 보이는지 확인해 주세요.';
          showOverlay(msg); report(msg, true); hideOverlay(6000);
          return { ok: true };
        }
        const el = fields[fieldIdx++];
        const s = students[i];
        const label = (s.no ? s.no + '번 ' : '') + (s.name || '');
        if (fieldValue(el).trim() && fieldValue(el).trim() !== s.text.trim()) {
          if (overwrite === 'skip') {
            skipped++;
            showOverlay((i + 1) + '/' + students.length + '명 · ' + label + ' 칸에 내용이 있어 건너뛰었어요.');
            report((i + 1) + '/' + students.length + '명 · ' + label + ' 건너뜀');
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
        const msg = (i + 1) + '/' + students.length + '명 입력 중 · ' + label;
        showOverlay(msg);
        report(msg);
        if (interval && i < students.length - 1) await sleep(interval);
      }
      const doneMsg = state.stop
        ? '중단했어요. ' + filled + '명 입력' + (skipped ? ', ' + skipped + '명 건너뜀' : '') + '. NEIS에서 내용을 확인한 뒤 저장해 주세요.'
        : '끝났어요. ' + filled + '명 입력' + (skipped ? ', ' + skipped + '명 건너뜀' : '') + '. NEIS에서 내용을 확인한 뒤 저장해 주세요.';
      showOverlay(doneMsg);
      report(doneMsg, true);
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
      if (msg.type === 'neis-fill-start') {
        if (state.running) { sendResponse({ ok: false, error: '이미 입력 중이에요.' }); return; }
        /* 시작 가능 여부를 먼저 답하고, 입력은 비동기로 진행한다. */
        const fields = collectFields();
        if (fields.indexOf(document.activeElement) < 0) {
          sendResponse({ ok: false, error: '현재 클릭한 입력 칸을 찾지 못했어요. NEIS 첫 학생 평가결과 칸을 클릭한 뒤 다시 시작해 주세요.' });
          return;
        }
        sendResponse({ ok: true });
        fill(msg.students || [], msg.interval || 0, msg.overwrite || 'ask');
      }
    });
  }

  /* 테스트용 노출 */
  window.__neisFill = { collectFields, isTextField, setFieldValue, fill, state };
})();
