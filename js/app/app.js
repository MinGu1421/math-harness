/* 5-1 수학 하네스 학생 앱 (content.js, config.js 다음에 로드) */
{
const KEY='mh51-v2';
const blank=()=>({cls:'',clsName:'',no:0,name:'',st:{},rv:{},wrong:[],tags:{},free:false,pin:'',q:[],ex:{}});
/* 선생님 미리보기: 교사 대시보드에서 ?preview=1 로 들어오면 모든 카드·시험·전시학습이 열리고, 기록은 저장·전송하지 않아요 */
let PREVIEW=false;try{PREVIEW=new URLSearchParams(location.search).get('preview')==='1'&&!!JSON.parse(sessionStorage.getItem('mh-dash')||'null')}catch(e){}
let S;if(!PREVIEW){try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}}
if(PREVIEW)S=Object.assign(blank(),{cls:'PREVIEW',clsName:'선생님 미리보기',no:0,name:'선생님',pin:'0000',free:true});
if(!S||!S.st)S=blank();
S.rv=S.rv||{};S.q=S.q||[];S.ex=S.ex||{};S.asks=S.asks||[];
const ss=id=>S.st[id]||(S.st[id]={tries:0,ok:false,helped:false,text:'',best:null,rounds:0,passed:false,fails:0});
const xs=id=>S.ex[id]||(S.ex[id]={tries:0,best:null,first:null,passed:false,needPr:false,weak:[],wsids:[]});
const rs=id=>S.rv[id]||(S.rv[id]={passed:false,rounds:0,best:null});
const save=()=>{if(PREVIEW)return;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* 설명 글 속 '| 가 | 나 |' 줄을 표로 (나머지 줄은 f로 바꿈) */
/* 분수 미리보기: 2/4 같은 분수와 (2×2)/(4×2)처럼 분자·분모에 식이 있는 분수를 세로 분수로 */
const FOP='(?:\\d+|\\([0-9×÷+−xX*\\s-]+\\))';
const opTxt=o=>o.replace(/^\(|\)$/g,'').replace(/[xX*]/g,'×').replace(/-/g,'−').replace(/\s+/g,'');
const frText=t=>t.replace(new RegExp(`(\\d+)(과|와) (${FOP})\\/(${FOP})`,'g'),(m,w,j,n,d)=>`${w}${fr(opTxt(n),opTxt(d))}`).replace(new RegExp(`(${FOP})\\/(${FOP})`,'g'),(m,n,d)=>fr(opTxt(n),opTxt(d)));
/* 설명 피드백: 무엇이 빠졌는지(확인 기준별 ✓/○)와 어떻게 고칠지(할 일)를 구체적으로 */
const ISSUE_MSG={wrong_math:'설명이나 계산 중에 틀린 곳이 있어요. 내가 쓴 식을 한 줄씩 다시 계산해 보세요.',wrong_example:'예시 계산이 맞는지 다시 확인해 보세요. 식과 답이 서로 맞아야 해요.',no_example:'직접 고른 수로 계산하는 숫자 예시를 하나 넣어 주세요.',off_topic:'이 차시 내용(개념 카드의 주제)에 맞게 다시 써 주세요.'};
const todoOf=x=>x[2]||(x===DIG?'직접 고른 수로 계산해 보는 숫자 예시를 한 줄 넣어 보세요.':`"${x[1].replace(/<[^>]+>/g,'')}" 이 물음에 대한 답을 내 말로 한 문장 더 써 보세요.`);
function explainFb(sid,text,ai){const s=SID[sid],r=checkExplain(sid,text),miss=r.miss||[];
  /* AI가 기준별 확인(checks)을 주면 그것을, 아니면 낱말 확인 결과를 써요. 숫자 예시 기준은 늘 낱말 확인 */
  const ideas=s.rub.filter(x=>x!==DIG),ac=ai&&Array.isArray(ai.checks)&&ai.checks.length===ideas.length?ai.checks:null;
  const items=s.rub.map(x=>({q:x[1],ok:x!==DIG&&ac?!!ac[ideas.indexOf(x)]:!miss.includes(x),todo:todoOf(x)}));
  return{lead:ai&&ai.question?ai.question:(miss[0]||[0,'설명에서 빠진 생각이 있어요.'])[1],fix:ai&&ai.fix||'',aiTodo:ai&&ai.todo||'',issue:ai&&!ai.fix&&ISSUE_MSG[ai.issue]||'',items}}
const fbHtml=fb=>{const todo=[...(fb.aiTodo?[esc(fb.aiTodo)]:[]),...fb.items.filter(i=>!i.ok).map(i=>i.todo)].slice(0,4);return `<div class="redpen"><b>선생님 질문:</b> ${esc(fb.lead)}${fb.fix?`<div style="margin-top:6px"><b>빠지거나 틀린 곳:</b> ${esc(fb.fix)}</div>`:''}${fb.issue?`<div style="margin-top:6px">${fb.issue}</div>`:''}
  ${todo.length?`<div style="margin-top:8px"><b>이렇게 고쳐 보세요</b><ol style="margin:4px 0 0;padding-left:1.4em">${todo.map(t=>`<li>${t}</li>`).join('')}</ol></div>`:''}
  <div style="margin-top:8px;font-size:.92em"><b>확인 기준</b> ${fb.items.map(i=>`<div>${i.ok?'✓':'○'} ${i.q}${i.ok?' <span class="muted">(설명에 있어요)</span>':''}</div>`).join('')}</div></div>`};
const isRow=l=>/^\s*\|.*\|\s*$/.test(l);
/* 공약수로 나누기(ㄴ 나눗셈) 줄: '2 ) 18 30' 줄들 + 바로 다음 '3 5'(남은 몫) 줄 */
const LADR=/^\s*(\d{1,4})\s*\)\s*(\d{1,6}(?:\s+\d{1,6}){1,2})\s*$/,LADE=/^\s*(\d{1,6}(?:\s+\d{1,6}){1,2})\s*$/;
const ladHtml=(rows,last)=>{const b='2px solid currentColor',nc=(rows[0]||[])[1]?.length||2;return `<table class="lad" style="border-collapse:collapse;margin:4px 0">${rows.map(([d,v])=>`<tr><td style="padding:2px 6px;text-align:right">${d}</td>${v.map((x,i)=>`<td style="padding:2px 12px;text-align:center;border-bottom:${b}${i===0?';border-left:'+b:''}">${x}</td>`).join('')}</tr>`).join('')}${last?`<tr><td></td>${last.slice(0,nc).map(x=>`<td style="padding:2px 12px;text-align:center">${x}</td>`).join('')}</tr>`:''}</table>`};
const txtTable=(t,f)=>{const out=[];let buf=[],lad=[];const flush=()=>{if(buf.length){out.push('<table class="tb">'+buf.map(r=>'<tr>'+r.map(c=>`<td>${f(c.trim())}</td>`).join('')+'</tr>').join('')+'</table>');buf=[]}};
  const flushL=last=>{if(lad.length){out.push(ladHtml(lad,last));lad=[]}};
  for(const l of String(t).split('\n')){const m=l.match(LADR);if(m){flush();lad.push([m[1],m[2].trim().split(/\s+/)]);continue}
    if(lad.length){const e=l.match(LADE);if(e&&e[1].trim().split(/\s+/).length===lad[0][1].length){flushL(e[1].trim().split(/\s+/));continue}flushL(null)}
    if(isRow(l))buf.push(l.trim().slice(1,-1).split('|'));else{flush();out.push(f(l))}}
  flush();flushL(null);return out.join('<br>').replace(/<br>(<table)/g,'$1').replace(/(<\/table>)<br>/g,'$1')};
const plain=h=>String(h).replace(/<span class="fr"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g,'($1/$2)').replace(/<table[\s\S]*?<\/table>/g,'[표]').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().slice(0,160);

/* ---------- 서버 ---------- */
const api=async(fn,body)=>{const r=await fetch(`${MH_CFG.url}/rest/v1/rpc/${fn}`,{method:'POST',headers:{'Content-Type':'application/json',apikey:MH_CFG.key,Authorization:'Bearer '+MH_CFG.key},body:JSON.stringify(body)});if(!r.ok){let m='';try{m=(await r.json()).message}catch(e){}throw new Error(m||('HTTP '+r.status))}const t=await r.text();return t?JSON.parse(t):null};
let flushing=false;
// 우리반 마을 포인트: mh_submit2가 끝난 뒤에만 부르고, 실패해도 진행을 막지 않아요(포인트 계산은 서버가 해요)
const AWARD_KINDS=['quiz','review','exam'];
function award(w,e){if(!w||!w.cls||!w.no||!w.pin)return;try{api('cv_harness_award',{p_class:w.cls,p_no:w.no,p_pin:w.pin,p_kind:e.kind,p_stage:e.stage}).then(r=>{const n=+(r&&r.awarded)||0;if(n>0)pointToast(n)}).catch(x=>console.warn('cv_harness_award',x&&x.message))}catch(x){console.warn('cv_harness_award',x)}}
function pointToast(n){try{const d=document.createElement('div');d.className='ptoast';d.setAttribute('role','status');d.textContent='+'+n+'P 받았어요';d.style.cssText='position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:9999;padding:8px 18px;border-radius:999px;background:var(--pk);color:var(--ink);font-weight:700;font-size:18px;box-shadow:0 3px 0 var(--pksh);transition:opacity .4s;pointer-events:none';document.body.appendChild(d);setTimeout(()=>{d.style.opacity='0'},1800);setTimeout(()=>d.remove(),2300)}catch(x){}}
async function flush(){if(PREVIEW||flushing||!S.q.length||!S.cls)return;flushing=true;
  try{while(S.q.length){const e=S.q[0],w=e.who||{cls:S.cls,no:S.no,pin:S.pin,name:S.name};await api('mh_submit2',{p_class:w.cls,p_no:w.no,p_pin:w.pin,p_name:w.name,p_kind:e.kind,p_stage:e.stage,p_score:e.score,p_total:e.total,p_passed:e.passed,p_detail:e.detail});if(e.passed===true&&AWARD_KINDS.includes(e.kind))award(w,e);S.q.shift();S.pinBad=false;save()}}
  catch(e){if(/wrong pin/.test(e.message)){S.pinBad=true;save()}}finally{flushing=false;syncBadge()}}
function send(kind,stage,score,total,passed,detail){if(PREVIEW)return;S.q.push({who:{cls:S.cls,no:S.no,pin:S.pin,name:S.name},kind,stage,score:score??null,total:total??null,passed:passed??null,detail:detail||{}});if(S.q.length>300)S.q=S.q.slice(-300);save();flush()}
function syncBadge(){const el=document.getElementById('sync');if(!el)return;el.className='sync'+(S.q.length?' warn':'');el.textContent=S.pinBad&&S.q.length?'비밀번호가 바뀌었어요. 이름 옆 "바꾸기"를 눌러 다시 들어와 주세요.':S.q.length?`선생님께 보낼 기록 ${S.q.length}건 대기 중 (인터넷이 연결되면 자동 전송)`:'기록이 선생님께 저장됐어요'}
setInterval(flush,30000);window.addEventListener('online',flush);

/* ---------- 잠금 ---------- */
const unitDone=u=>byUnit(u).every(s=>ss(s.id).passed);
const unitOpen=u=>S.free||UID[u].need.every(unitDone);
function stageOpen(sid){if(S.free)return true;if(S.back&&S.back.list.includes(sid))return true;const s=SID[sid];if(!unitOpen(s.u))return false;const list=byUnit(s.u),i=list.indexOf(s);return i===0||ss(list[i-1].id).passed}
function lockReason(sid){const s=SID[sid];const miss=UID[s.u].need.filter(u=>!unitDone(u));if(miss.length)return `먼저 "${miss.map(u=>UID[u].t).join('", "')}" 단원을 끝내야 열려요.`;const list=byUnit(s.u),i=list.indexOf(s);return `먼저 "${list[i-1].t}" 단계를 통과해야 열려요.`}
const examOpen=x=>S.free||x.units.every(unitDone);
const needsReview=sid=>!backOf(sid)&&ss(sid).fails>=2;
const BACK_AT=3; /* 6학년: 첫 시도 + 변형 문제 2번까지 통과 못 하면(3번 연속) 계열을 따라 돌아가요 */
/* 계열 되돌아가기 (6학년 → 5학년 등): BACK은 js/content/c17.js */
const backOf=sid=>(typeof BACK!=='undefined'&&BACK[sid])||null;
const backNext=()=>S.back&&S.back.list.find(id=>!S.back.done.includes(id));
const backLbl=id=>{const s=SID[id],u=UID[s.u];return `${u.sem} ${u.t} · ${s.t}`};
const wantBack=sid=>!!backOf(sid)&&ss(sid).fails>=BACK_AT;
function startBack(from){const list=backOf(from);S.back={from,list:list.slice(),done:[]};save();
  send('route',from,null,null,null,{rv:'s:'+list[0],back:list});V={view:'learn',sid:list[0]};render()}
function backBanner(){if(!S.back||!SID[V.sid]||!S.back.list.includes(V.sid)||V.rid)return'';const i=S.back.list.indexOf(V.sid)+1,n=S.back.list.length;
  return `<div class="bridge"><b>계열을 따라 돌아왔어요 (${i}/${n})</b><br>"${esc(SID[S.back.from].t)}"의 바탕인 <b>${esc(backLbl(V.sid))}</b>을(를) 다시 배우고 있어요. 통과하면 ${i<n?'다음 바탕 차시로':`<b>${esc(UID[SID[S.back.from].u].sem)} ${esc(SID[S.back.from].t)}</b>(으)로`} 돌아가요.</div>`}
const curSem=()=>S.sem||'5-1';
const nextStage=()=>stOfSem(curSem()).find(s=>stageOpen(s.id)&&!ss(s.id).passed);
const LOCK='<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M5 7V5a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';

const app=document.getElementById('app');
let me=false;try{me=sessionStorage.getItem('mh-me')===S.cls+'/'+S.no}catch(e){}
let V={view:PREVIEW?'gradePick':!S.cls||!S.pin?'start':me?'home':'confirm'};
const grOf=sem=>sem.split('-')[0];
const semsOfGr=g=>SEMS.filter(x=>grOf(x.id)===String(g));
const unitsOfSem=sem=>[...new Set(stOfSem(sem).map(s=>s.u))];
const GRSOON=(typeof GRADE_SOON!=='undefined'?GRADE_SOON:{});
const back=()=>`<button class="ghost" id="home">← 학습 지도로</button>`;
const bindBack=()=>{const b=document.getElementById('home');if(b)b.onclick=()=>{V={view:'home'};render()}};
const stepPills=cur=>`<div class="steps">${['개념','내 말로 설명','변형 문제','결과'].map((t,i)=>`<span class="${i===cur?'on':i<cur?'done':''}">${t}</span>`).join('')}</div>`;
const crumb=sid=>{const s=SID[sid],u=UID[s.u];return `<p class="muted" style="margin:0">${u.sem} · ${u.no} ${u.t} · ${s.c}</p>`};
const rvLabel=r=>`${r.gr} ${r.un} · ${r.t}`;

function confirm(){
  app.innerHTML=`<div class="login sheet"><h1 style="font-size:30px">${S.no}번 ${esc(S.name)} 맞나요?</h1><p class="muted">${esc(S.clsName||S.cls)}</p><div class="row"><button id="yes">네, 저예요</button><button class="ghost" id="no">아니에요</button></div></div>`;
  document.getElementById('yes').onclick=()=>{try{sessionStorage.setItem('mh-me',S.cls+'/'+S.no)}catch(e){}V={view:'home'};render()};
  document.getElementById('no').onclick=()=>{V={view:'login',other:true};render()};
}

function start(){
  const open=[1,2,3,4,5,6].filter(g=>semsOfGr(g).length).map(g=>`${g}학년 ${semsOfGr(g).map(x=>x.id.split('-')[1]).join('·')}학기`).join(', ');
  app.innerHTML=`<div class="pick"><header class="pick-h center"><span class="muted">홍산초등학교 · 수학 공부 하네스</span>
  <h1 class="pick-t">내 말로 설명하고, <span class="hl">직접 풀어 보는</span> 수학</h1><p class="muted" style="margin:0;font-size:18px">누가 들어왔나요? 하나를 골라 주세요.</p></header>
  <div class="pgrid two"><button class="pcard role" id="stu"><span class="ico red"><svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1z"/><path d="M14.5 6.5l3 3"/></svg></span>
  <span class="pname">학생</span><span class="pdesc">내 학년을 골라 개념을 설명하고<br>변형 문제를 풀어요.</span><span class="pgo">학년 고르기 →</span></button>
  <a class="pcard role" href="dashboard.html" id="tch2"><span class="ico blue"><svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/></svg></span>
  <span class="pname">선생님</span><span class="pdesc">교사 대시보드에서 반 학생들의 진도,<br>설명, 시험 결과, 질문을 봐요.</span><span class="pgo bluego">대시보드로 가기 →</span></a></div>
  <p class="muted center" style="margin:0">지금 공부할 수 있는 학년: <b style="color:var(--ok)">${open}</b></p></div>`;
  document.getElementById('stu').onclick=()=>{V={view:'gradePick'};render()};
}
function gradePick(){
  const inn=!!(S.cls&&S.pin);
  const NOTE={1:'아직 준비 중이에요',2:'아직 준비 중이에요',3:'6학년 다음에 만들 예정이에요',4:'6학년 다음에 만들 예정이에요',5:'준비 중이에요',6:'1학기 · 2학기 구성 중이에요',...GRSOON};
  app.innerHTML=`<div class="pick"><div class="pbar"><button class="ghost pill" id="bk">${inn?'← 학습 지도로':'← 처음으로'}</button><span class="muted">학생 · 1/2 단계</span></div>
  <header class="pick-h"><h1 class="pick-t sm">몇 학년인가요?</h1><p class="muted" style="margin:0;font-size:18px">열려 있는 학년을 골라요. 다른 학년은 차례대로 만들고 있어요.</p></header>
  <div class="pgrid three">${[1,2,3,4,5,6].map(g=>{const L=semsOfGr(g);if(!L.length)return `<div class="pcard gcard off" aria-disabled="true"><span class="gname">${g}학년</span><span>${NOTE[g]}</span><span class="tag">${g>=3&&g<=4?'다음 차례':'준비 중'}</span></div>`;
    const n=L.reduce((a,x)=>a+stOfSem(x.id).length,0),u=L.reduce((a,x)=>a+unitsOfSem(x.id).length,0),part=g==6&&L.length<2;
    return `<button class="pcard gcard ${part?'part':'on'}" data-g="${g}"><span class="gname">${g}학년</span><span class="muted">${L.map(x=>x.id.split('-')[1]+'학기').join(' · ')} ${u}단원 ${n}차시</span><span class="tag ${part?'warn':'ok'}">${part?'새로 열려요 · 일부부터':'공부할 수 있어요'} →</span></button>`}).join('')}</div>
  <p class="muted" style="margin:0">막히면 아래 학년 내용(전시학습)으로 자동으로 이어져요.</p></div>`;
  document.getElementById('bk').onclick=()=>{V={view:inn?'home':'start'};render()};
  app.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{V={view:'semPick',g:b.dataset.g};render()});
}
function semPick(){
  const inn=!!(S.cls&&S.pin),g=V.g,L=semsOfGr(g);
  app.innerHTML=`<div class="pick"><div class="pbar"><button class="ghost pill" id="bk">← 학년 다시 고르기</button><span class="muted">학생 · 2/2 단계</span></div>
  <header class="pick-h"><h1 class="pick-t sm">${g}학년 · 어느 학기를 공부할까요?</h1><p class="muted" style="margin:0;font-size:18px">${inn?'고르면 바로 그 학기 학습 지도로 가요.':'학기는 따로 열려요. 고른 다음 학급 코드와 번호로 들어가요.'}</p></header>
  <div class="pgrid two">${L.map(x=>{const us=unitsOfSem(x.id),xn=(typeof examsOf==='function'?examsOf(x.id).length:0);
    return `<button class="pcard scard" data-sem="${x.id}"><span class="srow"><span class="gname">${x.id.split('-')[1]}학기</span><span class="muted">${us.length}단원 · ${stOfSem(x.id).length}차시${xn?` · 종합 시험 ${xn}개`:''}</span></span>
    <ol>${us.map(u=>`<li>${esc(UID[u].t)}</li>`).join('')}</ol><span class="pgo">${x.id.split('-')[1]}학기 시작 →</span></button>`}).join('')}</div>
  <p class="muted" style="margin:0">이미 공부하던 학생은 다음부터 이 화면을 건너뛰고 하던 학기로 바로 이어져요.</p></div>`;
  document.getElementById('bk').onclick=()=>{V={view:'gradePick'};render()};
  app.querySelectorAll('[data-sem]').forEach(b=>b.onclick=()=>{const sem=b.dataset.sem;if(inn){S.sem=sem;save();V={view:'home'}}else V={view:'login',sem};render()});
}
function render(){updateAsk&&setTimeout(updateAsk,0);({start,gradePick,semPick,confirm,login,home,learn,explain,quiz,result,notes,teacher,rlearn,xintro,xresult,myasks,backi})[V.view]();
  if(PREVIEW)app.insertAdjacentHTML('afterbegin',`<div class="bridge"><b>선생님 미리보기</b> · 모든 카드·시험·전시학습이 열려 있고, 푼 기록은 저장되지 않아요. <a href="dashboard.html">← 교사 대시보드로</a></div>`);
  if(['learn','explain','quiz','result'].includes(V.view)&&!V.review){const bb=backBanner(),nw=app.querySelector('.narrow');if(bb&&nw)nw.insertAdjacentHTML('afterbegin',bb)}try{window.scrollTo(0,0)}catch(e){}}

function login(){
  const keep=!V.other,want=V.sem,wl=want?`${grOf(want)}학년 ${want.split('-')[1]}학기`:'';
  app.innerHTML=`<div class="login sheet"><div class="row" style="margin:0 0 10px"><button class="ghost pill" id="bk" type="button">← 처음으로</button></div><h1 style="font-size:32px">${wl?wl+' ':''}수학 공부 하네스</h1><p class="muted">선생님이 알려 준 학급 코드와 내 번호를 넣어요.</p>
  <form id="f"><label for="lc">학급 코드</label><input id="lc" autocomplete="off" placeholder="예: HONGSAN5" value="${esc(S.cls)}" style="text-transform:uppercase">
  <label for="ln">번호</label><input id="ln" inputmode="numeric" placeholder="예: 7" value="${keep&&S.no?S.no:''}">
  <label for="lm">이름 (또는 별명)</label><input id="lm" maxlength="12" placeholder="예: 김하늘" value="${keep?esc(S.name):''}">
  <label for="lp">내 비밀번호 (숫자 4자리)</label><input id="lp" type="password" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="처음이면 지금 정해요">
  <p class="muted" style="margin:6px 0 0">처음 들어올 때 넣은 4자리가 내 비밀번호가 돼요. 잊어버리면 선생님께 말해요.</p>
  <div class="err" id="er"></div><div class="row"><button id="go" type="submit">시작하기</button></div></form></div>`;
  document.getElementById('bk').onclick=()=>{V={view:'start'};render()};
  document.getElementById('lp').oninput=e=>{e.target.value=e.target.value.replace(/\D/g,'').slice(0,4)};
  document.getElementById('f').onsubmit=async e=>{e.preventDefault();const $=id=>document.getElementById(id),er=$('er');
    const cls=$('lc').value.trim().toUpperCase(),no=+$('ln').value,name=$('lm').value.trim(),pin=$('lp').value;
    if(!/^[A-Z0-9]{4,12}$/.test(cls)){er.textContent='학급 코드를 확인해 주세요.';return}
    if(!(no>=1&&no<=60)){er.textContent='번호는 1~60 사이 숫자로 써 주세요.';return}
    if(!name){er.textContent='이름(또는 별명)을 써 주세요.';return}
    if(!/^\d{4}$/.test(pin)){er.textContent='비밀번호는 숫자 4자리로 써 주세요.';return}
    $('go').disabled=true;er.textContent='확인하는 중…';
    try{const r=await api('cv_student_login',{p_class:cls,p_no:no,p_name:name,p_pin:pin});if(r&&r.ok===false){let m=r.error||'wrong pin';if(m==='wrong pin'){try{if(!(await api('mh_check_class',{p_class:cls})))m='unknown class'}catch(_){}}throw new Error(m)}
      if(S.cls&&(S.cls!==cls||S.no!==no)){const q=S.q;S=blank();S.q=q}
      S.cls=cls;if(want)S.sem=want;S.clsName=r.class_name||'';S.no=no;S.name=name;S.pin=pin;S.pinBad=false;
      S.q.forEach(x=>{if(x.who&&x.who.cls===cls&&x.who.no===no)x.who.pin=pin});
      (r.passed||[]).forEach(id=>{if(SID[id]){ss(id).passed=true;ss(id).ok=true}if(RID[id])rs(id).passed=true;if(XID[id]){xs(id).passed=true;xs(id).needPr=false}});
      Object.entries(r.exams||{}).forEach(([id,v])=>{if(!XID[id])return;const x=xs(id);x.tries=Math.max(x.tries,v.tries||0);x.best=Math.max(x.best||0,v.best||0);if(x.first==null)x.first=v.first});save();
      try{sessionStorage.setItem('mh-me',cls+'/'+no)}catch(_){}
      V={view:'home',first:r.first};render();flush();
    }catch(err){const m=err.message||'';$('go').disabled=false;
      er.textContent=/login locked/.test(m)?'여러 번 틀려서 10분 동안 잠겼어요. 잠시 뒤에 다시 해 봐요.':/wrong pin/.test(m)?'비밀번호가 달라요. 잊어버렸으면 선생님께 말해요.':/unknown class/.test(m)?'없는 학급 코드예요. 선생님께 다시 물어봐요.':'서버에 연결할 수 없어요. 인터넷 연결을 확인해 주세요.'}};
}
/* 캐릭터 말풍선: who='minji'|'junho', cls='good'|'redpen' */
const CH_IMG={minji:'media/char/minji.webp',junho:'media/char/junho.webp'};
function say(who,html,cls){return `<div class="says ${who==='junho'?'rev':''}"><img class="av" src="${CH_IMG[who]}" alt="" width="56" height="56"><div class="${cls||'bubl'}">${html}</div></div>`}
function home(){
  const sem=curSem(),SS=stOfSem(sem),total=SS.length,done=SS.filter(s=>ss(s.id).passed).length,nx=nextStage(),SEM=SEMS.find(x=>x.id===sem);
  const stuck=nx&&needsReview(nx.id)?RID[RVMAP[nx.id]]:null,stuck6=nx&&!(S.back&&S.back.from===nx.id)&&wantBack(nx.id);
  const allUnits=SEM.tiers.flatMap(T=>T.u);
  app.innerHTML=`<div class="ig-top"><h1 class="ig-logo">${grOf(sem)}학년 수학 <span class="ig-grad">마을</span></h1><span class="ig-chip">${done}/${total} 통과</span></div>
  <div class="ig-profile"><span class="ig-ring"><img src="${CH_IMG.minji}" alt="" width="56" height="56"></span><div class="ig-who"><b>${esc(S.name)}</b><span>${esc(S.clsName||S.cls)} · ${S.no}번</span></div><button class="ghost ig-out" id="out">${PREVIEW?'대시보드로':'바꾸기'}</button></div>
  ${say('minji',done?`오늘도 한 걸음 가 볼까?`:`안녕! 같이 시작해 보자.`,'bubl')}
  <div class="ig-hero"><div class="ig-hero-t">${SEM.t} 내 진행</div><div class="ig-hero-n">${done}<small> / ${total} 단계 통과</small></div>
  <div class="meter ig-meter"><i style="width:${done/total*100}%"></i></div>
  <div id="sync" class="sync ig-sync"></div>
  ${S.free?'<div class="ig-hero-s">선생님이 잠금을 풀었어요</div>':''}
  ${nx?(stuck6?`<div class="row"><button class="ig-cta" id="bk6">계열 따라 돌아가기: ${esc(backLbl(backOf(nx.id)[0]))}</button></div>`:stuck?`<div class="row"><button class="ig-cta" id="rvgo">전시학습: ${esc(stuck.gr+' '+stuck.t)}</button></div>`:`<div class="row"><button class="ig-cta" id="nx">이어서 공부하기: ${esc(nx.t)}</button></div>`):'<p class="ig-hero-s"><b>모든 단계를 통과했어요!</b></p>'}</div>
  <p class="ig-guide">개념 → 내 말로 설명 → 변형 문제. 앞 단계를 통과해야 다음 단계가 열려요. 계속 어려우면 예전에 배운 내용(전시학습이나 앞 학년 차시)으로 돌아가 다리를 놓아 줘요.</p>
  ${S.back&&backNext()?`<div class="bridge"><b>계열 되돌아가기 중</b> · "${esc(SID[S.back.from].t)}"을(를) 위해 <b>${esc(backLbl(backNext()))}</b>을(를) 다시 배우는 중이에요 (${S.back.done.length}/${S.back.list.length}). <button id="bkgo" style="margin-left:6px;min-height:36px">이어서 하기</button></div>`:''}
  <div id="toast"></div>
  <div class="ig-stories" role="tablist" aria-label="학기와 단원">${semsOfGr(grOf(sem)).map(x=>`<button role="tab" aria-selected="${x.id===sem}" class="ig-story ${x.id===sem?'on':''}" data-sem="${x.id}"><span class="ig-ring sm"><span class="ig-ring-in">${x.t.replace(/.*?(\d)학기/,'$1')}</span></span><span class="ig-story-t">${x.t}<small>${stOfSem(x.id).filter(t=>ss(t.id).passed).length}/${stOfSem(x.id).length}</small></span></button>`).join('')}${allUnits.map(uid=>{const u=UID[uid],list=byUnit(uid),dn=list.filter(s=>ss(s.id).passed).length;return `<button class="ig-story" data-goto="unit-${uid}" aria-label="${esc(u.t)} 단원으로 이동"><span class="ig-ring sm ${dn===list.length?'done':unitOpen(uid)?'':'muted'}"><span class="ig-ring-in">${u.no}</span></span><span class="ig-story-t">${esc(u.t)}<small>${dn}/${list.length}</small></span></button>`}).join('')}<button class="ig-story" id="gchg"><span class="ig-ring sm muted"><span class="ig-ring-in">⇄</span></span><span class="ig-story-t">학년 바꾸기</span></button></div>
  ${SEM.tiers.map(T=>`<section class="tier"><header><b>${T.t}</b><span>${T.s}</span></header><div class="units">${T.u.map(uid=>{const u=UID[uid],list=byUnit(uid),dn=list.filter(s=>ss(s.id).passed).length,open=unitOpen(uid),full=dn===list.length;
    return `<div class="unit ig-post ${open?'':'lock'} ${full?'done':''}" id="unit-${uid}"><div class="ig-post-head g${allUnits.indexOf(uid)%4}"><span class="ig-ring sm on-dark"><span class="ig-ring-in">${full?'✓':u.no}</span></span><div class="ig-post-tt"><h3>${u.no} ${u.t}</h3><span>${dn}/${list.length} 차시 통과</span></div>${full?'<span class="ig-stamp">완료</span>':''}</div><div class="ig-post-body">
    ${u.need.length?`<div class="need ${u.need.every(unitDone)?'okk':''}">${u.need.every(unitDone)?'✓ ':''}먼저: ${u.need.map(n=>UID[n].t).join(', ')}</div>`:'<div class="need okk">바로 시작</div>'}
    ${u.base?`<div class="muted" style="font-size:13px;margin:-4px 0 6px">바탕: ${u.base.map(b=>esc(UID[b].sem+' '+UID[b].t)).join(', ')}</div>`:''}
    <div class="meter"><i style="width:${dn/list.length*100}%"></i></div><div class="chips">${list.map((s,i)=>{const st=ss(s.id),op=stageOpen(s.id),cls=st.passed?'pass':op?'open':'locked';return `<button class="chip ${cls} ${nx&&nx.id===s.id?'next':''}" data-s="${s.id}" aria-label="${esc(s.t)} ${st.passed?'통과':op?'열림':'잠김'}"><i>${st.passed?'✓':i+1}</i><span style="flex:1">${s.t}${!st.passed&&needsReview(s.id)?'<span class="rvtag">전시학습</span>':!st.passed&&wantBack(s.id)?'<span class="rvtag">앞 학년으로</span>':''}</span>${op?(st.best!==null?`<small class="muted">${st.best}/5</small>`:''):LOCK}</button>`}).join('')}</div></div></div>`}).join('')}</div></section>`).join('')}
  ${examSec(sem)}
  <div class="row" style="margin-top:22px"><button class="ghost" id="notes">오답노트 (${wOpen().length})</button>${PREVIEW?'':'<button class="ghost" id="myq">내 질문 기록</button>'}<button class="ghost" id="tch">선생님 잠금 설정</button></div>
  <p class="muted">단원·차시 구성은 아이스크림 1~6학년 수학 차시 목록을 따랐고, 개념 설명과 문제는 이 프로그램이 새로 만든 것이에요.</p>`;
  syncBadge();
  app.querySelectorAll('[data-sem]').forEach(b=>b.onclick=()=>{S.sem=b.dataset.sem;save();render()});
  app.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>{const el=document.getElementById(b.dataset.goto);if(el)el.scrollIntoView({behavior:'smooth',block:'start'})});
  document.getElementById('out').onclick=()=>{if(PREVIEW){location.href='dashboard.html';return}V={view:'login',sem:S.sem};render()};
  document.getElementById('gchg').onclick=()=>{V={view:'gradePick'};render()};
  {const b6=document.getElementById('bk6');if(b6)b6.onclick=()=>{V={view:'backi',from:nx.id};render()}}
  {const bg=document.getElementById('bkgo');if(bg)bg.onclick=()=>{V={view:'learn',sid:backNext()};render()}}
  app.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const sid=b.dataset.s;if(!stageOpen(sid)){document.getElementById('toast').innerHTML=`<div class="toast">${LOCK} ${esc(lockReason(sid))}</div>`;try{document.getElementById('toast').scrollIntoView({block:'center'})}catch(e){}return}
    if(!ss(sid).passed&&S.back&&S.back.from===sid&&backNext()){V={view:'learn',sid:backNext()};render();return}
    if(!ss(sid).passed&&wantBack(sid)){V={view:'backi',from:sid};render();return}
    if(!ss(sid).passed&&needsReview(sid)){V={view:'rlearn',rid:RVMAP[sid],from:sid};render();return}V={view:'learn',sid};render()});
  const on=(id,f)=>{const b=document.getElementById(id);if(b)b.onclick=f};
  on('nx',()=>{V={view:'learn',sid:nx.id};render()});
  on('rvgo',()=>{V={view:'rlearn',rid:RVMAP[nx.id],from:nx.id};render()});
  on('notes',()=>{V={view:'notes'};render()});
  on('myq',()=>{V={view:'myasks'};render()});
  on('tch',()=>{V={view:'teacher'};render()});
  if(PREVIEW){const rvl=RV.map(r=>({r,from:Object.keys(RVMAP).find(k=>RVMAP[k]===r.id)})).filter(x=>x.from);
    app.insertAdjacentHTML('beforeend',`<section class="sheet"><h2>전시학습 카드 모아보기 <span class="muted">(미리보기)</span></h2><div class="chips">${rvl.map((x,i)=>`<button class="chip open" data-pv="${i}"><i>${i+1}</i>${esc(x.r.gr+' '+x.r.un+' · '+x.r.t)}</button>`).join('')}</div></section>`);
    app.querySelectorAll('[data-pv]').forEach(b=>b.onclick=()=>{const x=rvl[b.dataset.pv];V={view:'rlearn',rid:x.r.id,from:x.from};render()})}
  app.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{const x=XID[b.dataset.x];if(!examOpen(x)){document.getElementById('toast').innerHTML=`<div class="toast">${LOCK} 먼저 ${esc(x.units.filter(u=>!unitDone(u)).map(u=>UID[u].t).join(', '))} 단원을 끝내야 열려요.</div>`;return}V={view:'xintro',xid:x.id};render()});
}
/* 개념 소개 장면: 이전·다음 버튼으로 한 장씩 넘겨요 (차시 내용에 slides:[이미지 주소…]가 있을 때만) */
function slideBox(L){if(!Array.isArray(L)||!L.length)return'';const N=L.length;
  return `<div class="lslides" data-n="${N}" data-i="0"><div class="lsimg">${L.map((u,i)=>`<img src="${esc(u)}" alt="개념 소개 ${i+1}/${N}장" ${i?'hidden loading="lazy"':''}>`).join('')}</div>
  <div class="dgnav"><button type="button" class="ghost" data-lsp disabled>◀ 이전</button><span class="dgdots">${L.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</span><button type="button" data-lsn>다음 ▶</button><span class="muted lsno">1 / ${N}</span></div></div>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-lsn],[data-lsp]');if(!b)return;const w=b.closest('.lslides');if(!w)return;
  const N=+w.dataset.n;let i=+w.dataset.i;i=b.hasAttribute('data-lsp')?Math.max(0,i-1):(i>=N-1?0:i+1);w.dataset.i=i;
  w.querySelectorAll('.lsimg img').forEach((im,k)=>im.hidden=k!==i);w.querySelectorAll('.dgdots i').forEach((d,k)=>d.className=k===i?'on':k<i?'done':'');
  w.querySelector('[data-lsp]').disabled=!i;w.querySelector('[data-lsn]').textContent=i<N-1?'다음 ▶':'↺ 처음부터';w.querySelector('.lsno').textContent=`${i+1} / ${N}`});
/* 단계로 나누어 풀기 (내용은 js/content/c29.js의 STEPS) */
const stepsOf=sid=>typeof STEPS==='undefined'?null:STEPS[sid];
const stepRow=(x,i)=>`<li><b>${i+1}. ${x[0]}</b><div class="stp-ex">${x[1]}</div><div class="stp-no"><b>자주 하는 실수</b> ${x[2]}</div></li>`;
/* 개념 화면: 단계를 하나씩 펼쳐요. 지난번에 막힌 단계가 있으면 먼저 알려 줘요 */
function stepBox(sid){const g=stepsOf(sid);if(!g)return'';const k=ss(sid).stuck,on=Number.isInteger(k)&&g.s[k]&&!ss(sid).passed;
  return `<section class="stp" id="stp"><h3>한 단계씩 풀어 보기</h3><div class="stp-q">${g.q}</div>${on?`<p class="stp-last">지난번에 <b>${k+1}단계(${g.s[k][0]})</b>에서 막혔어요. 그 단계를 잘 살펴보세요.</p>`:''}<ol id="stpl"></ol><button class="ghost" id="stpn">1단계 보기</button></section>`}
function bindSteps(sid){const g=stepsOf(sid),b=document.getElementById('stpn');if(!g||!b)return;let n=0;b.onclick=()=>{document.getElementById('stpl').insertAdjacentHTML('beforeend',stepRow(g.s[n],n));n++;if(n>=g.s.length)b.remove();else b.textContent=`${n+1}단계 보기`}}
/* 결과 화면: 막힌 단계를 스스로 골라요. 고른 단계는 이 기기에만 남겨요 */
const stuckBox=sid=>{const g=stepsOf(sid);return g?`<section class="stp"><h3>어느 단계에서 막혔나요?</h3><p class="muted" style="margin:0 0 8px">틀린 문제를 떠올리며 하나를 골라 보세요.</p><div class="stp-pick">${g.s.map((x,i)=>`<button class="ghost" data-stp="${i}" aria-pressed="false">${i+1}. ${x[0]}</button>`).join('')}</div><div id="stpv" aria-live="polite"></div></section>`:''};
function bindStuck(sid){const g=stepsOf(sid);if(!g)return;app.querySelectorAll('[data-stp]').forEach(b=>b.onclick=()=>{const i=+b.dataset.stp;ss(sid).stuck=i;save();app.querySelectorAll('[data-stp]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  document.getElementById('stpv').innerHTML=`<div class="stp-q">${g.q}</div><ol start="${i+1}">${stepRow(g.s[i],i)}</ol>`})}
function learn(){
  const s=SID[V.sid];
  app.innerHTML=`<div class="narrow">${back()}${stepPills(0)}<div class="sheet">${crumb(V.sid)}<h2>${s.t}</h2>${s.slides?slideBox(s.slides):''}${s.card}${stepBox(V.sid)}
  <div class="star"><b>★ 선생님 강조</b><br>${s.star}</div>
  <p class="muted">이제 이 내용을 보지 않고, 친구에게 가르쳐 주듯 내 말로 설명해 볼 거예요.</p>
  <div class="row"><button id="go">내 말로 설명하러 가기</button></div></div></div>`;
  bindBack();bindSteps(V.sid);document.getElementById('go').onclick=()=>{V.view='explain';V.miss=null;V.fb=null;render()};
}
// 통과하면 선생님 질문 상자가 스르륵 접히며 사라지고, 그 자리에 통과 상자가 나타나요
function passSwap(box,html,done){const RM=(()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(_){return false}})();
  const put=()=>{box.innerHTML=html;done&&done();if(RM||!box.animate){box.style.cssText='';return}
    const h=box.scrollHeight;box.animate([{opacity:0,height:'0px',transform:'scale(.96)'},{opacity:1,height:h+'px',transform:'scale(1)'}],{duration:550,easing:'cubic-bezier(.2,.8,.3,1)'}).onfinish=()=>{box.style.cssText=''};
    try{box.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(_){}};
  if(RM||!box.animate||!box.firstElementChild){put();return}
  box.style.overflow='hidden';const h=box.offsetHeight;
  box.animate([{opacity:1,height:h+'px',transform:'translateY(0)'},{opacity:0,height:'0px',transform:'translateY(-10px)'}],{duration:500,easing:'ease-in',fill:'forwards'}).onfinish=()=>{box.style.overflow='hidden';put()}}
function explain(){
  const s=SID[V.sid],st=ss(V.sid);
  const ask=V.back?`<div class="good"><b>전시학습 통과!</b> 이제 예전에 배운 내용을 떠올리며 설명을 다시 써 봐요.</div>`:V.retry?`<div class="redpen">틀린 문제를 떠올리며 설명을 고쳐 보세요.</div>`:'';
  const q=V.fb?fbHtml(V.fb):V.miss&&V.miss.length?`<div class="redpen">선생님 질문: ${V.miss[0][1]}</div>`:'';
  app.innerHTML=`<div class="narrow">${back()}${stepPills(1)}<div class="sheet">${crumb(V.sid)}<h2>내 말로 설명하기</h2>
  <p>"${s.t}"을(를) 친구에게 알려 주듯 써 보세요. <span class="muted">숫자 예시도 하나 넣어요.</span></p>
  <p class="muted">개념 카드는 보지 않고 내 기억으로 써요. 붙여넣기는 할 수 없어요.</p>
  ${ask}<div id="qbox">${q}</div><div class="syms" role="group" aria-label="수학 기호 넣기"><span class="muted">기호 넣기</span>${[["×","곱하기"],["÷","나누기"],["+","더하기"],["−","빼기"],["=","같다"],["(","여는 괄호"],[")","닫는 괄호"],["/","분수 막대 (2/3)"],["<","작다"],[">","크다"],["cm²","제곱센티미터"],["m²","제곱미터"],["km²","제곱킬로미터"],["cm³","세제곱센티미터"],["m³","세제곱미터"]].map(([c,l])=>`<button type="button" data-sym="${c}" aria-label="${l}" title="${l}">${c}</button>`).join("")}<button type="button" id="frbtn" class="frbtn" aria-label="분수 넣기" aria-expanded="false"><span class="fr"><span>□</span><span>□</span></span> 분수</button><button type="button" id="tbbtn" class="frbtn" aria-label="표 넣기" aria-expanded="false">▦ 표</button><button type="button" id="ldbtn" class="frbtn" aria-label="공약수로 나누는 나눗셈 넣기" aria-expanded="false">ㄴ 나눗셈</button></div><div id="ldpan" class="frpan" hidden><div class="muted" style="margin-bottom:4px">맨 위 줄에 나눌 수들을 쓰고, 왼쪽에 공약수, 그 아래에 몫을 써요. 마지막 줄에는 더 나눌 수 없는 몫을 써요.</div><div id="ldg"></div><div class="row" style="margin:6px 0"><button type="button" class="ghost" id="ldr">+ 나누기 줄</button><button type="button" class="ghost" id="ldr-">− 줄</button><button type="button" class="ghost" id="ldn">수 3개로</button></div><div class="row"><button type="button" id="ldok">넣기</button><button type="button" class="ghost" id="ldx">닫기</button></div><div class="err" id="lde"></div></div><div id="tbpan" class="frpan" hidden><div id="tbg"></div><div class="row" style="margin:6px 0"><button type="button" class="ghost" id="tbr">+ 행</button><button type="button" class="ghost" id="tbc">+ 열</button><button type="button" class="ghost" id="tbr-">− 행</button><button type="button" class="ghost" id="tbc-">− 열</button></div><div class="row"><button type="button" id="tbok">넣기</button><button type="button" class="ghost" id="tbx">닫기</button></div><div class="muted">칸에 낱말이나 수를 써요. 넣으면 설명 칸에 | 로 나뉜 줄로 들어가고, 아래 미리보기에서 표로 보여요.</div><div class="err" id="tbe"></div></div><div id="frpan" class="frpan" hidden><div class="ans"><input id="fw" inputmode="numeric" aria-label="자연수 부분(없으면 비워 두기)" placeholder="자연수"><span class="frin"><input id="fn" inputmode="numeric" aria-label="분자" placeholder="분자"><i></i><input id="fd" inputmode="numeric" aria-label="분모" placeholder="분모"></span><button type="button" id="frok">넣기</button><button type="button" class="ghost" id="frx">닫기</button></div><div class="row" style="margin:6px 0" role="group" aria-label="분자·분모에 식 넣기"><span class="muted">분자·분모에 식</span>${['×','÷','+','−'].map(c=>`<button type="button" class="ghost" data-fop="${c}">${c}</button>`).join('')}</div><div class="muted">대분수면 자연수 칸도 써요. 진분수·가분수면 자연수 칸은 비워 둬요. 분자와 분모에 2×2처럼 식을 써도 돼요.</div><div class="err" id="fre"></div></div><textarea id="tx" placeholder="예) 이건 먼저 …">${esc(st.text)}</textarea><div class="pv" id="pv" aria-live="polite"></div><div class="err" id="er"></div>
  <div class="row"><button id="chk">선생님께 확인받기</button>${st.tries>=3&&!st.ok?'<button class="ghost" id="peek">모범 설명 보고 넘어가기</button>':''}${st.ok&&!V.retry&&!V.back?'<button class="ghost" id="skip">바로 문제 풀기</button>':''}</div>
  <p class="muted">시도 ${st.tries}번 · 3번 시도하면 모범 설명을 볼 수 있어요.</p><div id="after"></div></div></div>`;
  bindBack();
  const tx=document.getElementById('tx');tx.oninput=()=>{st.text=tx.value;save();document.getElementById('er').textContent=''};
  const noPaste=e=>{e.preventDefault();document.getElementById('er').textContent='붙여넣기는 할 수 없어요. 내 말로 직접 써 봐요!'};tx.addEventListener('paste',noPaste);tx.addEventListener('drop',noPaste);
  let sel=[tx.value.length,tx.value.length];const keepSel=()=>{sel=[tx.selectionStart??tx.value.length,tx.selectionEnd??tx.value.length]};['keyup','mouseup','select','blur','input'].forEach(ev=>tx.addEventListener(ev,keepSel));
  const pv=document.getElementById('pv');
  const showPv=()=>{const t=tx.value.trim();if(!/(\d|\))\s*\/\s*(\d|\()/.test(t)&&!t.split('\n').some(l=>isRow(l)||LADR.test(l))){pv.innerHTML='';return}
    pv.innerHTML='<span class="muted">미리보기 </span>'+txtTable(t,l=>frText(esc(l)))};
  tx.addEventListener('input',showPv);showPv();
  const frbtn=document.getElementById('frbtn'),pan=document.getElementById('frpan'),$f=id=>document.getElementById(id);
  const openPan=o=>{pan.hidden=!o;frbtn.setAttribute('aria-expanded',String(o));if(o){['fw','fn','fd'].forEach(i=>{$f(i).value='';$f(i).style.width=''});{const bar=pan.querySelector('.frin i');if(bar)bar.style.width=''}$f('fre').textContent='';$f('fn').focus()}else tx.focus()};
  frbtn.onmousedown=e=>e.preventDefault();frbtn.onclick=()=>{keepSel();for(const[p2,b2]of[['tbpan','tbbtn'],['ldpan','ldbtn']]){const tp=$f(p2);if(tp&&!tp.hidden){tp.hidden=true;$f(b2).setAttribute('aria-expanded','false')}}openPan(pan.hidden)};
  let frLast='fn';const fit=x=>{x.style.width=x.value.length>3?`${Math.min(10,x.value.length*0.75+1.6)}em`:'';const bar=pan.querySelector('.frin i');if(bar){const wd=Math.max($f('fn').offsetWidth,$f('fd').offsetWidth);bar.style.width=wd>64?wd+'px':''}};
  ['fw','fn','fd'].forEach(i=>{const x=$f(i);x.onfocus=()=>{if(i!=='fw')frLast=i};x.oninput=()=>{x.value=i==='fw'?x.value.replace(/\D/g,'').slice(0,3):x.value.replace(/[xX*]/g,'×').replace(/[-]/g,'−').replace(/\//g,'÷').replace(/[^0-9×÷+−]/g,'').slice(0,12);fit(x);$f('fre').textContent=''};x.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$f('frok').click()}if(e.key==='Escape')openPan(false)}});
  $f('frx').onclick=()=>openPan(false);
  pan.querySelectorAll('[data-fop]').forEach(b=>{b.onmousedown=e=>e.preventDefault();b.onclick=()=>{const x=$f(frLast);const a=x.selectionStart??x.value.length,z=x.selectionEnd??a;if(x.value.length>=12)return;x.value=x.value.slice(0,a)+b.dataset.fop+x.value.slice(z);fit(x);x.focus();try{x.setSelectionRange(a+1,a+1)}catch(_){}$f('fre').textContent=''}});
  $f('frok').onclick=()=>{const w=$f('fw').value,n=$f('fn').value,d=$f('fd').value;
    if(!n||!d){$f('fre').textContent='분자와 분모를 모두 써 주세요.';return}
    const okE=v=>/^\d+([×÷+−]\d+)*$/.test(v);if(!okE(n)||!okE(d)){$f('fre').textContent='식은 2×2처럼 수와 기호를 번갈아 써요. 기호로 시작하거나 끝나면 안 돼요.';return}
    if(/^\d+$/.test(d)&&+d===0){$f('fre').textContent='분모는 0이 될 수 없어요.';return}
    const wrap=v=>/^\d+$/.test(v)?String(+v):`(${v})`;
    const piece=(w&&+w>0?`${wa(+w)} `:'')+`${wrap(n)}/${wrap(d)}`;
    const[a,z]=sel,bf=tx.value.slice(0,a),af=tx.value.slice(z);
    const ins=(bf&&!/\s$/.test(bf)?' ':'')+piece+(af&&!/^\s/.test(af)?' ':'');
    tx.value=bf+ins+af;const p=a+ins.length;openPan(false);try{tx.setSelectionRange(p,p)}catch(_){}sel=[p,p];tx.dispatchEvent(new Event('input'))};
  /* 표 넣기 */
  const tbbtn=$f('tbbtn'),tpan=$f('tbpan');let TB=[['','',''],['','','']];
  const drawTb=()=>{$f('tbg').innerHTML='<table class="tb">'+TB.map((r,i)=>'<tr>'+r.map((c,j)=>`<td style="padding:3px"><input data-tc="${i},${j}" maxlength="12" value="${esc(c)}" aria-label="${i+1}행 ${j+1}열" style="width:5.5em;height:40px;font-size:17px;text-align:center;padding:2px"></td>`).join('')+'</tr>').join('')+'</table>';
    $f('tbg').querySelectorAll('[data-tc]').forEach(x=>{x.oninput=()=>{const[i,j]=x.dataset.tc.split(',').map(Number);x.value=x.value.replace(/[|\n]/g,'');TB[i][j]=x.value;$f('tbe').textContent=''};x.onkeydown=e=>{if(e.key==='Escape')openTb(false);if(e.key==='Enter'){e.preventDefault();$f('tbok').click()}}})};
  const openTb=o=>{tpan.hidden=!o;tbbtn.setAttribute('aria-expanded',String(o));if(o){TB=[['','',''],['','','']];drawTb();$f('tbe').textContent='';const f0=$f('tbg').querySelector('input');if(f0)f0.focus()}else tx.focus()};
  tbbtn.onmousedown=e=>e.preventDefault();tbbtn.onclick=()=>{keepSel();if(!pan.hidden)openPan(false);{const lp=$f('ldpan');if(lp&&!lp.hidden){lp.hidden=true;$f('ldbtn').setAttribute('aria-expanded','false')}}openTb(tpan.hidden)};
  const tbMsg=m=>$f('tbe').textContent=m;
  $f('tbr').onclick=()=>{if(TB.length>=5)return tbMsg('행은 5줄까지 만들 수 있어요.');TB.push(TB[0].map(()=>''));drawTb()};
  $f('tbc').onclick=()=>{if(TB[0].length>=6)return tbMsg('열은 6칸까지 만들 수 있어요.');TB.forEach(r=>r.push(''));drawTb()};
  $f('tbr-').onclick=()=>{if(TB.length<=1)return;TB.pop();drawTb()};
  $f('tbc-').onclick=()=>{if(TB[0].length<=1)return;TB.forEach(r=>r.pop());drawTb()};
  $f('tbx').onclick=()=>openTb(false);
  $f('tbok').onclick=()=>{const rows=TB.filter(r=>r.some(c=>c.trim()));if(!rows.length)return tbMsg('칸을 하나 이상 채워 주세요.');
    const lines=rows.map(r=>'| '+r.map(c=>c.trim()||' ').join(' | ')+' |').join('\n');
    const[a,z]=sel,bf=tx.value.slice(0,a),af=tx.value.slice(z);const ins=(bf&&!/\n$/.test(bf)?'\n':'')+lines+'\n'+(af&&/^\n/.test(af)?'':'');
    tx.value=bf+ins+af;const p=a+ins.length;openTb(false);try{tx.setSelectionRange(p,p)}catch(_){}sel=[p,p];tx.dispatchEvent(new Event('input'))};
  /* ㄴ 나눗셈(공약수로 나누기) 넣기 */
  const ldbtn=$f('ldbtn'),lpan=$f('ldpan');let LD;const ldNew=n=>({n,rows:[{d:'',v:Array(n).fill('')},{d:'',v:Array(n).fill('')}],last:Array(n).fill('')});
  const ldMsg=m=>$f('lde').textContent=m;
  const box=(k,v,lab,w)=>`<input data-ld="${k}" inputmode="numeric" maxlength="6" value="${esc(v)}" aria-label="${lab}" style="width:${w}em;height:40px;font-size:17px;text-align:center;padding:2px">`;
  const drawLd=()=>{const b='2px solid currentColor';$f('ldg').innerHTML=`<table style="border-collapse:collapse">${LD.rows.map((r,i)=>`<tr><td style="padding:3px">${box(`d${i}`,r.d,`${i+1}번째 줄 나누는 수`,3.2)}</td><td style="padding:0 2px">)</td>${r.v.map((x,j)=>`<td style="padding:3px;border-bottom:${b}${j===0?';border-left:'+b:''}">${box(`v${i}_${j}`,x,`${i+1}번째 줄 ${j+1}번째 수`,4.2)}</td>`).join('')}</tr>`).join('')}<tr><td></td><td></td>${LD.last.map((x,j)=>`<td style="padding:3px">${box(`l${j}`,x,`남은 몫 ${j+1}번째`,4.2)}</td>`).join('')}</tr></table>`;
    $f('ldn').textContent=LD.n===2?'수 3개로':'수 2개로';
    $f('ldg').querySelectorAll('[data-ld]').forEach(x=>{x.oninput=()=>{x.value=x.value.replace(/\D/g,'').slice(0,6);const k=x.dataset.ld;if(k[0]==='d')LD.rows[+k.slice(1)].d=x.value;else if(k[0]==='l')LD.last[+k.slice(1)]=x.value;else{const[i,j]=k.slice(1).split('_').map(Number);LD.rows[i].v[j]=x.value}ldMsg('')};x.onkeydown=e=>{if(e.key==='Escape')openLd(false);if(e.key==='Enter'){e.preventDefault();$f('ldok').click()}}})};
  const openLd=o=>{lpan.hidden=!o;ldbtn.setAttribute('aria-expanded',String(o));if(o){LD=ldNew(2);drawLd();ldMsg('');const f0=$f('ldg').querySelector('[data-ld="v0_0"]');if(f0)f0.focus()}else tx.focus()};
  ldbtn.onmousedown=e=>e.preventDefault();ldbtn.onclick=()=>{keepSel();if(!pan.hidden)openPan(false);if(!tpan.hidden)openTb(false);openLd(lpan.hidden)};
  $f('ldr').onclick=()=>{if(LD.rows.length>=4)return ldMsg('나누기 줄은 4줄까지 만들 수 있어요.');LD.rows.push({d:'',v:Array(LD.n).fill('')});drawLd()};
  $f('ldr-').onclick=()=>{if(LD.rows.length<=1)return;LD.rows.pop();drawLd()};
  $f('ldn').onclick=()=>{const n=LD.n===2?3:2;LD.n=n;LD.rows.forEach(r=>{r.v=r.v.slice(0,n);while(r.v.length<n)r.v.push('')});LD.last=LD.last.slice(0,n);while(LD.last.length<n)LD.last.push('');drawLd()};
  $f('ldx').onclick=()=>openLd(false);
  $f('ldok').onclick=()=>{const rows=LD.rows.filter(r=>r.d||r.v.some(Boolean));if(!rows.length||!rows[0].v.every(Boolean))return ldMsg('맨 위 줄에 나눌 수를 모두 써 주세요.');
    if(rows.some(r=>!r.d||!r.v.every(Boolean)))return ldMsg('나누기 줄마다 왼쪽 공약수와 몫을 모두 써 주세요.');
    if(LD.last.some(Boolean)&&!LD.last.every(Boolean))return ldMsg('마지막 줄의 몫을 모두 써 주세요.');
    const lines=rows.map(r=>`${r.d} ) ${r.v.join(' ')}`).concat(LD.last.every(Boolean)?[LD.last.join(' ')]:[]).join('\n');
    const[a,z]=sel,bf=tx.value.slice(0,a),af=tx.value.slice(z);const ins=(bf&&!/\n$/.test(bf)?'\n':'')+lines+'\n';
    tx.value=bf+ins+af;const p=a+ins.length;openLd(false);try{tx.setSelectionRange(p,p)}catch(_){}sel=[p,p];tx.dispatchEvent(new Event('input'))};
  app.querySelectorAll('[data-sym]').forEach(b=>{b.onmousedown=e=>e.preventDefault();b.onclick=()=>{const c=b.dataset.sym,a=tx.selectionStart??tx.value.length,z=tx.selectionEnd??a;const bf=tx.value.slice(0,a),af=tx.value.slice(z);let ins=c;if('×÷+−=<>'.includes(c)){if(bf&&!/\s$/.test(bf))ins=' '+ins;if(!/^\s/.test(af))ins+=' '}tx.value=bf+ins+af;const p=a+ins.length;tx.focus();try{tx.setSelectionRange(p,p)}catch(_){}tx.dispatchEvent(new Event('input'))}});
  const go=()=>{V={view:'quiz',sid:V.sid,set:makeRound(V.sid),i:0,score:0,wrongs:[]};render()};
  const pass=(ai)=>{st.ok=true;save();send('explain',V.sid,null,null,true,{tries:st.tries,helped:false,ai:!!ai,text:tx.value.slice(0,600)});
    document.getElementById('after').innerHTML='';document.getElementById('chk').disabled=true;
    passSwap(document.getElementById('qbox'),`<div class="good passbox" role="status"><b style="font-size:1.15em">🎉 통과했어요!</b> ${ai&&ai.praise?esc(ai.praise):'빠진 곳 없이 설명했어요.'}<br><span class="muted">선생님 설명과 비교해 보세요:</span><br>${esc(s.model)}<div class="row"><button id="qz">변형 문제 5개 풀기</button></div></div>`,()=>{document.getElementById('qz').onclick=go})};
  document.getElementById('chk').onclick=async()=>{
    const r=checkExplain(V.sid,tx.value),er=document.getElementById('er'),btn=document.getElementById('chk');
    if(r.short){er.textContent='조금 더 자세히 써 주세요. (띄어쓰기 빼고 20자 이상)';return}
    st.tries++;save();
    if(!/\d/.test(tx.value)){send('explain',V.sid,null,null,false,{tries:st.tries,missing:DIG[1],chk:explainFb(V.sid,tx.value,null).items.map(i=>i.ok?1:0),text:tx.value.slice(0,600)});V.miss=[DIG];V.fb=explainFb(V.sid,tx.value,null);V.fb.lead=DIG[1];render();return}
    btn.disabled=true;er.textContent='선생님 AI가 설명을 읽고 있어요…';
    let ai=null;
    try{const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),15000);
      const res=await fetch(`${MH_CFG.url}/functions/v1/mh-evaluate`,{method:'POST',signal:ctl.signal,headers:{'Content-Type':'application/json',apikey:MH_CFG.key,Authorization:'Bearer '+MH_CFG.key},body:JSON.stringify({cls:S.cls,title:s.t,star:s.star,model:s.model,ideas:s.rub.filter(x=>x!==DIG).map(x=>x[1]),text:tx.value})});
      clearTimeout(tm);const j=await res.json();if(j&&j.ok)ai=j}catch(e){}
    btn.disabled=false;er.textContent='';
    if(ai){
      if(ai.pass)return pass(ai);
      const q=ai.question||'설명에서 빠진 생각이 있어요. 개념을 다시 떠올려 볼까요?';
      send('explain',V.sid,null,null,false,{tries:st.tries,ai:true,issue:ai.issue,missing:q,fix:ai.fix||'',todo:ai.todo||'',chk:explainFb(V.sid,tx.value,ai).items.map(i=>i.ok?1:0),text:tx.value.slice(0,600)});V.miss=[[null,q]];V.fb=explainFb(V.sid,tx.value,ai);render();return}
    if(r.miss.length){send('explain',V.sid,null,null,false,{tries:st.tries,missing:r.miss[0][1],chk:explainFb(V.sid,tx.value,null).items.map(i=>i.ok?1:0),text:tx.value.slice(0,600)});V.miss=r.miss;V.fb=explainFb(V.sid,tx.value,null);render();return}
    pass(null);
  };
  const pk=document.getElementById('peek');if(pk)pk.onclick=()=>{st.helped=true;st.ok=true;save();send('explain',V.sid,null,null,true,{tries:st.tries,helped:true,text:tx.value.slice(0,600)});
    document.getElementById('after').innerHTML=`<div class="good"><b>모범 설명</b><br>${esc(s.model)}<br><span class="muted">읽고 나서 내 설명을 고쳐 두면 다음에 더 좋아요.</span></div><div class="row"><button id="qz">변형 문제 5개 풀기</button></div>`;
    pk.disabled=true;document.getElementById('qz').onclick=go};
  const sk=document.getElementById('skip');if(sk)sk.onclick=go;
}
function backi(){
  const from=SID[V.from],list=backOf(V.from)||[];
  app.innerHTML=`<div class="narrow">${back()}<div class="sheet"><p class="muted" style="margin:0">${esc(UID[from.u].sem)} ${esc(UID[from.u].t)} · ${esc(from.t)}</p>
  <h2>계열을 따라 한 걸음 돌아가요</h2><div class="bridge">"${esc(from.t)}"을(를) 변형 문제로 ${ss(V.from).fails}번 연속 통과하지 못했어요. 이 내용은 아래 차시 위에 쌓여 있어요. 차례대로 다시 배우고 통과하면 "${esc(from.t)}"(으)로 돌아와요.</div>
  <ol style="font-size:18px;line-height:1.8">${list.map(id=>`<li><b>${esc(backLbl(id))}</b>${ss(id).passed?' <span class="muted">(예전에 통과, 한 번 더 확인)</span>':''}</li>`).join('')}<li>${esc(UID[from.u].sem)} ${esc(from.t)} <span class="muted">(다시 도전)</span></li></ol>
  <div class="row"><button id="bgo">시작: ${esc(backLbl(list[0]))}</button><button class="ghost" id="bno">다음에 할게요</button></div></div></div>`;
  bindBack();document.getElementById('bgo').onclick=()=>startBack(V.from);document.getElementById('bno').onclick=()=>{V={view:'home'};render()};
}
function rlearn(){
  const r=RID[V.rid],from=SID[V.from];
  app.innerHTML=`<div class="narrow">${back()}<div class="bridge"><b>전시학습 다리 놓기</b><br>"${esc(from.t)}"이(가) 두 번 연속 어려웠어요. 이 내용의 바탕이 되는 <b>${esc(r.gr)} ${esc(r.un)}</b>을(를) 먼저 다시 보고 올게요.</div>
  <div class="sheet"><p class="muted" style="margin:0">${r.gr} ${r.un} · ${r.c}</p><h2>${r.t}</h2>${r.card}<div class="star"><b>★ 이게 왜 필요할까?</b><br>${r.star}</div>
  <p class="muted">문제 4개 중 3개 이상 맞히면 "${esc(from.t)}"(으)로 돌아가요.</p><div class="row"><button id="go">문제 4개 풀기</button></div></div></div>`;
  bindBack();
  document.getElementById('go').onclick=()=>{V={view:'quiz',sid:V.from,rid:V.rid,set:makeReview(V.rid,V.from),i:0,score:0,wrongs:[]};render()};
}
function quiz(){
  const p=V.set[V.i],n=V.set.length;
  const input=p.k==='frac'?`<div class="ans"><input id="aw" inputmode="numeric" aria-label="자연수 부분" placeholder="자연수"><span class="frin"><input id="an" inputmode="numeric" aria-label="분자" placeholder="분자"><i></i><input id="ad" inputmode="numeric" aria-label="분모" placeholder="분모"></span></div><p class="muted">자연수만 답이면 왼쪽 칸만, 진분수면 오른쪽 두 칸, 대분수면 세 칸 모두 써요.</p>`
   :p.k==='num'?`<div class="ans"><input class="num" id="av" inputmode="decimal" aria-label="답" placeholder="답"></div>`
   :`<div class="opts">${p.opts.map((o,i)=>`<button data-o="${i}">${o}</button>`).join('')}</div>`;
  const title=V.exam?esc(XID[V.exam].t):V.xpr?'시험 대비 연습 · '+esc(SID[p.sid].t):V.review?'오답 다시 도전':V.rid?`전시학습 · ${esc(RID[V.rid].t)}`:esc(SID[p.sid].t);
  app.innerHTML=`<div class="narrow">${V.exam?'<p class="muted">시험 중에는 끝까지 풀어요. 채점은 마지막에 한꺼번에 해요. 질문하기는 시험이 끝나면 다시 켜져요.</p>':V.review||V.rid||V.xpr?back():stepPills(2)}<div class="sheet"><div class="row" style="margin:0;justify-content:space-between"><b>${title} · ${V.i+1}/${n}</b><span class="muted">${V.exam?'':'맞힌 문제 '+V.score}</span></div><div class="bar" style="margin-top:8px"><i style="width:${V.i/n*100}%"></i></div>
  <div class="q ${p.word?'word':''}">${p.q}</div>${input}<div class="err" id="er"></div><div id="fb"></div><div class="row"><button id="ok">확인</button></div></div></div>`;
  bindBack();
  const $=id=>document.getElementById(id);let choice=null,done=false;
  app.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{if(done)return;choice=+b.dataset.o;app.querySelectorAll('[data-o]').forEach(x=>x.classList.toggle('pick',x===b));$('er').textContent=''});
  app.querySelectorAll('.ans input').forEach(x=>x.oninput=()=>{x.value=x.id==='av'?x.value.replace(/[^\d.,]/g,'').slice(0,12):x.value.replace(/\D/g,'').slice(0,4);$('er').textContent=''});
  app.querySelectorAll('.ans input').forEach(x=>x.onkeydown=e=>{if(e.key==='Enter')$('ok').click()});
  $('ok').onclick=()=>{
    if(done){V.i++;if(V.i>=n)V.view='result';render();return}
    let r,yours;/* yours는 화면에 그대로 넣는 HTML: 직접 쓴 답은 esc로 바꾸고, 고른 보기는 보기 그대로 둔다 */
    if(p.k==='frac'){const w=$('aw').value,nn=$('an').value,d=$('ad').value;
      if(!w&&!nn&&!d){$('er').textContent='답을 먼저 써 주세요.';return}
      if((nn&&!d)||(!nn&&d)){$('er').textContent='분자와 분모를 둘 다 써 주세요.';return}
      r=grade(p,{w,n:nn,d});yours=esc(((w||'')+(nn?` ${nn}/${d}`:'')).trim());
    }else if(p.k==='num'){const v=$('av').value;if(!v){$('er').textContent='답을 먼저 써 주세요.';return}r=grade(p,{v});if(r.invalid){$('er').textContent=r.msg;return}yours=esc(v.trim())}
    else{if(choice===null){$('er').textContent='하나를 골라 주세요.';return}r=grade(p,{c:choice});yours=p.opts[choice]}
    if(V.exam){if(r.ok)V.score++;else{const right=p.k==='frac'?fAns(p):p.k==='num'?cm(p.a):p.opts[p.ans];const rec={sid:p.sid,rid:null,gi:p.gi,q:p.q,yours,right,why:p.why,ts:Date.now()};V.wrongs.push(rec);addWrong(rec)}
      V.res.push({u:p.u,sid:p.sid,ok:!!r.ok});V.i++;if(V.i>=n)V.view='xresult';render();return}
    done=true;
    if(r.ok){V.score++;if(V.review&&p.wk&&fixWrong(p.wk))V.fixed=(V.fixed||0)+1;$('fb').innerHTML=say('minji',`<b>정답!</b> ${r.msg||''}<br>${p.why}`,'good')}
    else{const tag=p.rid?RID[p.rid].t:SID[p.sid].t;S.tags[tag]=(S.tags[tag]||0)+1;
      const right=p.k==='frac'?fAns(p):p.k==='num'?cm(p.a):p.opts[p.ans];
      const rec={sid:p.sid,rid:p.rid||p.wrid||null,gi:p.gi,q:p.q,yours,right,why:p.why,ts:Date.now()};
      V.wrongs.push(rec);addWrong(rec);
      $('fb').innerHTML=say('junho',r.msg||'아쉬워요.','redpen')+`<div class="good">${p.why}</div>`}
    $('ok').textContent=V.i+1>=n?'결과 보기':'다음 문제';
    app.querySelectorAll('.ans input,[data-o]').forEach(x=>x.disabled=true);
  };
}
function result(){
  const n=V.set.length,sc=V.score;
  if(V.rid)return rresult();
  if(V.xpr)return xpresult();
  if(V.review)return wresult();
  const pass=sc>=Math.ceil(n*.8);
  let unlocked=[];const st=ss(V.sid);
  if(!V.review&&!V.counted){const before=new Set(ST.filter(s=>stageOpen(s.id)).map(s=>s.id));st.rounds++;st.best=Math.max(st.best||0,sc);
    if(pass){st.passed=true;st.fails=0}else st.fails=(st.fails||0)+1;save();V.counted=true;unlocked=ST.filter(s=>stageOpen(s.id)&&!before.has(s.id));
    send('quiz',V.sid,sc,n,pass,{fails:st.fails,wrong:V.wrongs.map(w=>({q:plain(w.q),yours:plain(w.yours),right:plain(w.right)}))});
    if(!pass&&st.fails===2&&!backOf(V.sid))send('route',V.sid,null,null,null,{rv:RVMAP[V.sid]});}
  const s=SID[V.sid],list=byUnit(s.u),nx=list[list.indexOf(s)+1],route=!pass&&!V.review&&!backOf(V.sid)&&st.fails>=2,rv=RID[RVMAP[V.sid]],goBack=!pass&&!V.review&&wantBack(V.sid);
  let bkBtn='';if(pass&&!V.review&&S.back&&S.back.list.includes(V.sid)){if(!S.back.done.includes(V.sid)){S.back.done.push(V.sid);save()}
    const bn=backNext();bkBtn=bn?`<button id="bkn">다음 바탕 차시: ${esc(backLbl(bn))}</button>`:`<button id="bkr">돌아가기: ${esc(UID[SID[S.back.from].u].sem)} ${esc(SID[S.back.from].t)}</button>`}
  const newUnits=[...new Set(unlocked.filter(x=>x.u!==s.u).map(x=>x.u))];
  app.innerHTML=`<div class="narrow">${back()}${V.review?'':stepPills(3)}<div class="sheet">${V.review?'':crumb(V.sid)}<div class="big">${sc}/${n}</div>
  ${pass?`<h2 style="margin-top:12px">통과! ${V.review?'':esc(s.t)}</h2>${newUnits.length?`<div class="good"><b>새 단원이 열렸어요!</b> ${newUnits.map(u=>UID[u].t).join(', ')}</div>`:''}${!V.review&&unitDone(s.u)?`<div class="good"><b>${UID[s.u].t} 단원 완료!</b></div>${EXAMS.filter(x=>x.units.includes(s.u)&&examOpen(x)&&!xs(x.id).passed).map(x=>`<div class="good"><b>${esc(x.t)}이 열렸어요!</b> 학습 지도 아래 "종합 시험"에서 볼 수 있어요.</div>`).join('')}`:''}`
  :goBack?`<h2 style="margin-top:12px">또 어려웠어요</h2><div class="bridge"><b>계열을 따라 돌아가요</b><br>변형 문제를 ${st.fails}번 연속 통과하지 못했어요. 이 차시의 바탕인 <b>${esc((backOf(V.sid)||[]).map(backLbl).join(', '))}</b>을(를) 처음부터 다시 배우고 돌아와요.</div>`
  :route?`<h2 style="margin-top:12px">두 번 연속 어려웠어요</h2><div class="bridge"><b>전시학습으로 다리를 놓아요</b><br>이 단계의 바탕인 <b>${esc(rv.gr)} ${esc(rv.un)} · ${esc(rv.t)}</b>을(를) 먼저 다시 보고 돌아와요.</div>`
  :`<h2 style="margin-top:12px">아직 통과 기준(5문제 중 4문제)이 안 됐어요</h2><div class="redpen">설명 단계로 돌아가서, 틀린 문제를 떠올리며 설명을 고쳐 봐요. ${!V.review&&backOf(V.sid)?`${BACK_AT-st.fails}번 더 통과하지 못하면 바탕이 되는 앞 학년 차시로 돌아가 다시 배워요.`:'한 번 더 어려우면 전시학습으로 연결돼요.'}</div>`}
  ${pass?'':stuckBox(V.sid)}
  ${V.wrongs.length?`<h3 style="margin-top:16px">틀린 문제</h3>${V.wrongs.map(w=>`<div class="note"><div>${w.q}</div><div class="muted">내 답: ${w.yours||'-'} · 정답: ${w.right}</div></div>`).join('')}`:''}
  <div class="row">${V.review?'':bkBtn?bkBtn:pass?(nx?`<button id="nx">다음 단계: ${esc(nx.t)}</button>`:'<button id="map">학습 지도에서 다음 단원 고르기</button>'):goBack?'<button id="bk5">돌아가서 다시 배우기</button>':route?'<button id="rv">전시학습 하러 가기</button>':'<button id="re">설명 고치러 가기</button>'}${V.review||route?'':`<button class="ghost" id="again">새 변형 문제 5개</button>`}</div></div></div>`;
  bindBack();if(!pass)bindStuck(V.sid);
  const on=(id,f)=>{const b=document.getElementById(id);if(b)b.onclick=f};
  on('re',()=>{V={view:'explain',sid:V.sid,retry:true};render()});
  on('again',()=>{V={view:'quiz',sid:V.sid,set:makeRound(V.sid),i:0,score:0,wrongs:[]};render()});
  on('nx',()=>{V={view:'learn',sid:nx.id};render()});
  on('map',()=>{V={view:'home'};render()});
  on('rv',()=>{V={view:'rlearn',rid:RVMAP[V.sid],from:V.sid};render()});
  on('bk5',()=>{V={view:'backi',from:V.sid};render()});
  on('bkn',()=>{V={view:'learn',sid:backNext()};render()});
  on('bkr',()=>{const f=S.back.from;S.back=null;const t=ss(f);t.fails=0;save();V={view:'explain',sid:f,back:true};render()});
}
function rresult(){
  const n=V.set.length,sc=V.score,pass=sc>=3,r=RID[V.rid],from=SID[V.sid];
  if(!V.counted){const x=rs(V.rid);x.rounds++;x.best=Math.max(x.best||0,sc);if(pass){x.passed=true;ss(V.sid).fails=0}save();V.counted=true;
    send('review',V.rid,sc,n,pass,{from:V.sid,wrong:V.wrongs.map(w=>({q:plain(w.q),yours:plain(w.yours),right:plain(w.right)}))})}
  app.innerHTML=`<div class="narrow">${back()}<div class="sheet"><p class="muted" style="margin:0">전시학습 · ${r.gr} ${r.un}</p><div class="big">${sc}/${n}</div>
  ${pass?`<h2 style="margin-top:12px">다리를 건넜어요!</h2><div class="good">이제 "${esc(from.t)}"(으)로 돌아가서 설명부터 다시 해 봐요.</div>`
  :`<h2 style="margin-top:12px">조금만 더 연습해요</h2><div class="redpen">개념을 한 번 더 읽고 새 문제로 다시 도전해요. (4문제 중 3문제)</div>`}
  ${V.wrongs.length?`<h3 style="margin-top:16px">틀린 문제</h3>${V.wrongs.map(w=>`<div class="note"><div>${w.q}</div><div class="muted">내 답: ${w.yours||'-'} · 정답: ${w.right}</div></div>`).join('')}`:''}
  <div class="row">${pass?`<button id="ret">돌아가기: ${esc(from.t)}</button>`:'<button id="card">개념 다시 보기</button><button class="ghost" id="again">새 문제 4개</button>'}</div></div></div>`;
  bindBack();
  const on=(id,f)=>{const b=document.getElementById(id);if(b)b.onclick=f};
  on('ret',()=>{V={view:'explain',sid:V.sid,back:true};render()});
  on('card',()=>{V={view:'rlearn',rid:V.rid,from:V.sid};render()});
  on('again',()=>{V={view:'quiz',sid:V.sid,rid:V.rid,set:makeReview(V.rid,V.sid),i:0,score:0,wrongs:[]};render()});
}
function examSec(sem){const L=examsOf(sem);if(!L.length)return'';
  return `<section class="tier"><header><b>종합 시험</b><span>계열 마지막 단원과 학기를 마무리해요 · 80% 이상 통과</span></header><div class="units">${L.map(x=>{const st=xs(x.id),op=examOpen(x);
    return `<div class="unit xcard ig-post ${op?'':'lock'} ${st.passed?'done':''}"><div class="ig-post-head g1"><span class="ig-ring sm on-dark"><span class="ig-ring-in">${st.passed?'✓':'★'}</span></span><div class="ig-post-tt"><h3>${esc(x.t)}</h3><span>${x.kind} 종합 시험</span></div>${st.passed?'<span class="ig-stamp">통과</span>':''}</div><div class="ig-post-body">
    <div class="need ${op?'okk':''}">${x.units.map(u=>`${unitDone(u)?'✓ ':''}${UID[u].t}`).join(' · ')}</div>
    <p class="muted" style="margin:6px 0">${x.n}문제 · ${x.pass}개 이상 통과${st.tries?` · ${st.tries}번 봄 · 최고 ${st.best}/${x.n}`:''}</p>
    <button class="${op?'':'ghost'}" data-x="${x.id}">${!op?LOCK+' 잠김':st.needPr?'약한 부분 연습하기':st.passed?'다시 보기':'시험 보기'}</button></div></div>`}).join('')}</div></section>`}
function xintro(){const x=XID[V.xid],st=xs(x.id);
  app.innerHTML=`<div class="narrow">${back()}<div class="sheet"><p class="muted" style="margin:0">${x.sem} · ${x.kind} 종합 시험</p><h2>${esc(x.t)}</h2>
  <p>범위: ${x.units.map(u=>esc(UID[u].t)).join(', ')}</p>
  <ul><li>${x.n}문제, ${x.pass}문제 이상 맞히면 통과예요.</li><li>문제마다 바로 채점하지 않고, 다 풀면 한꺼번에 알려 줘요.</li><li>시험 중에는 질문하기(수학 도우미)가 꺼져요.</li><li>통과하지 못하면 약한 부분을 5문제 연습하고 새 문제로 다시 볼 수 있어요.</li></ul>
  ${st.tries?`<p class="muted">지금까지 ${st.tries}번 봤어요 · 첫 점수 ${st.first}/${x.n} · 최고 ${st.best}/${x.n}</p>`:''}
  ${st.needPr?`<div class="redpen">다시 보기 전에 약한 부분을 먼저 연습해요: ${st.weak.map(u=>esc(UID[u].t)).join(', ')}</div><div class="row"><button id="pr">약한 부분 연습 5문제</button></div>`:`<div class="row"><button id="go">시험 시작</button></div>`}</div></div>`;
  bindBack();const on=(id,f)=>{const b=document.getElementById(id);if(b)b.onclick=f};
  on('go',()=>{V={view:'quiz',exam:x.id,set:makeExam(x.id),i:0,score:0,wrongs:[],res:[]};render()});
  on('pr',()=>{const set=makeExPractice(st.wsids);V={view:'quiz',xpr:x.id,sid:set[0].sid,set,i:0,score:0,wrongs:[]};render()});
}
function xresult(){const x=XID[V.exam],st=xs(x.id),n=V.set.length,sc=V.score,pass=sc>=x.pass;
  const per={};x.units.forEach(u=>per[u]=[0,0]);V.res.forEach(r=>{per[r.u][1]++;if(r.ok)per[r.u][0]++});
  const weak=x.units.filter(u=>per[u][0]<per[u][1]).sort((a,b)=>per[a][0]/per[a][1]-per[b][0]/per[b][1]);
  if(!V.counted){st.tries++;if(st.first==null)st.first=sc;st.best=Math.max(st.best||0,sc);if(pass){st.passed=true;st.needPr=false}else{st.needPr=true;st.weak=weak;st.wsids=[...new Set(V.res.filter(r=>!r.ok).map(r=>r.sid))]}save();V.counted=true;
    send('exam',x.id,sc,n,pass,{try:st.tries,per,weak,wrong:V.wrongs.slice(0,20).map(w=>({q:plain(w.q).slice(0,120),yours:plain(w.yours).slice(0,30),right:plain(w.right).slice(0,30),s:w.sid}))})}
  app.innerHTML=`<div class="narrow">${back()}<div class="sheet"><p class="muted" style="margin:0">${x.sem} · ${esc(x.t)} · ${st.tries}번째</p><div class="big">${sc}/${n}</div>
  ${pass?`<h2 style="margin-top:12px">통과! ${esc(x.t)}</h2><div class="good">범위의 단원을 골고루 잘 알고 있어요.</div>`:`<h2 style="margin-top:12px">아직 통과 기준(${x.pass}문제)이 안 됐어요</h2><div class="redpen">약한 부분: ${weak.map(u=>esc(UID[u].t)).join(', ')}. 이 부분을 5문제 연습하고 새 문제로 다시 볼 수 있어요.</div>`}
  <h3 style="margin-top:16px">단원별 결과</h3>${x.units.map(u=>`<div class="xrow"><span>${esc(UID[u].t)}</span><div class="meter"><i style="width:${per[u][1]?per[u][0]/per[u][1]*100:0}%"></i></div><b>${per[u][0]}/${per[u][1]}</b></div>`).join('')}
  ${V.wrongs.length?`<h3 style="margin-top:16px">틀린 문제</h3>${V.wrongs.map(w=>`<div class="note"><div class="muted">${esc(SID[w.sid].t)}</div><div>${w.q}</div><div class="muted">내 답: ${w.yours||'-'} · 정답: ${w.right}</div><div class="muted">${w.why}</div></div>`).join('')}<p class="muted">틀린 문제는 오답노트에도 들어갔어요. 이제 질문하기로 수학 도우미에게 물어볼 수도 있어요.</p>`:''}
  <div class="row">${pass?'<button id="map">학습 지도로</button>':'<button id="pr">약한 부분 연습 5문제</button>'}</div></div></div>`;
  bindBack();const on=(id,f)=>{const b=document.getElementById(id);if(b)b.onclick=f};
  on('map',()=>{V={view:'home'};render()});
  on('pr',()=>{const set=makeExPractice(st.wsids);V={view:'quiz',xpr:x.id,sid:set[0].sid,set,i:0,score:0,wrongs:[]};render()});
}
function xpresult(){const x=XID[V.xpr],st=xs(x.id),n=V.set.length,sc=V.score,pass=sc>=4;
  if(!V.counted){if(pass)st.needPr=false;save();V.counted=true;send('expr',x.id,sc,n,pass,{weak:st.weak})}
  app.innerHTML=`<div class="narrow">${back()}<div class="sheet"><p class="muted" style="margin:0">${esc(x.t)} · 시험 대비 연습</p><div class="big">${sc}/${n}</div>
  ${pass?`<h2 style="margin-top:12px">연습 통과!</h2><div class="good">이제 새 문제로 시험을 다시 볼 수 있어요.</div>`:`<h2 style="margin-top:12px">조금만 더 연습해요</h2><div class="redpen">5문제 중 4문제를 맞히면 시험을 다시 볼 수 있어요. 헷갈리면 질문하기로 물어봐요.</div>`}
  ${V.wrongs.length?`<h3 style="margin-top:16px">틀린 문제</h3>${V.wrongs.map(w=>`<div class="note"><div>${w.q}</div><div class="muted">내 답: ${w.yours||'-'} · 정답: ${w.right}</div></div>`).join('')}`:''}
  <div class="row">${pass?'<button id="go">시험 다시 보기</button>':'<button id="pr">새 연습 5문제</button>'}</div></div></div>`;
  bindBack();const on=(id,f)=>{const b=document.getElementById(id);if(b)b.onclick=f};
  on('go',()=>{V={view:'xintro',xid:x.id};render()});
  on('pr',()=>{const set=makeExPractice(st.wsids);V={view:'quiz',xpr:x.id,sid:set[0].sid,set,i:0,score:0,wrongs:[]};render()});
}
function myasks(){
  const where=st=>st&&SID[st]?`${semOf(st)} · ${SID[st].t}`:st&&RID[st]?`전시학습 · ${RID[st].gr} ${RID[st].t}`:'학습 지도';
  const draw=(list,note)=>{const q=(V.aq||'').trim();const L=q?list.filter(x=>(x.q||'').includes(q)||(x.a||'').includes(q)):list;let day='';
    document.getElementById('aqlist').innerHTML=(note?`<p class="muted">${note}</p>`:'')+(L.length?L.map(x=>{const d=new Date(x.created_at),ds=`${d.getMonth()+1}월 ${d.getDate()}일`;const head=ds!==day?(day=ds,`<h3 style="margin:16px 0 6px">${ds}</h3>`):'';
      return `${head}<div class="note qa"><div class="muted">${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')} · ${esc(where(x.stage))}${SID[x.stage]&&stageOpen(x.stage)?` · <a href="#" data-go="${esc(x.stage)}">이 차시 다시 보기</a>`:''}</div>
      <div class="bub me">${esc(x.q||'')}</div>${(()=>{const fx=DG.fix(x.a,x.dg);return `<div class="bub ai">${fracView(fx.a)}${fx.dg?DG.live(fx.dg,false):''}</div>`})()}</div>`}).join(''):`<p>${q?'찾는 낱말이 들어간 질문이 없어요.':'아직 질문한 기록이 없어요. 공부하다 헷갈리면 오른쪽 아래 "질문하기"를 눌러 봐요.'}</p>`);
    document.querySelectorAll('[data-go]').forEach(a=>a.onclick=e=>{e.preventDefault();V={view:'learn',sid:a.dataset.go};render()})};
  app.innerHTML=`<div class="narrow">${back()}<div class="sheet"><h2>내 질문 기록</h2><p class="muted">수학 도우미에게 물어본 질문과 답을 모아 봤어요. 헷갈렸던 것을 다시 읽어 보면 복습이 돼요.</p>
  <input id="aq" placeholder="낱말로 찾기 (예: 분수)" value="${esc(V.aq||'')}" style="max-width:260px"><div id="aqlist"><p class="muted">불러오는 중…</p></div></div></div>`;
  bindBack();
  let list=S.asks.slice();
  document.getElementById('aq').oninput=e=>{V.aq=e.target.value;draw(list)};
  if(!V.loaded){draw(list);api('mh_my_asks',{p_class:S.cls,p_no:S.no,p_pin:S.pin}).then(r=>{if(V.view!=='myasks')return;if(Array.isArray(r)){list=r;V.srv=r;V.loaded=true;S.asks=r.slice(0,100);save()}draw(list)}).catch(()=>{if(V.view==='myasks')draw(list,'인터넷에 연결되지 않아 이 기기에 저장된 질문만 보여요.')})}
  else{list=V.srv||list;draw(list)}
}
/* ---------- 오답노트: 같은 유형은 하나로, 다시 도전에서 맞히면 해결 ---------- */
/* 2026-12-23 전에 틀린 문제는 고른 보기의 분수·그림이 글자(&lt;span …)로 저장돼 있어서 되돌려 보여 준다 */
const yoursHtml=s=>/&lt;(span class=&quot;fr&quot;|svg )/.test(s||'')?s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&'):s;
const wKey=w=>(w.rid||w.sid)+'|'+w.gi;
function wFix(){if(S.wFixed)return;const m=new Map(),out=[];for(const w of S.wrong){const k=wKey(w),o=m.get(k);if(o)o.n=(o.n||1)+1;else{w.n=w.n||1;m.set(k,w);out.push(w)}}S.wrong=out;S.wFixed=1;save()}
const wOpen=()=>{wFix();if(S.wrong.some(w=>w.done)){S.wrong=S.wrong.filter(w=>!w.done);save()}return S.wrong};
function addWrong(rec){wFix();const k=wKey(rec),i=S.wrong.findIndex(w=>!w.done&&wKey(w)===k);rec.n=1;if(i>=0){rec.n=(S.wrong[i].n||1)+1;S.wrong.splice(i,1)}S.wrong.unshift(rec);
  S.wrong=S.wrong.filter(w=>!w.done).slice(0,80);save()}
/* 다시 풀어 맞히면 오답노트에서 지워요 */
function fixWrong(k){const i=S.wrong.findIndex(w=>!w.done&&wKey(w)===k);if(i>=0){S.wrong.splice(i,1);save();return true}return false}
function notes(){
  const title=w=>w.rid?`전시학습 · ${RID[w.rid]?.t||''}`:SID[w.sid]?.t||'';
  const open=wOpen(),can=w=>!!(w.rid?RID[w.rid]?.g[w.gi]:SID[w.sid]?.g[w.gi]);
  const card=w=>`<div class="note"><div class="row" style="margin:0;justify-content:space-between;align-items:center"><b>${esc(title(w))}${w.n>1?` <span class="tag">${w.n}번 틀림</span>`:''}</b>${can(w)?`<button class="ghost" data-wk="${esc(wKey(w))}">다시 풀기</button>`:''}</div><div>${w.q}</div><div class="muted">내 답: ${yoursHtml(w.yours)||'-'} · 정답: ${w.right}</div><div class="muted">${w.why}</div></div>`;
  app.innerHTML=`<div class="narrow">${back()}<div class="sheet"><h2>오답노트</h2>
  ${open.length?`<p class="muted">같은 유형으로 숫자만 바꾼 새 문제를 풀어요. 맞히면 오답노트에서 지워져요. 문제 옆 "다시 풀기"로 하나만 풀 수도 있어요.</p><div class="row" style="margin-bottom:10px"><button id="redo">오답 다시 도전 (${Math.min(5,open.filter(can).length)}문제)</button></div>
  <h3>아직 해결하지 못한 문제 ${open.length}개</h3>${open.slice(0,40).map(card).join('')}`
  :`<p>오답노트가 비어 있어요. 틀린 문제가 생기면 여기에 모여요.</p>`}</div></div>`;
  bindBack();
  const rd=document.getElementById('redo');if(rd)rd.onclick=()=>redoWrong();
  app.querySelectorAll('[data-wk]').forEach(b=>b.onclick=()=>redoWrong(b.dataset.wk));
}
/* 해결하지 못한 오답 중 최근 5개 유형으로 새 문제 */
function redoWrong(only){const set=[];for(const w of wOpen()){if(set.length>=5)break;if(only&&wKey(w)!==only)continue;const g=w.rid?RID[w.rid]?.g[w.gi]:SID[w.sid]?.g[w.gi];if(!g)continue;
  try{set.push(Object.assign(g(),{sid:w.sid,rid:null,wrid:w.rid||null,gi:w.gi,wk:wKey(w)}))}catch(e){}}
  if(!set.length){V={view:'notes'};render();return}
  V={view:'quiz',sid:set[0].sid,set,i:0,score:0,wrongs:[],review:true,fixed:0};render()}
function wresult(){
  const n=V.set.length,sc=V.score,fixed=V.fixed||0,left=wOpen().length;
  if(!V.counted){V.counted=true;send('review','notes',sc,n,null,{notes:true,fixed,left,wrong:V.wrongs.map(w=>({q:plain(w.q),yours:plain(w.yours),right:plain(w.right)}))})}
  app.innerHTML=`<div class="narrow">${back()}<div class="sheet"><p class="muted" style="margin:0">오답 다시 도전</p><div class="big">${sc}/${n}</div>
  ${fixed?`<h2 style="margin-top:12px">${fixed}개 해결! 오답노트에서 지웠어요</h2>`:`<h2 style="margin-top:12px">조금만 더 연습해요</h2>`}
  <div class="${left?'redpen':'good'}">${left?`남은 오답 ${left}개. 풀이를 읽어 보고 다시 도전해요.`:'오답노트의 문제를 모두 해결했어요!'}</div>
  ${V.wrongs.length?`<h3 style="margin-top:16px">이번에 틀린 문제</h3>${V.wrongs.map(w=>`<div class="note"><div>${w.q}</div><div class="muted">내 답: ${w.yours||'-'} · 정답: ${w.right}</div><div class="muted">${w.why}</div></div>`).join('')}`:''}
  <div class="row">${left?'<button id="wa">남은 오답 다시 도전</button>':''}<button class="ghost" id="wn">오답노트 보기</button></div></div></div>`;
  bindBack();
  const on=(id,f)=>{const b=document.getElementById(id);if(b)b.onclick=f};
  on('wa',()=>redoWrong());on('wn',()=>{V={view:'notes'};render()});
}
function teacher(){
  app.innerHTML=`<div class="narrow">${back()}<div class="sheet"><h2>선생님 잠금 설정</h2><p>반 전체 결과는 <b>교사 대시보드</b>에서 봐요: <a href="dashboard.html">dashboard.html</a></p>
  <h3 style="margin-top:18px">이 기기에서 모든 단계 열기</h3><p class="muted">전학생이나 복습용으로 이 기기의 잠금을 풀 수 있어요. ${S.pin?'비밀번호를 넣어 주세요.':'처음이면 4자리 비밀번호를 정해요.'}</p>
  <div class="row"><input id="pin" inputmode="numeric" maxlength="4" placeholder="4자리" style="width:120px"><button class="ghost" id="fr">${S.free?'다시 잠그기':'모든 단계 열기'}</button><button class="ghost" id="rs">이 기기 기록 지우기</button></div><div class="err" id="pmsg"></div></div></div>`;
  bindBack();const $=id=>document.getElementById(id);
  const pinOk=()=>{const v=$('pin').value;if(!/^\d{4}$/.test(v)){$('pmsg').textContent='4자리 숫자를 넣어 주세요.';return false}if(!S.pin){S.pin=v;save();return true}if(v!==S.pin){$('pmsg').textContent='비밀번호가 달라요.';return false}return true};
  $('fr').onclick=()=>{if(!pinOk())return;S.free=!S.free;save();teacher()};
  let arm=false;$('rs').onclick=e=>{if(!pinOk())return;if(!arm){arm=true;e.target.textContent='한 번 더 누르면 지워져요';return}const keep={cls:S.cls,clsName:S.clsName,no:S.no,name:S.name,pin:S.pin,q:S.q};S=Object.assign(blank(),keep);save();V={view:'home'};render()};
}

/* ---------- 수학 도우미 챗봇 ---------- */
const plainL=(h,n)=>String(h||'').replace(/<span class="fr"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g,'$1/$2').replace(/<table[\s\S]*?<\/table>/g,' [표] ').replace(/<svg[\s\S]*?<\/svg>/g,' [그림] ').replace(/<[^>]+>/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim().slice(0,n);
const fracView=t=>esc(t).replace(/(\d+)(과|와) (\d+)\/(\d+)/g,(m,w,j,a,b)=>`${w}${fr(a,b)}`).replace(/(\d+)\/(\d+)/g,(m,a,b)=>fr(a,b)).replace(/\n/g,'<br>');
let CH={key:'',msgs:[],busy:false,open:false};
function askCtx(){const v=V.view;let sid=V.sid,rid=V.rid||(v==='rlearn'?V.rid:null),where='학습 지도',card='',problem='',mode='home',key='home';
  if(rid&&RID[rid]){const r=RID[rid];where=`${r.gr} ${r.un} · ${r.t} (전시학습)`;card=plainL(r.card,500);key='r:'+rid;mode='review'}
  else if(sid&&SID[sid]){const s=SID[sid],u=UID[s.u];where=`${u.sem} ${u.t} · ${s.t}`;card=plainL(s.card,500);key='s:'+sid;mode=v==='explain'?'explain':v==='quiz'?'quiz':'home'}
  if(v==='quiz'&&V.set&&V.set[V.i]){const p=V.set[V.i];problem=plainL(p.q,240)+(p.opts?' 보기: '+p.opts.map(o=>plainL(o,40)).join(' / '):'');mode=V.rid?'review':'quiz'}
  return{where,card,problem,mode,key,stage:rid||sid||'home'}}
function updateAsk(){let b=document.getElementById('askbtn');const show=!PREVIEW&&S.cls&&S.pin&&!['start','gradePick','semPick','login','confirm'].includes(V.view)&&!(V.view==='quiz'&&V.exam);
  if(!b){document.body.insertAdjacentHTML('beforeend',`<button id="askbtn" aria-expanded="false" aria-controls="askpan"><span aria-hidden="true">?</span> 질문하기</button>
  <section id="askpan" role="dialog" aria-label="수학 도우미" hidden><header><img class="av sm" src="media/char/minji.webp" alt="" width="36" height="36"><b>수학 도우미</b><span class="muted" id="askwhere"></span><button id="askx" class="ghost" aria-label="닫기">✕</button></header>
  <div id="asklog" aria-live="polite"></div><div id="asksug"></div><form id="askf"><textarea id="askq" rows="2" maxlength="300" placeholder="헷갈리는 것을 물어보세요"></textarea><button id="asksend">보내기</button></form><div class="muted" style="font-size:12px;padding:0 12px 10px">정답은 알려 주지 않아요. 대신 생각하는 길을 같이 찾아요. 질문은 선생님도 볼 수 있어요. <a href="#" id="askhist">지난 질문 보기</a></div></section>`);
    b=document.getElementById('askbtn');b.onclick=()=>toggleAsk(!CH.open);document.getElementById('askx').onclick=()=>toggleAsk(false);
    document.getElementById('askhist').onclick=e=>{e.preventDefault();toggleAsk(false);V={view:'myasks'};render();try{scrollTo(0,0)}catch(_){}};
    document.getElementById('askf').onsubmit=e=>{e.preventDefault();sendAsk(document.getElementById('askq').value)};
    document.getElementById('askq').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();sendAsk(e.target.value)}};}
  b.hidden=!show;if(!show)toggleAsk(false);else if(CH.open)drawAsk()}
function toggleAsk(o){CH.open=o;const p=document.getElementById('askpan'),b=document.getElementById('askbtn');if(!p)return;p.hidden=!o;b.setAttribute('aria-expanded',String(o));if(o){drawAsk();setTimeout(()=>document.getElementById('askq').focus(),0)}}
function drawAsk(){const c=askCtx();if(CH.key!==c.key){CH.key=c.key;CH.msgs=[]}
  document.getElementById('askwhere').textContent=c.where;
  const log=document.getElementById('asklog');
  log.innerHTML=`<div class="bub ai">헷갈리는 걸 편하게 물어보세요! 정답 대신 힌트와 질문으로 같이 생각해 볼게요.</div>`+CH.msgs.map(m=>`<div class="bub ${m.role==='user'?'me':'ai'}${m.flag?' flag':''}">${m.role==='user'?esc(m.text):fracView(m.text)+(m.dg&&typeof DG!=='undefined'?DG.live(m.dg,!m.played):'')}</div>`).join('')+(CH.busy?'<div class="bub ai">생각하는 중…</div>':'');CH.msgs.forEach(m=>{if(m.dg)m.played=true});
  log.scrollTop=log.scrollHeight;
  const sug=c.mode==='quiz'||c.mode==='review'?['이 문제는 어디서부터 생각해요?','힌트 하나만 주세요','그림으로 보여 주세요']:c.mode==='explain'?['무엇을 꼭 써야 할까요?','이 개념이 왜 그렇게 돼요?','그림으로 보여 주세요']:['이 개념이 무슨 뜻이에요?','예를 하나 더 보여 주세요','그림으로 보여 주세요'];
  document.getElementById('asksug').innerHTML=CH.msgs.length?'':sug.map(t=>`<button type="button" class="ghost">${esc(t)}</button>`).join('');
  document.querySelectorAll('#asksug button').forEach(x=>x.onclick=()=>sendAsk(x.textContent));
  document.getElementById('asksend').disabled=CH.busy}
async function sendAsk(text){text=String(text||'').trim();if(!text||CH.busy)return;const c=askCtx();if(CH.key!==c.key){CH.key=c.key;CH.msgs=[]}
  const hist=CH.msgs.slice(-6);CH.msgs.push({role:'user',text});CH.busy=true;document.getElementById('askq').value='';drawAsk();
  let msg='';
  try{const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),20000);
    const r=await fetch(`${MH_CFG.url}/functions/v1/mh-ask`,{method:'POST',signal:ctl.signal,headers:{'Content-Type':'application/json',apikey:MH_CFG.key,Authorization:'Bearer '+MH_CFG.key},body:JSON.stringify({cls:S.cls,no:S.no,pin:S.pin,name:S.name,stage:c.stage,q:text,ctx:{where:c.where,card:c.card,problem:c.problem,mode:c.mode},history:hist})});
    clearTimeout(tm);const j=await r.json();
    if(j.ok){const fx=DG.fix(j.answer,j.diagram);CH.msgs.push({role:'assistant',text:fx.a,flag:j.flag,dg:fx.dg});S.asks.unshift({stage:c.stage,created_at:new Date().toISOString(),q:text,a:fx.a,dg:fx.dg});S.asks=S.asks.slice(0,100);save()}
    else msg=j.error==='too many'?'질문을 많이 했어요. 10분쯤 쉬었다가 다시 물어봐요. 급하면 선생님께 물어봐요!':j.error==='wrong pin'?'비밀번호가 바뀌었어요. 이름 옆 "바꾸기"를 눌러 다시 들어와 주세요.':'지금은 답하기 어려워요. 선생님께 물어봐요.'}
  catch(e){msg='인터넷 연결을 확인해 주세요. 안 되면 선생님께 물어봐요.'}
  if(msg)CH.msgs.push({role:'assistant',text:msg});
  CH.busy=false;drawAsk()}
render();flush();
}
