import '@sd-quick/ui/styles.css'

import { createRootRoute, Outlet } from '@tanstack/react-router'

export const Route = createRootRoute({
  component: () => (
    <main className='p-2'>
      <Outlet />
    </main>
  ),
})
