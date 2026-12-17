'use strict'
const D=ReaderSpeech,screenEl=$('screen'),sheet=$('sheet')
let view='hangar',run=null,mic='off',last=0,misses=0,coach=false,context
let subscreen=null,offered=false
const num=n=>String(n).padStart(2,'0')
const photo=i=>'<div aria-hidden="true" class="photo art'+i+'"></div>'
const brand='<div class="brand"><svg viewBox="0 0 56 34" fill="currentColor"><path d="M0 32L32 2H54L46 10H34L12 32ZM19 32L38 14H45L35 32Z"/></svg>Afterburn</div>'
const btn=(act,ic,label='',title='',cls='')=>'<button data-do="'+act+'" class="'+cls+'" title="'+(title||label)+'" aria-label="'+(title||label)+'">'+(ic?icon(ic):'')+label+'</button>'
const tag=(title,sub)=>'<div class="eyebrow">'+title+'</div><h2>'+sub+'</h2>'
function unlock(){
 try{context??=new AudioContext();context.resume()}catch{}
}
function tone(...notes){
 if(!save.sound||!context)return
 notes.forEach((f,i)=>{
  const osc=context.createOscillator(),g=context.createGain(),t=context.currentTime+.08*i
  osc.type='sine';osc.frequency.value=f
  g.gain.setValueAtTime(.034,t);g.gain.exponentialRampToValueAtTime(.0001,t+.22)
  osc.connect(g);g.connect(context.destination);osc.start(t);osc.stop(t+.24)
 })
}
function counters(){
 return '<span class="credit" title="Credits">'+icon('coin')+'<b id="credits">'+save.credits+'</b></span>'+btn('games','pad','<b id="tickets">'+save.tickets+'</b>','Arcade','arcade')+btn('settings','sliders','','Settings')
}
function switchTo(v){
 D.stop();run=null;mic='off';view=v
 sheet.close();subscreen=null;document.body.className=v
 window.scrollTo(0,0);persist()
}
function home(i=save.sel){
 save.sel=i;switchTo('hangar')
 const b=saga[i],k=i*5+save.cursors[i],p=progress(k)
 const dueCount=queue().length
 screenEl.innerHTML='<header>'+brand+'<nav>'+btn('due','review',dueCount?' '+dueCount:'','Recall','recall '+(dueCount?'due':''))+btn('log','log','','Flight log')+counters()+'</nav></header>'+
 '<section id="hero">'+photo(i)+'<div class="fade"></div><div class="ticks"></div><div class="crosshair"></div>'+
 '<div class="spec">'+icon('jet')+' '+b.code+' &nbsp; / &nbsp; '+b.hero+'</div>'+
 '<div class="copy"><div class="eyebrow"><em></em> EPIC '+num(i+1)+' &nbsp; / &nbsp; '+b.idea+'</div><h1>'+b.title.split(' ').slice(0,-1).join(' ')+'<br>'+b.title.split(' ').at(-1)+'</h1>'+
 '<div class="operation"><button data-do="launch" class="launch">'+icon('play')+(p.done?'Report':p.pos?'Resume':'Launch')+'</button>'+btn('map','book','','Chapters')+'</div></div></section>'+
 '<section id="selection"><div class="strip"><span>MISSIONS &nbsp; / &nbsp; 08</span><hr><span>'+num(save.xp)+' XP</span></div><div id="tiles">'+saga.map((s,j)=>{
 const complete=s.acts.filter((_,u)=>progress(5*j+u).done).length
 return '<button data-do="select:'+j+'" class="tile '+(i===j?'picked':'')+'" aria-pressed="'+(i===j)+'">'+photo(j)+'<span>'+num(j+1)+'</span><strong>'+s.title+'</strong><small style="width:'+complete*20+'%"></small></button>'
 }).join('')+'</div></section>'+(unsaved?'<aside>Storage unavailable</aside>':'')
}
function popup(title,body,kind=''){
 if(!sheet.open){
  subscreen=mic==='live'||mic==='speaking'||mic==='loading'
  D.stop()
 }
 sheet.innerHTML='<div class="strip">'+title+btn('close','close','','Close')+'</div>'+body
 sheet.className=kind
 if(!sheet.open)sheet.showModal()
 sheet.scrollTop=0
}
function dismiss(){
 stopArcade();D.stop();sheet.close()
 if(subscreen&&run)listen()
 subscreen=null;last=performance.now()
}
function map(){
 const i=save.sel
 popup(saga[i].title,saga[i].acts.map((a,j)=>{
  let k=i*5+j,p=progress(k)
  return '<button class="row" data-do="stage:'+k+'"><span>'+num(j+1)+'</span><b>'+beats[j]+'</b><small>'+a.name+'</small>'+icon(certified(k)?'medal':p.done?'check':p.pos?'bookmark':'next')+'</button>'
 }).join(''))
}
function settings(){
 popup('Settings','<div class="opts">'+[0,1,2].map(n=>btn('size:'+n,'','Aa','Type size '+(n+1),'sz'+n+(save.size===n?' on':''))).join('')+btn('marks','','ă ē','Phonics',save.marks?'on':'')+btn('sound',save.sound?'speaker':'mute','','Effects')+'</div><h3>Coach</h3><div class="opts">'+[0,5,8,12].map(n=>btn('delay:'+n,'',n?n+'s':'Off','Spoken cue '+n,save.delay===n?'on':'')).join('')+'</div>'+
 '<div class="opts">'+btn('log','log','Log')+btn('due','review','Recall')+(run?btn('pass','skip','Pass'):'')+'</div>')
}
function log(){
 const words=Object.values(save.words).filter(r=>r.due!==null).sort((a,b)=>a.due-b.due)
 popup('Flight log', '<div class="opts">'+btn('download','download','Data')+btn('due','review','Due · '+queue().length)+'</div>'+
 '<section class="audit"><table><tr><th>Stage</th><th>Solo</th><th>Help</th><th>Pass</th><th>Build</th><th>Story</th><th>Stored</th></tr>'+
 stages.filter(a=>{let p=progress(a.k);return p.pos||p.done||p.build||p.marked.length}).map(a=>{
 let p=progress(a.k),t=targets(a.k)
 return '<tr><td><button data-do="stage:'+a.k+'">'+num(a.i+1)+' / '+(a.j+1)+(certified(a.k)?' ★':'')+'</button></td><td>'+p.reads+'</td><td>'+p.guided+'</td><td>'+p.skips+'</td><td>'+(p.build?'✓':'–')+'</td><td>'+(p.quiz?'✓':'–')+'</td><td>'+t.filter(r=>r.level>=4&&!due(r)).length+'/'+t.length+'</td></tr>'
 }).join('')+'</table><table><tr><th>Word</th><th>Solo</th><th>Help</th><th>Pass</th><th>Miss</th><th>Recall</th><th>Next</th></tr>'+
 words.map(r=>'<tr><td>'+r.w+'</td><td>'+r.reads+'</td><td>'+r.help+'</td><td>'+r.skip+'</td><td>'+r.miss+'</td><td>'+Math.min(r.level,4)+'/4</td><td>'+(due(r)?'Due':new Date(r.due).toLocaleDateString())+'</td></tr>').join('')+'</table></section>','wide')
}
function download(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(save,null,2)],{type:'application/json'}))
 a.download='afterburn-log.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
function layout(a,content,controls,kind=''){
 screenEl.innerHTML='<header>'+btn('home','back','','Hangar')+'<strong>'+saga[a.i].title+'</strong><nav>'+counters()+'</nav></header>'+
 '<div class="cockpit '+kind+'"><section class="side">'+photo(a.i)+'<div class="chart">'+saga[a.i].acts.map((x,i)=>'<button data-do="map" class="'+(i===a.j?'current':'')+'"><i></i>'+beats[i]+(progress(a.i*5+i).done?icon('check'):'')+'</button>').join('')+'</div></section>'+
 '<section class="work"><div id="content">'+content+'</div><footer>'+controls+'</footer></section></div>'
}
function enter(k){
 const a=stages[k],p=progress(k)
 save.sel=a.i;save.cursors[a.i]=a.j
 if(p.pos>=a.words.length&&!p.done)return quiz(k)
 if(p.done)return report(k)
 if(!p.build&&!p.pos)return build(k)
 story(k)
}
let buildState
function build(k){
 switchTo('building')
 const a=stages[k],w=a.focus[0],bits=parts[w]
 buildState={k,w,bits,n:0,miss:false};let order=shuffle(bits.map((_,i)=>i))
 if(order.every((x,i)=>x===i))order.reverse()
 layout(a,tag(beats[a.j]+' / '+a.name,'Assembly')+
 '<div class="target">'+btn('model','speaker','','Hear the sounds')+bits.map((s,i)=>'<button class="part" data-do="sample:'+i+'">'+s+'</button>').join('')+'</div>'+
 '<div class="bank">'+order.map(i=>btn('part:'+i,'',bits[i],'Place '+bits[i],'unit')).join('')+'</div>',
 btn('model','chips','Blend')+btn('start:'+k,'right','Read','','main'))
 model()
}
function sample(i,done){
 const b=buildState
 D.speak('',done,'part'+b.w+String.fromCharCode(i+97))
}
function model(){
 const b=buildState
 function play(i){
  if(b!==buildState||view!=='building'||sheet.open)return
  const cells=document.querySelectorAll('.part')
  cells.forEach((el,j)=>{el.classList.remove('blank');el.classList.toggle('hearing',i===j)})
  if(i===cells.length){
   D.speak(b.w,ok=>{if(ok&&b===buildState&&!b.n)cells.forEach(c=>c.classList.add('blank'))})
   return
  }
  sample(i,ok=>{if(ok)play(i+1)})
 }
 play(0)
}
function part(i,el){
 const b=buildState
 document.querySelectorAll('.part').forEach(c=>c.classList.remove('hearing'))
 if(b.bits[i]!==b.bits[b.n]){
  b.miss=true;el.classList.add('wrong');setTimeout(()=>el.classList.remove('wrong'),360)
  sample(b.n);return
 }
 el.disabled=true
 document.querySelectorAll('.part')[b.n++].classList.add('fit')
 if(b.n!==b.bits.length)return sample(i)
 const p=progress(b.k)
 if(!b.miss&&!p.build){p.build=true;award(3)}
 persist()
 D.speak(b.w)
 document.querySelector('.bank').innerHTML=btn('build:'+b.k,'retry',b.miss?'Retry':'','Replay')+btn('start:'+b.k,'play','Read','','main')
}
function story(k,repeat=false){
 switchTo('reading')
 const a=stages[k],p=progress(k)
 let start=repeat?(p.repeat??0):0,end=repeat?a.words.findIndex(x=>x.y>=a.words[start].y+4):a.words.length
 if(end<0)end=a.words.length
 run={a,p,mode:repeat?'echo':'story',list:a.words.slice(start,end),pos:repeat?0:p.pos,start,pending:repeat?{}:p.pending}
 mount()
}
function mount(){
 const {a,mode}=run
 layout(a,'<div class="strip"><span id="act"></span><span id="pages"></span></div><div class="meter"><div id="fill"></div></div><div id="verse"></div>',
 btn('mic','mic','','Microphone','mic')+btn('help','speaker','−2','Pronounce','help')+'<strong id="streak"></strong>'+btn('pass','skip','','Pass without credit'),mode)
 show()
 listen()
}
function current(){return run.list[run.pos].w}
function show(){
 const r=run,{mode,a,pos,list,pending}=r
 const w=current(),y=list[pos].y
 const first=Math.floor(y/4)*4
 $('act').textContent=mode==='story'?beats[a.j]+' / '+a.name:mode==='echo'?'Reflight':'Recall'
 $('pages').textContent=(pos+1)+' / '+list.length
 $('fill').style.width=(100*pos/list.length)+'%'
 $('credits').textContent=save.credits;$('tickets').textContent=save.tickets
 $('streak').innerHTML=save.streak?icon('bolt')+' '+save.streak:''
 const root=$('verse')
 root.className='size'+save.size
 if(mode==='review'){
  root.innerHTML='<div class="flash"><span class="word active" data-do="help">'+letters(w,pending.help?2:0)+'</span></div>'
 }else{
  let at=a.words.findIndex(x=>x.y===first)-r.start
  root.innerHTML=a.lines.slice(first,first+4).map((l,j)=>{
   let line='',previous=0
   for(let m of tokens(l)){
    let state=at===pos?'active':at<pos?'past':''
    let level=state==='past'?0:rating(clean(m[0]))
    line+=l.slice(previous,m.index)+'<span class="word '+state+'" '+(at===pos?'data-do="help"':'')+'>'+letters(m[0],level)+'</span>'
    previous=m.index+m[0].length;at++
   }
   return '<div class="line '+(first+j===y?'now':'')+'">'+line+l.slice(previous)+'</div>'
  }).join('')
 }
 root.querySelector('.active')?.scrollIntoView({block:'nearest'})
 let help=document.querySelector('.help')
 help.innerHTML=icon('speaker')+(pending.help?'':'−'+Math.min(save.credits,2))
 last=performance.now();misses=0;coach=!!pending.help
}
function listen(){
 const r=run
 if(!r)return
 D.start({getWords:()=>r.list.slice(r.pos,r.pos+(r.mode==='review'?1:52)).map(v=>v.w),onRead:n=>{if(r===run)advance(n)},onMiss:()=>{
  if(r!==run||r.pending.help)return
  const entry=record(current())
  if(++misses===1){
   r.pending.missed=true
   // One mismatch can be ASR noise. Schedule a check without destroying prior interval history.
   let p=progress(owner())
   if(!p.marked.includes(entry.w))p.marked.push(entry.w)
   entry.miss++
   if(entry.due===null)entry.due=Date.now()
   persist()
  }else if(misses===2){
   note('miss')
   if(save.delay)assist(false)
  }
 },onStatus:s=>{
  if(r!==run)return
  mic=s;last=performance.now()
  let el=document.querySelector('.mic')
  if(el){
   el.className='mic '+s
   el.innerHTML=icon(({loading:'wait',live:'mic',speaking:'chips',off:'off'})[s]||'warning')
   label(el,({loading:'Loading',live:'Pause',speaking:'Example',off:'Listen',blocked:'Allow microphone and retry',error:'Retry'})[s])
  }
 }})
}
function owner(){
 if(run.mode!=='review')return run.a.k
 return run.list[run.pos].k
}
function note(reason){
 const r=run
 track(owner(),current(),reason)
 if(r.mode==='story'){
  const y=Math.floor(r.list[r.pos].y/4)*4
  r.p.repeat=r.list.findIndex(x=>x.y===y)
 }
 persist()
}
function assist(manual,split=false){
 if(!run||mic==='speaking')return
 const r=run,w=current(),pending=r.pending
 const blended=split&&Object.hasOwn(parts,w)
 const example=done=>D.speak(blended?'':w,done,blended?'blend'+w:w)
 if(!pending.help){
  pending.help=true;pending.manual=manual
  const cost=manual?Math.min(save.credits,2):0
  save.credits-=cost;note('help');show()
  example(ok=>{
   if(!ok&&cost&&!pending.refunded){
    pending.refunded=true;save.credits+=cost;persist()
    if($('credits'))$('credits').textContent=save.credits
   }
  })
 }else example()
}
setInterval(()=>{
 if(run&&mic==='live'&&!document.hidden&&!sheet.open&&!coach&&save.delay&&!D.busy()&&performance.now()-last>=save.delay*1000)assist(false)
},300)
function advance(n,skip=false){
 const r=run
 if(!r)return
 for(let i=0;i<n&&r.pos<r.list.length;i++){
  let w=current(),entry=record(w),solo=!r.pending.help&&!skip
  if(skip){note('skip');save.streak=0}
  if(r.mode==='story'){
   if(skip)r.p.skips++
   else if(solo)r.p.reads++
   else r.p.guided++
   if(r.a.focus.includes(w))track(r.a.k,w,'focus')
  }
  if(!skip){
   if(solo){entry.reads++;entry.seen=Date.now()}
   if(r.mode==='review'&&solo&&!r.pending.missed){recall(entry);r.recalled++}
   readCredit(solo)
  }
  r.pos++;r.pending={}
  if(r.mode==='story'){r.p.pos=r.pos;r.p.pending=r.pending}
 }
 persist()
 if(r.pos===r.list.length){
  if(r.mode==='story')return quiz(r.a.k)
  if(r.mode==='review')return r.from==null?reviewSummary(r):report(r.from)
  return report(r.a.k)
 }
 show()
 if(skip)D.reset()
}
let question
function quiz(k){
 switchTo('quiz')
 const a=stages[k],p=progress(k)
 question={k,errors:0,order:shuffle([0,1,2])}
 layout(a,tag('Debrief / '+beats[a.j],a.q)+'<div class="options">'+question.order.map((j,i)=>'<div>'+btn('answer:'+j,'',a.choices[j],'Answer '+(i+1))+btn('ask:'+j,'speaker','','Hear option '+(i+1))+'</div>').join('')+'</div>',
 btn('ask:-1','speaker','Question')+btn('rerun:'+k,'retry','','Reread'))
 ask(-1)
}
function ask(j){
 let a=stages[question.k]
 D.speak(j===-1?a.q:a.choices[j],undefined,'quiz'+a.focus[0]+String.fromCharCode(j+98))
}
function answer(j,el){
 const {k}=question,p=progress(k)
 p.answers++
 if(j!==0){
  question.errors++;el.classList.add('wrong');el.disabled=true;tone(180)
  persist();return
 }
 if(!question.errors&&!p.quiz){award(6);p.quiz=true}
 p.checks++
 if(!p.bonus){save.tickets++;award(10);p.bonus=true}
 p.done=true
 stages[k].focus.forEach(w=>track(k,w,'focus'))
 tone(520,660,830)
 persist()
 const items=targets(k).filter(r=>due(r))
 if(items.length)return review(items,k)
 report(k)
}
function review(items=queue(),from=null){
 const list=shuffle(items.slice(0,8)).map(r=>({
  w:r.w,k:from??stages.find(a=>progress(a.k).marked.includes(r.w))?.k??0
 }))
 if(!list.length)return reviewSummary({recalled:0,list})
 switchTo('reading')
 run={list,a:stages[list[0].k],pos:0,pending:{},mode:'review',from,recalled:0}
 mount()
}
function reviewSummary(r){
 switchTo('summary')
 const next=Object.values(save.words).filter(w=>w.due).sort((a,b)=>a.due-b.due)[0]
 const count=queue().length
 layout(stages[save.sel*5],tag('Recall',r.list.length?r.recalled+' / '+r.list.length:count?'Due · '+count:next?new Date(next.due).toLocaleDateString():'All clear')+
 '<div class="chips">'+r.list.map(x=>'<span>'+x.w+' '+(due(record(x.w))?'↻':'✓')+'</span>').join('')+'</div>',
 btn('home','back','Hangar')+(count?btn('due','review','Recall · '+count,'','main'):btn('launch','right','Launch','','main')))
}
function report(k){
 switchTo('summary')
 const p=progress(k),a=stages[k],tt=targets(k),dueWords=tt.filter(r=>due(r))
 const next=k+1
 layout(a,tag(beats[a.j]+' / '+a.name,certified(k)?'Mastered':'Landed')+
 '<div class="opts">'+btn('build:'+k,p.build?'check':'chips','Build')+btn('quiz:'+k,p.quiz?'check':'review','Story')+btn('echo:'+k,'retry','Reflight')+'</div>'+
 '<div class="chips">'+tt.map(r=>'<span class="'+(due(r)?'waiting':'')+'">'+r.w+' '+(due(r)?'↻':r.level>=4?'★':Math.min(4,r.level)+'/4')+'</span>').join('')+'</div>',
 (dueWords.length?btn('retry:'+k,'review','Recall · '+dueWords.length):btn('rerun:'+k,'retry','Reread'))+
 (next<stages.length?btn('stage:'+next,'right',next%5===0?'Epic '+num(a.i+2):beats[a.j+1],'','main'):btn('home','jet','Hangar','','main')))
}
function replay(k){
 let p=progress(k)
 p.pos=0;p.pending={};p.done=false
 story(k)
}
function command(el){
 const [op,value]=el.dataset.do.split(':'),n=Number(value),k=5*save.sel+save.cursors[save.sel]
 unlock()
 if(op==='select'){tone(370,490);home(n)}
 else if(op==='home')home()
 else if(op==='launch'){
  // Offer scheduled work at the start of a later visit, with an easy way into the story.
  const ripe=queue().filter(r=>r.level>0||r.due<Date.now()-3600000)
  if(!offered&&ripe.length){
   offered=true
   popup('Recall · '+ripe.length,'<div class="opts">'+btn('stage:'+k,'jet','Launch')+btn('due','review','Recall','','main')+'</div>')
  }else enter(k)
 }
 else if(op==='map')map()
 else if(op==='stage')enter(n)
 else if(op==='start')story(n)
 else if(op==='model')model()
 else if(op==='part')part(n,el)
 else if(op==='sample')sample(n)
 else if(op==='help')assist(true,el.classList.contains('word'))
 else if(op==='mic'){if(['loading','live','speaking'].includes(mic))D.stop();else listen()}
 else if(op==='pass'){
  if(sheet.open)dismiss()
  advance(1,true)
 }
 else if(op==='close')dismiss()
 else if(op==='settings')settings()
 else if(op==='log')log()
 else if(op==='download')download()
 else if(op==='due')review()
 else if(op==='retry')review(targets(n).filter(r=>due(r)),n)
 else if(op==='quiz')quiz(n)
 else if(op==='ask')ask(n)
 else if(op==='answer')answer(n,el)
 else if(op==='echo')story(n,true)
 else if(op==='rerun')replay(n)
 else if(op==='build')build(n)
 else if(['marks','sound','delay','size'].includes(op)){
  save[op]=value===undefined?!save[op]:n
  persist();if(run)show();settings()
 }else arcadeCommand(op,n)
}
document.addEventListener('click',e=>{
 let el=e.target.closest('[data-do]')
 if(el&&!el.disabled)command(el)
})
sheet.oncancel=e=>{e.preventDefault();dismiss()}
sheet.onclick=e=>{
 if(e.target===sheet){
  let b=sheet.getBoundingClientRect()
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss()
 }
}
window.addEventListener('keydown',e=>{
 if(sheet.open||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
 if(e.key==='Escape'&&view!=='hangar'){home();return}
 if(view==='hangar'&&['ArrowRight','ArrowLeft'].includes(e.key))home((save.sel+(e.key==='ArrowRight'?1:7))%8)
 if(e.target.tagName!=='BUTTON'&&e.key==='Enter'&&view==='hangar'){unlock();enter(save.sel*5+save.cursors[save.sel])}
})
home()
