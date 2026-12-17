'use strict'
const art=(()=>{
const night='#102a3e',paper='#fff3c6',gold='#ffc646',rose='#f0533d',teal='#008578',pink='#f7978a',blue='#4274bd',green='#82a943'
const circle=(x,y,r,col=paper)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'"/>'
const oval=(x,y,rx,ry,col=paper)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+col+'"/>'
const path=(d,f=night,s='none',w=3)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>'
const line=(d,s=night,w=3)=>path(d,'none',s,w)
const rect=(x,y,w,h,f,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'"/>'
const place=(body,x=0,y=0,k=1,a=0)=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+k+')">'+body+'</g>'
const mirror=b=>'<g transform="translate(240)scale(-1 1)">'+b+'</g>'
const both=b=>b+mirror(b)
const star=(x,y,k=1,color=paper)=>place(path('M0 -13L3 -3L12 0L3 3L0 13L-3 3L-12 0L-3 -3Z',color),x,y,k)
const eye=(x,y,k=1)=>place(oval(0,0,8,10,'#fff8d9')+circle(2,0,5,night)+circle(4,-2,1.7),x,y,k)
const wave=(y,col)=>place(path('M-10 4'+Array(10).fill('q7 -10 14 0t14 0').join(' ')+'v110h-280z',col),0,y)
const backs={
 woods:path('M0 119L22 85L34 104L52 50L74 129L179 111L204 55L220 110L235 79L240 84V195H0Z','#0d2e3c55')+path('M0 157Q49 122 125 152T240 147V220H0Z',night),
 mountain:path('M0 122L69 45L111 119L168 35L240 140V220H0Z','#1229395d')+path('M0 153L55 99L100 138L201 62L240 133V227H0Z',night),
 moon:circle(119,94,78,'#ffe496')+circle(119,94,65,'#ffce65'),
 sea:wave(135,'#fceaa5')+wave(142,'#158e9e')+wave(164,night),
 hill:path('M0 154Q115 95 240 154V222H0Z',night),
 grass:path('M0 129Q120 176 240 127V220H0Z','#93b840')+path('M0 154Q154 112 240 158V220H0Z','#245d43'),
 mist:oval(23,106,39,7,'#fff6c153')+oval(211,91,38,8,'#fff6c153')+oval(222,85,23,10,'#fff6c153')
}
function animal(type,col,inner=paper){
 let f=type==='fox',r=type==='rabbit',bear=type==='bear',pig=type==='pig',mouse=type==='mouse',badger=type==='skunk',frog=type==='frog',cat=type==='cat',tiger=type==='tiger'
 let suit=type==='toad'||frog||r||mouse||bear
 let ears=''
 if(r)ears=both(oval(93,49,15,50,col)+oval(92,48,7,39,pink))
 if(f||cat||pig)ears=both(path('M68 94L54 27Q94 36 108 60Z',col)+path('M70 73L64 42L92 57Z',f?night:inner))
 if(mouse||bear||tiger||badger)ears=both(circle(71,67,mouse?37:24,col)+circle(71,67,mouse?26:14,inner))
 let body=oval(120,179,75,57,suit?(r?blue:frog?rose:teal):col)+oval(120,183,40,57,inner)
 if(suit)body+=path('M55 153L87 120L120 171L153 120L187 153L156 149L170 167L120 189L70 166L87 147Z',night)+path('M92 142L120 154L148 142L145 170L120 157L95 170Z',r?gold:rose)
 let face=oval(120,101,62,51,col)
 if(badger)face+=path('M93 51Q116 25 177 22Q131 41 139 57L122 110L113 67Z',paper)
 if(tiger)face+=both(path('M68 76L99 91L59 88M56 99L93 103L59 118M104 51L113 84L90 56',night))
 if(f||badger)face+=both(path('M45 95Q103 97 120 132L120 162L60 122L73 120Z',inner))
 if(cat)face+=both(path('M87 58L101 79L106 51',night))
 let nose=both(oval(107,125,18,17,inner))+path('M108 114Q120 108 132 114Q121 140 108 114',night)+line('M107 131Q115 139 120 129Q127 139 134 131',night,2.2)
 if(mouse||cat||r)nose+=both(line('M81 118L41 110M79 125L35 127M82 132L47 143',night,2))
 if(!frog&&type!=='toad')return ears+body+face+both(eye(94,94,1.35))+nose+(pig?oval(120,119,29,20,'#e87776')+both(oval(109,117,4,7,night)):'')
 return body+both(circle(85,74,27,col))+oval(120,108,70,43,col)+both(eye(85,73,1.85))+path('M68 105Q120 172 172 105Q119 123 68 105',night)+path('M101 129Q120 117 139 129Q120 137 101 129',pink)+both(circle(112,101,2.7,night))
}
const ship=path('M27 133L214 119L187 156H68Z',night)+line('M124 130V17M177 124V56M67 134V61',night,5)+path('M117 30L79 70L118 63M117 68L54 124L118 116M132 42Q169 72 167 112L131 114M183 77Q210 90 218 113L184 115M62 76L19 124L61 120Z',paper)+path('M124 16L82 8L89 24L121 30Z',rose)+line('M58 141L190 131',gold,4)
const house=rect(57,95,127,79,'#f08c48')+path('M39 96L116 29L203 98Z',night)+path('M77 96L116 42L161 97Z',paper)+rect(109,64,16,23,blue)+rect(106,119,29,52,night,6)+rect(74,115,20,26,paper)+rect(149,115,20,26,paper)+rect(154,35,16,33,night)+rect(150,32,25,8,night)+circle(126,145,3,gold)
const hat=path('M75 61Q83 5 169 14L194 6L179 54L83 70Z',green)+path('M71 50Q123 63 183 25L170 52L64 82Z',teal)+path('M142 41Q197 -25 220 17L197 20L206 26Z',rose)
const dragon=path('M110 141Q102 92 39 50Q85 49 107 84Q95 29 145 3L128 53L167 63L140 72L165 81L144 85Q179 99 180 151L220 112L209 194L89 193Z','#d35132')+path('M133 187Q105 99 50 111L22 80L77 74L118 28L115 66Q177 87 195 181Z','#138177')+path('M113 181Q113 108 56 107Q125 89 160 178Z',gold)+eye(92,81,1.3)+circle(44,89,3,night)+path('M46 110L39 121L51 117M58 110L54 125L66 118',paper)+path('M57 112Q11 171 14 132L3 146L8 109L23 123Z',rose)+path('M50 116L22 142L26 121Z',gold)
const table={
 mouse:['#813c66',backs.moon+backs.hill+animal('mouse','#a7939c',pink)],
 jack:['#195b81',backs.moon+backs.mist+house+backs.grass.replace('129','174')],
 pigs:['#d24a36',backs.moon+backs.woods+place(animal('pig','#ed9786',paper),-31,74,.65,-6)+place(animal('pig','#efa187',paper),141,55,.68,4)+place(animal('pig','#ffad8b',paper),18,34,.85)],
 rabbit:['#16745b',backs.moon+backs.grass+animal('rabbit','#c28550',paper)],
 frog:['#18596b',backs.moon+backs.sea+animal('frog','#89b849')+line('M179 196L211 41Q199 44 190 73',night,5)+line('M190 72L202 129',paper,2)+oval(202,128,5,9,rose)],
 bears:['#953f29',backs.moon+backs.woods+animal('bear','#ab663f','#ffcf8c')+place(path('M84 44Q104 -7 162 27L150 48Z',rose)+rect(67,44,101,10,night,4),3,14)],
 baseball:['#245e80',backs.mist+backs.grass+place(rect(39,34,29,140,'#f5ae56',20)+rect(44,94,19,97,'#f5ae56',8),32,-56,1,31)+circle(127,94,67,night)+circle(127,94,63,paper)+line('M88 46Q132 98 87 141M167 46Q123 98 168 141',rose,4)+[0,1,2,3,4,5,6].map(i=>{let x=85+Math.sin(i*.52)*17,y=52+i*14;return line('M'+x+' '+y+'l11 3M'+(254-x)+' '+y+'l-11 3',rose,3)}).join('')],
 santa:['#195c66',backs.moon+backs.woods+path('M48 180Q54 111 122 110Q193 117 195 180Z',rose)+oval(119,107,61,64,paper)+oval(119,82,53,37,'#e69d6a')+path('M69 68Q108 -18 198 37L163 34L183 75Z',rose)+circle(194,40,12,paper)+rect(57,55,123,22,paper,11)+both(eye(98,92,1))+both(oval(101,116,26,11,'#fffdf2'))+oval(120,105,15,11,rose)],
 giants:['#565387',backs.moon+backs.mountain+oval(120,100,84,96,night)+both(eye(84,79,1.5))+both(line('M62 48L100 62',rose,8))+path('M73 119Q120 139 165 119Q110 89 73 119',paper)+circle(118,131,12,gold)+path('M113 140L98 178H139L126 140Z',rose)+line('M126 150L153 122',paper,5)],
 skunk:['#446982',backs.moon+backs.woods+animal('skunk','#243646',paper)],
 fox:['#286154',backs.moon+backs.woods+animal('fox','#ef7139')],
 oz:['#166766',backs.moon+backs.mist+both(path('M56 180V99L73 43L87 98V180Z','#198978')+rect(38,120,30,60,teal)+rect(68,118,9,30,night))+path('M78 192V86L120 8L160 86V192Z',green)+path('M122 12V170H158V85Z',teal)+rect(102,99,33,84,night,17)+path('M105 162Q200 155 161 192H111Q170 166 105 162',gold)+star(120,13,1.4)],
 pinocchio:['#1a6b86',backs.moon+backs.woods+oval(104,98,49,61,'#e49353')+path('M63 88L70 26L99 70L74 121Z',night)+path('M44 69L90 2L148 67Z',rose)+rect(33,63,135,11,night,7)+path('M128 92L228 107L134 113Z','#e49353')+eye(118,91,1.25)+path('M99 119Q116 137 143 114Q111 169 99 119',night)+path('M56 170L89 144L123 168L151 145L169 180H47Z',blue)],
 jungle:['#185542',backs.moon+backs.woods+animal('tiger','#ee8330')+both(path('M0 187L5 44Q31 60 21 116Q49 85 60 79L32 140L59 125L43 185Z',teal))],
 dragons:['#6f3c5b',backs.moon+backs.mountain+dragon],
 willows:['#33668a',backs.moon+backs.sea+animal('toad','#a7ac51')+rect(83,9,77,45,night,5)+rect(69,45,109,10,night,4)+rect(83,31,77,12,rose)],
 goblin:['#613e73',backs.moon+backs.mountain+path('M39 185L56 119L20 68L74 89L119 45L164 89L219 68L185 119L204 185Z','#519686')+both(eye(94,106,1.45))+path('M92 137Q123 146 156 137Q124 171 92 137Z',night)+both(path('M94 138L103 152L109 139Z',paper))+path('M82 73L72 26L101 43L121 14L141 43L168 26L158 73Z',gold)],
 island:['#155778',backs.moon+backs.mist+backs.sea+ship+wave(156,'#0a3f52')],
 auto:['#bf4830',backs.moon+backs.mountain+place(animal('rabbit','#c58e60',paper),8,2,.78)+rect(23,112,186,48,rose,10)+rect(129,91,75,53,rose,14)+rect(180,109,29,32,night,8)+line('M37 132H173',gold,5)+[57,163].map(x=>circle(x,151,24,night)+circle(x,151,13,gold)+circle(x,151,6,rose)).join('')+circle(202,109,13,paper)+circle(202,109,9,gold)],
 robin:['#21604e',backs.moon+backs.woods+oval(114,98,43,59,'#e19c65')+path('M72 56Q41 135 88 163L94 87L141 52Z',night)+hat+eye(132,93,1)+path('M119 119Q141 134 149 108Z',night)+path('M55 177L88 133L118 155L139 135L175 180Z',green)+line('M179 55Q227 121 167 180','#e7a44b',7)+line('M179 55L167 180',paper,2)+line('M145 181L213 84',paper,4)+path('M198 88L221 72L216 98Z',rose)]
}
const svg=(body,box='0 0 240 180')=>'<svg aria-hidden="true" viewBox="'+box+'" xmlns="http://www.w3.org/2000/svg" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>'
const banner=svg(oval(120,104,69,66,rose)+both(path('M84 128Q37 179 30 112Q8 206 103 154Q72 209 120 163L120 124Z',rose))+eye(96,99,1.6)+path('M130 94L187 70L158 91Q163 124 130 117Z',night)+line('M104 127Q120 143 137 126',night,5)+path('M25 39L67 45Q113 -38 170 45L215 39L190 87Q120 58 51 87Z',night)+line('M25 39L67 45Q113 -38 170 45L215 39',gold,8)+star(120,43,1.65,gold),'0 -4 240 197')
function cover(id){
 let [color,body]=table[id]||['#286582',backs.moon+backs.sea+ship]
 return {color,art:svg(body+star(33,39,.65)+star(205,49,.5)+star(19,63,.36)+star(190,26,.32),'0 -4 240 184')}
}
return {cover,banner,ship:svg(ship,'15 0 209 165')}
})()
