import { defineExtensionMessaging } from '@webext-core/messaging'

interface ProtocolMap {
  allPeeoEnrollment(): void
}

export const { sendMessage, onMessage } = defineExtensionMessaging<ProtocolMap>()
