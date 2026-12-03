/* 계열 종합 시험과 학기 종합 시험 (학생 앱·대시보드 공용) */
const EXAMS=[
 {id:'X51N',sem:'5-1',kind:'계열',t:'수와 연산 종합 시험',units:['U1','U2','U4','U5'],n:10},
 {id:'X51',sem:'5-1',kind:'학기',t:'1학기 종합 시험',units:['U1','U2','U3','U4','U5','U6'],n:20},
 {id:'X52N',sem:'5-2',kind:'계열',t:'수와 연산 종합 시험',units:['U7','U8','U10'],n:10},
 {id:'X52G',sem:'5-2',kind:'계열',t:'도형 종합 시험',units:['U9','U11'],n:10},
 {id:'X52',sem:'5-2',kind:'학기',t:'2학기 종합 시험',units:['U7','U8','U9','U10','U11','U12'],n:20}];
const XID={};EXAMS.forEach(x=>{x.pass=Math.ceil(x.n*.8);XID[x.id]=x});
const examsOf=sem=>EXAMS.filter(x=>x.sem===sem);
/* 단원마다 고르게 나누고, 단원 안에서는 차시를 고르게 섞어 n문제 */
function makeExam(xid){const x=XID[xid],us=x.units,base=Math.floor(x.n/us.length);const cnt={};us.forEach(u=>cnt[u]=base);shuffle(us).slice(0,x.n-base*us.length).forEach(u=>cnt[u]++);
 const out=[],seen=new Set();
 for(const u of us){const st=shuffle(byUnit(u));for(let i=0;i<cnt[u];i++){const s=st[i%st.length];let p,tries=0;do{const gi=R(0,s.g.length-1);p=Object.assign(s.g[gi](),{sid:s.id,gi,u})}while(seen.has(p.q)&&++tries<8);seen.add(p.q);out.push(p)}}
 return shuffle(out)}
/* 시험에서 틀린 차시로 연습 5문제 */
function makeExPractice(sids){const list=sids.length?sids:[];const out=[];for(let i=0;i<5;i++){const s=SID[list[i%list.length]];const gi=R(0,s.g.length-1);out.push(Object.assign(s.g[gi](),{sid:s.id,gi}))}return shuffle(out)}
