/* 그림 라이브러리: 숫자만 받아서 항상 정확한 SVG를 그린다 (카드·문제·챗봇 공용) */
const DG=(()=>{
const C={s:'#2457c5',f:'#6f95e6',l:'#e9effc',t:'#1f2430',m:'#6b7280',o:'#e8833a',ol:'#fde7d6'};
const n=(v,lo,hi,d)=>{v=Math.round(Number(v));return Number.isFinite(v)?Math.min(hi,Math.max(lo,v)):d};
const x=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const cw=c=>c?String(c).length*13+24:0;
const wrap=(w,h,b,lab)=>`<svg class="dg" viewBox="0 0 ${w} ${h}" width="${Math.min(w,340)}" style="max-width:100%;display:block;margin:8px 0" role="img" aria-label="${x(lab||'그림')}">${b}</svg>`;
const T=(px,py,s,o={})=>`<text x="${px}" y="${py}" font-size="${o.fs||14}" text-anchor="${o.a||'middle'}" fill="${o.c||C.t}"${o.b?' font-weight="700"':''}>${x(s)}</text>`;
const fl=(px,py,a,b,o={})=>`<text x="${px}" y="${py-3}" font-size="${o.fs||13}" text-anchor="middle" fill="${o.c||C.t}">${a}</text><line x1="${px-8}" y1="${py+1}" x2="${px+8}" y2="${py+1}" stroke="${o.c||C.t}"/><text x="${px}" y="${py+15}" font-size="${o.fs||13}" text-anchor="middle" fill="${o.c||C.t}">${b}</text>`;
/* 애니메이션 도구(AI 위젯 전용): SP는 전체 속도(클수록 느림). 정지 그림(o.anim 없음)에는 아무것도 붙지 않음 */
const SP=1.6;
const fin=(b,d=0.45)=>`<animate attributeName="opacity" from="0" to="1" begin="${(b*SP).toFixed(2)}s" dur="${(d*SP).toFixed(2)}s" fill="freeze"/>`;
const GA=(A,b,body)=>A?`<g opacity="0">${fin(b)}${body}</g>`:body;
/* 색칠 칸을 하나씩 채우기: 흰 막대 위에 색 칸을 차례로 얹음 */
function fillCells(px,py,w,h,k,d,col,t0,st){let s='';const cw=w/d;for(let i=0;i<k;i++)s+=GA(1,t0+i*st,`<rect x="${(px+i*cw).toFixed(1)}" y="${py}" width="${cw.toFixed(1)}" height="${h}" fill="${col||C.f}" stroke="${C.s}" stroke-width="1.2"/>`);return s}
/* 한 막대: d칸 중 k칸 색칠 */
function rowBar(px,py,w,h,k,d,col){let s='';const cw=w/d;for(let i=0;i<d;i++)s+=`<rect x="${(px+i*cw).toFixed(1)}" y="${py}" width="${cw.toFixed(1)}" height="${h}" fill="${i<k?(col||C.f):'#fff'}" stroke="${C.s}" stroke-width="1.2"/>`;return s}
/* 분수막대: 자연수 whole개 + 분수 num/den. 가분수는 자동으로 대분수로 */
function bar(whole,num,den,o={}){den=n(den,1,24,4);num=n(num,0,96,1);whole=n(whole,0,6,0);whole+=Math.floor(num/den);num%=den;
 const rows=whole+(num?1:0)||1,W=260,H=26,g=12,top=o.title?24:6;let s=o.title?T(150,16,o.title,{fs:13,c:C.m}):'';
 let t=0.4;const A=!!o.anim;for(let r=0;r<rows;r++){const y=top+r*(H+g),full=r<whole,k=full?den:num,dd=full?(o.solidWhole?1:den):den;
  if(A){s+=rowBar(20,y,W,H,0,dd)+fillCells(20,y,W,H,full&&o.solidWhole?1:k,dd,C.f,t,0.18);t+=(full&&o.solidWhole?1:k)*0.18+0.1}else s+=rowBar(20,y,W,H,k,dd);
  s+=GA(A,t,full?T(296,y+18,'1',{a:'start'}):fl(300,y+12,num,den))}
 if(o.cap)s+=T(150,top+rows*(H+g)+12,o.cap,{fs:14,b:1});
 return wrap(320,top+rows*(H+g)+(o.cap?22:2),s,o.cap||'분수막대')}
/* 약분·통분 막대: 같은 길이 막대에 굵은 칸(작은 분모)과 가는 칸(큰 분모)을 함께 그려 n/d = n×m/d / m 를 보여 줌
   rows: [[n,d,m], ...]  m은 바꾼 분모(통분이면 d의 배수, 약분이면 d의 약수) */
function eqv(rows,o={}){rows=(rows||[]).slice(0,3);const W=240,H=28,g=26,top=6,A=!!o.anim;let s='',ok=0;
 /* 애니메이션(o.anim): 나타나기 fi(시작초), 흐려지기 fo(시작초) — 브라우저 SMIL, 정지 그림에서는 마지막 모습과 같게 보이도록 처음 값만 바꿈 */
 const fi=b=>A?` opacity="0">${fin(b)}`.replace(/\/>$/,'/'):'',
       fo=b=>A?`><animate attributeName="opacity" from="1" to="0.25" begin="${(b*SP).toFixed(2)}s" dur="${(0.6*SP).toFixed(2)}s" fill="freeze"/`:'';
 const tag=(t,attr,anim)=>anim?`<${t} ${attr}${anim}></${t}>`:`<${t} ${attr}/>`;
 let end=0;
 rows.forEach((r,i)=>{let d=n(r[1],1,60,2),nn=n(r[0],0,d,1),m=n(r[2],1,60,d);const F=Math.max(d,m),c=Math.min(d,m);if(F%c||(nn*m)%d)return;ok++;
  const y=top+i*(H+g),px=20,col=i%2?'#f0a868':C.f,red=m<d,t0=0.5+i*0.3;
  s+=`<rect x="${px}" y="${y}" width="${W}" height="${H}" fill="#fff"/><rect x="${px}" y="${y}" width="${(W*nn/d).toFixed(1)}" height="${H}" fill="${col}"/>`;
  let fine=0;for(let k=1;k<F;k++){if(!(k%(F/c)))continue;const xx=(px+W*k/F).toFixed(1);
   s+=tag('line',`x1="${xx}" y1="${y}" x2="${xx}" y2="${y+H}" stroke="${C.s}" stroke-width="0.8" stroke-dasharray="3 2"`,red?fo(t0+0.9):fi(t0+fine*0.07));fine++}
  for(let k=1;k<c;k++){const xx=(px+W*k/c).toFixed(1);s+=tag('line',`x1="${xx}" y1="${y}" x2="${xx}" y2="${y+H}" stroke="${C.s}" stroke-width="2.4"`,red?fi(t0+0.2*k):'')}
  s+=`<rect x="${px}" y="${y}" width="${W}" height="${H}" fill="none" stroke="${C.s}" stroke-width="2.4"/>`;
  const op=m>d?`×${m/d}`:m<d?`÷${d/m}`:'',tr=red?t0+0.2*c+0.9:t0+fine*0.07+0.3;end=Math.max(end,tr);
  const right=T(318,y+18,'=')+fl(346,y+12,nn*m/d,m,{c:C.o})+(op?T(318,y+1,op,{fs:11,c:C.o}):'');
  s+=fl(290,y+12,nn,d)+GA(A,tr,right)});
 if(!ok)return'';const h=top+ok*(H+g)-g+6;
 s+=T(20,h+12,'━ 굵은 칸',{fs:11,a:'start',c:C.m})+T(110,h+12,'┅ 가는 칸',{fs:11,a:'start',c:C.m});
 if(o.cap)s+=T(190,h+34,o.cap,{fs:14,b:1});
 return wrap(380,h+(o.cap?42:20),s,o.cap||'약분·통분 막대')}
/* 여러 분수 비교 막대 */
function cmp(list,o={}){list=(list||[]).slice(0,4);const W=240,H=24,g=14,A=!!o.anim;let s='',t=0.4;list.forEach(([a,b],i)=>{b=n(b,1,24,2);a=n(a,0,b,1);const y=6+i*(H+g),col=i%2?'#f0a868':C.f;
  if(A){s+=rowBar(20,y,W,H,0,b)+fillCells(20,y,W,H,a,b,col,t,Math.min(0.15,1.2/Math.max(a,1)));t+=Math.min(1.2,a*0.15)+0.2;s+=GA(1,t-0.1,fl(290,y+11,a,b))}else s+=rowBar(20,y,W,H,a,b,col)+fl(290,y+11,a,b)});
 if(o.line){s+=`<line x1="${20+W*o.line}" y1="2" x2="${20+W*o.line}" y2="${list.length*(H+g)+4}" stroke="#d14" stroke-dasharray="4 3"/>`}
 const h=list.length*(H+g)+6;if(o.cap)s+=T(150,h+10,o.cap,{fs:14,b:1});return wrap(320,h+(o.cap?20:0),s,o.cap||'분수 비교')}
/* 원(피자) 그림 */
function pie(whole,num,den,o={}){den=n(den,1,16,4);num=n(num,0,64,1);whole=n(whole,0,4,0);whole+=Math.floor(num/den);num%=den;const cnt=whole+(num?1:0)||1,R=34,W=cnt*(R*2+18)+10;let s='';
 for(let i=0;i<cnt;i++){const cx=R+14+i*(R*2+18),cy=R+8,k=i<whole?den:num;for(let j=0;j<den;j++){const a0=-Math.PI/2+j*2*Math.PI/den,a1=a0+2*Math.PI/den;if(den===1){s+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${k?C.f:'#fff'}" stroke="${C.s}" stroke-width="1.2"/>`;continue}
  const pd=`M${cx},${cy} L${(cx+R*Math.cos(a0)).toFixed(1)},${(cy+R*Math.sin(a0)).toFixed(1)} A${R},${R} 0 0 1 ${(cx+R*Math.cos(a1)).toFixed(1)},${(cy+R*Math.sin(a1)).toFixed(1)} Z`;
  if(o.anim){s+=`<path d="${pd}" fill="#fff" stroke="${C.s}" stroke-width="1.2"/>`;if(j<k)s+=GA(1,0.4+(i*den+j)*0.2,`<path d="${pd}" fill="${C.f}" stroke="${C.s}" stroke-width="1.2"/>`)}else s+=`<path d="${pd}" fill="${j<k?C.f:'#fff'}" stroke="${C.s}" stroke-width="1.2"/>`}}
 const WW=Math.max(W,160,cw(o.cap)),h=R*2+16;if(o.cap)s+=T(WW/2,h+14,o.cap,{fs:14,b:1});return wrap(WW,h+(o.cap?22:0),s,o.cap||'원 그림')}
/* 수직선: marks=[{v,label,c}], range={a,b,ia,ib} (ia/ib: 이상·이하면 true=채운 점) */
function line(min,max,step,o={}){min=Number(min);max=Number(max);step=Number(step)||1;if(!(max>min))max=min+10;let cnt=Math.round((max-min)/step);if(cnt>30){step=(max-min)/10;cnt=10}if(cnt<1)cnt=1;
 const X0=24,W=290,px=v=>X0+(v-min)/(max-min)*W,Y=46;let s=`<line x1="${X0-12}" y1="${Y}" x2="${X0+W+12}" y2="${Y}" stroke="${C.t}" stroke-width="1.5"/>`;
 const mxc=Math.max(String(o.fmt?o.fmt(max):max).length,String(o.fmt?o.fmt(min):min).length),lab=o.labelEvery||Math.max(1,Math.ceil((cnt+1)*(mxc*7+8)/300));
 for(let i=0;i<=cnt;i++){const v=+(min+i*step).toFixed(4);s+=`<line x1="${px(v)}" y1="${Y-6}" x2="${px(v)}" y2="${Y+6}" stroke="${C.t}"/>`;if(i%lab===0||i===cnt)s+=T(px(v),Y+24,o.fmt?o.fmt(v):v,{fs:12})}
 const A=!!o.anim;let rg='';if(o.range){const r=o.range,a=r.a==null?min-step*.4:Number(r.a),b=r.b==null?max+step*.4:Number(r.b);rg+=`<line x1="${px(a)}" y1="${Y-14}" x2="${px(b)}" y2="${Y-14}" stroke="${C.o}" stroke-width="4"/>`;
  if(r.a!=null)rg+=`<circle cx="${px(a)}" cy="${Y-14}" r="6" fill="${r.ia?C.o:'#fff'}" stroke="${C.o}" stroke-width="2.5"/>`;if(r.b!=null)rg+=`<circle cx="${px(b)}" cy="${Y-14}" r="6" fill="${r.ib?C.o:'#fff'}" stroke="${C.o}" stroke-width="2.5"/>`}s+=GA(A,0.4,rg);let mi=0;const JN=A&&o.jumps?n(o.jumps.n!=null?o.jumps.n:o.jumps.count,1,12,1):0;
 (o.marks||[]).slice(0,14).forEach(m=>{const v=Number(m.v);if(!(v>=min-1e-9&&v<=max+1e-9))return;s+=GA(A,0.5+JN*0.5+(mi++)*0.35,`<circle cx="${px(v)}" cy="${Y}" r="5" fill="${m.c||C.s}"/>`+(m.label!=null?T(px(v),Y-14-(o.range?14:0),m.label,{fs:12,c:m.c||C.s,b:1}):''))});
 if(o.jumps){const j=o.jumps;for(let i=0;i<n(j.n!=null?j.n:j.count,1,12,1);i++){const a=px(Number(j.from)+i*Number(j.size)),b=px(Number(j.from)+(i+1)*Number(j.size));s+=GA(A,0.5+i*0.5,`<path d="M${a},${Y-4} Q${(a+b)/2},${Y-34} ${b},${Y-4}" fill="none" stroke="${C.o}" stroke-width="1.8"/>`)}}
 if(o.cap)s+=T(170,Y+46,o.cap,{fs:14,b:1});return wrap(340,Y+(o.cap?56:34),s,o.cap||'수직선')}
/* 모눈: cols×rows, 색칠 sc×sr(왼쪽 아래부터), unit 표시 */
function grid(cols,rows,sc,sr,o={}){cols=n(cols,1,20,10);rows=n(rows,1,20,10);sc=n(sc,0,cols,0);sr=n(sr,0,rows,0);const cs=Math.min(22,190/Math.max(cols,rows)),W=cols*cs,H=rows*cs,X=30,Y=8;let s='';
 const A=!!o.anim,L1=[],L2=[],L3=[];for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){if(o.hole&&o.hole[0]===c&&o.hole[1]===r)continue;const on=c<sc&&r>=rows-sr,hs=o.hc!=null&&c<o.hc,vs=o.hr!=null&&r>=rows-o.hr,cell=f=>`<rect x="${X+c*cs}" y="${Y+r*cs}" width="${cs}" height="${cs}" fill="${f}" stroke="#9fb4e3" stroke-width="0.8"/>`;
  if(!A){s+=cell(on?C.f:(hs||vs)?C.l:'#fff');continue}s+=cell('#fff');if(hs)(L1[c]=L1[c]||[]).push(cell(C.l));if(vs)(L2[rows-1-r]=L2[rows-1-r]||[]).push(cell(C.l));if(on)L3.push(cell(C.f))}
 if(A){let t=0.4;L1.forEach((g,i)=>{if(g)s+=GA(1,t+i*0.15,g.join(''))});t+=L1.length*0.15+0.3;L2.forEach((g,i)=>{if(g)s+=GA(1,t+i*0.15,g.join(''))});t+=L2.length*0.15+0.3;if(L3.length)s+=GA(1,t,L3.join(''))}
 if(!o.hole)s+=`<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="none" stroke="${C.s}" stroke-width="1.6"/>`;
 if(o.xl)s+=T(X+W/2,Y+H+18,o.xl,{fs:13});if(o.yl)s+=T(X-6,Y+H/2+5,o.yl,{fs:13,a:'end'});
 const WW=Math.max(X+W+20,200,cw(o.cap)),h=Y+H+(o.xl?24:8);if(o.cap)s+=T(WW/2,h+12,o.cap,{fs:14,b:1});return wrap(WW,h+(o.cap?20:0),s,o.cap||'모눈')}
/* 점 배열 rows×cols */
function dots(rows,cols,o={}){rows=n(rows,1,12,3);cols=n(cols,1,15,4);const g=20,W=cols*g+20,H=rows*g+10;let s='';for(let r=0;r<rows;r++){let row='';for(let c=0;c<cols;c++)row+=`<circle cx="${20+c*g}" cy="${14+r*g}" r="6.5" fill="${o.hl&&c<o.hl?C.o:C.f}"/>`;s+=GA(!!o.anim,0.4+r*0.35,row)}
 const WW=Math.max(W+20,160,cw(o.cap));if(o.cap)s+=T(WW/2,H+18,o.cap,{fs:14,b:1});return wrap(WW,H+(o.cap?26:6),s,o.cap||'점 배열')}
/* 직육면체 겨냥도 (보이지 않는 모서리 점선) */
function box(a,b,c,o={}){a=n(a,1,20,4);b=n(b,1,20,2);c=n(c,1,20,3);const m=Math.max(a,b,c),k=120/m,W=a*k,D=b*k*.5,H=c*k,X=40,Y=20+D;const P=(px,py)=>`${px.toFixed(1)},${py.toFixed(1)}`;
 const A=[X,Y+H],B=[X+W,Y+H],Cc=[X+W,Y],Dd=[X,Y],E=[X+D,Y-D],F=[X+W+D,Y-D],G=[X+W+D,Y+H-D],Hh=[X+D,Y+H-D];
 const L=(p,q,dash)=>`<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}" stroke="${dash?C.m:C.s}" stroke-width="${dash?1.2:1.8}"${dash?' stroke-dasharray="5 4"':''}/>`;
 let s=`<polygon points="${P(...A)} ${P(...B)} ${P(...Cc)} ${P(...Dd)}" fill="${C.l}"/><polygon points="${P(...Dd)} ${P(...Cc)} ${P(...F)} ${P(...E)}" fill="#d6e2fa"/><polygon points="${P(...B)} ${P(...G)} ${P(...F)} ${P(...Cc)}" fill="#c3d4f6"/>`;
 s+=L(A,B)+L(B,Cc)+L(Cc,Dd)+L(Dd,A)+L(Dd,E)+L(E,F)+L(F,Cc)+L(F,G)+L(G,B)+L(A,Hh,1)+L(Hh,G,1)+L(Hh,E,1);
 if(o.lab!==false){const u=o.u||'cm';s+=T(X+W/2,Y+H+18,a+' '+u,{fs:13})+(o.only?'':T(X+W+D/2+10,Y+H-D/2+14,b+' '+u,{fs:13,a:'start'})+T(X-6,Y+H/2+5,c+' '+u,{fs:13,a:'end'}))}
 const h=Y+H+(o.lab!==false?26:8);if(o.cap)s+=T(X+W/2+D/2,h+12,o.cap,{fs:14,b:1});return wrap(Math.max(X+W+D+60,200),h+(o.cap?20:0),s,o.cap||'직육면체')}
/* 평면도형: kind=rect|square|para|tri|rhom|trap|poly(nsides) */
function shape(kind,a,b,h,o={}){const u=o.u||'cm';let s='',w=320,hh=170;const S=`fill="${C.l}" stroke="${C.s}" stroke-width="1.8"`,dash=`stroke="#d14" stroke-width="1.4" stroke-dasharray="5 4"`;
 const lab=(v,nm)=>v==null||v===''?'':(nm?nm+' ':'')+v+' '+u;
 if(kind==='poly'){const k=n(a,3,10,6),R=60,cx=150,cy=80;const pts=[...Array(k)].map((_,i)=>{const t=-Math.PI/2+i*2*Math.PI/k+(k%2?0:Math.PI/k);return[cx+R*Math.cos(t),cy+R*Math.sin(t)]});s=`<polygon points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" ${S}/>`;const p0=pts[Math.floor(k/2)],p1=pts[Math.floor(k/2)-1]||pts[k-1];if(b!=null)s+=T((p0[0]+p1[0])/2+(k%2?0:0),Math.max(p0[1],p1[1])+20,b+' '+u,{fs:13});hh=170}
 else{a=Math.max(1,Number(a)||6);b=b==null?null:Math.max(1,Number(b));h=h==null?null:Math.max(1,Number(h));
  const m=Math.max(a,(b||0),(h||0)),k=Math.min(26,190/m),X=90,B=Math.min(26,190/m)*m+30;
  if(kind==='rect'||kind==='square'){const W=a*k,H=(kind==='square'?a:(b||a))*k;s=`<rect x="${X}" y="${B-H}" width="${W}" height="${H}" ${S}/>`+T(X+W/2,B+18,lab(o.la??a,o.n1),{fs:13})+(kind==='square'&&o.one?'':T(X-6,B-H/2+5,lab(o.lb??(kind==='square'?a:b),o.n2),{fs:13,a:'end'}))}
  else if(kind==='para'){const W=a*k,H=h*k,sh=Math.min(50,H*.6);s=`<polygon points="${X},${B} ${X+W},${B} ${X+W+sh},${B-H} ${X+sh},${B-H}" ${S}/><line x1="${X+sh}" y1="${B-H}" x2="${X+sh}" y2="${B}" ${dash}/><rect x="${X+sh}" y="${B-9}" width="9" height="9" fill="none" stroke="#d14"/>`+T(X+W/2,B+18,lab(o.la??a,'밑변'),{fs:13})+T(X+sh+6,B-H/2+5,lab(o.lh??h,'높이'),{fs:13,a:'start',c:'#d14'});if(b)s+=T(X+W+sh/2+10,B-H/2,lab(o.lb??b),{fs:12,a:'start',c:C.m})}
  else if(kind==='tri'){const W=a*k,H=h*k,ap=X+W*.35;s=`<polygon points="${X},${B} ${X+W},${B} ${ap},${B-H}" ${S}/><line x1="${ap}" y1="${B-H}" x2="${ap}" y2="${B}" ${dash}/><rect x="${ap}" y="${B-9}" width="9" height="9" fill="none" stroke="#d14"/>`+T(X+W/2,B+18,lab(o.la??a,'밑변'),{fs:13})+T(X-6,B-H/2+5,lab(o.lh??h,'높이'),{fs:13,a:'end',c:'#d14'})}
  else if(kind==='rhom'){const W=a*k,H=(b||a)*k,cx=X+W/2,cy=B-H/2;s=`<rect x="${X}" y="${B-H}" width="${W}" height="${H}" fill="none" stroke="${C.m}" stroke-dasharray="3 4"/><polygon points="${cx},${B-H} ${X+W},${cy} ${cx},${B} ${X},${cy}" ${S}/><line x1="${X}" y1="${cy}" x2="${X+W}" y2="${cy}" ${dash}/><line x1="${cx}" y1="${B-H}" x2="${cx}" y2="${B}" ${dash}/>`+T(X+W/2,B+18,lab(o.la??a,'대각선'),{fs:13})+T(X+W+6,cy+5,lab(o.lb??b,'대각선'),{fs:13,a:'start'})}
  else if(kind==='trap'){const Wb=Math.max(a,b||a)*k,Wt=Math.min(a,b||a)*k,H=h*k,off=(Wb-Wt)*.5;s=`<polygon points="${X},${B} ${X+Wb},${B} ${X+off+Wt},${B-H} ${X+off},${B-H}" ${S}/><line x1="${X+off}" y1="${B-H}" x2="${X+off}" y2="${B}" ${dash}/><rect x="${X+off}" y="${B-9}" width="9" height="9" fill="none" stroke="#d14"/>`+T(X+off+Wt/2,B-H-8,lab(o.la??Math.min(a,b||a),'윗변'),{fs:13})+T(X+Wb/2,B+18,lab(o.lb??Math.max(a,b||a),'아랫변'),{fs:13})+T(X-4,B-H/2+5,lab(o.lh??h,'높이'),{fs:13,a:'end',c:'#d14'})}
  else if(kind==='paras'||kind==='rhoms'){const bb=kind==='rhoms'?a:(b||a),W=a*k,dx=bb*k*.5,H=bb*k*.866;s=`<polygon points="${X},${B} ${X+W},${B} ${X+W+dx},${B-H} ${X+dx},${B-H}" ${S}/>`+T(X+W/2,B+18,lab(o.la??a),{fs:13})+(kind==='rhoms'&&!o.all?'':T(X+W+dx/2+8,B-H/2+5,lab(o.lb??bb),{fs:13,a:'start'}))+(o.lt!=null?T(X+dx+W/2,B-H-8,lab(o.lt),{fs:13}):'')+(o.ll!=null?T(X+dx/2-8,B-H/2+5,lab(o.ll),{fs:13,a:'end'}):'')}
  hh=B+28;w=Math.max(320,X+m*k+90)}
 if(o.cap){s+=T(w/2,hh+6,o.cap,{fs:14,b:1});hh+=16}return wrap(w,hh,s,o.cap||'도형')}
/* 평균 막대그래프 */
function avg(vals,o={}){vals=(vals||[]).slice(0,8).map(v=>Math.max(0,Number(v)||0));if(!vals.length)vals=[3,5,4];const mx=Math.max(...vals,1),H=110,bw=28,g=14,X=30,B=H+14;let s=`<line x1="${X-6}" y1="${B}" x2="${X+vals.length*(bw+g)}" y2="${B}" stroke="${C.t}"/>`;
 const A=!!o.anim;vals.forEach((v,i)=>{const h=v/mx*H;s+=GA(A,0.4+i*0.3,`<rect x="${X+i*(bw+g)}" y="${B-h}" width="${bw}" height="${h}" fill="${C.f}"/>`+(o.noVal?'':T(X+i*(bw+g)+bw/2,B-h-4,v,{fs:12})))+T(X+i*(bw+g)+bw/2,B+16,(o.labels||[])[i]||'',{fs:11,c:C.m})});
 const av=vals.reduce((a,b)=>a+b,0)/vals.length,ay=B-av/mx*H;if(!o.noAvg)s+=GA(A,0.6+vals.length*0.3,`<line x1="${X-6}" y1="${ay}" x2="${X+vals.length*(bw+g)}" y2="${ay}" stroke="${C.o}" stroke-width="2" stroke-dasharray="6 4"/>`+T(X+vals.length*(bw+g)+4,ay+4,'평균 '+(+av.toFixed(2)),{fs:12,a:'start',c:C.o,b:1}));
 const W=X+vals.length*(bw+g)+80;return wrap(Math.max(W,220),B+(o.cap?40:24),s+(o.cap?T(W/2,B+34,o.cap,{fs:14,b:1}):''),o.cap||'평균 그래프')}
/* 가능성 수직선 0 ~ 1 */
function chance(p,o={}){const X=44,W=262,Y=40;let s=`<line x1="${X}" y1="${Y}" x2="${X+W}" y2="${Y}" stroke="${C.t}" stroke-width="1.5"/>`;
 [['0','불가능하다'],['1/2','반반이다'],['1','확실하다']].forEach(([v,w],i)=>{const px=X+i*W/2;s+=`<line x1="${px}" y1="${Y-6}" x2="${px}" y2="${Y+6}" stroke="${C.t}"/>`+T(px,Y+22,v,{fs:13})+T(px,Y+40,w,{fs:12,c:C.m})});
 [['~아닐 것 같다',.25],['~일 것 같다',.75]].forEach(([w,v])=>{s+=`<line x1="${X+v*W}" y1="${Y-4}" x2="${X+v*W}" y2="${Y+4}" stroke="${C.m}"/>`+T(X+v*W,Y+22,w,{fs:11,c:C.m})});
 if(p!=null&&p!==''){const v=Math.min(1,Math.max(0,Number(p)||0));s+=o.anim?`<circle cx="${X+v*W}" cy="${Y}" r="7" fill="${C.o}"><animate attributeName="cx" from="${X}" to="${X+v*W}" begin="${(0.3*SP).toFixed(2)}s" dur="${(1*SP).toFixed(2)}s" fill="freeze"/></circle>`+GA(1,1.3,o.label?T(X+v*W,Y-14,o.label,{fs:12,c:C.o,b:1}):''):`<circle cx="${X+v*W}" cy="${Y}" r="7" fill="${C.o}"/>`+(o.label?T(X+v*W,Y-14,o.label,{fs:12,c:C.o,b:1}):'')}
 return wrap(340,Y+(o.cap?66:50),s+(o.cap?T(170,Y+62,o.cap,{fs:14,b:1}):''),o.cap||'가능성')}
/* 챗봇이 보낸 그림 설명(JSON)을 안전하게 그림으로 */
function spec(d,so={}){if(!d||typeof d!=='object')return'';const cap=d.caption?String(d.caption).slice(0,40):'',anim=!!so.anim;try{switch(d.type){
 case'fraction_bar':return bar(d.whole,d.num,d.den,{cap,anim});
 case'pie':return pie(d.whole,d.num,d.den,{cap,anim});
 case'compare':return cmp((d.fractions||[]).map(f=>[f[0],f[1]]),{cap,anim});
 case'reduce':{const nu=n(d.num,1,60,1),de=n(d.den,2,60,2),by=n(d.by,2,60,2);return de%by||nu%by?'':eqv([[nu,de,de/by]],{cap,anim})}
 case'common':{const fs=(d.fractions||[]).slice(0,3).map(f=>[n(f[0],0,60,1),n(f[1],1,30,2)]);const gg=(a,b)=>b?gg(b,a%b):a;const L=n(d.den,1,60,0)||fs.reduce((a,f)=>a*f[1]/gg(a,f[1]),1);return fs.every(f=>L%f[1]===0)&&L<=60?eqv(fs.map(f=>[f[0],f[1],L]),{cap,anim}):''}
 case'number_line':{const mn=Number(d.min)||0,mx=Number(d.max);return line(mn,Number.isFinite(mx)?mx:mn+10,d.step,{cap,anim,marks:(d.marks||[]).map(m=>({v:m.value,label:m.label!=null?String(m.label).slice(0,10):undefined})),range:d.range?{a:d.range.from,b:d.range.to,ia:!!d.range.include_from,ib:!!d.range.include_to}:null,jumps:d.jumps?{from:d.jumps.from,size:d.jumps.size,n:d.jumps.count}:null})}
 case'grid':return grid(d.cols,d.rows,d.shade_cols,d.shade_rows,{cap,anim,hc:d.shade_cols,hr:d.shade_rows});
 case'dots':return dots(d.rows,d.cols,{cap,anim});
 case'cuboid':return box(d.width,d.depth,d.height,{cap,u:d.unit?String(d.unit).slice(0,3):'cm'});
 case'shape':return shape(['rect','square','para','tri','rhom','trap','poly'].includes(d.shape)?d.shape:'rect',d.a,d.b,d.h,{cap,u:d.unit?String(d.unit).slice(0,3):'cm'});
 case'average':return avg(d.values,{cap,anim,labels:(d.labels||[]).map(l=>String(l).slice(0,6))});
 case'chance':return chance(d.p,{cap,anim,label:d.label?String(d.label).slice(0,12):''});
 }}catch(e){}return''}
/* 움직이는 그림(AI 위젯): 약분·통분은 한 번 움직이고 '다시 보기'로 다시 재생. '동작 줄이기'를 켠 기기는 멈춘 그림 */
const ANIM=['reduce','common','fraction_bar','pie','compare','number_line','grid','dots','average','chance'];
const calm=()=>{try{return typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
function live(d,play=true){const st=spec(d);if(!st||!d||!ANIM.includes(d.type)||calm())return st;
 return `<div class="dglive" data-dg="${x(JSON.stringify(d))}">${play?spec(d,{anim:true}):st}</div><button type="button" class="ghost dgre">▶ 다시 보기</button>`}
if(typeof document!=='undefined')document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('.dgre');if(!b)return;const w=b.previousElementSibling;if(!w||!w.classList.contains('dglive'))return;try{w.innerHTML=spec(JSON.parse(w.dataset.dg),{anim:true})}catch(_){}});
/* AI 답 정리: 답 글 속에 도구 형식('</answer>', '<parameter name="diagram">{…}')이 새어 들어오면 떼어 내고 그림은 살려요 */
function fix(a,dg){a=String(a??'');const m=a.match(/<parameter name="diagram">\s*([\s\S]*?)\s*(<\/parameter>|$)/);
  if(m&&!(dg&&typeof dg==='object')){try{const o=JSON.parse(m[1]);if(o&&typeof o.type==='string')dg=o}catch(e){}}
  a=a.replace(/<parameter name="[^"]*">[\s\S]*$/,'').replace(/<\/?(answer|parameter|invoke|function_calls)[^>]*>/g,'').trim();return{a,dg:dg&&typeof dg==='object'?dg:null}}
return{bar,cmp,eqv,live,pie,line,grid,dots,box,shape,avg,chance,spec,fix,fl,_:{T,wrap,C,x,n,fl}}})();
