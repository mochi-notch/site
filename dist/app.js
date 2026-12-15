const $ = selector => document.querySelector(selector)
const shell = $('.shell'), tray = $('#preview'), screenEl = $('#screen')
const hint = $('#hint'), compact = $('#compact')
document.querySelectorAll('.beta').forEach(b => b.onclick = () => $('dialog').showModal())

const paths = {
 Branch:'M6 3v12M6 15c0-6 12-2 12-8M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 Shuffle:'M3 6h3c6 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
 RepeatTrack:'M3 12V9q0-3 3-3h14l-3-3m3 3-3 3m4 3v3q0 3-3 3H4l3 3m-3-3 3-3',
 Lyrics:'M14 4h6v6m0-6-7 7M4 14v6h6m-6 0 7-7',
 Player:'M20 10h-6V4m0 6 7-7M10 20v-6H4m6 0-7 7',
 Cloud:'M6 19a5 5 0 1 1 1-10 6 6 0 0 1 12 2 4 4 0 1 1 0 8Z',
 Trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 Home:'M2 11 11 3.5Q12 2.7 13 3.5L22 11M5 9v11h5v-6h4v6h5V9M17 6V4h2v4',
 Calendar:'M3 7Q3 4 6 4H18Q21 4 21 7V18Q21 21 18 21H6Q3 21 3 18ZM3 8H21M8 12h.1m4 0h.1m4 0h.1M8 16h.1m4 0h.1m4 0h.1',
 Tasks:'M12 7H22M12 17H22M8 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0M2 6l2 2 4-5',
 Files:'M12 2v12m-4-4 4 4 4-4M6 8H5L1.5 15v5h21v-5L19 8H18M2 15h5l2 3h6l2-3h5',
 Pin:'M6 3H18L15 7V11Q20 12 20 16H4Q4 12 9 11V7ZM12 16V22',
 Settings:'M10 2h4l.5 3 2 .8 2.5-1.5 2.5 2.8-1.7 2.4.8 1.6 2.4.6-.2 3.2-2.8.6-1 1.7 1 2.4-2.7 2-2-1.9-2 .5-.6 2.7H10l-.6-2.8-2-.7-2.2 1.4-2.5-2.6L4 16l-.8-1.9L1 13.6v-3.4l2.7-.6.8-1.8-1.4-2.1 2.6-2.3L8 5l1.5-.5ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 Play:'M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z',
 Pause:'M5 4H10V20H5ZM14 4H19V20H14Z',
 Next:'M1 5 12 12 1 19ZM12 5 23 12 12 19Z',
 Previous:'M23 5 12 12 23 19ZM12 5 1 12 12 19Z',
 Back:'M15 5l-7 7 7 7', Forward:'M9 5l7 7-7 7', Down:'M5 9l7 7 7-7',
 Chart:'M2 21H22M5 16V9m5 7V4m5 12V7m5 9v-5',
 AirDrop:'M9 13a4 4 0 1 1 6 0M6 16a8 8 0 1 1 12 0M4 19a11 11 0 1 1 16 0M12 15l4 6H8Z',
 Document:'M5 2h9l5 5v15H5ZM14 2v6h5M9 12h6m-6 4h5',
 Close:'M6 6l12 12M6 18 18 6'
}
const svg = name => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[name]+'"/></svg>'
const icon = (name,label=name) => '<button type="button" class="action" data-go="'+name+'" title="'+label+'" aria-label="'+label+'">'+svg(name)+'</button>'
const tabs = ['Home','Calendar','Tasks']
$('#tabs').innerHTML = tabs.map(name=>icon(name)).join('')
$('#tools').innerHTML = icon('Files') + icon('Pin','Pin panel') + icon('Settings')

let view='Home', pinned=false, opened=false, scene=0, decision='', date=new Date()
let playing=false, song=0, elapsed=116, seconds=19, draft=''
let hoverTimer, leaveTimer, tabTimer, lastResize=0
const tracks=['Alpine Morning','Twilight Walk','Lake Light']
const scenes=['Winter','Forest','Village','MushroomGrotto','Desert','Grassland','Water','Ground','Void']
const samples=['Design.sketch','Release notes.md','Mountain.png']
const files=[...samples]
const escapeText = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const clock = s => Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
const buddy = () => !decision?'waiting':decision==='Request denied'?'paused':'happy'
const cover = () => '<span class="album" aria-hidden="true" style="filter:hue-rotate('+song*64+'deg)"></span>'
const playback = () => icon(playing?'Pause':'Play')+icon('Next','Next track')

function home(){

 return `<div class="scene" data-scene="${scenes[scene]}">
   <button data-go="Cycle" aria-label="Change island scene" title="Change island scene"></button>
   <button class="mascot" data-go="RequestBuddy" aria-label="Show testing session"><span class="pet ${prefs.pet} ${buddy()}"></span></button>
   <button class="mascot worker" data-go="WorkBuddy" aria-label="Show working session"><span class="pet ${prefs.pet} ${activityStep===3?(prefs.emotion?'happy':'paused'):'working'}"></span></button>
 </div>
 <div class="overview">
  <button class="session work" data-go="Activity"><i></i><span><b>Polish the website</b><small>Codex · ${activityStep===3?"Keyboard checks passed":"Checking the layout"}</small></span><em id="duration">${activityStep===3?"idle":clock(seconds)}</em>${svg('Down')}</button>
  <div class="requestLine"><button class="session request" data-go="Tests"><i></i><span><b>Run the project tests</b><small>Codex · ${decision || 'Needs approval · npm run test'}</small></span></button>
   <button class="reviewLink" data-go="${decision?'Repeat':'Review'}">${decision?'Replay':'Review'}${svg('Down')}</button></div>
  ${meters()}
  <div class="strip">
   <button data-go="Music" title="Show the full player">${cover()}<span class="track"><b>${tracks[song]}</b><span>Mochi Radio</span><i class="position"></i></span>
    <span class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i></span></button>
   ${playback()}
  </div>
 </div>`
}

function resize(){
 if(!opened)return
 const next=tray.offsetHeight+'px'
 if(shell.style.getPropertyValue('--height')!==next){
  lastResize=performance.now()
  shell.style.setProperty('--height',next)
 }
}
new ResizeObserver(resize).observe(tray)

function updatePlayback(){
 syncLyrics()
 shell.classList.toggle('playing',playing)
 shell.style.setProperty('--position',elapsed/180*100+'%')
 if($('#seek')){
  $('#seek').value=elapsed
  $('#elapsed').textContent=clock(elapsed)
 }
}

function render(){
 const old=document.activeElement, restore=screenEl.contains(old)
 const scroll=screenEl.scrollTop
 const logScroll=screenEl.querySelector('.log')?.scrollTop
 const priorView=shell.dataset.view
 const changed=shell.dataset.view!==view
 shell.dataset.view=view
 shell.style.setProperty('--glass',prefs.glass/100)
 shell.classList.toggle('noIsland',!prefs.island)
 shell.classList.toggle('noStrip',!prefs.music)
 const back=['Activity','Tests','Usage'].includes(view)
 $('#tabs').hidden=back
 $('#return').hidden=!back
 if(view==='Activity'&&changed&&!nextEvent)nextEvent=Date.now()+6000
 lastLine=-1
 shell.dataset.scene=scenes[scene]
 screenEl.innerHTML=view==='Home'?home():'<div class="pane">'+panel()+'</div>'
 if(changed && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  screenEl.animate([{opacity:.35,transform:'translateY(-4px)'},{opacity:1,transform:'none'}],{duration:180,easing:'ease-out'})
 }
 screenEl.scrollTop=changed?0:scroll
 const log=screenEl.querySelector('.log')
 if(log)log.scrollTop=changed||logScroll==null?log.scrollHeight:logScroll
 if(changed&&old===$('#return')&&!back)$('#tabs button').focus({preventScroll:true})
 if(changed&&priorView==='Usage'&&feeds[view]&&log)log.scrollTop=log.scrollHeight
 if(restore){
  const key=old.dataset.go
  const replacement=key && screenEl.querySelector('[data-go="'+key+'"]')
  const toggle=['Play','Pause'].includes(key) && screenEl.querySelector('[data-go="Play"],[data-go="Pause"]')
  const focusTarget=replacement||toggle||screenEl
  focusTarget.focus({preventScroll:true})
 }
 $('#try').firstChild.textContent=decision?'Replay request ':'Review a request '
 const selected=tabs.indexOf(view)
 $('#tabs').style.setProperty('--tab',Math.max(selected,0))
 $('#tabs').classList.toggle('inactive',selected<0)
 for(const b of document.querySelectorAll('.toolbar [data-go]')){
  b.setAttribute('aria-pressed',b.dataset.go==='Pin'?pinned:b.dataset.go===view)
 }
 hint.textContent=view==='Home'?'Collapse notch':'Back to home'
 updatePlayback()
 resize()
}

function openPanel(){
 clearTimeout(leaveTimer)
 clearTimeout(hoverTimer)
 if(opened)return
 const focus=compact===document.activeElement || document.activeElement===$('#reopen')
 opened=true
 compact.setAttribute('aria-expanded','true')
 compact.hidden=true
 tray.hidden=false
 shell.classList.add('open','opening')
 setTimeout(()=>shell.classList.remove('opening'),400)
 render()
 if(focus)($('#tabs').hidden?$('#return'):$('#tabs button')).focus({preventScroll:true})
}

function collapse(){
 clearTimeout(leaveTimer)
 clearTimeout(hoverTimer)
 clearTimeout(tabTimer)
 opened=false
 view='Home'
 pinned=false
 const pin=$('[data-go=Pin]')
 pin.title='Pin panel'
 pin.setAttribute('aria-label',pin.title)
 compact.setAttribute('aria-expanded','false')
 tray.hidden=true
 compact.hidden=false
 renderCompact()
 shell.classList.remove('open')
 hint.textContent='Open notch'
}

function closeAndFocus(){
 collapse()
 compact.focus({preventScroll:true})
}

$('#reopen').onclick=openPanel
compact.onclick=()=>{
 if(!decision&&prefs.approval)view='Review'
 else if(timer&&prefs.countdown)view='Timer'
 openPanel()
}
compact.oncontextmenu=e=>{e.preventDefault();view='Timer';timerFrom='Calendar';openPanel()}
$('#shut').onclick=closeAndFocus
hint.onclick=()=>{
 if(!opened)openPanel()
 else if(view==='Home')closeAndFocus()
 else {view='Home';render()}
}

// Match MochiPreferences' default hover delays and PanelTabSwitcher's dwell.
shell.onpointerenter=e=>{
 clearTimeout(leaveTimer)
 if(e.pointerType==='mouse'&&!opened&&prefs.hover)hoverTimer=setTimeout(openPanel,prefs.open)
}
$('.demo').onpointerleave=e=>{
 clearTimeout(hoverTimer)
 if(e.pointerType!=='mouse'||pinned||!opened)return
 leaveTimer=setTimeout(()=>{
  if(!pinned && !document.activeElement.matches('.shell input, .shell select, .shell :focus-visible'))collapse()
 },performance.now()-lastResize<400?Math.max(950,prefs.close):prefs.close)
}
$('.demo').onpointerenter=()=>clearTimeout(leaveTimer)
document.addEventListener('pointerdown',e=>{
 if(opened&&!pinned&&!e.target.closest('.demo'))collapse()
})
document.addEventListener('keydown',e=>{
 if(!opened||$('dialog').open)return
 if(e.key==='Escape'){
  if(view==='Lyrics'){view='Music';render()}
  else if(view==='File'||view==='Finder'){view='Files';render()}
  else if(view==='Tasks'&&composing){composing=false;render()}
  else closeAndFocus()
  return
 }
 if(!prefs.shortcuts||e.metaKey||e.ctrlKey||e.altKey||e.target.matches('input,select,textarea'))return
 if(e.key.toLowerCase()==='l'&&prefs.lyrics&&['Music','Lyrics'].includes(view)){
  view=view==='Music'?'Lyrics':'Music';render();return
 }
 if(view==='Files'&&e.key===' '&&e.target.dataset.go?.startsWith('file')){
  e.preventDefault();e.target.click();return
 }
 if(!['Home','Files'].includes(view)||!e.key.startsWith('Arrow')||!shell.contains(document.activeElement))return
 const options=[...screenEl.querySelectorAll(view==='Home'?'.session':'[draggable=true]')]
 if(!options.length)return
 const step={ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1}[e.key]
 if(!step)return
 e.preventDefault()
 options[Math.min(options.length-1,Math.max(0,options.indexOf(document.activeElement)+step))].focus()
})
for(const b of document.querySelectorAll('#tabs button')){
 b.onpointerenter=e=>{
  if(e.pointerType!=='mouse'||document.activeElement.matches('#add input'))return
  tabTimer=setTimeout(()=>{
   if(opened&&view!==b.dataset.go){view=b.dataset.go;render()}
  },90)
 }
 b.onpointerleave=()=>clearTimeout(tabTimer)
}

tray.onclick=e=>{
 const target=e.target.closest('[data-go]')
 if(!target)return
 const k=target.dataset.go
 $('#result').classList.remove('notice')
 clearTimeout(tabTimer)
 clearTimeout(leaveTimer)
 if(k==='Pin'){
  pinned=!pinned
  target.setAttribute('aria-pressed',pinned)
  target.title=pinned?'Unpin panel':'Pin panel'
  target.setAttribute('aria-label',target.title)
  return
 }
 if(k==='Cycle')scene=(scene+1)%scenes.length
 else if(k.startsWith('scene')){scene=+k.slice(5);view='Home'}
 else if(k.startsWith('day'))date.setDate(+k.slice(3))
 else if(k==='Today')date=new Date()
 else if(k==='Forward'||k==='Back')date=new Date(date.getFullYear(),date.getMonth()+(k==='Forward'?1:-1),1)
 else if(k==='Play'||k==='Pause'){
  if(elapsed===180)elapsed=0
  playing=!playing
 }
 else if(k==='Next'||k==='Previous')changeTrack(k==='Next'?1:-1)
 else if(k==='WorkBuddy')view='Activity'
 else if(k==='Repeat'||k==='Review')review()
 else if(k==='Details'||k==='RequestBuddy')view='Tests'
 else if(['Deny','Allow','Confirm'].includes(k)){
  decision={Deny:'Request denied',Allow:'Approved once',Confirm:'Rule approved in demo'}[k]
  view='Home'
  $('#result').textContent=decision
 }
 else if(k==='Return')view=view==='Usage'?usageReturn:'Home'
 else if(k===view&&['Settings','Files'].includes(k))view='Home'
 else if(k==='Branch'){
  const name=feeds[view].branch
  if(!navigator.clipboard){announce('Branch · '+name);return}
  navigator.clipboard.writeText(name).then(()=>{
   target.textContent='Copied!'
   setTimeout(()=>target.innerHTML=svg('Branch')+name,1200)
  }).catch(()=>announce('Branch · '+name))
  return
 }
 else if(k==='ReplayFeed'){activityStep=0;seconds=0;nextEvent=Date.now()+5500}
 else if(k.endsWith('Usage')){
  usageReturn=feeds[view]?view:'Home'
  provider=k.slice(0,-5)
  view='Usage'
 }
 else if(k.startsWith('filter'))provider=k.slice(6)
 else if(k.startsWith('cost'))usageDay=+k.slice(4)
 else if(k==='Shuffle')shuffle=!shuffle
 else if(k==='RepeatTrack')repeat=(repeat+1)%3
 else if(k.startsWith('lyric')){elapsed=+k.slice(5)*18;updatePlayback();return}
 else if(k==='Player')view='Music'
 else if(k==='Down')view='Home'
 else if(k==='Timer'){if(view!=='Clock')timerFrom=view;view='Timer'}
 else if(k.startsWith('minutes')){
  timer=+k.slice(7)*60;timerEnd=Date.now()+timer*1000;timerRunning=true
 }
 else if(k==='StopTimer'){timer=0;timerRunning=false}
 else if(k==='PauseTimer'){timerRunning=!timerRunning;timerEnd=Date.now()+timer*1000}
 else if(k==='TimerBack')view=timerFrom
 else if(k==='Join'){
  joined=joined===date.toDateString()?'':date.toDateString()
  announce(joined?'Joined sample meeting':'Left sample meeting')
 }
 else if(k==='New'){composing=true;due=localDate(Date.now()+3600000)}
 else if(k==='Discard'){draft='';composing=false}
 else if(k.startsWith('delete'))tasks.splice(+k.slice(6),1)
 else if(k.startsWith('edit')){editing=+k.slice(4);due=tasks[editing][2];composing=false;view='Deadline'}
 else if(k==='Save'){tasks[editing][2]=due;view='Tasks'}
 else if(k==='Import'){
  if(!imported)tasks.push(['Send design notes',false,'',true],['Pick up coffee',false,'',true])
  imported=true;view='Tasks'
 }
 else if(k.startsWith('file')){chosen=+k.slice(4);view='File'}
 else if(k.startsWith('remove')){files.splice(+k.slice(6),1);view='Files'}
 else if(k==='Reset'){files.splice(0,files.length,...samples);announce('Sample files restored')}
 else if(k==='Clear')files.length=0
 else if(['SendOne','SendAll','AirDrop'].includes(k)){
  shareAll=k==='SendAll'||(k==='AirDrop'&&files.length>1)
  if(k==='AirDrop')chosen=0
  view='AirDrop'
 }
 else if(k==='Send'){announce('Demo complete · Nothing was sent');view='Files'}
 else if(k==='Shelf')view='Files'
 else if(k.startsWith('preset'))[prefs.open,prefs.close]=[[0,150],[120,250],[220,350],[400,600]][+k.slice(6)]
 else if(k==='Defaults')Object.assign(prefs,initialPrefs)
 else if(k==='Check'){announce('Demo · You’re up to date');return}
 else if(['Preview','Volume','Brightness','Battery'].includes(k)){
  closeAndFocus()
  if(k!=='Preview'){
   const level=k==='Battery'?84:prefs[k.toLowerCase()]
   compact.innerHTML='<span>'+k+'</span><progress max="100" value="'+level+'"></progress>'+level+'%'
   setTimeout(()=>{if(!opened)renderCompact()},2200)
  }
  return
 }
 else view=k
 render()
 if(k==='New')$('#taskName').focus({preventScroll:true})
}

function review(){
 decision=''
 view='Review'
 $('#result').textContent=''
}
function visit(next){
 window.scrollTo(0,0)
 clearTimeout(leaveTimer)
 if(next==='Tasks'){composing=true;due=localDate(Date.now()+3600000)}
 if(next==='Review')review()
 else view=next
 if(opened)render()
 else openPanel()
 const first=screenEl.querySelector('input')||screenEl
 first.focus({preventScroll:true})
}
$('#try').onclick=()=>visit('Review')
for(const button of document.querySelectorAll('[data-preview]'))button.onclick=()=>visit(button.dataset.preview)
let noticeTimer
function announce(text){
 const notice=$('#result')
 notice.textContent=text
 notice.classList.add('notice')
 clearTimeout(noticeTimer)
 noticeTimer=setTimeout(()=>notice.classList.remove('notice'),2100)
}
const waveform=compact.querySelector('.wave')?.outerHTML||''
function renderCompact(){
 const slots={Agent:'<span class="pet '+prefs.pet+' working"></span>',Music:prefs.wave?waveform:'',Usage:'<b class="blue">8%</b>',Empty:'<span></span>'}
 compact.innerHTML=!decision&&prefs.approval?'<span>● Codex</span><b>Review</b>':
  timer&&prefs.countdown?'<span>◷</span><b data-time>'+clock(timer)+'</b>':slots[prefs.left]+slots[prefs.right]
}
tray.oninput=e=>{
 const input=e.target,key=input.dataset.pref
 if(key){
  if(input.type==='range'){
   prefs[key]=+input.value
   input.nextElementSibling.textContent=input.value
   shell.style.setProperty('--glass',prefs.glass/100)
  }else{
   prefs[key]=input.type==='checkbox'?input.checked:input.value
   render()
   screenEl.querySelector('[data-pref="'+key+'"]')?.focus({preventScroll:true})
   if(key==='theme')screenEl.scrollTop=0
  }
 }
 else if(input.id==='seek'){elapsed=+input.value;updatePlayback()}
 else if(input.dataset.task!==undefined){
  tasks[+input.dataset.task][1]=input.checked
  announce(input.checked?'Completed · See Prior Tasks':'Task reopened')
  render()
 }
 else if(input.id==='dueEnabled'){
  due=input.checked?localDate(Date.now()+3600000):''
  render()
 }
 else if(input.id==='due')due=input.value
 else if(input.id==='taskName')draft=input.value
}
tray.onsubmit=e=>{
 e.preventDefault()
 const t=e.target.querySelector('input').value.trim()
 if(!t)return
 tasks.unshift([t,false,due])
 draft='';due='';composing=false
 render()
}

tray.ondragstart=e=>{
 const tile=e.target.closest('[draggable]')
 if(tile)dropItem=+tile.dataset.go.slice(4)
}
tray.ondragend=()=>dropItem=null
shell.ondragover=e=>{
 e.preventDefault()
 clearTimeout(leaveTimer)
 if(!opened||view!=='Files'){view='Files';if(opened)render();else openPanel()}
}
shell.ondrop=e=>{
 e.preventDefault()
 const nearby=e.target.closest('[data-go="AirDrop"]')
 if(dropItem!=null){
  chosen=dropItem;dropItem=null
 }else{
  // Use generic stand-ins. Never read file names, paths, bytes or URLs.
  const count=Math.min(4,e.dataTransfer.files.length)
  if(!count)return
  for(let i=0;i<count;i++)files.unshift('Sample '+(files.length+1)+'.txt')
  chosen=0
 }
 if(nearby){shareAll=false;view='AirDrop'}
 render()
}
let ticks=0
setInterval(()=>{
 ticks++
 if(activityStep<3)seconds++
 if($('#duration'))$('#duration').textContent=activityStep===3?'idle':clock(seconds)
 if(view==='Activity'&&activityStep<3&&Date.now()>=nextEvent){
  const log=$('.log')
  if(log&&log.scrollHeight-log.clientHeight-log.scrollTop<8&&!log.querySelector('details[open]')){
   activityStep++
   nextEvent=Date.now()+3500
   render()
   $('.log').scrollTop=$('.log').scrollHeight
  }
 }
 if(timerRunning){
  timer=Math.max(0,Math.ceil((timerEnd-Date.now())/1000))
  document.querySelectorAll('[data-time]').forEach(t=>t.textContent=clock(timer))
  if(!timer){
   timerRunning=false
   announce('Timer finished')
   if(!opened)renderCompact()
   else if(['Timer','Calendar'].includes(view))render()
  }
 }
 if(ticks%12===0&&prefs.auto&&view==='Home'&&opened){
  scene=(scene+1)%scenes.length
  shell.dataset.scene=$('.scene').dataset.scene=scenes[scene]
 }
 if(!playing)return
 if(++elapsed>=180){
  changeTrack(1,true)
  if(opened&&['Home','Music','Lyrics'].includes(view))render()
 }
 updatePlayback()
},1000)
openPanel()
