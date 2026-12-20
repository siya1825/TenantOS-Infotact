
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

export async function fetchTenantDetails() {
  const response = await fetch(`${API_BASE_URL}/api/tenant`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  })

  let data

  try {
    data = await response.json()
  } catch {
    throw new Error('Invalid response from server')
  }

  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Unable to fetch tenant details')
  }

  return data
}
