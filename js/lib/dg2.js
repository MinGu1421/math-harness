/* 그림 라이브러리 2: 합동·대칭·주머니·그래프·원·각 (dg.js 다음에 불러옴) */
Object.assign(DG,(()=>{const {T,wrap,C,x}=DG._;
const S=`fill="${C.l}" stroke="${C.s}" stroke-width="1.8"`,RED='#d14';
const P=pts=>pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
const cen=pts=>[pts.reduce((a,p)=>a+p[0],0)/pts.length,pts.reduce((a,p)=>a+p[1],0)/pts.length];
const toward=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
/* 꼭짓점 이름 */
const vlab=(p,c,nm)=>{const d=[p[0]-c[0],p[1]-c[1]],L=Math.hypot(...d)||1;return T(p[0]+d[0]/L*14,p[1]+d[1]/L*14+5,nm,{fs:14,b:1})};
/* 변 길이 이름(바깥쪽) */
const slab=(p,q,c,t,col)=>{const m=[(p[0]+q[0])/2,(p[1]+q[1])/2],d=[m[0]-c[0],m[1]-c[1]],L=Math.hypot(...d)||1;return T(m[0]+d[0]/L*16,m[1]+d[1]/L*16+5,t,{fs:13,c:col||C.t,b:t==='?'})};
/* 각 이름(안쪽) */
const alab=(p,c,t)=>{const q=toward(p,c,.32);return T(q[0],q[1]+5,t,{fs:13,c:t==='?'?RED:C.o,b:1})};
const arc=(p,a,b,r=16)=>{const u=[a[0]-p[0],a[1]-p[1]],v=[b[0]-p[0],b[1]-p[1]],lu=Math.hypot(...u),lv=Math.hypot(...v);const s1=[p[0]+u[0]/lu*r,p[1]+u[1]/lu*r],s2=[p[0]+v[0]/lv*r,p[1]+v[1]/lv*r];const cr=u[0]*v[1]-u[1]*v[0];return `<path d="M${s1[0].toFixed(1)},${s1[1].toFixed(1)} A${r},${r} 0 0 ${cr>0?1:0} ${s2[0].toFixed(1)},${s2[1].toFixed(1)}" fill="none" stroke="${C.o}" stroke-width="1.5"/>`};
/* 다각형 하나: pts, 이름 names, 변 이름 sides{ 'ㄱㄴ':'5 cm' }, 각 이름 ang{ 'ㄱ':'40°' } */
function poly(pts,names,o={}){const c=cen(pts);let s=`<polygon points="${P(pts)}" ${S}/>`;const at=k=>pts[names.indexOf(k)];
 Object.entries(o.sides||{}).forEach(([k,t])=>{const ch=[...k];const p=at(ch[0]),q=at(ch[1]);if(p&&q)s+=`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${t==='?'?RED:C.o}" stroke-width="3"/>`+slab(p,q,c,t,t==='?'?RED:C.o)});
 Object.entries(o.ang||{}).forEach(([k,t])=>{const ch=[...k],v=ch.length===3?ch[1]:ch[0],i=names.indexOf(v);if(i<0)return;const p=pts[i],a=pts[(i+pts.length-1)%pts.length],b=pts[(i+1)%pts.length];s+=arc(p,a,b)+alab(p,c,t)});
 names.forEach((nm,i)=>s+=vlab(pts[i],c,nm));return s}
const mirror=(pts,ax)=>pts.map(p=>[2*ax-p[0],p[1]]);
const rot=(pts,c)=>pts.map(p=>[2*c[0]-p[0],2*c[1]-p[1]]);
/* 합동인 두 삼각형 (두 번째는 뒤집어 놓음) */
function tri2(o={}){const A=[[78,34],[30,160],[176,160]];const B=mirror(A,200);const l1=o.l1||['ㄱ','ㄴ','ㄷ'],l2=o.l2||['ㄹ','ㅁ','ㅂ'];
 const s=poly(A,l1,{sides:o.s1,ang:o.a1})+poly(B,l2,{sides:o.s2,ang:o.a2});return wrap(400,200,s+(o.cap?T(200,195,o.cap,{fs:13,c:C.m}):''),'합동인 두 삼각형')}
/* 합동인 두 사각형 (두 번째는 돌려 놓음) */
function quad2(o={}){const A=[[40,40],[28,160],[170,168],[150,30]];const c=cen(A);const B=rot(A,c).map(p=>[p[0]+205,p[1]]);
 const s=poly(A,o.l1||['ㄱ','ㄴ','ㄷ','ㄹ'],{sides:o.s1})+poly(B,o.l2||['ㅁ','ㅂ','ㅅ','ㅇ'],{sides:o.s2});return wrap(410,200,s,'합동인 두 사각형')}
/* 선대칭도형: mode 'axis'(위·아래 꼭짓점이 대칭축 위) 또는 'hex' */
function lsym(o={}){const ax=170;let pts,nm;
 if(o.mode==='hex'){pts=[[120,34],[62,104],[120,174],[220,174],[278,104],[220,34]];nm=o.names||['ㄱ','ㄴ','ㄷ','ㅂ','ㄹ','ㅁ']}
 else{pts=[[ax,22],[92,74],[112,168],[ax,196],[228,168],[248,74]];nm=o.names||['ㄱ','ㄴ','ㄷ','ㄹ','ㅁ','ㅂ']}
 let s=poly(pts,nm,{ang:o.ang,sides:o.sides})+`<line x1="${ax}" y1="6" x2="${ax}" y2="214" stroke="${C.m}" stroke-width="1.4" stroke-dasharray="7 5"/>`+T(ax+6,212,'대칭축',{fs:11,a:'start',c:C.m});
 if(o.seg){const[a,b]=o.seg,p=pts[nm.indexOf(a)],q=pts[nm.indexOf(b)],m=[ax,p[1]];s+=`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${C.o}" stroke-width="2"/>`;
  if(o.mid)s+=`<circle cx="${m[0]}" cy="${m[1]}" r="3.5" fill="${C.t}"/>`+T(m[0]-8,m[1]+18,o.mid,{fs:13,b:1,a:'end'});
  if(o.half)s+=T((p[0]+ax)/2,p[1]-8,o.half,{fs:13,c:o.half==='?'?RED:C.o,b:1});
  if(o.whole)s+=T((q[0]+ax)/2,p[1]<120?p[1]+20:p[1]-8,`${a}${b} = ${o.whole}`,{fs:13,c:/\?/.test(o.whole)?RED:C.o,b:1})}
 return wrap(340,222,s,'선대칭도형')}
/* 점대칭도형(평행사변형 ㄱㄴㄷㄹ, 대칭의 중심 ㅇ) */
function psym(o={}){const pts=o.obtuse?[[44,40],[96,170],[296,170],[244,40]]:[[96,40],[44,170],[244,170],[296,40]],nm=['ㄱ','ㄴ','ㄷ','ㄹ'],c=cen(pts);
 let s=poly(pts,nm,{sides:o.sides,ang:o.ang})+`<line x1="${pts[0][0]}" y1="${pts[0][1]}" x2="${pts[2][0]}" y2="${pts[2][1]}" stroke="${C.m}" stroke-dasharray="6 4"/><line x1="${pts[1][0]}" y1="${pts[1][1]}" x2="${pts[3][0]}" y2="${pts[3][1]}" stroke="${C.m}" stroke-dasharray="6 4"/><circle cx="${c[0]}" cy="${c[1]}" r="4" fill="${C.t}"/>`+T(c[0],c[1]+20,'ㅇ',{fs:14,b:1});
 (o.segs||[]).forEach(([a,b,t])=>{const p=a==='ㅇ'?c:pts[nm.indexOf(a)],q=b==='ㅇ'?c:pts[nm.indexOf(b)];s+=`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${t==='?'?RED:C.o}" stroke-width="3"/>`;const m=[(p[0]+q[0])/2,(p[1]+q[1])/2];s+=T(m[0]+(q[1]>p[1]?16:-16),m[1]-6,t,{fs:13,b:1,c:t==='?'?RED:C.o})});
 return wrap(340,200,s,'점대칭도형')}
/* 보기용 작은 도형 그림 */
const ICON={'정삼각형':[[20,4],[4,32],[36,32]],'이등변삼각형':[[20,2],[9,34],[31,34]],'세 변의 길이가 모두 다른 삼각형':[[10,6],[4,32],[38,30]],'직사각형':[[2,9],[38,9],[38,29],[2,29]],'정사각형':[[6,3],[34,3],[34,31],[6,31]],'마름모':[[20,1],[36,17],[20,33],[4,17]],
 '평행사변형':[[11,8],[38,8],[29,28],[2,28]],'정오각형':[[20,2],[37,14],[30,33],[10,33],[3,14]],'정육각형':[[11,3],[29,3],[38,17],[29,31],[11,31],[2,17]],'사다리꼴':[[12,8],[28,8],[38,28],[2,28]]};
function icon(name){const key=Object.keys(ICON).find(k=>String(name).startsWith(k));let b='';if(String(name).startsWith('원'))b=`<circle cx="20" cy="17" r="15" ${S}/>`;else if(key)b=`<polygon points="${P(ICON[key])}" ${S}/>`;else return'';
 return `<svg viewBox="0 0 40 35" width="40" height="35" style="vertical-align:middle;margin-right:8px" aria-hidden="true">${b}</svg>`}
/* 공이 든 주머니: groups [{c:'빨간',n:3}] */
const COL={'빨간':'#e04848','파란':'#3d6fd8','노란':'#f3c623','흰':'#ffffff','검은':'#333','초록':'#3aa55c'};
function bagSvg(groups,title,W=170){const balls=[];groups.forEach(g=>{for(let i=0;i<Math.min(g.n,12);i++)balls.push(g.c)});const per=Math.min(5,Math.max(3,Math.ceil(Math.sqrt(balls.length+1)))),rows=Math.ceil(balls.length/per)||1,r=11,g=26;
 const bw=per*g+20,bh=rows*g+24,X=(W-bw)/2,Y=40;let s=`<path d="M${X+bw*.3},${Y} L${X+bw*.7},${Y} L${X+bw*.62},${Y-14} L${X+bw*.38},${Y-14} Z" fill="#d9c7a5" stroke="#8a7350"/><rect x="${X}" y="${Y}" width="${bw}" height="${bh}" rx="22" fill="#f3ead8" stroke="#8a7350" stroke-width="1.6"/>`;
 balls.forEach((c,i)=>{const cx=X+16+(i%per)*g,cy=Y+18+Math.floor(i/per)*g;s+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${COL[c]||'#bbb'}" stroke="#555"/>`});
 if(title)s+=T(W/2,16,title,{fs:14,b:1});s+=T(W/2,Y+bh+20,groups.map(g=>`${g.c} ${g.n}`).join(' · '),{fs:12,c:C.m});return{s,h:Y+bh+28}}
function bags(list){const W=170;let s='',h=0;list.forEach((b,i)=>{const r=bagSvg(b.groups,b.title,W);s+=`<g transform="translate(${i*(W+10)},0)">${r.s}</g>`;h=Math.max(h,r.h)});return wrap(list.length*(W+10),h,s,'공이 든 주머니')}
/* 회전판: parts [{c:'빨간',n:3}] 같은 크기 칸 */
function spinner(parts){const cells=[];parts.forEach(p=>{for(let i=0;i<p.n;i++)cells.push(p.c)});const n=cells.length||1,R=62,cx=90,cy=76;let s='';
 cells.forEach((c,j)=>{const a0=-Math.PI/2+j*2*Math.PI/n,a1=a0+2*Math.PI/n;s+=`<path d="M${cx},${cy} L${(cx+R*Math.cos(a0)).toFixed(1)},${(cy+R*Math.sin(a0)).toFixed(1)} A${R},${R} 0 0 1 ${(cx+R*Math.cos(a1)).toFixed(1)},${(cy+R*Math.sin(a1)).toFixed(1)} Z" fill="${COL[c]||'#ddd'}" stroke="#555"/>`});
 s+=`<line x1="${cx}" y1="${cy}" x2="${cx+20}" y2="${cy-44}" stroke="#222" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="5" fill="#222"/>`+T(cx,cy+R+20,parts.map(p=>`${p.c} ${p.n}칸`).join(' · '),{fs:12,c:C.m});return wrap(180,cy+R+28,s,'회전판')}
/* 막대그래프 (값은 쓰지 않음: 눈금을 읽어야 해요) */
const nice=mx=>{for(const st of [1,2,5,10,20,50,100])if(mx/st<=8)return st;return 200};
function barChart(labels,vals,o={}){vals=vals.map(Number);const mx=Math.max(...vals,1),st=nice(mx),top=Math.ceil(mx/st)*st,H=140,X=46,B=H+20,bw=34,g=20;let s='';
 for(let v=0;v<=top;v+=st){const y=B-v/top*H;s+=`<line x1="${X}" y1="${y}" x2="${X+labels.length*(bw+g)+8}" y2="${y}" stroke="#d6dbe3"/>`+T(X-6,y+4,v,{fs:11,a:'end',c:C.m})}
 vals.forEach((v,i)=>{const h=v/top*H;s+=`<rect x="${X+10+i*(bw+g)}" y="${B-h}" width="${bw}" height="${h}" fill="${C.f}"/>`+T(X+10+i*(bw+g)+bw/2,B+16,labels[i],{fs:12})});
 s+=`<line x1="${X}" y1="${B}" x2="${X+labels.length*(bw+g)+8}" y2="${B}" stroke="${C.t}"/><line x1="${X}" y1="${B}" x2="${X}" y2="${B-H-6}" stroke="${C.t}"/>`+(o.unit?T(X-6,12,`(${o.unit})`,{fs:11,a:'end',c:C.m}):'');
 return wrap(X+labels.length*(bw+g)+20,B+26,s,'막대그래프')}
/* 꺾은선그래프 */
function lineChart(labels,vals,o={}){vals=vals.map(Number);let lo=Math.min(...vals),hi=Math.max(...vals);const st=nice(Math.max(1,hi-lo)/1.2);lo=Math.floor(lo/st)*st-(o.pad?st:0);hi=Math.ceil(hi/st)*st+st;if(hi-lo<st*3)hi=lo+st*3;
 const H=130,X=50,B=H+20,gx=56,y=v=>B-(v-lo)/(hi-lo)*H;let s='';
 for(let v=lo;v<=hi+1e-9;v+=st){s+=`<line x1="${X}" y1="${y(v)}" x2="${X+labels.length*gx}" y2="${y(v)}" stroke="#d6dbe3"/>`+T(X-6,y(v)+4,+v.toFixed(2),{fs:11,a:'end',c:C.m})}
 s+=`<polyline points="${vals.map((v,i)=>`${X+28+i*gx},${y(v).toFixed(1)}`).join(' ')}" fill="none" stroke="${C.s}" stroke-width="2.2"/>`+vals.map((v,i)=>`<circle cx="${X+28+i*gx}" cy="${y(v).toFixed(1)}" r="4" fill="${C.s}"/>`).join('')+labels.map((l,i)=>T(X+28+i*gx,B+16,l,{fs:12})).join('');
 s+=`<line x1="${X}" y1="${B}" x2="${X+labels.length*gx}" y2="${B}" stroke="${C.t}"/><line x1="${X}" y1="${B}" x2="${X}" y2="${B-H-6}" stroke="${C.t}"/>`+(lo>0?`<path d="M${X-5},${B-6} l5,-4 l5,4" fill="none" stroke="${C.t}"/>`:'')+(o.unit?T(X-6,12,`(${o.unit})`,{fs:11,a:'end',c:C.m}):'');
 return wrap(X+labels.length*gx+16,B+26,s,'꺾은선그래프')}
/* 원: 반지름 또는 지름 표시 */
function circle(o={}){const cx=120,cy=100,R=78;let s=`<circle cx="${cx}" cy="${cy}" r="${R}" ${S}/><circle cx="${cx}" cy="${cy}" r="3.5" fill="${C.t}"/>`+T(cx,cy+20,'ㅇ',{fs:13,b:1});
 if(o.r!=null)s+=`<line x1="${cx}" y1="${cy}" x2="${cx+R*.707}" y2="${cy-R*.707}" stroke="${o.r==='?'?RED:C.o}" stroke-width="2.5"/>`+T(cx+R*.42+10,cy-R*.42-2,`반지름 ${o.r}`,{fs:13,a:'start',b:1,c:o.r==='?'?RED:C.o});
 if(o.d!=null)s+=`<line x1="${cx-R}" y1="${cy}" x2="${cx+R}" y2="${cy}" stroke="${o.d==='?'?RED:C.o}" stroke-width="2.5"/>`+T(cx-R*.5,cy-8,`지름 ${o.d}`,{fs:13,b:1,c:o.d==='?'?RED:C.o});
 return wrap(260,200,s,'원')}
/* 각이 표시된 삼각형·사각형 */
function angPoly(angs){const tri=angs.length===3;const pts=tri?[[150,26],[40,176],[290,176]]:[[70,40],[36,170],[290,176],[250,30]];const nm=pts.map(()=>'');const ang={};const L=['A','B','C','D'];
 const names=L.slice(0,pts.length);angs.forEach((t,i)=>ang[names[i]]=t);return wrap(330,196,poly(pts,names,{ang}).replace(/<text[^>]*>[ABCD]<\/text>/g,''),'각')}
/* 이등변삼각형 (같은 변 표시) */
function iso(o={}){const pts=[[150,22],[70,176],[230,176]];const c=cen(pts);let s=`<polygon points="${P(pts)}" ${S}/>`;
 [[0,1],[0,2]].forEach(([i,j])=>{const m=toward(pts[i],pts[j],.5),d=[pts[j][1]-pts[i][1],-(pts[j][0]-pts[i][0])],L=Math.hypot(...d);s+=`<line x1="${(m[0]-d[0]/L*6).toFixed(1)}" y1="${(m[1]-d[1]/L*6).toFixed(1)}" x2="${(m[0]+d[0]/L*6).toFixed(1)}" y2="${(m[1]+d[1]/L*6).toFixed(1)}" stroke="${C.s}" stroke-width="2"/>`});
 if(o.top!=null)s+=arc(pts[0],pts[1],pts[2],20)+alab(pts[0],c,o.top);if(o.base!=null)s+=arc(pts[1],pts[0],pts[2])+alab(pts[1],c,o.base)+arc(pts[2],pts[1],pts[0])+alab(pts[2],c,o.base2??o.base);
 if(o.leg!=null)s+=slab(pts[0],pts[1],c,o.leg)+slab(pts[0],pts[2],c,o.leg);if(o.bot!=null)s+=slab(pts[1],pts[2],c,o.bot);
 return wrap(300,200,s,'이등변삼각형')}
/* 그냥 정다각형(대칭축 세기용) */
function reg(k,o={}){const R=66,cx=110,cy=82,pts=[...Array(k)].map((_,i)=>{const t=-Math.PI/2+i*2*Math.PI/k+(k%2?0:Math.PI/k);return[cx+R*Math.cos(t),cy+R*Math.sin(t)]});return wrap(220,166,`<polygon points="${P(pts)}" ${S}/>`,'정다각형')}
/* 직사각형·마름모·이등변삼각형 하나 */
function one(name){const m={'직사각형':[[30,40],[230,40],[230,140],[30,140]],'마름모':[[130,16],[220,92],[130,168],[40,92]],'이등변삼각형':[[130,18],[60,168],[200,168]]};const key=Object.keys(m).find(k=>String(name).startsWith(k));if(!key)return'';return wrap(260,184,`<polygon points="${P(m[key])}" ${S}/>`,key)}
return{tri2,quad2,lsym,psym,icon,bags,spinner,barChart,lineChart,circle,angPoly,iso,reg,one}})());
