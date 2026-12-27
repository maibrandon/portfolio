import { Blocks, type Block } from './Blocks'
import { sideRoads,roadWidth,laneway,northRoad,park,buildings } from './districtPlan'

const stone='#998675',road='#313339',line='#dbd0b6',charcoal='#26262a'
function streets(items:Block[]){
 const half=roadWidth/2
 for(const x of sideRoads){
 items.push([x,-.065,0,roadWidth,.03,240,road])
 for(const sign of [-1,1]){
 const edge=x+sign*half
 for(const [start,end] of [[-120,northRoad-half],[northRoad+half,laneway-2.1],[laneway+2.1,7.8],[17.8,120]]){
 items.push([edge,0,(start+end)/2,.24,.16,end-start,stone])
 }
 for(let i=0;i<10;i++){
 for(const z of [12.8,northRoad])items.push([x+sign*(half+1.6),-.04,z+(i-4.5)*.75,2.1,.016,.36,line])
 }
 }
 for(const z of [6.3,19.3,northRoad-half-1.6,northRoad+half+1.6]){
 for(let i=0;i<10;i++)items.push([x+(i-4.5)*.74,-.032,z,.36,.017,2,line])
 }
 for(let i=-26;i<=26;i++){
 const z=i*4
 if(Math.abs(z-12.8)>8 && Math.abs(z-northRoad)>7)items.push([x,-.041,z,.083,.014,1.8,'#c39e61'])
 }
 }
 items.push([0,-.073,northRoad,240,.032,roadWidth,road],[0,-.071,laneway,2*sideRoads[1],.028,4.2,'#453f3e'])
 for(let i=-30;i<=30;i++)if(sideRoads.every(x=>Math.abs(x-i*4)>6))items.push([i*4,-.041,northRoad,1.85,.015,.09,'#c39e61'])
 for(const sign of [-1,1])for(const z of [northRoad+sign*half,laneway+sign*2.1])
 items.push([0,0,z,2*sideRoads[1]-roadWidth,.14,.2,stone])
 items.push([park.x,0,park.z,park.width,.12,park.depth,'#354433'])
 for(const z of [21.5,31])items.push([0,.08,z,42,.08,1.8,stone])
 for(const x of [-13,1.5,14])items.push([x,.09,27,2.7,.09,14,stone])
}

function district(){
 const solid:Block[]=[],lit:Block[]=[],leaves:Block[]=[],roofs:Block[]=[]
 streets(solid)
 return {solid,lit,leaves,roofs}
}
const city=district()
export function District(){
 return <>
 <Blocks items={city.solid}/>
 {city.lit.length>0&&<Blocks items={city.lit} lit/>}
 {city.leaves.length>0&&<Blocks items={city.leaves} shape="leaves"/>}
 {city.roofs.length>0&&<Blocks items={city.roofs} shape="gable"/>}
 </>
}
