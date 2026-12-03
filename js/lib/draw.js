/* 그림 그리기 칸 (전역 DRAWPAD).
   mode:'grid'  칸 칠하기 (rows, cols, cell, axis=대칭축 위치, zone=[첫열,끝열) 칠할 수 있는 열, lock=미리 칠해 둔 칸 'r,c')
   mode:'free'  자유 그리기 (펜, 한 획 취소)
   mount(host,opts) → {cells(), image(), isEmpty(), clear(), undo()} */
const DRAWPAD=(()=>{
const COL={fill:'#F58AA8',lock:'#B8A9F5',line:'#D9D1EA',axis:'#6A55D8',pen:'#4A4063'};
function box(cv,W){cv.style.cssText=`width:100%;max-width:${W}px;touch-action:none;border:3px solid #E4DDF2;border-radius:18px;background:#fff;display:block;cursor:crosshair`}
function grid(host,o){
  const cell=o.cell||48,R=o.rows,C=o.cols,W=C*cell,H=R*cell,z=o.zone||[0,C];
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;box(cv,W);cv.setAttribute('aria-label','칸을 눌러 색칠하는 그림 칸');
  const ctx=cv.getContext('2d'),lock=new Set(o.lock||[]),on=new Set();let paint=null;
  const draw=()=>{ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);
    for(let r=0;r<R;r++)for(let c=0;c<C;c++){const k=r+','+c;if(lock.has(k)||on.has(k)){ctx.fillStyle=lock.has(k)?COL.lock:COL.fill;ctx.fillRect(c*cell,r*cell,cell,cell)}}
    ctx.strokeStyle=COL.line;ctx.lineWidth=1.5;ctx.beginPath();for(let r=0;r<=R;r++){ctx.moveTo(0,r*cell);ctx.lineTo(W,r*cell)}for(let c=0;c<=C;c++){ctx.moveTo(c*cell,0);ctx.lineTo(c*cell,H)}ctx.stroke();
    if(o.axis!=null){ctx.strokeStyle=COL.axis;ctx.lineWidth=3;ctx.setLineDash([9,7]);ctx.beginPath();ctx.moveTo(o.axis*cell,0);ctx.lineTo(o.axis*cell,H);ctx.stroke();ctx.setLineDash([])}};
  const at=e=>{const b=cv.getBoundingClientRect(),c=Math.floor((e.clientX-b.left)*W/b.width/cell),r=Math.floor((e.clientY-b.top)*H/b.height/cell);return r>=0&&r<R&&c>=z[0]&&c<z[1]?r+','+c:null};
  const put=k=>{if(!k||lock.has(k))return;if(paint)on.add(k);else on.delete(k);draw()};
  cv.onpointerdown=e=>{const k=at(e);if(!k||lock.has(k))return;paint=!on.has(k);try{cv.setPointerCapture(e.pointerId)}catch(_){}put(k)};
  cv.onpointermove=e=>{if(paint!==null)put(at(e))};
  cv.onpointerup=cv.onpointercancel=()=>{paint=null};
  host.innerHTML='';host.appendChild(cv);draw();
  return {cells:()=>new Set(on),isEmpty:()=>!on.size,clear(){on.clear();draw()},undo(){},image:()=>cv.toDataURL('image/jpeg',0.85)};
}
function free(host,o){
  const W=o.w||640,H=o.h||380,cv=document.createElement('canvas');cv.width=W;cv.height=H;box(cv,W);cv.setAttribute('aria-label','손가락이나 펜으로 그리는 그림 칸');
  const ctx=cv.getContext('2d'),strokes=[];let cur=null;
  const bg=()=>{ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);ctx.fillStyle=COL.line;for(let x=20;x<W;x+=20)for(let y=20;y<H;y+=20)ctx.fillRect(x-1,y-1,2,2)};
  const line=s=>{ctx.strokeStyle=COL.pen;ctx.lineWidth=4;ctx.lineCap=ctx.lineJoin='round';ctx.beginPath();s.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));if(s.length===1)ctx.lineTo(s[0][0]+.1,s[0][1]);ctx.stroke()};
  const redraw=()=>{bg();strokes.forEach(line)};
  const pt=e=>{const b=cv.getBoundingClientRect();return [(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height]};
  cv.onpointerdown=e=>{cur=[pt(e)];strokes.push(cur);try{cv.setPointerCapture(e.pointerId)}catch(_){}redraw()};
  cv.onpointermove=e=>{if(!cur)return;cur.push(pt(e));redraw()};
  cv.onpointerup=cv.onpointercancel=()=>{cur=null};
  host.innerHTML='';host.appendChild(cv);redraw();
  return {cells:()=>new Set(),isEmpty:()=>!strokes.length,clear(){strokes.length=0;redraw()},undo(){strokes.pop();redraw()},image:()=>cv.toDataURL('image/jpeg',0.85)};
}
return {mount:(host,o)=>o.mode==='free'?free(host,o):grid(host,o)};
})();
