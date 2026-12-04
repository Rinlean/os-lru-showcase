import './styles.css'
import {simulateLru} from './lru.js'
import {parseRun,playback} from './playback.js'

const $=id=>document.getElementById(id)
let scene, run, timeline, selectedPart

function fallback() {
  scene?.dispose()
  scene=null
  $('scene').hidden=true
  $('camera').hidden=true
  $('sceneStatus').textContent='3D view unavailable. Use the numbered frame and tray buttons below.'
}

function strip(id,values,current=-1) {
  $(id).replaceChildren(...values.map((value,i)=>{
    const item=document.createElement('span')
    item.textContent=value
    if(i===current){
      item.className='current'
      item.setAttribute('aria-current','step')
    }
    return item
  }))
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

function updateFrames(event) {
  const frames=$('frames')
  if(frames.children.length!==run.count){
    frames.replaceChildren(...Array.from({length:run.count},(_,index)=>{
      const button=document.createElement('button')
      button.type='button'
      button.dataset.part='frame-'+index
      const label=document.createElement('b')
      label.textContent='Frame '+(index+1)
      button.append(label,document.createElement('span'))
      return button
    }))
  }
  Array.from(frames.children).forEach((button,index)=>{
    button.lastElementChild.textContent=event?.frames[index] ?? 'Empty'
    button.classList.toggle('current',index===event?.frameIndex)
  })
}

function updateInspection() {
  const index=player.state.index
  const event=timeline[index-1]
  let text='Select a frame or tray to inspect it.'

  if(selectedPart==='in'){
    const next=timeline[index]
    text=next ? 'In tray: Page '+next.page+' is next in the request queue.' : 'In tray: The request queue is empty.'
  }else if(selectedPart==='out'){
    const victim=event?.evicted
    text=victim ? 'Out tray: Page '+victim.page+' was evicted at this step.' : 'Out tray: No page was evicted at this step.'
  }else if(selectedPart?.startsWith('frame-')){
    const frame=Number(selectedPart.slice(6))
    const page=event?.frames[frame]
    const entry=event?.recency.find(item=>item.page===page)
    text='Frame '+(frame+1)+': '+(entry ? 'Page '+page+', last used at step '+entry.lastUsedStep+'.' : 'Empty.')
  }

  for(const button of document.querySelectorAll('[data-part]')){
    button.setAttribute('aria-pressed',String(button.dataset.part===selectedPart))
  }
  if($('part-info').textContent!==text)$('part-info').textContent=text
}

function selectPart(part) {
  document.querySelector('.inspection-tools').open=true
  selectedPart=part
  scene?.selectPart(part)
  updateInspection()
}

function update() {
  const {index,busy,playing,length}=player.state
  const event=timeline[index-1]
  renderTable(index)
  updateFrames(event)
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
  updateInspection()
}

const playbackSpeed=()=>Number($('speed').value)

async function draw(index) {
  try {
    await scene?.render(timeline[index-1],{
      speed:playbackSpeed(),
      frameCount:run.count,
      selectedPart,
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
  selectedPart=undefined
  timeline=simulateLru(run.pages,run.count)
  reset()
}

$('form').onsubmit=e=>{e.preventDefault();apply()}
$('step').onclick=player.step
$('play').onclick=()=>player.state.playing?player.pause():player.play()
$('reset').onclick=reset
$('camera').onclick=()=>scene?.resetCamera()
document.querySelector('.parts').onclick=event=>{
  const button=event.target.closest('button[data-part]')
  if(button)selectPart(button.dataset.part)
}
apply()

async function showBench(){
  if (scene || $('scene').hidden) return
  try {
    const {createDiorama}=await import('./diorama.js')
    if (scene) return
    scene=createDiorama($('scene'),selectPart)
    await draw(player.state.index)
  }catch {fallback()}
}

showBench()
