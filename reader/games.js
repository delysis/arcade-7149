'use strict'
let gameRun=0
function arcade(){
 audio()
 dialog('Arcade','<div id="arcade"><button id="sail">'+art.ship+' Coin Run</button><button id="reef">'+art.banner+' Word Reef</button></div><div class="group" style="margin-top:24px">'+icon('pad')+' × '+save.tickets+' &nbsp; '+icon('star')+' '+(save.goal-save.next)+' / '+save.goal+'</div>')
 for(const el of document.querySelectorAll('#arcade button'))el.disabled=save.tickets===0
 $('sail').onclick=race;$('reef').onclick=reef
}
function finishGame(score){
 tone(523,660,784,1046)
 dialog('Treasure','<div id="win">'+icon('medal')+'<strong><span class="coin"></span>+'+score+'</strong><div class="group"><button id="arcadeAgain" title="Arcade">'+icon('pad')+' '+save.tickets+'</button><button id="return" title="Return">'+icon('back')+'</button></div></div>')
 $('arcadeAgain').onclick=arcade
 $('return').onclick=()=>closeDialog()
}
function useTicket(){
 if(save.tickets<=0)return false
 save.tickets--;persist();gameRun++
 return gameRun
}
function shuffle(items){
 const a=items.slice()
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
function reef(){
 const id=useTicket();if(!id)return
 const vocabulary=shuffle([...new Set([...save.recent.slice(-15),'sun','ship','gold','fish','wave','sail'])])
 let index=0,total=0
 function round(){
  if(!dialogState||gameRun!==id)return
  if(index===4){finishGame(total);return}
  const word=vocabulary[index++]
  const distractors=shuffle(vocabulary.filter(w=>w!==word)).sort((a,b)=>Math.abs(a.length-word.length)-Math.abs(b.length-word.length))
  const choices=shuffle([word,...distractors.slice(0,2)])
  dialog('Word Reef · '+index+'/4','<button id="echo" aria-label="Hear word" title="Hear word">'+icon('speaker')+'</button><div id="choices"></div>')
  const echo=$('echo')
  const say=()=>ReaderSpeech.speak(word,ok=>{
   if(!ok&&echo.isConnected){echo.textContent=word;echo.style.width='100%';echo.style.borderRadius='18px'}
  })
  echo.onclick=say
  let prize=4
  for(const choice of choices){
   const el=document.createElement('button');el.textContent=choice
   el.onclick=()=>{
    if(choice!==word){el.className='miss';el.disabled=true;prize=Math.max(1,prize-1);say();return}
    document.querySelectorAll('#choices button').forEach(b=>b.disabled=true)
    el.className='hit';el.disabled=false;el.onclick=null
    addCoins(prize);total+=prize;tone(523,784)
    setTimeout(()=>{if(echo.isConnected)round()},520)
   }
   $('choices').append(el)
  }
  say()
 }
 round()
}
function race(){
 const id=useTicket();if(!id)return
 dialog('Coin Run','<canvas id="race" width="960" height="840" role="application" tabindex="0" aria-label="Steer with touch or arrow keys to catch gold coins"></canvas>')
 const canvas=$('race'),c=canvas.getContext('2d')
 canvas.focus()
 const sky=c.createLinearGradient(0,0,0,350)
 sky.addColorStop(0,'#16779c');sky.addColorStop(1,'#ffe794')
 const boat=new Image()
 boat.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(art.ship.replace('<svg ','<svg width="210" height="166" '))
 let last=performance.now(),elapsed=0,x=480,target=480,k=0,coins=[],score=0,fx=[]
 const move=e=>{
  const r=canvas.getBoundingClientRect()
  target=Math.max(96,Math.min(864,(e.clientX-r.x)*960/r.width))
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);move(e)}
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)||e.pointerType==='mouse')move(e)}
 canvas.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){target=Math.max(96,Math.min(864,target+(e.key==='ArrowLeft'?-125:125)));e.preventDefault()}
 }
 function disk(x,y,r,color){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()
 }
 function coin(x,y,r){
  disk(x,y+4,r+3,'#b86d1c');disk(x,y,r+3,'#fff7d0');disk(x,y,r,'#ffc936')
  c.fillStyle='#bb6927';c.fillRect(x-r*.15,y-r*.59,r*.3,r*1.18)
 }
 function waves(y,height,phase,color){
  c.beginPath();c.moveTo(0,840)
  for(let i=0;i<=960;i+=4)c.lineTo(i,y+height*Math.sin(i*.03+phase+elapsed*3.7))
  c.lineTo(960,840);c.fillStyle=color;c.fill()
 }
 function frame(ms){
  if(id!==gameRun||!canvas.isConnected||!dialogState)return
  const dt=Math.min(.05,(ms-last)/1000);last=ms
  if(!document.hidden)elapsed+=dt
  const speed=Math.min(1100,Math.abs(target-x)*13)
  x+=Math.sign(target-x)*Math.min(speed*dt,Math.abs(target-x))
  if(k<20&&elapsed>k*.61){
   coins.push({x:k?134+Math.random()*692:480,y:-33,z:Math.random()*6,v:330+14*k,big:(k+1)%5===0})
   k++
  }
  c.fillStyle=sky;c.fillRect(0,0,960,840)
  disk(683,230,95,'#ffeb95')
  for(let i=0;i<4;i++){
   const a=((i*340+elapsed*33)%1330)-155
   disk(a,153,40,'#fff6d95a');disk(a+47,138,58,'#fff6d954');disk(a+98,154,36,'#fff6d94c')
  }
  waves(330,7,0,'#188c91');waves(440,14,3,'#126c80');waves(610,18,6,'#0d4f68')
  const by=672+Math.sin(elapsed*4)*12
  c.save();c.translate(x,by);c.rotate(Math.sin(elapsed*3)*.058+(target-x)*.0002)
  if(boat.naturalWidth)c.drawImage(boat,-106,-145,212,166)
  else {c.fillStyle='#112e41';c.fillRect(-96,-16,192,32)}
  c.restore()
  waves(690,9,2,'#fff5c6');waves(707,13,2,'#14364d')
  for(const q of coins){
   q.y+=q.v*dt
   const px=q.x+26*Math.sin(q.z+elapsed*4)
   coin(px,q.y,q.big?44:29)
   if(q.big){c.font='38px Lilita';c.fillStyle='#9d521a';c.textAlign='center';c.fillText('★',px,q.y+12)}
   if(Math.abs(px-x)<105&&q.y>by-96&&q.y<by+20){
    const val=q.big?3:1
    q.done=true;score+=val;addCoins(val);tone(640+val*60,956)
    fx.push({x:px,y:q.y,life:.66,text:'+'+val})
   }
  }
  coins=coins.filter(q=>!q.done&&q.y<890)
  c.textAlign='center';c.font='61px Lilita';c.fillStyle='#fff9d2'
  for(const q of fx){q.y-=160*dt;q.life-=dt;c.fillText(q.text,q.x,q.y)}
  fx=fx.filter(q=>q.life>0)
  coin(70,56,26)
  c.fillStyle="#fff3c6";c.fillText(score,144,77)
  c.fillStyle='#fff6d7';c.fillRect(48,765,864,22);c.fillStyle='#ffc841';c.fillRect(48,765,864*(1-Math.min(1,elapsed/13.8)),22)
  if(elapsed>=13.8){finishGame(score);return}
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
$('play').onclick=arcade
