import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  Group,
  Mesh,
  BoxGeometry,
  Ray,
  Vector3,
  InstancedMesh,
  Matrix4,
} from 'three'
import { StreetSurfaces } from '../src/surfaces.ts'

test('ray lands on roof or stops in front of the facade', () => {
  const scene = new Group()
  const building = new Mesh(new BoxGeometry(10, 8, 6))
  building.position.y = 4
  scene.add(building)
  const surfaces = new StreetSurfaces(scene)
  const hit = new Vector3()
  for (const y of [8, 4]) {
    const ray = new Ray(
      new Vector3(0, y + 10, 20),
      new Vector3(0, -1, -2).normalize(),
    )
    assert.ok(surfaces.pick(ray, hit))
    if (y === 8) assert.equal(hit.y, 8)
    else assert.ok(hit.z > 3 && hit.y < 8)
  }
})
test('includes batched props and ignores people in the static map', () => {
  const scene = new Group()
  const props = new InstancedMesh(new BoxGeometry(1, 2, 1), undefined, 2)
  props.setMatrixAt(0, new Matrix4().makeTranslation(2, 1, 0))
  props.setMatrixAt(1, new Matrix4().makeTranslation(-2, 1, 0))
  const person = new Group()
  person.userData.resident = true
  person.add(new Mesh(new BoxGeometry(1, 3, 1)))
  scene.add(props, person)
  const map = new StreetSurfaces(scene)
  assert.equal(map.height(-2, 0), 2)
  assert.equal(map.height(2, 0), 2)
  assert.equal(map.height(0, 0), 0)
})
test('traffic clearance follows live positions and predicts approaching cars', () => {
  const car = new Group()
  car.userData.velocity = 8
  car.position.set(-4, 0, 15)
  const map = new StreetSurfaces(new Group(), [car])
  assert.equal(map.height(0, 15), 0)
  assert.equal(map.height(0, 15, 0.5), 1.75)
  car.position.x = 0
  assert.equal(map.height(0, 15), 1.75)
  car.userData.tram = true
  assert.ok(map.height(-7, 15) > 3)
})

test('thin utility lines, poles and excluded props are not landing surfaces',()=>{
 const world=new Group()
 for(const dims of [[.05,.05,36],[.12,6,.12],[20,.03,.05]])world.add(new Mesh(new BoxGeometry(...dims)))
 const fixtures=new Group()
 fixtures.userData.noLanding=true
 fixtures.add(new Mesh(new BoxGeometry(1,1,1)))
 world.add(fixtures)
 assert.equal(new StreetSurfaces(world).height(0,0),0)
})
