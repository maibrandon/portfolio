import {Canvas,useThree} from '@react-three/fiber'
import {useLayoutEffect,useRef} from 'react'
import {gsap} from 'gsap'
import {Exterior} from './Exterior'
import {door} from './world'
import * as T from 'three'
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
function Camera({page}:{page:string}){
 const {camera,size,invalidate}=useThree()
 useLayoutEffect(()=>{
 const zoom=Math.min(size.width/15.9,size.height/15.1)
 camera.zoom=zoom
 camera.position.set(9,11.7,18)
 camera.lookAt(0,2.55,.7)
 camera.updateProjectionMatrix()
 invalidate()
 },[size,page])
 return null
}
export function Stage({page,go}:{page:string,go:(s:string)=>void}){
 const el=useRef<HTMLDivElement>(null)
 function enter(){
 if(reduced())return go('Booth')
 gsap.to(el.current,{scale:4,transformOrigin:door.origin,opacity:0,duration:.85,ease:'power3.in',onComplete:()=>go('Booth')})
 }
 useLayoutEffect(()=>{
 gsap.killTweensOf(el.current)
 gsap.fromTo(el.current,{scale:.9,opacity:0},{scale:1,opacity:1,duration:reduced()?0:.48})
 document.body.style.cursor=''
 },[page])
 return <><div ref={el} className="absolute inset-0" onWheel={e=>{if(e.deltaY>4&&page==='Home'&&!gsap.isTweening(el.current))enter()}}>
 <Canvas orthographic shadows frameloop="demand" dpr={[1,1.65]} gl={{toneMapping:T.NoToneMapping}}>
 <Camera page={page}/>
 <hemisphereLight args={['#ffeae5','#bd90b2',1.55]}/>
 <directionalLight position={[4,9,-5]} color="#adc7ff" intensity={2} castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-10}/>
 {page==='Home'&&<Exterior enter={enter}/>}
 </Canvas></div>
 {page==='Home'&&<><div className="snow"/><footer><button className="action" onClick={enter}>Enter the pub   →</button><div className="hint">or scroll to enter</div></footer>
 <button className="skip" onClick={()=>go('Booth')}>Skip intro  ↠</button></>}</>
}
