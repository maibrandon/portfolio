import {box,ball,cyl,glow,row,sign,glass,brick} from './parts'
const green='#12463f', dark='#11212a',gold='#cd853b',snow='#e1eaff'
function Window({x,y,w,h}:{x:number,y:number,w:number,h:number}){
 return <group position={[x,y,.04]}>
 {box(0,0,0,w+.16,h+.18,.15,dark)}
 <mesh position-z={.09}><planeGeometry args={[w,h]}/><meshBasicMaterial map={glass} toneMapped={false}/></mesh>
 {row(w>2?3:1,i=>box(w>2?(i-1)*w/4:0,0,.12,.054,h,.08,dark))}
 {box(0,h*.19,.12,w,.065,.08,dark)}
 {row(2,i=>box(0,(i-.5)*(h+.18),.06,w+.34,.12,.32,'#9a7760'))}
 {box(0,-h/2-.01,.1,w+.38,.07,.34,snow,.03)}
 {glow(0,0,.42,w*1.4)}
 </group>
}
function Wall({w,front=false}:{w:number,front?:boolean}){
 return <>
 <mesh position={[0,3,0]} receiveShadow><planeGeometry args={[w,6]}/><meshStandardMaterial map={brick}/></mesh>
 {box(0,1.43,0,w,2.86,.14,green)}
 {row(front?4:3,i=><Window x={w*((i+.5)/(front?4:3)-.5)} y={4.67} w={1.14} h={1.55}/>)}
 {row(2,i=><Window x={(i-.5)*w*.59} y={1.65} w={w*.32} h={1.63}/>)}
 {row(2,i=>box((i-.5)*(w-.21),1.46,.13,.23,2.92,.29,green))}
 {row(3,i=>box(0,[.16,2.8,3.55][i],.12,w+.22,.16,.37,dark))}
 {box(0,3.65,.12,w+.32,.09,.47,snow,.04)}
 {box(0,3.13,.08,w,.77,.25,green)}
 {front&&<mesh position={[0,3.15,.22]}><planeGeometry args={[7,.81]}/><meshBasicMaterial map={sign} toneMapped={false}/></mesh>}
 {row(17,i=>box((i-8)*w/17,5.86,.08,.18,.28,.22,'#703837'))}
 </>
}
function Lamp({x}:{x:number}){
 return <group position={[x,0,4.8]}>
 {cyl(0,1.55,0,.065,3.1,dark)}{cyl(0,.35,0,.15,.7,dark)}
 {row(3,i=>cyl(0,[.1,.65,2.88][i],.0,.2,.08,gold))}
 {box(0,3.25,0,.41,.66,.41,'!#fff5ae',.06)}
 {row(4,i=>box(i%2?.21:-.21,3.25,i<2?.21:-.21,.04,.7,.04,dark))}
 <mesh position-y={3.75}><coneGeometry args={[.48,.37,4]}/><meshStandardMaterial color={dark}/></mesh>
 {ball(0,3.97,0,.08,.1,.08,gold)}{glow(.11,3.36,.26,3)}
 <pointLight position-y={3.15} color="#ff983c" intensity={12} distance={6}/>
 </group>
}
function Tree({x,z,s}:{x:number,z:number,s:number}){
 return <group position={[x,0,z]} scale={s}>
 {cyl(0,.37,0,.47,.74,'#742f21')}
 {row(4,i=><group position-y={1.27+i*.59}>
 {row(2,j=><mesh position-y={j*.2}><coneGeometry args={[1-i*.15-j*.09,1.55,12]}/><meshStandardMaterial color={j?snow:green}/></mesh>)}
 </group>)}</group>
}
export function Exterior({enter}:{enter:()=>void}){
 return <>
 {box(0,-.37,.65,12,.68,9.8,'#262134',.19)}
 {box(0,-.13,.65,12,.26,9.8,'#918699',.1)}
 {row(10,i=>box((i-4.5)*1.19,0,4.23,1.17,.07,2.5,'#a29aab'))}
 {box(0,3,0,8.97,6,5.97,dark)}
 <group position-z={3}><Wall w={9} front/></group>
 <group position-x={4.5} rotation-y={Math.PI/2}><Wall w={6}/></group>
 {box(0,6.09,0,9.54,.31,6.48,'#362337',.07)}
 {box(0,6.3,0,9.64,.22,6.6,snow,.1)}
 {box(-3,6.76,-1.4,1.1,1.27,.93,'#853932')}
 {box(-3,7.4,-1.4,1.3,.18,1.16,snow,.07)}
 <group position-z={3.2} onClick={e=>{e.stopPropagation();enter()}} onPointerOver={()=>document.body.style.cursor='pointer'} onPointerOut={()=>document.body.style.cursor=''}>
 {box(0,1.41,0,1.85,2.82,.19,dark)}
 {box(0,1.4,.12,1.5,2.64,.13,'#853518')}
 <group position-z={.12}><Window x={0} y={1.88} w={1.09} h={1.19}/></group>
 {box(-.56,1.1,.3,.07,.5,.09,gold)}
 {box(0,.1,.51,2.15,.2,1.13,'#806564',.06)}
 {row(2,i=><group position={[(i-.5)*2.08,2.06,.26]}>{box(0,0,0,.2,.43,.19,'!#fff49b')}{glow(0,0,.13,1.5)}</group>)}
 <pointLight position={[0,2,1]} intensity={9} color="#ff922e" distance={5}/>
 </group>
 {row(31,i=>{const x=(i-15)*.29,y=3.83-.14*Math.abs(Math.sin(i*Math.PI/10));return <group position={[x,y,3.44]} scale={.85}>{ball(0,0,0,.05,.05,.05,'!#fff18c')}</group>})}
 <Tree x={-5} z={2.5} s={1.16}/><Tree x={5} z={-2.8} s={1.27}/><Tree x={4.24} z={3.94} s={.65}/>
 <Lamp x={-5.28}/><Lamp x={5.31}/>
 </>
}
