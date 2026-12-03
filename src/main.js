import './styles.css'
import {simulateLru} from './lru.js'
import {parseRun,playback} from './playback.js'
const $=id=>document.getElementById(id)
let scene, run, timeline
function fallback() {
  scene?.dispose()
  scene=null
  $('scene').hidden=true
  $('camera').hidden=true
  $('sceneStatus').textContent='3D view unavailable. Follow the numbered frames below.'
}
function strip(id,values,current=-1,slots=false) {
  $(id).replaceChildren(...values.map((value,i)=>{
    const item=document.createElement('span')
    if(slots){const label=document.createElement('b');label.textContent='Frame '+(i+1);item.append(label)}
    item.append(String(value ?? 'Empty'))
    if(i===current){item.className='current';item.setAttribute('aria-current','step')}
    return item
  }))
}
function update() {
  const {index,busy,playing,length}=player.state
  const event=timeline[index-1]
  strip('refs',run.pages,index-1)
  strip('frames',event?.frames ?? Array(run.count).fill(null),event?.frameIndex,true)
  strip('order',event?.recency.map(x=>x.page) ?? ['Empty'])
  $('position').textContent='Step '+index+' of '+length
  $('event-log').dataset.kind=event?.kind ?? 'ready'
  $('event').textContent=event ? {hit:'Hit',load:'Page fault · Load',replace:'Page fault · Replacement'}[event.kind] : 'Ready'
  let detail='Step or play to request the first page.'
  if(event){
    const {page,frameIndex,evicted,kind}=event, frame=frameIndex+1
    if(evicted) detail='Page '+page+' evicts page '+evicted.page+' from frame '+frame+'. Its last use at step '+evicted.lastUsedStep+' was the oldest.'
    else if(kind==='hit') detail='Page '+page+' stays in frame '+frame+' and becomes most recently used.'
    else detail='Page '+page+' enters empty frame '+frame+'.'
  }
  $('detail').textContent=detail
  $('hits').textContent=event?.hits ?? 0
  $('faults').textContent=event?.faults ?? 0
  $('replacements').textContent=event?.replacements ?? 0
  $('step').disabled=busy||playing||index===length
  $('play').disabled=!playing&&(busy||index===length)
  $('play').textContent=playing?'Pause':'Play'
}
async function draw(index) {
  try {await scene?.render(timeline[index-1],{frameCount:run.count,animate:index>0&&!matchMedia('(prefers-reduced-motion: reduce)').matches})}
  catch {fallback()}
}
const player=playback(draw,update)
function reset(){player.reset(timeline.length);draw(0)}
function apply(){
  try{run=parseRun($('sequence').value,$('count').value)}
  catch(error){$('error').textContent=error.message;return}
  $('error').textContent=''
  timeline=simulateLru(run.pages,run.count)
  reset()
}
$('form').onsubmit=e=>{e.preventDefault();apply()}
$('step').onclick=player.step
$('play').onclick=()=>player.state.playing?player.pause():player.play()
$('reset').onclick=reset
$('camera').onclick=()=>scene?.resetCamera()
apply()
;(async()=>{try {const {createDiorama}=await import('./diorama.js');scene=createDiorama($('scene'));await draw(player.state.index)}
catch {fallback()}
})()
