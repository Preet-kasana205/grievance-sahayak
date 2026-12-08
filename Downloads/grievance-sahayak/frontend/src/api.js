export const BACKEND_DOWN_MESSAGE =
  'Backend not running — start it with uvicorn main:app --reload'

export async function copyToClipboard(text) {
  if (!text) return false
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
    const helper = document.createElement('textarea')
    helper.value = text
    helper.setAttribute('readonly', '')
    helper.style.position = 'absolute'
    helper.style.left = '-9999px'
    document.body.appendChild(helper)
    helper.select()
    document.execCommand('copy')
    document.body.removeChild(helper)
    return true
  } catch {
    return false
  }
}

/**
 * Performs a JSON fetch against the proxied FastAPI backend and raises
 * BACKEND_DOWN_MESSAGE whenever the server is unreachable or Vite proxy fails.
 */
export async function apiRequest(url, options = {}) {
  let response
  try {
    response = await fetch(url, options)
  } catch {
    throw new Error(BACKEND_DOWN_MESSAGE)
  }

  const rawText = await response.text()
  let data = null
  if (rawText) {
    try {
      data = JSON.parse(rawText)
    } catch {
      data = null
    }
  }

  if (!response.ok) {
    if (
      data === null &&
      (response.status >= 500 || response.status === 404 || response.status === 0)
    ) {
      throw new Error(BACKEND_DOWN_MESSAGE)
    }

    const detail =
      typeof data?.detail === 'string'
        ? data.detail
        : Array.isArray(data?.detail)
          ? data.detail.map((item) => item.msg).join(', ')
          : null

    throw new Error(detail || BACKEND_DOWN_MESSAGE)
  }

  if (data === null) {
    throw new Error(BACKEND_DOWN_MESSAGE)
  }

  return data
}
