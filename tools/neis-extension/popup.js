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
  el('pick').disabled = students.length === 0;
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

/* 팝업을 열면 페이지 포커스가 팝업으로 옮겨가므로, 시작 칸은 팝업이 닫힌 뒤
   페이지 안에서 클릭해 고른다. 여기서는 문장과 설정을 페이지로 넘기고 닫는다. */
async function pick() {
  if (!students.length) return;
  const interval = Math.min(3000, Math.max(0, Number(el('interval').value) || 0));
  const overwrite = el('overwrite').value;
  el('progress').textContent = '페이지에서 입력 칸을 고를 수 있게 준비해요…';
  el('pick').disabled = true;
  try {
    const tab = await activeTab();
    if (!tab || tab.id == null) throw new Error('현재 탭을 찾을 수 없어요.');
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content.js'] });
    const res = await chrome.tabs.sendMessage(tab.id, {
      type: 'neis-fill-pick',
      students,
      interval,
      overwrite,
    });
    if (res && res.ok === false) throw new Error(res.error || '입력 칸 고르기를 시작하지 못했어요.');
    window.close();
  } catch (e) {
    el('progress').textContent = '시작하지 못했어요: ' + (e && e.message ? e.message : e) +
      '\nNEIS 화면을 연 탭에서 다시 눌러 주세요.';
    el('pick').disabled = students.length === 0;
  }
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
  el('pick').addEventListener('click', pick);
}

if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('DOMContentLoaded', init);
}
/* 테스트용 노출 */
if (typeof globalThis !== 'undefined') globalThis.__neisPopup = { parseText, unescapeCell };
