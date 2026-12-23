
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

export async function fetchTenantDetails() {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}/api/tenant`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });
  } catch {
    throw new Error(
      'Unable to connect to the TenantOS backend. Please check the server connection.'
    );
  }

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error('Invalid response received from server.');
  }

  if (!data || !response.ok || data.success !== true) {
    throw new Error(
      data?.message || 'Unable to fetch tenant details.'
    );
  }

  if (
    typeof data.organizationName !== 'string' ||
    !data.organizationName.trim()
  ) {
    throw new Error(
      'Tenant response is missing organization information.'
    );
  }

  return data;
}
