const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const pick=a=>a[Math.random()*a.length|0];
const pic=n=>{const i=new Image();i.src=`img/${n}.webp`;return i};
// Runs a drawing loop only while its element is on screen.
function loop(el,fn){let id=0,last=0;const go=t=>{const dt=Math.min(.033,(t-last)/1000||.016);last=t;fn(dt,t/1000);id=requestAnimationFrame(go)};
new IntersectionObserver(e=>{const on=e.at(-1).isIntersecting;if(on&&!id){last=performance.now();id=requestAnimationFrame(go)}else if(!on&&id){cancelAnimationFrame(id);id=0}}).observe(el)}
// Keeps a canvas sharp at any size and returns its CSS size.
function fit(c){const r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2),w=Math.round(r.width*d),h=Math.round(r.height*d);if(c.width!==w||c.height!==h){c.width=w;c.height=h}const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);return[g,r.width,r.height]}
// The gang: eyes follow the pointer, and a tap squashes them.
const EYES={1:[[92,112,10,13],[164,112,10,13]],2:[[88,106,15,15],[164,110,11,13]],3:[[128,102,23,23]],4:[[88,112,12,14],[168,112,12,14]],5:[[84,106,10,14],[172,106,10,14]],6:[[94,106,13,15],[162,106,13,15]],7:[[70,120,8,11],[128,94,11,14],[186,120,8,11]],8:[[90,112,10,15],[166,112,10,15]]};
const P=(x,o)=>(x+o)/288*100,gang=$('.gang'),chums=[];
for(const k of[7,1,4,2,6,3,8,5]){const b=document.createElement('button');b.className='chum';b.setAttribute('aria-label','Poke this Grumblock');const L=(n,c)=>`<img class="${c}" src="img/c-${n}.webp" alt="">`;
b.innerHTML=L('b'+k,'b')+L('w'+k,'w')+EYES[k].map(e=>`<img class="p" src="img/c-pupil.webp" alt="" style="width:${e[3]*2.2/2.88}%">`).join('')+(k==3||k==5?'':L('o'+k,'o'))+L('m'+k,'m');
const m=$('.m',b);b.onclick=()=>{b.classList.remove('hit');b.offsetWidth;b.classList.add('hit');m.src='img/c-'+pick(['yay','ooh','eek'])+'.webp';clearTimeout(b.z);b.z=setTimeout(()=>m.src=`img/c-m${k}.webp`,1100)};gang.append(b);chums.push({b,e:EYES[k],p:$$('.p',b),x:0,y:0})}
let mx=innerWidth/2,my=innerHeight*.2;addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY},{passive:true});addEventListener('pointerdown',e=>{mx=e.clientX;my=e.clientY},{passive:true});
loop(gang,(dt)=>chums.forEach(c=>{const r=c.b.getBoundingClientRect(),dx=mx-r.left-r.width/2,dy=my-r.top-r.height*.45,d=Math.hypot(dx,dy)||1,f=Math.min(1,d/90)/d;c.x+=(dx*f-c.x)*Math.min(1,dt*12);c.y+=(dy*f-c.y)*Math.min(1,dt*12);c.e.forEach((e,i)=>{c.p[i].style.left=P(e[0]+c.x*e[2],16)+'%';c.p[i].style.top=P(e[1]+c.y*e[2],26)+'%'})}));
// The puzzle.
const S=[[[1,1,1]],[[1],[1],[1]],[[1,1],[1,1]],[[1,1,1],[0,1,0]],[[1,0],[1,0],[1,1]],[[0,1],[0,1],[1,1]],[[1,1]],[[1],[1]],[[1,1,1,1]],[[1],[1],[1],[1]],[[1,1,0],[0,1,1]],[[1]],[[1,1,1],[1,1,1]],[[1,0],[1,1]],[[1,1],[0,1]]];
const grid=$('.grid'),tray=$('.tray'),cells=[...Array(64)].map(()=>grid.appendChild(document.createElement('i'))),say=t=>$('.status').textContent=t;let bd,hand,score=0,combo=0,drag=null;
const tile=(e,c)=>{e.className=c<0?'':'t';e.style.backgroundPosition=c<0?'':`${c/7*100}% 0`};
const paint=()=>bd.forEach((c,i)=>tile(cells[i],c));
function node(h,s){const d=document.createElement('div');d.className='piece';d.style.cssText=`grid-template-columns:repeat(${h.s[0].length},${s}px);grid-auto-rows:${s}px`;h.s.flat().forEach(v=>{const i=document.createElement('i');if(v)tile(i,h.c);d.append(i)});return d}
function deal(){hand=[0,1,2].map(()=>({s:pick(S),c:Math.random()*8|0}));tray.innerHTML='';hand.forEach((h,i)=>{const s=document.createElement('div');s.className='slot';s.dataset.i=i;s.append(node(h,Math.min(30,tray.clientWidth*.31/4.4)));tray.append(s)})}
const fits=(s,r,c)=>s.every((w,y)=>w.every((v,x)=>!v||(r+y>=0&&r+y<8&&c+x>=0&&c+x<8&&bd[(r+y)*8+c+x]<0)));
function start(full){bd=Array(64).fill(-1);if(full)[[7,[0,1,2,4,5,6,7]],[6,[0,1,4,5,6]],[5,[0,5,6]],[4,[0]]].forEach(([r,a])=>a.forEach(c=>bd[r*8+c]=(r*3+(c>>1))%8));score=combo=0;$('#score').textContent=0;paint();deal();if(full){hand[0]={s:[[1],[1],[1]],c:5};const s=tray.children[0];s.innerHTML='';s.append(node(hand[0],Math.min(30,tray.clientWidth*.31/4.4)))}say('')}
function spot(e){const r=grid.getBoundingClientRect(),u=r.width/8,s=drag.h.s,w=s[0].length,h=s.length,lift=e.pointerType=='mouse'?0:70;const x=e.clientX-w*u/2,y=e.clientY-h*u/2-lift;drag.n.style.transform=`translate(${x}px,${y}px)`;const c=Math.round((x-r.left)/u),q=Math.round((y-r.top)/u);return fits(s,q,c)?[q,c]:null}
tray.addEventListener('pointerdown',e=>{const s=e.target.closest('.slot');if(!s||!hand[s.dataset.i])return;e.preventDefault();const h=hand[s.dataset.i],n=node(h,grid.clientWidth/8);n.classList.add('drag');document.body.append(n);s.classList.add('held');drag={h,n,s,i:+s.dataset.i};tray.setPointerCapture(e.pointerId);drag.at=spot(e)});
tray.addEventListener('pointermove',e=>{if(!drag)return;drag.at=spot(e);paint();if(drag.at)drag.h.s.forEach((w,y)=>w.forEach((v,x)=>{if(v){const c=cells[(drag.at[0]+y)*8+drag.at[1]+x];tile(c,drag.h.c);c.classList.add('ghost')}}))});
const drop=async ok=>{if(!drag)return;const{h,n,s,i,at}=drag;drag=null;n.remove();s.classList.remove('held');paint();if(!ok||!at)return;h.s.forEach((w,y)=>w.forEach((v,x)=>{if(v){bd[(at[0]+y)*8+at[1]+x]=h.c;score++}}));hand[i]=null;s.innerHTML='';paint();
const L=[];for(let k=0;k<8;k++){const r=[...Array(8)].map((_,j)=>k*8+j),c=r.map((_,j)=>j*8+k);for(const a of[r,c])if(a.every(q=>bd[q]>=0))L.push(a)}
if(L.length){combo++;score+=L.length*10*combo;const g=[...new Set(L.flat())];g.forEach((q,j)=>{bd[q]=-1;cells[q].classList.add('pop');cells[q].style.animationDelay=j*14+'ms'});say(combo>1?`Combo x${combo}!`:pick(['Hmph.','Fine. You win that one.','They did not like that.']));setTimeout(()=>{if(!drag){cells.forEach(c=>c.style.animationDelay='');paint()}},520)}else{combo=0;say('')}
$('#score').textContent=score;if(hand.every(x=>!x))deal();if(!hand.some(x=>x&&[...Array(64)].some((_,q)=>fits(x.s,q>>3,q%8))))say(`No room left. You scored ${score}.`)};
tray.addEventListener('pointerup',()=>drop(true));tray.addEventListener('pointercancel',()=>drop(false));$('#again').onclick=()=>start();start(true);
