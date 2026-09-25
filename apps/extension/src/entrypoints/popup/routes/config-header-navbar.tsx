import { createFileRoute } from '@tanstack/react-router'

import { sdRpc } from '~/features/shaladarpan/user-actions'

export const Route = createFileRoute('/config-header-navbar')({
  async loader() {
    return sdRpc.getNavbarItemList()
  },
  component: RouteComponent,
})

async function RouteComponent() {
  const navbar = Route.useLoaderData()

  return (
    <ul>
      {navbar.map((nav) => (
        <li className='' key={nav.id}>
          <label className='flex items-center gap-2 text-sm'>
            <input
              defaultChecked={!nav.hidden}
              onChange={async (ev) => {
                const checked = ev.currentTarget.checked
                sdRpc.toggleNavbarItemById(nav.id, !checked)
              }}
              type='checkbox'
            />{' '}
            {nav.title}
          </label>
        </li>
      ))}
    </ul>
  )
}
