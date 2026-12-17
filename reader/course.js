'use strict'
const beats=['Call','Departure','Trial','Breakthrough','Return']
const key='afterburn.deck.1', day=86400000, intervals=[1,3,7,14,30]
const clean=s=>s.toLowerCase().replaceAll('’',"'")
const tokens=s=>[...s.matchAll(/[a-z]+(?:['’][a-z]+)*/gi)]
const shuffle=a=>{a=[...a];for(let i=a.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const stages=saga.flatMap((b,i)=>b.acts.map((a,j)=>{
 const lines=a.stanzas.flatMap(t=>t.split('\n'))
 const words=lines.flatMap((l,y)=>tokens(l).map(m=>({w:clean(m[0]),y})))
 return {...a,i,j,k:i*5+j,lines,words}
}))
let save={credits:8,tickets:0,xp:0,streak:0,next:8,sel:0,cursors:Array(8).fill(0),words:{},runs:{},size:1,marks:true,delay:8,sound:true,stats:{}}
let unsaved=false
try{Object.assign(save,JSON.parse(localStorage.getItem(key)))}catch{unsaved=true}
function persist(){
 try{localStorage.setItem(key,JSON.stringify(save))}catch{unsaved=true}
}
function record(w){
 const id='$'+w
 return save.words[id]??={w,reads:0,help:0,skip:0,miss:0,level:0,lapses:0,hits:0,due:null,seen:0}
}
function progress(k){
 return save.runs[k]??={pos:0,marked:[],pending:{},checks:0,answers:0,build:false,quiz:false,done:false,repeat:null,reads:0,guided:0,skips:0}
}
function track(k,w,why){
 let p=progress(k),r=record(w)
 if(!p.marked.includes(w))p.marked.push(w)
 if(why!=='focus'){
  r[why]++
  if(r.level>0)r.lapses++
  r.level=0
 }
 if(!r.level)r.due=Date.now()
}
function targets(k){
 const p=progress(k)
 return [...new Set([...stages[k].focus,...p.marked])].map(record)
}
function due(r,now=Date.now()){return r.due!==null&&r.due<=now}
function queue(){
 return Object.values(save.words).filter(r=>due(r)).sort((a,b)=>a.due-b.due||b.lapses-a.lapses)
}
function recall(r){
 // An unscheduled reread or immediate echo must never advance the clock.
 if(!due(r))return
 r.level=Math.min(intervals.length,r.level+1)
 r.due=Date.now()+intervals[r.level-1]*day
 r.hits++
}
function certified(k){
 const p=progress(k)
 return p.done&&p.quiz&&p.build&&targets(k).every(r=>r.level>=4&&!due(r))
}
function award(n){
 save.credits+=n
 save.xp+=n*5
}
function readCredit(solo){
 if(solo){
  save.streak++
  award(save.streak%5===0?7:2)
 }else save.streak=0
 if(--save.next===0){save.next=20;save.tickets++;tone(540,850)}
}
function rating(w){
 let r=record(w)
 if(!save.marks)return 0
 if(r.due!==null&&r.level===0)return 2
 if(r.level>=2||r.reads>=5)return 0
 return r.reads>=2||r.level?1:2
}
function letters(s,tier){
 if(!tier)return s
 const {cuts,marks,groups}=ReaderSpeech.hint(s)
 let out='',n=0
 for(let i=0;i<s.length;i++){
  if(cuts.includes(i))n++
  let pair=tier===2&&groups.some(([a,b])=>a<=i&&i<b)
  out+='<i class="c'+n%3+' '+(tier===2?marks[i]||'':'')+(s[i]==='i'||/[A-Z]/.test(s[i])?' high':'')+(pair?' pair':'')+'">'+s[i]+'</i>'
 }
 return out
}
