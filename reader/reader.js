'use strict'
const $=id=>document.getElementById(id)
const glyphs={
 back:'M11 5L4 12L11 19M4 12H21',close:'M5 5L19 19M5 19L19 5',skip:'M6 5L16 12L6 19ZM19 5V19',
 sliders:'M3 7H7M11 7H21M7 5H11V9H7ZM3 17H13M17 17H21M13 15H17V19H13Z',
 bookmark:'M6 3H18V21L12 16L6 21Z',
 medal:'M4 3H20C20 19 4 19 4 3ZM4 5H1Q0 11 7 11M20 5H23Q24 11 17 11M12 15V19M7 21H17',
 pad:'M8 5H16Q21 5 22 12L23 18Q21 22 17 18L15 15H9L7 18Q3 22 1 18L2 12Q3 5 8 5ZM5 11H9M7 9V13M15 12H15.2M18 10H18.2',
 glass:'M17 17L22 22M18 10a8 8 0 1 1-16 0a8 8 0 1 1 16 0',
 mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0ZM5 10v2a7 7 0 0 0 14 0v-2M12 19v3M9 22h6',
 off:'M10 3a3 3 0 0 1 5 2v5M9 9v3a3 3 0 0 0 5 2M5 10v2a7 7 0 0 0 12 5M19 13v-3M12 19v3M3 3l18 18',
 wait:'M12 3A9 9 0 1 1 3 12',warning:'M12 4L2 21H22ZM12 10V14M12 17v.1',
 speaker:'M3 9H7L13 4V20L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19',
 star:'M12 2L15 8.5L22 9.5L17 14.5L18 22L12 18L6 22L7 14.5L2 9.5L9 8.5Z',
 no:'M18 18A9 9 0 1 1 19 17ZM6 6L18 18',check:'M4 11L10 17L21 5',
 mute:'M3 9H7L13 4V20L7 15H3ZM17 9L22 15M22 9L17 15',retry:'M21 11A9 9 0 1 0 19 18M21 4V11H14'
}
function icon(name){return '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path fill="'+(name==='star'?'currentColor':'none')+'" d="'+glyphs[name]+'"/></svg>'}
function label(el,s){el.title=s;el.setAttribute('aria-label',s)}
document.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML=icon(el.dataset.icon);label(el,el.title)})
$('pad').innerHTML=icon('pad');$('glass').innerHTML=icon('glass')
$('brand').innerHTML=art.banner+'<span>Book</span><b>Buccaneers</b>'
let filter='all',reader=null,status='off',dialogState=null,loadNumber=0,toneContext
const memory='book.buccaneers.v1'
let save
try{save=JSON.parse(localStorage.getItem(memory))}catch{}
save??={gold:8,stars:0,tickets:0,goal:8,next:8,books:{},size:1,sound:true,showHints:true,delay:8,mastery:{},recent:[]}
function persist(){
 try{localStorage.setItem(memory,JSON.stringify(save))}catch{}
 $('gold').textContent=save.gold.toLocaleString('en-US')
 $('tickets').textContent=save.tickets
 $('play').classList.toggle('lit',save.tickets>0)
 label($('play'),'Arcade · '+save.tickets+' tickets')
}
function addCoins(n){
 if(!n)return
 save.gold=Math.max(0,save.gold+n)
 const el=$('award')
 el.className='';void el.offsetHeight
 el.className='pop'+(n<0?' minus':'')
 el.textContent=(n>0?'+':'')+n
 persist()
}
function audio(){
 try{toneContext??=new AudioContext();if(toneContext.state!=='running')toneContext.resume().catch(()=>{})}catch{}
}
function tone(...frequencies){
 if(!save.sound||!toneContext)return
 const ac=toneContext
 frequencies.forEach((hz,i)=>{
  let o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+i*.075
  o.frequency.value=hz;g.gain.setValueAtTime(.001,s);g.gain.linearRampToValueAtTime(.045,s+.01);g.gain.exponentialRampToValueAtTime(.0001,s+.145)
  o.connect(g).connect(ac.destination);o.start(s);o.stop(s+.15)
 })
}
function library(){
 const query=$('search').value.trim().toLowerCase()
 const grid=$('cards');grid.replaceChildren()
 for(const t of document.querySelectorAll('[data-filter]')){
  const f=t.dataset.filter
  t.classList.toggle('on',f===filter)
  t.disabled=f!=='all'&&!Object.values(save.books).some(b=>f==='done'?b.done:!b.done)
 }
 const sorted=BOOKS.slice().sort((a,b)=>(save.books[b.id]?.time||0)-(save.books[a.id]?.time||0))
 for(const b of sorted){
  const p=save.books[b.id]
  if(filter==='done'&&!p?.done||filter==='open'&&(!p||p.done)||!(b.title+' '+b.author).toLowerCase().includes(query))continue
  const card=document.createElement('button')
  const cover=art.cover(b.id),percent=p?Math.min(99,Math.floor(100*p.pos/b.count)):0
  card.className='card'
  card.style.setProperty('--color',cover.color)
  card.innerHTML='<div class="cover">'+cover.art+'<div class="byline"></div><div class="title"></div></div>'+(p?'<div class="medal">'+(p.done?icon('medal'):percent+'%')+'</div><div class="mark"></div>':'')
  card.querySelector('.title').textContent=b.title
  card.querySelector('.byline').textContent=b.author
  label(card,b.title+' · '+b.author+' · '+b.count.toLocaleString('en-US')+' words')
  card.onclick=()=>openBook(b)
  grid.append(card)
 }
 if(!grid.childElementCount)grid.innerHTML='<div id="nothing">'+icon('glass')+'</div>'
 fitTitles()
}
function fitTitles(){
 for(const el of document.querySelectorAll('.title')){
  let size=12
  el.style.fontSize=size+'cqw'
  while(size>6.5&&(el.scrollHeight>el.clientHeight+1||el.scrollWidth>el.clientWidth+1)){
   size-=.25;el.style.fontSize=size+'cqw'
  }
 }
}
function shelf(){
 loadNumber++;ReaderSpeech.stop()
 reader=null
 $('text').replaceChildren()
 if(filter!=='all')filter='all'
 $('bookBar').hidden=$('reader').hidden=true
 $('brand').hidden=$('shelf').hidden=false
 document.body.classList.remove('reading')
 $('search').value=''
 library()
 window.scrollTo(0,0)
}
async function openBook(book){
 const tick=++loadNumber
 audio()
 const script=document.createElement('script')
 script.src='books/'+book.id+'.js'
 const content=await new Promise(ok=>{
  script.onload=()=>ok(window.BOOK_CONTENT)
  script.onerror=()=>ok(null)
  document.head.append(script)
 })
 script.remove()
 if(tick!==loadNumber)return
 if(!content){
  dialog(book.title,'<button class="action" id="retry">'+icon('retry')+'</button>')
  $('retry').onclick=()=>{closeDialog(false);openBook(book)}
  return
 }
 const p=save.books[book.id]??={pos:0,reads:0,helps:0,passes:0,done:false}
 p.time=Date.now()
 let paragraphs=[],words=[],chapters=[]
 for(const [ci,c] of content.chapters.entries()){
  chapters.push({title:c.title,first:words.length})
  for(const text of c.paragraphs){
   const tokens=Array.from(text.matchAll(/[A-Za-z]+(?:[’'][A-Za-z]+)*/g))
   if(!tokens.length)continue
   const pi=paragraphs.length,first=words.length
   tokens.forEach(m=>words.push({word:m[0],ci,pi}))
   paragraphs.push({first,text,tokens})
  }
 }
 if(!words.length)throw Error('Missing words in '+book.title)
 reader={book,p,words,paragraphs,chapters,streak:0,lo:-1,hi:-1,current:-1,earned:0,miss:0,started:performance.now()}
 $('book').textContent=book.title
 $('shelf').hidden=$('brand').hidden=true;$('bookBar').hidden=$('reader').hidden=false
 document.body.classList.add('reading');window.scrollTo(0,0)
 persist()
 if(p.pos>=words.length)complete()
 else{showWord(true);listen()}
}
function decorate(el,word,tier){
 el.replaceChildren()
 const {cuts,marks,groups}=ReaderSpeech.hint(word)
 const colors=['#123248','#a82923','#00655c','#71347b']
 let n=0
 for(let i=0;i<word.length;i++){
  if(cuts.includes(i))n++
  const l=document.createElement('span');l.textContent=word[i]
  if(tier)l.style.color=colors[n%4]
  if(tier===2){
   if(marks[i])l.classList.add(marks[i])
   if(/[A-Zi]/.test(word[i]))l.classList.add('high')
   if(groups.some(([s,e])=>s<=i&&i<e))l.classList.add('pair')
  }
  el.append(l)
 }
}
function current(){return reader?.words[reader.p.pos]?.word}
function display(force=false){
 const r=reader
 if(!r||!current())return
 const idx=r.p.pos,{ci,pi,word}=r.words[idx]
 const target=$('text')
 const refresh=force||r.lo===-1||pi<r.lo||pi>=r.hi-2&&r.hi<r.paragraphs.length
 if(refresh){
  r.lo=Math.max(0,pi-4);r.hi=Math.min(r.paragraphs.length,pi+20)
  target.replaceChildren()
  for(let k=r.lo;k<r.hi;k++){
   const {first,text,tokens}=r.paragraphs[k]
   if(r.words[first].ci!==ci)continue
   const par=document.createElement('p')
   let last=0
   tokens.forEach((m,i)=>{
    par.append(text.slice(last,m.index));last=m.index+m[0].length
    const span=document.createElement('span');span.textContent=m[0];span.id='w'+(first+i)
    if(first+i<idx)span.className='read'
    par.append(span)
   })
   par.append(text.slice(last));target.append(par)
  }
  r.chapter=ci
 }else if(r.chapter!==ci)return display(true)
 for(let j=r.current;j>=0&&j<idx;j++){
  const past=$('w'+j)
  if(past){past.className='read';past.textContent=r.words[j].word;past.style.fontSize='';past.removeAttribute('aria-current')}
 }
 r.current=idx
 const el=$('w'+idx)
 if(!el){r.lo=-1;return display(true)}
 el.className='active';el.setAttribute('aria-current','true')
 const known=save.mastery['w'+word.toLowerCase()]||0
 const tier=!save.showHints?0:r.helped||r.miss?2:known>=4?0:known>=2?1:2
 decorate(el,word,tier)
 if(save.showHints)for(let i=idx+1;i<idx+10;i++){
  const next=$('w'+i)
  if(!next||next.childElementCount)continue
  const term=r.words[i].word
  if((save.mastery['w'+term.toLowerCase()]||0)>=4)continue
  const {cuts}=ReaderSpeech.hint(term)
  if(!cuts.length)continue
  let begin=0;next.replaceChildren()
  for(let end of [...cuts,term.length]){
   const piece=document.createElement('span')
   piece.style.color=next.childElementCount%2?'#476779':'#142f40'
   piece.textContent=term.slice(begin,end);begin=end
   next.append(piece)
  }
 }
 const viewport=$('window'),width=viewport.clientWidth
 target.style.setProperty('--size',Math.round(Math.min(33,Math.max(22,width*.035))*[.78,1,1.35][save.size])+'px')
 el.style.fontSize=''
 if(el.offsetWidth>width*.90)el.style.fontSize=(width*.89/el.offsetWidth)+'em'
 const top=Math.max(0,el.offsetTop+el.offsetHeight/2-viewport.clientHeight*.4)
 target.style.transition=refresh?'none':''
 target.style.transform='translateY(-'+top+'px)'
 $('toc').textContent=r.chapters[ci].title||String(ci+1)
 $('pages').textContent=(idx+1).toLocaleString('en-US')+' / '+r.words.length.toLocaleString('en-US')
 $('distance').style.width=100*idx/r.words.length+'%'
 updateHelp()
}
function updateHelp(){
 if(!reader)return
 const price=reader.helped?0:Math.min(2,save.gold)
 $('help').innerHTML=icon('speaker')+(price?'<span class="price">−'+price+' <span class="coin"></span></span>':'')
 label($('help'),price?'Hear this word · '+price+' coins':'Hear this word')
}
function showWord(force=false){
 const r=reader
 r.started=performance.now();r.helped=false;r.miss=0;r.prompted=false
 $('help').classList.remove('nudge')
 $('streak').innerHTML=Array.from({length:5},(_,i)=>'<span class="'+(i<r.streak%5?'shine':'')+'">'+icon('star')+'</span>').join('')
 $('goal').innerHTML=icon('pad')+(save.goal-save.next)+' / '+save.goal
 display(force)
}
function confetti(){
 for(let i=0;i<25;i++){
  let el=document.createElement('span');el.textContent='★';el.style.left=Math.random()*97+'%';el.style.animationDelay=Math.random()*.26+'s';$('confetti').append(el)
  setTimeout(()=>el.remove(),1800)
 }
}
function rewardTicket(){
 save.tickets++;save.goal=Math.min(25,save.goal+4);save.next=save.goal
 confetti();tone(524,660,784,1047)
}
function read(n,manual=false){
 const r=reader
 if(!r||!current())return
 const p=r.p
 let gain=0
 for(let j=0;j<n&&p.pos<r.words.length;j++){
  const term=current().toLowerCase(),key='w'+term,helped=r.helped&&j===0
  if(manual){p.passes++;r.streak=0}
  else{
   p.reads++
   if(helped){r.streak=0;save.mastery[key]=Math.max(0,(save.mastery[key]||0)-1)}
   else{
    gain+=2;r.streak++
    save.mastery[key]=Math.min(6,(save.mastery[key]||0)+1)
    if(r.streak%5===0){gain+=5;tone(784,988,1175);confetti()}
   }
   if(term.length>=2&&term.length<=11&&!save.recent.includes(term)){
    save.recent.push(term);save.recent=save.recent.slice(-18)
   }
   if(--save.next<=0)rewardTicket()
  }
  p.pos++
  if(p.pos<r.words.length&&r.words[p.pos].ci!==r.words[p.pos-1].ci&&!manual){gain+=10;confetti()}
 }
 p.time=Date.now();addCoins(gain);persist()
 if(p.pos>=r.words.length){complete();return}
 showWord()
}
function complete(){
 const p=reader.p
 if(!p.done){
  p.done=true
  if(p.reads){save.tickets++;addCoins(25);tone(392,523,659,784)}
  persist()
 }
 dialog(reader.book.title,'<div id="win">'+icon('medal')+'<div class="group"><button id="reread" title="Read again">'+icon('retry')+'</button><button id="return" title="Library">'+icon('back')+'</button></div></div>',shelf)
 $('reread').onclick=()=>{closeDialog(false);p.pos=0;persist();showWord(true);listen()}
 $('return').onclick=()=>closeDialog()
}
function setStatus(next){
 status=next
 const map={live:'mic',loading:'wait',speaking:'speaker',off:'off',blocked:'warning',error:'warning'}
 $('mic').className=status;$('mic').innerHTML=icon(map[status]||'off')
 label($('mic'),({live:'Listening · Tap to stop',loading:'Loading speech model',speaking:'Example',off:'Microphone off',blocked:'Microphone unavailable · Tap to retry',error:'Retry speech engine'})[status])
 if(reader&&status==='live')reader.started=performance.now()
}
function listen(){
 if(!reader||!current())return
 const r=reader
 ReaderSpeech.start({
  getWords:()=>r.words.slice(r.p.pos,r.p.pos+52).map(t=>t.word),
  onRead:n=>{if(reader===r&&!dialogState)read(n)},
  onStatus:setStatus,
  onMiss:text=>{if(reader!==r||dialogState)return;r.miss++;r.heard=text;r.started=performance.now();$('help').classList.add('nudge');display()}
 })
}
function help(auto=false){
 let r=reader
 if(!r||!current()||r.saying||dialogState)return
 const n=r.p.pos,price=auto||r.helped?0:Math.min(save.gold,2)
 const word=current()
 r.saying=true;r.prompted=true;$('help').classList.remove('nudge')
 ReaderSpeech.speak(word,ok=>{
  r.saying=false
  if(reader!==r||r.p.pos!==n||dialogState)return
  if(!ok){$('help').innerHTML=icon('warning');label($('help'),'English voice unavailable · Tap to retry');return}
  if(price)addCoins(-price)
  if(!r.helped)r.p.helps++
  r.helped=true;r.started=performance.now();persist();display()
 })
}
setInterval(()=>{
 if(!reader||!current()||dialogState||status!=='live'||ReaderSpeech.busy()||reader.prompted||!save.delay)return
 const elapsed=performance.now()-reader.started
 if(elapsed>save.delay*1000||reader.miss>=2&&elapsed>900)help(true)
},210)
function dialog(title,body,after=null){
 if(!dialogState)dialogState={resume:['live','loading','speaking'].includes(status),after}
 if(after)dialogState.after=after
 ReaderSpeech.stop()
 $('dialogBody').innerHTML='<div class="row"><h2></h2><button id="close" title="Close">'+icon('close')+'</button></div>'+body
 $('dialogBody').querySelector('h2').textContent=title
 $('close').onclick=()=>closeDialog()
 if(!$('popup').open)$('popup').showModal()
 $('popup').scrollTop=0
}
function closeDialog(resume=true){
 const state=dialogState
 if(!state)return
 dialogState=null
 ReaderSpeech.stop();$('popup').close()
 if(!resume)return
 if(state.after){state.after();return}
 if(reader){display(true);if(state.resume)listen()}
}
function jump(pos){
 reader.p.pos=pos;reader.streak=0;reader.current=-1
 persist();showWord(true);closeDialog()
}
function contents(){
 dialog(reader.book.title,'<div id="chapters"></div>')
 reader.chapters.forEach(({title,first},ci)=>{
  const el=document.createElement('button')
  el.textContent=title||String(ci+1);el.onclick=()=>jump(first)
  if(reader.words[reader.p.pos].ci===ci)el.className='selected'
  $('chapters').append(el)
 })
}
function settings(){
 const b=reader?.book,p=reader?.p
 dialog('Settings','<h3>Type</h3><div class="group">'+[0,1,2].map((n,i)=>'<button class="'+(save.size===n?'selected':'')+'" data-size="'+i+'" style="font-size:'+(18+4*i)+'px">Aa</button>').join('')+'<button id="hints" class="'+(save.showHints?'selected':'')+'">ă ē</button><button id="sound">'+icon(save.sound?'speaker':'mute')+'</button></div><h3>Coach</h3><div class="group">'+[0,5,8,12].map(n=>'<button class="'+(n===save.delay?'selected':'')+'" data-time="'+n+'">'+(n?n+'s':'Off')+'</button>').join('')+'</div>'+(b?'<h3>Adult</h3><div class="group"><button id="pass">'+icon('skip')+' Pass</button><button id="history">Log</button></div>':''))
 $('hints').onclick=()=>{save.showHints=!save.showHints;persist();settings()}
 $('sound').onclick=()=>{save.sound=!save.sound;persist();tone(660);settings()}
 document.querySelectorAll('[data-size]').forEach(el=>el.onclick=()=>{save.size=Number(el.dataset.size);persist();display();settings()})
 document.querySelectorAll('[data-time]').forEach(el=>el.onclick=()=>{save.delay=Number(el.dataset.time);persist();settings()})
 if(!b)return
 $('pass').onclick=()=>{const resume=dialogState.resume;closeDialog(false);read(1,true);if(current()&&resume)listen()}
 $('history').onclick=()=>{
  dialog('Log','<div class="record" id="data"></div>')
  const items=[b.title,b.author+' · '+b.year,'Words · '+p.reads,'Hints · '+p.helps,'Passes · '+p.passes,'Current · '+current(),'Heard · '+(reader.heard||'—')]
  const area=$('data');area.style.whiteSpace='pre-line';area.textContent=items.join('\n')+'\n'
  const link=document.createElement('a');link.href=b.source;link.target='_blank';link.rel='noreferrer';link.textContent='Source';area.append(link)
 }
}
$('popup').oncancel=e=>{e.preventDefault();closeDialog()}
$('back').onclick=shelf;$('brand').onclick=shelf
$('search').oninput=library
document.querySelectorAll('[data-filter]').forEach(el=>el.onclick=()=>{filter=el.dataset.filter;library()})
$('book').onclick=$('toc').onclick=contents
$('mic').onclick=()=>{audio();if(['loading','live','speaking'].includes(status))ReaderSpeech.stop();else listen()}
$('help').onclick=()=>help()
$('text').onclick=e=>{if(e.target.closest('.active'))help()}
$('settings').onclick=settings
window.addEventListener('resize',()=>{if(reader)display(true);else fitTitles()})
document.fonts.ready.then(()=>{if(reader)display(true);else fitTitles()})
persist();shelf()
