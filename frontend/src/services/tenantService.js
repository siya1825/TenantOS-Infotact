
export async function fetchTenantDetails() {
  const response = await fetch('/api/tenant', {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  })

  const data = await response.json()

  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Unable to fetch tenant details')
  }

  return data
}
