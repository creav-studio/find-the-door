// 첫 화면의 거리 사진. 찾는 가게 간판을 눈으로 먼저 찾아 보고, 켜면 거리가 회색이 되고 그 간판만 남는다.
// 내려받을 것이 없다. 간판 위치와 이름은 street.json, 말은 화면(영어, 한국어)마다 다르다.
const $=i=>document.getElementById(i);
export function street(box,D,T){
  const F=$('scene'),ring=$('ring'),cut=$('cut'),M=$('say'),go=$('light'),next=$('next');let n=0,t0=0,done=false;
  const at=(e,[x,y,w,h])=>{e.style.left=x/D.w*100+'%';e.style.top=y/D.h*100+'%';e.style.width=w/D.w*100+'%';e.style.height=h/D.h*100+'%'};
  const now=()=>D.signs.find(s=>s.id===D.ask[n]);
  function ask(){done=false;t0=0;F.className='';ring.className='';M.textContent=T.hint;const s=now();$('who1').replaceChildren(...T.want(s));go.textContent=T.light;next.hidden=true;F.querySelectorAll('button').forEach(b=>b.disabled=false)}
  function lit(byHand){const s=now(),b=s.box[0];done=true;const m=2;cut.style.clipPath=`inset(${(b[1]-m)/D.h*100}% ${100-(b[0]+b[2]+m)/D.w*100}% ${100-(b[1]+b[3]+m)/D.h*100}% ${(b[0]-m)/D.w*100}%)`;at(ring,[b[0]-m,b[1]-m,b[2]+2*m,b[3]+2*m]);ring.className='lamp';F.className='lit';
    F.querySelectorAll('button').forEach(b=>b.disabled=true);M.textContent=byHand&&t0?T.right(s,Math.max(1,Math.round((performance.now()-t0)/1000))):T.shown(s);go.textContent=T.mine;next.hidden=false}
  D.signs.forEach(s=>s.box.forEach((b,k)=>{const e=document.createElement('button');e.type='button';e.setAttribute('aria-label',T.label(D.signs.indexOf(s)+1));at(e,b);
    e.onclick=()=>{if(done)return;if(s===now())return lit(true);at(ring,b);ring.className='miss';M.textContent=T.wrong(s)};F.append(e)}));
  // 사진이 보이기 시작한 때부터 센다
  const seen=new IntersectionObserver(v=>{if(v[0].isIntersecting&&!t0&&!done)t0=performance.now()},{threshold:.6});seen.observe(F);
  go.onclick=()=>done?T.go():lit(false);next.onclick=()=>{n=(n+1)%D.ask.length;ask();t0=performance.now()};ask()}
