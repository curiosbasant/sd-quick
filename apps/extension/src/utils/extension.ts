export async function getActiveTab() {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true })
  if (!tab?.id) throw new Error("There's no active window open!")
  return tab
}
