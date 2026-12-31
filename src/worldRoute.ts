import { contact, people } from './world.ts'

const books = [...people, contact]

export type WorldRoute = {
  page: string
  origin: 'Home' | 'Booth'
  fromScene: boolean
}

export function scene(page: WorldRoute['origin']): WorldRoute {
  return { page, origin: page, fromScene: false }
}

export function readWorld(
  hash: string,
  state: Partial<WorldRoute> | null,
): WorldRoute {
  if (!hash) return scene(state?.page === 'Booth' ? 'Booth' : 'Home')
  const book = books.find(
    (b) => b.section.toLowerCase() === hash.slice(1).toLowerCase(),
  )
  if (!book) return scene('Home')
  const saved = state?.page === book.section
  return {
    page: book.section,
    origin: saved && state.origin === 'Home' ? 'Home' : 'Booth',
    fromScene: saved && state.fromScene === true,
  }
}

export function worldUrl({ page, origin }: WorldRoute) {
  return page === origin ? '/' : '/#' + page.toLowerCase()
}

export function transition(current: WorldRoute, page: string) {
  if (page === current.page) return null
  if (page === 'Home' || page === 'Booth') {
    const action =
      page === current.origin && current.fromScene ? 'back' : 'replace'
    return { action, route: scene(page) }
  }
  if (!books.some((b) => b.section === page)) return null
  // One history entry per reading session, even when changing sections.
  const opening = current.page === current.origin
  return {
    action: opening ? 'push' : 'replace',
    route: { ...current, page, fromScene: opening || current.fromScene },
  }
}
