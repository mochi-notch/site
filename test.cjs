const assert=require('node:assert/strict')
const fs=require('node:fs')
const els={}, listeners={}
function el(){return {dataset:{},innerHTML:"",classList:{add(){},remove(){},toggle(){}},style:{setProperty(){},getPropertyValue(){}},offsetHeight:310,contains:()=>false,focus(){},matches:()=>false,firstChild:{},setAttribute(){},querySelector:()=>null}}
const document={querySelector:s=>s==='.verses'?null:els[s]??=el(),querySelectorAll:()=>[],activeElement:el(),documentElement:el(),addEventListener:(k,f)=>listeners[k]=f}
const ResizeObserver=class {observe(){}}
const matchMedia=()=>({matches:true}), setInterval=()=>{},window={scrollTo(){}}
const source=process.argv[2]?fs.readFileSync(process.argv[2],'utf8').split('<script>')[1].split('</script>')[0]:['features.js','app.js'].map(name=>fs.readFileSync(__dirname+'/dist/'+name,'utf8')).join('\n')
eval(source+`
const click=go=>tray.onclick({target:{closest:()=>({dataset:{go},setAttribute(){}})}})
assert(opened)
for(let i=0;i<scenes.length;i++){click('Cycle');assert(screenEl.innerHTML.includes(scenes[scene]))}
click('WorkBuddy');assert(screenEl.innerHTML.includes('npm run build'));click('Return');click('RequestBuddy');assert(view==='Tests');click('Allow');assert.equal(buddy(),'happy');assert.equal(view,'Home')
click('Repeat');click('Always');click('Confirm');assert(decision.includes('approved'))
click('Repeat');click('Deny');assert.equal(buddy(),'paused')
click('Calendar');click('Forward');click('day14');assert.equal(date.getDate(),14)
click('Tasks');click('New');tray.oninput({target:{dataset:{task:'0'},checked:false}});assert(!tasks[0][1])
tray.onsubmit({preventDefault(){},target:{querySelector:()=>({value:'<test>'})}})
assert(screenEl.innerHTML.includes('&lt;test>'))
click('Music');click('Play');click('Next');assert(playing&&song===1)
tray.oninput({target:{dataset:{},id:'seek',value:'55'}});assert.equal(elapsed,55)
click('Files');click('remove0');assert.equal(files.length,2);click('Reset');assert.equal(files.length,3)
click('Settings');click('scene2');assert(view==='Home'&&scene===2)
click('Pin');listeners.pointerdown({target:{closest:()=>null}});assert(opened)
listeners.keydown({key:'Escape'});assert(!opened)
openPanel();listeners.pointerdown({target:{closest:()=>null}});assert(!opened)
$('#try').onclick();assert(opened&&view==='Review'&&!decision)
console.log('State tests passed')
`)
