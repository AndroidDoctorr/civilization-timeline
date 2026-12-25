// Track a drag or pinch relative to the moment the finger count last changed.
// Rebase when a finger lifts so the remaining finger can keep panning.
function bindPanZoom(surface, {start, pan, pinch, tap, hover, finish}){
 const points=new Map()
 let origin, transform, moved=false
 function measure(){
  const [a,b]=points.values()
  if(!b)return {...a,distance:0}
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
 }
 function position(e){
  const bounds=surface.getBoundingClientRect()
  return {x:e.clientX-bounds.left,y:e.clientY-bounds.top}
 }
 function capture(){
  // Timeline cards are replaced on render, so move capture to their stable parent.
  for(const id of points.keys()){
   if(!surface.hasPointerCapture(id))surface.setPointerCapture(id)
  }
 }
 function rebase(){
  origin=measure()
  transform=start(origin,moved)
 }
 surface.addEventListener('pointerdown',e=>{
  if(e.button!==0)return
  if(!points.size)moved=false
  points.set(e.pointerId,position(e))
  if(points.size>1){moved=true;capture()}
  rebase()
 })
 window.addEventListener('pointermove',e=>{
  if(!points.has(e.pointerId)){
   if(hover&&!points.size&&e.target===surface&&e.pointerType==='mouse')hover(position(e))
   return
  }
  points.set(e.pointerId,position(e))
  const now=measure()
  if(!moved&&Math.hypot(now.x-origin.x,now.y-origin.y)<4)return
  if(!moved){moved=true;capture()}
  if(points.size>1)pinch(transform,origin,now,now.distance/origin.distance)
  else pan(transform,origin,now)
 })
 function end(e){
  if(!points.delete(e.pointerId))return
  if(e.type!=='pointerup')moved=true
  if(points.size){rebase();return}
  if(!moved&&tap)tap(position(e))
  finish()
 }
 window.addEventListener('pointerup',end)
 window.addEventListener('pointercancel',end)
 surface.addEventListener('lostpointercapture',e=>{
  if(e.target===surface)end(e)
 })
 window.addEventListener('blur',()=>{
  if(points.size){points.clear();moved=true;finish()}
 })
 // Suppress synthetic clicks after dragging, but keep keyboard activation.
 surface.addEventListener('click',e=>{
  if(moved&&e.detail){e.preventDefault();e.stopImmediatePropagation()}
 },true)
}
