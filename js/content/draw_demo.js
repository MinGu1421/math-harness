/* 그림 그리기 문제 예시 (지금은 교사 미리보기에서만 보여요).
   check(cells)가 있으면 코드로 채점(칸 세기·대칭 비교), rubric만 있으면 AI가 그림을 보고 채점해요(ai:true). */
const DRAWQ=(()=>{
const L=[[0,3],[1,3],[1,2],[2,3],[2,2],[2,1],[3,3],[3,2],[4,3],[5,3],[5,2],[5,1]]; /* 왼쪽에 미리 칠해 둔 도형 (열 0~3) */
const exp=new Set(L.map(([r,c])=>r+','+(7-c)));
return [
 {id:'d1',title:'분수 막대 색칠하기',q:'8칸으로 나뉜 막대에서 <b>5/8</b>만큼 색칠해 보세요. 칸을 누르면 색이 칠해져요.',
  pad:{mode:'grid',rows:1,cols:8,cell:76},
  check:cells=>{const n=cells.size;return n===5?{pass:true,msg:['5칸을 칠했어요. 전체 8칸 중 5칸이니까 5/8이에요.']}:{pass:false,msg:[`지금 ${n}칸을 칠했어요 (${n}/8). 전체 8칸 중 5칸을 칠해야 5/8이에요.`]}}},
 {id:'d2',title:'선대칭 도형 완성하기',q:'점선을 대칭축으로 하는 <b>선대칭 도형</b>이 되도록 오른쪽 칸을 칠해 보세요.',
  pad:{mode:'grid',rows:6,cols:8,cell:56,axis:4,zone:[4,8],lock:L.map(([r,c])=>r+','+c)},
  check:cells=>{const miss=[...exp].filter(k=>!cells.has(k)).length,extra=[...cells].filter(k=>!exp.has(k)).length;
    if(!miss&&!extra)return{pass:true,msg:['모든 칸이 대칭축 반대편에 똑같이 칠해졌어요.']};
    const m=[];if(miss)m.push(`빠진 칸이 ${miss}개 있어요. 왼쪽 도형의 한 칸마다 대칭축 건너편 같은 높이 칸을 칠해요.`);if(extra)m.push(`잘못 칠한 칸이 ${extra}개 있어요. 왼쪽에 없는 모양이에요.`);return{pass:false,msg:m}}},
 {id:'d3',title:'이등변삼각형 그리기',q:'<b>이등변삼각형</b>을 그리고, 길이가 같은 두 변에 같은 표시(짧은 선)를 해 보세요.',
  pad:{mode:'free'},ai:true,
  rubric:['삼각형(변 3개로 닫힌 도형)이 그려져 있다','두 변의 길이가 거의 같게 그려져 있다(이등변삼각형)','길이가 같은 두 변에 같은 표시(짧은 선 등)가 있다']}
]})();
