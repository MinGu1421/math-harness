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
/* ===== 단계 그림(AI 위젯 전용) =====
   학생이 '다음'을 눌러 한 단계씩 보며 이해해요. 단계마다 한 문장 설명이 붙어요.
   Sg(단계, 움직임, 내용): 그 단계가 되면 나타나요. 움직임: fade(나타나기) drop(위에서 아래로 긋기) grow(아래에서 자라기)
   growx(왼쪽부터 채우기) pop(톡 나타나기) draw(선 따라 그리기) move(왼쪽에서 미끄러져 오기, tx=시작 위치)
   o.x: 그 단계부터 흐려져요. o.d: 같은 단계 안에서 늦게 시작(밀리초). 정지 그림(spec)은 그대로예요. */
const Sg=(s,k,b,o={})=>{const st=(o.d?`--d:${Math.round(o.d)}ms;`:'')+(o.tx!=null?`--tx:${o.tx.toFixed(1)}px;`:'');return `<g class="dgs dg-${k}" data-s="${s}"${o.x!=null?` data-x="${o.x}"`:''}${st?` style="${st}"`:''}>${b}</g>`};
const nf=v=>{v=+(+v).toFixed(3);return String(v)};
const capT=(cap,w,y)=>cap?T(w/2,y,cap,{fs:14,b:1}):'';
const stag=(i,tot,max=160,all=1400)=>i*Math.min(max,all/Math.max(tot,1));
const mixT=(w,a,b)=>w&&a?`${w}과 ${a}/${b}`:w?`${w}`:`${a}/${b}`;
/* 받침에 맞는 조사: 분수 3/4은 '사분의 삼'으로 읽으니 분자로 판단 */
const bat=v=>{let t=String(v).trim();const m=t.match(/(\d+)\/\d+$/);if(m)t=m[1];const ch=t.slice(-1);if(/\d/.test(ch))return{b:'013678'.includes(ch),r:'178'.includes(ch)&&!(t.length>1&&ch==='0')};
 const c=ch.charCodeAt(0)-0xAC00;if(c>=0&&c<11172)return{b:c%28!==0,r:c%28===8};return{b:false,r:false}};
const J=(v,a,b)=>`${v}${bat(v).b?a:b}`,RO=v=>{const q=bat(v);return `${v}${q.b&&!q.r?'으로':'로'}`},AND=a=>a.map((v,i)=>i<a.length-1?J(v,'과','와'):v).join(' ');
/* 분수막대 */
function sBar(whole,num,den,cap){den=n(den,1,24,4);num=n(num,0,96,1);whole=n(whole,0,6,0);whole+=Math.floor(num/den);num%=den;
 const rows=whole+(num?1:0)||1,W=260,H=30,g=14,top=8,tot=whole*den+num,cnt=tot<=36&&den<=12;let s='',k=0;
 for(let r=0;r<rows;r++){const y=top+r*(H+g),full=r<whole,kk=full?den:num,cw=W/den;s+=`<rect x="20" y="${y}" width="${W}" height="${H}" fill="#fff"/>`;
  for(let i=0;i<kk;i++){const cx=20+i*cw;k++;s+=Sg(2,'growx',`<rect x="${cx.toFixed(1)}" y="${y}" width="${cw.toFixed(1)}" height="${H}" fill="${C.f}"/>`+(cnt?T(cx+cw/2,y+H/2+5,k,{fs:12}):''),{d:stag(k-1,tot)})}
  for(let i=1;i<den;i++){const xx=(20+i*cw).toFixed(1);s+=Sg(1,'drop',`<line x1="${xx}" y1="${y}" x2="${xx}" y2="${y+H}" stroke="${C.s}" stroke-width="1.4"/>`,{d:stag(i-1,den,90,700)})}
  s+=`<rect x="20" y="${y}" width="${W}" height="${H}" fill="none" stroke="${C.s}" stroke-width="2.4"/>`;
  s+=Sg(3,'fade',full?T(296,y+20,'1',{a:'start'}):fl(300,y+13,num,den))}
 const h=top+rows*(H+g);
 const caps=[rows>1?`막대 하나가 1이에요. 막대가 ${rows}개 있어요.`:'막대 하나가 1이에요.',
  den>1?`막대를 똑같이 ${den}칸으로 나눠요. 한 칸은 1/${den}이에요.`:'막대를 나누지 않았어요. 한 칸이 곧 1이에요.',
  `그중 ${tot}칸을 색칠해요.`,
  whole&&num?`1/${den}이 ${tot}개 → 꽉 찬 막대 ${whole}개와 ${num}/${den}, 곧 ${J(mixT(whole,num,den),'이에요','예요')}.`:whole?`꽉 찬 막대가 ${whole}개라서 ${J(whole,'이에요','예요')}.`:`1/${den}이 ${num}개라서 ${J(num+'/'+den,'이에요','예요')}.`];
 return{svg:wrap(320,h+(cap?22:4),s+capT(cap,320,h+14),cap||'분수막대'),caps}}
/* 원 그림 */
function sPie(whole,num,den,cap){den=n(den,1,16,4);num=n(num,0,64,1);whole=n(whole,0,4,0);whole+=Math.floor(num/den);num%=den;
 const cnt=whole+(num?1:0)||1,R=38,tot=whole*den+num,lab=tot<=32;let s='',k=0;const W=Math.max(cnt*(R*2+20)+12,180,cw(cap));
 for(let i=0;i<cnt;i++){const cx=R+16+i*(R*2+20),cy=R+8,kk=i<whole?den:num;s+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="#fff"/>`;
  for(let j=0;j<kk;j++){k++;const a0=-Math.PI/2+j*2*Math.PI/den,a1=a0+2*Math.PI/den,am=(a0+a1)/2;
   const pd=den===1?`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${C.f}"/>`:`<path d="M${cx},${cy} L${(cx+R*Math.cos(a0)).toFixed(1)},${(cy+R*Math.sin(a0)).toFixed(1)} A${R},${R} 0 0 1 ${(cx+R*Math.cos(a1)).toFixed(1)},${(cy+R*Math.sin(a1)).toFixed(1)} Z" fill="${C.f}"/>`;
   s+=Sg(2,'fade',pd+(lab?T(cx+(den===1?0:R*.62*Math.cos(am)),cy+(den===1?0:R*.62*Math.sin(am))+4,k,{fs:11}):''),{d:stag(k-1,tot)})}
  if(den>1)for(let j=0;j<den;j++){const a=-Math.PI/2+j*2*Math.PI/den;s+=Sg(1,'fade',`<line x1="${cx}" y1="${cy}" x2="${(cx+R*Math.cos(a)).toFixed(1)}" y2="${(cy+R*Math.sin(a)).toFixed(1)}" stroke="${C.s}" stroke-width="1.4"/>`,{d:stag(j,den,90,700)})}
  s+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${C.s}" stroke-width="2.4"/>`}
 const h=R*2+16;s+=Sg(3,'fade',T((cnt*(R*2+20)+12)/2,h+14,mixT(whole,num,den),{fs:15,b:1,c:C.o}));
 const caps=[cnt>1?`원 하나가 1이에요. 원이 ${cnt}개 있어요.`:'원 하나가 1이에요.',den>1?`원을 똑같이 ${den}조각으로 나눠요. 한 조각은 1/${den}이에요.`:'원을 나누지 않았어요.',`그중 ${tot}조각을 색칠해요.`,
  whole&&num?`1/${den}이 ${tot}개 → 꽉 찬 원 ${whole}개와 ${num}/${den}, 곧 ${J(mixT(whole,num,den),'이에요','예요')}.`:whole?`꽉 찬 원이 ${whole}개라서 ${J(whole,'이에요','예요')}.`:`1/${den}이 ${num}개라서 ${J(num+'/'+den,'이에요','예요')}.`];
 return{svg:wrap(W,h+22+(cap?20:0),s+capT(cap,W,h+36),cap||'원 그림'),caps}}
/* 여러 분수 비교 */
function sCmp(list,cap){list=(list||[]).slice(0,4).map(([a,b])=>{b=n(b,1,24,2);return[n(a,0,b,1),b]});if(list.length<2)return null;
 const W=240,H=26,g=16;let s='';const cols=[C.f,'#f0a868',C.f,'#f0a868'];
 list.forEach(([a,b],i)=>{const y=6+i*(H+g),cw=W/b;s+=`<rect x="20" y="${y}" width="${W}" height="${H}" fill="#fff"/>`+Sg(1,'growx',`<rect x="20" y="${y}" width="${(W*a/b).toFixed(1)}" height="${H}" fill="${cols[i]}"/>`,{d:i*450});
  for(let k=1;k<b;k++){const xx=(20+k*cw).toFixed(1);s+=`<line x1="${xx}" y1="${y}" x2="${xx}" y2="${y+H}" stroke="${C.s}" stroke-width="1.2"/>`}
  s+=`<rect x="20" y="${y}" width="${W}" height="${H}" fill="none" stroke="${C.s}" stroke-width="2.2"/>`+fl(290,y+12,a,b)});
 const bot=6+list.length*(H+g)-g+4;
 list.forEach(([a,b],i)=>{const xx=(20+W*a/b).toFixed(1);s+=Sg(2,'drop',`<line x1="${xx}" y1="2" x2="${xx}" y2="${bot}" stroke="${i%2?'#d9822b':C.s}" stroke-width="1.6" stroke-dasharray="4 3"/>`,{d:i*200})});
 const v=list.map(([a,b])=>a/b),F=list.map(([a,b])=>`${a}/${b}`),mx=Math.max(...v),mn=Math.min(...v);
 const end=Math.abs(mx-mn)<1e-9?'색칠한 길이가 모두 같아요. 크기가 같은 분수예요.':list.length===2?`${J(F[v[0]>v[1]?0:1],'이','가')} ${F[v[0]>v[1]?1:0]}보다 커요. 색칠한 길이가 더 길어요.`:`가장 큰 분수는 ${F[v.indexOf(mx)]}, 가장 작은 분수는 ${J(F[v.indexOf(mn)],'이에요','예요')}.`;
 const caps=['막대의 길이는 모두 1로 같아요. 나눈 칸 수만 달라요.','분자만큼 색칠해요. 색칠한 길이가 각 분수의 크기예요.',`끝을 세로선으로 맞춰 비교해요. ${end}`];
 return{svg:wrap(320,bot+(cap?26:6),s+capT(cap,320,bot+18),cap||'분수 비교'),caps}}
/* 약분·통분: rows=[[분자,분모,바꿀 분모]] */
function sEqv(rows,cap){rows=(rows||[]).slice(0,3);const W=240,H=30,g=30,top=8;const ok=rows.map(r=>{const d=n(r[1],1,60,2),nn=n(r[0],0,d,1),m=n(r[2],1,60,d);const F=Math.max(d,m),c=Math.min(d,m);return F%c||(nn*m)%d?null:[nn,d,m]}).filter(Boolean);if(!ok.length)return null;
 const red=ok.length===1&&ok[0][2]<ok[0][1];let s='';const caps=[];
 if(red){const[nn,d,m]=ok[0],y=top,k=d/m,cw=W/d,mw=W/m,nm=nn/k,big=d<=24;
  s+=`<rect x="20" y="${y}" width="${W}" height="${H}" fill="#fff"/><rect x="20" y="${y}" width="${(W*nn/d).toFixed(1)}" height="${H}" fill="${C.f}"/>`;
  for(let i=1;i<d;i++){if(i%k===0)continue;const xx=(20+i*cw).toFixed(1);s+=Sg(0,'fade',`<line x1="${xx}" y1="${y}" x2="${xx}" y2="${y+H}" stroke="${C.s}" stroke-width="1.2"/>`,{x:2})}
  for(let i=1;i<m;i++){const xx=(20+i*mw).toFixed(1);s+=`<line x1="${xx}" y1="${y}" x2="${xx}" y2="${y+H}" stroke="${C.s}" stroke-width="1.2"/>`+Sg(1,'drop',`<line x1="${xx}" y1="${y-6}" x2="${xx}" y2="${y+H+6}" stroke="${C.s}" stroke-width="3"/>`,{d:stag(i-1,m,120,800)})}
  if(big)for(let i=0;i<nn;i++)s+=Sg(0,'pop',T(20+(i+.5)*cw,y+H/2+5,i+1,{fs:11}),{x:2});
  for(let i=0;i<nm;i++)s+=Sg(2,'pop',`<circle cx="${(20+(i+.5)*mw).toFixed(1)}" cy="${y+H/2}" r="11" fill="#fff" stroke="${C.o}" stroke-width="2"/>`+T(20+(i+.5)*mw,y+H/2+5,i+1,{fs:13,b:1,c:C.o}),{d:300+i*220});
  s+=`<rect x="20" y="${y}" width="${W}" height="${H}" fill="none" stroke="${C.s}" stroke-width="2.4"/>`+fl(290,y+13,nn,d)+Sg(2,'fade',T(318,y+20,'=')+fl(346,y+13,nm,m,{c:C.o})+T(318,y+3,`÷${k}`,{fs:11,c:C.o}),{d:400+nm*220});
  caps.push(`${nn}/${d}: 똑같이 ${d}조각으로 나눈 것 중 ${nn}조각을 색칠했어요.`,`${k}조각씩 한 묶음으로 묶어요. 묶음은 모두 ${m}개예요.`,`색칠한 부분을 묶음으로 세면 ${nm}묶음이에요. 색칠한 길이는 그대로라서 ${nn}/${d} = ${J(nm+'/'+m,'이에요','예요')}.`)}
 else{const L=ok[ok.length-1][2];const fr=ok.map(r=>`${r[0]}/${r[1]}`);
  caps.push(ok.length>1?`${J(AND(fr),'은','는')} 한 조각의 크기가 서로 달라요. 그래서 바로 비교하거나 더하기 어려워요.`:`${fr[0]}의 조각을 더 잘게 나눠 볼까요?`);
  ok.forEach(([nn,d,m],i)=>{const y=top+i*(H+g),k=m/d,cw=W/m,col=i%2?'#f0a868':C.f,st=i+1,nw=nn*k;
   s+=`<rect x="20" y="${y}" width="${W}" height="${H}" fill="#fff"/><rect x="20" y="${y}" width="${(W*nn/d).toFixed(1)}" height="${H}" fill="${col}"/>`;
   let f=0;for(let j=1;j<m;j++){if(j%k===0)continue;const xx=(20+j*cw).toFixed(1);s+=Sg(st,'drop',`<line x1="${xx}" y1="${y}" x2="${xx}" y2="${y+H}" stroke="${C.s}" stroke-width="1.2" stroke-dasharray="4 3"/>`,{d:stag(f++,m,70,700)})}
   for(let j=1;j<d;j++){const xx=(20+W*j/d).toFixed(1);s+=`<line x1="${xx}" y1="${y}" x2="${xx}" y2="${y+H}" stroke="${C.s}" stroke-width="2.6"/>`}
   if(m<=30)for(let j=0;j<nw;j++)s+=Sg(st,'pop',T(20+(j+.5)*cw,y+H/2+5,j+1,{fs:m>18?9:11}),{d:750+j*120});
   s+=Sg(ok.length+1,'fade',`<path d="M20,${y+H+5} v4 h${cw.toFixed(1)} v-4" fill="none" stroke="${C.o}" stroke-width="2"/>`);
   s+=`<rect x="20" y="${y}" width="${W}" height="${H}" fill="none" stroke="${C.s}" stroke-width="2.4"/>`+fl(290,y+13,nn,d)+Sg(st,'fade',T(318,y+20,'=')+fl(346,y+13,nw,m,{c:C.o})+(k>1?T(318,y+3,`×${k}`,{fs:11,c:C.o}):''),{d:850+nw*120});
   caps.push(k>1?`${nn}/${d}의 한 칸을 ${k}조각씩 잘라요. 색칠한 조각을 세면 ${nw}개라서 ${nn}/${d} = ${J(nw+'/'+m,'이에요','예요')}.`:`${J(nn+'/'+d,'은','는')} 이미 ${m}조각으로 나뉘어 있어요.`)});
  caps.push(ok.length>1?`이제 한 조각의 크기(1/${L})가 같아요. 분자 ${AND(ok.map(r=>r[0]*r[2]/r[1]))}만 비교하거나 더하면 돼요.`:`색칠한 길이는 그대로예요. 분모만 ${RO(L)} 바뀌었어요.`)}
 const h=top+(red?1:ok.length)*(H+g)-g+12;
 return{svg:wrap(380,h+(cap?26:4),s+capT(cap,190,h+18),cap||'약분·통분 막대'),caps}}
/* 수직선 */
function sLine(min,max,step,o){min=Number(min);max=Number(max);step=Number(step)||1;if(!(max>min))max=min+10;let cnt=Math.round((max-min)/step);if(cnt>30){step=(max-min)/10;cnt=10}if(cnt<1)cnt=1;
 const X0=24,W=290,px=v=>X0+(v-min)/(max-min)*W,Y=56;let s=`<line x1="${X0-12}" y1="${Y}" x2="${X0+W+12}" y2="${Y}" stroke="${C.t}" stroke-width="1.5"/>`;
 const mxc=Math.max(nf(max).length,nf(min).length),lab=Math.max(1,Math.ceil((cnt+1)*(mxc*7+8)/300));
 for(let i=0;i<=cnt;i++){const v=+(min+i*step).toFixed(4);s+=`<line x1="${px(v)}" y1="${Y-6}" x2="${px(v)}" y2="${Y+6}" stroke="${C.t}"/>`;if(i%lab===0||i===cnt)s+=T(px(v),Y+24,nf(v),{fs:12})}
 const caps=[`수직선이에요. 작은 눈금 한 칸은 ${J(nf(step),'이에요','예요')}.`];let st=1;const mk0=(o.marks||[]).slice(0,14).filter(m=>Number(m.v)>=min-1e-9&&Number(m.v)<=max+1e-9),rS=o.range?1+(o.jumps?1:0)+(mk0.length?1:0):null;
 if(o.jumps){const j=o.jumps,N=n(j.n,1,12,1),fr=Number(j.from),sz=Number(j.size);if(Number.isFinite(fr)&&Number.isFinite(sz)&&sz){for(let i=0;i<N;i++){const a=px(fr+i*sz),b=px(fr+(i+1)*sz);s+=Sg(st,'draw',`<path pathLength="1" d="M${a},${Y-4} Q${(a+b)/2},${Y-38} ${b},${Y-4}" fill="none" stroke="${C.o}" stroke-width="2"/>`,{d:i*420,x:rS})+Sg(st,'pop',T((a+b)/2,Y-24,i+1,{fs:11,c:C.o,b:1}),{d:i*420+300,x:rS})}
  caps.push(`${nf(fr)}에서 ${nf(Math.abs(sz))}씩 ${sz<0?'거꾸로 ':''}${N}번 뛰면 ${nf(fr+sz*N)}에 도착해요.`);st++}}
 const mk=(o.marks||[]).slice(0,14).filter(m=>Number(m.v)>=min-1e-9&&Number(m.v)<=max+1e-9);
 if(mk.length){mk.forEach((m,i)=>{const v=Number(m.v);s+=Sg(st,'pop',`<circle cx="${px(v)}" cy="${Y}" r="6" fill="${C.s}"/>`+(m.label!=null?T(px(v),Y-14-(o.range?16:0),m.label,{fs:12,c:C.s,b:1}):''),{d:i*300})});
  caps.push(`점을 찍은 곳: ${mk.map(m=>m.label!=null?m.label:nf(m.v)).join(', ')}`);st++}
 if(o.range){const r=o.range,a=r.a==null?null:Number(r.a),b=r.b==null?null:Number(r.b),A=a==null?min-step*.4:a,B=b==null?max+step*.4:b;
  s+=Sg(st,'growx',`<line x1="${px(A)}" y1="${Y-16}" x2="${px(B)}" y2="${Y-16}" stroke="${C.o}" stroke-width="4"/>`);
  if(a!=null)s+=Sg(st,'pop',`<circle cx="${px(a)}" cy="${Y-16}" r="6" fill="${r.ia?C.o:'#fff'}" stroke="${C.o}" stroke-width="2.5"/>`,{d:500});if(b!=null)s+=Sg(st,'pop',`<circle cx="${px(b)}" cy="${Y-16}" r="6" fill="${r.ib?C.o:'#fff'}" stroke="${C.o}" stroke-width="2.5"/>`,{d:600});
  const pa=a==null?'':`${nf(a)} ${r.ia?'이상':'초과'}`,pb=b==null?'':`${nf(b)} ${r.ib?'이하':'미만'}`;
  caps.push(`색칠한 범위는 ${[pa,pb].filter(Boolean).join(' ')}인 수예요. ${a!=null||b!=null?'채운 점(●)은 그 수를 포함하고, 빈 점(○)은 포함하지 않아요.':''}`.trim());st++}
 return{svg:wrap(340,Y+(o.cap?56:34),s+capT(o.cap,340,Y+46),o.cap||'수직선'),caps}}
/* 모눈 */
function sGrid(cols,rows,sc,sr,cap){cols=n(cols,1,20,10);rows=n(rows,1,20,10);sc=n(sc,0,cols,0);sr=n(sr,0,rows,0);const cs=Math.min(22,190/Math.max(cols,rows)),W=cols*cs,H=rows*cs,X=30,Y=8;
 let s='',gc='',gr='',go='';const cell=(c,r,f,op)=>`<rect x="${X+c*cs}" y="${Y+r*cs}" width="${cs}" height="${cs}" fill="${f}"${op?` fill-opacity="${op}"`:''}/>`;
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){s+=cell(c,r,'#fff');if(c<sc)gc+=cell(c,r,'#c9d8fb');if(r>=rows-sr)gr+=cell(c,r,C.ol,.85);if(c<sc&&r>=rows-sr)go+=cell(c,r,C.f)}
 let st=1;const caps=[`가로 ${cols}칸, 세로 ${rows}칸인 모눈이에요. 모두 ${cols*rows}칸이에요.`];
 if(sc){s+=Sg(st++,'growx',gc);caps.push(`가로로 ${sc}칸만큼(전체 ${cols}칸 중) 칠해요.`)}
 if(sr){s+=Sg(st++,'grow',gr);caps.push(`세로로 ${sr}칸만큼(전체 ${rows}칸 중) 칠해요.`)}
 if(sc&&sr){s+=Sg(st++,'fade',go);caps.push(`두 번 칠해진 칸은 ${sc}×${sr}=${sc*sr}칸이에요. 전체 ${cols*rows}칸 중 ${sc*sr}칸이에요.`)}
 for(let r=1;r<rows;r++)s+=`<line x1="${X}" y1="${Y+r*cs}" x2="${X+W}" y2="${Y+r*cs}" stroke="#9fb4e3" stroke-width="0.8"/>`;for(let c=1;c<cols;c++)s+=`<line x1="${X+c*cs}" y1="${Y}" x2="${X+c*cs}" y2="${Y+H}" stroke="#9fb4e3" stroke-width="0.8"/>`;
 s+=`<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="none" stroke="${C.s}" stroke-width="1.6"/>`;
 const WW=Math.max(X+W+20,200,cw(cap)),h=Y+H+8;return{svg:wrap(WW,h+(cap?20:0),s+capT(cap,WW,h+12),cap||'모눈'),caps}}
/* 점 배열 */
function sDots(rows,cols,cap){rows=n(rows,1,12,3);cols=n(cols,1,15,4);const g=20,X=40,W=X+cols*g+10,H=rows*g+10;let s='';
 for(let r=0;r<rows;r++){const y=14+r*g;let row='';for(let c=0;c<cols;c++)row+=Sg(r?1:0,'pop',`<circle cx="${X+c*g}" cy="${y}" r="6.5" fill="${r?C.f:C.o}"/>`,{d:r?(r-1)*280+c*25:0});s+=row+Sg(r?1:0,'fade',T(X-18,y+4,`${r+1}줄`,{fs:10,c:C.m}),{d:r?(r-1)*280:0})}
 const WW=Math.max(W+20,200,cw(cap));s+=Sg(2,'pop',T(WW/2,H+20,`${cols} × ${rows} = ${cols*rows}`,{fs:16,b:1,c:C.o}));
 const caps=[`한 줄에 ${cols}개씩 있어요.`,`같은 줄이 ${rows}줄 있어요.`,`${cols}개씩 ${rows}줄이니까 ${cols}×${rows}=${cols*rows}개예요.`];if(rows===1)caps.splice(1,1);
 return{svg:wrap(WW,H+28+(cap?20:0),s+capT(cap,WW,H+44),cap||'점 배열'),caps}}
/* 평균 */
function sAvg(vals,labels,cap){vals=(vals||[]).slice(0,8).map(v=>Math.max(0,Number(v)||0));if(vals.length<2)return null;const mx=Math.max(...vals,1),Hh=110,bw=28,g=14,X=30,B=Hh+14,N=vals.length;
 let s=`<line x1="${X-6}" y1="${B}" x2="${X+N*(bw+g)}" y2="${B}" stroke="${C.t}"/>`;let vt='';const av=vals.reduce((a,b)=>a+b,0)/N,sum=vals.reduce((a,b)=>a+b,0),ay=B-av/mx*Hh;
 vals.forEach((v,i)=>{const h=v/mx*Hh,bx=X+i*(bw+g);s+=Sg(1,'grow',`<rect x="${bx}" y="${B-h}" width="${bw}" height="${Math.max(h,.5)}" fill="${C.f}"/>`,{d:i*260})+T(bx+bw/2,B+16,(labels||[])[i]||'',{fs:11,c:C.m});vt+=Sg(1,'fade',T(bx+bw/2,B-h-4,nf(v),{fs:12}),{d:i*260+300});
  s+=Sg(2,'grow',`<rect x="${bx}" y="${ay}" width="${bw}" height="${B-ay}" fill="${C.ol}" fill-opacity=".55" stroke="${C.o}" stroke-width="1.5" stroke-dasharray="4 3"/>`,{d:200+i*120})});
 s+=Sg(2,'growx',`<line x1="${X-6}" y1="${ay}" x2="${X+N*(bw+g)}" y2="${ay}" stroke="${C.o}" stroke-width="2" stroke-dasharray="6 4"/>`,{d:200+N*120})+vt+Sg(2,'fade',T(X+N*(bw+g)+4,ay+4,'평균 '+nf(+av.toFixed(2)),{fs:12,a:'start',c:C.o,b:1}),{d:400+N*120});
 const W=X+N*(bw+g)+80,caps=[`자료가 ${N}개 있어요. 평균을 구해 볼까요?`,`값은 ${J(vals.map(nf).join(', '),'이고','고')}, 모두 더하면 ${J(nf(sum),'이에요','예요')}.`,`높은 막대에서 낮은 막대로 옮겨 높이를 고르게 맞추면 모두 ${J(nf(+av.toFixed(2)),'이','가')} 돼요. 평균 = ${nf(sum)} ÷ ${N} = ${nf(+av.toFixed(2))}`];
 return{svg:wrap(Math.max(W,220),B+(cap?40:24),s+capT(cap,W,B+34),cap||'평균 그래프'),caps}}
/* 가능성 */
function sChance(p,label,cap){if(p==null||p==='')return null;const v=Math.min(1,Math.max(0,Number(p)||0)),X=44,W=262,Y=46;let s=`<line x1="${X}" y1="${Y}" x2="${X+W}" y2="${Y}" stroke="${C.t}" stroke-width="1.5"/>`;
 [['0','불가능하다'],['1/2','반반이다'],['1','확실하다']].forEach(([t,w],i)=>{const px=X+i*W/2;s+=`<line x1="${px}" y1="${Y-6}" x2="${px}" y2="${Y+6}" stroke="${C.t}"/>`+T(px,Y+22,t,{fs:13})+T(px,Y+40,w,{fs:12,c:C.m})});
 [['~아닐 것 같다',.25],['~일 것 같다',.75]].forEach(([w,q])=>{s+=`<line x1="${X+q*W}" y1="${Y-4}" x2="${X+q*W}" y2="${Y+4}" stroke="${C.m}"/>`+T(X+q*W,Y+22,w,{fs:11,c:C.m})});
 s+=Sg(1,'move',`<circle cx="${X+v*W}" cy="${Y}" r="8" fill="${C.o}"/>`,{tx:-v*W})+(label?Sg(1,'fade',T(X+v*W,Y-16,label,{fs:12,c:C.o,b:1}),{d:1000}):'');
 const w=v===0?'불가능하다':v<.5?'~아닐 것 같다':v===.5?'반반이다':v<1?'~일 것 같다':'확실하다';
 const caps=['가능성은 0(불가능하다)부터 1(확실하다)까지 수로 나타내요.',`${label?label+'의 ':''}가능성은 '${w}'예요${v===0||v===.5||v===1?` (${v===.5?'1/2':v})`:''}.`];
 return{svg:wrap(340,Y+(cap?66:50),s+capT(cap,340,Y+62),cap||'가능성'),caps}}
/* 챗봇 그림 설명 → 단계 그림 */
function steps(d){const cap=d.caption?String(d.caption).slice(0,40):'';switch(d.type){
 case'fraction_bar':return sBar(d.whole,d.num,d.den,cap);
 case'pie':return sPie(d.whole,d.num,d.den,cap);
 case'compare':return sCmp((d.fractions||[]).map(f=>[f[0],f[1]]),cap);
 case'reduce':{const nu=n(d.num,1,60,1),de=n(d.den,2,60,2),by=n(d.by,2,60,2);return de%by||nu%by?null:sEqv([[nu,de,de/by]],cap)}
 case'common':{const fs=(d.fractions||[]).slice(0,3).map(f=>[n(f[0],0,60,1),n(f[1],1,30,2)]);const gg=(a,b)=>b?gg(b,a%b):a;const L=n(d.den,1,60,0)||fs.reduce((a,f)=>a*f[1]/gg(a,f[1]),1);return fs.every(f=>L%f[1]===0)&&L<=60?sEqv(fs.map(f=>[f[0],f[1],L]),cap):null}
 case'number_line':{const mn=Number(d.min)||0,mx=Number(d.max);return sLine(mn,Number.isFinite(mx)?mx:mn+10,d.step,{cap,marks:(d.marks||[]).map(m=>({v:m.value,label:m.label!=null?String(m.label).slice(0,10):undefined})),range:d.range?{a:d.range.from,b:d.range.to,ia:!!d.range.include_from,ib:!!d.range.include_to}:null,jumps:d.jumps?{from:d.jumps.from,size:d.jumps.size,n:d.jumps.count}:null})}
 case'grid':return sGrid(d.cols,d.rows,d.shade_cols,d.shade_rows,cap);
 case'dots':return sDots(d.rows,d.cols,cap);
 case'average':return sAvg(d.values,(d.labels||[]).map(l=>String(l).slice(0,6)),cap);
 case'chance':return sChance(d.p,d.label?String(d.label).slice(0,12):'',cap)}return null}
/* 단계 i의 모습으로 그림 문자열을 맞춰요(처음 그릴 때 움직임 없이) */
const atStep=(svg,i)=>svg.replace(/class="dgs ([\w-]+)" data-s="(\d+)"(?: data-x="(\d+)")?/g,(m,k,s,xx)=>`class="dgs ${k}${i>=+s?' on':''}${xx!=null&&i>=+xx?' dim':''}" data-s="${s}"${xx!=null?` data-x="${xx}"`:''}`);
const dotsH=(N,i)=>Array.from({length:N},(_,k)=>`<i class="${k===i?'on':k<i?'done':''}"></i>`).join('');
/* 움직이는 그림(AI 위젯): play=true면 첫 단계부터, false(지난 기록)면 다 본 모습에서 시작. 단계 그림이 없는 종류는 정지 그림 */
function live(d,play=true){const st=spec(d);if(!st||!d||typeof d!=='object')return st;let r=null;try{r=steps(d)}catch(e){r=null}if(!r||!r.svg||r.caps.length<2)return st;
 const N=r.caps.length,i=play?0:N-1;
 return `<div class="dgstep" data-cap="${x(JSON.stringify(r.caps))}" data-i="${i}">${atStep(r.svg,i)}<p class="dgcap" aria-live="polite">${x(r.caps[i])}</p>
 <div class="dgnav"><button type="button" class="ghost" data-dgp aria-label="이전 단계"${i?'':' disabled'}>◀ 이전</button><span class="dgdots" aria-label="${i+1}/${N}단계">${dotsH(N,i)}</span><button type="button" data-dgn>${i<N-1?'다음 ▶':'↺ 처음부터'}</button></div></div>`}
function goStep(w,i){let caps=[];try{caps=JSON.parse(w.dataset.cap)}catch(e){return}const N=caps.length;i=Math.max(0,Math.min(N-1,i));w.dataset.i=i;
 w.querySelectorAll('.dgs').forEach(e=>{const s=+e.dataset.s,xx=e.dataset.x;e.classList.toggle('on',i>=s);e.classList.toggle('dim',xx!=null&&i>=+xx)});
 const c=w.querySelector('.dgcap');if(c)c.textContent=caps[i];const dd=w.querySelector('.dgdots');if(dd){dd.innerHTML=dotsH(N,i);dd.setAttribute('aria-label',`${i+1}/${N}단계`)}
 const p=w.querySelector('[data-dgp]');if(p)p.disabled=!i;const nx=w.querySelector('[data-dgn]');if(nx)nx.textContent=i<N-1?'다음 ▶':'↺ 처음부터'}
if(typeof document!=='undefined')document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('[data-dgn],[data-dgp]');if(!b)return;const w=b.closest('.dgstep');if(!w)return;
 const i=+w.dataset.i||0,N=(()=>{try{return JSON.parse(w.dataset.cap).length}catch(_){return 1}})();
 if(b.hasAttribute('data-dgp'))goStep(w,i-1);else goStep(w,i>=N-1?0:i+1)});
/* AI 답 정리: 답 글 속에 도구 형식('</answer>', '<parameter name="diagram">{…}')이 새어 들어오면 떼어 내고 그림은 살려요 */
function fix(a,dg){a=String(a??'');const m=a.match(/<parameter name="diagram">\s*([\s\S]*?)\s*(<\/parameter>|$)/);
  if(m&&!(dg&&typeof dg==='object')){try{const o=JSON.parse(m[1]);if(o&&typeof o.type==='string')dg=o}catch(e){}}
  a=a.replace(/<parameter name="[^"]*">[\s\S]*$/,'').replace(/<\/?(answer|parameter|invoke|function_calls)[^>]*>/g,'').trim();return{a,dg:dg&&typeof dg==='object'?dg:null}}
return{bar,cmp,eqv,live,steps,pie,line,grid,dots,box,shape,avg,chance,spec,fix,fl,_:{T,wrap,C,x,n,fl}}})();
