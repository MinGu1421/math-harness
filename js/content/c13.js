/* 6학년 공통 도우미 + 6-1 (1): 분수의 나눗셈, 각기둥과 각뿔, 소수의 나눗셈 */
const rd=(v,k=6)=>Math.round(v*10**k)/10**k;
const dd=v=>String(rd(v));
const PN={3:'삼각',4:'사각',5:'오각',6:'육각',7:'칠각',8:'팔각',9:'구각',10:'십각'};

/* 6학년 그림: 숫자만 받아 SVG를 그림 (DG와 같은 색) */
const G6=(()=>{
const C={s:'#2457c5',f:'#6f95e6',l:'#e9effc',t:'#1f2430',m:'#6b7280',o:'#e8833a',ol:'#fde7d6'};
const PAL=['#6f95e6','#e8833a','#4bb383','#d6a72b','#b678d6','#e06b8b','#5bc0c9'];
const X=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const wrap=(w,h,b,lab)=>`<svg class="dg" viewBox="0 0 ${w} ${h}" width="${Math.min(w,340)}" style="max-width:100%;display:block;margin:8px 0" role="img" aria-label="${X(lab||'그림')}">${b}</svg>`;
const T=(px,py,s,o={})=>`<text x="${px.toFixed?px.toFixed(1):px}" y="${py.toFixed?py.toFixed(1):py}" font-size="${o.fs||13}" text-anchor="${o.a||'middle'}" fill="${o.c||C.t}"${o.b?' font-weight="700"':''}>${X(s)}</text>`;
const L=(a,b,dash,c,w)=>`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${c||C.s}" stroke-width="${w||1.8}"${dash?' stroke-dasharray="5 4"':''}/>`;
const P=pts=>pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
const capT=(o,W,H)=>o.cap?T(W/2,H-6,o.cap,{fs:12,c:C.m}):'';
/* 밑면: 타원 위의 정다각형 꼭짓점 (뒤쪽은 숨은 선) */
function ring(n,cx,cy,rx,ry){const pts=[...Array(n)].map((_,i)=>{const a=Math.PI/2+0.35+i*2*Math.PI/n;return[cx+rx*Math.cos(a),cy+ry*Math.sin(a)]});
 const xs=pts.map(p=>p[0]),mn=Math.min(...xs),mx=Math.max(...xs);
 const hid=pts.map(p=>p[1]<cy-0.5&&p[0]!==mn&&p[0]!==mx);
 const edge=i=>{const j=(i+1)%n,a=pts[i],b=pts[j];return{a,b,hid:hid[i]||hid[j]||(a[1]+b[1])/2<cy-0.5}};
 return{pts,hid,edges:[...Array(n)].map((_,i)=>edge(i))}}
function prism(n,o={}){n=Math.max(3,Math.min(8,n|0));const W=280,H=o.cap?220:200,cx=140,t=46,b=150,rx=88,ry=26;
 const top=ring(n,cx,t,rx,ry),bot=ring(n,cx,b,rx,ry);let s=`<polygon points="${P(top.pts)}" fill="${C.l}" stroke="none"/>`;
 bot.edges.forEach(e=>s+=L(e.a,e.b,e.hid));top.pts.forEach((p,i)=>s+=L(p,bot.pts[i],bot.hid[i]));top.edges.forEach(e=>s+=L(e.a,e.b,false));
 if(o.h)s+=T(cx+rx+6,(t+b)/2,o.h,{a:'start',b:1,c:C.o});
 return wrap(W,H,s+capT(o,W,H),`${PN[n]}기둥`)}
function pyramid(n,o={}){n=Math.max(3,Math.min(8,n|0));const W=280,H=o.cap?220:200,cx=140,ap=[cx,22],b=154,rx=92,ry=28;
 const bot=ring(n,cx,b,rx,ry);let s=`<polygon points="${P(bot.pts)}" fill="${C.l}" stroke="none"/>`;
 bot.edges.forEach(e=>s+=L(e.a,e.b,e.hid));bot.pts.forEach((p,i)=>s+=L(ap,p,bot.hid[i]));
 if(o.h){s+=L(ap,[cx,b],true,C.o,1.6)+T(cx+6,(ap[1]+b)/2,o.h,{a:'start',b:1,c:C.o})}
 s+=`<circle cx="${ap[0]}" cy="${ap[1]}" r="3" fill="${C.t}"/>`;
 return wrap(W,H,s+capT(o,W,H),`${PN[n]}뿔`)}
const arc=(cx,cy,rx,ry,front)=>`<path d="M ${cx-rx} ${cy} A ${rx} ${ry} 0 0 ${front?0:1} ${cx+rx} ${cy}" fill="none" stroke="${C.s}" stroke-width="1.8"${front?'':' stroke-dasharray="5 4"'}/>`;
function cyl(o={}){const W=260,H=o.cap?230:210,cx=130,t=40,b=170,rx=70,ry=20;
 let s=`<rect x="${cx-rx}" y="${t}" width="${rx*2}" height="${b-t}" fill="${C.l}"/><ellipse cx="${cx}" cy="${b}" rx="${rx}" ry="${ry}" fill="${C.l}"/>`+arc(cx,b,rx,ry,false)+arc(cx,b,rx,ry,true)
  +L([cx-rx,t],[cx-rx,b])+L([cx+rx,t],[cx+rx,b])+`<ellipse cx="${cx}" cy="${t}" rx="${rx}" ry="${ry}" fill="#fff" stroke="${C.s}" stroke-width="1.8"/>`;
 if(o.r){s+=`<circle cx="${cx}" cy="${t}" r="2.5" fill="${C.t}"/>`+L([cx,t],[cx+rx,t],false,C.o,2)+T(cx+rx/2,t-5,o.r,{b:1,c:C.o,fs:12})}
 if(o.h)s+=T(cx+rx+6,(t+b)/2,o.h,{a:'start',b:1,c:C.o});
 return wrap(W,H,s+capT(o,W,H),'원기둥')}
function cone(o={}){const W=260,H=o.cap?230:210,cx=130,ap=[cx,22],b=168,rx=74,ry=21;
 let s=`<polygon points="${P([ap,[cx-rx,b],[cx+rx,b]])}" fill="${C.l}"/><ellipse cx="${cx}" cy="${b}" rx="${rx}" ry="${ry}" fill="${C.l}"/>`+arc(cx,b,rx,ry,false)+arc(cx,b,rx,ry,true)+L(ap,[cx-rx,b])+L(ap,[cx+rx,b]);
 if(o.h)s+=L(ap,[cx,b],true,C.o,1.6)+T(cx-6,(ap[1]+b)/2+10,o.h,{a:'end',b:1,c:C.o});
 if(o.r)s+=L([cx,b],[cx+rx,b],false,C.o,2)+T(cx+rx/2,b+16,o.r,{b:1,c:C.o,fs:12});
 if(o.sl)s+=T(cx+rx/2+12,(ap[1]+b)/2-4,o.sl,{a:'start',b:1,c:C.o});
 return wrap(W,H,s+capT(o,W,H),'원뿔')}
function sphere(o={}){const W=240,H=o.cap?220:200,cx=120,cy=100,R=78;
 let s=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${C.l}" stroke="${C.s}" stroke-width="1.8"/>`+arc(cx,cy,R,20,false)+arc(cx,cy,R,20,true)+`<circle cx="${cx}" cy="${cy}" r="3" fill="${C.t}"/>`;
 if(o.r)s+=L([cx,cy],[cx+R*.7,cy-R*.71],false,C.o,2)+T(cx+R*.38+8,cy-R*.36-6,o.r,{a:'start',b:1,c:C.o});
 return wrap(W,H,s+capT(o,W,H),'구')}
/* 쌓기나무: hts[행][열] = 높이 (행은 앞쪽으로, 열은 오른쪽으로) */
function cubes(hts,o={}){const s0=24,c=.866,rows=hts.length,cols=Math.max(...hts.map(r=>r.length)),mz=Math.max(1,...hts.flat());
 const W=Math.max(200,(rows+cols)*s0*c+40),ox=20+rows*s0*c,oy=14+mz*s0;
 const pt=(x,y,z)=>[ox+(x-y)*s0*c,oy+(x+y)*s0*.5-z*s0];const list=[];
 hts.forEach((r,y)=>r.forEach((h,x)=>{for(let z=0;z<h;z++)list.push([x,y,z])}));list.sort((a,b)=>(a[0]+a[1])-(b[0]+b[1])||a[2]-b[2]);
 let s='';const face=(ps,f)=>s+=`<polygon points="${P(ps)}" fill="${f}" stroke="${C.s}" stroke-width="1.2" stroke-linejoin="round"/>`;
 list.forEach(([x,y,z])=>{face([pt(x,y,z+1),pt(x+1,y,z+1),pt(x+1,y+1,z+1),pt(x,y+1,z+1)],C.l);face([pt(x,y+1,z),pt(x+1,y+1,z),pt(x+1,y+1,z+1),pt(x,y+1,z+1)],'#c9d8f6');face([pt(x+1,y,z),pt(x+1,y+1,z),pt(x+1,y+1,z+1),pt(x+1,y,z+1)],C.f)});
 const Hh=oy+(rows+cols)*s0*.5+(o.cap?26:12);
 return wrap(Math.ceil(W),Math.ceil(Hh),s+capT(o,W,Hh),'쌓기나무')}
/* 위에서 본 모양에 높이 숫자 */
function topView(hts,o={}){const u=34,rows=hts.length,cols=Math.max(...hts.map(r=>r.length)),W=cols*u+40,H=rows*u+(o.cap?40:20);let s='';
 hts.forEach((r,y)=>r.forEach((h,x)=>{if(!h)return;s+=`<rect x="${20+x*u}" y="${10+y*u}" width="${u}" height="${u}" fill="${C.l}" stroke="${C.s}" stroke-width="1.4"/>`+(o.num===false?'':T(20+x*u+u/2,10+y*u+u/2+5,h,{b:1,fs:15}))}));
 return wrap(W,H,s+capT(o,W,H),'위에서 본 모양')}
/* 띠그래프 / 원그래프: items=[[이름, 백분율],...] */
function strip(items,o={}){const W=320,H=o.cap?96:76,X0=10,w=300;let s='',acc=0;
 items.forEach(([nm,p],i)=>{const x0=X0+acc*w/100,ww=p*w/100;s+=`<rect x="${x0.toFixed(1)}" y="16" width="${ww.toFixed(1)}" height="36" fill="${PAL[i%PAL.length]}" stroke="#fff" stroke-width="1.5"/>`;
  if(ww>34)s+=T(x0+ww/2,32,nm,{fs:11,c:'#fff',b:1})+T(x0+ww/2,47,p==='?'?'?':p+'%',{fs:11,c:'#fff'});acc+=+p||0});
 s+=`<rect x="${X0}" y="16" width="${w}" height="36" fill="none" stroke="${C.t}"/>`;
 return wrap(W,H,s+capT(o,W,H),'띠그래프')}
function pieG(items,o={}){const W=260,H=o.cap?240:220,cx=130,cy=108,R=90;let s='',a=-Math.PI/2;
 items.forEach(([nm,p],i)=>{const b=a+p/100*2*Math.PI,lg=p>50?1:0,mid=(a+b)/2;
  s+=`<path d="M ${cx} ${cy} L ${(cx+R*Math.cos(a)).toFixed(1)} ${(cy+R*Math.sin(a)).toFixed(1)} A ${R} ${R} 0 ${lg} 1 ${(cx+R*Math.cos(b)).toFixed(1)} ${(cy+R*Math.sin(b)).toFixed(1)} Z" fill="${PAL[i%PAL.length]}" stroke="#fff" stroke-width="1.5"/>`;
  if(p>=8)s+=T(cx+R*.6*Math.cos(mid),cy+R*.6*Math.sin(mid),nm,{fs:11,c:'#fff',b:1})+T(cx+R*.6*Math.cos(mid),cy+R*.6*Math.sin(mid)+14,p+'%',{fs:11,c:'#fff'});a=b});
 return wrap(W,H,s+capT(o,W,H),'원그래프')}
/* 전개도: 각기둥(n각형 밑면 2개 + 옆면 직사각형 n개) */
function prismNet(n,o={}){n=Math.max(3,Math.min(6,n|0));const a=34,h=56,X0=24,Y0=60,W=X0*2+n*a,H=Y0+h+64+(o.cap?20:0);let s='';
 for(let i=0;i<n;i++)s+=`<rect x="${X0+i*a}" y="${Y0}" width="${a}" height="${h}" fill="${C.l}" stroke="${C.s}" stroke-width="1.4"/>`;
 const poly=(cx,cy,up)=>{const r=a/(2*Math.sin(Math.PI/n));const pts=[...Array(n)].map((_,i)=>{const t=(up?1:-1)*Math.PI/2+Math.PI/n+i*2*Math.PI/n;return[cx+r*Math.cos(t),cy+r*Math.sin(t)]});return pts};
 const r=a/(2*Math.sin(Math.PI/n)),ap=r*Math.cos(Math.PI/n);
 s+=`<polygon points="${P(poly(X0+a/2,Y0-ap,true).map(p=>p))}" fill="#fff" stroke="${C.s}" stroke-width="1.4"/>`;
 s+=`<polygon points="${P(poly(X0+a/2,Y0+h+ap,false))}" fill="#fff" stroke="${C.s}" stroke-width="1.4"/>`;
 if(o.h)s+=T(X0+n*a+4,Y0+h/2+4,o.h,{a:'start',b:1,c:C.o});
 if(o.a)s+=T(X0+n*a-a/2,Y0+h+16,o.a,{b:1,c:C.o,fs:12});
 return wrap(W+50,H,s+capT(o,W+50,H),`${PN[n]}기둥의 전개도`)}
return{prism,pyramid,cyl,cone,sphere,cubes,topView,strip,pieG,prismNet,wrap,T,L,C}})();

UNITS.push(
 {id:'U13',no:'01',t:'분수의 나눗셈',need:[],sem:'6-1'},
 {id:'U14',no:'02',t:'각기둥과 각뿔',need:[],sem:'6-1'},
 {id:'U15',no:'03',t:'소수의 나눗셈',need:['U13'],sem:'6-1'});

ST.push(
/* ---------- U13 (6-1) 분수의 나눗셈 ---------- */
{id:'q1',u:'U13',c:'2차시',t:'(자연수)÷(자연수)의 몫을 분수로 (1)',slides:[1,2,3,4,5].map(n=>`media/q1/${n}.webp`),
 card:`<p>1 ÷ 4는 1을 똑같이 4로 나눈 것 중 하나 → ${fr(1,4)}</p><p>3 ÷ 4는 ${fr(1,4)}이 3개 → <b>${fr(3,4)}</b></p><p>(나누어지는 수) ÷ (나누는 수) = <span class="hl">${fr('나누어지는 수','나누는 수')}</span></p>${DG.bar(0,3,4,{cap:'3 ÷ 4 = 4분의 3'})}`,
 star:'나누어지는 수는 분자, 나누는 수는 분모로! 순서를 바꾸면 안 돼요.',
 model:'나누어지는 수는 분자에, 나누는 수는 분모에 써서 몫을 분수로 나타내요. 3÷4는 1÷4인 4분의 1이 3개라서 4분의 3이에요.',
 rub:[[/(나누어지는수|나눠지는수|나뉘는수).{0,8}분자|분자.{0,10}(나누어지는|나눠지는)/,'나누어지는 수는 분수의 어디에 쓰나요?'],[/(나누는수).{0,8}분모|분모.{0,10}나누는수/,'나누는 수는 분수의 어디에 쓰나요?'],DIG],
 g:[()=>{const b=R(3,12),a=R(1,b-1);return Fq(`${a} ÷ ${b}의 몫을 분수로 나타내세요.`,a,b,`${a} ÷ ${b} = ${F(a,b)}`)},
  ()=>{const b=R(3,9),a=R(1,b-1);return M(`${a} ÷ ${b}의 몫과 같은 것은?`,[fr(a,b),fr(b,a),`${a}×${b}`],`나누어지는 수 ${nn(a)} 분자, 나누는 수 ${nn(b)} 분모예요.`)},
  ()=>{const b=R(3,9),a=R(1,b-1);return Fq(`리본 ${a} m를 ${b}명이 똑같이 나누어 가지면 한 명은 몇 m를 가질까요?`,a,b,`${a} ÷ ${b} = ${F(a,b)}(m)`,true)},
  ()=>{const b=R(3,9),a=R(1,b-1);return N(`${fr(1,b)}이 몇 개이면 ${a} ÷ ${b}의 몫과 같을까요?`,a,`${a} ÷ ${b} = ${fr(a,b)} = ${fr(1,b)}이 ${a}개`)}]},
{id:'q2',u:'U13',c:'3차시',t:'(자연수)÷(자연수)의 몫을 분수로 (2)',slides:[1,2,3,4,5].map(n=>`media/q2/${n}.webp`),
 card:`<p>나누어지는 수가 더 크면 몫이 1보다 커요.</p><p>7 ÷ 3 = ${fr(7,3)} = <b>${mix(2,1,3)}</b></p><p class="muted">7을 3으로 나누면 2묶음이 되고 1이 남아요. 남은 1을 다시 3으로 나누면 ${fr(1,3)}이에요.</p>${DG.bar(2,1,3,{cap:'7 ÷ 3 = 2와 3분의 1'})}`,
 star:'가분수로 나온 몫은 대분수로 바꿔서 써요.',
 model:'7÷3처럼 나누어지는 수가 크면 몫이 1보다 커요. 나누어지는 수를 분자, 나누는 수를 분모에 써서 3분의 7이 되고, 대분수로 바꾸면 2와 3분의 1이에요.',
 rub:[[/분자/,'나누어지는 수는 분수의 어디에 쓰나요?'],[/분모/,'나누는 수는 분수의 어디에 쓰나요?'],[/(대분수|가분수|1보다)/,'몫이 1보다 크면 어떤 분수로 나타내나요?'],DIG],
 g:[()=>{let a,b;do{b=R(2,9);a=R(b+1,b*5)}while(a%b===0);return Fq(`${a} ÷ ${b}의 몫을 대분수로 나타내세요.`,a,b,`${a} ÷ ${b} = ${fr(a,b)} = ${F(a,b)}`)},
  ()=>{let a,b;do{b=R(3,8);a=R(b+1,b*4)}while(a%b===0);return Fq(`주스 ${a} L를 ${b}개의 병에 똑같이 나누어 담으면 한 병에 몇 L씩 담을까요?`,a,b,`${a} ÷ ${b} = ${F(a,b)}(L)`,true)},
  ()=>{let a,b;do{b=R(3,8);a=R(b+1,b*3)}while(a%b===0);return M(`${a} ÷ ${b}의 몫은 어느 두 자연수 사이에 있을까요?`,[`${Math.floor(a/b)}과 ${Math.floor(a/b)+1}`,`${Math.floor(a/b)+1}과 ${Math.floor(a/b)+2}`,`0과 1`],`${a} ÷ ${b} = ${F(a,b)}`)},
  ()=>{let a,b;do{b=R(2,9);a=R(b+1,b*5)}while(a%b===0);return N(`${a} ÷ ${b}를 대분수로 나타낼 때 자연수 부분은?`,Math.floor(a/b),`${a} ÷ ${b} = ${F(a,b)}`)}]},
{id:'q3',u:'U13',c:'4차시',t:'(분수)÷(자연수)',slides:[1,2,3,4,5].map(n=>`media/q3/${n}.webp`),
 card:`<p><b>분자가 자연수로 나누어떨어질 때</b>: ${fr(6,7)} ÷ 3 = ${fr('6÷3',7)} = <b>${fr(2,7)}</b></p><p><b>나누어떨어지지 않을 때</b>: 크기가 같은 분수로 바꿔요.<br>${fr(3,5)} ÷ 2 = ${fr(6,10)} ÷ 2 = ${fr('6÷2',10)} = <b>${fr(3,10)}</b></p>`,
 star:'분모는 그대로! 분자를 자연수로 나눠요. 안 나누어지면 분자와 분모에 같은 수를 곱해서 바꿔요.',
 model:'분수를 자연수로 나눌 때 분자가 나누어떨어지면 분모는 그대로 두고 분자만 나눠요. 6/7÷3은 6÷3=2라서 7분의 2예요. 나누어떨어지지 않으면 크기가 같은 분수로 바꿔서 분자를 나눠요.',
 rub:[[/분자.{0,12}(나누|나눠)/,'분수를 자연수로 나눌 때 무엇을 나누나요?'],[/(분모.{0,6}그대로|크기가같은분수|같은수를곱)/,'분모는 어떻게 되나요? 나누어떨어지지 않으면 어떻게 하나요?'],DIG],
 g:[()=>{let d,k,m;do{d=R(3,13);k=R(2,5);m=R(1,4)}while(k*m>=d);return Fq(`${fr(k*m,d)} ÷ ${k}를 계산하세요.`,k*m,d*k,`분자 ${k*m} ÷ ${k} = ${m} → ${F(m,d)}`)},
  ()=>{let n,d,k;do{d=R(3,9);n=R(1,d-1);k=R(2,5)}while(n%k===0);return Fq(`${fr(n,d)} ÷ ${k}를 계산하세요.`,n,d*k,`${fr(n,d)} = ${fr(n*k,d*k)} → ${fr(n*k,d*k)} ÷ ${k} = ${F(n,d*k)}`)},
  ()=>{let n,d,k;do{d=R(3,9);n=R(1,d-1);k=R(2,4)}while(n%k===0);return M(`${fr(n,d)} ÷ ${k}를 계산하려고 해요. 분자가 ${k}로 나누어떨어지지 않을 때 먼저 할 일은?`,[`크기가 같은 분수 ${fr(n*k,d*k)}로 바꾸기`,`분모 ${d}를 ${k}로 나누기`,`분자와 분모를 바꾸기`],'분자와 분모에 같은 수를 곱해 크기가 같은 분수로 바꿔요.')},
  ()=>{let d,k,m;do{d=R(4,12);k=R(2,4);m=R(1,3)}while(k*m>=d);return Fq(`밀가루 ${fr(k*m,d)} kg을 ${k}개의 빵에 똑같이 나누어 넣으면 빵 한 개에 몇 kg씩 넣을까요?`,k*m,d*k,`${fr(k*m,d)} ÷ ${k} = ${F(m,d)}(kg)`,true)}]},
{id:'q4',u:'U13',c:'5차시',t:'(분수)÷(자연수)를 분수의 곱셈으로',slides:[1,2,3,4,5].map(n=>`media/q4/${n}.webp`),
 card:`<p>÷ 3은 ${fr(1,3)}만큼 하는 것과 같아요.</p><p>${fr(4,5)} ÷ 3 = ${fr(4,5)} × <span class="hl">${fr(1,3)}</span> = <b>${fr(4,15)}</b></p><p>(분수) ÷ (자연수) = (분수) × ${fr(1,'(자연수)')}</p>`,
 star:'÷ 자연수 → × 1/자연수. 나눗셈을 곱셈으로 바꾸면 언제나 계산할 수 있어요.',
 model:'분수를 자연수로 나누는 것은 그 분수에 1/자연수를 곱하는 것과 같아요. 그래서 4/5÷3은 4/5×1/3이 되어 15분의 4예요. 분모끼리 곱하는 셈이에요.',
 rub:[[/곱(셈|하)/,'나눗셈을 무엇으로 바꾸어 계산하나요?'],[/(1\/|분의1|역수)/,'자연수로 나누는 것은 무엇을 곱하는 것과 같나요?'],DIG],
 g:[()=>{let n,d,k;do{d=R(2,9);n=R(1,d-1);k=R(2,7)}while(g(n,k)>1);return Fq(`${fr(n,d)} ÷ ${k}를 계산하세요.`,n,d*k,`${fr(n,d)} × ${fr(1,k)} = ${F(n,d*k)}`)},
  ()=>{const d=R(2,9),n=R(1,d-1),k=R(2,7);return M(`${fr(n,d)} ÷ ${k}와 계산 결과가 같은 식은?`,[`${fr(n,d)} × ${fr(1,k)}`,`${fr(n,d)} × ${k}`,`${fr(d,n)} × ${fr(1,k)}`],`÷ ${k}는 × ${fr(1,k)}과 같아요.`)},
  ()=>{let n,d,k;do{d=R(3,9);n=R(d+1,d*2);k=R(2,5)}while(g(n,d)>1||g(n,k)>1);return Fq(`${fr(n,d)} ÷ ${k}를 계산하세요.`,n,d*k,`${fr(n,d)} × ${fr(1,k)} = ${F(n,d*k)}`)},
  ()=>{let n,d,k;do{d=R(3,8);n=R(1,d-1);k=R(2,6)}while(g(n,k)>1);return Fq(`넓이가 ${fr(n,d)} m²인 직사각형 텃밭을 ${k}칸으로 똑같이 나누었어요. 한 칸의 넓이는 몇 m²일까요?`,n,d*k,`${fr(n,d)} ÷ ${k} = ${fr(n,d)} × ${fr(1,k)} = ${F(n,d*k)}(m²)`,true)}]},
{id:'q5',u:'U13',c:'6차시',t:'(대분수)÷(자연수)',slides:[1,2,3,4,5].map(n=>`media/q5/${n}.webp`),
 card:`<p>대분수는 먼저 <span class="hl">가분수</span>로 바꿔요.</p><p>${mix(2,1,4)} ÷ 3 = ${fr(9,4)} ÷ 3</p><p>방법 1: ${fr('9÷3',4)} = <b>${fr(3,4)}</b><br>방법 2: ${fr(9,4)} × ${fr(1,3)} = ${fr(9,12)} = <b>${fr(3,4)}</b></p>`,
 star:'대분수 그대로 자연수 부분만 나누면 틀려요. 꼭 가분수로 바꾼 다음 나눠요!',
 model:'대분수를 자연수로 나눌 때는 먼저 대분수를 가분수로 바꿔요. 2와 4분의 1은 4분의 9이고, 9/4÷3은 9/4에 1/3을 곱하면 되니까 4분의 3이에요.',
 rub:[[/가분수/,'대분수를 나누기 전에 먼저 무엇으로 바꾸나요?'],[/(곱|분자.{0,6}나누)/,'가분수로 바꾼 다음 어떻게 계산하나요?'],DIG],
 g:[()=>{let w,n,d,k;do{w=R(1,4);d=R(2,8);n=R(1,d-1);k=R(2,6)}while((w*d+n)%k!==0);const m=w*d+n;return Fq(`${mix(w,n,d)} ÷ ${k}를 계산하세요.`,m,d*k,`${mix(w,n,d)} = ${fr(m,d)} → ${fr(m+'÷'+k,d)} = ${F(m/k,d)}`)},
  ()=>{const w=R(1,4),d=R(2,8),n=R(1,d-1),k=R(2,6),m=w*d+n;return Fq(`${mix(w,n,d)} ÷ ${k}를 계산하세요.`,m,d*k,`${fr(m,d)} × ${fr(1,k)} = ${F(m,d*k)}`)},
  ()=>{const w=R(2,5),d=R(3,7),n=R(1,d-1),k=R(2,4);return M(`지수는 ${mix(w,n,d)} ÷ ${k}를 자연수 부분 ${w}만 ${k}로 나누어 계산했어요. 바르게 계산하는 방법은?`,['가분수로 바꾼 다음 나눈다','자연수 부분만 나눈다','분모를 나눈다'],'대분수는 가분수로 바꾼 다음 나눠야 해요.')},
  ()=>{const w=R(1,3),d=R(2,6),n=R(1,d-1),k=R(2,5),m=w*d+n;return Fq(`페인트 ${mix(w,n,d)} L로 벽 ${k}칸을 똑같이 칠했어요. 한 칸에 쓴 페인트는 몇 L일까요?`,m,d*k,`${mix(w,n,d)} ÷ ${k} = ${fr(m,d)} × ${fr(1,k)} = ${F(m,d*k)}(L)`,true)}]},

/* ---------- U14 (6-1) 각기둥과 각뿔 ---------- */
{id:'k1',u:'U14',c:'2-3차시',t:'각기둥 알아보기',slides:[1,2,3,4,5].map(n=>`media/k1/${n}.webp`),
 card:`<p>위아래에 있는 두 면이 <span class="hl">서로 평행하고 합동인 다각형</span>이고, 옆면이 모두 직사각형인 입체도형을 <b>각기둥</b>이라고 해요.</p><p>평행한 두 면 = <b>밑면</b>, 두 밑면과 만나는 면 = <b>옆면</b></p><p>밑면의 모양에 따라 이름을 붙여요: 밑면이 오각형 → <b>오각기둥</b></p>${G6.prism(5,{cap:'오각기둥: 밑면 2개(오각형), 옆면 5개(직사각형)'})}`,
 star:'각기둥의 이름은 밑면 모양으로! 밑면은 평행하고 합동인 두 면이에요.',
 model:'각기둥은 서로 평행하고 합동인 두 밑면이 있고 옆면이 모두 직사각형인 입체도형이에요. 이름은 밑면의 모양으로 정해서 밑면이 육각형이면 육각기둥이고, 옆면은 6개예요.',
 rub:[[/(평행|합동)/,'각기둥의 두 밑면은 어떤 관계인가요?'],[/옆면.{0,8}(직사각형|사각형)|직사각형/,'각기둥의 옆면은 어떤 모양인가요?'],[/(이름|밑면.{0,6}모양)/,'각기둥의 이름은 무엇을 보고 정하나요?']],
 g:[()=>{const n=R(3,8);return M(`밑면이 ${PN[n]}형인 각기둥의 이름은?${G6.prism(n)}`,[`${PN[n]}기둥`,`${PN[n]}뿔`,`${PN[n===8?7:n+1]}기둥`],'밑면 모양으로 이름을 붙여요.')},
  ()=>M('각기둥의 옆면은 어떤 모양일까요?',['직사각형','삼각형','원'],'각기둥의 옆면은 모두 직사각형이에요.'),
  ()=>{const n=R(3,8);return N(`${PN[n]}기둥의 옆면은 몇 개일까요?`,n,`옆면의 수 = 밑면의 변의 수 = ${n}개`)},
  ()=>M('각기둥에서 밑면에 대한 설명으로 옳은 것은?',['서로 평행하고 합동인 두 면','가장 넓은 면','옆으로 서 있는 면'],'밑면은 서로 평행하고 합동인 두 면이에요. 놓인 방향과 상관없어요.')]},
{id:'k2',u:'U14',c:'4차시',t:'각기둥의 구성 요소',slides:[1,2,3,4,5].map(n=>`media/k2/${n}.webp`),
 card:`<p>면과 면이 만나는 선분 = <b>모서리</b>, 모서리와 모서리가 만나는 점 = <b>꼭짓점</b>, 두 밑면 사이의 거리 = <b>높이</b></p><table class="tb"><tr><th></th><th>■각기둥</th><th>예: 오각기둥</th></tr><tr><td>꼭짓점</td><td>■ × 2</td><td>10</td></tr><tr><td>면</td><td>■ + 2</td><td>7</td></tr><tr><td>모서리</td><td>■ × 3</td><td>15</td></tr></table>`,
 star:'밑면의 변의 수(■)만 알면 꼭짓점 ■×2, 면 ■+2, 모서리 ■×3!',
 model:'각기둥은 밑면의 변의 수를 알면 구성 요소를 구할 수 있어요. 꼭짓점은 밑면 두 개에 있으니 변의 수×2, 면은 옆면 변의 수에 밑면 2개를 더하고, 모서리는 변의 수×3이에요. 오각기둥은 꼭짓점 10개, 면 7개, 모서리 15개예요.',
 rub:[[/꼭짓점/,'꼭짓점의 수는 어떻게 구하나요?'],[/면/,'면의 수는 어떻게 구하나요?'],[/모서리/,'모서리의 수는 어떻게 구하나요?'],DIG],
 g:[()=>{const n=R(3,9);return N(`${PN[n]}기둥의 꼭짓점은 몇 개일까요?`,2*n,`${n} × 2 = ${2*n}(개)`)},
  ()=>{const n=R(3,9);return N(`${PN[n]}기둥의 모서리는 몇 개일까요?`,3*n,`${n} × 3 = ${3*n}(개)`)},
  ()=>{const n=R(3,9);return N(`${PN[n]}기둥의 면은 몇 개일까요?`,n+2,`옆면 ${n}개 + 밑면 2개 = ${n+2}(개)`)},
  ()=>{const n=R(4,9);return M(`모서리가 ${3*n}개인 각기둥의 이름은?`,[`${PN[n]}기둥`,`${PN[n-1]}기둥`,`${PN[n]}뿔`],`모서리 = 밑면의 변의 수 × 3 → ${3*n} ÷ 3 = ${n}`,true)}]},
{id:'k3',u:'U14',c:'5-6차시',t:'각기둥의 전개도',slides:[1,2,3,4,5].map(n=>`media/k3/${n}.webp`),
 card:`<p>각기둥의 모서리를 잘라서 펼친 그림이 <b>전개도</b>예요.</p><p>각기둥의 전개도 = 밑면 2개 + 옆면(직사각형) 여러 개</p><p>옆면을 이어 붙인 큰 직사각형의 <span class="hl">가로는 밑면의 둘레</span>, 세로는 각기둥의 높이와 같아요.</p>${G6.prismNet(4,{h:'높이',cap:'사각기둥의 전개도'})}`,
 star:'전개도에서 서로 맞닿는 모서리의 길이는 같아요. 접었을 때 겹치는 면이 없어야 해요.',
 model:'각기둥의 전개도에는 합동인 밑면 2개와 직사각형 옆면들이 있어요. 옆면을 이은 직사각형의 가로는 밑면의 둘레, 세로는 높이와 같아요. 예를 들어 한 변이 3 cm인 정삼각형이 밑면이면 가로는 9 cm예요.',
 rub:[[/밑면/,'전개도에 밑면은 몇 개, 어떤 모양으로 있나요?'],[/옆면|직사각형/,'옆면은 어떤 모양인가요?'],[/(둘레|높이|맞닿|같)/,'옆면을 이은 직사각형의 가로와 세로는 각기둥의 어느 길이와 같나요?'],DIG],
 g:[()=>{const n=R(3,6);return N(`${PN[n]}기둥의 전개도에서 직사각형 모양의 옆면은 몇 개일까요?${G6.prismNet(n)}`,n,`옆면의 수 = 밑면의 변의 수 = ${n}개`)},
  ()=>{const n=R(3,6),a=R(2,9);return N(`밑면이 한 변 ${a} cm인 정${PN[n]}형인 각기둥의 전개도에서, 옆면을 모두 이은 직사각형의 가로는 몇 cm일까요?`,n*a,`밑면의 둘레 = ${a} × ${n} = ${n*a}(cm)`)},
  ()=>{const n=R(3,6),a=R(2,8),h=R(3,12);return N(`밑면이 한 변 ${a} cm인 정${PN[n]}형이고 높이가 ${h} cm인 각기둥의 전개도에서 옆면 전체의 넓이는 몇 cm²일까요?`,n*a*h,`가로 ${n*a} cm × 세로 ${h} cm = ${n*a*h}(cm²)`,true)},
  ()=>M('각기둥의 전개도에 대한 설명으로 옳은 것은?',['접었을 때 서로 맞닿는 모서리의 길이가 같다','밑면이 1개 있다','옆면은 모두 삼각형이다'],'각기둥의 전개도에는 밑면 2개와 직사각형 옆면이 있고, 맞닿는 모서리 길이는 같아요.')]},
{id:'k4',u:'U14',c:'7차시',t:'각뿔 알아보기',slides:[1,2,3,4,5].map(n=>`media/k4/${n}.webp`),
 card:`<p>밑에 놓인 면이 <span class="hl">다각형</span>이고 옆으로 둘러싼 면이 모두 <span class="hl">삼각형</span>인 입체도형을 <b>각뿔</b>이라고 해요.</p><p>밑에 놓인 면 = <b>밑면</b>(1개), 옆으로 둘러싼 면 = <b>옆면</b></p><p>밑면이 사각형 → <b>사각뿔</b></p>${G6.pyramid(4,{cap:'사각뿔: 밑면 1개(사각형), 옆면 4개(삼각형)'})}`,
 star:'각기둥은 밑면 2개·옆면 직사각형, 각뿔은 밑면 1개·옆면 삼각형!',
 model:'각뿔은 밑면이 다각형 1개이고 옆면이 모두 삼각형인 입체도형이에요. 이름은 밑면 모양으로 붙여서 밑면이 오각형이면 오각뿔이에요. 각기둥과 달리 밑면이 1개예요.',
 rub:[[/(밑면.{0,6}(1개|하나|한개))|1개/,'각뿔의 밑면은 몇 개인가요?'],[/삼각형/,'각뿔의 옆면은 어떤 모양인가요?'],[/(이름|모양)/,'각뿔의 이름은 무엇을 보고 정하나요?']],
 g:[()=>{const n=R(3,8);return M(`밑면이 ${PN[n]}형인 각뿔의 이름은?${G6.pyramid(n)}`,[`${PN[n]}뿔`,`${PN[n]}기둥`,`${PN[n===3?4:n-1]}뿔`],'밑면 모양으로 이름을 붙여요.')},
  ()=>M('각뿔의 옆면은 어떤 모양일까요?',['삼각형','직사각형','원'],'각뿔의 옆면은 모두 삼각형이에요.'),
  ()=>M('각기둥과 각뿔의 다른 점으로 옳은 것은?',['각뿔은 밑면이 1개, 각기둥은 2개이다','각뿔은 옆면이 직사각형이다','각기둥은 밑면이 원이다'],'각뿔의 밑면은 1개, 옆면은 삼각형이에요.'),
  ()=>{const n=R(3,8);return N(`${PN[n]}뿔의 옆면은 몇 개일까요?`,n,`옆면의 수 = 밑면의 변의 수 = ${n}개`)}]},
{id:'k5',u:'U14',c:'8차시',t:'각뿔의 구성 요소',slides:[1,2,3,4,5].map(n=>`media/k5/${n}.webp`),
 card:`<p>옆면이 모두 만나는 점 = <b>각뿔의 꼭짓점</b>, 각뿔의 꼭짓점에서 밑면에 수직인 선분의 길이 = <b>높이</b></p><table class="tb"><tr><th></th><th>■각뿔</th><th>예: 육각뿔</th></tr><tr><td>꼭짓점</td><td>■ + 1</td><td>7</td></tr><tr><td>면</td><td>■ + 1</td><td>7</td></tr><tr><td>모서리</td><td>■ × 2</td><td>12</td></tr></table>${G6.pyramid(6,{h:'높이'})}`,
 star:'각뿔은 꼭짓점과 면이 똑같이 ■+1, 모서리는 ■×2!',
 model:'각뿔의 꼭짓점은 밑면의 꼭짓점에 각뿔의 꼭짓점 1개를 더해 변의 수+1이에요. 면도 옆면에 밑면 1개를 더해 변의 수+1이고, 모서리는 밑면의 변과 옆 모서리를 합쳐 변의 수×2예요. 육각뿔은 꼭짓점 7개, 면 7개, 모서리 12개예요.',
 rub:[[/꼭짓점/,'각뿔의 꼭짓점 수는 어떻게 구하나요?'],[/면/,'각뿔의 면의 수는 어떻게 구하나요?'],[/모서리/,'각뿔의 모서리 수는 어떻게 구하나요?'],DIG],
 g:[()=>{const n=R(3,9);return N(`${PN[n]}뿔의 꼭짓점은 몇 개일까요?`,n+1,`${n} + 1 = ${n+1}(개)`)},
  ()=>{const n=R(3,9);return N(`${PN[n]}뿔의 모서리는 몇 개일까요?`,2*n,`${n} × 2 = ${2*n}(개)`)},
  ()=>{const n=R(3,8);return N(`${PN[n]}기둥과 ${PN[n]}뿔의 모서리 수의 차는 몇 개일까요?`,n,`${3*n} − ${2*n} = ${n}(개)`,true)},
  ()=>{const n=R(4,9);return M(`모서리가 ${2*n}개인 각뿔의 이름은?`,[`${PN[n]}뿔`,`${PN[n+1]||'십각'}뿔`,`${PN[n]}기둥`],`모서리 = 밑면의 변의 수 × 2 → ${2*n} ÷ 2 = ${n}`,true)}]},

/* ---------- U15 (6-1) 소수의 나눗셈 ---------- */
{id:'w1',u:'U15',c:'2차시',t:'(소수)÷(자연수) (1) 자연수의 나눗셈 이용',slides:[1,2,3,4,5].map(n=>`media/w1/${n}.webp`),
 card:`<p>639 ÷ 3 = 213이면</p><p>63.9 ÷ 3 = <b>21.3</b> (나누어지는 수가 ${fr(1,10)}배 → 몫도 ${fr(1,10)}배)</p><p>6.39 ÷ 3 = <b>2.13</b> (${fr(1,100)}배 → 몫도 ${fr(1,100)}배)</p>`,
 star:'나누어지는 수가 1/10배, 1/100배가 되면 몫도 똑같이 1/10배, 1/100배!',
 model:'자연수의 나눗셈을 이용하면 소수의 나눗셈을 할 수 있어요. 639÷3=213이고 6.39는 639의 100분의 1배라서 몫도 100분의 1배인 2.13이에요. 소수점을 왼쪽으로 두 칸 옮긴 셈이에요.',
 rub:[[/(배|소수점)/,'나누어지는 수가 1/10배가 되면 몫은 어떻게 되나요?'],[/자연수/,'어떤 나눗셈을 이용하나요?'],DIG],
 g:[()=>{const k=R(2,4),q=R(101,333);const a=q*k;return N(`${a} ÷ ${k} = ${q}일 때, ${dd(a/10)} ÷ ${k}의 몫은?`,rd(q/10),`나누어지는 수가 ${fr(1,10)}배 → 몫도 ${fr(1,10)}배 = ${dd(q/10)}`)},
  ()=>{const k=R(2,4),q=R(101,333);const a=q*k;return N(`${a} ÷ ${k} = ${q}일 때, ${dd(a/100)} ÷ ${k}의 몫은?`,rd(q/100),`나누어지는 수가 ${fr(1,100)}배 → 몫도 ${fr(1,100)}배 = ${dd(q/100)}`)},
  ()=>{const k=R(2,5),q=R(11,49);return N(`${dd(q*k/10)} ÷ ${k}를 계산하세요.`,rd(q/10),`${q*k} ÷ ${k} = ${q} → ${dd(q/10)}`)},
  ()=>{const k=R(2,4),q=R(101,233),a=q*k;return M(`${a} ÷ ${k} = ${q}을 이용해 ${dd(a/100)} ÷ ${k}를 계산한 값은?`,[dd(q/100),dd(q/10),String(q)],'나누어지는 수가 100분의 1배이면 몫도 100분의 1배예요.')}]},
{id:'w2',u:'U15',c:'3차시',t:'(소수)÷(자연수) (2) 세로셈',slides:[1,2,3,4,5].map(n=>`media/w2/${n}.webp`),
 card:`<p>9.36 ÷ 4</p><p>자연수의 나눗셈처럼 계산하고, 몫의 소수점은 <span class="hl">나누어지는 수의 소수점 바로 위</span>에 찍어요.</p><p>936 ÷ 4 = 234 → <b>9.36 ÷ 4 = 2.34</b></p>`,
 star:'몫의 소수점은 나누어지는 수의 소수점을 그대로 올려 찍어요.',
 model:'소수를 자연수로 나눌 때는 자연수의 나눗셈과 같이 계산하고 몫의 소수점은 나누어지는 수의 소수점 위치에 맞추어 찍어요. 9.36÷4는 936÷4=234이니까 2.34예요.',
 rub:[[/소수점/,'몫의 소수점은 어디에 찍나요?'],[/(자연수|같이|처럼)/,'세로셈은 어떤 나눗셈처럼 하나요?'],DIG],
 g:[()=>{const k=R(2,9),q=R(110,999);return N(`${dd(q*k/100)} ÷ ${k}를 계산하세요.`,rd(q/100),`${q*k} ÷ ${k} = ${q} → ${dd(q/100)}`)},
  ()=>{const k=R(2,9),q=R(11,99);return N(`${dd(q*k/10)} ÷ ${k}를 계산하세요.`,rd(q/10),`${q*k} ÷ ${k} = ${q} → ${dd(q/10)}`)},
  ()=>{const k=R(3,8),q=R(110,500);return N(`길이가 ${dd(q*k/100)} m인 끈을 ${k}도막으로 똑같이 자르면 한 도막은 몇 m일까요?`,rd(q/100),`${dd(q*k/100)} ÷ ${k} = ${dd(q/100)}(m)`,true)},
  ()=>{const k=R(2,9),q=R(110,999);return M(`${dd(q*k/100)} ÷ ${k}의 몫은?`,[dd(q/100),dd(q/10),dd(q/1000)],'몫의 소수점은 나누어지는 수의 소수점 위에 찍어요.')}]},
{id:'w3',u:'U15',c:'4차시',t:'(소수)÷(자연수) (3) 몫이 1보다 작을 때',slides:[1,2,3,4,5].map(n=>`media/w3/${n}.webp`),
 card:`<p>1.68 ÷ 4: 1은 4로 나눌 수 없으니 몫의 일의 자리에 <span class="hl">0</span>을 써요.</p><p>168 ÷ 4 = 42 → <b>1.68 ÷ 4 = 0.42</b></p>`,
 star:'나누어지는 수가 나누는 수보다 작으면 몫은 0.□예요. 일의 자리 0을 꼭 써요.',
 model:'나누어지는 수가 나누는 수보다 작으면 몫이 1보다 작아요. 1.68÷4에서 1은 4로 나눌 수 없어서 몫의 일의 자리에 0을 쓰고 168÷4=42를 이용해 0.42라고 해요.',
 rub:[[/0/,'몫의 일의 자리에는 무엇을 쓰나요?'],[/(작|1보다)/,'몫이 1보다 작은 때는 언제인가요?'],DIG],
 g:[()=>{const k=R(2,9),q=R(11,99);return N(`${dd(q*k/100)} ÷ ${k}를 계산하세요.`,rd(q/100),`${q*k} ÷ ${k} = ${q} → 0.${String(q).padStart(2,'0')}`)},
  ()=>{const k=R(3,9),q=R(1,9);return N(`${dd(q*k/10)} ÷ ${k}를 계산하세요.`,rd(q/10),`${q*k} ÷ ${k} = ${q} → ${dd(q/10)}`)},
  ()=>{const k=R(4,9),q=R(11,24);return M(`${dd(q*k/100)} ÷ ${k}의 몫은?`,[dd(q/100),dd(q/10),dd(q/1000)],'나누어지는 수가 나누는 수보다 작으니 몫은 1보다 작아요.')},
  ()=>{const k=R(4,8),q=R(11,24);return N(`물 ${dd(q*k/100)} L를 ${k}명이 똑같이 나누어 마시면 한 명이 마시는 물은 몇 L일까요?`,rd(q/100),`${dd(q*k/100)} ÷ ${k} = ${dd(q/100)}(L)`,true)}]},
{id:'w4',u:'U15',c:'5차시',t:'(소수)÷(자연수) (4) 0을 내려 계산',slides:[1,2,3,4,5].map(n=>`media/w4/${n}.webp`),
 card:`<p>6.3 ÷ 5: 계산이 끝나지 않으면 나누어지는 수의 끝에 <span class="hl">0이 있다고 생각하고</span> 내려 계산해요.</p><p>6.3 = 6.30 → 630 ÷ 5 = 126 → <b>1.26</b></p>`,
 star:'6.3과 6.30은 같은 수! 나누어떨어질 때까지 0을 내려요.',
 model:'나누어떨어지지 않으면 소수의 끝자리 뒤에 0을 붙여도 크기가 같으니 0을 내려서 계속 나눠요. 6.3÷5는 6.30÷5로 생각해서 630÷5=126, 그래서 1.26이에요.',
 rub:[[/0.{0,8}(내려|붙|있다고)/,'나누어떨어지지 않으면 어떻게 계속 계산하나요?'],[/(같|크기)/,'끝에 0을 붙여도 되는 까닭은 무엇인가요?'],DIG],
 g:[()=>{let k,q;do{k=pick([2,4,5,8]);q=R(11,199)}while((q*k)%10===0);const a=q*k/100;return N(`${dd(a)} ÷ ${k}를 계산하세요.`,rd(q/100),`${dd(a)}0으로 생각해 ${q*k} ÷ ${k} = ${q} → ${dd(q/100)}`)},
  ()=>{let k,q;do{k=pick([2,4,5]);q=R(11,99)}while((q*k)%10===0);return N(`${dd(q*k/100)} ÷ ${k}의 몫을 소수로 나타내세요.`,rd(q/100),`끝에 0을 붙여 계속 나눠요 → ${dd(q/100)}`)},
  ()=>M('6.3 ÷ 5에서 계산이 끝나지 않을 때 할 일은?',['6.3을 6.30으로 생각하고 0을 내려 계산한다','나머지를 버린다','5를 50으로 바꾼다'],'소수 끝에 0을 붙여도 크기는 같아요.'),
  ()=>{let k,q;do{k=pick([4,5,8]);q=R(21,199)}while((q*k)%10===0);return N(`무게가 ${dd(q*k/100)} kg인 찰흙을 ${k}명이 똑같이 나누면 한 명은 몇 kg을 가질까요?`,rd(q/100),`${dd(q*k/100)} ÷ ${k} = ${dd(q/100)}(kg)`,true)}]},
{id:'w5',u:'U15',c:'6차시',t:'(소수)÷(자연수) (5) 몫에 0이 있을 때',slides:[1,2,3,4,5].map(n=>`media/w5/${n}.webp`),
 card:`<p>4.2 ÷ 4: 4 ÷ 4 = 1, 다음 자리 2는 4로 나눌 수 없어요 → 몫의 그 자리에 <span class="hl">0</span>을 쓰고 다음 수를 내려요.</p><p>4.20 → 420 ÷ 4 = 105 → <b>1.05</b></p>`,
 star:'나눌 수 없는 자리는 그냥 건너뛰지 말고 몫에 0을 써요! 1.5가 아니라 1.05예요.',
 model:'나누어지는 수의 어느 자리 수가 나누는 수보다 작아서 나눌 수 없으면 몫의 그 자리에 0을 쓰고 다음 자리 수를 내려 계산해요. 4.2÷4는 420÷4=105라서 1.05예요.',
 rub:[[/0/,'나눌 수 없는 자리의 몫에는 무엇을 쓰나요?'],[/(내려|다음)/,'0을 쓴 다음에는 어떻게 하나요?'],DIG],
 g:[()=>{const k=R(2,9),a=R(1,9),c=R(1,k-1>9?9:k-1);const q=a*100+c;return N(`${dd(q*k/100)} ÷ ${k}를 계산하세요.`,rd(q/100),`${q*k} ÷ ${k} = ${q} → ${dd(q/100)}`)},
  ()=>{const k=R(3,8),a=R(1,5),c=R(1,9);const q=a*100+c;return M(`${dd(q*k/100)} ÷ ${k}의 몫은?`,[dd(q/100),dd((a*10+c)/10),dd((a*10+c)/100)],`몫의 소수 첫째 자리에 0이 들어가요 → ${dd(q/100)}`)},
  ()=>{const k=pick([2,4,5,6]),a=R(1,9),q=a*100+R(1,9);return N(`${dd(q*k/100)} ÷ ${k}를 계산하세요.`,rd(q/100),`${q*k} ÷ ${k} = ${q} → ${dd(q/100)}`)},
  ()=>{const k=R(3,6),a=R(1,4),c=R(1,9),q=a*100+c;return N(`${dd(q*k/100)} km를 ${k}일 동안 똑같이 나누어 걸으면 하루에 몇 km를 걸을까요?`,rd(q/100),`${dd(q*k/100)} ÷ ${k} = ${dd(q/100)}(km)`,true)}]},
{id:'w6',u:'U15',c:'7차시',t:'(자연수)÷(자연수)의 몫을 소수로',slides:[1,2,3,4,5].map(n=>`media/w6/${n}.webp`),
 card:`<p>7 ÷ 4: 7 = 7.00으로 생각하고 계속 나눠요.</p><p>700 ÷ 4 = 175 → <b>7 ÷ 4 = 1.75</b></p><p class="muted">분수로는 ${fr(7,4)} = ${fr(175,100)} = 1.75</p>`,
 star:'자연수 뒤에 소수점과 0을 붙여 나누어떨어질 때까지 계산해요.',
 model:'자연수를 자연수로 나누어 나머지가 생기면 나누어지는 수 뒤에 소수점을 찍고 0을 내려서 계속 나눠요. 7÷4는 7.00÷4로 생각하면 1.75예요.',
 rub:[[/(소수점|0)/,'나머지가 생기면 어떻게 계속 나누나요?'],[/(계속|나누어떨어질|끝까지)/,'언제까지 계산하나요?'],DIG],
 g:[()=>{let k,a;do{k=pick([2,4,5,8,20,25]);a=R(1,40)}while(a%k===0);return N(`${a} ÷ ${k}의 몫을 소수로 나타내세요.`,rd(a/k),`${a}.00 ÷ ${k} = ${dd(a/k)}`)},
  ()=>{let k,a;do{k=pick([2,4,5]);a=R(3,30)}while(a%k===0);return M(`${a} ÷ ${k}의 몫을 소수로 나타낸 것은?`,[dd(a/k),dd(a/k*10),dd(a/k/10)],`${a} ÷ ${k} = ${dd(a/k)}`)},
  ()=>{let k,a;do{k=pick([4,5,8]);a=R(5,40)}while(a%k===0);return N(`쌀 ${a} kg을 ${k}봉지에 똑같이 나누어 담으면 한 봉지에 몇 kg일까요? (소수로)`,rd(a/k),`${a} ÷ ${k} = ${dd(a/k)}(kg)`,true)},
  ()=>{let k,a;do{k=pick([2,4,5]);a=R(1,k*3)}while(a%k===0);return M(`${a} ÷ ${k}의 몫과 크기가 같은 것은?`,[fr(a,k),fr(k,a),`${a}.${k}`],`${a} ÷ ${k} = ${fr(a,k)} = ${dd(a/k)}`)}]},
{id:'w7',u:'U15',c:'8차시',t:'어림셈으로 몫의 소수점 위치 확인',slides:[1,2,3,4,5].map(n=>`media/w7/${n}.webp`),
 card:`<p>19.2 ÷ 6을 어림하면 19 ÷ 6 → 약 <span class="hl">3</span></p><p>192 ÷ 6 = 32이니까 몫은 0.32, 3.2, 32 중 어림한 3에 가까운 <b>3.2</b>예요.</p>`,
 star:'먼저 자연수로 어림해서 몫의 크기를 짐작하고 소수점을 찍어요.',
 model:'나누어지는 수를 가까운 자연수로 어림해서 나누면 몫의 크기를 짐작할 수 있어요. 19.2÷6은 약 19÷6이라 3쯤이니까 192÷6=32에서 소수점을 찍어 3.2예요.',
 rub:[[/어림/,'계산하기 전에 무엇을 하나요?'],[/소수점/,'어림한 값으로 무엇을 정하나요?'],DIG],
 g:[()=>{const k=R(3,9),q=R(11,99);const a=rd(q*k/10);return M(`${dd(a)} ÷ ${k}의 몫은? (어림해서 소수점 위치를 정해 보세요)`,[dd(q/10),dd(q/100),String(q)],`${Math.round(a)} ÷ ${k} → 약 ${Math.round(a/k)} → ${dd(q/10)}`)},
  ()=>{const k=R(3,9),q=R(101,999);const a=rd(q*k/100);return M(`${dd(a)} ÷ ${k} = □에서 □에 알맞은 수는?`,[dd(q/100),dd(q/10),dd(q/1000)],`${Math.round(a)} ÷ ${k} → 약 ${Math.round(a/k)}`)},
  ()=>{const k=R(3,8),q=R(21,99),a=rd(q*k/10);return N(`${dd(a)} ÷ ${k}를 어림하면 몫은 약 얼마일까요? (가장 가까운 자연수)`,Math.round(a/k),`${dd(a)} ÷ ${k} → 약 ${Math.round(a/k)}`)},
  ()=>{const k=R(3,8),q=R(101,600),a=rd(q*k/100);return N(`${q*k} ÷ ${k} = ${q}을 이용해 ${dd(a)} ÷ ${k}를 계산하세요.`,rd(q/100),`${dd(a)} ÷ ${k} → 약 ${Math.round(a/k)} → ${dd(q/100)}`)}]}
);
ST.forEach(s=>SID[s.id]=s);UNITS.forEach(u=>UID[u.id]=u);
