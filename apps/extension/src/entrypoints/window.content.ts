import type { ContentScriptDefinition } from 'wxt'

import { makeCachedRequest, makeRequest } from '~/features/shaladarpan/utils/request'
import { processInParallel } from '~/lib/utils'

declare global {
  interface Window {
    makeRequest: typeof makeRequest
    makeSdCachedRequest: typeof makeCachedRequest
    processInParallel: typeof processInParallel
    timeInSecondsAfterSessionOut: number
  }
}

export default {
  matches: ['https://rajshaladarpan.rajasthan.gov.in/*'],
  world: 'MAIN',
  main() {
    // Expose utility functions
    window.makeRequest = makeRequest
    window.makeSdCachedRequest = makeCachedRequest
    window.processInParallel = processInParallel
    // Infinite session timeout
    window.timeInSecondsAfterSessionOut = Infinity
  },
} satisfies ContentScriptDefinition
