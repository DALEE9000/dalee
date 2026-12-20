import { meow, prepareMeow } from './cat'
import { makeCatalog, showBookCategories, ownershipList } from './catalog'
import { makeTable, tablePageSize } from './table'
import { loadDetails, descriptionText } from './details'
export function mount(root,[lists,books]){
const $=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)]
const origin='https://assets.hardcover.app/'
const index=new Map(books.map(b=>[b[0],b]))
const palette=[['#4934a8','#fff3d7'],['#ff946f','#251c1b'],['#c2ecd9','#172d5a'],['#247967','#ffe4a2'],['#922d62','#f6c6b3'],['#b0cee0','#17203c']]
const labels=['Listed','To read','Reading','Read'],fmt=n=>n.toLocaleString('en-US'),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
function engrave(i){
let lines=''
for(let k=0;k<38;k++){
const t=k/37
if(i===0)lines+='<ellipse cx="75" cy="75" rx="'+(16+50*t)+'" ry="67" transform="rotate('+k*4.85+' 75 75)"/>'
if(i===1)lines+='<path d="M0 '+(100+k*1.3)+' Q'+(48+t*78)+' '+(-65+120*t)+' 150 '+(70-k*1.7)+'"/>'
if(i===2)lines+='<path d="M'+(k*4)+' 150 L'+(18+k*2.45)+' '+(80-62*t)+' L'+(84+1.7*k)+' '+(110-80*t)+' V150"/>'
}
return '<svg class="art" viewBox="0 0 150 150" stroke="currentColor" stroke-width="1.05" fill="none" aria-hidden="true">'+lines+'</svg>'
}
const byId=id=>index.get(id)
function filler(b){
const id=b[0],name=b[1].split(':')[0],i=id%3,[cloth,foil]=palette[id%6]
const size=Math.min(14,Math.sqrt(3200/(12+name.length)))
return '<span class="jacket fallback" style="--cloth:'+cloth+';--foil:'+foil+'"><span class="faceprint"><span class="ftitle" style="font-size:'+size+'cqw">'+esc(name)+'</span><span class="fby">'+esc(b[2].split(', ').slice(0,2).join(', '))+'</span>'+engrave(i)+'</span></span>'
}
function cover(b,k=''){
let id=b[0],inside
if(!b[7])inside=filler(b)
else inside='<img alt="" class="original" decoding="async" referrerpolicy="no-referrer" src="'+(b[7]===1?'/shelf/'+id+'.webp':esc(origin+b[7][0]).replaceAll('"','%22'))+'">'
return '<span class="binding '+k+'" data-image="'+id+'">'+inside+'</span>'
}
const failed=new Set()
root.addEventListener('load',e=>{
let im=e.target
if(!im.matches?.('.original'))return
let ratio=im.naturalWidth/im.naturalHeight
if(ratio<.55||ratio>.79)im.classList.add('nonstandard')
},true)
root.addEventListener('error',async e=>{
let im=e.target
if(!im.matches?.('.original'))return
let frame=im.parentNode,b=byId(+frame.dataset.image)
failed.add(im.src)
const sources=(await loadDetails(b[0]))?.[1]||[]
if(!im.isConnected)return
let next=sources.map(u=>origin+u).find(u=>!failed.has(u))
if(next)im.src=next
else frame.innerHTML=filler(b)
},true)

function pixel(surface){
const ctx=surface.getContext("2d")
ctx.imageSmoothingEnabled=false
const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function line(x,y,a,b,c,w=1){
let n=Math.max(1,Math.abs(x-a),Math.abs(y-b))
for(let i=0;i<=n;i++)rect(x+(a-x)*i/n,y+(b-y)*i/n,w,w,c)}
function oval(x,y,w,h,c){
for(let j=-h;j<=h;j++){let l=Math.round(Math.sqrt(1-j*j/(h*h))*w);rect(x-l,y+j,2*l+1,1,c)}}
function sprite(x,y,rows,key){
rows.forEach((r,j)=>[...r].forEach((v,i)=>{if(key[v])rect(x+i,y+j,1,1,key[v])}))}
function sparkle(x,y,c){rect(x,y-2,1,5,c);rect(x-2,y,5,1,c);rect(x,y,1,1,'#fffddb')}
return {ctx,rect,line,oval,sprite,sparkle}
}
const dark='#19132b',gold='#e9a04d',hot='#ffdc89',cream='#fff0c3',bronze='#98513c',shadow='#342442'
function drawBooks(draw,x,y,n,w){
const {rect:r,line:l}=draw
for(let j=0;j<n;j++){
const dx=x+(j%2?3:0),dy=y-j*5,wd=w-(j%2?5:0)
const ink=['#954356','#346880','#8059a8'][j%3]
r(dx-1,dy-5,wd+2,6,dark);r(dx,dy-4,wd,4,ink);r(dx+2,dy-3,wd-3,2,'#c69078');r(dx+2,dy-3,wd-4,1,'#ffe4ac');r(dx+1,dy-4,4,4,ink);r(dx+1,dy-4,1,3,gold);r(dx+5,dy-4,1,3,hot);l(dx+8,dy-4,dx+wd-1,dy-4,'#dc8b68')
}}
function observatory(time=0){
const cvs=$('#observatory'),d=pixel(cvs),{ctx,rect:r,line:l,oval:o,sprite,sparkle}=d
ctx.clearRect(0,0,184,92)
const happy=time<petUntil
const blink=happy||(time%4400)>4200, wag=Math.round(Math.sin(time/(happy?155:490))*2)
const tripod=(x,y)=>{
l(101,52,x,y,dark,5);l(102,52,x+1,y,bronze,3);l(102,53,x+1,y,gold)
r(x,y-2,5,3,dark);r(x,y-3,5,2,hot);r(x+1,y-1,3,2,'#684050')}
tripod(98,89);tripod(79,89);tripod(126,89)
l(88,76,123,76,shadow,2);l(88,75,123,75,'#c17a55')
r(97,49,12,9,dark);r(98,49,10,6,bronze);r(98,53,10,2,hot);r(101,57,4,8,bronze);r(102,58,1,7,hot)
function tube(x,w,h,p){
for(let i=0;i<w;i++){
let k=x+i,y=46-Math.round((k-102)*.55)
r(k,y-h-1,1,2*h+3,dark)
r(k,y-h,1,2*h+1,p[0]);r(k,y-h,1,h+2,p[1]);r(k,y-h+1,1,2,p[2]);r(k,y+h-2,1,1,p[3])
}}
let metal=[bronze,gold,cream,hot],indigo=['#272044','#615088','#c6b5da','#a37ea5']
tube(67,17,3,metal);tube(65,4,5,indigo);tube(73,3,4,metal)
tube(80,25,6,indigo);tube(79,5,7,metal);tube(95,4,7,metal)
tube(101,30,8,metal);tube(102,4,9,indigo);tube(119,3,9,indigo)
tube(125,12,10,indigo);tube(133,5,12,metal)
for(let j=-10;j<=10;j++){let x=Math.round(137+j*.37),w=Math.round(4*Math.sqrt(1-j*j/100));r(x-w-1,26+j,w*2+2,1,hot);r(x-w,26+j,w*2,1,dark);if(w>2)r(x-w+1,26+j,w*2-2,1,j<0?'#80e5f7':'#587cbf')}
l(135,21,137,24,cream);r(139,27,2,2,'#b6f8ff')
o(102,49,6,6,dark);o(102,49,5,5,gold);o(102,49,4,4,bronze);o(102,49,2,2,hot);r(101,47,2,1,cream)
drawBooks(d,32,92,2,37)
const fur={'#':dark,'w':'#fff2d6','s':'#d3aec4','c':'#e9904a','a':'#9b524a','p':'#ffaca5','v':'#645277','b':'#483557','g':'#fbd65e'}
for(const [x,y,u,v] of [[46,78,36,78],[36,78,30,75],[30,75,28+wag,69],[28+wag,69,24+wag,68]]){
l(x-1,y-1,u-1,v-1,dark,5);l(x,y,u,v,'#dda055',3);l(x,y,u,v,'#ffdf9b')}
r(35,78,2,3,'#a85d4f');r(29+wag,72,3,1,'#ab5854')
sprite(39,51,[
'.........##..........##...',
'.........#c#........#b#...',
'.........#cc#......#vb#...',
'.........#cpc######vpb#...',
'.........#cccwwwvvvbbb#...',
'.........#ccwwwwwvvvbbb#..',
'........#cccwwwwwwwvwbb#..',
'........#ccwwwwwwwwwwwb#..',
'........#cwwwwwwwwwwwww#..',
'........#wwwwwwwwwwwwww#..',
'........#wwwwwwwwwwwwww#..',
'........#wwpwwwwwwwwwpw#..',
'........#swwwwwppwwwwww#..',
'.........#swwwwwwwwwww#...',
'........#w#sswwwwwwss#....',
'.......#cww##########.....',
'......#cccwvaaaagaa#......',
'.....#ccccwwwwwgwww#......',
'....#ccaacwwwwwwwww#......',
'...#acccwwwswwwwwww#......',
'...#ccccwwsswwwwwww#......',
'..#ccawwssssswwwwww#......',
'..#cawwwwwssswwwwsw#......',
'.#ccwwwwwwssswwwwsw#......',
'.#aawwwwwwwsswwwwsw#......',
'.#avvwwwwwssswsswsw#......',
'.#vvvwwwwwsssws#wsw#......',
'.#bvvwwwwssswss#wsw#......',
'..#bvvssssswss##sssw#.....',
'...#bbswwwwwws#wwwww#.....',
'....################......'],fur)
for(let x of [52,59]){r(x,60,2,blink?1:3,dark);if(!blink)r(x,60,1,1,cream)}
r(55,64,2,1,bronze)
if(happy){
 const y=35-Math.round((petUntil-time<420?1-(petUntil-time)/420:0)*4)
 sprite(51,y,['.##.##.','#ww####','#w#####','.#####.','..###..','...#...'],{'#':'#ff799e',w:'#ffd6ed'})
 r(55,65,2,1,'#e48584')
}
if(time%3400<1400)sparkle(147,14,hot)
if(time%4800<2400)sparkle(18,46,'#dbbdff')
if(time%2700>1200)sparkle(163,56,'#8cd6ef')
}
function ornament(canvas,type){
const d=pixel(canvas),{rect:r,line:l,oval:o,sparkle}=d
if(type==='lamp'){
drawBooks(d,2,65,2,37)
o(20,52,12,2,dark);o(20,51,10,2,bronze);r(11,50,18,1,hot);r(18,38,5,13,dark);r(19,38,3,12,gold);r(19,39,1,11,cream);o(20,44,3,3,bronze);o(20,43,2,2,hot)
r(19,8,3,12,bronze);r(20,9,1,9,hot);o(20,11,2,2,gold);r(20,9,1,1,cream)
for(let j=0;j<19;j++){
let w=8+Math.floor(j*.45)
r(20-w,16+j,w*2+1,1,dark)
r(21-w,16+j,2*w-1,1,j%5===0?'#ffcd69':'#ffdf8a')
r(21-w,16+j,3,1,'#d76934')
r(18+w,16+j,2,1,'#e18b3d')
r(14-Math.floor(j/5),16+j,1,1,'#f9a743')
r(19,16+j,4,1,'#fff3b2')
r(25+Math.floor(j/5),16+j,1,1,'#f9a743')}
r(12,15,17,1,bronze);r(4,34,33,2,bronze);r(5,35,31,1,hot);r(7,36,27,1,cream);r(30,36,1,9,gold);r(29,44,3,3,hot)
}else{
drawBooks(d,1,65,1,38)
o(20,58,12,2,bronze);o(20,57,11,1,gold);r(18,47,5,10,bronze);r(20,48,1,10,hot)
for(let j=0;j<77;j++){
let a=.77+j/31;l(19+18*Math.cos(a),30+18*Math.sin(a),19+18*Math.cos(a+.07),30+18*Math.sin(a+.07),gold,2)}
l(10,50,30,10,bronze,3)
o(20,30,15,15,dark);o(20,30,14,14,'#27325e');o(19,29,13,13,'#396094');o(17,26,10,9,'#539ec1')
for(let y=-14;y<=14;y++)for(let x=-14;x<=14;x++){
if(x*x+y*y>181)continue
let f=Math.sin((x+y*.5)/2.6)+Math.cos(y*.53)+.6*Math.cos((x-y)/1.44)+Math.cos((y+x)/5)
if(f>.72)r(20+x,30+y,1,1,x+y<4?'#83cc9c':'#43988a')}
l(6,26,33,36,'#b4d2bb');r(28,10,3,3,hot);r(10,50,3,2,hot);sparkle(12,21,cream)
}}
function vines(c){
let {rect:r,line:l}=pixel(c)
for(let i=0;i<4;i++){
let x=5+i*7,h=[24,37,17,29][i]
for(let y=2;y<h;y++){
let j=Math.round(x+2*Math.sin(y/5+i))
r(j,y,1,1,'#54805f')
if(y%5!==1)continue
let side=y%10===1?-1:1
for(let k=0;k<5;k++)l(j+side*k,y+k*.6,j+side*k,y+k*.6+(k<3?3:1),k%2?'#28605a':'#3c9272')
r(j+side*2,y+2,2,1,'#9ec46e')
}}}

const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const ink=['#593c86','#1b656e','#803949','#d99c59','#414985','#add1c5','#294666','#b45b48','#60304a','#e6cda5','#285e53','#745287','#313b5a','#934e68','#31757d','#946947','#aeaece']
let category='s3'
const search=$('#search'),rows=all('.cabinet .books'),top=rows[0],veil=$('.veil')
const rowOptions=all('[data-rows]')
let rowCount=2
try {
  const saved=Number(localStorage.getItem('dal.library.rows'))
  if(rowOptions.some(b=>+b.dataset.rows===saved))rowCount=saved
} catch {}
function markRows(){
  for(const option of rowOptions)option.setAttribute('aria-pressed',String(+option.dataset.rows===rowCount))
}
markRows()
for(const option of rowOptions)option.onclick=()=>{
  const offset=page*count*rowCount
  rowCount=+option.dataset.rows
  page=Math.floor(offset/(count*rowCount))
  try {localStorage.setItem('dal.library.rows',String(rowCount))} catch {}
  markRows()
  render()
}
let page=0,count=0,results=[],seen=[],current=null,returnTo=null,roll=0,audio=null,hover=0,party=[],lastPick=-1
const updateCatalog=makeCatalog(root,books,lists,choose)
function play(f,ms=75,delay=0,volume=.055){
if(mode!=='all'||(!audio&&!navigator.userActivation?.hasBeenActive)||!getAudio())return
let at=audio.currentTime+delay,osc=audio.createOscillator(),g=audio.createGain()
osc.type='triangle';osc.frequency.value=f;g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(volume,at+.005);g.gain.exponentialRampToValueAtTime(.0001,at+ms/1000)
osc.connect(g);g.connect(audio.destination);osc.start(at);osc.stop(at+ms/1000+.01)}
// Start with only the requested cat greeting. Other shelf effects remain opt-in.
const sound=$('#sound'),pet=$('.cat-pet')
let mode='cat',petUntil=0,readyAt=0
try{
 const stored=localStorage.getItem('dal.shelf.sound')
 if(stored==='off'||stored==='all')mode=stored
}catch{}
function soundLabel(){
 sound.setAttribute('aria-pressed',String(mode!=='off'))
 sound.title=mode==='off'?'Enable cat and shelf sounds':mode==='cat'?'Mute the cat':'Mute sound effects'
}
soundLabel()
if(mode!=='off')prepareMeow()
function getAudio(){
 if(mode==='off'||!window.AudioContext)return null
 try{
   audio??=new AudioContext()
   if(mode==='all'&&audio.state!=='running'&&navigator.userActivation?.hasBeenActive)audio.resume().catch(()=>{})
   return audio
 }catch{return null}
}
sound.onclick=()=>{
 mode=mode==='off'?'all':'off'
 soundLabel()
 try{localStorage.setItem('dal.shelf.sound',mode)}catch{}
 if(mode==='off'){
   audio?.close().catch(()=>{})
   audio=null
 }else if(getAudio()){
   prepareMeow()
   play(523);play(784,125,.06)
 }
}
function greet(){
 const now=performance.now()
 if(now<readyAt||current||disposed)return
 if(!reduce&&now>=petUntil){
   petUntil=now+760
   observatory(now)
 }
 // A fresh tab can require a click first. Never queue a meow for an
 // unrelated interaction if autoplay is blocked.
 const ctx=getAudio()
 if(!ctx)return
 if(ctx.state!=='running'&&navigator.userActivation?.hasBeenActive===false){
   if(!reduce)sound.animate([{opacity:1},{opacity:.4},{opacity:1}],{duration:520})
   return
 }
 readyAt=now+1100
 const stillHere=()=>!disposed&&audio===ctx&&mode!=='off'&&!document.hidden&&performance.now()-now<350
 const start=()=>{if(stillHere())meow(ctx,stillHere)}
 if(ctx.state==='running')start()
 else ctx.resume().then(start).catch(()=>{})
}
pet.onpointerenter=e=>{if(e.pointerType==='mouse'||e.pointerType==='pen')greet()}
pet.onclick=greet
$('.scene').onfocus=e=>{if(e.target.matches(':focus-visible'))greet()}
const starC=$('#starscape'),pen=starC.getContext('2d')
function sparkleBurst(element,n=28){
if(reduce)return
const box=starC.getBoundingClientRect(),r=element.getBoundingClientRect()
for(let i=0;i<n;i++)party.push({x:(r.left+r.width/2-box.left)/box.width,y:(r.top+r.height/2-box.top)/box.height,t:performance.now(),vx:Math.random()-.5,vy:Math.random()-.8,shade:['#ffdc8c','#fff0bb','#dfa3ff','#85dff6'][i%4]})
}
let lastPhase='',disposed=false,visible=true,animationTimer=0
const observer=new IntersectionObserver(a=>{visible=a[0].isIntersecting})
observer.observe($('#observatory'))
function sky(time){
if(!root.isConnected||disposed)return
animationTimer=setTimeout(()=>requestAnimationFrame(sky),document.hidden||(!visible&&!party.length)?240:party.length?22:95)
if(document.hidden||(!visible&&!party.length))return
const phase=[Math.round(Math.sin(time/490)*2),time%4400>4200,time%3400<1400,time%4800<2400,time%2700>1200,time<petUntil?Math.floor((petUntil-time)/95):0].join()
if(visible&&lastPhase!==phase){observatory(time);lastPhase=phase}
if(!party.length)return
let w=starC.width,h=starC.height
pen.clearRect(0,0,w,h)
party=party.filter(p=>time-p.t<900)
for(let p of party){let t=(time-p.t)/900,x=Math.floor(w*p.x+p.vx*t*175),y=Math.floor(h*p.y+(p.vy*t+.44*t*t)*150);pen.globalAlpha=1-t;pen.fillStyle=p.shade;pen.fillRect(x-1,y,3,1);pen.fillRect(x,y-1,1,3)}
pen.globalAlpha=1}
function spineTitle(title){
if(title.length<16)return esc(title)
const words=title.split(' ')
let best=title.length
for(let j=1;j<words.length;j++){
const pos=words.slice(0,j).join(' ').length
if(Math.abs(pos-title.length/2)<Math.abs(best-title.length/2))best=pos
}
if(best>=title.length)return esc(title)
return '<span>'+esc(title.slice(0,best))+'</span><span>'+esc(title.slice(best+1))+'</span>'
}
function fill(row,items,which){
row.hidden=items.length===0
if(!items.length){row.replaceChildren();return}
const w=root.clientWidth,h=row.clientHeight,wide=w>=636,show=wide&&w>=690,cap=wide?2:1,slots=items.length
const faceWidth=h*.565
row.style.setProperty('--face',faceWidth+'px')
row.classList.toggle('partial',slots<count-1)
const faces=slots<=Math.floor((w*.84)/(faceWidth+9))?items:
  (which===0?[0,.72]:[.21,.72]).slice(0,cap).map(p=>items[Math.floor(slots*p)])
let decor=show&&which<2?'<canvas class="ornament '+(which?'globe':'lamp')+'" width="41" height="65" aria-hidden="true"></canvas>':''
row.innerHTML=(which?'':decor)+items.map((b,i)=>{
let id=b[0],title=b[1].split(':')[0].trim(),front=faces.includes(b),tone=(i*7+which*5+page*3)%ink.length,light=[3,5,9,16].includes(tone)
let size=Math.max(12,Math.min(title.length>17?14:17,Math.floor(h*1.54/Math.max(12,title.length))))
const ht=71+((i*29+id)%23)
const owned=b[6].some(i=>ownershipList(lists[i]))
return '<button data-id="'+id+'" data-owned="'+owned+'" aria-label="'+esc(b[1]+' · '+b[2]+(owned?' · Owned':'')).replaceAll('"','&quot;')+'" class="slot '+(front?'face fixedface':'')+'" style="--wt:'+(w<636?1:.9+Math.min(650,b[4]||220)/1900)+';--ht:'+ht+'%;--book-height:'+ht+';--cover:'+ink[tone]+';--ink:'+(light?'#2b1b35':'#fff0c6')+';--fs:'+size+'px"><span class="hardback"><span class="spine"><span class="lettering">'+spineTitle(title)+'</span></span><span class="front">'+(front?cover(b):'')+'</span></span></button>'}).join('')+(which?decor:'')
if(decor)ornament(row.querySelector('canvas'),which?'globe':'lamp')
}
function resetHover(row){
clearTimeout(hover)
row.querySelectorAll('.slot').forEach(e=>{e.classList.toggle('face',e.classList.contains('fixedface'));e.classList.remove('hovered')})}
function expand(b){
if(roll||current||!b.isConnected||b.classList.contains('hovered'))return
const row=b.parentNode
row.querySelectorAll('.hovered').forEach(e=>e.classList.remove('hovered'))
if(!b.classList.contains('face')){
let f=b.querySelector('.front');if(!f.firstChild)f.innerHTML=cover(byId(+b.dataset.id))
b.classList.add('face')
}
b.classList.add('hovered')
loadDetails(+b.dataset.id)
play(261+Number(b.dataset.id)%8*33,68,0,.026)}
for(let row of rows){
row.addEventListener('pointerover',e=>{let target=e.target.closest('.slot');if(e.pointerType!=='mouse'||!target||target.contains(e.relatedTarget)||roll||current)return;clearTimeout(hover);hover=setTimeout(()=>{resetHover(row);expand(target)},65)})
row.addEventListener('pointerleave',()=>resetHover(row))
row.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))expand(e.target)})
row.addEventListener('focusout',()=>resetHover(row))
row.addEventListener('click',e=>{let target=e.target.closest('.slot');if(target)inspect(target)})
}
let lastFilter,searchTerms
const table=makeTable(root,lists,labels,inspect,()=>{lastFilter=null;refresh()})
const cabinet=$('.cabinet'),tools=$('.casefoot'),viewOptions=all('.view-switch button')
let tableView=false
const bookSelector=()=>tableView?'.table-book':'.slot'
function setView(view){
  tableView=view==='table'
  root.dataset.layout=tableView?'table':'shelves'
  for(const b of viewOptions)b.setAttribute('aria-pressed',String(b.dataset.view===root.dataset.layout))
  $('.shelf-options').hidden=tableView
  $('#tableScroll').hidden=!tableView
  if(tableView)cabinet.before(tools)
  else cabinet.after(tools)
  $('#closeBook').setAttribute('aria-label',tableView?'Return to table':'Return to shelf')
  lastFilter=null
}
let initialView=new URLSearchParams(location.search).get('view')
try{initialView??=localStorage.getItem('dal.library.view')}catch{}
setView(initialView)
for(const b of viewOptions)b.onclick=()=>{
  if(root.dataset.layout===b.dataset.view)return
  const anchor=tableView ? byId(table.firstVisible()) || seen[0] : seen[0]
  setView(b.dataset.view)
  try{localStorage.setItem('dal.library.view',root.dataset.layout)}catch{}
  render(anchor)
}
function render(anchor){
clearTimeout(hover);cancelRoll()
const q=norm(search.value.trim()),s=category
const filter=s+'|'+q
if(filter!==lastFilter){
  if(q&&!searchTerms)searchTerms=new Map(books.map(b=>[b[0],norm(b[1]+' '+b[2])]))
  results=!q&&s==='all'?books:books.filter(b=>(s==='all'||(s[0]==='s'?b[5]===Number(s.slice(1)):b[6].includes(+s)))&&(!q||searchTerms.get(b[0]).includes(q)))
  if(tableView)results=table.order(results)
  lastFilter=filter
}
const pageSize=tableView?tablePageSize:rowCount*count
if(anchor)page=Math.floor(results.indexOf(anchor)/pageSize)
let max=Math.max(1,Math.ceil(results.length/pageSize))
page=Math.max(0,Math.min(page,max-1))
const start=page*pageSize
seen=results.slice(start,start+pageSize)
if(tableView){
  $('#tableScroll').hidden=!seen.length
  table.fill(seen,start,anchor)
}else{
  const visible=Math.ceil(seen.length/count)
  const split=visible?Math.ceil(seen.length/visible):0
  rows.forEach((row,i)=>{
    fill(row,seen.slice(i*split,(i+1)*split),i)
    if(i)row.previousElementSibling.hidden=row.hidden
  })
}
$('#empty').hidden=!!seen.length
$('#empty h2').textContent='No matching books'
$('#shelfNo').value=page+1;$('#pages').textContent=max
$('#prev').disabled=page===0;$('#next').disabled=page+1>=max
$('#surprise').disabled=$('.scene').disabled=!seen.length
$('.count').textContent=seen.length?fmt(start+1)+'–'+fmt(start+seen.length)+' of '+fmt(results.length)+(results.length===1?' book':' books'):'0 books'
updateCatalog(category)
}
function refresh(){page=0;render()}
function choose(v){category=v;search.value='';table.reset();lastFilter=null;refresh()}
search.oninput=refresh;$('#reset').onclick=()=>choose('all')
$('#reading').onclick=e=>{let el=$('#sources');el.hidden=!el.hidden;e.currentTarget.setAttribute('aria-expanded',!el.hidden);e.currentTarget.textContent='Reading lists '+(el.hidden?'＋':'−')}
$('#readingNow').onclick=()=>{$('#reading').click();choose('s2')}
function turn(p){
let dir=page<p?1:-1;page=p;render()
play(240);play(330,80,.04)
if(!reduce&&!tableView)for(const row of rows)row.animate([{opacity:.6,transform:'translateX('+dir*11+'px)'},{opacity:1,transform:'none'}],{duration:165,easing:'ease-out'})}
$('#shelfNo').onchange=e=>turn(Math.trunc(+e.target.value||1)-1)
$('#shelfNo').onkeydown=e=>{if(e.key==='Enter')e.target.blur()}
$('#next').onclick=()=>turn(page+1);$('#prev').onclick=()=>turn(page-1)
let startX,startY
$('.cabinet').addEventListener('touchstart',e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY},{passive:true})
$('.cabinet').addEventListener('touchend',e=>{if(current||tableView)return;let dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.6)$(dx<0?'#next':'#prev').click()},{passive:true})
const description=$('#description')
const more=$('#moreDesc')
function showScrollHint(){
 const overflow=description.scrollHeight-description.clientHeight-description.scrollTop
 more.hidden=description.hidden||overflow<=2
 description.classList.toggle('more-below',!more.hidden)
}
description.onscroll=showScrollHint
more.onclick=()=>description.scrollBy({top:description.clientHeight*.82,behavior:reduce?'instant':'smooth'})
const descriptionSize=new ResizeObserver(showScrollHint)
descriptionSize.observe(description)
function showDescription(id){
  description.hidden=false
  more.hidden=true
  description.setAttribute('aria-busy','true')
  description.textContent=''
  loadDetails(id).then(data=>{
    if(disposed||current?.[0]!==id)return
    description.removeAttribute('aria-busy')
    description.textContent=data?descriptionText(data[0]):''
    description.hidden=!!data&&!description.textContent
    if(!data){
      const retry=document.createElement('button')
      retry.textContent='Reload description'
      retry.onclick=()=>showDescription(id)
      description.append(retry)
    }
    description.scrollTop=0
    showScrollHint()
  })
}
function inspect(el){
cancelRoll();clearTimeout(hover)
current=byId(+el.dataset.id);returnTo=el
const [id,name,author,year,pages,status,listIds,,slug]=current
const old=el.getBoundingClientRect()
$('#fullTitle').textContent=name;$('#author').textContent=author
$('.data').textContent=[labels[status],year,pages?fmt(pages)+' pages':''].filter(Boolean).join(' · ')
$('.big').innerHTML=cover(current)
$('#hc').href='https://hardcover.app/books/'+encodeURIComponent(slug)
showBookCategories($('#bookCategories'),listIds,lists,value=>{
  close()
  choose(value)
  const first=$(bookSelector())
  if(first)first.focus({preventScroll:true})
  $('.cabinet').scrollIntoView({block:'nearest'})
})
showDescription(id)
if(!veil.open){
  veil.showModal()
  veil.appendChild(starC)
}
veil.scrollTop=0
$('#closeBook').focus({preventScroll:true})
if(!reduce&&!tableView){
let box=$('.big').getBoundingClientRect()
$('.big').animate([{transform:'translate('+(old.x-box.x)+'px,'+(old.y-box.y)+'px) rotateY(78deg) scale(.53)',opacity:.25},{transform:'translate(0,0) rotateY(0deg) scale(1)',opacity:1}],{duration:390,easing:'cubic-bezier(.18,.85,.24,1)'})
$('.blurb').animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:245,easing:'ease-out'})
}
play(392,140);play(587,175,.074)
}
function close(){
if(!current)return
current=null
veil.close()
root.appendChild(starC)
if(returnTo?.isConnected)returnTo.focus({preventScroll:true});else $('#category').focus({preventScroll:true})
}
veil.oncancel=e=>{e.preventDefault();close()}
$('#closeBook').onclick=close
veil.onclick=e=>{if(e.target===veil)close()}
root.addEventListener('keydown',e=>{
if(e.key==='Escape')cancelRoll()
if(current&&['ArrowRight','ArrowLeft'].includes(e.key)){let a=all(bookSelector()),i=a.indexOf(returnTo);inspect(a[(i+(e.key==='ArrowRight'?1:-1)+a.length)%a.length])}
})
function cancelRoll(){clearTimeout(roll);roll=0;all('.rolling').forEach(e=>e.classList.remove('rolling'));$('.die').classList.remove('rollingDie')}
function surprise(){
cancelRoll();rows.forEach(resetHover)
let a=all(bookSelector()),choices=a.filter(e=>+e.dataset.id!==lastPick)
if(!choices.length)choices=a
if(!choices.length)return
const end=choices[Math.floor(Math.random()*choices.length)]
lastPick=+end.dataset.id
if(reduce||tableView){inspect(end);return}
$('.die').classList.add('rollingDie')
loadDetails(lastPick)
let i=0
function tick(){
all('.rolling').forEach(e=>e.classList.remove('rolling'))
let e=a[(a.indexOf(end)+a.length*5-10+i)%a.length]
e.classList.add('rolling');play([392,440,494,587,659][i%5],60,0,.035)
if(i===10){sparkleBurst(e);roll=setTimeout(()=>inspect(end),130)}
else roll=setTimeout(tick,26+Math.pow(i++,2)*.88)}
tick()}
$('#surprise').onclick=$('.scene').onclick=surprise
let prevWidth=0
function layout(){
let w=root.clientWidth,h=top.hidden?(w<636?155:174):top.clientHeight
if(starC.width!==Math.ceil(w/2))starC.width=Math.ceil(w/2)
if(starC.height!==Math.ceil(root.clientHeight/2))starC.height=Math.ceil(root.clientHeight/2)
if(w===prevWidth)return
prevWidth=w
const face=h*.565,wide=w>=636
let n=Math.max(4,Math.min(19,Math.floor((w*(w>=690?.78:.88)-(wide?2:1)*(face+11))/(w<636?45:46))+(wide?2:1)))
if(w<355)n=4
if(tableView){
  if(!count){count=n;render()}else count=n
  return
}
if(n!==count){const offset=page*count;page=Math.floor(offset/n);count=n;if(current)close();render()}
for(let row of rows)if(!row.hidden)row.style.setProperty('--face',(row.clientHeight*.565)+'px')
}

layout()

const resizer=new ResizeObserver(layout)
resizer.observe(root)
vines($('.vine'));observatory(0);if(!reduce)requestAnimationFrame(sky)

return ()=>{
  disposed=true
  observer.disconnect()
  resizer.disconnect()
  descriptionSize.disconnect()
  clearTimeout(animationTimer)
  clearTimeout(hover)
  cancelRoll()
  audio?.close()
}
}
