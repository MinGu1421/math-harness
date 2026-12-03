/* 문제에 그림 붙이기: 만들어진 문제 글에서 숫자를 읽어 그림을 덧붙인다.
   구하는 값은 그림에 ?로만 표시해서 정답이 드러나지 않게 한다. */
(()=>{
const txt=q=>String(q).replace(/<svg[\s\S]*?<\/svg>/g,'').replace(/<span class="fr"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g,'$1/$2').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const num=v=>Number(String(v).replace(/,/g,''));
function add(id,gi,fn){const s=SID[id]||RID[id];if(!s||!s.g[gi])return;const g0=s.g[gi];
  s.g[gi]=()=>{const p=g0();try{const f=fn(txt(p.q),p);if(typeof f==='string'&&f)p.q+=f}catch(e){}return p}}
const m=(re,t)=>t.match(re)||[];
const POLY={'삼각형':3,'사각형':4,'오각형':5,'육각형':6,'칠각형':7,'팔각형':8,'구각형':9,'십각형':10};
const polyN=nm=>POLY[String(nm).replace(/^정/,'')];
const unit=t=>/ m(\b|인|²| )/.test(t)&&!/cm/.test(t)?'m':'cm';
const ICONS=p=>{p.opts=p.opts.map(o=>DG.icon(o)+o);return ''};
const NOTE='<p class="muted" style="margin:0;font-size:13px">그림의 각도와 길이는 실제와 다를 수 있어요.</p>';

/* ── 5-1 다각형의 둘레와 넓이 ── */
add('p1',1,(t,p)=>{const[,L,nm]=m(/둘레가 (\d+) (?:cm|m)인 (정\S+?)의/,t);const k=polyN(nm);return k?DG.shape('poly',k,'?',null,{u:unit(t)}):''});
add('p1',3,t=>{const[,a,nm]=m(/한 변이 (\d+) (?:cm|m)인 (정\S+?) 모양/,t);const k=polyN(nm);return k?DG.shape('poly',k,a,null,{u:'m'}):''});
add('p2',1,t=>{const[,a,b]=m(/이웃한 두 변의 길이가 (\d+) cm, (\d+) cm인 평행사변형/,t);return a?DG.shape('paras',+a,+b):''});
add('p2',2,t=>{const[,a]=m(/한 변이 (\d+) cm인 마름모/,t);return a?DG.shape('rhoms',+a):''});
add('p2',3,(t,p)=>{const[,L,a]=m(/둘레가 (\d+) cm이고 가로가 (\d+) cm/,t);return a?DG.shape('rect',+a,p.a,null,{lb:'?'}):''});
add('p3',0,t=>{const[,c,r]=m(/가로로 (\d+)개씩 (\d+)줄/,t);return c?DG.grid(+c,+r,0,0,{}):''});
add('p3',2,t=>{const[,c,r]=m(/가로 (\d+)칸, 세로 (\d+)칸/,t);return c?DG.grid(+c,+r,0,0,{hole:[+c-1,0]}):''});
add('p4',1,t=>{const[,a]=m(/한 변이 (\d+) cm인 정사각형/,t);return a?DG.shape('square',+a,null,null,{one:true}):''});
add('p4',2,(t,p)=>{const[,A,a]=m(/넓이가 (\d+) cm²이고 가로가 (\d+) cm/,t);return a?DG.shape('rect',+a,p.a,null,{lb:'?'}):''});
add('p4',3,t=>{const[,a,b]=m(/가로 (\d+) cm, 세로 (\d+) cm인 직사각형/,t);return a?DG.shape('rect',+a,+b):''});
add('p5',3,t=>{const[,a,b]=m(/가로 (\d+) m, 세로 (\d+) m/,t);return a?DG.shape('rect',+a,+b,null,{u:'m'}):''});
add('p6',1,(t,p)=>{const[,A,a]=m(/넓이가 (\d+) cm²이고 밑변이 (\d+) cm인 평행사변형/,t);return a?DG.shape('para',+a,null,p.a,{lh:'?'}):''});
add('p7',1,(t,p)=>{const[,A,a]=m(/넓이가 (\d+) cm²이고 밑변이 (\d+) cm인 삼각형/,t);return a?DG.shape('tri',+a,null,p.a,{lh:'?'}):''});
add('p7',2,t=>{const[,a,h]=m(/밑변 (\d+) cm, 높이 (\d+) cm인 삼각형/,t);return a?DG.shape('tri',+a,null,+h):''});
add('p8',1,(t,p)=>{const[,A,a]=m(/넓이가 (\d+) cm²이고 한 대각선이 (\d+) cm/,t);return a?DG.shape('rhom',+a,p.a,null,{lb:'?'}):''});
add('p8',2,t=>{const[,a,b]=m(/두 대각선이 (\d+) cm, (\d+) cm인 마름모/,t);return a?DG.shape('rhom',+a,+b):''});
add('p8',3,t=>{const[,a,b]=m(/두 대각선이 (\d+) cm, (\d+) cm인 마름모/,t);return a?DG.shape('rhom',+a,+b):''});
add('p9',1,(t,p)=>{const[,A,a,b]=m(/넓이가 (\d+) cm², 윗변 (\d+) cm, 아랫변 (\d+) cm/,t);return a?DG.shape('trap',+a,+b,p.a,{lh:'?'}):''});
add('p9',2,t=>{const[,a,b,h]=m(/윗변 (\d+) cm, 아랫변 (\d+) cm, 높이 (\d+) cm/,t);return a?DG.shape('trap',+a,+b,+h):''});
add('p9',3,t=>{const[,a,b,h]=m(/윗변이 (\d+) m, 아랫변이 (\d+) m, 높이가 (\d+) m/,t);return a?DG.shape('trap',+a,+b,+h,{u:'m'}):''});

/* ── 5-2 수의 범위와 어림하기: 수직선 ── */
const rangeLine=t=>{const r=m(/(\d+) (이상|초과) (\d+) (이하|미만)/,t);if(!r.length)return'';const a=+r[1],b=+r[3],lo=Math.max(0,a-2),hi=b+2,span=hi-lo;
  return DG.line(lo,hi,1,{labelEvery:span>24?5:span>12?2:1,range:{a,b,ia:r[2]==='이상',ib:r[4]==='이하'}})};
[['s1',0],['s2',0],['s3',0],['s3',1]].forEach(([id,i])=>add(id,i,rangeLine));
const oneSide=t=>{const r=m(/(\d+) (이상|이하|초과|미만)인 수는/,t);if(!r.length)return'';const a=+r[1],k=r[2],lo=Math.max(0,a-6),hi=a+6;
  return DG.line(lo,hi,1,{labelEvery:2,range:k==='이상'||k==='초과'?{a,ia:k==='이상'}:{b:a,ib:k==='이하'}})};
add('s1',1,oneSide);add('s2',1,oneSide);
const PLACE={'천':1000,'백':100,'십':10,'일':1,'소수 첫째':0.1,'소수 둘째':0.01};
const roundLine=t=>{const r=m(/([\d.,]+)을\(를\) (올림|버림|반올림)하여 (천|백|십|일|소수 첫째|소수 둘째) 자리까지/,t);if(!r.length)return'';
  const x=num(r[1]),u=PLACE[r[3]],dec=Math.max(0,-Math.floor(Math.log10(u))+1),f=v=>+v.toFixed(dec+1);const lo=f(Math.floor(x/u+1e-9)*u),hi=f(lo+u);
  const fmt=v=>u<1?v.toFixed(dec):String(Math.round(v));const marks=[{v:x,label:r[1],c:'#e8833a'}];if(r[2]==='반올림')marks.push({v:f(lo+u/2),c:'#6b7280'});
  return DG.line(lo,hi,u/10,{labelEvery:5,fmt,marks})};
[['s4',0],['s4',2],['s5',0],['s5',3],['s6',0],['s6',1],['s6',3]].forEach(([id,i])=>add(id,i,roundLine));

/* ── 5-2 합동과 대칭 ── */
add('g1',2,t=>{const[,nm]=m(/두 (\S+각형)에서/,t);const k=POLY[nm];if(!k)return'';const one=DG.reg(k);return `<div class="figs">${one}${one}</div>`});
add('g2',0,t=>{const[,p,a,q]=m(/변 (\S\S)이 (\d+) cm이면 변 (\S\S)은/,t);return p?DG.tri2({s1:{[p]:a+' cm'},s2:{[q]:'?'}}):''});
add('g2',1,t=>{const[,p,a,q]=m(/각 (\S\S\S)이 (\d+)°이면 각 (\S\S\S)은/,t);return p?DG.tri2({a1:{[p]:a+'°'},a2:{[q]:'?'}})+NOTE:''});
add('g2',2,t=>{const s=m(/네 변이 (\d+) cm, (\d+) cm, (\d+) cm, (\d+) cm/,t);if(!s.length)return'';return DG.quad2({s1:{'ㄱㄴ':s[1]+' cm','ㄴㄷ':s[2]+' cm','ㄷㄹ':s[3]+' cm','ㄹㄱ':s[4]+' cm'}})});
add('g2',3,t=>{const[,a,b]=m(/각 ㄱ이 (\d+)°, 각 ㄴ이 (\d+)°/,t);return a?DG.tri2({a1:{'ㄱ':a+'°','ㄴ':b+'°'},a2:{'ㅂ':'?'}})+NOTE:''});
add('g3',0,(t,p)=>ICONS(p));
add('g3',1,t=>{const[,nm]=m(/^(정\S+각형)의 대칭축/,t.trim());const k=polyN(nm);return k?DG.reg(k):''});
add('g3',2,t=>DG.one(t.trim()));
add('g3',3,()=>`<svg class="dg" viewBox="0 0 200 150" width="200" style="display:block;margin:8px 0" role="img" aria-label="원"><circle cx="100" cy="75" r="62" fill="#e9effc" stroke="#2457c5" stroke-width="1.8"/></svg>`);
add('g4',0,t=>{const[,a]=m(/선분 ㄴㅅ이 (\d+) cm/,t);return a?DG.lsym({seg:['ㄴ','ㅂ'],mid:'ㅅ',half:a+' cm',whole:'? cm'}):''});
add('g4',2,t=>{const[,a]=m(/거리가 (\d+) cm/,t);return a?DG.lsym({seg:['ㄷ','ㅁ'],half:'?',whole:a+' cm'}):''});
add('g4',3,t=>{const[,a]=m(/각 ㄱㄴㄷ이 (\d+)°/,t);return a?DG.lsym({mode:'hex',ang:{'ㄱㄴㄷ':a+'°','ㅁㄹㅂ':'?'}})+NOTE:''});
add('g5',0,(t,p)=>ICONS(p));
add('g5',3,(t,p)=>ICONS(p));
add('g6',0,t=>{const[,a]=m(/선분 ㄱㅇ이 (\d+) cm/,t);return a?DG.psym({segs:[['ㄱ','ㅇ',a+' cm'],['ㅇ','ㄷ','?']]}):''});
add('g6',1,t=>{const[,a]=m(/선분이 (\d+) cm/,t);return a?DG.psym({segs:[['ㄴ','ㅇ','?']]})+`<p class="muted" style="margin:0">선분 ㄴㄹ = ${a} cm</p>`:''});
add('g6',2,t=>{const[,a]=m(/변 ㄱㄴ이 (\d+) cm/,t);return a?DG.psym({sides:{'ㄱㄴ':a+' cm','ㄷㄹ':'?'}}):''});
add('g6',3,t=>{const[,a]=m(/각 ㄱㄴㄷ이 (\d+)°/,t);return a?DG.psym({obtuse:+a>90,ang:{'ㄱㄴㄷ':a+'°','ㄷㄹㄱ':'?'}}):''});

/* ── 5-2 직육면체 ── */
const cub=t=>{const[,a,b,c]=m(/가로 (\d+) cm, 세로 (\d+) cm, 높이 (\d+) cm/,t);return a?DG.box(+a,+b,+c):''};
add('b1',0,()=>DG.box(5,3,4,{lab:false}));
add('b1',2,t=>{const[,a]=m(/한 모서리가 (\d+) cm/,t);return a?DG.box(+a,+a,+a,{only:true}):''});
add('b2',0,()=>DG.box(5,3,4,{lab:false}));
add('b2',2,()=>DG.box(5,3,4,{lab:false}));
add('b3',0,()=>DG.box(5,3,4,{lab:false}));
add('b3',1,()=>DG.box(5,3,4,{lab:false}));
add('b3',2,cub);add('b3',3,cub);add('b5',0,cub);add('b5',2,cub);
add('b4',1,t=>{const[,a]=m(/한 모서리가 (\d+) cm/,t);return a?netSvg(NETS[0],['','','','','',''])+`<p class="muted" style="margin:0">한 모서리 ${a} cm</p>`:''});

/* ── 5-2 평균과 가능성 ── */
const vals=s=>s.split(/[,，]\s*/).map(x=>num(x)).filter(x=>!isNaN(x));
add('v1',0,t=>{const[,s]=m(/^([\d, ]+)의 평균은/,t.trim());return s?DG.avg(vals(s),{noAvg:true}):''});
add('v1',3,t=>{const r=m(/(\d+)개, (\d+)개, (\d+)개예요/,t);return r.length?DG.avg([+r[1],+r[2],+r[3]],{noAvg:true,labels:['1모둠','2모둠','3모둠']}):''});
add('v2',0,t=>{const[,s]=m(/기록이 ([\d번, ]+)이에요/,t);return s?DG.avg(vals(s.replace(/번/g,'')),{noAvg:true}):''});
add('v3',2,t=>{const[,s]=m(/^([\d, ]+)의 평균은/,t.trim());return s?DG.avg(vals(s)):''});
const balls=t=>{const g=[];t.replace(/(흰|검은|빨간|파란|노란|초록) (?:공|구슬)(?:만)? (\d+)개/g,(_,c,n)=>{g.push({c,n:+n})});return g};
add('v4',1,t=>{const g=balls(t);return g.length?DG.bags([{groups:g}]):''});
add('v4',2,t=>{const g=balls(t);return g.length?DG.bags([{groups:g}]):''});
add('v4',3,t=>{const g=balls(t);return g.length?DG.bags([{groups:g}]):''});
add('v5',0,t=>{const[a,b]=t.split('/');const ga=balls(a),gb=balls(b);return ga.length&&gb.length?DG.bags([{title:'주머니 가',groups:ga},{title:'주머니 나',groups:gb}]):''});
add('v5',1,t=>{const[,k]=m(/빨간색 (\d+)칸/,t);return k?DG.spinner([{c:'빨간',n:+k},{c:'노란',n:4-k}]):''});
add('v5',3,t=>{const g=balls(t);return g.length?DG.bags([{title:'넣기 전',groups:g}]):''});
add('v6',3,t=>{const g=balls(t);return g.length?DG.bags([{groups:g}]):''});

/* ── 전시학습(1~4학년) 도형·그래프 ── */
const cells=q=>[...String(q).matchAll(/<t[hd]>(.*?)<\/t[hd]>/g)].map(x=>x[1]);
const tbl=q=>{const c=cells(q);const n=c.length/2;return{head:c.slice(1,n),vals:c.slice(n+1).map(num),unit:(c[n].match(/\((.*?)\)/)||[])[1]}};
[0,1,2].forEach(i=>add('r_bar',i,(t,p)=>{const d=tbl(p.q);if(!d.head.length)return'';p.q=p.q.replace(/<table[\s\S]*?<\/table>/,'');return DG.barChart(d.head,d.vals,{unit:'명'})}));
[0,1].forEach(i=>add('r_line',i,(t,p)=>{const d=tbl(p.q);if(!d.head.length)return'';p.q=p.q.replace(/<table[\s\S]*?<\/table>/,'');return DG.lineChart(d.head,d.vals,{unit:d.unit})}));
add('r_circle',0,t=>{const[,r]=m(/반지름이 (\d+) cm/,t);return r?DG.circle({r:r+' cm',d:'?'}):''});
add('r_circle',1,t=>{const[,d]=m(/지름이 (\d+) cm/,t);return d?DG.circle({d:d+' cm',r:'?'}):''});
add('r_tri',0,t=>{const[,a]=m(/한 각이 (\d+)°/,t);return a?DG.iso({top:a+'°',base:'?',base2:''})+NOTE:''});
add('r_tri',2,t=>{const[,a,b]=m(/각각 (\d+) cm, 나머지 한 변이 (\d+) cm/,t);return a?DG.iso({leg:a+' cm',bot:b+' cm'}):''});
add('r_angle',0,t=>{const[,a,b]=m(/두 각이 (\d+)°, (\d+)°/,t);return a?DG.angPoly([a+'°',b+'°','?'])+NOTE:''});
add('r_angle',1,t=>{const[,a,b,c]=m(/세 각이 (\d+)°, (\d+)°, (\d+)°/,t);return a?DG.angPoly([a+'°',b+'°',c+'°','?'])+NOTE:''});
add('r_quad',2,t=>{const[,a,b]=m(/한 변이 (\d+) cm, 이웃한 변이 (\d+) cm/,t);return a?DG.shape('paras',+a,+b,null,{lt:'?'}):''});
add('r_rect',2,t=>{const[,a]=m(/한 변이 (\d+) cm인 정사각형/,t);return a?DG.shape('square',+a,null,null,{one:true}):''});
add('r_poly',1,t=>{const[,nm]=m(/^(\S+각형)에 그을/,t.trim());const k=POLY[nm];return k?DG.reg(k):''});
})();
