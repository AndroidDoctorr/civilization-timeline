const $=s=>document.querySelector(s), field=$('#field'), dialog=$('dialog'),panel=$('#panel')
const covers=new Map();const paths={
layers:'M2 7l10-5 10 5-10 5z M2 12l10 5 10-5M2 17l10 5 10-5',
search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
saved:'M5 3h14v18l-7-5-7 5z',
add:'M12 4v16M4 12h16',out:'M4 12h16',
jump:'M3 6h18v15H3zM7 3v6M17 3v6M3 11h18',
down:'M6 9l6 6 6-6',drag:'M2 12h20M7 7l-5 5 5 5M17 7l5 5-5 5',
mouse:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0zM12 6v4'}
function icon(k,w=18){return '<svg aria-hidden="true" width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
for(let k of ['search','saved','add','out','in'])$('#'+k).insertAdjacentHTML('afterbegin',icon(k==='in'?'add':k,k==='saved'||k==='search'?21:17))
$('#jump').innerHTML=icon('jump',16)+'<span>Jump to</span>'+icon('down',15)
$('#hint').innerHTML=icon('drag',17)+' Drag to explore <b>·</b>'+icon('mouse',16)+' Scroll to zoom'
const names=['Civilizations','Technology','Culture','Migrations','Environment'],colors=['#b15032','#277578','#89568f','#476cb0','#678045']
const eras=[['Early humans',-2000000,200000],['Stone Age',-100000,10000],['Neolithic',-10000,1000],['Bronze Age',-3300,200],['Iron Age',-1200,100],['Classical',-500,100],['Middle Ages',500,100],['Early modern',1500,25],['Modern',1800,20]]
const steps=[1,2,5,10,20,25,50,100,200,500,1000,2000,5000,10000,20000,50000,100000,200000,500000]
const read=k=>JSON.parse(localStorage.getItem('epoch-'+k)||'[]'), save=(k,v)=>localStorage.setItem('epoch-'+k,JSON.stringify(v))
let custom=read('custom'), saved=read('saved'),layer=-1,center=-2600,step=200,preferred='',pixels=1,shown=[]
const all=()=>events.concat(custom).sort((a,b)=>a.y-b.y),filtered=()=>all().filter(e=>layer<0||layer===e.l)
const num=n=>Math.abs(n).toLocaleString('en-US'),date=y=>num(y||1)+(y<0?' BCE':' CE'),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const baseImage=e=>e.textOnly?null:e.id.startsWith('u')?'contours.svg':'images/'+e.p+'.webp',img=e=>covers.get(e.id)||baseImage(e),dot=i=>'<i style="--c:'+colors[i]+'"></i>'
const era=y=>eras.findLastIndex(a=>a[1]<=y)
$('nav').innerHTML=['All layers',...names].map((n,i)=>'<button data-l="'+(i-1)+'">'+(i?dot(i-1):icon('layers',16))+n+'</button>').join('')
$('#track').innerHTML=eras.map(([n],i)=>'<button data-era="'+i+'" style="--c:'+['#958470','#9d8156','#8e963f','#bf603a','#a47859','#7e6485','#597693','#518982','#426347'][i]+'">'+n+'</button>').join('')
const axis=y=>y>0?y-1:y, calendar=t=>t>=0?t+1:t
// Pinching changes the scale continuously. Labels still use the standard tick steps.
let touchPixels=null
function tickPixels(s,width=field.clientWidth){
 return (s===steps.at(-1)?width/4.6:clamp(width/8,108,195))/s
}
function go(y,s,id=''){
 if(s!==undefined){step=s;touchPixels=null}
 center=clamp(axis(y),-2000000,2025)
 preferred=id
 render()
}
// Keep surrounding finds on screen. A decade is useful for recent history,
// but a prehistoric date can have an uncertainty of many thousands of years.
function eventStep(y){
 if(y<=-1000000)return 100000
 if(y<=-400000)return 50000
 if(y<=-120000)return 20000
 if(y<=-60000)return 10000
 if(y<=-22000)return 5000
 if(y<=-10000)return 2000
 if(y<=-3500)return 1000
 if(y<=-1500)return 200
 if(y<=-700)return 100
 if(y>=1800||y>=-336&&y<=-323)return 5
 return y>=1400?10:25
}
function focusEvent(e){
 if(layer!==e.l)layer=-1
 go(e.y,e.textOnly?eventStep(e.y):eras[era(e.y)][2],e.id)
}
const landmarks=new Set(['h1','e0','e1','e2','e4','e5','e7','e8','e9','e10','e11','e13','e18','e20','e31','e33','e40','e43','e46','e48','h14','h144','h25','h60','h160','h100','h111'])
const eventDate=e=>(e.prehistoric||e.id==='h160'?'c. ':'')+date(e.y)
function render(){
 let W=field.clientWidth,H=field.clientHeight,mid=W/2,interval=(touchPixels??tickPixels(step,W))*step,w=clamp(W*.194,196,320),h=clamp(H/2-146,35,w*.56)
 pixels=interval/step
 let x=y=>mid+(axis(y)-center)*pixels,yr=calendar(Math.round(center)),a=era(yr)
 $('#date').innerHTML=num(yr)+' <span>'+(yr<0?'BCE':'CE')+'</span>'
 $('#period').textContent=eras[a][0]
 $('#scale').textContent=(step>=1000?step/1000+'k':step)+' yr'+(step===1?'':'s')
 $('#out').disabled=pixels<=tickPixels(steps.at(-1));$('#in').disabled=pixels>=tickPixels(1)
 document.querySelectorAll('nav button').forEach(b=>{b.classList.toggle('active',+b.dataset.l===layer);b.setAttribute('aria-pressed',+b.dataset.l===layer)})
 let b=$('[data-era="'+a+'"]')
 document.querySelectorAll('#track button').forEach((t,i)=>{t.classList.toggle('current',t===b);t.title=date(eras[i][1])+' – '+date(eras[i+1]?.[1]||2026)})
 $('#marker').style.left=b.offsetLeft+b.offsetWidth*(center-eras[a][1])/((eras[a+1]?.[1]||2026)-eras[a][1])-2+'px'
 if(window.syncMap?.(yr))return
 let ticks=''
 for(let j=Math.floor(center/step-mid/interval);j<center/step+mid/interval+1;j++){
 let y=step===1?calendar(j):j*step
 if(y>=-2000000&&y<=2026)ticks+='<div class="tick" style="left:'+x(y)+'px"><span>'+date(y)+'</span></div>'
 for(let k=1;k<10;k++){let m=calendar(j*step+k*step/10);if(m>=-2000000&&m<=2026)ticks+='<div class="minor" style="left:'+x(m)+'px"></div>'}
 }
 $('#ticks').innerHTML=ticks
 let list=filtered(),lanes=[[],[]],html='',nodes='',visible=list.filter(e=>Math.abs(x(e.y)-mid)<mid+w)
 const picks=[-2600,-3200,-3100,-2500,-3500,-2100,-2000]
 function priority(e){
  if(e.id===preferred)return -100
  if(e.id.startsWith('u'))return -50
  const offset=Math.abs(x(e.y)-mid)
  if(offset<1)return -25
  if(step===200&&layer===-1&&picks.includes(e.y))return picks.indexOf(e.y)
  // At broad scales keep recognizable anchors. At closer scales let
  // proximity win, so centering any marker reveals its card.
  const major=step>=100&&landmarks.has(e.id)
  const weight=major?0:step>=100&&!e.textOnly?0.12:0.2
  return 10+offset/W+weight
 }
 shown=[]
 visible.sort((a,b)=>priority(a)-priority(b)).forEach(e=>{
 let pos=x(e.y), c=colors[e.l],lane=[-3200,-2600,-2100].includes(e.y)?0:[-3500,-3100,-2500,-2000].includes(e.y)?1:list.indexOf(e)%2
 let assigned=false
 for(let l of [lane,1-lane]){
 let loc=pos
 const spacing=w+18
 const left=lanes[l].filter(n=>n<=pos),right=lanes[l].filter(n=>n>pos)
 if(left.length)loc=Math.max(loc,Math.max(...left)+spacing)
 if(right.length)loc=Math.min(loc,Math.min(...right)-spacing)
 if(Math.abs(pos-loc)>w*.42||lanes[l].some(o=>Math.abs(loc-o)<spacing-0.1))continue
 lanes[l].push(loc);shown.push(e);assigned=true
 let gap=clamp(H*.103,46,83)
 const art=img(e)
 const media=art?'<img draggable="false" alt="" src="'+art+'">':''
 const note=art||H<370?'':'<span class="excerpt">'+esc(e.body)+'</span>'
 html+='<div class="stem" style="--c:'+c+';left:'+pos+'px;height:'+(l?gap-34:gap)+'px;top:'+(l?34:-gap)+'px"></div><button data-id="'+e.id+'" class="card '+(art?'':'text-card')+'" style="--c:'+c+';--w:'+w+'px;--h:'+h+'px;left:'+(loc-w/2)+'px;'+(l?'top':'bottom')+':'+gap+'px">'+media+'<span class="caption"><span class="meta"><i></i>'+eventDate(e)+' &nbsp;·&nbsp; '+names[e.l]+'</span><span class="title">'+esc(e.title)+'</span>'+note+'</span></button>'
 break
 }
 nodes='<button class="node" data-id="'+e.id+'" title="'+esc(date(e.y)+' · '+e.title)+'" style="--c:'+c+';left:'+pos+'px;'+(assigned?'':'transform:translate(-50%,-45%) scale(.65)')+'"></button>'+nodes
 })
 if(!shown.some(e=>x(e.y)>-w/2&&x(e.y)<W+w/2)){
 let near=list.sort((a,b)=>Math.abs(center-axis(a.y))-Math.abs(center-axis(b.y)))[0]
 html+='<button id="near" class="box" style="position:absolute;bottom:58px;left:50%;transform:translateX(-50%)">Nearest event · '+date(near.y)+'</button>'
 }
 $('#cards').innerHTML=html+nodes
 if($('#near'))$('#near').onclick=()=>focusEvent(list[0])
}
$('nav').onclick=e=>{let b=e.target.closest('button');if(b){layer=+b.dataset.l;preferred='';render()}}
$('#home').onclick=()=>{layer=-1;go(-2600,200)}
function zoom(d,offset=0){
 const target=d>0?steps.find(s=>tickPixels(s)<pixels-1e-10):steps.findLast(s=>tickPixels(s)>pixels+1e-10)
 if(!target)return
 if(target===steps.at(-1))return go(-999000,target)
 go(calendar(center+offset/pixels-offset/tickPixels(target)),target)
}
$('#out').onclick=()=>zoom(1);$('#in').onclick=()=>zoom(-1)
let wheel=0
field.onwheel=e=>{e.preventDefault();if(Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.shiftKey)return go(calendar(center+(e.deltaX||e.deltaY)/pixels))
wheel+=e.deltaY*(e.deltaMode?35:1);if(Math.abs(wheel)>=45){zoom(Math.sign(wheel),e.clientX-field.clientWidth/2);wheel=0}}
bindPanZoom(field,{
 start:point=>({center,pixels,anchor:center+(point.x-field.clientWidth/2)/pixels}),
 pan:(base,from,to)=>{
  field.classList.add('moving')
  go(calendar(base.center-(to.x-from.x)/base.pixels))
 },
 pinch:(base,from,to,ratio)=>{
  const width=field.clientWidth
  const min=tickPixels(steps.at(-1),width)
  touchPixels=clamp(base.pixels*ratio,min,tickPixels(1,width))
  // Pick the nearest tick spacing by ratio, independent of the finger positions.
  const distance=s=>Math.abs(Math.log(tickPixels(s,width)/touchPixels))
  step=steps.reduce((best,s)=>distance(s)<distance(best)?s:best)
  const target=base.anchor-(to.x-width/2)/touchPixels
  go(calendar(touchPixels===min?-999000:target))
 },
 finish:()=>field.classList.remove('moving')
})
field.onclick=e=>{let id=e.target.closest('[data-id]')?.dataset.id;if(!id)return
 const event=all().find(t=>t.id===id)
 if(e.target.closest('.node')){
  const nearby=filtered().filter(t=>Math.abs(axis(t.y)-axis(event.y))*pixels<12)
  if(nearby.length>1)return browse(false,nearby)
 }
 detail(event)}
function moveEra(e){let b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-era]');if(!b)return
let i=+b.dataset.era,[,start,s]=eras[i],end=eras[i+1]?.[1]||2026
go(start+(end-start)*clamp((e.clientX-b.offsetLeft)/b.offsetWidth,0,1),s)}
$('#track').onpointerdown=moveEra
$('#track').onpointermove=e=>{if(e.buttons===1)moveEra(e)}
$('#track').onclick=e=>{if(!e.detail){let i=+e.target.dataset.era;go((eras[i][1]+(eras[i+1]?.[1]||2026))/2,eras[i][2])}}
window.onresize=()=>{if(touchPixels!==null)touchPixels=clamp(touchPixels,tickPixels(steps.at(-1)),tickPixels(1));render()}
window.onkeydown=e=>{if(dialog.open||document.body.classList.contains("mapping"))return
if(e.key==='ArrowRight'||e.key==='ArrowLeft')go(calendar(center+(e.key==='ArrowRight'?step:-step)))
if(['+','='].includes(e.key))zoom(-1)
if(e.key==='-')zoom(1)
if(e.key==='/'){e.preventDefault();browse()}
if(e.key==='Home')$('#home').click()}
render()
function openPanel(html){panel.innerHTML=html;if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
const searchText=value=>value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f,’']/g,'').trim()
function browse(only=false,nearby=null){
let kind='everything'
openPanel('<h2>'+(nearby?'Nearby events':only?'Bookmarks':'Search history')+'</h2><input placeholder="Search events, places or years" id="query">'+(only||nearby?'':'<div class="row"><button id="everything" class="dark">All events</button><button id="recent" class="box">New events</button><button id="textOnly" class="box">Text only</button></div>')+'<div id="results"></div>')
function results(){
 let q=searchText($('#query').value)
 let matches=(nearby||all()).filter(e=>(kind==='everything'||(kind==='recent'?e.id.startsWith('h'):e.textOnly))&&(!only||saved.includes(e.id))&&searchText([e.title,e.place,e.body,names[e.l],e.y<=-3500?'prehistory prehistoric':'',date(e.y)].join(' ')).includes(q))
 if(q)matches.sort((a,b)=>Number(searchText(b.title).includes(q))-Number(searchText(a.title).includes(q)))
 $('#results').innerHTML=matches.map(e=>'<button class="result" data-id="'+e.id+'">'+(img(e)?'<img loading="lazy" width="60" height="42" style="object-fit:cover;border-radius:5px" alt="" src="'+img(e)+'">':dot(e.l))+''+esc(e.title)+'<span>'+eventDate(e)+'</span></button>').join('')||'<p>'+(only&&!q?'Open an event and select Bookmark to save it here.':'No matching events.')+'</p>'
}
if($('#recent')){
 const options=['everything','recent','textOnly']
 for(const key of options)$('#'+key).onclick=()=>{
  kind=key
  for(const k of options)$('#'+k).className=k===kind?'dark':'box'
  results()
 }
}
$('#query').oninput=results;$('#query').focus();results()
$('#results').onclick=e=>{let b=e.target.closest('button');if(b){let t=all().find(t=>t.id===b.dataset.id);focusEvent(t);detail(t)}}
}
$('#search').onclick=()=>browse();$('#saved').onclick=()=>browse(true)
const database=new Promise((resolve,reject)=>{let r=indexedDB.open('EpochAtlas',1);r.onupgradeneeded=()=>r.result.createObjectStore('images');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})
async function photos(id,data){
 let db=await database
 return new Promise((resolve,reject)=>{let tx=db.transaction('images',data?'readwrite':'readonly'),s=tx.objectStore('images'),r=data?s.put(data,id):s.get(id)
 tx.oncomplete=()=>resolve(data||r.result||[]);tx.onabort=()=>reject(tx.error)})
}

async function cover(id,files){
 if(covers.has(id))URL.revokeObjectURL(covers.get(id))
 covers.delete(id)
 if(files.length)covers.set(id,URL.createObjectURL(files.at(-1)))
}
database.then(async db=>{let r=db.transaction('images').objectStore('images').openCursor();r.onsuccess=()=>{let c=r.result;if(c){cover(c.key,c.value);c.continue()}else if(covers.size)render()}}).catch(()=>{})
let preview
async function detail(e,index){
 let files=[]
 try{files=await photos(e.id)}catch{}
 if(index==null)index=files.length
 if(preview)URL.revokeObjectURL(preview)
 let src=index?(preview=URL.createObjectURL(files[index-1])):baseImage(e),book=saved.includes(e.id)
 const hero=src?'<img class="hero" alt="'+esc(e.title)+'" src="'+src+'"><div class="row"><small style="font-size:10px;letter-spacing:1px">'+(index?'Attachment '+index+' of '+files.length:e.id.startsWith('u')?'Personal event':'AI illustration · interpretive')+'</small>'+(files.length>(e.textOnly?1:0)?'<button id="prev" aria-label="Previous image">←</button><button id="next" aria-label="Next image">→</button>':'')+(index?'<button id="remove">Remove</button>':'')+'</div>':''
 openPanel(hero+'<div class="meta" style="--c:'+colors[e.l]+'">'+dot(e.l)+eventDate(e)+' · '+names[e.l]+'</div><h2>'+esc(e.title)+'</h2><strong>'+esc(e.place)+'</strong><p>'+esc(e.body)+'</p>'+(e.url?'<a target="_blank" rel="noopener" href="'+e.url+'">Further reading ↗</a>':'')+'<div class="row"><button class="dark" id="locate">View on timeline</button><button id="book">'+icon('saved')+(book?'Bookmarked ✓':'Bookmark')+'</button></div><button class="box" id="attach">+ Attach image</button> <button id="prompt">Image prompt</button><input hidden type="file" id="file" accept="image/png,image/jpeg,image/webp"><div id="extra"></div><p style="font-size:12px">Dates and regional era boundaries are approximate. Images and personal events stay in this browser.</p>'+(e.id.startsWith('u')?'<button id="del">Delete event</button>':''))
 if(e.prehistoric){
  const age=document.createElement('p')
  age.className='age-note'
  age.textContent='About '+num(e.y<=-100000?Math.round((2000-e.y)/1000)*1000:Math.round((2000-e.y)/100)*100)+' years ago. The timeline uses a rounded date for this evidence.'
  $('#panel strong').after(age)
 }
 $('#book').onclick=()=>{saved=book?saved.filter(id=>id!==e.id):saved.concat(e.id);save('saved',saved);detail(e,index)}
 $('#locate').onclick=()=>{focusEvent(e);dialog.close()}
 const related=connections.get(e.id)
 if(related){
  const group=document.createElement('div')
  group.className='related'
  group.innerHTML='<small>Connected events</small>'
  for(const t of [...related].sort((a,b)=>a.y-b.y)){
   const link=document.createElement('button')
   link.className='result'
   link.innerHTML=dot(t.l)+esc(t.title)+'<span>'+date(t.y)+'</span>'
   link.onclick=()=>{focusEvent(t);detail(t)}
   group.append(link)
  }
  $('#locate').parentElement.before(group)
 }
 const sequence=filtered(),at=sequence.findIndex(t=>t.id===e.id)
 if(at>=0){
  const controls=document.createElement('div')
  controls.className='row'
  for(const offset of [-1,1]){
   const next=sequence[at+offset]
   if(!next)continue
   const button=document.createElement('button')
   button.className='box'
   button.textContent=offset<0?'‹ Earlier event':'Later event ›'
   button.title=date(next.y)+' · '+next.title
   button.onclick=()=>{focusEvent(next);detail(next)}
   controls.append(button)
  }
  $('#locate').parentElement.before(controls)
 }
 $('#attach').onclick=()=>$('#file').click()
 $('#file').onchange=async ev=>{let f=ev.target.files[0];if(!f)return
 try{await validate(f);let data=await photos(e.id,files.concat(f));cover(e.id,data);render();detail(e)}catch{alert('Could not save this image. Check the file format and available browser storage.')}}
 if($('#prev')){
  const first=e.textOnly?1:0
  $('#prev').onclick=()=>detail(e,index===first?files.length:index-1)
  $('#next').onclick=()=>detail(e,index===files.length?first:index+1)
 }
 if(index)$('#remove').onclick=async()=>{if(confirm('Remove this image?')){files.splice(index-1,1);await photos(e.id,files);cover(e.id,files);render();detail(e)}}
 if($('#del'))$('#del').onclick=async()=>{if(confirm('Delete this event and its images?')){await photos(e.id,[]);cover(e.id,[]);custom=custom.filter(t=>t.id!==e.id);save('custom',custom);dialog.close();render()}}
 $('#prompt').onclick=()=>{$('#extra').innerHTML='<p>Use this prompt in your preferred image generator, then attach the result here.</p><textarea rows="5" id="promptText"></textarea><button id="copy">Copy prompt</button>'
 let t=$('#promptText');t.value='Create a panoramic museum illustration of '+e.title+', '+e.place+', around '+date(e.y)+'. '+e.body+' Use period-appropriate clothing, tools, architecture and landscape. Natural light, earthy colors, finely detailed oil painting. No captions.'
 $('#copy').onclick=async()=>{t.select();try{await navigator.clipboard.writeText(t.value);$('#copy').textContent='Copied'}catch{$('#copy').textContent='Press Ctrl+C'}};t.scrollIntoView({block:'nearest'})}
}
async function validate(f){if(!['image/png','image/jpeg','image/webp'].includes(f.type))throw Error();let bitmap=await createImageBitmap(f);bitmap.close()}
$('#scale').onclick=()=>{openPanel('<h2>Years per tick</h2><p>The visible span covers about '+num(Math.round(Math.min(2026,center+field.clientWidth/2/pixels)-Math.max(-2000000,center-field.clientWidth/2/pixels)))+' years. An 80-year lifetime measures '+(pixels*80).toLocaleString('en-US',{maximumSignificantDigits:3})+' pixels at this scale.</p><div class="row">'+steps.map(s=>'<button data-s="'+s+'" class="'+(s===step?'dark':'box')+'">'+num(s)+'</button>').join('')+'</div><p>Each space between labeled dates covers the same number of years. The era bar below gives each period equal room for navigation.</p>');panel.onclick=ev=>{if(ev.target.dataset.s){go(+ev.target.dataset.s===500000?-999000:calendar(center),+ev.target.dataset.s);dialog.close()}}}
function form(add){
 let y=calendar(Math.round(center))
 openPanel('<h2>'+(add?'Add event':'Jump to a year')+'</h2><form>'+(add?'<label>Event title</label><input required name="title" maxlength="80" placeholder="What happened?">':'')+'<div class="row"><input required type="number" aria-label="Year" name="year" min="1" max="2000000" value="'+Math.abs(y)+'"><select aria-label="Era" name="sign"><option value="-1">BCE</option><option value="1" '+(y>0?'selected':'')+'>CE</option></select></div>'+(add?'<label>Layer</label><select name="layer">'+names.map((n,i)=>'<option value="'+i+'" '+(layer===i?'selected':'')+'>'+n+'</option>').join('')+'</select><label>Location</label><input name="place" maxlength="100"><label>Description</label><textarea name="body" maxlength="3000"></textarea><label>Image or map (optional)</label><input type="file" name="picture" accept="image/jpeg,image/png,image/webp"><p>Saved only in this browser.</p>':'<p>Enter a year from 2,000,000 BCE through 2026 CE.</p>')+'<div class="row"><button class="dark">'+(add?'Save event':'Jump to year')+'</button></div></form>')
 $('form').onsubmit=async ev=>{ev.preventDefault();let d=new FormData(ev.target),y=d.get('year')*d.get('sign')
 if(y>2026)return alert('Choose a year through 2026 CE.')
 if(add){
 let t={id:'u'+Date.now(),title:d.get('title').trim(),place:d.get('place'),body:d.get('body'),y,l:+d.get('layer'),p:all().sort((a,b)=>Math.abs(a.y-y)-Math.abs(b.y-y))[0].p}
 if(!t.title)return alert('Enter a title.')
 let f=d.get('picture')
 try{if(f.size){await validate(f);await photos(t.id,[f]);cover(t.id,[f])}save('custom',custom.concat(t));custom.push(t)}catch{return alert('Unable to save. Check image format and browser storage.')}
 focusEvent(t)
 }else go(y,y<=-10000?eventStep(y):eras[era(y)][2])
 dialog.close()}
}
$('#jump').onclick=()=>form(false);$('#add').onclick=()=>form(true)

