export function parseRun(sequence, size) {
  if (!/^\s*\d+(?:(?:\s*,\s*|\s+)\d+)*\s*$/.test(sequence)) throw Error('Enter whole page numbers separated by commas or spaces.')
  const pages = sequence.trim().split(/[\s,]+/).map(Number)
  if (pages.length > 50 || !pages.every(Number.isSafeInteger)) throw Error('Use up to 50 safe whole numbers.')
  const count = Number(size)
  if (!Number.isInteger(count) || count < 1 || count > 6) throw Error('Choose 1 to 6 frames.')
  return {pages,count}
}
export function playback(render, changed, getSpeed=()=>1) {
  const state = {index:0,length:0,busy:false,playing:false}
  let generation=0, timer
  function pause() { clearTimeout(timer); state.playing=false; changed() }
  function reset(length) {
    generation++
    clearTimeout(timer)
    Object.assign(state,{index:0,length,busy:false,playing:false})
    changed()
  }
  async function step() {
    if (state.busy || state.index >= state.length) return
    const generationAtStart=generation
    state.busy=true
    state.index++
    changed()
    await render(state.index)
    if (generationAtStart !== generation) return
    state.busy=false
    if (state.index === state.length) state.playing=false
    changed()
    if (state.playing) timer=setTimeout(step,850/getSpeed())
  }
  function play() {
    if (state.busy || state.playing || state.index>=state.length) return
    state.playing=true
    step()
  }
  return {state,pause,reset,step,play}
}
