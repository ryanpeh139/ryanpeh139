{
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],root=document.documentElement;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,mouse=matchMedia('(hover:hover) and (pointer:fine)').matches;

// ---- Liquid glass. Chromium can bend the backdrop with an SVG filter; other browsers keep the CSS blur.
const bends=!!navigator.userAgentData?.brands.some(b=>b.brand==='Chromium');
const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');
svg.setAttribute('width',0);svg.setAttribute('height',0);svg.setAttribute('aria-hidden','true');svg.style.position='absolute';document.body.append(svg);
// Finishing touches wait until the opening is on screen.
const later=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:400}):setTimeout(f,60);
let ids=0;const panes=[],movers=new Set();
const waiting=new Map(),nearby=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){nearby.unobserve(e.target);const go=waiting.get(e.target);waiting.delete(e.target);go?.forEach(f=>f())}},{rootMargin:'600px 0px'});
const soon=(el,f)=>{waiting.has(el)?waiting.get(el).push(f):waiting.set(el,[f]);nearby.observe(el)};
// Things that only slide about. The glass library then follows them without studying the page again.
const slides=el=>{movers.add(el);movers.added?.(el)};
// Red and green say how far each pixel is pushed: nothing in the middle, strongly at the rim.
function rim(w,h,r,edge){
  const s=Math.min(1,420/Math.max(w,h)),W=Math.max(2,Math.round(w*s)),H=Math.max(2,Math.round(h*s)),c=document.createElement('canvas');c.width=W;c.height=H;
  const g=c.getContext('2d'),d=g.createImageData(W,H),hw=w/2,hh=h/2;r=Math.min(r,hw,hh);
  new Uint32Array(d.data.buffer).fill(0xff808080);
  const deep=Math.ceil(Math.max(edge,r)*s)+1;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(x===deep&&y>=deep&&y<H-deep)x=Math.max(x,W-deep);
    const px=(x+.5)/s-hw,py=(y+.5)/s-hh,qx=Math.abs(px)-hw+r,qy=Math.abs(py)-hh+r,l=Math.hypot(Math.max(qx,0),Math.max(qy,0)),gap=r-l-Math.min(Math.max(qx,qy),0);
    let nx=0,ny=0;if(l>0){nx=Math.max(qx,0)/l;ny=Math.max(qy,0)/l}else if(qx>qy)nx=1;else ny=1;
    const k=Math.max(0,1-Math.max(gap,0)/edge),f=k*k*k,i=(y*W+x)*4;
    d.data[i]=128-Math.sign(px)*nx*f*127;d.data[i+1]=128-Math.sign(py)*ny*f*127;d.data[i+2]=128;d.data[i+3]=255}
  g.putImageData(d,0,0);return c.toDataURL()}
function bend(el,{edge=26,push=60,blur=6,fringe=false}={}){
  if(!el)return;panes.push(el);panes.added?.(el);if(!bends)return;
  const f=document.createElementNS(NS,'filter');f.id='g'+ids++;svg.append(f);
  for(const [k,v] of Object.entries({x:0,y:0,width:1,height:1,'color-interpolation-filters':'sRGB'}))f.setAttribute(k,v);
  const shift=(s,r)=>`<feDisplacementMap in="SourceGraphic" in2="m" scale="${s}" xChannelSelector="R" yChannelSelector="G" result="${r}"/>`,only=(a,m,b)=>`<feColorMatrix in="${a}" values="${m}" result="${b}"/>`;
  let size='';const make=()=>{const w=el.offsetWidth,h=el.offsetHeight;if(!w||!h||size===w+' '+h)return;size=w+' '+h;
    f.innerHTML=`<feImage href="${rim(w,h,parseFloat(getComputedStyle(el).borderTopLeftRadius)||0,edge)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/>`+(fringe
      ?shift(push,'a')+only('a','1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0','r')+shift(push*.97,'b')+only('b','0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0','g')+shift(push*.94,'c')+only('c','0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0','u')+'<feBlend in="r" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="u" mode="screen"/>'
      :shift(push,'a'))};
  // Panels further down wait until they are about to scroll in.
  const begin=()=>{make();el.style.setProperty('--bend',(blur?`blur(${blur}px) `:'')+`url(#${f.id})`);
    let n;const ro=new ResizeObserver(()=>{clearTimeout(n);n=setTimeout(make,120)});ro.observe(el)};
  if(el.matches('.say'))soon(el,begin);else begin()}

// ---- Color fields, drawn with Two.js: water, fire and storm.
const inks={
  water:[['#0b5c94','#073a61'],['#2fa8e6','#0f6fb0'],['#8fd8f5','#2b95d2'],['#0e6aa6','#0a3f6a'],['#f0763a','#b93a10']],
  fire:[['#a52c0a','#6d1804'],['#f4702c','#c23d0c'],['#ffb27a','#ec6424'],['#c4420f','#7d1f05'],['#2b86bd','#0e4a75']],
  storm:[['#34454f','#1d2a33'],['#7d95a6','#475c6b'],['#bccbd5','#7a92a3'],['#3f5361','#22313b'],['#2f9bd8','#125e90']],
  hero:[['#0a4a7a','#052a47'],['#1e8bd0','#0a4f86'],['#7fd0f2','#2089c8'],['#f26a2b','#a8310a'],['#ffb584','#ee6524'],['#0c5e98','#063a62']]};
function field(el,name){
  const box=document.createElement('div'),hero=name==='hero',N=9,tall=el.matches('.open')?1:1.24;box.className=tall>1?'field drift':'field';box.setAttribute('aria-hidden','true');el.prepend(box);
  const two=new Two({type:Two.Types.canvas,width:el.clientWidth,height:Math.round(el.clientHeight*tall),ratio:tall>1?Math.min(devicePixelRatio||1,2):1}).appendTo(box),g=two.makeGroup();
  const bands=inks[name].map(([a,b],i,all)=>{
    const v=Array.from({length:N*2},()=>new Two.Anchor(0,0)),p=new Two.Path(v,true,true),lg=new Two.LinearGradient(0,-1,0,1,[new Two.Stop(0,a),new Two.Stop(1,b)]);
    lg.units='userSpaceOnUse';p.noStroke();p.fill=lg;g.add(p);return {p,lg,i,u:i/(all.length-1)}});
  const draw=t=>{
    const w=two.width,h=two.height,L=Math.hypot(w,h)*1.35,T=Math.min(w,h*1.4)*(hero?.3:.34);
    g.translation.set(w*(hero?(w>860?.76:.62):.55),h*.5);g.rotation=hero?-.62:-.5;
    for(const {p,lg,i,u} of bands){
      const c=(u-.5)*T*3.1,th=T*(.5+.16*Math.sin(i*2.1)),v=p.vertices;
      for(let k=0;k<N;k++){const s=k/(N-1),x=(s-.5)*L,y=c+T*.42*Math.sin(s*5+i*1.35+t*.32)+T*.2*Math.sin(s*9-i+t*.21),m=th*(.75+.45*Math.sin(s*4+i*2+t*.27));v[k].set(x,y-m);v[N*2-1-k].set(x,y+m)}
      lg.left.set(0,c-th*1.2);lg.right.set(0,c+th*1.5)}
    two.update();const c=two.renderer.domElement;c.stamp=(c.stamp||0)+1};
  let t=name.length*3;
  // Off the opening, the drawing is swapped for a picture of itself, which costs nothing to keep under glass.
  let slide,img,url;if(tall>1){slide=document.createElement('div');slide.className='slide';box.append(slide);slide.append(two.renderer.domElement)}
  const still=()=>slide&&two.renderer.domElement.toBlob(b=>{if(!b)return;const n=new Image(),u=URL.createObjectURL(b);n.alt='';
    n.onload=()=>{slide.replaceChildren(n);if(url)URL.revokeObjectURL(url);url=u;img=n};n.src=u},'image/webp',.92);
  let wait,first=true;
  const ro=new ResizeObserver(()=>{if(first){first=false;return}
    const redo=()=>{two.width=el.clientWidth;two.height=Math.round(el.clientHeight*tall);two.renderer.setSize(two.width,two.height,two.ratio);draw(t);still()};
    if(slide){clearTimeout(wait);wait=setTimeout(redo,200)}else redo()});ro.observe(el);draw(t);still();
  return {el,slide,draw:x=>draw(t=x)}}
// Only the opening keeps redrawing. The others are drawn once, shortly before they scroll in, and then just slide.
let top;
if(window.Two){
  const paint=e=>{try{return field(e,e.dataset.field)}catch(x){console.warn('Color field fell back to CSS',x)}};
  top=paint($('.open'));
  const near=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){near.unobserve(e.target);const f=paint(e.target);
    if(f&&!calm&&window.Motion){slides(f.slide);Motion.scroll(Motion.animate(f.slide,{y:['-9%','9%']},{ease:'linear'}),{target:f.el,offset:['start end','end start']})}}},{rootMargin:'700px 0px'});
  later(()=>$$('[data-field]:not(.open)').forEach(e=>near.observe(e)))}

later(()=>{$$('.say').forEach(e=>bend(e,{edge:22,push:64,blur:4}));
  $$('.btn.glass:not(#motion,#plan)').forEach(e=>bend(e,{edge:18,push:46,blur:3}));
  bend($('.dock'),{edge:18,push:50,blur:6})});

// ---- Navigation: a glass pill springs to the section you are in.
const links=$$('.dock nav a'),pill=$('.pill'),lively=!calm&&window.Motion;let here;
const go=a=>{if(a===here)return;here=a;
  links.forEach(l=>l===a?l.setAttribute('aria-current','true'):l.removeAttribute('aria-current'));
  if(lively)Motion.animate(pill,a?{x:a.offsetLeft,width:a.offsetWidth,opacity:1}:{opacity:0},{type:'spring',stiffness:380,damping:30});
  else Object.assign(pill.style,a?{transform:`translateX(${a.offsetLeft}px)`,width:a.offsetWidth+'px',opacity:1}:{opacity:0})};
const spots=links.map(a=>[$(a.hash),a]);
const where=()=>{let a=null;for(const [s,l] of spots)if(s.getBoundingClientRect().top<=innerHeight*.4)a=l;if(scrollY+innerHeight>=root.scrollHeight-4)a=links.at(-1);go(a)};
addEventListener('scroll',where,{passive:true});where();

// ---- Country Trail opens in a pop-out. It loads on click and goes away on close, which also stops its sound.
const game=$('#game'),cab=$('.cab'),pops=$$('.pop');
for(const p of pops){p.querySelector('.shut').addEventListener('click',()=>p.close());p.addEventListener('click',e=>{if(e.target===p)p.close()})}
$('#play').addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||!game.showModal)return;e.preventDefault();
  const f=document.createElement('iframe');f.title='Country Trail game';f.allow='autoplay; fullscreen';
  f.addEventListener('load',()=>{$('.cab p').hidden=true;f.focus()});f.src=e.currentTarget.href;cab.append(f);game.showModal();
  $$('video').forEach(v=>v.pause())});
game.addEventListener('close',()=>{cab.replaceChildren($('.cab p'));$('.cab p').hidden=false});

// ---- Copy the address shown on the page.
$('#copy').addEventListener('click',async e=>{const b=e.currentTarget;
  try{await navigator.clipboard.writeText($('.mail').textContent);b.textContent=$('#said').textContent='Copied'}
  catch{getSelection().selectAllChildren($('.mail'));b.textContent=$('#said').textContent='Selected, now copy'}
  setTimeout(()=>{b.textContent='Copy email';$('#said').textContent=''},2000)});

if(!calm&&window.anime&&window.Motion&&window.Ola){
  // ---- Opening, with anime.js.
  const {createTimeline,stagger,splitText}=anime,h1=$('h1');
  // A slow connection has already shown the page by now, so leave it alone.
  if(root.classList.contains('hold')){const split=splitText(h1,{words:{wrap:'clip'}}),words=split.words;
  createTimeline({defaults:{ease:'outQuint',duration:950},onComplete:()=>split.revert()})
    .add(words,{translateY:['105%','0%'],delay:stagger(35)},0)
    .add('.lead',{translateY:[24,0],opacity:[0,1]},260)
    .add('.desk',{translateY:[120,0],duration:1150},180)
    .add('.phonebox',{translateY:[260,0],duration:1300},280)}
  root.classList.remove('hold');

  // ---- Glass lens: Ola eases it after the pointer; left alone, it drifts.
  const lens=$('.lens'),hero=$('.open');lens.hidden=false;bend(lens,{edge:64,push:78,blur:0,fringe:true});
  const at=Ola({x:hero.clientWidth*.7,y:hero.clientHeight*.2},700);let held=-1e4;
  if(mouse)hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();held=performance.now();at.set({x:e.clientX-r.left,y:e.clientY-r.top},420)});

  // On a touch screen it behaves like the bubble in a level: tilt the phone and it rises to the high side, or touch and it comes over.
  // Whatever angle the phone is held at counts as level, and that adjusts slowly, so the bubble always settles back home.
  const tilt={x:0,y:0},ball={x:at.x,y:at.y,vx:0,vy:0};let flat=null,when=0;
  const lean=e=>{if(e.beta==null||e.gamma==null)return;const d=Math.PI/180,gx=Math.cos(e.beta*d)*Math.sin(e.gamma*d),gy=Math.sin(e.beta*d),a=(screen.orientation?.angle||0)*d,
      x=gx*Math.cos(a)+gy*Math.sin(a),y=gy*Math.cos(a)-gx*Math.sin(a),now=performance.now(),k=1-Math.exp(-Math.min(1e3,now-when)/6e3);when=now;
    flat??={x,y};flat.x+=(x-flat.x)*k;flat.y+=(y-flat.y)*k;tilt.x=flat.x-x;tilt.y=flat.y-y};
  const level=on=>{if(mouse)return;flat=null;tilt.x=tilt.y=0;removeEventListener('deviceorientation',lean);if(on)addEventListener('deviceorientation',lean)};
  if(!mouse)for(const n of ['pointerdown','pointermove'])hero.addEventListener(n,e=>{const r=hero.getBoundingClientRect();held=performance.now();at.set({x:e.clientX-r.left,y:e.clientY-r.top},260)},{passive:true});
  screen.orientation?.addEventListener?.('change',()=>flat=null);
  const float=(dt,s)=>{const w=hero.clientWidth,foot=Math.min(hero.clientHeight,scrollY+innerHeight)-s-8,fit=(v,a,b)=>Math.max(a,Math.min(b,v)),
      go={x:fit(at.x+tilt.x*w*2.2,s+6,w-s-6),y:fit(at.y+tilt.y*innerHeight*1.5,s+78,Math.max(s+78,foot))};
    for(const [p,v] of [['x','vx'],['y','vy']]){ball[v]+=((go[p]-ball[p])*30-ball[v]*5.5)*dt;ball[p]+=ball[v]*dt}
    if(ball.x<s||ball.x>w-s){ball.x=fit(ball.x,s,w-s);ball.vx*=-.45}
    return ball};

  // Pressing the bubble shows the site plan (site-plan.js). The label stays until it has been pressed once.
  const egg=document.createElement('button');egg.id='egg';egg.type='button';egg.textContent='Press me';hero.append(egg);slides(egg);slides(lens);
  const press=key=>{egg.classList.add('used');const r=lens.getBoundingClientRect();dispatchEvent(new CustomEvent('siteplan',{detail:{x:r.x+r.width/2,y:r.y+r.height/2,key}}))};
  let close=false;const spot=()=>mouse?at:ball;
  hero.addEventListener('pointerdown',e=>{const r=hero.getBoundingClientRect(),o=spot();close=Math.hypot(e.clientX-r.left-o.x,e.clientY-r.top-o.y)<lens.offsetWidth/2+(mouse?90:40)},{capture:true,passive:true});
  hero.addEventListener('click',e=>{if(e.target===egg)return press(e.detail===0);if(close&&!e.target.closest('a,button')&&getSelection().isCollapsed)press()});
  if(mouse)hero.addEventListener('pointerover',e=>egg.classList.toggle('shy',!!e.target.closest('a,.btn')));

  // On a phone the bubble rests beside the headline, at the height where the lines leave the most room.
  let gapAt=0,gapFor='';const gap=()=>{const key=h1.offsetWidth+' '+h1.offsetHeight;if(key===gapFor)return gapAt;gapFor=key;
    const r=document.createRange();r.selectNodeContents(h1);const top=hero.getBoundingClientRect().top,line=parseFloat(getComputedStyle(h1).lineHeight)||40,n=Math.max(1,Math.round(h1.offsetHeight/line)),ends=Array(n).fill(0);
    for(const c of r.getClientRects()){const i=Math.max(0,Math.min(n-1,Math.floor((c.top+c.height/2-h1.getBoundingClientRect().top)/line)));ends[i]=Math.max(ends[i],c.right)}
    let best=1e9;for(let i=1;i<n;i++){const far=Math.max(ends[i-1],ends[i]);if(far<=best){best=far;gapAt=h1.getBoundingClientRect().top-top+i*line}}
    return gapAt||=h1.offsetTop+h1.offsetHeight-54};

  // ---- One clock for everything that keeps moving, only while it is on screen.
  let paused=false,seen=true,t=12,last=0,next=0,drawn=0,begun=0,count=0,flow=true;
  const tick=now=>{requestAnimationFrame(tick);const dt=Math.min(.05,(now-last)/1e3);last=now;if(paused||!seen||pops.some(p=>p.open))return;
    t+=dt;
    // If this device can't keep up in the first few seconds, hold the ribbons still.
    if(flow&&count<90&&performance.now()>2600&&!document.hidden){begun||=now;if(++count===90&&(now-begun)/89>30)flow=false}
    if(flow&&now-drawn>31&&!root.classList.contains('plan')){drawn=now;top?.draw(t)}
    if(now-held>2600&&now>next){next=now+900;const w=hero.clientWidth,wide=w>860;
      at.set({x:w*(wide?.78:.88)+Math.sin(t*.7)*w*(wide?.08:.03),y:(wide?innerHeight*.38:gap())+Math.cos(t*.9)*(wide?60:12)},2400)}
    const s=lens.offsetWidth/2,o=mouse?at:float(dt,s);lens.style.transform=`translate(${o.x-s}px,${o.y-s}px)`;egg.style.transform=`translate(${o.x}px,${mouse?o.y+s+10:o.y}px) translate(-50%,${mouse?0:-50}%)`};
  requestAnimationFrame(tick);
  const eye=new IntersectionObserver(e=>{const now=e[0].isIntersecting;if(now!==seen||!when)level(now);seen=now});eye.observe(hero);
  const b=$('#motion');b.hidden=false;bend(b,{edge:18,push:46,blur:3});
  b.addEventListener('click',()=>{paused=!paused;b.classList.toggle('off',paused);b.title=paused?'Play motion':'Pause motion';b.setAttribute('aria-label',b.title);if(paused)$$('video[data-auto]').forEach(v=>v.pause())});

  // ---- Scrolling, with Motion: the glass lifts into place.
  slides($('.phone'));Motion.scroll(Motion.animate('.phone',{y:[0,-56]},{ease:'linear'}),{target:$('.stage'),offset:['start start','end start']});
  for(const p of $$('.plane'))Motion.inView(p,()=>{if(paused)return;
    Motion.animate(p.querySelector('.frame'),{y:[60,0]},{type:'spring',stiffness:90,damping:18});
    Motion.animate(p.querySelector('.say'),{y:[90,0]},{type:'spring',stiffness:80,damping:16,delay:.08})},{amount:.12});
  for(const x of $$('.btn'))Motion.hover(x,()=>{Motion.animate(x,{scale:1.05},{type:'spring',stiffness:420,damping:14});return()=>Motion.animate(x,{scale:1},{type:'spring',stiffness:420,damping:18})});

  // ---- Small projects: a glass preview follows the pointer.
  if(mouse){
    const k=$('.peek'),pic=k.querySelector('img'),pos=Ola({x:0,y:0},260);let on=false,off;bend(k,{edge:22,push:60,blur:4});
    const move=()=>{if(!on)return;k.style.left=pos.x+'px';k.style.top=pos.y+'px';requestAnimationFrame(move)};
    const set=e=>pos.set({x:Math.min(e.clientX+28,innerWidth-k.offsetWidth-16),y:e.clientY-k.offsetHeight-56>84?e.clientY-k.offsetHeight-56:e.clientY+56});
    for(const im of $$('.list img')){
      im.addEventListener('pointerenter',e=>{clearTimeout(off);k.style.visibility='visible';pic.src=im.src;pic.style.objectPosition=im.style.objectPosition;set(e);if(!on){on=true;move()}Motion.animate(k,{opacity:1,scale:[.92,1]},{type:'spring',stiffness:320,damping:24})});
      im.addEventListener('pointermove',set);
      im.addEventListener('pointerleave',()=>{Motion.animate(k,{opacity:0},{duration:.18});off=setTimeout(()=>{on=false;k.style.visibility='hidden'},250)})}}

  // ---- Demos play silently while on screen.
  if(!navigator.connection?.saveData){const film=new IntersectionObserver(es=>{for(const {target:v,isIntersecting:i} of es)i&&!paused&&!root.classList.contains('plan')?v.play().catch(()=>{}):v.pause()},{threshold:.55});$$('video[data-auto]').forEach(v=>film.observe(v))}
}
root.classList.remove('hold');

// Beacon stays dark until it is on screen, then its light crosses once and finds the words
if(!calm){const t=$('#beacon');t.classList.add('dark');const w=new IntersectionObserver(e=>{if(e[0].isIntersecting){w.disconnect();t.classList.replace('dark','pass')}},{threshold:.45});w.observe(t)}

// ---- Glass HQ draws the glass once the page has loaded. If the device can't keep up, the lighter glass above comes back.
const memo={get(){try{return sessionStorage.getItem('glass')}catch{}},set(v){try{sessionStorage.setItem('glass',v)}catch{}}};
let moved=-1e4,quit=false,resting=false;addEventListener('scroll',()=>moved=performance.now(),{passive:true});
async function upgrade(){
  if(memo.get()==='light'||navigator.connection?.saveData||matchMedia('(prefers-reduced-transparency:reduce)').matches)return;
  // Without a real graphics card the first draw freezes the page, so those computers keep the lighter glass.
  if(memo.get()!=='keep'){const c=document.createElement('canvas').getContext('webgl2',{failIfMajorPerformanceCaveat:true});const card=c&&c.getParameter(c.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL||c.RENDERER);
    if(!c||/swiftshader|llvmpipe|software|basic render/i.test(card))return memo.set('light');c.getExtension('WEBGL_lose_context')?.loseContext()}
  let glass,engine;try{[{glass},{t:engine}]=await Promise.all([import('./vendor/liquid-glass/index.js'),import('./vendor/liquid-glass/engine-zniq-GV3.js')])}catch{return}
  // The first draw takes a moment, so it waits for a pause in the scrolling.
  while(performance.now()-moved<350)await new Promise(r=>setTimeout(r,120));
  if(window.requestIdleCallback)await new Promise(r=>requestIdleCallback(r,{timeout:1500}));
  const on=new Map(),put=el=>{if(quit||resting||on.has(el))return;try{
    on.set(el,glass(el,{radius:el.matches('.say,.peek')?parseFloat(getComputedStyle(el).borderTopLeftRadius)||24:'capsule',material:'clear',appearance:'dark',interactive:el.matches('.btn')}));el.classList.add('live')}catch(e){console.warn('Kept the lighter glass',e)}};
  const add=el=>el.matches('.say')?soon(el,()=>put(el)):put(el),free=new Map(),follow=el=>{if(!quit&&!resting&&!free.has(el))free.set(el,engine().drive(el))};
  const all=()=>{panes.forEach(add);movers.forEach(follow)};movers.added=follow;panes.added=add;
  // The site plan has no glass, so the library rests while it is showing.
  const drop=()=>{for(const [el,g] of on){g.remove();el.classList.remove('live')}on.clear();free.forEach(f=>f());free.clear()};all();
  addEventListener('plandrawn',e=>{if(quit)return;resting=e.detail;if(resting)drop();else all()});
  if(memo.get()==='keep')return;
  let last=0,sum=0,n=0,slow=0;
  const watch=now=>{const d=now-last;last=now;
    if(root.classList.contains('plan'))sum=n=slow=0;else if(d>0&&d<400&&!document.hidden){sum+=d;n++;if(sum>800){slow=sum/n>26?slow+1:0;sum=n=0;
      if(slow===2){quit=true;drop();memo.set('light');return}}}
    requestAnimationFrame(watch)};
  setTimeout(()=>requestAnimationFrame(t=>{last=t;requestAnimationFrame(watch)}),1200)}
const start=()=>setTimeout(upgrade,calm?0:1800);
if(document.readyState==='complete')start();else addEventListener('load',start);
}
