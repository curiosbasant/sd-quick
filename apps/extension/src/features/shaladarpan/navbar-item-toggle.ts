const hiddenNavbarIdsStore = storage.defineItem<Record<string, boolean>>(
  'local:hidden-navbar-ids',
  {
    fallback: {},
    version: 2,
    migrations: {
      2: (idsList: string[]) =>
        idsList.reduce<Record<string, boolean>>((acc, id) => ((acc[id] = true), acc), {}),
    },
  },
)

export async function hideHiddenNavbarItems() {
  const hiddenNavbarIds = await hiddenNavbarIdsStore.getValue()
  for (const [navId, hidden] of Object.entries(hiddenNavbarIds)) {
    hidden && document.getElementById(navId)?.classList.add('tw:hidden')
  }
}

export async function getNavbarItemList() {
  const hiddenNavbarIds = await hiddenNavbarIdsStore.getValue()

  return Array.from(document.querySelectorAll('#ulmenu1 > li'), (li) => ({
    id: li.id,
    hidden: hiddenNavbarIds[li.id] ?? false,
    title: li.firstElementChild?.textContent.trim() || li.id,
  }))
}

export async function toggleNavbarItemById(navId: string, hide: boolean) {
  document.getElementById(navId)?.classList.toggle('tw:hidden', hide)
  const hiddenNavbarIds = await hiddenNavbarIdsStore.getValue()
  hiddenNavbarIds[navId] = hide

  await hiddenNavbarIdsStore.setValue(hiddenNavbarIds)
}
