/* 문제 중복 막기: 한 묶음(변형 문제 5개, 전시학습 4개, 시험, 시험 대비 연습) 안에서 같은 문제가 두 번 나오지 않게 하고,
   바로 앞 묶음에 나온 문제도 되도록 피한다. 같은 문제 = 문제 글(그림 포함)과 정답이 모두 같은 것. */
const qKey=p=>p.q+'|'+(p.k==='mc'?p.opts[p.ans]:p.k==='frac'?(p.ans||[]).join('/'):p.a);
const LASTSET={};
/* 분수로 답하는 문제에는 기약분수로 쓰라는 안내를 꼭 붙인다 (채점은 c4 grade: 약분이 덜 되면 오답) */
const fracNote=p=>{if(p.k==='frac'&&!p.ex&&!/기약분수로/.test(p.q))p.q+=`<p class="muted" style="margin:6px 0 0">답이 분수이면 꼭 <b>기약분수</b>로 쓰세요${p.mixed?'. 1보다 크면 <b>대분수</b>로 써요':''}.</p>`;return p};               /* 묶음 이름 → 바로 앞 묶음의 문제 열쇠들 (이 기기, 이번 접속 동안) */
/* gens: [{f, gi}] 후보 생성기, n: 문제 수, slots: 자리마다 먼저 쓸 생성기 순서, extra: 문제에 붙일 값 */
function uniqueSet(name,gens,n,slots,extra){
  const prev=LASTSET[name]||new Set(),seen=new Set(),out=[];
  const tryGen=(g,avoidPrev,tries)=>{for(let t=0;t<tries;t++){const p=fracNote(g.f());const k=qKey(p);if(seen.has(k)||(avoidPrev&&prev.has(k)))continue;return Object.assign(p,{gi:g.gi},extra(g))}return null};
  for(let i=0;i<n;i++){const first=slots[i%slots.length];let p=null;
    for(const avoidPrev of [true,false]){
      p=tryGen(first,avoidPrev,30);if(p)break;
      for(const g of shuffle(gens.filter(x=>x!==first))){p=tryGen(g,avoidPrev,15);if(p)break}
      if(p)break}
    if(!p)p=Object.assign(fracNote(first.f()),{gi:first.gi},extra(first));   /* 문제 종류가 정말 모자랄 때만 */
    seen.add(qKey(p));out.push(p)}
  LASTSET[name]=seen;return out}

makeRound=function(sid){const s=SID[sid],gens=s.g.map((f,gi)=>({f,gi}));let idx=shuffle([...gens]);while(idx.length<5)idx=idx.concat(shuffle([...gens]));
  return uniqueSet('round:'+sid,gens,5,idx.slice(0,5),()=>({sid}))};
makeReview=function(rid,from){const r=RID[rid],gens=r.g.map((f,gi)=>({f,gi}));
  return shuffle(uniqueSet('review:'+rid,gens,Math.min(4,Math.max(4,gens.length)),shuffle([...gens]),()=>({sid:from,rid})))};
makeExPractice=function(sids){const list=sids.length?sids:[];const gens=list.flatMap(id=>SID[id].g.map((f,gi)=>({f,gi,sid:id})));
  const slots=[...Array(5)].map((_,i)=>{const id=list[i%list.length];return pick(gens.filter(g=>g.sid===id))});
  return shuffle(uniqueSet('xpr:'+list.join(','),gens,5,slots,g=>({sid:g.sid})))};
makeExam=function(xid){const x=XID[xid],us=x.units,base=Math.floor(x.n/us.length);const cnt={};us.forEach(u=>cnt[u]=base);shuffle(us).slice(0,x.n-base*us.length).forEach(u=>cnt[u]++);
  const gens=us.flatMap(u=>byUnit(u).flatMap(s=>s.g.map((f,gi)=>({f,gi,sid:s.id,u}))));const slots=[];
  for(const u of us){const st=shuffle(byUnit(u));for(let i=0;i<cnt[u];i++){const s=st[i%st.length];slots.push(pick(gens.filter(g=>g.sid===s.id)))}}
  return shuffle(uniqueSet('exam:'+xid,gens,slots.length,slots,g=>({sid:g.sid,u:g.u})))};
