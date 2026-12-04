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
  $('sceneStatus').textContent='3D view unavailable. Follow the page replacement table.'
}

function renderTable(index) {
  const table=$('history')
  const head=document.createElement('thead')
  const body=document.createElement('tbody')
  function row(section,label,values,header=false,frame=null) {
    const tr=section.insertRow()
    const title=document.createElement('th')
    title.scope='row'
    title.textContent=label
    tr.append(title)
    values.forEach((value,column)=>{
      const cell=document.createElement(header?'th':'td')
      if(header)cell.scope='col'
      cell.textContent=value
      const event=timeline[column]
      if(column<index && (frame===event.frameIndex || label==='Result')){
        cell.dataset.outcome=event.kind==='hit'?'hit':'fault'
        cell.title=event.kind==='hit'?'Page hit':'Page fault'
      }
      if(column===index-1){
        cell.className='active-column'
        if(header)cell.setAttribute('aria-current','step')
      }
      tr.append(cell)
    })
  }
  row(head,'Request',run.pages,true)
  for(let frame=0;frame<run.count;frame++){
    row(body,'Frame '+(frame+1),timeline.map((e,i)=>i<index ? (e.frames[frame] ?? '') : ''),false,frame)
  }
  row(body,'Result',timeline.map((e,i)=>i>=index ? '' : e.kind==='hit'?'H':'F'))
  table.replaceChildren(head,body)
  const scroll=$('sheet-scroll')
  const active=head.querySelector('.active-column')
  if(!active){scroll.scrollLeft=0;return}
  const bounds=scroll.getBoundingClientRect()
  const box=active.getBoundingClientRect()
  if(box.right>bounds.right)scroll.scrollLeft+=box.right-bounds.right
}

function update() {
  const {index,busy,playing,length}=player.state
  const event=timeline[index-1]
  renderTable(index)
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

const playbackSpeed=()=>Number($('speed').value)

async function draw(index) {
  try {
    await scene?.render(timeline[index-1],{
      speed:playbackSpeed(),
      frameCount:run.count,
      animate:index>0&&!matchMedia('(prefers-reduced-motion: reduce)').matches
    })
  }catch {fallback()}
}

const player=playback(draw,update,playbackSpeed)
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

async function showBench(){
  if (scene || $('scene').hidden) return
  try {
    const {createDiorama}=await import('./diorama.js')
    if (scene) return
    scene=createDiorama($('scene'))
    await draw(player.state.index)
  }catch {fallback()}
}

showBench()
