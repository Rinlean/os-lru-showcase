export function simulateLru(references, frameCount) {
  if (!Number.isSafeInteger(frameCount) || frameCount < 1) throw RangeError('Invalid frame count')
  if (!Array.isArray(references) || !Array.from(references).every(p => Number.isSafeInteger(p) && p >= 0)) throw RangeError('Invalid reference sequence')
  const frames = Array(frameCount).fill(null)
  let recency = [], hits = 0, faults = 0, replacements = 0
  return references.map((page,index) => {
    const step = index + 1
    let frameIndex = frames.indexOf(page), kind = 'hit', evicted = null
    if (frameIndex >= 0) hits++
    else {
      faults++
      frameIndex = frames.indexOf(null)
      kind = 'load'
      if (frameIndex < 0) {
        kind = 'replace'
        replacements++
        evicted = {...recency.pop()}
        frameIndex = frames.indexOf(evicted.page)
      }
      frames[frameIndex] = page
    }
    recency = [{page,lastUsedStep:step}, ...recency.filter(entry => entry.page !== page)]
    return {step,page,kind,frameIndex,frames:[...frames],recency:recency.map(entry=>({...entry})),evicted,hits,faults,replacements}
  })
}
