/* 3학년 공통 그림 G3 + 3-1 (1): 덧셈과 뺄셈, 평면도형, 나눗셈 */
const G3=(()=>{
const{wrap,T,C}=G4;const f1=v=>(+v).toFixed(1);
const L=(a,b,o={})=>`<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${o.c||C.s}" stroke-width="${o.w||2}"${o.d?' stroke-dasharray="5 4"':''} stroke-linecap="round"/>`;
const cap=(o,W,H)=>o.cap?T(W/2,H-6,o.cap,{fs:12,c:C.m}):'';
const head=(p,dir)=>`<polygon points="${f1(p[0])},${f1(p[1])} ${f1(p[0]-dir*10)},${f1(p[1]-5)} ${f1(p[0]-dir*10)},${f1(p[1]+5)}" fill="${C.s}"/>`;
/* 선분·반직선·직선 */
function seg(kind,o={}){const W=280,H=o.cap?80:60,y=30,a=[50,y],b=[230,y];let g='';
 if(kind==='seg')g+=L(a,b)+`<circle cx="50" cy="${y}" r="4" fill="${C.t}"/><circle cx="230" cy="${y}" r="4" fill="${C.t}"/>`;
 else if(kind==='ray')g+=L(a,[262,y])+head([268,y],1)+`<circle cx="50" cy="${y}" r="4" fill="${C.t}"/><circle cx="160" cy="${y}" r="4" fill="${C.t}"/>`;
 else g+=L([12,y],[268,y])+head([268,y],1)+head([12,y],-1)+`<circle cx="90" cy="${y}" r="4" fill="${C.t}"/><circle cx="190" cy="${y}" r="4" fill="${C.t}"/>`;
 const lx=kind==='seg'?[50,230]:kind==='ray'?[50,160]:[90,190];g+=T(lx[0],y+22,o.a||'ㄱ',{b:1})+T(lx[1],y+22,o.b||'ㄴ',{b:1});
 return wrap(W,H,g+cap(o,W,H),'선')}
/* 시계: h시 m분 (s초는 o.s) */
function clock(h,m,o={}){const W=200,H=o.cap?210:190,cx=100,cy=95,R=82;let g=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="#fff" stroke="${C.s}" stroke-width="2.5"/>`;
 for(let i=0;i<60;i++){const a=i*6*Math.PI/180,l=i%5?5:10;g+=L([cx+R*Math.sin(a),cy-R*Math.cos(a)],[cx+(R-l)*Math.sin(a),cy-(R-l)*Math.cos(a)],{w:i%5?1:2,c:C.t})}
 for(let i=1;i<=12;i++){const a=i*30*Math.PI/180;g+=T(cx+(R-22)*Math.sin(a),cy-(R-22)*Math.cos(a)+5,i,{fs:13,b:1})}
 const ha=((h%12)+m/60)*30*Math.PI/180,ma=m*6*Math.PI/180;
 g+=L([cx,cy],[cx+44*Math.sin(ha),cy-44*Math.cos(ha)],{w:5,c:C.t})+L([cx,cy],[cx+66*Math.sin(ma),cy-66*Math.cos(ma)],{w:3,c:C.t});
 if(o.s!==undefined){const sa=o.s*6*Math.PI/180;g+=L([cx,cy],[cx+72*Math.sin(sa),cy-72*Math.cos(sa)],{w:1.4,c:C.o})}
 g+=`<circle cx="${cx}" cy="${cy}" r="4" fill="${C.t}"/>`;return wrap(W,H,g+cap(o,W,H),'시계')}
/* 자: 0부터 n cm, 물건 길이 len(mm 단위) */
function ruler(lenMM,o={}){const n=Math.max(5,Math.ceil(lenMM/10)+1),u=24,W=n*u+40,H=o.cap?110:90,x0=20,y0=56;let g='';
 g+=`<rect x="${x0+(o.start||0)*u/10}" y="18" width="${lenMM*u/10}" height="18" rx="3" fill="${C.ol}" stroke="${C.o}"/>`;
 g+=`<rect x="${x0-6}" y="${y0-4}" width="${n*u+12}" height="30" fill="#fff" stroke="${C.t}" stroke-width="1.2"/>`;
 for(let i=0;i<=n*10;i++){const x=x0+i*u/10,l=i%10?(i%5?6:10):14;g+=L([x,y0-4],[x,y0-4+l],{w:i%10?0.8:1.4,c:C.t});if(i%10===0)g+=T(x,y0+22,i/10,{fs:11})}
 return wrap(W,H,g+cap(o,W,H),'자')}
/* 들이: 눈금 실린더(최대 max mL), 물 ml mL */
function cup(ml,max,o={}){const W=150,H=o.cap?240:220,x=50,w=50,top=20,bot=200,hh=bot-top;let g=`<rect x="${x}" y="${bot-ml/max*hh}" width="${w}" height="${ml/max*hh}" fill="#bcd6f7"/><rect x="${x}" y="${top}" width="${w}" height="${hh}" fill="none" stroke="${C.s}" stroke-width="2"/>`;
 const st=o.step||max/10;for(let v=0;v<=max+1e-9;v+=st){const y=bot-v/max*hh,big=Math.abs(v/(st*2)-Math.round(v/(st*2)))<1e-6;g+=L([x+w,y],[x+w+(big?12:7),y],{w:1.2,c:C.t});if(big)g+=T(x+w+16,y+4,v,{a:'start',fs:10})}
 g+=T(x+w/2,top-6,'(mL)',{fs:10,c:C.m});return wrap(W,H,g+cap(o,W,H),'눈금 실린더')}
/* 저울: 0~max g 둥근 눈금, 바늘 val */
function scale(val,max,o={}){const W=220,H=o.cap?210:190,cx=110,cy=100,R=78;let g=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="#fff" stroke="${C.s}" stroke-width="2.5"/>`;
 const st=o.step||max/20;for(let v=0;v<max-1e-9;v+=st){const a=v/max*2*Math.PI,big=Math.abs(v/(st*4)-Math.round(v/(st*4)))<1e-6;g+=L([cx+R*Math.sin(a),cy-R*Math.cos(a)],[cx+(R-(big?12:6))*Math.sin(a),cy-(R-(big?12:6))*Math.cos(a)],{w:1.2,c:C.t});if(big)g+=T(cx+(R-24)*Math.sin(a),cy-(R-24)*Math.cos(a)+4,v,{fs:10})}
 const a=val/max*2*Math.PI;g+=L([cx,cy],[cx+(R-14)*Math.sin(a),cy-(R-14)*Math.cos(a)],{w:2.6,c:C.o})+`<circle cx="${cx}" cy="${cy}" r="4" fill="${C.t}"/>`+T(cx,cy+30,'(g)',{fs:10,c:C.m});
 return wrap(W,H,g+cap(o,W,H),'저울')}
/* 그림그래프: rows=[[이름, 값]], big=큰 그림 값, small=작은 그림 값 */
function picG(rows,big,small,o={}){const W=Math.max(320,...rows.map(([,v])=>{const nb=Math.floor(v/big);return 104+nb*28+Math.round((v-nb*big)/small)*18})),rh=36,H=rows.length*rh+40+(o.cap?18:0);let g='';
 rows.forEach(([nm,v],i)=>{const y=30+i*rh;g+=T(40,y+5,nm,{fs:12,b:1})+L([80,y-rh/2+4],[80,y+rh/2-4],{w:1,c:C.g});const nb=Math.floor(v/big),ns=Math.round((v-nb*big)/small);let x=94;
  for(let k=0;k<nb;k++){g+=`<circle cx="${x}" cy="${y}" r="12" fill="${C.f}" stroke="${C.s}"/>`;x+=28}for(let k=0;k<ns;k++){g+=`<circle cx="${x}" cy="${y}" r="7" fill="${C.ol}" stroke="${C.o}"/>`;x+=18}});
 const ly=30+rows.length*rh-6;g+=`<circle cx="100" cy="${ly}" r="9" fill="${C.f}" stroke="${C.s}"/>`+T(114,ly+4,big+(o.u||''),{a:'start',fs:11})+`<circle cx="180" cy="${ly}" r="6" fill="${C.ol}" stroke="${C.o}"/>`+T(192,ly+4,small+(o.u||''),{a:'start',fs:11});
 return wrap(W,H,g+cap(o,W,H),'그림그래프')}
/* 분수 원: n조각 중 k조각 색칠 */
function pie(n,k,o={}){const W=180,H=o.cap?190:170,cx=90,cy=82,R=70;let g='';for(let i=0;i<n;i++){const a=-Math.PI/2+i*2*Math.PI/n,b=a+2*Math.PI/n;
 g+=`<path d="M ${cx} ${cy} L ${f1(cx+R*Math.cos(a))} ${f1(cy+R*Math.sin(a))} A ${R} ${R} 0 0 1 ${f1(cx+R*Math.cos(b))} ${f1(cy+R*Math.sin(b))} Z" fill="${i<k?C.f:'#fff'}" stroke="${C.s}" stroke-width="1.5"/>`}
 return wrap(W,H,g+cap(o,W,H),'분수 원')}
/* 똑같이 / 똑같지 않게 나눈 직사각형 */
function split(n,equal,o={}){const W=240,H=o.cap?90:70,w=200;let g=`<rect x="20" y="10" width="${w}" height="44" fill="${C.l}" stroke="${C.s}" stroke-width="2"/>`;
 let cuts=[...Array(n-1)].map((_,i)=>(i+1)*w/n);if(!equal)cuts=cuts.map((c,i)=>c+(i%2?-1:1)*w/n*0.32);
 cuts.forEach(c=>g+=L([20+c,10],[20+c,54]));if(o.k)for(let i=0;i<o.k;i++){const a=i?cuts[i-1]:0,b=cuts[i]||w;g+=`<rect x="${20+a}" y="10" width="${b-a}" height="44" fill="${C.f}" opacity=".7"/>`}
 return wrap(W,H,g+cap(o,W,H),'나눈 도형')}
/* 묶음: total개를 per개씩 묶은 그림 (나눗셈) */
function groups(total,per,o={}){const n=Math.ceil(total/per),bw=Math.min(per,5)*16+12,rows=Math.ceil(per/5),bh=rows*16+12,cols=Math.min(n,5),W=cols*(bw+8)+16,H=Math.ceil(n/5)*(bh+8)+16+(o.cap?18:0);let g='',left=total;
 for(let i=0;i<n;i++){const bx=10+(i%5)*(bw+8),by=10+Math.floor(i/5)*(bh+8);g+=`<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="8" fill="none" stroke="${C.o}" stroke-width="1.5" stroke-dasharray="4 3"/>`;
  for(let k=0;k<Math.min(per,left);k++)g+=`<circle cx="${bx+12+(k%5)*16}" cy="${by+12+Math.floor(k/5)*16}" r="6" fill="${C.f}"/>`;left-=per}
 return wrap(W,H,g+cap(o,W,H),'묶음')}
/* 원: 중심·반지름·지름 표시 */
function circ(o={}){const W=220,H=o.cap?200:180,cx=110,cy=88,R=72;let g=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${C.l}" stroke="${C.s}" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="3.5" fill="${C.t}"/>`+T(cx-10,cy-8,'ㅇ',{b:1,fs:12});
 if(o.r)g+=L([cx,cy],[cx+R*Math.cos(-0.6),cy+R*Math.sin(-0.6)],{c:C.o,w:2.2})+T(cx+R*0.55,cy-R*0.45,o.r,{b:1,c:C.o,fs:12});
 if(o.d)g+=L([cx-R,cy],[cx+R,cy],{c:C.o,w:2.2})+T(cx+R*0.5,cy+18,o.d,{b:1,c:C.o,fs:12});
 return wrap(W,H,g+cap(o,W,H),'원')}
/* 크기가 같은 원 n개를 이어 그린 모양 (지름으로 길이 구하기) */
function circles(n,o={}){const r=22,W=n*2*r+40,H=2*r+30+(o.cap?18:0);let g='';for(let i=0;i<n;i++)g+=`<circle cx="${20+r+i*2*r}" cy="${r+12}" r="${r}" fill="${C.l}" stroke="${C.s}" stroke-width="1.6"/><circle cx="${20+r+i*2*r}" cy="${r+12}" r="2.5" fill="${C.t}"/>`;
 g+=L([20,2*r+20],[20+2*n*r,2*r+20],{c:C.o,w:1.6});return wrap(W,H,g+cap(o,W,H),'원 여러 개')}
return{seg,clock,ruler,cup,scale,picG,pie,split,groups,circ,circles}})();
/* 3학년 분수: 약분을 배우기 전이라 나눈 그대로의 분수를 정답으로 (기약분수 요구 안 함) */
const F3=(q,n,d,why,word,mixed=false)=>Object.assign(Fq(q,n,d,why,word,mixed),{ans:[n,d],ex:1});
/* 정답 표시: 3학년(F3)은 나눈 그대로, 그 밖은 기약분수 */
const fAns=p=>{const[n,d]=p.ans;if(!p.ex)return F(n,d);return p.mixed&&n>d&&n%d?mix(Math.floor(n/d),n%d,d):fr(n,d)};
const two=n=>String(n).padStart(2,'0');
const tm=(h,m,s)=>`${h}시 ${m}분`+(s!==undefined?` ${s}초`:'');

UNITS.push(
 {id:'U37',no:'01',t:'덧셈과 뺄셈',need:[],sem:'3-1'},
 {id:'U38',no:'02',t:'평면도형',need:[],sem:'3-1'},
 {id:'U39',no:'03',t:'나눗셈',need:[],sem:'3-1'});

/* 받아올림·받아내림 조건에 맞는 세 자리 수 */
const add3=k=>{let a,b,c;do{a=R(100,899);b=R(100,999-0);c=[a%10+b%10>=10,(Math.floor(a/10)%10+Math.floor(b/10)%10+(a%10+b%10>=10?1:0))>=10,a+b>=1000].filter(Boolean).length}while(a+b>1999||(k===0?c:k===1?c!==1||a+b>=1000:c<2));return[a,b]};
const sub3=k=>{let a,b,c;do{a=R(200,999);b=R(100,a-1);const o=a%10<b%10,t=(Math.floor(a/10)%10-(o?1:0))<Math.floor(b/10)%10;c=[o,t].filter(Boolean).length}while(k===0?c:k===1?c!==1:c!==2);return[a,b]};

ST.push(
/* ---------- U37 (3-1) 덧셈과 뺄셈 ---------- */
{id:'ad1',u:'U37',c:'2차시',t:'세 자리 수의 덧셈 (1) 받아올림 없음',slides:[1,2,3,4,5].map(n=>`media/ad1/${n}.webp`),
 card:`<p>같은 자리 숫자끼리 더해요.</p><table class="tb"><tr><th></th><th>백</th><th>십</th><th>일</th></tr><tr><td></td><td>3</td><td>2</td><td>5</td></tr><tr><td>+</td><td>2</td><td>4</td><td>3</td></tr><tr><td></td><td><b>5</b></td><td><b>6</b></td><td><b>8</b></td></tr></table><p>325 + 243 = <span class="hl">568</span></p>`,
 star:'일의 자리부터 차례로! 같은 자리끼리 줄을 맞춰 써요.',
 model:'세 자리 수의 덧셈은 일의 자리, 십의 자리, 백의 자리 순서로 같은 자리 숫자끼리 더해요. 325+243은 일의 자리 5+3=8, 십의 자리 2+4=6, 백의 자리 3+2=5라서 568이에요.',
 rub:[[/(같은자리|자리끼리|자리숫자)/,'어떤 숫자끼리 더하나요?'],[/(일의자리)/,'어느 자리부터 더하나요?'],DIG],
 g:[()=>{const[a,b]=add3(0);return N(`${a} + ${b}를 계산하세요.`,a+b,`같은 자리끼리 더하면 ${a+b}`)},
  ()=>{const[a,b]=add3(0);return N(`${a} + ${b}에서 십의 자리 숫자끼리 더한 값은?`,Math.floor(a/10)%10+Math.floor(b/10)%10,`${Math.floor(a/10)%10} + ${Math.floor(b/10)%10}`)},
  ()=>{const[a,b]=add3(0);return N(`줄넘기를 어제 ${a}번, 오늘 ${b}번 했어요. 모두 몇 번 했을까요?`,a+b,`${a} + ${b} = ${a+b}(번)`,true)},
  ()=>{const[a,b]=add3(0);return M(`${a} + ${b}의 값은?`,[a+b,a+b+100,a+b+10],'같은 자리끼리 더해요.')}]},
{id:'ad2',u:'U37',c:'3차시',t:'세 자리 수의 덧셈 (2) 받아올림 한 번',slides:[1,2,3,4,5].map(n=>`media/ad2/${n}.webp`),
 card:`<p>같은 자리 숫자끼리 더한 값이 <span class="hl">10이거나 10보다 크면</span> 바로 윗자리로 1을 받아올림해요.</p><p>247 + 135: 일의 자리 7 + 5 = 12 → 2를 쓰고 십의 자리로 <b>1</b> 받아올림 → 4 + 3 + 1 = 8 → 2 + 1 = 3</p><p>247 + 135 = <b>382</b></p>`,
 star:'받아올림한 1을 윗자리에 작게 써 두고 꼭 더해요!',
 model:'같은 자리 숫자끼리 더해서 10이 넘으면 10을 윗자리의 1로 받아올림해요. 247+135는 일의 자리 7+5=12라서 2를 쓰고 1을 십의 자리로 올려 4+3+1=8, 백의 자리 2+1=3이라 382예요.',
 rub:[[/(받아올림|올려|올림)/,'더한 값이 10보다 크면 어떻게 하나요?'],[/(10)/,'언제 받아올림을 하나요?'],DIG],
 g:[()=>{const[a,b]=add3(1);return N(`${a} + ${b}를 계산하세요.`,a+b,`받아올림에 주의 → ${a+b}`)},
  ()=>{const[a,b]=add3(1);return N(`${a} + ${b}를 계산하세요.`,a+b,`${a+b}`)},
  ()=>{const[a,b]=add3(1);return N(`도서관에 동화책이 ${a}권, 위인전이 ${b}권 있어요. 모두 몇 권일까요?`,a+b,`${a} + ${b} = ${a+b}(권)`,true)},
  ()=>{let a,b;do{[a,b]=add3(1)}while(a%10+b%10<10);return M(`${a} + ${b}에서 일의 자리를 더하면 ${a%10+b%10}이에요. 어떻게 해야 할까요?`,[`${(a+b)%10}을 쓰고 십의 자리로 1을 받아올림한다`,`${a%10+b%10}을 그대로 쓴다`,`1을 버린다`],'10이 넘으면 윗자리로 1을 받아올림해요.')}]},
{id:'ad3',u:'U37',c:'4차시',t:'세 자리 수의 덧셈 (3) 받아올림 여러 번',slides:[1,2,3,4,5].map(n=>`media/ad3/${n}.webp`),
 card:`<p>여러 자리에서 받아올림이 있어도 일의 자리부터 차례로 계산해요.</p><p>586 + 657: 6 + 7 = 13 (1 올림) → 8 + 5 + 1 = 14 (1 올림) → 5 + 6 + 1 = 12</p><p>586 + 657 = <b>1243</b> (천의 자리까지 생겨요)</p>`,
 star:'백의 자리에서도 받아올림이 생기면 천의 자리에 1을 써요.',
 model:'받아올림이 여러 번 있을 때도 일의 자리부터 더하면서 10이 넘을 때마다 윗자리로 1을 올려요. 586+657은 일의 자리 13, 십의 자리 14, 백의 자리 12라서 천의 자리에 1이 생겨 1243이에요.',
 rub:[[/(받아올림|올림|올려)/,'10이 넘을 때마다 어떻게 하나요?'],[/(차례|일의자리부터)/,'어떤 순서로 계산하나요?'],DIG],
 g:[()=>{const[a,b]=add3(2);return N(`${a} + ${b}를 계산하세요.`,a+b,`${a+b}`)},
  ()=>{const[a,b]=add3(2);return N(`${a} + ${b}를 계산하세요.`,a+b,`${a+b}`)},
  ()=>{const[a,b]=add3(2);return N(`과수원에서 사과를 ${a}개, 배를 ${b}개 땄어요. 모두 몇 개일까요?`,a+b,`${a} + ${b} = ${a+b}(개)`,true)},
  ()=>{let a,b;do{[a,b]=add3(2)}while(a+b<1000);return M(`${a} + ${b}의 계산 결과는 몇 자리 수일까요?`,['네 자리 수','세 자리 수','두 자리 수'],`${a+b} → 네 자리 수`)}]},
{id:'ad4',u:'U37',c:'5차시',t:'세 자리 수의 뺄셈 (1) 받아내림 없음',slides:[1,2,3,4,5].map(n=>`media/ad4/${n}.webp`),
 card:`<p>같은 자리 숫자끼리 빼요.</p><p>687 − 352: 일 7 − 2 = 5, 십 8 − 5 = 3, 백 6 − 3 = 3</p><p>687 − 352 = <span class="hl">335</span></p>`,
 star:'큰 수에서 작은 수를! 같은 자리끼리 맞춰 빼요.',
 model:'세 자리 수의 뺄셈은 같은 자리 숫자끼리 일의 자리부터 빼요. 687-352는 일의 자리 7-2=5, 십의 자리 8-5=3, 백의 자리 6-3=3이라서 335예요.',
 rub:[[/(같은자리|자리끼리)/,'어떤 숫자끼리 빼나요?'],[/(일의자리)/,'어느 자리부터 빼나요?'],DIG],
 g:[()=>{const[a,b]=sub3(0);return N(`${a} − ${b}를 계산하세요.`,a-b,`같은 자리끼리 빼면 ${a-b}`)},
  ()=>{const[a,b]=sub3(0);return N(`색종이 ${a}장 중 ${b}장을 썼어요. 남은 색종이는 몇 장일까요?`,a-b,`${a} − ${b} = ${a-b}(장)`,true)},
  ()=>{const[a,b]=sub3(0);return M(`${a} − ${b}의 값은?`,[a-b,a-b+100,a-b-10<0?a-b+10:a-b-10],'같은 자리끼리 빼요.')},
  ()=>{const[a,b]=sub3(0);return N(`□ + ${b} = ${a}일 때 □는?`,a-b,`□ = ${a} − ${b} = ${a-b}`)}]},
{id:'ad5',u:'U37',c:'6차시',t:'세 자리 수의 뺄셈 (2) 받아내림 한 번',slides:[1,2,3,4,5].map(n=>`media/ad5/${n}.webp`),
 card:`<p>같은 자리끼리 뺄 수 없으면 <span class="hl">바로 윗자리에서 10을 받아내림</span>해요.</p><p>452 − 127: 일 2 − 7 ✗ → 십에서 10을 받아 12 − 7 = 5, 십 4 − 1(받아내림) − 2 = 2, 백 4 − 1 = 3</p><p>452 − 127 = <b>325</b></p>`,
 star:'받아내림하면 윗자리 숫자가 1 작아져요. 그걸 잊지 마세요!',
 model:'같은 자리끼리 뺄 수 없으면 바로 윗자리에서 10을 받아내림해요. 452-127은 일의 자리 2에서 7을 뺄 수 없어서 십의 자리에서 10을 받아내림해 12-7=5예요. 십의 자리는 4가 1 작아진 3이 되어 3-2=1, 백의 자리 4-1=3이라서 325예요.',
 rub:[[/(받아내림|빌려|가져)/,'같은 자리끼리 뺄 수 없으면 어떻게 하나요?'],[/(1작|작아|줄어)/,'받아내림한 윗자리 숫자는 어떻게 되나요?'],DIG],
 g:[()=>{const[a,b]=sub3(1);return N(`${a} − ${b}를 계산하세요.`,a-b,`받아내림에 주의 → ${a-b}`)},
  ()=>{const[a,b]=sub3(1);return N(`${a} − ${b}를 계산하세요.`,a-b,`${a-b}`)},
  ()=>{const[a,b]=sub3(1);return N(`학교 학생 ${a}명 중 ${b}명이 운동장에 있어요. 운동장에 없는 학생은 몇 명일까요?`,a-b,`${a} − ${b} = ${a-b}(명)`,true)},
  ()=>{let a,b;do{[a,b]=sub3(1)}while(a%10>=b%10);return M(`${a} − ${b}에서 일의 자리 ${a%10}에서 ${b%10}을(를) 뺄 수 없어요. 어떻게 할까요?`,['십의 자리에서 10을 받아내림한다',`${b%10} − ${a%10}을 한다`,'0이라고 쓴다'],'윗자리에서 10을 받아내림해요.')}]},
{id:'ad6',u:'U37',c:'7차시',t:'세 자리 수의 뺄셈 (3) 받아내림 두 번',slides:[1,2,3,4,5].map(n=>`media/ad6/${n}.webp`),
 card:`<p>받아내림이 두 번 있으면 십의 자리와 백의 자리에서 차례로 받아내림해요.</p><p>503 − 268: 일 3 − 8 ✗ → 십이 0이라 백에서 받아내림 → 십은 10 → 일로 10을 주고 9</p><p>13 − 8 = 5, 9 − 6 = 3, 4 − 2 = 2 → <b>235</b></p>`,
 star:'십의 자리가 0이면 백의 자리에서 먼저 받아내림해요. (500 → 4백 9십 10)',
 model:'받아내림이 두 번 있으면 일의 자리부터 뺄 수 없을 때마다 윗자리에서 10을 받아내림해요. 503-268은 십의 자리가 0이라 백에서 받아내림해서 백은 4, 십은 9, 일은 13이 돼요. 13-8=5, 9-6=3, 4-2=2라서 235예요.',
 rub:[[/(받아내림)/,'뺄 수 없을 때 어떻게 하나요?'],[/(0|두번|백의자리)/,'십의 자리가 0이면 어떻게 하나요?'],DIG],
 g:[()=>{const[a,b]=sub3(2);return N(`${a} − ${b}를 계산하세요.`,a-b,`${a-b}`)},
  ()=>{const[a,b]=sub3(2);return M(`${a} − ${b}의 값은?`,[a-b,a-b+10,a-b+100],'받아내림을 두 번 해요.')},
  ()=>{const[a,b]=sub3(2);return N(`${a} m 중 ${b} m를 걸었어요. 남은 거리는 몇 m일까요?`,a-b,`${a} − ${b} = ${a-b}(m)`,true)},
  ()=>{const h=R(3,9);return M(`${h}00 − 1을 계산하는 과정에서 ${h}00을(를) 받아내림하여 나타낸 것은?`,[`백 ${h-1}, 십 9, 일 10`,`백 ${h}, 십 0, 일 10`,`백 ${h-1}, 십 10, 일 0`],`${h}00 = ${h-1}00 + 90 + 10`)}]},

/* ---------- U38 (3-1) 평면도형 ---------- */
{id:'pf1',u:'U38',c:'2-3차시',t:'선분, 반직선, 직선',slides:[1,2,3,4,5].map(n=>`media/pf1/${n}.webp`),
 card:`${G3.seg('seg',{cap:'선분 ㄱㄴ: 두 점을 곧게 이은 선'})}${G3.seg('ray',{cap:'반직선 ㄱㄴ: 한 점에서 한쪽으로 끝없이'})}${G3.seg('line',{cap:'직선 ㄱㄴ: 양쪽으로 끝없이'})}<p class="muted">반직선은 시작하는 점을 먼저 읽어요. 반직선 ㄱㄴ ≠ 반직선 ㄴㄱ</p>`,
 star:'끝이 있는지 없는지 보세요! 양쪽 끝 = 선분, 한쪽 끝 = 반직선, 끝 없음 = 직선',
 model:'두 점을 곧게 이은 선을 선분, 한 점에서 시작해 한쪽으로 끝없이 늘인 곧은 선을 반직선, 양쪽으로 끝없이 늘인 곧은 선을 직선이라고 해요. 반직선은 시작점을 먼저 읽어서 반직선 ㄱㄴ과 반직선 ㄴㄱ은 달라요. 선분은 끝이 2개예요.',
 rub:[[/선분/,'두 점을 곧게 이은 선을 무엇이라고 하나요?'],[/반직선/,'한쪽으로만 끝없이 늘인 선은?'],[/직선/,'양쪽으로 끝없이 늘인 선은?'],DIG],
 g:[()=>{const k=pick(['seg','ray','line']),o=['선분','반직선','직선'],i=['seg','ray','line'].indexOf(k);return M(`그림의 곧은 선의 이름은?${G3.seg(k)}`,[o[i],...o.filter((_,j)=>j!==i)],`${o[i]} ㄱㄴ`)},
  ()=>M('한 점에서 시작하여 한쪽으로 끝없이 늘인 곧은 선은?',['반직선','선분','직선'],'한쪽으로만 끝없이 → 반직선'),
  ()=>{const n=R(3,6);return N(`점 ${n}개 중 두 점을 이어 그을 수 있는 선분은 몇 개일까요? (세 점이 한 직선 위에 있지 않아요)`,n*(n-1)/2,`${n} × ${n-1} ÷ 2 = ${n*(n-1)/2}(개)`)},
  ()=>M('반직선 ㄱㄴ에서 시작하는 점은?',['점 ㄱ','점 ㄴ','둘 다 아니다'],'반직선은 시작하는 점을 먼저 읽어요.')]},
{id:'pf2',u:'U38',c:'4차시',t:'각',slides:[1,2,3,4,5].map(n=>`media/pf2/${n}.webp`),
 card:`<p>한 점에서 그은 <span class="hl">두 반직선으로 이루어진 도형</span>을 <b>각</b>이라고 해요.</p>${G4.ang(55,{lab:'',cap:'각 ㄱㄴㄷ (꼭짓점 ㄴ)'})}<p>두 반직선이 만나는 점 = <b>꼭짓점</b>, 두 반직선 = <b>변</b></p><p class="muted">각을 읽을 때는 꼭짓점을 가운데에 읽어요: 각 ㄱㄴㄷ 또는 각 ㄷㄴㄱ</p>`,
 star:'각은 꼭짓점 1개, 변 2개! 곧은 선이어야 해요(굽은 선 ✗).',
 model:'각은 한 점에서 그은 두 반직선으로 이루어진 도형이에요. 두 반직선이 만나는 점이 꼭짓점이고 두 반직선이 변이에요. 꼭짓점이 ㄴ이면 각 ㄱㄴㄷ처럼 꼭짓점을 가운데에 읽어요. 각에는 꼭짓점이 1개, 변이 2개 있어요.',
 rub:[[/(반직선)/,'각은 무엇으로 이루어진 도형인가요?'],[/(꼭짓점)/,'두 반직선이 만나는 점은?'],[/(변)/,'각을 이루는 두 반직선을 무엇이라고 하나요?'],DIG],
 g:[()=>N(`각의 변은 몇 개일까요?${G4.ang(R(3,14)*10,{lab:''})}`,2,'각은 두 반직선(변)으로 이루어져요.'),
  ()=>M('각 ㄱㄴㄷ의 꼭짓점은?',['점 ㄴ','점 ㄱ','점 ㄷ'],'가운데 글자가 꼭짓점이에요.'),
  ()=>{const[nm,n]=pick([['삼각형',3],['사각형',4],['오각형',5]]);return N(`${nm}에는 각이 몇 개 있을까요?`,n,`${nm}의 각 ${n}개`)},
  ()=>M('각이 아닌 것은?',['굽은 선이 만나 이루어진 도형','두 반직선이 한 점에서 만난 도형','삼각형의 한 꼭짓점 부분'],'각은 곧은 두 반직선으로 이루어져요.')]},
{id:'pf3',u:'U38',c:'5차시',t:'직각',slides:[1,2,3,4,5].map(n=>`media/pf3/${n}.webp`),
 card:`<p>종이를 반듯하게 두 번 접었을 때 생기는 각을 <b>직각</b>이라고 해요.</p>${G4.ang(90,{lab:'',cap:'직각은 ⌐ 표시로 나타내요'})}<p>삼각자의 직각 부분을 대어 보면 직각인지 알 수 있어요.</p>`,
 star:'직각 표시(ㄴ 모양)를 기억해요! 삼각자로 확인.',
 model:'종이를 반듯하게 두 번 접어 생기는 각을 직각이라고 해요. 직각인지 알아보려면 삼각자의 직각 부분을 꼭짓점과 한 변에 맞춰 다른 변이 꼭 맞는지 봐요. 직사각형에는 직각이 4개 있어요.',
 rub:[[/(직각)/,'반듯하게 두 번 접었을 때 생기는 각을 무엇이라고 하나요?'],[/(삼각자|대어|맞춰)/,'직각인지 어떻게 확인하나요?'],DIG],
 g:[()=>{const a=pick([90,R(3,8)*10,R(10,15)*10]);return M(`이 각은 직각일까요?${G4.ang(a,{lab:''})}`,[a===90?'직각이다':'직각이 아니다',a===90?'직각이 아니다':'직각이다'],a===90?'삼각자의 직각과 꼭 맞아요.':'삼각자의 직각보다 '+(a<90?'좁아요.':'넓어요.'))},
  ()=>{const[nm,n,k]=pick([['직사각형',4,'rect'],['정사각형',4,'squ']]);return N(`${nm}에서 직각은 몇 개일까요?${G4.quad(G4.QUAD[k]())}`,n,'네 각이 모두 직각이에요.')},
  ()=>{const h=pick([3,9]);return M(`시계가 ${h}시를 가리킬 때 긴바늘과 짧은바늘이 이루는 각은?${G3.clock(h,0)}`,['직각','직각보다 작은 각','직각보다 큰 각'],`${h}시 → 직각`)},
  ()=>N(`직각삼각형에서 직각은 몇 개일까요?${G4.tri(90,40,{lab:['','','']})}`,1,'직각삼각형에는 직각이 1개 있어요.')]},
{id:'pf4',u:'U38',c:'6차시',t:'직각삼각형',slides:[1,2,3,4,5].map(n=>`media/pf4/${n}.webp`),
 card:`<p>한 각이 <span class="hl">직각</span>인 삼각형을 <b>직각삼각형</b>이라고 해요.</p>${G4.tri(90,35,{lab:['⌐','',''],cap:'직각삼각형'})}<p class="muted">삼각형에 직각은 1개만 있을 수 있어요.</p>`,
 star:'직각삼각형 = 삼각형 + 직각 1개',
 model:'한 각이 직각인 삼각형을 직각삼각형이라고 해요. 삼각형에는 직각이 1개만 있을 수 있어요. 직사각형 모양 종이를 대각선으로 자르면 직각삼각형이 2개 생겨요.',
 rub:[[/(직각)/,'직각삼각형은 어떤 각이 있는 삼각형인가요?'],[/(한각|1개|하나)/,'직각은 몇 개 있나요?'],DIG],
 g:[()=>{const r=pick([true,false]);const A=r?90:R(5,8)*10,B=r?R(3,6)*10:R(3,6)*10;return M(`이 삼각형은 직각삼각형일까요?${G4.tri(A,B,{lab:['','','']})}`,[r||180-A-B===90?'그렇다':'아니다',r||180-A-B===90?'아니다':'그렇다'],r?'한 각이 직각이에요.':'직각인 각이 없어요.')},
  ()=>N('직사각형 모양 종이를 한 대각선을 따라 자르면 직각삼각형이 몇 개 생길까요?',2,'직각삼각형 2개가 생겨요.'),
  ()=>M('직각삼각형에 대한 설명으로 옳은 것은?',['한 각이 직각이다','세 각이 모두 직각이다','직각이 없다'],'직각은 1개예요.'),
  ()=>{const k=R(2,4);return N(`정사각형 모양 종이를 두 대각선을 따라 모두 자르면 직각삼각형이 몇 개 생길까요?`,4,'두 대각선으로 자르면 4개')}]},
{id:'pf5',u:'U38',c:'7차시',t:'직사각형',slides:[1,2,3,4,5].map(n=>`media/pf5/${n}.webp`),
 card:`<p>네 각이 모두 <span class="hl">직각</span>인 사각형을 <b>직사각형</b>이라고 해요.</p>${G4.quad(G4.QUAD.rect(),{side:['8 cm','5 cm','8 cm','5 cm'],cap:'직사각형: 마주 보는 두 변의 길이가 같아요'})}`,
 star:'네 각이 모두 직각! 마주 보는 변의 길이는 같아요.',
 model:'직사각형은 네 각이 모두 직각인 사각형이에요. 마주 보는 두 변의 길이가 같아서 가로가 8 cm, 세로가 5 cm면 네 변의 길이의 합은 8+5+8+5=26 cm예요.',
 rub:[[/(네각|직각)/,'직사각형은 어떤 사각형인가요?'],[/(마주보는|같)/,'직사각형의 변에는 어떤 성질이 있나요?'],DIG],
 g:[()=>{const a=R(3,12),b=R(2,9);return N(`가로 ${a} cm, 세로 ${b} cm인 직사각형의 네 변의 길이의 합은?${G4.quad(G4.QUAD.rect(),{side:[a+' cm',b+' cm','','']})}`,2*(a+b),`${a} + ${b} + ${a} + ${b} = ${2*(a+b)}(cm)`)},
  ()=>N('직사각형에서 직각은 몇 개일까요?',4,'네 각이 모두 직각이에요.'),
  ()=>{const a=R(3,9),b=R(2,8);return N(`네 변의 길이의 합이 ${2*(a+b)} cm이고 가로가 ${a} cm인 직사각형의 세로는?`,b,`${2*(a+b)} ÷ 2 − ${a} = ${b}(cm)`)},
  ()=>M('직사각형이 아닌 것은?',[`평행사변형(직각 없음)`,'정사각형','네 각이 모두 직각인 사각형'],'네 각이 모두 직각이어야 해요.')]},
{id:'pf6',u:'U38',c:'8차시',t:'정사각형',slides:[1,2,3,4,5].map(n=>`media/pf6/${n}.webp`),
 card:`<p>네 각이 모두 직각이고 <span class="hl">네 변의 길이가 모두 같은</span> 사각형을 <b>정사각형</b>이라고 해요.</p>${G4.quad(G4.QUAD.squ(),{side:['6 cm','6 cm','6 cm','6 cm']})}<p>정사각형은 네 각이 모두 직각이니까 <b>직사각형</b>이라고도 할 수 있어요.</p>`,
 star:'정사각형 → 직사각형 (O), 직사각형 → 정사각형 (항상은 아님)',
 model:'정사각형은 네 각이 모두 직각이고 네 변의 길이가 모두 같은 사각형이에요. 네 각이 직각이라 직사각형이라고도 할 수 있어요. 한 변이 6 cm면 네 변의 길이의 합은 24 cm예요.',
 rub:[[/(네변.{0,8}같)/,'정사각형의 변은 어떤가요?'],[/(직사각형)/,'정사각형을 다른 이름으로 부를 수 있나요?'],DIG],
 g:[()=>{const a=R(2,15);return N(`한 변이 ${a} cm인 정사각형의 네 변의 길이의 합은?`,4*a,`${a} × 4 = ${4*a}(cm)`)},
  ()=>{const a=R(2,12);return N(`네 변의 길이의 합이 ${4*a} cm인 정사각형의 한 변은?`,a,`${4*a} ÷ 4 = ${a}(cm)`)},
  ()=>M('정사각형에 대한 설명으로 옳은 것은?',['직사각형이라고 할 수 있다','네 변의 길이가 모두 다르다','직각이 2개이다'],'네 각이 직각이라 직사각형이에요.'),
  ()=>{const a=R(4,9),b=a+R(1,4);return M(`가로 ${b} cm, 세로 ${a} cm인 직사각형은 정사각형일까요?`,['아니다','그렇다'],'네 변의 길이가 같지 않아요.')}]},

/* ---------- U39 (3-1) 나눗셈 ---------- */
{id:'dv1',u:'U39',c:'2차시',t:'똑같이 나누기 (1) 몇 명에게',slides:[1,2,3,4,5].map(n=>`media/dv1/${n}.webp`),
 card:`<p>사탕 12개를 3명에게 <span class="hl">똑같이 나누면</span> 한 명에게 4개씩이에요.</p>${G3.groups(12,4,{cap:'12 ÷ 3 = 4'})}<p>12 ÷ 3 = 4 → 읽기: 12 나누기 3은 4와 같습니다. 4는 12를 3으로 나눈 <b>몫</b></p>`,
 star:'(전체) ÷ (사람 수) = (한 사람이 받는 수)',
 model:'나눗셈은 전체를 똑같이 나누는 거예요. 사탕 12개를 3명에게 똑같이 나누면 한 명에게 4개씩이라서 12÷3=4로 나타내요. 이때 4를 12를 3으로 나눈 몫이라고 해요.',
 rub:[[/(똑같이)/,'나눗셈은 어떻게 나누는 건가요?'],[/(몫)/,'나눗셈의 결과를 무엇이라고 하나요?'],DIG],
 g:[()=>{const n=R(2,6),q=R(2,6);return N(`구슬 ${n*q}개를 ${n}명에게 똑같이 나누어 주면 한 명은 몇 개를 받을까요?${G3.groups(n*q,q)}`,q,`${n*q} ÷ ${n} = ${q}(개)`,true)},
  ()=>{const n=R(2,9),q=R(2,9);return N(`${n*q} ÷ ${n}의 몫은?`,q,`${n} × ${q} = ${n*q}`)},
  ()=>{const n=R(2,5),q=R(2,5);return M(`${n*q} ÷ ${n} = ${q}을 바르게 읽은 것은?`,[`${n*q} 나누기 ${n}은 ${q}와 같습니다`,`${n} 나누기 ${n*q}은 ${q}와 같습니다`,`${n*q} 곱하기 ${n}은 ${q}와 같습니다`],'나누어지는 수를 먼저 읽어요.')},
  ()=>{const n=R(2,6),q=R(3,8);return N(`쿠키 ${n*q}개를 접시 ${n}개에 똑같이 나누어 담으면 한 접시에 몇 개일까요?`,q,`${n*q} ÷ ${n} = ${q}(개)`,true)}]},
{id:'dv2',u:'U39',c:'3차시',t:'똑같이 나누기 (2) 몇 개씩',slides:[1,2,3,4,5].map(n=>`media/dv2/${n}.webp`),
 card:`<p>사탕 12개를 <span class="hl">4개씩</span> 덜어 내면 3번 덜어 낼 수 있어요.</p>${G3.groups(12,4,{cap:'12 − 4 − 4 − 4 = 0 → 3번'})}<p>12 ÷ 4 = <b>3</b> (몇 묶음인지 구하기)</p>`,
 star:'몇 개씩 묶으면 몇 묶음? → 뺄셈을 몇 번 하는지 세요!',
 model:'전체를 몇 개씩 덜어 내는 것도 나눗셈이에요. 사탕 12개를 4개씩 덜어 내면 12-4-4-4=0으로 3번 덜어 낼 수 있어서 12÷4=3이에요. 묶음의 수가 몫이에요.',
 rub:[[/(씩|묶)/,'몇 개씩 덜어 내는 것도 나눗셈인가요?'],[/(빼|덜어|뺄셈)/,'뺄셈으로 어떻게 나타낼 수 있나요?'],DIG],
 g:[()=>{const p=R(2,6),q=R(2,6);return N(`연필 ${p*q}자루를 ${p}자루씩 묶으면 몇 묶음이 될까요?${G3.groups(p*q,p)}`,q,`${p*q} ÷ ${p} = ${q}(묶음)`)},
  ()=>{const p=R(2,6),q=R(2,5);return N(`${p*q}에서 ${p}씩 몇 번 빼면 0이 될까요?`,q,`${p*q} ÷ ${p} = ${q}(번)`)},
  ()=>{const p=R(2,5),q=R(2,5);return M(`${p*q} − ${Array(q).fill(p).join(' − ')} = 0을 나눗셈식으로 나타내면?`,[`${p*q} ÷ ${p} = ${q}`,`${p*q} ÷ ${q} = ${q}`,`${p} ÷ ${q} = ${p*q}`].filter((v,i,a)=>a.indexOf(v)===i),`${p}씩 ${q}번 → ${p*q} ÷ ${p} = ${q}`)},
  ()=>{const p=R(3,8),q=R(2,7);return N(`색종이 ${p*q}장을 한 사람에게 ${p}장씩 주면 몇 명에게 줄 수 있을까요?`,q,`${p*q} ÷ ${p} = ${q}(명)`,true)}]},
{id:'dv3',u:'U39',c:'4차시',t:'곱셈과 나눗셈의 관계',slides:[1,2,3,4,5].map(n=>`media/dv3/${n}.webp`),
 card:`${DG.dots(3,4)}<p>곱셈식 3 × 4 = 12 하나로 나눗셈식 2개를 만들 수 있어요.</p><p>12 ÷ 3 = 4 · 12 ÷ 4 = 3</p><p><span class="hl">나눗셈은 곱셈을 거꾸로 한 것</span>이에요.</p>`,
 star:'곱셈식 1개 ↔ 나눗셈식 2개',
 model:'곱셈과 나눗셈은 서로 거꾸로인 관계예요. 3×4=12라는 곱셈식으로 12÷3=4와 12÷4=3 두 나눗셈식을 만들 수 있어요. 바둑돌 12개를 3줄로 놓으면 한 줄에 4개예요.',
 rub:[[/(곱셈)/,'나눗셈은 어떤 계산과 관계가 있나요?'],[/(2개|두개|두가지|거꾸로)/,'곱셈식 하나로 나눗셈식을 몇 개 만들 수 있나요?'],DIG],
 g:[()=>{const a=R(2,9),b=R(2,9);return N(`${a} × ${b} = ${a*b}을 보고 ${a*b} ÷ ${a} = □의 □는?`,b,`${a} × ${b} = ${a*b} → ${a*b} ÷ ${a} = ${b}`)},
  ()=>{let a,b;do{a=R(2,9);b=R(2,9)}while(a===b);return M(`${a} × ${b} = ${a*b}로 만들 수 있는 나눗셈식은?`,[`${a*b} ÷ ${b} = ${a}`,`${a*b} ÷ ${a} = ${a}`,`${a} ÷ ${b} = ${a*b}`],`${a*b} ÷ ${a} = ${b}, ${a*b} ÷ ${b} = ${a}`)},
  ()=>{const r=R(2,5),c=R(2,6);return N(`바둑돌 ${r*c}개를 한 줄에 ${c}개씩 놓았어요. 몇 줄일까요?${DG.dots(r,c)}`,r,`${r*c} ÷ ${c} = ${r}(줄)`)},
  ()=>{const a=R(2,9),b=R(2,9);return N(`□ ÷ ${a} = ${b}일 때 □는?`,a*b,`□ = ${a} × ${b} = ${a*b}`)}]},
{id:'dv4',u:'U39',c:'5차시',t:'나눗셈의 몫을 곱셈식으로 구하기',slides:[1,2,3,4,5].map(n=>`media/dv4/${n}.webp`),
 card:`<p>24 ÷ 6 = □ → 6 × □ = 24를 생각해요.</p><p>6 × <b>4</b> = 24 → 24 ÷ 6 = <span class="hl">4</span></p>`,
 star:'나누는 수 × □ = 나누어지는 수 에서 □를 찾아요.',
 model:'나눗셈의 몫은 곱셈식으로 구할 수 있어요. 24÷6의 몫은 나누는 수 6에 어떤 수를 곱해야 24가 되는지 생각하면 돼요. 6×4=24이니까 몫은 4예요.',
 rub:[[/(곱셈|곱해|×)/,'몫을 어떻게 구하나요?'],[/(나누는수)/,'무엇에 어떤 수를 곱하나요?'],DIG],
 g:[()=>{const a=R(2,9),b=R(2,9);return N(`${a*b} ÷ ${a}의 몫을 곱셈식 ${a} × □ = ${a*b}로 구하세요. □는?`,b,`${a} × ${b} = ${a*b}`)},
  ()=>{const a=R(2,9),b=R(2,9);return M(`${a*b} ÷ ${a}의 몫을 구할 때 생각할 곱셈식은?`,[`${a} × □ = ${a*b}`,`${a*b} × □ = ${a}`,`□ × □ = ${a*b}`],`나누는 수 × 몫 = 나누어지는 수`)},
  ()=>{const a=R(3,9),b=R(2,9);return N(`${a*b} ÷ ${a}를 계산하세요.`,b,`${a} × ${b} = ${a*b}`)},
  ()=>{const a=R(2,9),b=R(2,9);return N(`꽃 ${a*b}송이를 꽃병 ${a}개에 똑같이 꽂으면 한 꽃병에 몇 송이일까요?`,b,`${a} × ${b} = ${a*b} → ${b}송이`,true)}]},
{id:'dv5',u:'U39',c:'6차시',t:'나눗셈의 몫을 곱셈구구로 구하기',slides:[1,2,3,4,5].map(n=>`media/dv5/${n}.webp`),
 card:`<p>42 ÷ 7 = □: <span class="hl">7단 곱셈구구</span>에서 곱이 42인 것을 찾아요.</p><p>7 × 1 = 7, 7 × 2 = 14, …, 7 × <b>6</b> = 42 → 몫 <b>6</b></p>`,
 star:'나누는 수의 단 곱셈구구를 외워 보며 나누어지는 수를 찾아요.',
 model:'나눗셈의 몫은 나누는 수의 단 곱셈구구를 이용해 구할 수 있어요. 42÷7은 7단에서 곱이 42인 것을 찾으면 7×6=42라서 몫이 6이에요.',
 rub:[[/(곱셈구구|단)/,'몫을 무엇으로 찾나요?'],[/(곱이|찾)/,'곱셈구구에서 무엇을 찾나요?'],DIG],
 g:[()=>{const a=R(2,9),b=R(2,9);return N(`${a*b} ÷ ${a}를 ${a}단 곱셈구구로 구하세요.`,b,`${a} × ${b} = ${a*b}`)},
  ()=>{const a=R(6,9),b=R(6,9);return N(`${a*b} ÷ ${b}는?`,a,`${b} × ${a} = ${a*b}`)},
  ()=>{const a=R(2,9),b=R(2,9);return M(`${a*b} ÷ ${a}의 몫을 구하려면 몇 단 곱셈구구를 이용할까요?`,[`${a}단`,`${a===9?8:a+1}단`,`${a===2?3:a-1}단`].filter((v,i,arr)=>arr.indexOf(v)===i),'나누는 수의 단을 이용해요.')},
  ()=>{const a=R(3,9),b=R(3,9);return N(`초콜릿 ${a*b}개를 한 상자에 ${a}개씩 담으면 몇 상자가 될까요?`,b,`${a} × ${b} = ${a*b} → ${b}상자`,true)}]}
);
ST.forEach(s=>SID[s.id]=s);UNITS.forEach(u=>UID[u.id]=u);
