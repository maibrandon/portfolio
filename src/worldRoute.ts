import { people } from './world.ts'

const books = people

export type WorldRoute = {
  page: string
  origin: 'Home' | 'Booth'
  fromScene: boolean
}

export function scene(page: WorldRoute['origin']): WorldRoute {
  return { page, origin: page, fromScene: false }
}

export function readWorld(
  path: string,
  hash: string,
  state: Partial<WorldRoute> | null,
): WorldRoute {
  const base = scene(path === '/pub' ? 'Booth' : 'Home')
  if (!hash) return base
  // Legacy Contact links land on About, which now carries the connect copy.
  const id = hash.slice(1).toLowerCase()
  const book = books.find(
    (b) => b.section.toLowerCase() === (id === 'contact' ? 'about' : id),
  )
  if (!book) return base
  const saved = state?.page === book.section
  return {
    page: book.section,
    origin: saved && state.origin === 'Home' ? 'Home' : 'Booth',
    fromScene: saved && state.fromScene === true,
  }
}

export function worldUrl({ page, origin }: WorldRoute) {
  if (page === origin) return page === 'Home' ? '/outside' : '/pub'
  return '/pub#' + page.toLowerCase()
}

export function transition(current: WorldRoute, page: string) {
  if (page === current.page) return null
  if (page === 'Home' || page === 'Booth') {
    if (current.page === current.origin)
      return { action: 'push', route: scene(page) }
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
