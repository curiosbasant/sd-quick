import { createRoot } from 'react-dom/client'
import { createHashHistory, createRouter, RouterProvider } from '@tanstack/react-router'

import { routeTree } from './routeTree.gen'

const hashHistory = createHashHistory()

const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  scrollRestoration: true,
  history: hashHistory,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

const rootElement = document.getElementById('root')
if (rootElement && !rootElement.hasChildNodes()) {
  createRoot(rootElement).render(<RouterProvider router={router} />)
}
