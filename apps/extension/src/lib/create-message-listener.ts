import { defineExtensionMessaging } from '@webext-core/messaging'

export type RemoteActions = Record<string, (...args: any[]) => any>

/**
 * Creates a typed RPC bridge between popup/background and active tab content scripts.
 */
export function createRemoteActions<T extends RemoteActions>(
  /** Namespace key for messaging to prevent collisions between different bridges */
  namespace: string,
  actionMap: T,
  options: CreateRemoteActionsOptions = {},
) {
  const { onError = console.error } = options
  const { sendMessage, onMessage } =
    defineExtensionMessaging<Record<string, (data: ActionPayload) => any>>()

  /**
   * Content Script: Registers listeners for all declared actions.
   * Returns an unregister function.
   */
  function listen() {
    return onMessage(namespace, async ({ data: action }) => {
      const handler = actionMap[action.name]
      if (!handler) {
        throw new Error(`[${namespace}] Unrecognized action: "${action.name}"`)
      }
      try {
        return await handler(...action.payload)
      } catch (err) {
        onError(err, action.name)
        throw err
      }
    })
  }

  /**
   * Popup / Background: Client callers that dispatch to the active tab.
   */
  const actionsProxy = Object.keys(actionMap).map(
    (actionName) =>
      [
        actionName,
        async (...args: any[]) => {
          const [tab] = await browser.tabs.query({ active: true, currentWindow: true })
          if (!tab?.id) {
            throw new Error(`[${namespace}] No active tab found to receive action "${actionName}"`)
          }

          return sendMessage(namespace, { name: actionName, payload: args }, tab.id)
        },
      ] as const,
  )

  return { listen, call: Object.fromEntries(actionsProxy) as Asyncify<T> }
}

type CreateRemoteActionsOptions = {
  /** Error handler for receiver execution failures (defaults to console.error) */
  onError?: (error: unknown, actionName: string) => void
}

type ActionPayload = {
  name: string
  payload: any[]
}

type Asyncify<T extends RemoteActions> = {
  [P in keyof T]: T[P] extends (...args: infer Args) => infer R ?
    (...args: Args) => Promise<Awaited<R>>
  : never
}
