// A scripted taste of ScopeVoice. The phrases, items and categories follow the app's own walkthrough.
{
const $=q=>document.querySelector(q),pop=$('#scope'),open=$('#try'),sheet=pop.querySelector('.sheet'),lines=pop.querySelector('.lines'),
  said=pop.querySelector('.said'),state=pop.querySelector('.state'),news=$('#news'),app=pop.querySelector('.app'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const colors={Walls:'#2f7fd1',Fixtures:'#d65a92',Mitigation:'#1fa39a',Flooring:'#d9822b',General:'#8a99a6',Plumbing:'#3f9be0'};
const says=[
  {room:'Kitchen',text:'Kitchen. Flood cut two feet, about forty linear feet. Remove the base cabinets. Run two dehus and six air movers.',
    items:[['Flood Cut 2 ft','Walls','40 LF'],['Remove Base Cabinets','Fixtures','1 EA'],['Dehumidifier','Mitigation','2 EA'],['Air Mover','Mitigation','6 EA']]},
  {room:'Living Room',text:'Living room. Pull the carpet and pad, one eighty square feet. Haul the debris.',
    items:[['Remove Carpet & Pad','Flooring','180 SF'],['Debris Haul','General','1 EA']]},
  {room:'Bedroom',text:'Bedroom. Remove baseboard, forty feet.',items:[['Remove Baseboard','Walls','40 LF']]}];
const missed=[['Antimicrobial Application','Mitigation','320 SF','Kitchen'],['Detach & Reset Sink','Plumbing','1 EA','Kitchen'],['Floor Protection','Flooring','60 SF','Living Room']];
let rooms,done,run=0,busy=false,review=false;
const make=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
const row=([name,kind],end)=>{const li=make('li',{},make('div',{},name,make('span',{textContent:kind})),end);li.style.setProperty('--c',colors[kind]);return li};
const pause=ms=>new Promise(r=>setTimeout(r,calm?0:ms));
const slide=li=>{if(!calm)li.animate([{opacity:0,transform:'translateX(28px)'},{opacity:1,transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'})};
function put(room,item){
  let ul=rooms.get(room);if(!ul){ul=make('ul');rooms.set(room,ul);sheet.append(make('h3',{textContent:room}),ul)}
  const li=row(item,make('b',{textContent:item[2]}));ul.append(li);slide(li);li.scrollIntoView({block:'nearest',behavior:calm?'auto':'smooth'})}
function status(text,on){state.textContent=text;pop.classList.toggle('on',!!on)}
function menu(){
  lines.replaceChildren();const talk=$('#talk-h');
  if(review){talk.textContent='Add what fits, or start again';lines.append(make('button',{type:'button',className:'main',textContent:'Start over',onclick:()=>{reset();lines.querySelector('button').focus()}}));return}
  talk.textContent=done.size?'Talk through another room, or review':'Pick a room to talk through';
  says.forEach((s,i)=>{if(!done.has(i))lines.append(make('button',{type:'button',onclick:()=>speak(i)},make('span',{className:'full',textContent:'\u201c'+s.text+'\u201d'}),make('span',{className:'short',textContent:s.room})))});
  if(done.size)lines.append(make('button',{type:'button',className:'main',textContent:'Check for missed items',onclick:check}))}
async function speak(i){
  if(busy)return;busy=true;const me=run,s=says[i];for(const b of lines.children)b.setAttribute('aria-disabled','true');
  app.scrollTo({top:0});status('Listening',true);said.textContent='';
  for(const w of s.text.split(' ')){if(me!==run)return;said.textContent+=(said.textContent?' ':'')+w;await pause(85)}
  await pause(350);if(me!==run)return;
  for(const it of s.items){put(s.room,it);await pause(260);if(me!==run)return}
  const n=s.items.length;status(`${n} item${n>1?'s':''} added to ${s.room}`);news.textContent=`${state.textContent}: ${s.items.map(x=>x[0]+', '+x[2]).join('; ')}`;
  done.add(i);busy=false;menu();lines.querySelector('button').focus({preventScroll:true})}
function check(){
  if(busy)return;review=true;const list=missed.filter(m=>rooms.has(m[3]));
  status('Review: commonly missed');said.textContent=list.length?'These usually go with what is already on the sheet.':'Nothing obvious is missing from this one.';news.textContent=said.textContent;
  if(list.length){const h=make('h3',{textContent:'Commonly missed'}),ul=make('ul');sheet.prepend(h,ul);
    for(const m of list){const li=row(m,make('button',{type:'button',textContent:'Add',onclick:()=>{
      const next=li.nextElementSibling??li.previousElementSibling;li.remove();if(!ul.children.length){ul.remove();h.remove()}
      put(m[3],m);news.textContent=`${m[0]} added to ${m[3]}`;(next?.querySelector('button')??lines.querySelector('button')).focus({preventScroll:true})}}));
      li.querySelector('button').setAttribute('aria-label','Add '+m[0]);ul.append(li);slide(li)}
    app.scrollTo({top:0,behavior:calm?'auto':'smooth'})}
  menu();(sheet.querySelector('button')??lines.querySelector('button')).focus({preventScroll:true})}
function reset(){run++;busy=false;review=false;rooms=new Map();done=new Set();sheet.replaceChildren();said.textContent='';news.textContent='';status('Ready');menu()}
if(pop.showModal){open.hidden=false;open.addEventListener('click',()=>{reset();pop.showModal();lines.querySelector('button').focus();document.querySelectorAll('video').forEach(v=>v.pause())});pop.addEventListener('close',()=>{run++})}
}
