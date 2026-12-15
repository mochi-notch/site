// Scenario data stays in memory and never reaches a provider or the host Mac.
const prefs={hover:true,open:220,close:350,glass:79,branch:true,island:true,auto:false,
 pet:'rocky',music:true,lyrics:true,monday:false,allDay:true,approval:false,wave:true,
 countdown:true,left:'Music',right:'Agent',budget:15,volume:66,brightness:78,weekly:false,
 shortcuts:true,quiet:true,theme:'Appearance',provider:'Codex',emotion:false,calendar:true}
const initialPrefs={...prefs}
const button=(go,text,extra='')=>`<button type="button" data-go="${go}" ${extra}>${text}</button>`
let provider='Codex', usageDay=29, usageReturn='Home', activityStep=0, nextEvent=0
const feeds={
 Activity:{
  id:'mocch #1',branch:'main',mode:'Auto',
  prompt:'Can you make the calendar easier to use on a phone and check the layout on desktop too?',
  entries:[
   ['message','I’ll check how the month grid fits on a narrow screen, then adjust the spacing and test both layouts.'],
   ['Read','src/Calendar.tsx'],['Read','src/calendar.css'],
   ['Bash','npm run check:layout -- --width 320','Failed','The last week of the month covers the event title.'],
   ['Edit','src/calendar.css · 8 additions, 4 deletions'],
   ['message','The last week now fits. I moved the event time beside the title and kept the day buttons large enough to tap.'],
   ['Bash','npm run check:layout -- --width 320'],
   ['Bash','npm run check:layout -- --width 1440'],
   ['Bash','npm run build -- --mode preview'],
   ['message','The calendar fits at both sizes. I’ll check the keyboard controls and make sure switching months keeps the selected day in view.']
  ]
 },
 Tests:{
  id:'mocch #2',branch:'fix/notch',mode:'Ask',
  prompt:'Run the tests for the new notch controls. Check that Escape takes me back to the compact notch.',
  entries:[
   ['message','I’ll look up the test script and check which parts of the notch it covers.'],
   ['Read','package.json'],['Bash','ls tests/notch'],
   ['Read','tests/notch/keyboard.spec.js'],
   ['message','The suite covers pinning, keyboard navigation and the approval buttons. Can I run it now?']
  ]
 }
}
const continuation=[
 ['Bash','npm run test:keyboard','Running'],
 ['Bash','npm run test:keyboard','Completed','12 checks passed.'],
 ['message','Keyboard checks passed. The calendar keeps focus on the selected day when you change months. I also checked the six-row layout at both widths.']
]
function entry([kind,text,status='Completed',note='']){
 const message=kind==='message'
 return `<details class="entry ${message?'message':status}"><summary>
 ${message?'<span>'+text+'</span>':'<b>'+kind+'</b><em>'+status+'</em><i>'+text+'</i>'}
 </summary>${message?'':'<code>'+text+'</code>'+(note?'<small>'+note+'</small>':'')}</details>`
}
function feed(){
 const work=view==='Activity',data=feeds[view]
 const completed=decision && decision!=='Request denied'
 const log=[...data.entries]
 if(prefs.emotion)log.splice(1,0,['message','I’m happy to help. Let’s get this ready for the next build!'])
 if(work){
  if(activityStep)log.push(continuation[Math.min(activityStep,2)-1])
  if(activityStep===3)log.push(continuation[2])
 }else if(decision){
  if(completed)log.push(['Bash','npm run test','Completed','18 tests passed in 2.1 seconds.'])
  log.push(['message',completed?'All 18 tests passed, including Escape and pinning. The notch returns to compact mode without moving the headline.':'You declined this request. I left the tests untouched.'])
 }
 return `<div class="feedHead"><b>${data.id}</b>${prefs.branch?button('Branch',svg('Branch')+data.branch,'title="Copy sample branch"'):''}<strong>${data.mode}</strong></div>
 <div class="log" role="region" aria-label="Simulated conversation" tabindex="0"><div class="prompt">${data.prompt}</div>
 ${log.map(entry).join('')}
 ${!work&&!decision?'<div class="ask"><b>Allow Codex to run this command?</b><code>npm run test</code>'+answers()+'</div>':''}</div>
 <div class="feedStatus">${work?(activityStep===3?button('ReplayFeed','↻ Replay session'):'<span>✻ Checking layout for <time id="duration">'+clock(seconds)+'</time>…</span>'):decision?button('Repeat','↻ Replay request'):'Waiting for approval'}</div>
 ${meters()}`
}
function answers(){
 return '<div class="answers">'+button('Deny','Deny')+button('Always','Always allow')+button('Allow','Allow once','class="allow"')+'</div>'
}
function reviewCard(){
 return `<div class="row"><h3>Codex needs approval</h3>${button('Details','Details ›')}</div>
 <strong>TERMINAL</strong><pre>npm run test</pre><p>Run the project tests? This demo won’t execute commands.</p>
 ${answers()}`
}
function meter(name,time,used){
 return button(name+'Usage',`<span class="mark" aria-hidden="true"></span>${time}${svg('Chart')}<b>${used}%</b><i style="--level:${used}%"></i>`,
 `class="meter ${name.toLowerCase()}" aria-label="${name} usage ${used}%"`)
}
function meters(){
 return '<div class="usage">'+(prefs.weekly?meter('Claude','3d 8h',54)+meter('Codex','2d 4h',32):meter('Claude','2h 14m',38)+meter('Codex','2h 59m',8))+'</div>'
}
const spend=Array.from({length:30},(_,i)=>[Math.round(90+(1+Math.sin(i*22.3))*260+i%4*86),Math.round(42+(1+Math.cos(i*5.5))*139+i%5*89)])
const dollars=cents=>'$'+(cents/100).toFixed(2)
function usage(){
 const a=provider!=='Codex',b=provider!=='Claude'
 const amounts=spend.map(([x,y])=>a*x+b*y)
 const total=amounts.reduce((n,m)=>n+m,0)
 const max=Math.max(...amounts)
 const day=new Date()
 day.setDate(day.getDate()-29+usageDay)
 const stats=[['Today',dollars(amounts[29])],['Today’s toks',amounts[29]+'K'],['30d',dollars(total)],['30d toks',(total/1000).toFixed(1)+'M'],['Top model',a?'Opus':'GPT-5']]
 const bar=(label,hours,level)=>`<div class="quota">${label}<small>resets in ${hours}</small><i style="--level:${level}%"></i>${level}%</div>`
 return `<div class="segments">${['Claude','Codex','All'].map(name=>button('filter'+name,name,'aria-pressed="'+(provider===name)+'"')).join('')}</div>
 <div class="stats">${stats.map(([key,value])=>'<span><small>'+key+'</small>'+value+'</span>').join('')}</div>
 <div class="chart">${amounts.map((value,i)=>button('cost'+i,'<i style="height:'+value/max*100+'%;--split:'+a*spend[i][0]/value*100+'%"></i>',`aria-pressed="${i===usageDay}" aria-label="Day ${i+1}, ${dollars(value)}"`)).join('')}</div>
 <div class="row cost"><span>${day.toLocaleDateString('en-US',{month:'short',day:'numeric'})} · ${dollars(amounts[usageDay])}</span><span>Daily budget $${prefs.budget}</span></div>
 ${a&&b?['Claude','Codex'].map((p,i)=>'<div class="quota">'+p+'<small>30 days</small>'+dollars(spend.reduce((sum,v)=>sum+v[i],0))+'</div>').join(''):
 bar('Session',a?'2h 14m':'2h 59m',a?38:8)+bar('Weekly',a?'3d 8h':'2d 4h',a?54:32)}`
}

let timer=0, timerRunning=false, timerEnd=0, joined='', timerFrom='Calendar'
function timerPanel(){
 return `<h3>Focus timer</h3><div class="countdown" data-time>${clock(timer)}</div>
 <div class="answers">${timer?button('PauseTimer',timerRunning?'Pause Timer':'Resume Timer')+button('StopTimer','Stop Timer'):''}</div>
 <div class="presets">${[5,10,15,25,45,60].map(n=>button('minutes'+n,n+' min')).join('')}</div>
 <div class="row">${button('Clock','Open Clock')}${button('TimerBack','Done')}</div>`
}
function calendar(){
 const y=date.getFullYear(),m=date.getMonth(), offset=prefs.monday?1:0
 const format=options=>date.toLocaleDateString('en-US',options)
 const event=prefs.calendar&&['','Design review','Team check-in','Build review','Design review','Team check-in','Weekend planning'][date.getDay()]
 let cells=Array.from(offset?'MTWTFSS':'SMTWTFS',day=>'<span>'+day+'</span>').join('')
 cells+='<span></span>'.repeat((new Date(y,m,1).getDay()+7-offset)%7)
 for(let i=1;i<=new Date(y,m+1,0).getDate();i++){
  const day=new Date(y,m,i)
  cells+=`<button data-go="day${i}" aria-label="${day.toLocaleDateString('en-US',{dateStyle:'full'})}" aria-pressed="${date.getDate()===i}" class="${prefs.calendar&&day.getDay()?'event':''}">${i}</button>`
 }
 return `<div class="calendar"><div>
 <div class="row">${icon('Back','Previous month')}<b>${format({month:'long',year:'numeric'})}</b>${icon('Forward','Next month')}</div>
 <div class="days">${cells}</div><button data-go="Today">Today</button></div>
 <div><div class="row"><b>${format({weekday:'short',month:'short',day:'numeric'})}</b>${button('Timer',timer?'<span data-time>'+clock(timer)+'</span>':'+ Timer')}</div>
 ${event?'<div class="eventInfo"><span>'+event+'<small>10:00 – 10:30 AM</small></span>'+button('Join',joined===date.toDateString()?'Leave':'Join')+'</div>':'<small>Nothing scheduled</small>'}
 ${prefs.allDay&&prefs.calendar&&date.getDay()===1?'<small>All day · Sprint planning</small>':''}</div></div>`
}

const localDate=ms=>{const d=new Date(ms);return new Date(ms-d.getTimezoneOffset()*60000).toISOString().slice(0,16)}
const tasks=[['Test the new build',false,localDate(Date.now()+2700000)],['Write release notes',false,localDate(Date.now()+9000000)],['Review pull request',true,'']]
let composing=false,editing=-1,due='',imported=false
function taskEditor(){
 return `<div class="dateField"><label><input id="dueEnabled" type="checkbox" ${due?'checked':''}>Due</label>
 <input id="due" aria-label="Deadline" type="datetime-local" value="${due}" ${due?'':'disabled'}></div>`
}
function taskPanel(history=false){
 return `<div class="row"><h3>${history?'Prior Tasks':'Tasks'}</h3><div class="tools">
 ${history?button('Tasks','‹ Back'):icon('Cloud','Google Tasks')+button('History','↺ Prior Tasks')+(composing?'':button('New','＋ New Task'))}</div></div>
 ${composing&&!history?`<form id="add"><div class="row"><input id="taskName" aria-label="New task" placeholder="Task name" value="${escapeText(draft)}" maxlength="60" required><button>Add</button>${button('Discard','×','aria-label="Discard draft"')}</div>${taskEditor()}</form>`:''}
 ${tasks.map(([name,done,deadline,google],i)=>{
  if(done!==history)return ''
  const remaining=(new Date(deadline)-Date.now())/3600000
  const label=deadline?new Date(deadline).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'Set deadline'
  const color=remaining<1?'#ff847b':remaining<3?'#ffcb68':'#c3c9d4'
  return `<div class="taskRow"><input type="checkbox" aria-label="${history?'Reopen':'Complete'} task" data-task="${i}" ${done?'checked':''}>
    <span>${escapeText(name)}${google?'<small>Google Tasks · Personal</small>':''}
    ${history?'':button('edit'+i,(remaining<0?'Overdue · ':'')+label,'style="color:'+color+'"')}</span>
    ${button('delete'+i,svg('Trash'),'aria-label="Delete task"')}</div>`
 }).join('')||'<p>'+ (history?'No completed tasks yet':'No tasks left for today')+'</p>'}`
}

// Original sample lyrics, timed in eighteen-second intervals.
const words=[
 ['Morning gathers on the ridge','A little gold along the bridge','Pack the map and take it slow','Past the pines and melting snow','Hear the little river sing','Underneath the old rope swing','Daylight spilling down the hill','Every window standing still','Walk until we see the blue','I’ll save the mountain view for you'],
 ['Copper leaves around my feet','Windows bright along the street','Past the last familiar sign','Evening folds the hills in wine','Lanterns drifting down the lane','Footsteps keeping time with rain','Underneath a violet sky','Watch the early stars go by','One more mile before we sleep','One more memory to keep'],
 ['Lake light skipping on a stone','One small boat is coming home','Silver ripples on the shore','Meet me by the old blue door','Bend the reeds and turn the tide','Keep a lantern by your side','Every little wave we send','Finds the sand around the bend','Leave the oars beside the pine','Let the moon draw one last line']
]
let shuffle=false, repeat=0, lastLine=-1
function player(){
 const lines=words[song].map((line,i)=>button('lyric'+i,line)).join('')
 const lyrics=`<div class="lyrics">${icon(view==='Lyrics'?'Player':'Lyrics',view==='Lyrics'?'Back to the player':'Show only lyrics')}<div class="verses">${lines}</div></div>`
 if(view==='Lyrics')return lyrics
 return `<div class="deck"><div class="player"><div class="now">${cover()}<div><h3>${tracks[song]}</h3><small>Mochi Radio</small></div>${icon('Down','Back to the small player')}</div>
 <input aria-label="Track position" type="range" id="seek" min="0" max="180" value="${elapsed}">
 <div class="row"><span id="elapsed">${clock(elapsed)}</span><span>3:00</span></div>
 <div class="controls">${button('Shuffle',svg('Shuffle'),'aria-label="Shuffle" aria-pressed="'+shuffle+'"')}${icon('Previous','Previous track')}${playback()}
 ${button('RepeatTrack',svg('RepeatTrack')+(repeat===2?'1':''),'aria-label="Repeat '+['off','all','one'][repeat]+'" aria-pressed="'+!!repeat+'"')}</div></div>
 ${prefs.lyrics?lyrics:''}</div><small class="silent">Silent preview · ${repeat===2?'Repeat one':repeat?'Repeat all':shuffle?'Shuffle on':'3 tracks'}</small>`
}
function syncLyrics(){
 const lines=$('.verses'),index=Math.min(9,Math.floor(elapsed/18))
 if(!lines||lastLine===index)return
 lastLine=index
 const line=lines.children[index]
 for(const child of lines.children)child.classList.toggle('current',child===line)
 lines.scrollTop=line.offsetTop-(lines.clientHeight-line.offsetHeight)/2
}
function changeTrack(step,automatic=false){
 if(automatic&&repeat===2){elapsed=0;return}
 if(automatic&&!repeat&&!shuffle&&song===tracks.length-1){playing=false;elapsed=180;return}
 if(shuffle&&step===1)step=Math.random()<.5?1:2
 song=(song+step+tracks.length)%tracks.length
 elapsed=0
}

let chosen=0, shareAll=false, dropItem=null
function shelf(){
 return `<div class="zones">${button('Reset',svg('Files')+'<span>Keep on shelf<small>Add samples</small></span>')}${button('AirDrop',svg('AirDrop')+'<span>AirDrop<small>Drop to send nearby</small></span>')}</div>
 <div class="row"><b>SHELF · ${files.length}</b><div class="tools">${button('SendAll','AirDrop all',files.length?'':'disabled')}${button('Clear','Clear',files.length?'':'disabled')}</div></div>
 <div class="tiles">${files.map((f,i)=>`<div>${button('file'+i,svg('Document')+'<span>'+escapeText(f)+'</span>',`draggable="true" aria-label="Preview ${escapeText(f)}"`)}
 ${button('remove'+i,svg('Close'),'aria-label="Remove '+escapeText(f)+'"')}</div>`).join('')}</div>
 <small>Preview a sample or drag it to AirDrop. No files leave this page.</small>`
}
function fileDetail(){
 const name=files[chosen]
 return `<div class="row"><h3>${escapeText(name)}</h3>${button('Shelf','Done')}</div>
 <div class="filePreview">${name===samples[2]?'<div class="photo"></div>':name===samples[1]?'<b>Release notes</b><p>Improved keyboard controls and fixed the six-week calendar layout.</p>':name===samples[0]?'<div class="sketch"><i></i><i></i><i></i></div>':'File name only · Preview unavailable'}</div>
 <div class="answers">${button('Finder','Show in Finder')}${button('SendOne','AirDrop')}${button('remove'+chosen,'Remove')}</div>`
}

const sections=['Appearance','General','Closed Notch','Sounds','Live Activities','Music','Calendar','Volume & Brightness','Providers','Usage & Budget','Shortcuts','Emotion Analysis','Provider Health','Updates','About']
const select=(key,title,options)=>`<label>${title}<select data-pref="${key}">${options.map(o=>'<option '+(prefs[key]===o?'selected':'')+'>'+o+'</option>').join('')}</select></label>`
const toggle=(key,title)=>`<label>${title}<input data-pref="${key}" type="checkbox" ${prefs[key]?'checked':''}></label>`
const slider=(key,title,max=100)=>`<label>${title}<input type="range" data-pref="${key}" max="${max}" value="${prefs[key]}"><output>${prefs[key]}</output></label>`
const help=text=>'<p>'+text+'</p>'
function preferenceBody(){
 switch(prefs.theme){
 case 'Appearance':return slider('glass','Glass strength')+toggle('island','Show island')+toggle('auto','Cycle scenes')+
 '<div class="scenes">'+scenes.map((s,i)=>button('scene'+i,'<i data-scene="'+s+'"></i>'+s.replace('Grotto',' Grotto'),'class="pill" aria-pressed="'+(i===scene)+'"')).join('')+'</div>'+toggle('branch','Show Git branch')
 case 'General':return toggle('hover','Expand on hover')+'<div class="segments">'+['Instant','Quick','Normal','Relaxed'].map((v,i)=>button('preset'+i,v)).join('')+'</div>'+slider('open','Open delay (ms)',600)+slider('close','Close delay (ms)',1000)+button('Defaults','Reset demo preferences','class="pill"')
 case 'Closed Notch':return select('left','Left',['Music','Agent','Usage','Empty'])+select('right','Right',['Music','Agent','Usage','Empty'])+button('Preview','Preview closed notch','class="pill"')
 case 'Sounds':return toggle('quiet','Mute sounds')+select('tone','Notification sound',['Pop','Glass','Bell'])+help('Audio settings are simulated. The website stays silent.')
 case 'Live Activities':return toggle('approval','Needs approval')+toggle('wave','Music waveform')+toggle('countdown','Timer')+button('Battery','Preview battery & charging','class="pill"')
 case 'Music':return toggle('music','Show Spotify strip')+toggle('lyrics','Synced lyrics')+button('Music','Open sample player','class="pill"')
 case 'Calendar':return toggle('monday','Week starts on Monday')+toggle('allDay','All-day events')+toggle('calendar','Work calendar')+button('Calendar','View calendar','class="pill"')
 case 'Volume & Brightness':return slider('volume','Volume')+slider('brightness','Brightness')+button('Volume','Preview volume','class="pill"')+button('Brightness','Preview brightness','class="pill"')+help('Preview only. System levels stay unchanged.')
 case 'Providers':return select('pet','Codex buddy',['rocky','classic'])+help('Rocky uses the imported laptop animation. Classic uses Mochi’s built-in sprites.')+button('Home','See buddies','class="pill"')
 case 'Usage & Budget':return toggle('weekly','Show weekly usage')+slider('budget','Daily budget ($)',100)+button('CodexUsage','View usage','class="pill"')
 case 'Shortcuts':return toggle('shortcuts','Enable demo shortcuts')+help('↑ ↓ select a session. Enter opens it. L switches lyrics. Space previews a shelf item. Escape goes back or closes the notch.')
 case 'Emotion Analysis':return toggle('emotion','React to sample messages')+select('provider','Sample model',['Codex','Claude','Gemini'])+help(prefs.emotion?prefs.provider+' · Positive mood. The buddy waves when a check passes.':'Uses scripted reactions only. No API keys or real messages are used.')
 case 'Provider Health':return ['Claude Code','Codex','Gemini CLI','Antigravity CLI'].map((name,i)=>'<div class="line">'+name+'<span>'+(i<2?'Connected':'Not configured')+'</span></div>').join('')+help('Sample connections')
 case 'Updates':return help('Mochi 1.5.0 beta 7')+button('Check','Check for updates','class="pill"')+help('Demo only. No network request will be made.')
 case 'About':return help('Mochi for Mac · Demo based on Notchi by sk-ruban. GPL-3.0-only.')+help('OpenAI owns the OpenAI logo. This demo is independent and does not imply endorsement.')+button('Guide','Setup guide','class="pill"')
 }
}
function settings(){
 return '<div class="prefs">'+select('theme','Demo settings',sections)+preferenceBody()+'</div>'
}
function panel(){
 switch(view){
 case 'Activity':case 'Tests':return feed()
 case 'Usage':return usage()
 case 'Review':return reviewCard()
 case 'Always':return '<h3>Always allow this command?</h3><pre>npm run test</pre><p>Applies only to this sample project. No rule is saved on your Mac.</p><div class="answers">'+button('Review','Cancel')+button('Confirm','Confirm','class="allow"')+'</div>'
 case 'Calendar':return calendar()
 case 'Timer':return timerPanel()
 case 'Clock':return '<h3>Clock · Demo</h3><div class="countdown">'+new Date().toLocaleTimeString()+'</div>'+button('Timer','Back to timer','class="pill"')
 case 'Tasks':return taskPanel()
 case 'History':return taskPanel(true)
 case 'Cloud':return '<h3>Google Tasks</h3><p>Personal · 2 sample tasks. This import is read-only and uses no Google account.</p>'+button('Import',imported?'Already imported':'Import samples','class="pill" '+(imported?'disabled':''))+button('Tasks','Back to tasks','class="pill"')
 case 'Deadline':return '<h3>Edit deadline</h3>'+taskEditor()+help('Yellow within three hours. Red within one hour.')+'<div class="answers">'+button('Tasks','Cancel')+button('Save','Save')+'</div>'
 case 'Files':return shelf()
 case 'File':return fileDetail()
 case 'Finder':return '<h3>Finder · Demo</h3><div class="line">Downloads / '+escapeText(files[chosen])+'</div>'+button('Shelf','Back to shelf','class="pill"')
 case 'AirDrop':return '<h3>AirDrop · Demo</h3>'+help(shareAll?files.length+' sample files':escapeText(files[chosen]||'Sample file'))+help('Choose a fictional device. Nothing will be sent.')+'<div class="answers">'+button('Send','Studio Mac')+button('Send','Demo iPhone')+button('Shelf','Cancel')+'</div>'
 case 'Music':case 'Lyrics':return player()
 case 'Settings':return settings()
 case 'Guide':return '<h3>Setup guide</h3>'+help('Choose an island, pick a buddy under Providers, then click a session to see its progress.')+button('Settings','Settings','class="pill"')
 }
}
