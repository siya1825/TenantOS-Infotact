
const API_URL = '/api/projects';

function getAuthHeaders() {
  const token =
    localStorage.getItem('tenantos_token') ||
    sessionStorage.getItem('tenantos_token');

  if (!token) {
    throw new Error('Please login again.');
  }

  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

async function handleResponse(response) {
  const data = await response.json();

  if (!response.ok || data.success !== true) {
    throw new Error(data.message || 'Something went wrong.');
  }

  return data;
}

export async function getProjects() {
  const response = await fetch(API_URL, {
    headers: getAuthHeaders(),
  });

  return handleResponse(response);
}

export async function createProject(projectData) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(projectData),
  });

  return handleResponse(response);
}

export async function updateProject(id, projectData) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(projectData),
  });

  return handleResponse(response);
}

export async function deleteProject(id) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });

  return handleResponse(response);
}
