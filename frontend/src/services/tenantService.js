const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

export async function fetchTenantDetails() {
  let response;

  try {
    response = await fetch(API_BASE_URL + '/api/tenant', {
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

  if (!response.ok || data.success !== true) {
    throw new Error(data.message || 'Unable to fetch tenant details.');
  }

  if (!data.organizationName) {
    throw new Error('Organization name is missing from tenant response.');
  }

  return {
    ...data,
    primaryColor: data.primaryColor || '#2563eb',
    primaryHover: data.primaryHover || '#1d4ed8',
    backgroundColor: data.backgroundColor || '#ffffff',
    textColor: data.textColor || '#1f2937',
    logo: data.logo || '',
  };
}