import { Cutaway } from './Cutaway'
import { Strollers } from './Strollers'
import { Promenade } from './Promenade'
import { Gardens } from './Gardens'
import { BakedBlocks } from './Blocks'
import { city, architecture } from 'virtual:exterior'

export function District() {
  return (
    <>
      <Gardens />
      <Promenade />
      <Strollers />
      <BakedBlocks batches={city.solid} />
      {city.lit.length > 0 && <BakedBlocks batches={city.lit} lit />}
      {city.leaves.length > 0 && (
        <BakedBlocks batches={city.leaves} shape="leaves" />
      )}
      {architecture.map(({ solid, lit, roofs, lot }) => (
        <Cutaway key={lot.join(',')} lot={lot}>
          <BakedBlocks batches={solid} />
          {lit.length > 0 && <BakedBlocks batches={lit} lit />}
          {roofs.length > 0 && <BakedBlocks batches={roofs} shape="gable" />}
        </Cutaway>
      ))}
    </>
  )
}
