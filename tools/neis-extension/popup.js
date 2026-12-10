'use strict';
/* NEIS 자동 입력 확장 팝업.
   대시보드 "매크로용 파일 내려받기" 형식(UTF-8 BOM, # 안내 줄,
   번호/이름/수준/문장 탭 구분, 칸 안 탭·줄바꿈은 \t \n 이스케이프)을 읽거나,
   문장을 한 줄에 하나씩 직접 붙여넣어 목록을 만든다.
   문장은 확장 안에만 두고 외부로 보내지 않는다. */

function unescapeCell(v) {
  return String(v == null ? '' : v).replace(/\\(\\|t|r|n)/g, (m, c) =>
    c === '\\' ? '\\' : c === 't' ? '\t' : c === 'r' ? '\r' : '\n');
}

/* 텍스트를 학생 목록 [{no,name,level,text}]로 바꾼다.
   탭이 3개 이상인 줄은 매크로 파일 형식으로, 그 외 줄은 문장 한 줄로 본다. */
function parseText(raw) {
  const rows = [];
  const lines = String(raw || '').replace(/^﻿/, '').split(/\r\n|\r|\n/);
  for (const line of lines) {
    if (!line.trim() || line.startsWith('#')) continue;
    const cells = line.split('\t');
    if (cells.length >= 4) {
      const text = unescapeCell(cells.slice(3).join('\t')).trim();
      if (!text) continue;
      rows.push({
        no: unescapeCell(cells[0]).trim(),
        name: unescapeCell(cells[1]).trim(),
        level: unescapeCell(cells[2]).trim(),
        text,
      });
    } else {
      rows.push({ no: String(rows.length + 1), name: '', level: '', text: line.trim() });
    }
  }
  return rows;
}

let students = [];

function el(id) { return document.getElementById(id); }

function showList(sourceLabel) {
  const wrap = el('list-wrap'), list = el('list');
  el('start').disabled = students.length === 0;
  if (!students.length) {
    wrap.hidden = true;
    el('load-msg').textContent = '읽을 수 있는 문장이 없어요. 파일이나 붙여넣은 내용을 확인해 주세요.';
    return;
  }
  wrap.hidden = false;
  el('load-msg').textContent = sourceLabel + '에서 ' + students.length + '명의 문장을 불러왔어요. 순서를 확인해 주세요.';
  el('list-count').textContent = '학생 순서';
  list.textContent = '';
  for (const s of students) {
    const li = document.createElement('li');
    const who = document.createElement('span');
    who.className = 'who';
    who.textContent = (s.no ? s.no + '번' : '') + (s.name ? ' ' + s.name : '') + (s.level ? ' · ' + s.level : '') + ' ';
    const text = document.createElement('span');
    text.className = 'text';
    text.textContent = s.text.length > 80 ? s.text.slice(0, 80) + '…' : s.text;
    li.append(who, text);
    list.appendChild(li);
  }
}

async function activeTab() {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  return tabs && tabs[0];
}

async function start() {
  if (!students.length) return;
  const first = students[0];
  const ok = confirm(
    students.length + '명의 문장을 현재 클릭한 칸부터 순서대로 입력합니다.\n\n' +
    '첫 학생: ' + (first.no ? first.no + '번 ' : '') + (first.name || '') + '\n' +
    '첫 문장: ' + (first.text.length > 100 ? first.text.slice(0, 100) + '…' : first.text) + '\n\n' +
    'NEIS 첫 학생 평가결과 칸을 클릭했는지 확인한 뒤 시작해 주세요.');
  if (!ok) return;
  const interval = Math.min(3000, Math.max(0, Number(el('interval').value) || 0));
  const overwrite = el('overwrite').value;
  el('progress').textContent = '입력을 시작해요…';
  el('start').disabled = true;
  el('stop').disabled = false;
  try {
    const tab = await activeTab();
    if (!tab || tab.id == null) throw new Error('현재 탭을 찾을 수 없어요.');
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content.js'] });
    const res = await chrome.tabs.sendMessage(tab.id, {
      type: 'neis-fill-start',
      students,
      interval,
      overwrite,
    });
    if (res && res.ok === false) throw new Error(res.error || '입력을 시작하지 못했어요.');
  } catch (e) {
    el('progress').textContent = '시작하지 못했어요: ' + (e && e.message ? e.message : e) +
      '\nNEIS 화면을 연 탭에서, 첫 학생 평가결과 칸을 클릭한 뒤 다시 눌러 주세요.';
    el('start').disabled = students.length === 0;
    el('stop').disabled = true;
  }
}

async function stop() {
  try {
    const tab = await activeTab();
    if (tab && tab.id != null) await chrome.tabs.sendMessage(tab.id, { type: 'neis-fill-stop' });
  } catch (e) { /* 페이지 쪽 중단 버튼으로도 멈출 수 있다 */ }
  el('progress').textContent = '중단을 요청했어요.';
}

function init() {
  el('file').addEventListener('change', async (ev) => {
    const file = ev.target.files && ev.target.files[0];
    if (!file) return;
    students = parseText(await file.text());
    showList(file.name);
  });
  el('paste-apply').addEventListener('click', () => {
    students = parseText(el('paste').value);
    showList('붙여넣은 내용');
  });
  el('start').addEventListener('click', start);
  el('stop').addEventListener('click', stop);
  if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) {
    chrome.runtime.onMessage.addListener((msg) => {
      if (!msg || msg.type !== 'neis-fill-progress') return;
      el('progress').textContent = msg.text || '';
      if (msg.done) {
        el('start').disabled = students.length === 0;
        el('stop').disabled = true;
      }
    });
  }
}

if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('DOMContentLoaded', init);
}
/* 테스트용 노출 */
if (typeof globalThis !== 'undefined') globalThis.__neisPopup = { parseText, unescapeCell };
