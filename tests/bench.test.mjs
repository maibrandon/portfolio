import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Ray,Vector3} from 'three'
import {pickSeat} from '../src/bench.ts'
import {seats} from '../src/districtPlan.ts'
test('every park, garden and promenade bench snaps inside its armrests',()=>{
 const point=new Vector3()
 for(const seat of seats){
  const ray=new Ray(new Vector3(seat.x+seat.width/2-.05,20,seat.z),new Vector3(0,-1,0))
  assert.equal(pickSeat(seats,ray,0,point),seat)
  assert.equal(point.y,seat.y)
  assert.ok(point.x<seat.x+seat.width/2-.5)
  assert.ok((point.z-seat.z)*seat.facing>0)
  assert.equal(pickSeat(seats,ray,7,point),undefined)
  ray.origin.z+=1
  assert.equal(pickSeat(seats,ray,0,point),undefined)
 }
})
