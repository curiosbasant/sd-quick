import '@sd-quick/ui/styles.css'

import { createRootRoute, Outlet } from '@tanstack/react-router'

export const Route = createRootRoute({
  component: () => (
    <main className='p-3'>
      <Outlet />
    </main>
  ),
})
