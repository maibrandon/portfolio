import { box, cyl, paint, row } from './parts'
import { sidewalks, spans, tracks, wireHeight } from './transit'

const steel = '#404447'
function streetName(name: string) {
  return paint(512, 112, (c) => {
    c.fillStyle = '#f1eee2'
    c.fillRect(0, 0, 512, 112)
    c.fillStyle = '#154477'
    c.fillRect(5, 5, 502, 102)
    c.fillStyle = '#fbf9eb'
    c.font = 'bold 68px Arial'
    c.fillText(name, 21, 81, 451)
  })
}
const dundas = streetName('Dundas St W')
const stop = paint(160, 224, (c) => {
  c.fillStyle = '#fff9e8'
  c.fillRect(0, 0, 160, 224)
  c.fillStyle = '#c1282a'
  c.fillRect(0, 0, 160, 74)
  c.textAlign = 'center'
  c.fillStyle = 'white'
  c.font = 'bold 35px Arial'
  c.fillText('STOP', 80, 49)
  c.fillStyle = '#1f2532'
  c.font = 'bold 68px Arial'
  c.fillText('505', 80, 148)
  c.font = 'bold 25px Arial'
  c.fillText('DUNDAS', 80, 192)
})
function StreetSign() {
  return (
    <group position={[-9, 4.27, sidewalks[0]]}>
      {box(1.59, 0, 0, 3.04, 0.65, 0.08, steel)}
      {row(2, (i) => (
        <group position-x={1.59} rotation-y={i * Math.PI}>
          <mesh position-z={0.05}>
            <planeGeometry args={[3, 0.64]} />
            <meshBasicMaterial map={dundas} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export function Dundas() {
  return (
    <>
      {spans.map((x) => (
        <group key={x} position-x={x}>
          {sidewalks.map((z) => (
            <group key={z} position-z={z}>
              {cyl(0, 2.94, 0, 0.075, 5.98, steel)}
              {cyl(0, 0.48, 0, 0.155, 0.95, steel)}
              {cyl(0, 5.75, 0, 0.125, 0.19, '#81817a')}
            </group>
          ))}
          {box(0, 5.7, 12.8, 0.026, 0.026, 10.7, steel)}
          {Object.values(tracks).map((z) => (
            <group key={z} position-z={z}>
              {cyl(
                0,
                (wireHeight + 5.7) / 2,
                0,
                0.018,
                5.7 - wireHeight,
                steel,
              )}
              {cyl(0, 5.56, 0, 0.07, 0.18, '#69513a')}
            </group>
          ))}
        </group>
      ))}
      {Object.values(tracks).map((z) => (
        <group key={z}>
          <mesh position={[0, wireHeight, z]}>
            <boxGeometry args={[247.68, 0.022, 0.022]} />
            <meshBasicMaterial
              color="#252328"
              transparent
              opacity={0.6}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
      <StreetSign />
      <group position={[6.2, 0, sidewalks[0]]}>
        {cyl(0, 1.7, 0, 0.049, 3.4, '#b2ae9e')}
        {cyl(0, 2.96, 0, 0.058, 1.22, '#ae2726')}
        {box(0, 2.93, 0, 0.69, 0.98, 0.09, '#a72924')}
        {row(2, (i) => (
          <group position-y={2.93} rotation-y={i * Math.PI}>
            <mesh position-z={0.065}>
              <planeGeometry args={[0.65, 0.92]} />
              <meshBasicMaterial map={stop} />
            </mesh>
          </group>
        ))}
      </group>
      {row(3, (i) => (
        <group position={[-14 + i * 1.46, 0.64, 7.05]}>
          {cyl(0, -0.1, 0, 0.06, 1.01, '#92928b')}
          <mesh>
            <torusGeometry args={[0.39, 0.038, 6, 28]} />
            <meshStandardMaterial color="#a9a9a5" />
          </mesh>
        </group>
      ))}
    </>
  )
}
