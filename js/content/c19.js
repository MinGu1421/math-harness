/* 4학년 공통 그림 G4 + 4-1 (1): 큰 수, 각도, 곱셈과 나눗셈 */
const G4=(()=>{
const C={s:'#2457c5',f:'#6f95e6',l:'#e9effc',t:'#1f2430',m:'#6b7280',o:'#e8833a',ol:'#fde7d6',g:'#c9d3e6'};
const PAL=['#6f95e6','#e8833a','#4bb383','#d6a72b','#b678d6','#e06b8b'];
const X=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const f1=v=>(+v).toFixed(1);
const wrap=(w,h,b,lab)=>`<svg class="dg" viewBox="0 0 ${w} ${h}" width="${Math.min(w,360)}" style="max-width:100%;display:block;margin:8px 0" role="img" aria-label="${X(lab||'그림')}">${b}</svg>`;
const T=(x,y,s,o={})=>`<text x="${f1(x)}" y="${f1(y)}" font-size="${o.fs||13}" text-anchor="${o.a||'middle'}" fill="${o.c||C.t}"${o.b?' font-weight="700"':''}>${X(s)}</text>`;
const L=(a,b,o={})=>`<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${o.c||C.s}" stroke-width="${o.w||2}"${o.d?' stroke-dasharray="5 4"':''} stroke-linecap="round"/>`;
const P=pts=>pts.map(p=>f1(p[0])+','+f1(p[1])).join(' ');
const cap=(o,W,H)=>o.cap?T(W/2,H-6,o.cap,{fs:12,c:C.m}):'';
const rad=d=>d*Math.PI/180;
/* 각: 꼭짓점에서 0°와 deg° 방향 두 반직선 + 호 + 표시 */
function ang(deg,o={}){const W=280,H=o.cap?190:170,v=[o.flip?220:60,140],r=150,s=o.flip?-1:1;
 const a=[v[0]+s*r,v[1]],b=[v[0]+s*r*Math.cos(rad(deg)),v[1]-r*Math.sin(rad(deg))];
 let g=L(v,a)+L(v,b);const ar=34,e=[v[0]+s*ar*Math.cos(rad(deg)),v[1]-ar*Math.sin(rad(deg))];
 g+=deg===90?`<polyline points="${P([[v[0]+s*16,v[1]],[v[0]+s*16,v[1]-16],[v[0],v[1]-16]])}" fill="none" stroke="${C.o}" stroke-width="1.6"/>`
  :`<path d="M ${f1(v[0]+s*ar)} ${v[1]} A ${ar} ${ar} 0 ${deg>180?1:0} ${o.flip?1:0} ${f1(e[0])} ${f1(e[1])}" fill="none" stroke="${C.o}" stroke-width="1.8"/>`;
 const m=rad(deg/2),lp=[v[0]+s*(ar+22)*Math.cos(m),v[1]-(ar+22)*Math.sin(m)+5];
 if(o.lab!==false&&o.lab!=='')g+=T(lp[0],lp[1],o.lab||deg+'°',{b:1,c:C.o});
 g+=`<circle cx="${v[0]}" cy="${v[1]}" r="3" fill="${C.t}"/>`;
 return wrap(W,H,g+cap(o,W,H),'각')}
/* 각도기 위의 각: 바깥 눈금(0이 오른쪽) */
function prot(deg,o={}){const W=320,H=o.cap?200:180,cx=160,cy=160,R=130;let g=`<path d="M ${cx-R} ${cy} A ${R} ${R} 0 0 1 ${cx+R} ${cy} Z" fill="${C.l}" stroke="${C.s}" stroke-width="1.4"/>`;
 for(let d=0;d<=180;d+=10){const c=Math.cos(rad(d)),s=Math.sin(rad(d)),l=d%30?8:14;g+=L([cx+R*c,cy-R*s],[cx+(R-l)*c,cy-(R-l)*s],{w:1.2});
  if(d%30===0)g+=T(cx+(R-26)*c,cy-(R-26)*s+4,d,{fs:10,c:C.m})}
 g+=L([cx,cy],[cx+R+14,cy],{c:C.t,w:2.4})+L([cx,cy],[cx+(R+14)*Math.cos(rad(deg)),cy-(R+14)*Math.sin(rad(deg))],{c:C.t,w:2.4})+`<circle cx="${cx}" cy="${cy}" r="3.5" fill="${C.o}"/>`;
 return wrap(W,H,g+cap(o,W,H),'각도기')}
/* 세 각으로 그린 삼각형 (비율 맞춤). lab: 각마다 표시할 글자(빈 글자면 표시 안 함) */
function tri(A0,B0,o={}){const Cc=180-A0-B0,W=300,base=220;const x0=40,y0=150;
 /* 꼭짓각이 아주 작으면 그림만 덜 뾰족하게 (표시하는 각도는 실제 값) */
 let A=A0,B=B0;if(180-A-B<40&&A<90&&B<90){const f=140/(A+B);A*=f;B*=f}
 const ta=Math.tan(rad(A)),tb=Math.tan(rad(B));let px,py;
 if(A===90){px=0;py=base*tb}else if(B===90){px=base;py=base*ta}else{px=base*tb/(ta+tb);py=px*ta}
 let sc=Math.min(1,135/py);const H=(o.cap?200:180);const p0=[x0,y0],p1=[x0+base*sc,y0],p2=[x0+px*sc,y0-py*sc];
 let g=`<polygon points="${P([p0,p1,p2])}" fill="${C.l}" stroke="${C.s}" stroke-width="2"/>`;const lab=o.lab||[A0+'°',B0+'°',Cc+'°'];
 const put=(p,q,r,t)=>{if(!t)return;const mx=(q[0]+r[0])/2-p[0],my=(q[1]+r[1])/2-p[1],d=Math.hypot(mx,my)||1;g+=T(p[0]+mx/d*30,p[1]+my/d*30+5,t,{b:1,c:C.o})};
 put(p0,p1,p2,lab[0]);put(p1,p0,p2,lab[1]);put(p2,p0,p1,lab[2]);
 if(o.tick){const tk=(a,b,n)=>{const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy),nx=-dy/d*6,ny=dx/d*6;for(let i=0;i<n;i++){const t=(i-(n-1)/2)*5;g+=L([m[0]+dx/d*t-nx,m[1]+dy/d*t-ny],[m[0]+dx/d*t+nx,m[1]+dy/d*t+ny],{w:1.6,c:C.t})}};
  o.tick.forEach(([i,j,n])=>tk([p0,p1,p2][i],[p0,p1,p2][j],n))}
 if(o.side)o.side.forEach(([i,j,t])=>{const a=[p0,p1,p2][i],b=[p0,p1,p2][j],k=[p0,p1,p2][3-i-j];const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],dx=m[0]-k[0],dy=m[1]-k[1],d=Math.hypot(dx,dy)||1;g+=T(m[0]+dx/d*16,m[1]+dy/d*16+5,t,{b:1,fs:12})});
 return wrap(W,H,g+cap(o,W,H),'삼각형')}
/* 사각형: 네 꼭짓점 좌표 + 각/변 표시 */
function quad(pts,o={}){const W=300,H=o.cap?190:170;let g=`<polygon points="${P(pts)}" fill="${C.l}" stroke="${C.s}" stroke-width="2"/>`;
 const cx=pts.reduce((a,p)=>a+p[0],0)/4,cy=pts.reduce((a,p)=>a+p[1],0)/4;
 (o.ang||[]).forEach((t,i)=>{if(!t)return;const p=pts[i],dx=cx-p[0],dy=cy-p[1],d=Math.hypot(dx,dy);g+=T(p[0]+dx/d*28,p[1]+dy/d*28+5,t,{b:1,c:C.o})});
 (o.side||[]).forEach((t,i)=>{if(!t)return;const a=pts[i],b=pts[(i+1)%4],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],dx=m[0]-cx,dy=m[1]-cy,d=Math.hypot(dx,dy)||1;g+=T(m[0]+dx/d*15,m[1]+dy/d*15+5,t,{b:1,fs:12})});
 (o.par||[]).forEach(([i,cnt])=>{const a=pts[i],b=pts[(i+1)%4],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];let dx=b[0]-a[0],dy=b[1]-a[1];if(dx<-1e-6||(Math.abs(dx)<1e-6&&dy<0)){dx=-dx;dy=-dy}const d=Math.hypot(dx,dy),ux=dx/d,uy=dy/d;for(let j=0;j<cnt;j++){const c=[m[0]+ux*(j*6-(cnt-1)*3),m[1]+uy*(j*6-(cnt-1)*3)];g+=`<polyline points="${P([[c[0]-ux*6-uy*5,c[1]-uy*6+ux*5],[c[0],c[1]],[c[0]-ux*6+uy*5,c[1]-uy*6-ux*5]])}" fill="none" stroke="${C.t}" stroke-width="1.6"/>`}});
 (o.diag||[]).forEach(([i,j])=>g+=L(pts[i],pts[j],{d:1,c:C.o,w:1.6}));
 return wrap(W,H,g+cap(o,W,H),o.name||'사각형')}
const QUAD={
 trap:()=>[[90,30],[210,30],[270,140],[30,140]],
 para:()=>[[80,30],[270,30],[220,140],[30,140]],
 rhom:()=>[[150,18],[250,85],[150,152],[50,85]],
 rect:()=>[[50,35],[250,35],[250,140],[50,140]],
 squ:()=>[[95,25],[205,25],[205,135],[95,135]],
 kite:()=>[[150,20],[220,70],[150,150],[80,70]],
 any:()=>[[70,30],[240,50],[260,140],[40,120]]};
/* 정다각형 + 대각선 */
function regd(k,o={}){const W=240,H=o.cap?220:200,cx=120,cy=100,R=82,pts=[...Array(k)].map((_,i)=>{const t=-Math.PI/2+i*2*Math.PI/k+(k%2?0:Math.PI/k);return[cx+R*Math.cos(t),cy+R*Math.sin(t)]});
 let g=`<polygon points="${P(pts)}" fill="${C.l}" stroke="${C.s}" stroke-width="2"/>`;
 if(o.diag==='all'){for(let i=0;i<k;i++)for(let j=i+2;j<k;j++){if(i===0&&j===k-1)continue;g+=L(pts[i],pts[j],{d:1,c:C.o,w:1.3})}}
 else if(o.diag==='one')for(let j=2;j<k-1;j++)g+=L(pts[0],pts[j],{d:1,c:C.o,w:1.5});
 if(o.side)g+=T((pts[0][0]+pts[1][0])/2+14,(pts[0][1]+pts[1][1])/2,o.side,{b:1,fs:12,a:'start'});
 return wrap(W,H,g+cap(o,W,H),'정다각형')}
/* 모눈 위 도형 이동: cells=[[x,y]...]; 여러 판을 나란히 그림 (판마다 제목) */
const norm=c=>{const mx=Math.min(...c.map(p=>p[0])),my=Math.min(...c.map(p=>p[1]));return c.map(([x,y])=>[x-mx,y-my]).sort((a,b)=>a[1]-b[1]||a[0]-b[0])};
const keyC=c=>JSON.stringify(norm(c));
const flipH=c=>{const w=Math.max(...c.map(p=>p[0]));return norm(c.map(([x,y])=>[w-x,y]))};
const flipV=c=>{const h=Math.max(...c.map(p=>p[1]));return norm(c.map(([x,y])=>[x,h-y]))};
const rotR=c=>{const h=Math.max(...c.map(p=>p[1]));return norm(c.map(([x,y])=>[h-y,x]))};   /* 시계 방향 90° */
const SHAPES=[[[0,0],[0,1],[0,2],[1,2]],[[0,0],[1,0],[1,1],[1,2]],[[0,0],[1,0],[2,0],[2,1]],[[0,0],[0,1],[1,1],[2,1],[2,2]],[[1,0],[0,1],[1,1],[1,2],[2,2]],[[0,0],[1,0],[0,1],[0,2]]];
function boards(list,o={}){const u=16,pad=10,bw=4*u+pad*2;const W=list.length*(bw+10)+10,H=4*u+44+(o.cap?18:0);let g='';
 list.forEach(([title,cells,hl],i)=>{const ox=10+i*(bw+10),oy=24;g+=T(ox+bw/2,16,title,{b:1,fs:13});
  for(let y=0;y<4;y++)for(let x=0;x<4;x++)g+=`<rect x="${ox+pad+x*u}" y="${oy+y*u}" width="${u}" height="${u}" fill="none" stroke="${C.g}" stroke-width="1"/>`;
  norm(cells).forEach(([x,y])=>g+=`<rect x="${ox+pad+x*u}" y="${oy+y*u}" width="${u}" height="${u}" fill="${hl?C.o:C.f}" stroke="${C.s}" stroke-width="1.2"/>`)});
 return wrap(W,H,g+cap(o,W,H),'모눈 위의 도형')}
/* 밀기: 큰 모눈에 처음 자리와 민 자리 */
function slide(cells,dx,dy,o={}){const u=18,cols=10,rows=6,W=cols*u+20,H=rows*u+20+(o.cap?18:0);let g='';
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)g+=`<rect x="${10+x*u}" y="${10+y*u}" width="${u}" height="${u}" fill="none" stroke="${C.g}"/>`;
 const sx=o.sx||1,sy=o.sy||1;cells.forEach(([x,y])=>g+=`<rect x="${10+(sx+x)*u}" y="${10+(sy+y)*u}" width="${u}" height="${u}" fill="${C.f}" stroke="${C.s}"/>`);
 if(o.show!==false)cells.forEach(([x,y])=>g+=`<rect x="${10+(sx+x+dx)*u}" y="${10+(sy+y+dy)*u}" width="${u}" height="${u}" fill="${C.ol}" stroke="${C.o}" stroke-dasharray="3 2"/>`);
 return wrap(W,H,g+cap(o,W,H),'밀기')}
/* 막대그래프 / 꺾은선그래프: 눈금 한 칸 step, 값은 step의 배수로 만들 것 */
function bars(labels,vals,o={}){const step=o.step||1,top=Math.ceil(Math.max(...vals)/step+1)*step,H0=130,X0=44,bw=34,gap=18,W=X0+labels.length*(bw+gap)+20,H=H0+52+(o.cap?18:0),sy=H0/top;let g='';
 for(let v=0;v<=top;v+=step){const y=10+H0-v*sy;g+=L([X0,y],[W-10,y],{c:C.g,w:1})+((v/step)%(o.every||1)===0?T(X0-6,y+4,v,{a:'end',fs:11,c:C.m}):'')}
 labels.forEach((l,i)=>{const x=X0+gap/2+i*(bw+gap),h=vals[i]*sy;g+=`<rect x="${x}" y="${f1(10+H0-h)}" width="${bw}" height="${f1(h)}" fill="${o.hl===i?C.o:C.f}"/>`+T(x+bw/2,H0+28,l,{fs:12})});
 g+=L([X0,10],[X0,10+H0],{c:C.t,w:1.4})+L([X0,10+H0],[W-10,10+H0],{c:C.t,w:1.4});if(o.unit)g+=T(X0-6,8,'('+o.unit+')',{a:'end',fs:10,c:C.m});
 return wrap(W,H,g+cap(o,W,H),'막대그래프')}
function lineG(labels,vals,o={}){const lo=o.lo||0,step=o.step||[1,2,5,10,20,50,100].find(t=>(Math.max(...vals)-lo)/t<=8)||100,top=lo+Math.ceil((Math.max(...vals)-lo)/step+1)*step,H0=130,X0=44,dx=48,W=X0+labels.length*dx+16,H=H0+52+(o.cap?18:0),sy=H0/(top-lo);let g='';
 for(let k=0,v=lo;v<=top+1e-9;k++,v=lo+k*step){const y=10+H0-(v-lo)*sy;g+=L([X0,y],[W-10,y],{c:C.g,w:1})+(k%(o.every||1)===0?T(X0-6,y+4,+v.toFixed(2),{a:'end',fs:11,c:C.m}):'')}
 const pts=vals.map((v,i)=>[X0+dx/2+i*dx,10+H0-(v-lo)*sy]);g+=`<polyline points="${P(pts)}" fill="none" stroke="${C.s}" stroke-width="2.2"/>`;
 pts.forEach((p,i)=>g+=`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="4" fill="${o.hl===i?C.o:C.s}"/>`+T(p[0],H0+28,labels[i],{fs:11}));
 g+=L([X0,10],[X0,10+H0],{c:C.t,w:1.4})+L([X0,10+H0],[W-10,10+H0],{c:C.t,w:1.4});
 if(lo>0)g+=`<path d="M ${X0-6} ${H0+2} l 4 -4 l 4 4 l 4 -4" fill="none" stroke="${C.t}" stroke-width="1.4"/>`;
 if(o.unit)g+=T(X0-6,8,'('+o.unit+')',{a:'end',fs:10,c:C.m});
 return wrap(W,H,g+cap(o,W,H),'꺾은선그래프')}
/* 모눈 100칸(0.01)에 n칸 색칠 */
function hund(n,o={}){const u=15,W=10*u+20,H=10*u+20+(o.cap?18:0);let g='';for(let i=0;i<100;i++){const x=i%10,y=(i/10)|0;g+=`<rect x="${10+x*u}" y="${10+y*u}" width="${u}" height="${u}" fill="${i<n?C.f:'#fff'}" stroke="${C.g}"/>`}
 g+=`<rect x="10" y="10" width="${10*u}" height="${10*u}" fill="none" stroke="${C.s}" stroke-width="1.6"/>`;return wrap(W,H,g+cap(o,W,H),'모눈종이')}
/* 수직선/평행선 그림 */
function lines(kind,o={}){const W=260,H=o.cap?170:150;let g='';
 if(kind==='perp'){g+=L([30,110],[230,110])+L([120,20],[120,140],{c:C.o})+`<polyline points="${P([[120,96],[134,96],[134,110]])}" fill="none" stroke="${C.t}" stroke-width="1.6"/>`+T(236,114,'가',{a:'start'})+T(124,18,'나',{a:'start'})}
 else if(kind==='para'){g+=L([20,50],[240,50])+L([20,120],[240,120])+T(246,54,'가',{a:'start'})+T(246,124,'나',{a:'start'});if(o.dist)g+=L([130,50],[130,120],{c:C.o,d:1})+`<polyline points="${P([[130,106],[142,106],[142,120]])}" fill="none" stroke="${C.t}" stroke-width="1.4"/>`+T(136,90,o.dist,{a:'start',b:1,c:C.o})}
 else if(kind==='cross'){g+=L([30,40],[230,120])+L([40,130],[220,30],{c:C.o})}
 return wrap(W,H,g+cap(o,W,H),'직선')}
/* 규칙 있는 도형 배열: counts[i]개 정사각형을 층 모양으로 */
function steps(n,o={}){const u=14;let g='',x=10;const H=(n+1)*u+30+(o.cap?18:0);for(let k=1;k<=n;k++){for(let r=0;r<k;r++)for(let c=0;c<(o.kind==='sq'?k:k-r);c++)g+=`<rect x="${x+c*u}" y="${10+(n-r-1)*u+u}" width="${u}" height="${u}" fill="${C.f}" stroke="#fff"/>`;g+=T(x+k*u/2,H-(o.cap?24:6),k+'째',{fs:11,c:C.m});x+=k*u+20}
 return wrap(x,H,g+cap(o,x,H),'도형의 배열')}
return{ang,prot,tri,quad,QUAD,regd,boards,SHAPES,flipH,flipV,rotR,keyC,norm,slide,bars,lineG,hund,lines,steps,wrap,T,C}})();

/* 큰 수 읽기: 12345678 → '1234만 5678' */
const krN=n=>{const u=['','만','억','조'];let s=[],i=0;n=BigInt(n);while(n>0n){const r=n%10000n;if(r>0n)s.unshift(r+u[i]);n/=10000n;i++}return s.join(' ')||'0'};
const kr4=n=>{const d=['','일','이','삼','사','오','육','칠','팔','구'],p=['','십','백','천'];let s='',k=0;String(n).split('').reverse().forEach(ch=>{const v=+ch;if(v)s=(v===1&&k>0?'':d[v])+p[k]+s;k++});return s};
const krRead=n=>{const u=['','만','억','조'];let s=[],i=0;while(n>0){const r=n%10000;if(r)s.unshift(kr4(r)+u[i]);n=Math.floor(n/10000);i++}return s.join(' ')};

UNITS.push(
 {id:'U25',no:'01',t:'큰 수',need:[],sem:'4-1'},
 {id:'U26',no:'02',t:'각도',need:[],sem:'4-1'},
 {id:'U27',no:'03',t:'곱셈과 나눗셈',need:['U25'],sem:'4-1'});

ST.push(
/* ---------- U25 (4-1) 큰 수 ---------- */
{id:'bn1',u:'U25',c:'2차시',t:'만 알아보기',slides:[1,2,3,4,5].map(n=>`media/bn1/${n}.webp`),
 card:`<p>1000이 10개인 수를 <b>10000</b> 또는 <b>1만</b>이라 쓰고 <span class="hl">만</span>이라고 읽어요.</p><p>10000은 9999보다 1 큰 수, 9990보다 10 큰 수, 9900보다 100 큰 수, 9000보다 1000 큰 수예요.</p>${DG.line(9000,10000,100,{labelEvery:5})}`,
 star:'10000 = 1000이 10개 = 100이 100개 = 10이 1000개!',
 model:'1000이 10개이면 10000이고 만이라고 읽어요. 10000은 9000보다 1000 큰 수이고, 100이 100개 모인 수와 같아요.',
 rub:[[/(1000이10개|천이열개|1000.{0,4}10개)/,'10000은 1000이 몇 개인 수인가요?'],[/(만|10000)/,'1000이 10개인 수를 무엇이라고 읽나요?'],DIG],
 g:[()=>{const k=pick([1,10,100,1000]);return N(`10000은 ${cm(10000-k)}보다 얼마 큰 수일까요?`,k,`10000 − ${cm(10000-k)} = ${cm(k)}`)},
  ()=>{const[k,u]=pick([[1000,'1000'],[100,'100'],[10,'10']]);return N(`10000은 ${u}이 몇 개인 수일까요?`,10000/k,`10000 ÷ ${k} = ${10000/k}`)},
  ()=>{const a=R(2,9)*1000;return N(`10000이 되려면 ${cm(a)}에 얼마를 더해야 할까요?`,10000-a,`10000 − ${cm(a)} = ${cm(10000-a)}`)},
  ()=>{const k=R(1,9);return N(`한 묶음에 1000장씩 든 색종이가 ${10-k}묶음 있어요. 10000장이 되려면 몇 묶음이 더 있어야 할까요?`,k,`1000이 10개면 10000 → ${k}묶음 더`,true)}]},
{id:'bn2',u:'U25',c:'3차시',t:'다섯 자리 수',slides:[1,2,3,4,5].map(n=>`media/bn2/${n}.webp`),
 card:`<p>10000이 3개, 1000이 2개, 100이 7개, 10이 5개, 1이 6개인 수 → <b>32756</b>, 읽기: <span class="hl">삼만 이천칠백오십육</span></p><table class="tb"><tr><th>만</th><th>천</th><th>백</th><th>십</th><th>일</th></tr><tr><td>3</td><td>2</td><td>7</td><td>5</td><td>6</td></tr><tr><td>30000</td><td>2000</td><td>700</td><td>50</td><td>6</td></tr></table><p>32756 = 30000 + 2000 + 700 + 50 + 6</p>`,
 star:'자리마다 숫자가 나타내는 값이 달라요. 0인 자리는 읽지 않아요.',
 model:'다섯 자리 수는 만, 천, 백, 십, 일의 자리로 되어 있어요. 32756에서 3은 만의 자리라 30000을 나타내고, 2는 2000, 7은 700을 나타내요. 읽을 때는 삼만 이천칠백오십육이라고 읽어요.',
 rub:[[/(자리)/,'다섯 자리 수에는 어떤 자리들이 있나요?'],[/(나타내|값)/,'같은 숫자도 자리에 따라 어떻게 달라지나요?'],DIG],
 g:[()=>{const n=R(10000,99999),k=R(0,4),pos=['만','천','백','십','일'][k],dg=+String(n)[k];return N(`${cm(n)}에서 ${pos}의 자리 숫자가 나타내는 값은 얼마일까요?`,dg*10**(4-k),`${pos}의 자리 숫자 ${dg} → ${cm(dg*10**(4-k))}`)},
  ()=>{const a=[R(1,9),R(0,9),R(0,9),R(0,9),R(0,9)];const n=+a.join('');return N(`10000이 ${a[0]}개, 1000이 ${a[1]}개, 100이 ${a[2]}개, 10이 ${a[3]}개, 1이 ${a[4]}개인 수는?`,n,`${a.map((d,i)=>d*10**(4-i)).join(' + ')} = ${n}`)},
  ()=>{const n=R(10000,99999);let w=n;do{w=n+pick([1,10,100,1000,-1,-10])}while(w===n||w<10000||w>99999);return M(`"${krRead(n)}"를 수로 바르게 쓴 것은?`,[cm(n),cm(w),cm(n*10>99999?Math.floor(n/10):n*10)].filter((v,i,a)=>a.indexOf(v)===i),`${krRead(n)} = ${cm(n)}`)},
  ()=>{const a=R(1,9),b=R(1,9);return N(`10000원짜리 지폐 ${a}장, 1000원짜리 지폐 ${b}장은 모두 몇 원일까요?`,a*10000+b*1000,`${a*10000} + ${b*1000} = ${cm(a*10000+b*1000)}(원)`,true)}]},
{id:'bn3',u:'U25',c:'4차시',t:'십만, 백만, 천만',slides:[1,2,3,4,5].map(n=>`media/bn3/${n}.webp`),
 card:`<p>10000이 10개 → <b>100000</b>(십만), 100개 → <b>1000000</b>(백만), 1000개 → <b>10000000</b>(천만)</p><table class="tb"><tr><th>천만</th><th>백만</th><th>십만</th><th>만</th><th>천</th><th>백</th><th>십</th><th>일</th></tr><tr><td>5</td><td>3</td><td>2</td><td>8</td><td>0</td><td>0</td><td>0</td><td>0</td></tr></table><p>53280000 → <span class="hl">5328만</span> → 오천삼백이십팔만</p>`,
 star:'일의 자리부터 네 자리씩 끊으면 "만" 단위가 보여요!',
 model:'10000이 10개면 십만, 100개면 백만, 1000개면 천만이에요. 큰 수는 일의 자리부터 네 자리씩 끊어서 읽으면 편해요. 53280000은 네 자리씩 끊으면 5328만이라 오천삼백이십팔만이라고 읽어요.',
 rub:[[/(네자리|4자리|끊)/,'큰 수를 쉽게 읽으려면 어떻게 끊어 읽나요?'],[/(십만|백만|천만)/,'10000이 10개, 100개, 1000개인 수를 무엇이라고 하나요?'],DIG],
 g:[()=>{const[k,nm]=pick([[10,'십만'],[100,'백만'],[1000,'천만']]);return N(`10000이 몇 개이면 ${nm}일까요?`,k,`${nm} = 10000 × ${k}`)},
  ()=>{const m=R(1000,9999),n=m*10000;return M(`${cm(n)}을 읽은 것은?`,[krRead(n),krRead(m*1000),krRead(m*100000>9e9?m*1000:m*100000)].filter((v,i,a)=>a.indexOf(v)===i),`네 자리씩 끊으면 ${m}만`)},
  ()=>{const n=R(10000000,99999999),k=R(0,3),pos=['천만','백만','십만','만'][k],dg=+String(n)[k];return N(`${cm(n)}에서 ${pos}의 자리 숫자는?`,dg,`${cm(n)}의 ${pos}의 자리 → ${dg}`)},
  ()=>{const a=R(2,9),b=R(1,9);return N(`100만 원짜리 수표 ${a}장과 10만 원짜리 수표 ${b}장은 모두 몇 만 원일까요?`,a*100+b*10,`${a*100}만 + ${b*10}만 = ${a*100+b*10}만(원)`,true)}]},
{id:'bn4',u:'U25',c:'5차시',t:'억 알아보기',slides:[1,2,3,4,5].map(n=>`media/bn4/${n}.webp`),
 card:`<p>1000만이 10개인 수 → <b>100000000</b>, <span class="hl">1억</span>(일억)</p><p>1억이 325개 → 325억, 32500000000</p><p>네 자리씩 끊어 <b>억, 만, 일</b> 단위로 읽어요: 3억 2500만 → 삼억 이천오백만</p>`,
 star:'0이 8개면 억! 네 자리씩 끊어 "억 → 만 → 일" 순서로 읽어요.',
 model:'1000만이 10개인 수를 1억이라고 하고 100000000처럼 0이 8개예요. 억이 넘는 수도 일의 자리부터 네 자리씩 끊어 억, 만 단위로 읽어요. 325000000은 3억 2500만이에요.',
 rub:[[/(1000만이10개|천만이열개|0이8개|0이여덟)/,'1억은 1000만이 몇 개인 수인가요?'],[/(네자리|4자리|끊)/,'억이 넘는 수는 어떻게 읽나요?'],DIG],
 g:[()=>{const a=R(1,9),b=R(100,9999);const v=a*1e8+b*1e4;return M(`${cm(v)}을 읽은 것은?`,[krN(v),krN(a*1e7+b*1e3),krN(a*1e9+b*1e5)].filter((x,i,arr)=>arr.indexOf(x)===i),`네 자리씩 끊으면 ${krN(v)}`)},
  ()=>N('1억은 1000만이 몇 개인 수일까요?',10,'1000만 × 10 = 1억'),
  ()=>{const a=R(1,9),b=R(1,9);return N(`${a}억 ${b}000만은 1000만이 몇 개인 수일까요?`,a*10+b,`${a}억 = 1000만 ${a*10}개, ${b}000만 = 1000만 ${b}개`)},
  ()=>{const k=R(2,99);return N(`1억이 ${k}개인 수를 쓰면 0이 모두 몇 개일까요? (${k}억)`,8+(k%10===0?1:0),`${k}00000000 → 0이 ${8+(k%10===0?1:0)}개`)}]},
{id:'bn5',u:'U25',c:'6차시',t:'조 알아보기',slides:[1,2,3,4,5].map(n=>`media/bn5/${n}.webp`),
 card:`<p>1000억이 10개인 수 → <b>1000000000000</b>, <span class="hl">1조</span>(일조), 0이 12개</p><p>4조 2700억 → 4270000000000</p><p>네 자리씩 끊으면 <b>조 · 억 · 만 · 일</b> 순서예요.</p>`,
 star:'만(0 4개) → 억(0 8개) → 조(0 12개): 네 자리마다 새 단위!',
 model:'1000억이 10개인 수를 1조라고 하고 0이 12개예요. 큰 수는 일의 자리부터 네 자리씩 끊어 조, 억, 만 단위로 읽어요. 4270000000000은 4조 2700억이에요.',
 rub:[[/(1000억이10개|천억이열개|0이12개|0이열두)/,'1조는 1000억이 몇 개인 수인가요?'],[/(네자리|4자리|끊|단위)/,'조가 있는 수는 어떻게 읽나요?'],DIG],
 g:[()=>N('1조는 1000억이 몇 개인 수일까요?',10,'1000억 × 10 = 1조'),
  ()=>{const a=R(1,9),b=R(1,9);return N(`${a}조 ${b}000억은 1000억이 몇 개인 수일까요?`,a*10+b,`${a}조 = 1000억 ${a*10}개`)},
  ()=>{const a=R(1,99),b=R(100,9999);return M(`"${a}조 ${b}억"을 바르게 나타낸 것은?`,[`${a}${String(b).padStart(4,'0')}00000000`,`${a}${String(b).padStart(4,'0')}0000`,`${a}${b}0000000000`].filter((x,i,arr)=>arr.indexOf(x)===i),`조 뒤에 억 네 자리, 만 네 자리, 일 네 자리`)},
  ()=>{const[k,nm]=pick([[4,'만'],[8,'억'],[12,'조']]);return N(`1${nm}을 수로 쓰면 0이 몇 개일까요?`,k,`1${nm} = 1 뒤에 0이 ${k}개`)}]},
{id:'bn6',u:'U25',c:'7차시',t:'뛰어 세기',slides:[1,2,3,4,5].map(n=>`media/bn6/${n}.webp`),
 card:`<p>얼마씩 커지는지 보고 그 자리 숫자를 1씩 늘려요.</p><p>10만씩: 32만 → 42만 → 52만 → 62만 (십만의 자리가 1씩)</p><p>1억씩: 3억 → 4억 → 5억 (억의 자리가 1씩)</p>${DG.line(0,600000,100000,{labelEvery:1,fmt:v=>v/10000+'만'})}`,
 star:'몇씩 뛰어 세었는지 먼저 찾고, 그 자리 숫자만 바꿔요.',
 model:'뛰어 세기는 일정한 수만큼 커지거나 작아지게 세는 거예요. 10만씩 뛰어 세면 십만의 자리 숫자가 1씩 커져서 32만 다음은 42만이에요. 먼저 얼마씩 뛰었는지 찾아요.',
 rub:[[/(씩|만큼|일정)/,'뛰어 세기는 어떻게 세는 건가요?'],[/(자리)/,'10만씩 뛰어 세면 어느 자리 숫자가 바뀌나요?'],DIG],
 g:[()=>{const[st,nm]=pick([[10000,'1만'],[100000,'10만'],[1000000,'100만']]);const a=R(1,9)*st+R(0,9)*st/10;return N(`${cm(a)}에서 ${nm}씩 3번 뛰어 세면 얼마일까요?`,a+3*st,`${cm(a)} → ${cm(a+st)} → ${cm(a+2*st)} → ${cm(a+3*st)}`)},
  ()=>{const st=pick([1000,10000,100000]);const a=R(1,50)*st;return N(`${cm(a)}, ${cm(a+st)}, ${cm(a+2*st)}, □에서 □에 알맞은 수는?`,a+3*st,`${cm(st)}씩 커져요 → ${cm(a+3*st)}`)},
  ()=>{const st=pick([10000,100000]);const a=R(3,9)*st*10;return N(`${cm(a)}에서 ${cm(st)}씩 거꾸로 2번 뛰어 세면?`,a-2*st,`${cm(a)} → ${cm(a-st)} → ${cm(a-2*st)}`)},
  ()=>{const s=R(2,9)*10;return N(`한 달에 ${s}만 원씩 모으면 5달 뒤에는 몇 만 원이 될까요? (처음엔 0원)`,s*5,`${s}만씩 5번 → ${s*5}만`,true)}]},
{id:'bn7',u:'U25',c:'8차시',t:'수의 크기 비교',slides:[1,2,3,4,5].map(n=>`media/bn7/${n}.webp`),
 card:`<p>① 자리 수가 다르면 <span class="hl">자리 수가 많은 수</span>가 더 커요. 123456 &gt; 98765</p><p>② 자리 수가 같으면 <span class="hl">가장 높은 자리부터</span> 차례로 비교해요. 3<b>5</b>2400 &gt; 3<b>4</b>9800</p>`,
 star:'먼저 자리 수 세기 → 같으면 높은 자리부터 비교!',
 model:'큰 수의 크기를 비교할 때는 먼저 자리 수를 비교해서 자리 수가 많은 쪽이 커요. 자리 수가 같으면 가장 높은 자리부터 숫자를 비교해요. 352400과 349800은 십만 자리가 같고 만의 자리가 5와 4라서 352400이 더 커요.',
 rub:[[/(자리수|몇자리)/,'자리 수가 다르면 어떻게 비교하나요?'],[/(높은자리|앞자리|큰자리)/,'자리 수가 같으면 어디부터 비교하나요?'],DIG],
 g:[()=>{let a,b;do{a=R(100000,999999);b=a+pick([-1,1])*R(1,9)*pick([10,100,1000,10000])}while(b<100000||b>999999||a===b);return M(`더 큰 수는?`,[cm(Math.max(a,b)),cm(Math.min(a,b))],`높은 자리부터 비교해요.`)},
  ()=>{const a=R(10000,99999),b=R(100000,999999);return M(`${cm(a)}과 ${cm(b)} 중 더 큰 수는?`,[cm(b),cm(a)],'자리 수가 많은 수가 커요.')},
  ()=>{const arr=[...new Set([...Array(3)].map(()=>R(1000000,9999999)))];if(arr.length<3)arr.push(arr[0]+1);const mx=Math.max(...arr);return M(`가장 큰 수는?`,[cm(mx),...arr.filter(x=>x!==mx).map(cm)],'높은 자리부터 비교해요.')},
  ()=>{let a,b;do{a=R(1,9);b=R(10,99)}while(a*10===b);const x=a*1e8,y=b*1e7;return M(`${a}억과 ${b*1000}만 중 더 큰 것은?`,[x>y?`${a}억`:`${b*1000}만`,x>y?`${b*1000}만`:`${a}억`,'같다'],`${a}억 = ${a*10000}만 → ${x>y?a+'억':b*1000+'만'}이 커요.`)}]},

/* ---------- U26 (4-1) 각도 ---------- */
{id:'ag1',u:'U26',c:'2차시',t:'각의 크기 비교',slides:[1,2,3,4,5].map(n=>`media/ag1/${n}.webp`),
 card:`<p>각의 크기는 <span class="hl">두 변이 벌어진 정도</span>예요. 변의 길이와는 관계없어요.</p><div style="display:flex;gap:6px;flex-wrap:wrap">${G4.ang(40,{lab:'가',cap:'가'})}${G4.ang(75,{lab:'나',cap:'나'})}</div><p>두 변이 더 많이 벌어진 <b>나</b>가 더 큰 각이에요.</p>`,
 star:'변이 길다고 큰 각이 아니에요. 벌어진 정도만 봐요!',
 model:'각의 크기는 두 변이 벌어진 정도로 정해져요. 변을 길게 그려도 각의 크기는 그대로예요. 예를 들어 40°보다 75°가 더 많이 벌어져서 더 큰 각이에요.',
 rub:[[/(벌어)/,'각의 크기는 무엇으로 정해지나요?'],[/(길이.{0,8}(관계없|상관없|아니)|길게)/,'변의 길이는 각의 크기와 관계가 있나요?'],DIG],
 g:[()=>{let a,b;do{a=R(2,16)*10;b=R(2,16)*10}while(a===b);return M(`더 큰 각은?<div style="display:flex;gap:4px;flex-wrap:wrap">${G4.ang(a,{lab:'',cap:'가'})}${G4.ang(b,{lab:'',cap:'나'})}</div>`,[a>b?'가':'나',a>b?'나':'가','같다'],'두 변이 더 많이 벌어진 각이 커요.')},
  ()=>M('각의 크기에 대한 설명으로 옳은 것은?',['두 변이 벌어진 정도로 정해진다','변이 길수록 크다','꼭짓점이 클수록 크다'],'각의 크기는 벌어진 정도예요.'),
  ()=>{const a=R(3,15)*10;return M(`두 변의 길이를 2배로 늘이면 각의 크기는 어떻게 될까요?${G4.ang(a)}`,['그대로이다','2배가 된다','반이 된다'],'변의 길이와 각의 크기는 관계없어요.')},
  ()=>{let a,b,c;do{a=R(2,16)*10;b=R(2,16)*10;c=R(2,16)*10}while(new Set([a,b,c]).size<3);const mx=Math.max(a,b,c),nm=['가','나','다'][[a,b,c].indexOf(mx)];return M(`가장 작은 각은?<div style="display:flex;gap:4px;flex-wrap:wrap">${G4.ang(a,{lab:'',cap:'가'})}${G4.ang(b,{lab:'',cap:'나'})}${G4.ang(c,{lab:'',cap:'다'})}</div>`,[['가','나','다'][[a,b,c].indexOf(Math.min(a,b,c))],...['가','나','다'].filter(x=>x!==['가','나','다'][[a,b,c].indexOf(Math.min(a,b,c))])],'가장 적게 벌어진 각을 찾아요.')}]},
{id:'ag2',u:'U26',c:'3차시',t:'각의 크기 재기',slides:[1,2,3,4,5].map(n=>`media/ag2/${n}.webp`),
 card:`<p>직각을 똑같이 90으로 나눈 하나를 <b>1도</b>(1°)라고 해요. 직각 = <span class="hl">90°</span></p><p>각도기 재는 순서: ① 각도기 중심을 꼭짓점에 맞추기 ② 밑금을 한 변에 맞추기 ③ 다른 변이 닿은 <b>눈금</b> 읽기 (밑금이 0인 쪽 눈금)</p>${G4.prot(60,{cap:'60°'})}`,
 star:'0에서 시작한 쪽의 눈금을 읽어요. 안쪽·바깥쪽 눈금을 헷갈리지 않기!',
 model:'각도는 각도기로 재요. 각도기의 중심을 각의 꼭짓점에 맞추고 밑금을 한 변에 맞춘 다음, 다른 변이 가리키는 눈금을 읽어요. 이때 0부터 시작한 쪽 눈금을 읽어야 해서 60°를 120°로 읽지 않아요.',
 rub:[[/(중심|꼭짓점)/,'각도기의 중심은 어디에 맞추나요?'],[/(밑금|한변)/,'각도기의 밑금은 어디에 맞추나요?'],[/(눈금|0)/,'어느 쪽 눈금을 읽나요?'],DIG],
 g:[()=>{const a=R(1,17)*10;return N(`각도기로 잰 각은 몇 도일까요?${G4.prot(a)}`,a,`0에서 시작한 눈금을 읽으면 ${a}°`)},
  ()=>{const a=R(10,17)*10;return N(`각도기로 잰 둔각은 몇 도일까요?${G4.prot(a)}`,a,`0에서 시작한 눈금을 읽으면 ${a}°`)},
  ()=>N('직각은 몇 도일까요?',90,'직각 = 90°'),
  ()=>{const a=R(2,8)*10;return M(`이 각을 재었더니 ${a}°와 ${180-a}°에 다른 변이 걸쳐 있어요. 밑금의 0에서 시작했다면 알맞은 각도는?${G4.prot(a)}`,[a+'°',(180-a)+'°','90°'],'0에서 시작한 쪽 눈금을 읽어요.')}]},
{id:'ag3',u:'U26',c:'4차시',t:'예각과 둔각',slides:[1,2,3,4,5].map(n=>`media/ag3/${n}.webp`),
 card:`<p>0°보다 크고 직각보다 작은 각 = <b>예각</b></p><p>직각보다 크고 180°보다 작은 각 = <b>둔각</b></p><div style="display:flex;gap:6px;flex-wrap:wrap">${G4.ang(50,{cap:'예각'})}${G4.ang(90,{cap:'직각'})}${G4.ang(130,{cap:'둔각'})}</div>`,
 star:'기준은 직각(90°)! 작으면 예각, 크면 둔각.',
 model:'각은 직각인 90°를 기준으로 나눠요. 0°보다 크고 90°보다 작은 각은 예각, 90°보다 크고 180°보다 작은 각은 둔각이에요. 50°는 예각, 130°는 둔각이에요.',
 rub:[[/예각/,'90°보다 작은 각을 무엇이라고 하나요?'],[/둔각/,'90°보다 큰 각을 무엇이라고 하나요?'],[/(직각|90)/,'예각과 둔각을 나누는 기준은 무엇인가요?'],DIG],
 g:[()=>{const a=pick([R(1,8)*10,R(10,17)*10,90,R(1,8)*10+5]),o=['예각','직각','둔각'],k=a<90?0:a===90?1:2;return M(`${a}°는 어떤 각일까요?${G4.ang(a)}`,[o[k],...o.filter((_,i)=>i!==k)],a<90?'0°보다 크고 90°보다 작으면 예각':a>90?'90°보다 크고 180°보다 작으면 둔각':'90°는 직각')},
  ()=>{const ls=[R(1,8)*10+5,R(10,17)*10,R(1,8)*10,R(10,17)*10+5,90];const n=ls.filter(x=>x>90&&x<180).length;return N(`${ls.map(x=>x+'°').join(', ')} 중 둔각은 몇 개일까요?`,n,`90°보다 크고 180°보다 작은 각 → ${n}개`)},
  ()=>{const ls=[R(1,8)*10,R(10,17)*10,R(1,8)*10+5,R(10,17)*10+5,90,R(2,8)*10];const n=ls.filter(x=>x<90).length;return N(`${ls.map(x=>x+'°').join(', ')} 중 예각은 몇 개일까요?`,n,`0°보다 크고 90°보다 작은 각 → ${n}개`)},
  ()=>{const[h,ok]=pick([[3,'직각'],[9,'직각'],[2,'예각'],[1,'예각'],[4,'둔각'],[5,'둔각']]);const o=['예각','직각','둔각'];return M(`시계가 ${h}시 정각일 때 긴바늘과 짧은바늘이 이루는 작은 쪽 각은?`,[ok,...o.filter(x=>x!==ok)],`${h}시 → ${h*30}° → ${ok}`)}]},
{id:'ag4',u:'U26',c:'5차시',t:'각도 어림하기',slides:[1,2,3,4,5].map(n=>`media/ag4/${n}.webp`),
 card:`<p>각도를 어림할 때는 <span class="hl">직각(90°)이나 직각의 반(45°)</span>과 비교해요.</p>${G4.ang(60,{lab:'약 60°'})}<p>직각보다 조금 작고 45°보다 크면 약 60°로 어림할 수 있어요. 각도기로 재어 어림과 비교해요.</p>`,
 star:'어림한 값과 잰 값의 차가 작을수록 잘 어림한 거예요.',
 model:'각도를 어림할 때는 90°인 직각이나 그 절반인 45°와 비교해요. 직각보다 조금 작고 45°보다 크면 60° 정도로 어림해요. 그다음 각도기로 재어 어림한 값과 비교해요.',
 rub:[[/(직각|90|45)/,'각도를 어림할 때 무엇과 비교하나요?'],[/(재|비교)/,'어림한 다음 어떻게 확인하나요?'],DIG],
 g:[()=>{const a=R(2,16)*10,lo=Math.max(0,a-30),hi=Math.min(180,a+30);const w=a<90?pick([a+60,170]):pick([a-60,20]);return M(`이 각을 가장 알맞게 어림한 것은?${G4.ang(a,{lab:'?'})}`,[`약 ${a}°`,`약 ${w}°`,`약 ${a<=90?a+90:a-90}°`].filter((x,i,arr)=>arr.indexOf(x)===i),`직각, 직각의 반과 비교하면 약 ${a}°`)},
  ()=>{const a=R(3,15)*10,e=a+pick([-10,10,-5,5]),f=a+pick([-20,20]);return M(`실제 ${a}°인 각을 민수는 ${e}°, 지아는 ${f}°로 어림했어요. 더 잘 어림한 사람은?`,['민수','지아','같다'],`차: 민수 ${Math.abs(e-a)}°, 지아 ${Math.abs(f-a)}°`)},
  ()=>{const a=R(1,8)*10;return M(`${a}°는 직각보다 클까요, 작을까요?`,['작다','크다','같다'],'직각은 90°예요.')},
  ()=>{const a=R(2,8)*10,e=a+pick([-10,10,-20,20]);return N(`각도기로 잰 각은 ${a}°이고 어림한 각은 ${e}°예요. 두 각도의 차는 몇 도일까요?`,Math.abs(a-e),`|${a} − ${e}| = ${Math.abs(a-e)}`)}]},
{id:'ag5',u:'U26',c:'6차시',t:'각도의 합과 차',slides:[1,2,3,4,5].map(n=>`media/ag5/${n}.webp`),
 card:`<p>각도의 합과 차는 <span class="hl">자연수의 덧셈, 뺄셈처럼</span> 계산하고 단위 °를 붙여요.</p><p>50° + 35° = <b>85°</b> · 120° − 45° = <b>75°</b></p><p>직선이 이루는 각 = <b>180°</b> → 180° − 70° = 110°</p>`,
 star:'직선 위에서 나뉜 두 각의 합은 180°!',
 model:'각도의 합과 차는 자연수의 덧셈과 뺄셈처럼 계산하고 °를 붙여요. 50°+35°=85°예요. 직선이 이루는 각은 180°라서 한 각이 70°면 나머지는 180°-70°=110°예요.',
 rub:[[/(덧셈|뺄셈|더하|빼)/,'각도의 합과 차는 어떻게 계산하나요?'],[/(180|직선)/,'직선이 이루는 각은 몇 도인가요?'],DIG],
 g:[()=>{const a=R(1,9)*10+R(0,1)*5,b=R(1,8)*10;return N(`${a}° + ${b}°는 몇 도일까요?`,a+b,`${a} + ${b} = ${a+b}(°)`)},
  ()=>{const a=R(9,17)*10,b=R(1,8)*10+5;return N(`${a}° − ${b}°는 몇 도일까요?`,a-b,`${a} − ${b} = ${a-b}(°)`)},
  ()=>{const a=R(2,16)*10;return N(`직선을 두 각으로 나누었어요. 한 각이 ${a}°일 때 다른 각은 몇 도일까요?`,180-a,`180 − ${a} = ${180-a}(°)`)},
  ()=>{const a=R(6,8)*10,b=R(4,7)*10;return N(`${a}°와 ${b}°를 겹치지 않게 이어 붙인 각에서 직각(90°)을 빼면 몇 도일까요?`,a+b-90,`${a} + ${b} − 90 = ${a+b-90}(°)`)}]},
{id:'ag6',u:'U26',c:'7차시',t:'삼각형의 세 각의 크기의 합',slides:[1,2,3,4,5].map(n=>`media/ag6/${n}.webp`),
 card:`<p>삼각형의 세 각을 잘라 꼭짓점이 한 점에 모이도록 이어 붙이면 <span class="hl">직선</span>이 돼요.</p><p>삼각형의 세 각의 크기의 합 = <b>180°</b></p>${G4.tri(50,70,{lab:['50°','70°','?'],cap:'? = 180° − 50° − 70° = 60°'})}`,
 star:'모르는 한 각 = 180° − (아는 두 각의 합)',
 model:'삼각형의 세 각을 잘라 한 점에 모아 붙이면 직선이 되어서 세 각의 합은 180°예요. 두 각이 50°와 70°면 나머지 한 각은 180°-50°-70°=60°예요.',
 rub:[[/180/,'삼각형의 세 각의 합은 몇 도인가요?'],[/(직선|잘라|이어붙)/,'세 각의 합이 180°인 것을 어떻게 알 수 있나요?'],DIG],
 g:[()=>{let a,b;do{a=R(3,10)*10;b=R(3,10)*10}while(a+b>=170);return N(`□ 안에 알맞은 각도는 몇 도일까요?${G4.tri(a,b,{lab:[a+'°',b+'°','□']})}`,180-a-b,`180 − ${a} − ${b} = ${180-a-b}(°)`)},
  ()=>{let a,b;do{a=R(20,95);b=R(20,95)}while(a+b>=165);return N(`삼각형의 두 각이 ${a}°, ${b}°일 때 나머지 한 각은 몇 도일까요?`,180-a-b,`180 − ${a} − ${b} = ${180-a-b}(°)`)},
  ()=>{const a=R(2,6)*10;return N(`직각삼각형에서 한 예각이 ${a}°이면 다른 예각은 몇 도일까요?${G4.tri(90,a,{lab:['90°',a+'°','?']})}`,90-a,`180 − 90 − ${a} = ${90-a}(°)`)},
  ()=>{let a,b;do{a=R(3,9)*10;b=R(3,9)*10}while(a+b>=170);const c=180-a-b,x=pick([[a,b,c],[a,b,c+10],[a,b,c-10]]);const right=x[2]===c;return M(`세 각이 ${x[0]}°, ${x[1]}°, ${x[2]}°인 삼각형이 있을 수 있을까요?`,[right?'있다':'없다',right?'없다':'있다'],`합 = ${x[0]+x[1]+x[2]}° ${right?'= 180°':'≠ 180°'}`)}]},
{id:'ag7',u:'U26',c:'8차시',t:'사각형의 네 각의 크기의 합',slides:[1,2,3,4,5].map(n=>`media/ag7/${n}.webp`),
 card:`<p>사각형은 대각선 하나로 <span class="hl">삼각형 2개</span>로 나눌 수 있어요.</p><p>사각형의 네 각의 크기의 합 = 180° × 2 = <b>360°</b></p>${G4.quad(G4.QUAD.any(),{diag:[[0,2]],cap:'삼각형 2개 → 360°'})}`,
 star:'모르는 한 각 = 360° − (아는 세 각의 합)',
 model:'사각형은 대각선을 그으면 삼각형 2개로 나뉘어요. 삼각형 하나의 세 각의 합이 180°이니까 사각형 네 각의 합은 180°×2=360°예요. 세 각이 80°, 100°, 70°면 나머지는 110°예요.',
 rub:[[/360/,'사각형의 네 각의 합은 몇 도인가요?'],[/(삼각형.{0,6}(2|두)|2개|두개|대각선)/,'왜 360°인지 삼각형으로 설명할 수 있나요?'],DIG],
 g:[()=>{let a,b,c;do{a=R(6,12)*10;b=R(6,12)*10;c=R(6,12)*10}while(360-a-b-c<40||360-a-b-c>160);return N(`□ 안에 알맞은 각도는 몇 도일까요?${G4.quad(G4.QUAD.any(),{ang:[a+'°',b+'°',c+'°','□']})}`,360-a-b-c,`360 − ${a} − ${b} − ${c} = ${360-a-b-c}(°)`)},
  ()=>{let a,b,c;do{a=R(50,130);b=R(50,130);c=R(50,130)}while(360-a-b-c<30||360-a-b-c>170);return N(`사각형의 세 각이 ${a}°, ${b}°, ${c}°일 때 나머지 한 각은 몇 도일까요?`,360-a-b-c,`360 − ${a} − ${b} − ${c} = ${360-a-b-c}(°)`)},
  ()=>N('사각형을 대각선 하나로 나누면 삼각형이 몇 개 생길까요?',2,'대각선 하나 → 삼각형 2개'),
  ()=>{const a=R(6,12)*10;return N(`평행사변형의 한 각이 ${a}°이고 마주 보는 각도 ${a}°예요. 나머지 두 각의 합은 몇 도일까요?`,360-2*a,`360 − ${a} × 2 = ${360-2*a}(°)`)}]},

/* ---------- U27 (4-1) 곱셈과 나눗셈 ---------- */
{id:'md1',u:'U27',c:'2차시',t:'(세 자리 수)×(몇십)',slides:[1,2,3,4,5].map(n=>`media/md1/${n}.webp`),
 card:`<p>325 × 40 → 325 × 4 = 1300을 먼저 구하고, 몇십이니까 <span class="hl">끝에 0을 1개</span> 붙여요.</p><p>325 × 40 = <b>13000</b></p>`,
 star:'×몇십은 ×몇을 하고 0을 하나 붙여요.',
 model:'세 자리 수에 몇십을 곱할 때는 몇을 먼저 곱하고 그 결과에 0을 하나 붙여요. 325×40은 325×4=1300에 0을 붙여 13000이에요.',
 rub:[[/0.{0,6}(붙|하나|1개)/,'몇십을 곱할 때 마지막에 무엇을 하나요?'],[/(몇을|먼저)/,'무엇을 먼저 계산하나요?'],DIG],
 g:[()=>{const a=R(101,999),b=R(2,9)*10;return N(`${a} × ${b}를 계산하세요.`,a*b,`${a} × ${b/10} = ${a*b/10} → 0을 붙여 ${a*b}`)},
  ()=>{const a=R(101,999),b=R(2,9);return N(`${a} × ${b} = ${a*b}일 때, ${a} × ${b*10}은?`,a*b*10,`0을 하나 붙여요 → ${a*b*10}`)},
  ()=>{const a=R(110,500),b=R(2,9)*10;return N(`한 상자에 ${a}개씩 든 클립이 ${b}상자 있어요. 클립은 모두 몇 개일까요?`,a*b,`${a} × ${b} = ${cm(a*b)}(개)`,true)},
  ()=>{const a=R(101,999),b=R(2,9)*10;return M(`${a} × ${b}와 계산 결과가 같은 것은?`,[`${a} × ${b/10} × 10`,`${a} × ${b/10}`,`${a} × ${b} × 10`],'×몇십 = ×몇 ×10')}]},
{id:'md2',u:'U27',c:'3차시',t:'(세 자리 수)×(몇십몇)',slides:[1,2,3,4,5].map(n=>`media/md2/${n}.webp`),
 card:`<p>214 × 35 = 214 × 30 + 214 × 5</p><p>= 6420 + 1070 = <b>7490</b></p><p>몇십몇을 <span class="hl">몇십과 몇으로 나누어</span> 각각 곱한 다음 더해요.</p>`,
 star:'세로셈에서 ×몇십 줄은 한 칸 왼쪽으로(일의 자리 0) 써요.',
 model:'세 자리 수에 몇십몇을 곱할 때는 몇십몇을 몇십과 몇으로 나누어 각각 곱하고 더해요. 214×35는 214×30=6420과 214×5=1070을 더해 7490이에요.',
 rub:[[/(나누어|나눠|가르|몇십과몇)/,'몇십몇을 어떻게 나누어 곱하나요?'],[/(더해|더하|합)/,'각각 곱한 결과는 어떻게 하나요?'],DIG],
 g:[()=>{const a=R(101,999),b=R(11,99);return N(`${a} × ${b}를 계산하세요.`,a*b,`${a} × ${b-b%10} + ${a} × ${b%10} = ${a*(b-b%10)} + ${a*(b%10)} = ${a*b}`)},
  ()=>{const a=R(101,999),b=R(12,98);return M(`${a} × ${b}를 계산하는 방법으로 옳은 것은?`,[`${a} × ${b-b%10} + ${a} × ${b%10}`,`${a} × ${b-b%10} × ${b%10}`,`${a} × ${Math.floor(b/10)} + ${a} × ${b%10}`],'몇십과 몇으로 나누어 곱하고 더해요.')},
  ()=>{const a=R(120,600),b=R(12,40);return N(`하루에 ${a}걸음씩 ${b}일 동안 걸으면 모두 몇 걸음일까요?`,a*b,`${a} × ${b} = ${cm(a*b)}(걸음)`,true)},
  ()=>{const a=R(101,999),b=R(11,99);return N(`${a} × ${b}에서 ${a} × ${b-b%10}의 값은?`,a*(b-b%10),`${a} × ${b-b%10} = ${a*(b-b%10)}`)}]},
{id:'md3',u:'U27',c:'4차시',t:'몇십으로 나누기',slides:[1,2,3,4,5].map(n=>`media/md3/${n}.webp`),
 card:`<p>240 ÷ 30: 30 × <b>8</b> = 240이니까 몫은 8</p><p>나머지가 있으면: 250 ÷ 30 → 30 × 8 = 240, 250 − 240 = 10 → 몫 <b>8</b>, 나머지 <b>10</b></p><p class="muted">24 ÷ 3을 떠올리면 몫을 쉽게 찾을 수 있어요.</p>`,
 star:'나머지는 항상 나누는 수(몇십)보다 작아야 해요.',
 model:'몇십으로 나눌 때는 나누는 수에 어떤 수를 곱해야 나누어지는 수에 가까운지 생각해요. 240÷30은 30×8=240이라 몫이 8이에요. 250÷30이면 몫 8, 나머지 10이고 나머지는 30보다 작아야 해요.',
 rub:[[/(곱|×)/,'몫은 어떻게 찾나요?'],[/(나머지)/,'나누어떨어지지 않으면 무엇이 남나요?'],DIG],
 g:[()=>{const d=R(2,9)*10,q=R(2,9);return N(`${d*q} ÷ ${d}의 몫은?`,q,`${d} × ${q} = ${d*q}`)},
  ()=>{const d=R(2,9)*10,q=R(2,9),r=R(1,d-1);return N(`${d*q+r} ÷ ${d}의 나머지는?`,r,`${d} × ${q} = ${d*q}, ${d*q+r} − ${d*q} = ${r}`)},
  ()=>{const d=R(2,9)*10,q=R(2,9),r=R(1,d-1);return N(`${d*q+r} ÷ ${d}의 몫은?`,q,`${d} × ${q} = ${d*q} → 몫 ${q}, 나머지 ${r}`)},
  ()=>{const d=pick([20,30,40,50]),q=R(3,9),r=R(1,d-1);return N(`사탕 ${d*q+r}개를 한 봉지에 ${d}개씩 담으면 몇 봉지가 될까요?`,q,`${d*q+r} ÷ ${d} = ${q} … ${r}`,true)}]},
{id:'md4',u:'U27',c:'5차시',t:'몇십몇으로 나누기 (1) 몫이 한 자리 수',slides:[1,2,3,4,5].map(n=>`media/md4/${n}.webp`),
 card:`<p>196 ÷ 28: 28을 30으로 <span class="hl">어림</span>하면 30 × 7 = 210, 30 × 6 = 180 → 몫을 7로 해 봐요.</p><p>28 × 7 = 196 → 몫 <b>7</b></p><p>곱이 나누어지는 수보다 크면 몫을 1 줄이고, 나머지가 나누는 수보다 크면 1 늘려요.</p>`,
 star:'나누는 수를 몇십으로 어림해서 몫을 짐작하고, 곱해서 확인!',
 model:'몇십몇으로 나눌 때는 나누는 수를 몇십으로 어림해서 몫을 짐작해요. 196÷28은 28을 30으로 보면 몫이 7쯤이고, 28×7을 곱해서 확인하면 196이니 몫은 7이에요. 곱이 너무 크면 몫을 줄이고 나머지가 나누는 수보다 크면 몫을 늘려요.',
 rub:[[/(어림|짐작)/,'몫을 어떻게 짐작하나요?'],[/(곱해|곱해서|확인)/,'짐작한 몫이 맞는지 어떻게 확인하나요?'],DIG],
 g:[()=>{const d=R(12,49),q=R(2,9);return N(`${d*q} ÷ ${d}의 몫은?`,q,`${d} × ${q} = ${d*q}`)},
  ()=>{const d=R(12,49),q=R(2,9),r=R(1,d-1);return N(`${d*q+r} ÷ ${d}의 나머지는?`,r,`${d} × ${q} = ${d*q}, 나머지 ${r}`)},
  ()=>{const d=R(21,49),q=R(3,8);return M(`${d*q} ÷ ${d}에서 몫을 ${q+1}로 하면 ${d} × ${q+1} = ${d*(q+1)}이에요. 어떻게 고쳐야 할까요?`,[`몫을 1 줄여 ${q}로 한다`,`몫을 1 늘려 ${q+2}로 한다`,'그대로 둔다'],`${d*(q+1)}은 ${d*q}보다 커요 → 몫을 1 줄여요.`)},
  ()=>{const d=R(12,35),q=R(3,9),r=R(1,d-1);return N(`구슬 ${d*q+r}개를 ${d}개씩 나누어 담으면 남는 구슬은 몇 개일까요?`,r,`${d*q+r} ÷ ${d} = ${q} … ${r}`,true)}]},
{id:'md5',u:'U27',c:'6차시',t:'몇십몇으로 나누기 (2) 몫이 두 자리, 나누어떨어짐',slides:[1,2,3,4,5].map(n=>`media/md5/${n}.webp`),
 card:`<p>672 ÷ 32</p><p>① 67 ÷ 32 → 몫의 십의 자리 2, 67 − 64 = 3</p><p>② 3과 2를 내린 32 ÷ 32 → 몫의 일의 자리 1, 나머지 0</p><p>→ 몫 <b>21</b> (확인: 32 × 21 = 672)</p>`,
 star:'앞의 두 자리부터 나누고, 남은 수에 다음 숫자를 내려 다시 나눠요.',
 model:'몫이 두 자리인 나눗셈은 나누어지는 수의 앞 두 자리부터 나누어 몫의 십의 자리를 구하고, 남은 수에 일의 자리 숫자를 내려 다시 나눠요. 672÷32는 67÷32에서 2, 32÷32에서 1이라 몫은 21이에요.',
 rub:[[/(앞|두자리|십의자리)/,'어디부터 나누기 시작하나요?'],[/(내려|내리)/,'남은 수에는 무엇을 하나요?'],DIG],
 g:[()=>{let d,q;do{d=R(12,49);q=R(11,39)}while(d*q>999);return N(`${d*q} ÷ ${d}의 몫은?`,q,`${d} × ${q} = ${d*q}`)},
  ()=>{const d=R(12,30),q=R(11,30);return N(`${d*q} ÷ ${d}의 몫은?`,q,`${d} × ${q} = ${d*q}`)},
  ()=>{const d=R(12,40),q=R(11,24);return N(`공책 ${d*q}권을 ${d}명에게 똑같이 나누어 주면 한 명이 몇 권씩 받을까요?`,q,`${d*q} ÷ ${d} = ${q}(권)`,true)},
  ()=>{const d=R(12,40),q=R(11,24);return N(`${d*q} ÷ ${d}에서 몫의 십의 자리 숫자는?`,Math.floor(q/10),`몫 ${q}의 십의 자리 → ${Math.floor(q/10)}`)}]},
{id:'md6',u:'U27',c:'7차시',t:'몇십몇으로 나누기 (3) 몫이 두 자리, 나머지 있음',slides:[1,2,3,4,5].map(n=>`media/md6/${n}.webp`),
 card:`<p>785 ÷ 24 = <b>32 … 17</b></p><p>확인: 24 × 32 = 768, 768 + 17 = <span class="hl">785</span> ✔</p><p>(나누는 수) × (몫) + (나머지) = (나누어지는 수)</p>`,
 star:'계산이 맞았는지 곱셈과 덧셈으로 꼭 확인! 나머지 < 나누는 수.',
 model:'나머지가 있는 나눗셈도 앞 두 자리부터 나누고 다음 숫자를 내려 계산해요. 785÷24는 몫 32, 나머지 17이에요. 나누는 수×몫+나머지=나누어지는 수인지 확인하면 24×32+17=785라 맞아요.',
 rub:[[/(확인|맞는지|검산)/,'계산이 맞았는지 어떻게 확인하나요?'],[/(나머지)/,'나머지는 어떤 조건이어야 하나요?'],DIG],
 g:[()=>{let d,q,r;do{d=R(12,49);q=R(11,40);r=R(1,d-1)}while(d*q+r>999);return N(`${d*q+r} ÷ ${d}의 나머지는?`,r,`${d} × ${q} = ${d*q}, ${d*q+r} − ${d*q} = ${r}`)},
  ()=>{const d=R(12,30),q=R(11,30),r=R(1,d-1);return N(`${d*q+r} ÷ ${d}의 몫은?`,q,`${d} × ${q} = ${d*q} → 몫 ${q}, 나머지 ${r}`)},
  ()=>{const d=R(12,30),q=R(11,30),r=R(1,d-1);return N(`어떤 수를 ${d}로 나누었더니 몫이 ${q}, 나머지가 ${r}였어요. 어떤 수는?`,d*q+r,`${d} × ${q} + ${r} = ${d*q+r}`)},
  ()=>{const d=R(15,30),q=R(11,25),r=R(1,d-1);return N(`색종이 ${d*q+r}장을 한 명에게 ${d}장씩 주면 몇 명에게 줄 수 있을까요?`,q,`${d*q+r} ÷ ${d} = ${q} … ${r}`,true)}]},
{id:'md7',u:'U27',c:'8차시',t:'어림셈 활용',slides:[1,2,3,4,5].map(n=>`media/md7/${n}.webp`),
 card:`<p>398 × 21을 어림하면 400 × 20 = <b>약 8000</b></p><p>612 ÷ 29를 어림하면 600 ÷ 30 = <b>약 20</b></p><p>계산하기 전에 어림해 보면 답이 맞는지 짐작할 수 있어요.</p>`,
 star:'몇백, 몇십처럼 계산하기 쉬운 수로 바꿔 어림해요.',
 model:'어림셈은 수를 몇백이나 몇십처럼 계산하기 쉬운 수로 바꾸어 대강 계산하는 거예요. 398×21은 400×20이라 약 8000이에요. 실제로 계산한 답이 어림과 크게 다르면 다시 확인해요.',
 rub:[[/(어림)/,'계산하기 전에 무엇을 해 보나요?'],[/(몇백|몇십|쉬운수|가까운)/,'어림할 때 수를 어떻게 바꾸나요?'],DIG],
 g:[()=>{const a=R(2,9)*100+pick([-2,-1,1,2]),b=R(2,9)*10+pick([-1,1]);const A=Math.round(a/100)*100,B=Math.round(b/10)*10;return N(`${a} × ${b}를 몇백 × 몇십으로 어림하면 약 얼마일까요?`,A*B,`${A} × ${B} = ${A*B}`)},
  ()=>{const B=R(2,9)*10,q=R(2,9)*10,b=B+pick([-1,1]),a=B*q+pick([-3,3,5]);return N(`${a} ÷ ${b}에서 ${b}를 ${B}로 보고 어림하면 몫은 약 얼마일까요?`,q,`${B*q} ÷ ${B} = ${q} → 약 ${q}`)},
  ()=>{const a=R(2,9)*100+pick([-3,-2,2,3]),b=R(2,9)*10+pick([-1,1]);const ex=a*b;return M(`${a} × ${b}의 값에 가장 가까운 것은?`,[cm(Math.round(a/100)*100*Math.round(b/10)*10),cm(Math.round(a/100)*100*Math.round(b/10)),cm(Math.round(a/100)*1000*Math.round(b/10)*10)],`어림하면 ${Math.round(a/100)*100} × ${Math.round(b/10)*10}`)},
  ()=>{const p=R(2,9)*100-pick([1,2,5]),n=R(2,4)*10;return M(`${p}원짜리 공책 ${n}권을 사려면 약 얼마가 필요할까요?`,[`약 ${cm(Math.round(p/100)*100*n)}원`,`약 ${cm(Math.round(p/100)*100)}원`,`약 ${cm(Math.round(p/100)*100*n*10)}원`],`${Math.round(p/100)*100} × ${n}`,true)}]}
);
ST.forEach(s=>SID[s.id]=s);UNITS.forEach(u=>UID[u.id]=u);
