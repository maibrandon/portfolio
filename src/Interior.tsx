import {useState,Suspense} from 'react'
import {Html,Clone,useGLTF} from '@react-three/drei'
import {box,ball,cyl,row,glow} from './parts'
import {people,props,type Person} from './world'

const wood='#5e2f22',brass='#d59137',leather='#a91929'
function Bar(){
 return <>
 {box(0,1,-2.73,10,2,1,wood)}
 {box(0,2,-2.73,10.3,.21,1.35,'#ad5d2c',.08)}
 {row(2,j=><group position={[0,2.7+j*1.08,-3.64]}>
 {box(0,0,0,9.6,.14,.6,wood)}
 {row(22,i=><group position={[(i-10.5)*.42,0,0]} scale-y={.8+(i*7%5)*.08}>
 {cyl(0,.3,0,.12,.46,['#265436','#962e17','#324646','#834516'][i%4])}
 {cyl(0,.59,0,.055,.24,'#254634')}
 {cyl(0,.32,0,.122,.17,i%3?'#ffc065':'#ffedbe')}
 </group>)}
 </group>)}
 {row(3,i=><group position={[(i-1)*3.7,4.3,-1.5]}>
 {cyl(0,.61,0,.029,1.2,wood)}
 {ball(0,0,0,.52,.32,.52,brass)}
 {ball(0,-.17,0,.42,.23,.42,'!#fff2ac')}{glow(0,-.3,.35,2)}
 <pointLight position={[0,-.32,.1]} intensity={12} color="#ffb04e" distance={6}/>
 </group>)}
 </>
}
function Furniture(){
 return <>
 {box(0,.46,0,7,.92,1.65,wood,.1)}
 {box(0,.94,0,7,.28,1.65,leather,.13)}
 {row(14,i=>box((i-6.5)*.5,1.38,-.72,.51,1.92,.47,leather,.17))}
 {row(2,i=><group position={[(i-.5)*7.25,0,1.31]}>
 {box(0,.5,0,1.42,1,4,wood,.12)}
 {box(0,.99,0,1.42,.29,4,leather,.14)}
 {box(i?.68:-.68,1.43,0,.32,1.9,4,leather,.15)}
 </group>)}
 {cyl(0,.86,2.04,.32,1.72,wood)}
 {cyl(0,1.65,2.04,1.88,.19,brass)}
 {cyl(0,1.78,2.04,1.92,.19,'#a65629')}
 {row(4,i=><group position={[Math.sin(i*1.57)*1.3,1.88,2+Math.cos(i*1.57)*.93]}>
 {cyl(0,.21,0,.145,.42,'#e59323')}{cyl(0,.43,0,.15,.075,'#fff4d6')}
 </group>)}
 {cyl(0,2.05,2,.13,.4,'#fff1c9')}{ball(0,2.35,2,.065,.15,.065,'!#ffef86')}{glow(0,2.38,2,1)}
 </>
}
function Figure({p}:{p:Person}){
 const skin='#f5ae77'
 return <>
 {box(0,.55,0,.89,1.1,.76,p.shirt,.27)}
 {row(2,i=><group position={[i?.51:-.51,0,0]}>
 {ball(0,.61,0,.19,.43,.21,p.shirt)}
 {ball(0,.33,.16,.18,.18,.2,skin)}
 {ball(0,1.46,0,.17,.2,.18,skin)}
 </group>)}
 {ball(0,1.51,0,.64,.64,.62,skin)}
 {ball(0,1.87,-.1,.69,.45,.65,p.hair)}
 {ball(-.28,1.97,.32,.41,.23,.32,p.hair)}
 {row(2,i=>ball(i?.23:-.23,1.54,.565,.055,.091,.045,'#281629'))}
 {ball(0,1.4,.59,.072,.063,.061,'#cc694a')}
 {p.name==='Lily'&&ball(0,2.32,-.19,.32,.34,.32,p.hair)}
 {p.name==='Robin'&&row(2,i=>ball(i?.59:-.59,1.41,-.07,.21,.72,.4,p.hair))}
 {p.name==='Ted'&&row(5,i=>ball(i*.22-.45,2.08,.18,.23,.23,.24,p.hair))}
 {p.name==='Barney'&&box(0,.62,.4,.14,.72,.06,'#ffd384')}
 </>
}
function Model({url}:{url:string}){
 return <Clone object={useGLTF(url).scene}/>
}
function Guest({p,go}:{p:Person,go:(s:string)=>void}){
 const [hover,set]=useState(false)
 return <group position={[p.x,1.09,p.z]} rotation-y={.2-p.x*.17} scale={hover?1.055:1}
 onPointerOver={e=>{e.stopPropagation();set(true);document.body.style.cursor='pointer'}}
 onPointerOut={()=>{set(false);document.body.style.cursor=''}}
 onClick={e=>{e.stopPropagation();set(false);go(p.section)}}>
 <Figure p={p}/>
 {hover&&<Html center position={[0,2.94,0]} style={{pointerEvents:'none'}}><div className="label">{p.name} · {p.section}</div></Html>}
 </group>
}
export function Interior({go}:{go:(s:string)=>void}){
 return <>
 {box(0,-.3,0,10.9,.55,8.6,'#251721',.16)}
 {row(17,i=>box(0,0,(i-8)*.5,10.7,.12,.48,i%2?wood:'#824533'))}
 {box(0,2.54,-4.08,10.7,5,.31,'#244c3e')}
 {box(-5.2,2.54,0,.3,5,8.38,'#244c3e')}
 {row(3,i=><group position={[-5,3.19,i*2-1]}>
 {box(0,0,0,.18,1.7,1.45,brass)}
 {box(.1,0,0,.1,1.51,1.28,'#461f29')}
 {ball(.2,0,0,.05,.53,.53,i%2?brass:'#d45831')}
 </group>)}
 <Bar/><Furniture/>
 {people.map(p=><Guest key={p.name} {...{p,go}}/>)}
 {props.map(({url,position,scale,section},i)=><group key={i} position={position} scale={scale} onClick={section?()=>go(section):undefined}><Suspense fallback={null}><Model url={url}/></Suspense></group>)}
 </>
}
