// The site plan: the same page as a blueprint. Every dimension is measured from the visitor's own screen.
{
const root=document.documentElement,$=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const make=(tag,cls,...kids)=>{const e=document.createElement(tag);e.className=cls;e.append(...kids);return e},num=n=>Math.round(n).toLocaleString('en-US');
// Finds the edges in any picture and keeps only those, as pale ink
const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');svg.setAttribute('width',0);svg.setAttribute('height',0);svg.setAttribute('aria-hidden','true');svg.style.position='absolute';
svg.innerHTML='<filter id="draft" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 0 1"/><feConvolveMatrix order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" divisor="1" edgeMode="duplicate" preserveAlpha="true"/><feColorMatrix values="0 0 0 0 .86 0 0 0 0 .94 0 0 0 0 1 2.6 0 0 0 -.12"/></filter><filter id="draft2" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 0 1"/><feConvolveMatrix order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" divisor="1" edgeMode="duplicate" preserveAlpha="true"/><feColorMatrix values="0 0 0 0 .62 0 0 0 0 .8 0 0 0 0 1 9 0 0 0 -.1"/></filter>';
document.body.append(svg);

let on=false,busy=false,dims,block,last=null,eye,back;
const dim=(x,y,len,up)=>{const d=make('div','dim'+(up?' up':''),make('i',''),make('span','',num(len)));d.style.cssText=`left:${x}px;top:${y}px;${up?'height':'width'}:${len}px`;dims.append(d);eye.observe(d)};
function measure(){
  dims?.remove();eye?.disconnect();dims=make('div','dims');dims.setAttribute('aria-hidden','true');document.body.append(dims);
  eye=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('in');eye.unobserve(e.target)}},{threshold:.1});
  const box=e=>{const r=e.getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,w:Math.min(r.width,innerWidth-r.x),h:r.height}};
  const text=e=>{const g=document.createRange();g.selectNodeContents(e);const r=g.getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,w:r.width,h:r.height}};
  const t=text($('h1'));dim(t.x,t.y-22,t.w);if(innerWidth>860)dim(t.x-34,t.y,t.h,true);
  const k=box($('.desk'));dim(k.x,k.y-20,k.w);
  for(const p of $$('.plane,.tease')){const b=box(p),f=p.querySelector('.frame'),gap=f?box(f).y-b.y:52;dim(b.x+14,b.y+Math.max(9,gap/2),b.w-28);if(innerWidth>860)dim(b.x+Math.max(10,(f?box(f).x-b.x:60)/2),b.y+gap,b.h-gap*2,true)}
  for(const h of $$('.band h2')){const r=text(h);dim(r.x,r.y-18,r.w)}
  const m=text($('.mail'));dim(m.x,m.y-16,m.w);
  const s=block.querySelector('.fit');s.textContent=`Drawn to fit your ${num(innerWidth)} by ${num(innerHeight)} screen`}
function titleblock(){
  const n=performance.getEntriesByType('navigation')[0],took=n&&n.loadEventEnd>0?(n.loadEventEnd/1e3).toFixed(1):0;
  back=make('button','');back.type='button';back.textContent='Back to the finished site';back.addEventListener('click',e=>flip({...last,key:e.detail===0}));
  block=make('aside','block',make('p','name','Site plan'),make('p','by','Ryan Pehrson, builder'),make('p','fit'),make('p','fast',took?`Loaded in ${took} s`:'Measured live'),back);block.setAttribute('aria-label','Site plan');document.body.append(block)}
function set(){
  on=!on;root.classList.toggle('plan',on);
  // Films are drawn from their cover picture
  if(on){for(const v of $$('.frame video')){v.pause();const i=make('img','cover');i.src=v.poster;i.alt='';v.after(i);v.parentElement.classList.add('still')}titleblock();measure()}
  else{dims.remove();eye.disconnect();block.remove();for(const i of $$('.cover')){i.parentElement.classList.remove('still');i.remove()}}
  if(on)dispatchEvent(new CustomEvent('plandrawn',{detail:true}))}
async function flip(at){
  if(busy)return;busy=true;last=at?.x!=null?at:{x:innerWidth/2,y:innerHeight/2,key:at?.key};const from=on,key=last.key,far=Math.hypot(Math.max(last.x,innerWidth-last.x),Math.max(last.y,innerHeight-last.y))+20;
  try{
    if(calm||!document.startViewTransition)set();
    else{root.classList.add('turning');root.classList.toggle('closing',from);const v=document.startViewTransition(set);await v.ready;
      const clip=[`circle(0px at ${last.x}px ${last.y}px)`,`circle(${far}px at ${last.x}px ${last.y}px)`];
      root.animate({clipPath:from?clip.reverse():clip},{duration:from?750:1150,easing:from?'cubic-bezier(.5,0,.2,1)':'cubic-bezier(.45,0,.1,1)',fill:'both',pseudoElement:from?'::view-transition-old(root)':'::view-transition-new(root)'});
      await v.finished}
  }catch(e){console.warn('Site plan changed without the wipe',e)}
  root.classList.remove('turning','closing');busy=false;
  if(from)dispatchEvent(new CustomEvent('plandrawn',{detail:false}));
  if(key)(from?$('#egg')||$('#plan'):back)?.focus({preventScroll:true})}
addEventListener('siteplan',e=>flip(e.detail));
addEventListener('keydown',e=>{if(e.key==='Escape'&&on&&!$('dialog[open]'))flip({...last,key:true})});
let wait,wide=innerWidth;addEventListener('resize',()=>{if(!on||innerWidth===wide)return;wide=innerWidth;clearTimeout(wait);wait=setTimeout(()=>on&&measure(),250)});
// With reduced motion there is no bubble, so a plain button opens it
if(!$('#egg')){const b=make('button','btn glass','See the site plan');b.id='plan';b.type='button';b.addEventListener('click',()=>flip({key:true}));$('.go').append(b)}
}
