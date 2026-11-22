export function detectTabTitle() {
  const newTitle = getTitle()
  const originalTitle = document.title.split(' - ', 2)[1] ?? document.title
  return newTitle ? `${newTitle} - ${originalTitle}` : originalTitle
}

function getTitle() {
  const activeSidebarItem = document.querySelector('[routerlinkactive].active')
  const sidebarActiveLabel = activeSidebarItem?.textContent.trim()
  if (sidebarActiveLabel) return sidebarActiveLabel

  const headings4 = document.querySelectorAll('h4')
  if (headings4.length === 1) return headings4[0].textContent.trim()

  if (location.hash.includes('viewStudentDetails')) return 'View Student Details'
}
