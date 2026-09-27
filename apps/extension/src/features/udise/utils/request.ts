import { responseJson, sleep } from '~/lib/utils'

export function udiseGet<T>(
  url: string | URL,
  payload?: string[][] | Record<string, string> | string | URLSearchParams,
) {
  let modifiedUrl = resolveUrlString(url)
  if (payload) {
    modifiedUrl = typeof url === 'string' ? new URL(url) : url
    const searchParams = new URLSearchParams(payload)
    for (const [name, value] of searchParams) {
      modifiedUrl.searchParams.append(name, value)
    }
  }

  return fetch(modifiedUrl, {
    headers: {
      accept: 'application/json, text/plain, */*',
      'accept-language': 'en-IN,en;q=0.9,hi;q=0.8',
      'content-type': 'application/json',
      'sec-ch-ua': '"Chromium";v="142", "Google Chrome";v="142", "Not_A Brand";v="99"',
      'sec-ch-ua-mobile': '?0',
      'sec-ch-ua-platform': '"Windows"',
      'sec-fetch-dest': 'empty',
      'sec-fetch-mode': 'cors',
      'sec-fetch-site': 'same-origin',
    },
    referrer: 'https://sdms.udiseplus.gov.in/g2/',
    body: null,
    method: 'GET',
    mode: 'cors',
    credentials: 'include',
  }).then<UdiseResult<T>>(responseJson)
}

export function udisePost<T>(url: string | URL, payload: unknown) {
  return fetch(resolveUrlString(url), {
    headers: {
      accept: 'application/json, text/plain, */*',
      'accept-language': 'en-IN,en;q=0.9,hi;q=0.8',
      'content-type': 'application/json',
      'sec-ch-ua': '"Chromium";v="142", "Google Chrome";v="142", "Not_A Brand";v="99"',
      'sec-ch-ua-mobile': '?0',
      'sec-ch-ua-platform': '"Windows"',
      'sec-fetch-dest': 'empty',
      'sec-fetch-mode': 'cors',
      'sec-fetch-site': 'same-origin',
    },
    referrer: 'https://sdms.udiseplus.gov.in/g2/',
    body: JSON.stringify(payload),
    method: 'POST',
    mode: 'cors',
    credentials: 'include',
  }).then<UdiseResult<T>>(responseJson)
}

function resolveUrlString(url: string | URL) {
  if (typeof url !== 'string' || url.startsWith('/p2')) return url
  return `/p2/api/${url}`
}

export async function requestWithFallbacks<T extends Record<string, unknown>>(
  url: string | URL,
  payload: T,
  fallbacksByError: Record<string, Partial<T>[]>,
) {
  let currentPayload = payload
  let result = await udisePost(url, payload)
  const results: [UdiseResult, ...UdiseResult[]] = [result]

  resolveError: while (!result.status) {
    const errorType = result.error.type
    const fallbackPayloads = fallbacksByError[errorType]
    if (!fallbackPayloads) break

    for (const fallbackPayload of fallbackPayloads) {
      await sleep(1500)
      const nextPayload = { ...currentPayload, ...fallbackPayload }
      result = await udisePost(url, nextPayload)
      results.push(result)
      if (result.status) return results
      if (result.error.type !== errorType) {
        currentPayload = nextPayload
        continue resolveError
      }
    }
    // all the fallbacks are exhausted with same error type
    break
  }

  return results
}

export function handleResult<T>(result: UdiseResult, message: T) {
  if (result.status) return message
  const fieldErrorMessages =
    result.error.data
    && Object.values(result.error.data.errorFields)
      .map((m) => `\n -- ${m}`)
      .join()
  throw new Error((result.error.message || 'Unknown error occurred') + (fieldErrorMessages ?? ''))
}

export type UdiseResult<T = any> =
  | {
      status: true
      data: T
    }
  | {
      status: false
      error: {
        message: string
        type:
          | 'apaar_gen_error'
          | 'error_duplicate_student_mobile_maximum_use'
          | 'error_duplicate_student_name_mobile'
          | (string & {})
        data?: {
          errorFields: Record<string, string>
        }
      }
    }
