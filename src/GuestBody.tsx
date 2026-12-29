import type { Person } from './world'
import { Lily, Marshall, Robin } from './BoothFriends'
import { FriendModel } from './FriendModel'

export function trousers(p: Person) {
  if (p.name === 'Barney') return '#35353e'
  if (p.name === 'Ted') return '#354963'
  if (p.name === 'Lily') return '#342636'
  return '#292936'
}
export function GuestBody({
  p,
  seated = false,
}: {
  p: Person
  seated?: boolean
}) {
  if (p.name === 'Lily') return <Lily />
  if (p.name === 'Robin') return <Robin />
  if (p.name === 'Marshall') return <Marshall />
  return <FriendModel barney={p.name === 'Barney'} seated={seated} />
}
