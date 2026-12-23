// A small working copy of ScopeVoice. The job, phrases and answers are the ones in the walkthrough video, so everything is scripted.
{
const $=q=>document.querySelector(q),pop=$('#scope'),open=$('#try'),screen=pop.querySelector('.screen'),rooms=pop.querySelector('.rooms'),list=pop.querySelector('.lines'),
  next=pop.querySelector('.next'),dock=pop.querySelector('.deck'),said=pop.querySelector('.said'),meter=pop.querySelector('.meter'),state=pop.querySelector('.state'),
  mic=pop.querySelector('.mic'),panel=pop.querySelector('.panel'),scrim=pop.querySelector('.shade'),news=$('#news'),done=pop.querySelector('.export'),dark=pop.querySelector('.dark'),
  calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// Category colors from the app's theme
const colors={Walls:'#2f83c6',Fixtures:'#c25597',Mitigation:'#0e98a3',Floor:'#c47a0a',Ceiling:'#6f7bd0',Plumbing:'#1c8fd0',Cleaning:'#6a8794',General:'#74859a'};
const K='Kitchen',L='Living Room';
const script=[
  {ask:'Talk through the kitchen',room:'General Area',to:K,text:'Kitchen, flood cut two feet, 24 linear feet. Pull the base cabinets and baseboard. Three air movers, one dehumidifier.',
    add:[['Flood Cut, 2 ft High','Walls',24,'LF'],['Remove Base Cabinets','Fixtures',1,'EA'],['Remove Baseboard','Walls',null,'LF'],['Air Mover','Mitigation',3,'EA'],['Dehumidifier','Mitigation',1,'EA']]},
  {ask:'Fix a mistake by voice',room:K,to:L,text:'Make that four air movers. Next, the living room.',set:4},
  {room:L,to:K,text:'Two more air movers in the kitchen.',set:6}];
const found=[
  ['Ceiling',[['Remove Ceiling Drywall','Ceiling',null,'SF','Cut edge left along the walls']]],
  ['Walls',[['Clean Exposed Studs','Walls',null,'SF','Studs open on all sides'],['Apply Antimicrobial To Studs','Walls',null,'SF','Studs open on all sides']]],
  ['Floor',[['Clean Subfloor','Floor',null,'SF','Debris and staining on the boards']]],
  ['Equipment',[['Air Mover','Mitigation',3,'EA','Open framing to dry']]],
  ['Not sure',[['Suspected Mold','General',null,'SF','Dark spots, may be shadow',true]]]];
const advice=[[['Detach And Reset Sink','Plumbing',1,'EA'],'The base cabinets are coming out, and nothing covers the sink.'],[['Haul Debris','Cleaning',1,'EA'],'Tear-out is on the sheet, but not hauling it away.']];

let items,room,line,photo,sketch,review,ended,busy,hurry,run=0;
const make=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
const has=r=>items.filter(i=>i.room===r),plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
const pause=async ms=>{const me=run,end=performance.now()+(calm?0:ms);while(performance.now()<end&&!hurry&&me===run)await new Promise(r=>setTimeout(r,20))};
const tell=text=>{state.textContent=text;news.textContent=text};

// ---- The sheet
function draw(fresh=[]){
  const names=['General Area',K,L].filter(r=>r===room||r==='General Area'&&!items.length||has(r).length);
  rooms.replaceChildren(...names.map(r=>{const n=has(r).length,b=make('button',{type:'button',onclick:()=>{room=r;draw();state.textContent=`Adding to ${r}`;show(r)}},r,n?make('span',{textContent:' '+n}):'');b.setAttribute('aria-pressed',r===room);return b}));
  rooms.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center'});
  done.disabled=!items.length;
  if(!items.length){list.replaceChildren(make('div',{className:'empty'},make('h3',{textContent:'Say what you see'}),make('p',{textContent:'“Kitchen, remove and replace 120 square feet of drywall”'}),make('p',{textContent:'“Master bedroom, carpet and pad, 15 by 20”'}),make('p',{className:'quiet',textContent:'Say a room name to switch rooms. In this demo, tap the mic to play a scripted line.'})));return}
  const kids=[];
  for(const r of [K,L]){const own=has(r);if(!own.length)continue;
    const h=make('h3',{},r+' ',make('span',{textContent:own.length}));h.dataset.room=r;kids.push(h);
    if(r===K&&sketch)kids.push(make('p',{className:'size',textContent:'14′ × 12′, 168 SF floor'}));
    kids.push(make('ul',{},...own.map(i=>{const isNew=fresh.includes(i),li=make('li',{className:isNew?'fresh':''});li.style.setProperty('--c',colors[i.kind]);
      if(i.photo)li.append(make('img',{src:'assets/web/scope-room.webp',alt:'',width:44,height:44}));
      li.append(make('div',{},i.name,make('span',{textContent:i.kind+(isNew?i.changed?', just changed':', just added':'')})));
      if(i.qty!=null)li.append(make('b',{},String(i.qty),make('small',{textContent:' '+i.unit})));
      else if(i.name==='Remove Baseboard'){const b=make('button',{type:'button',textContent:'Add qty',onclick:drawRoom});b.setAttribute('aria-label','Add qty for Remove Baseboard');li.append(b)}
      else li.append(make('em',{textContent:'No size yet'}));
      i.li=li;return li})))}
  const sum=u=>{const n=items.reduce((t,i)=>t+(i.unit===u&&i.qty||0),0);return n?` · ${+n.toFixed(1)} ${u}`:''};
  kids.push(make('p',{className:'total',textContent:plural(items.length,'line')+sum('LF')+sum('EA')}));
  list.replaceChildren(...kids)}
const show=(r,li)=>{const e=li||list.querySelector(`[data-room="${r}"]`);if(e)list.scrollTo({top:li?Math.max(0,e.offsetTop+e.offsetHeight-list.clientHeight+16):e.offsetTop-8,behavior:calm?'auto':'smooth'})};
async function add(rows,to,extra={}){
  const me=run,fresh=[];
  for(const [name,kind,qty,unit] of rows){const i={room:to,name,kind,qty,unit,...extra};items.push(i);fresh.push(i);draw(fresh);show(to,i.li);
    if(!calm)i.li.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.2,.8,.2,1)'});
    await pause(210);if(me!==run)return}}

// ---- What to try next. The app's own buttons do the same things.
const steps=[
  [()=>line<1,()=>script[0].ask,()=>speak()],
  [()=>line<2,()=>script[1].ask,()=>speak()],
  [()=>!photo,()=>'Add a photo of the living room',()=>look()],
  [()=>!sketch,()=>'Sketch the kitchen for a size',()=>drawRoom()],
  [()=>!review,()=>'Ask AI what’s missing',()=>second()],
  [()=>!ended,()=>'Finish the scope sheet',()=>finish()],
  [()=>true,()=>'Start over',()=>{reset();next.focus()}]];
function guide(){next.firstElementChild.textContent=steps.find(s=>s[0]())[1]();next.hidden=busy;mic.setAttribute('aria-disabled',!busy&&line>=script.length);for(const b of dock.querySelectorAll('.side'))b.setAttribute('aria-disabled',busy||photo)}
next.addEventListener('click',()=>{if(!busy)steps.find(s=>s[0]())[2]()});

// ---- Talking. The meter is the app's: sound enters in the middle and travels outward.
const profile=[.25,.33,.5,.42,.67,.83,.58,.75,.92,1,.92,.67,.92,.67,.42,.58,.33,.5,.25],past=new Array(10).fill(0);let loud=0,beat=0;
function bars(){const g=meter.getContext('2d'),d=2;g.clearRect(0,0,meter.width,meter.height);g.fillStyle='#5fd6c6';
  profile.forEach((p,i)=>{const far=Math.abs(i-9),n=Math.max(1,Math.min(10,Math.round(p*(.18+.82*past[far])*10)));g.globalAlpha=1-far*.06;for(let k=0;k<n;k++)g.fillRect((i*13)*d,(24-(n*5-2)/2+k*5)*d,8*d,3*d)})}
function listen(on){clearInterval(beat);past.fill(0);loud=0;pop.classList.toggle('hearing',on);mic.setAttribute('aria-label',on?'Skip ahead':'Start talking');bars();
  if(on&&!calm)beat=setInterval(()=>{const aim=.35+.65*Math.abs(Math.sin(performance.now()/170)*Math.sin(performance.now()/410));loud+=(aim-loud)*(aim>loud?.75:.3);past.unshift(loud);past.pop();bars()},50)}
async function speak(){
  if(busy||line>=script.length)return;const me=++run,s=script[line];if(document.activeElement===next)mic.focus();
  busy=true;hurry=false;room=s.room;draw();said.textContent='';guide();listen(true);tell(`Listening, adding to ${s.room}`);
  for(const w of s.text.split(' ')){said.textContent+=(said.textContent?' ':'')+w;said.scrollTop=1e4;await pause(/[.,]$/.test(w)?260:125);if(me!==run)return}
  await pause(300);if(me!==run)return;listen(false);pop.classList.add('thinking');tell('AI is working out the lines');await pause(850);if(me!==run)return;
  let text;
  if(s.add){room=s.to;await add(s.add,s.to);if(me!==run)return;text=`Now in ${s.to} · Added ${plural(s.add.length,'line')}`}
  else{room=s.to;let i=items.find(i=>i.name==='Air Mover'&&i.room===K);if(i){i.qty=s.set;i.changed=true;draw([i]);show(K,i.li)}text=`${s.to===L?'Now in Living Room':'Kitchen'} · Changed 1 line`}
  line++;hurry=false;await pause(500);if(me!==run)return;busy=false;pop.classList.remove('thinking');said.textContent='';tell(text);guide()}
mic.addEventListener('click',()=>{if(busy)hurry=true;else speak()});

// ---- Panels that slide up from the bottom, as in the app
let after=null;
function lift(title,sub,body,buttons,onclose){
  const h=make('h3',{id:'panel-h',textContent:title,tabIndex:-1});panel.replaceChildren(make('div',{className:'body'},h,...(sub?[make('p',{className:'quiet',textContent:sub})]:[]),...body),make('div',{className:'acts'},...buttons));
  after=onclose||null;screen.inert=true;panel.hidden=scrim.hidden=false;h.focus({preventScroll:true});
  if(!calm){panel.animate([{transform:'translateY(100%)'},{transform:'none'}],{duration:380,easing:'cubic-bezier(.2,.8,.2,1)'});scrim.animate([{opacity:0},{opacity:1}],{duration:250})}}
function drop(){if(panel.hidden)return;panel.hidden=scrim.hidden=true;screen.inert=false;panel.replaceChildren();const f=after;after=null;f?.();guide();if(!busy)next.focus({preventScroll:true})}
const btn=(text,main,onclick)=>make('button',{type:'button',className:main?'main':'',textContent:text,onclick});
scrim.addEventListener('click',drop);
pop.addEventListener('cancel',e=>{if(!panel.hidden){e.preventDefault();drop()}});

async function look(){
  if(busy||photo)return;const me=++run;busy=true;hurry=false;if(document.activeElement===next)mic.focus();guide();pop.classList.add('thinking');tell('Looking at your photo');await pause(1100);if(me!==run)return;
  busy=false;pop.classList.remove('thinking');tell('The AI suggested lines from the photo');guide();
  const boxes=[],go=btn('',true,async()=>{const rows=boxes.filter(b=>b.box.checked).map(b=>b.row);photo=true;after=null;drop();if(!rows.length)return;
    const mine=++run;busy=true;room=L;guide();mic.focus({preventScroll:true});await add(rows,L,{photo:true});if(mine!==run)return;busy=false;tell(`Living Room · Added ${plural(rows.length,'line')} from the photo`);guide()});
  const count=()=>{const n=boxes.filter(b=>b.box.checked).length;go.textContent=n?`Add ${n}`:'Add none'};
  const groups=found.map(([name,rows])=>{const of=make('span'),own=[],f=make('fieldset',{},make('legend',{},name,of));
    for(const row of rows){const box=make('input',{type:'checkbox',checked:!row[5]});own.push(box);boxes.push({box,row});f.append(make('label',{},box,make('span',{},row[0],make('small',{textContent:row[4]})),row[2]?make('b',{textContent:`${row[2]} ${row[3]}`}):''))}
    const tally=()=>{of.textContent=` ${own.filter(b=>b.checked).length} of ${own.length}`;count()};f.addEventListener('change',tally);tally.call();return f});
  count();
  lift('Add from photo','Check each line against what you see. Sizes are left for you to measure.',[make('img',{className:'shot',src:'assets/web/scope-room.webp',alt:'Sample photo of a gutted living room with open framing',width:176,height:176}),...groups],[btn('Not now',false,drop),go])}
for(const b of dock.querySelectorAll('.side'))b.addEventListener('click',look);

function drawRoom(){
  if(busy||sketch)return;let door=false;
  const plan=make('div',{className:'plan-view'}),floor=make('b',{textContent:'168 SF'}),along=make('b',{textContent:'52 LF'});
  plan.innerHTML='<svg viewBox="0 0 280 236" role="img" aria-label="Kitchen, 14 by 12 feet"><rect class="room" x="35" y="30" width="210" height="176"/><path class="wall" pathLength="1" d="M35 30H245V206H35Z"/><g class="doorway"><path class="hole" d="M120 30H160"/><path class="leaf" d="M120 30V70A40 40 0 0 0 160 30"/></g><text x="140" y="18">A 14′</text><text x="140" y="228">C 14′</text><text x="266" y="122">B 12′</text><text x="14" y="122">D 12′</text></svg>';
  const go=btn('Add the door',true,()=>{
    if(!door){door=true;plan.classList.add('with');along.textContent='49.3 LF';go.textContent='Use 49.3 LF';news.textContent='Door added. 49.3 linear feet along the floor.';return}
    sketch=true;room=K;const i=items.find(i=>i.name==='Remove Baseboard');if(i){i.qty=49.3;i.changed=true}draw(i?[i]:[]);tell(i?'Baseboard filled in from the sketch':'Kitchen sketch saved');drop();if(i)show(K,i.li)});
  lift('Kitchen','Two walls and a door give you the baseboard and the floor.',[plan,make('dl',{className:'nums'},make('div',{},make('dt',{textContent:'Floor'}),make('dd',{},floor)),make('div',{},make('dt',{textContent:'Along the floor'}),make('dd',{},along)))],[btn('Not now',false,drop),go])}

async function second(){
  if(busy)return;const me=++run;busy=true;hurry=false;if(document.activeElement===next)mic.focus();guide();pop.classList.add('thinking');tell('AI is reviewing the sheet');await pause(1200);if(me!==run)return;
  busy=false;review=true;pop.classList.remove('thinking');tell('AI review: 2 suggestions');guide();const kept=[];
  const cards=advice.map(([row,why])=>{const card=make('div',{className:'tip'}),pick=yes=>{if(yes)kept.push(row);
      const other=[...panel.querySelectorAll('.tip:not(.off)')].find(c=>c!==card);card.classList.add('off');card.replaceChildren(make('p',{},yes?`Added: ${row[0]}`:`Skipped: ${row[0]}`));news.textContent=card.textContent;(other?.querySelector('.yes')??panel.querySelector('.acts button')).focus()},
      skip=btn('Skip',false,()=>pick(false)),yes=btn('Apply',false,()=>pick(true));yes.className='yes';skip.setAttribute('aria-label',`Skip ${row[0]}`);yes.setAttribute('aria-label',`Apply ${row[0]}`);
    card.append(make('p',{className:'miss',textContent:'Missing'}),make('p',{className:'what',textContent:`Add ${row[0]}, ${row[2]} ${row[3]} in Kitchen`}),make('p',{className:'quiet',textContent:why}),make('div',{},skip,yes));return card});
  lift('2 suggestions','Nothing changes until you tap Apply.',cards,[btn('Done',false,drop)],()=>{if(kept.length){const mine=run;room=K;busy=true;guide();add(kept,K).then(()=>{if(mine!==run)return;busy=false;tell(`Kitchen · Added ${plural(kept.length,'line')}`);guide();if(document.activeElement===document.body)next.focus({preventScroll:true})})}else tell('Nothing changed')})}

function finish(){
  if(busy||!items.length)return;ended=true;const got=q=>items.some(i=>q.test(i.name)),names=[K,L].filter(r=>has(r).length),blank=items.filter(i=>i.qty==null);
  const cap=s=>s[0].toUpperCase()+s.slice(1),join=a=>cap(a.filter(Boolean).join(', '));
  const facts=[['Rooms',names.join(', ')],['Damage',join([got(/Flood|Ceiling/)&&'drywall',got(/Baseboard/)&&'baseboard',got(/Cabinets/)&&'base cabinets',got(/Studs/)&&'exposed studs',got(/Subfloor/)&&'subfloor'])||'None listed'],
    ['Work',join([got(/^Remove|Flood/)&&'tear-out',got(/^Clean/)&&'cleaning',got(/Antimicrobial/)&&'antimicrobial treatment',got(/Mover|Dehu/)&&'structural drying',got(/Haul/)&&'debris hauling'])],['Sheet',list.querySelector('.total').textContent]];
  lift('Finish the scope sheet','The app turns this into a PDF with every room, sketch and photo.',[make('dl',{className:'facts'},...facts.map(([a,b])=>make('div',{},make('dt',{textContent:a}),make('dd',{textContent:b})))),
    ...(blank.length?[make('p',{className:'what',textContent:'Worth checking first'}),make('p',{className:'quiet',textContent:`${plural(blank.length,'line')} ${blank.length===1?'has':'have'} no size: ${blank.map(i=>i.name).join(', ')}.`})]:[])],
    [btn('Keep editing',false,drop),btn('Start over',true,()=>{after=null;drop();reset();next.focus()})])}
done.addEventListener('click',finish);
dark.addEventListener('click',()=>dark.setAttribute('aria-pressed',pop.classList.toggle('night')));

function reset(){run++;busy=hurry=photo=sketch=review=ended=false;items=[];room='General Area';line=0;after=null;panel.hidden=scrim.hidden=true;screen.inert=false;pop.classList.remove('thinking');listen(false);said.textContent='';news.textContent='';state.textContent='Adding to General Area · AI ready';draw();list.scrollTop=0;guide()}
if(pop.showModal){open.hidden=false;open.addEventListener('click',()=>{reset();pop.showModal();next.focus();document.querySelectorAll('video').forEach(v=>v.pause())});pop.addEventListener('close',()=>{run++;listen(false)})}
}
