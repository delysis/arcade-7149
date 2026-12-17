'use strict'
let game=null
function stopArcade(){
 if(game)cancelAnimationFrame(game.frame)
 game=null
}
function arcadeCommand(op,n){
 if(op==='games'){
  stopArcade()
  popup('Arcade · '+save.tickets,'<div class="games">'+[0,3].map((i,j)=>'<button '+(!save.tickets?'disabled':'')+' data-do="game:'+j+'">'+photo(i)+'<strong>'+(j?'Rover code':'Mach run')+'</strong></button>').join('')+'</div><div class="strip">'+icon('pad')+' +1 <div class="meter"><div style="width:'+100*(1-save.next/(save.xp<80?8:20))+'%"></div></div>'+save.next+'</div>')
 }
 if(op==='game'&&save.tickets>0){
  save.tickets--;persist();syncTop()
  if(n)rover()
  else mach()
 }
 if(op==='move'&&game?.steps&&!game.running){
  if(n===4)game.steps.pop()
  else if(n===5)return execute()
  else if(game.steps.length<12)game.steps.push(n)
  plot()
 }
}
function syncTop(){
 if($('tickets'))$('tickets').textContent=save.tickets
 if($('credits'))$('credits').textContent=save.credits
}
function win(amount){
 stopArcade();award(amount);persist();syncTop()
 tone(430,560,770)
 popup('Arcade',tag('Credits','+'+amount)+'<div class="opts">'+btn('games','pad','Arcade')+btn('close','back','Return','','main')+'</div>')
}
function rover(){
 const flip=Math.random()<.5
 game={x:flip?4:0,y:4,to:flip?0:4,steps:[],walls:shuffle([6,7,8,11,12,13,16,17,18,2,10,14,22]).slice(0,4)}
 // Keep a complete eight-move path, with a new turn order per launch.
 let x=game.x,y=4
 for(const dx of shuffle([1,1,1,1,0,0,0,0])){
  if(dx)x+=flip?-1:1
  else y--
  game.walls=game.walls.filter(v=>v!==y*5+x)
 }
 popup('Rover code','<div id="board"></div><div id="program"></div><div class="opts">'+['↑','→','↓','←'].map((s,i)=>btn('move:'+i,'',s,['Up','Right','Down','Left'][i])).join('')+btn('move:4','undo','','Undo')+btn('move:5','play','','Run','main')+'</div>')
 plot()
}
function plot(){
 let g=game
 $('board').innerHTML=Array.from({length:25},(_,j)=>'<div class="'+(g.walls.includes(j)?'rock':'')+'">'+(j===g.y*5+g.x?icon('jet'):j===g.to?icon('star'):'')+'</div>').join('')
 $('program').textContent=g.steps.map(s=>'↑→↓←'[s]).join(' ')
}
async function execute(){
 let g=game
 g.running=true
 for(let s of g.steps){
  let x=g.x+[0,1,0,-1][s],y=g.y+[-1,0,1,0][s]
  if(x<0||x>4||y<0||y>4||g.walls.includes(y*5+x)){tone(140);break}
  g.x=x;g.y=y;plot();tone(455)
  await new Promise(r=>setTimeout(r,210))
  if(g!==game)return
  if(y===0&&x===g.to)return win(18)
 }
 g.x=4-g.to;g.y=4;g.running=false;g.steps=[];plot()
}
function mach(){
 popup('Mach run','<canvas id="race" width="800" height="550" tabindex="0"></canvas>','wide')
 const c=$('race'),ctx=c.getContext('2d')
 let g=game={x:400,aim:400,t:0,score:0},last=0
 let gates=Array.from({length:15},(_,j)=>({x:400+270*Math.sin(j*1.54),hit:false,y:-j*300}))
 c.focus()
 c.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){g.aim+=e.key==='ArrowLeft'?-62:62;e.preventDefault()}}
 c.onpointermove=c.onpointerdown=e=>{g.aim=(e.clientX-c.getBoundingClientRect().left)*800/c.clientWidth}
 function step(t){
  if(game!==g)return
  let dt=last?Math.min(.05,(t-last)/1000):0
  last=t;g.t+=dt
  g.aim=Math.min(770,Math.max(30,g.aim));g.x+=(g.aim-g.x)*Math.min(1,dt*13)
  ctx.fillStyle='#060e1c';ctx.fillRect(0,0,800,550)
  for(let j=1;j<119;j++){ctx.fillStyle=j%3?'#48738f':'#bcdcf0';ctx.fillRect((j*1177)%800,(j*59+g.t*(j%3+1)*130)%550,1,6)}
  for(let a of gates){
   a.y+=dt*(270+g.t*10)
   if(a.y<0||a.y>530)continue
   const hit=Math.abs(g.x-a.x)<92
   if(!a.hit&&a.y>=443){a.hit=true;if(hit){tone(600,845);g.score++}}
   ctx.fillStyle=a.hit?'#3a4254':'#fa672d'
   ctx.fillRect(0,a.y,a.x-92,10);ctx.fillRect(a.x+92,a.y,800,10)
   ctx.strokeStyle=hit?'#5bffcc':'#92dfff';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(a.x,a.y,91,25,0,0,7);ctx.stroke()
  }
  ctx.save();ctx.translate(g.x,443);ctx.scale(3,3);ctx.translate(-12,-12)
  ctx.fillStyle='#ff672e';ctx.fillRect(10,18,4,7+Math.random()*5)
  ctx.fillStyle='white';ctx.fill(new Path2D(glyphs.jet));ctx.restore()
  ctx.fillStyle='white';ctx.font='bold 26px monospace';ctx.fillText(g.score+' / 15',22,36)
  if(gates.at(-1).y>530)return win(2+g.score*2)
  g.frame=requestAnimationFrame(step)
 }
 step(0)
}
