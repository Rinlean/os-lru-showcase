import './desk.css'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
export function createDiorama(container,onSelect) {
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
  const canvas=renderer.domElement
  const surface=document.createElement('div')
  surface.className='desk-surface'
  surface.setAttribute('aria-hidden','true')
  for(const name of ['mat','shadow','spool','driver']){
    const prop=document.createElement('span')
    prop.className='desk-'+name
    surface.append(prop)
  }
  container.classList.add('desk-stage')
  container.append(surface,canvas)
  const world=new T.Scene(), camera=new T.PerspectiveCamera(32,1,.1,100)
  renderer.setClearColor(0x000000,0)
  const controls=new OrbitControls(camera,canvas)
  controls.enablePan=false
  controls.maxPolarAngle=Math.PI*.83
  controls.minDistance=6
  controls.maxDistance=34
  const lamp=new T.DirectionalLight(0xfff2d5,2.4)
  lamp.position.set(-4,9,5)
  world.add(lamp,new T.HemisphereLight(0xffffff,0xc5b89b,2))
  const model=new T.Group()
  const parts=new Map()
  const raycaster=new T.Raycaster()
  const pointer=new T.Vector2()
  let width=8, raf, settle, press
  world.add(model)

  function makePart(id){
    const group=new T.Group()
    group.userData.part=id
    model.add(group)
    parts.set(id,group)
    return group
  }

  function highlightPart(id){
    for(const [key,group] of parts){
      group.children[0].material.emissive.setHex(key===id?0x657c3a:0)
    }
  }

  function selectPart(id){
    highlightPart(id)
    paint()
  }

  canvas.addEventListener('pointerdown',event=>{
    press=event.isPrimary&&event.button===0?[event.clientX,event.clientY]:null
  })
  canvas.addEventListener('pointermove',event=>{
    if(press&&Math.hypot(event.clientX-press[0],event.clientY-press[1])>6)press=null
  })
  canvas.addEventListener('pointercancel',()=>{press=null})
  canvas.addEventListener('pointerup',event=>{
    const isTap=press&&Math.hypot(event.clientX-press[0],event.clientY-press[1])<=6
    press=null
    if(!isTap||settle)return

    const bounds=canvas.getBoundingClientRect()
    pointer.set(2*(event.clientX-bounds.left)/bounds.width-1,1-2*(event.clientY-bounds.top)/bounds.height)
    raycaster.setFromCamera(pointer,camera)
    const hit=raycaster.intersectObjects([...parts.values()],true)[0]
    if(!hit)return

    let object=hit.object
    while(!object.userData.part)object=object.parent
    onSelect(object.userData.part)
  })
  function box(parent,x,y,z,w,h,d,color){
    const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color}))
    mesh.position.set(x,y,z);parent.add(mesh);return mesh
  }
  function sign(parent,value,x,y,z,w,h){
    const canvas=document.createElement('canvas')
    canvas.width=512
    canvas.height=192
    const ctx=canvas.getContext('2d')
    ctx.fillStyle='#173b33'
    ctx.fillRect(0,0,canvas.width,canvas.height)
    ctx.fillStyle='#f3f3cb'
    ctx.textAlign='center'
    ctx.textBaseline='middle'
    ctx.font='bold 152px monospace'
    ctx.fillText(value,256,100,490)
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
    mesh.position.set(x,y,z);parent.add(mesh)
  }
  function clear(){
    cancelAnimationFrame(raf);settle?.();settle=null
    model.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})
    model.clear()
    parts.clear()
  }
  function resetCamera(){
    const distance=(width+2)*Math.max(1,1.65/camera.aspect)
    controls.target.set(0,.38,0)
    camera.position.set(distance*.22,distance*.62,distance*1.03)
    controls.update()
  }
  function paint(){renderer.render(world,camera)}
  function resize(){
    const w=container.clientWidth,h=container.clientHeight
    if(!w||!h)return
    const pixelRatio=Math.min(2,Math.max(1.5,window.devicePixelRatio))
    if(renderer.getPixelRatio()!==pixelRatio)renderer.setPixelRatio(pixelRatio)
    renderer.setSize(w,h,false)
    camera.aspect=w/h;camera.updateProjectionMatrix();resetCamera();paint()
  }
  const observer=new ResizeObserver(resize);observer.observe(container)
  controls.addEventListener('change',paint)
  function cartridge(page,x,parent=model){
    const group=new T.Group();parent.add(group);group.position.x=x
    box(group,0,1.03,0,.98,1.1,.32,[0xc79643,0x539681,0x6583ac,0xc58163][page%4])
    box(group,0,1.63,0,.8,.12,.32,0x294641)
    for(let i=0;i<6;i++)box(group,i*.13-.33,.47,0,.08,.19,.23,0xddbd72)
    sign(group,String(page),0,1.08,.165,.79,.45);return group
  }
  function render(event,{frameCount,animate,selectedPart,speed=1}){
    clear()
    const nextWidth=frameCount*1.35+4
    if(nextWidth!==width){width=nextWidth;resetCamera()}
    box(model,0,.02,0,width,.38,3.8,0xb28863)
    box(model,0,.26,0,width-.28,.14,3.5,0x396653)
    for(const side of [-1,1]){
      for(const end of [-1,1]){
        const x=side*(width/2-.36), z=end*1.42
        box(model,x,-.21,z,.45,.14,.42,0x313830)
        const screw=new T.Mesh(new T.CylinderGeometry(.075,.075,.028,10),new T.MeshStandardMaterial({color:0xcbb58b,metalness:.45,roughness:.4}))
        screw.position.set(x,.345,z)
        model.add(screw)
        box(model,x,.361,z,.09,.008,.018,0x504837)
      }
    }
    for(const side of [-1,1]){
      const x=side*(width/2-.8)
      const tray=makePart(side<0?'in':'out')
      box(tray,x,.37,0,1.15,.08,1.45,0x76796e)
      for(const edge of [-1,1])box(tray,x+edge*.54,.46,0,.08,.16,1.45,0xb3a998)
      sign(tray,side<0?'IN':'OUT',x,.32,1.76,.8,.29)
    }
    let moving,victim,target
    for(let i=0;i<frameCount;i++){
      const x=(i-(frameCount-1)/2)*1.35
      const socket=makePart('frame-'+i)
      box(socket,x,.42,0,1.23,.18,.66,0x242f31)
      for(const z of [-.21,.21])box(socket,x,.56,z,1.17,.13,.11,0xc3b99e)
      sign(socket,'F'+(i+1),x,.36,1.76,.8,.32)
      for(let j=0;j<3;j++)box(model,x+j*.13,.342,-.97,.045,.015,.94,0xb59b67)
      if(event?.frames[i]!=null){
        const cart=cartridge(event.frames[i],x,socket)
        if(i===event.frameIndex){moving=cart;target=x}
      }
    }
    highlightPart(selectedPart)
    if(!animate||!event){paint();return}
    if(event.evicted)victim=cartridge(event.evicted.page,target)
    const start=performance.now(), lane=width/2-.8
    return new Promise(resolve=>{
      settle=resolve
      function frame(now){
        const t=Math.min(1,(now-start)*speed/(victim?1200:650))
        if(event.kind==='hit')moving.scale.setScalar(1+.14*Math.sin(Math.PI*t))
        else {
          let u=t
          if(victim){
            const v=Math.min(1,t*2)
            victim.position.set(target+(lane-target)*v,Math.sin(Math.PI*v)*1.25,0)
            moving.visible=t>=.5;u=Math.max(0,2*t-1)
          }
          moving.position.set(-lane+(target+lane)*u,Math.sin(Math.PI*u)*1.4,0)
        }
        paint()
        if(t<1)raf=requestAnimationFrame(frame)
        else {settle=null;resolve()}
      }
      frame(start)
    })
  }
  resize()
  return {render,resetCamera,selectPart,dispose(){clear();observer.disconnect();controls.dispose();renderer.dispose();canvas.remove();surface.remove();container.classList.remove('desk-stage')}}
}
