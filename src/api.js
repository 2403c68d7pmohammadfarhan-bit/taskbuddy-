// One helper for every request to the backend. Adds the login token automatically.
export async function call(path, method = 'GET', body, token, onAuthFail) {
  const r = await fetch('/api' + path, {
    method,
    body: body ? JSON.stringify(body) : undefined,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: 'Bearer ' + token }),
    },
  })
  const data = await r.json().catch(() => ({}))
  if (r.status === 401 && token) { onAuthFail?.(); throw new Error(data.error) }
  if (!r.ok) throw new Error(data.error || 'Something went wrong')
  return data
}
