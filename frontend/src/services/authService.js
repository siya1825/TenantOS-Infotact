export async function loginUser(email, password) {
  let response;

  try {
    response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });
  } catch {
    throw new Error('Unable to connect to the server. Please try again.');
  }

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error('Invalid response received from server.');
  }

  if (!response.ok || data.success !== true) {
    throw new Error(data.message || 'Login failed.');
  }

  if (!data.token || !data.user) {
    throw new Error('Login response is incomplete.');
  }

  return data;
}

export async function registerUser(name, email, password) {
  let response;

  try {
    response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ name, email, password }),
    });
  } catch {
    throw new Error('Unable to connect to the server. Please try again.');
  }

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error('Invalid response received from server.');
  }

  if (!response.ok || data.success !== true) {
    throw new Error(data.message || 'Registration failed.');
  }

  if (!data.token || !data.user) {
    throw new Error('Registration response is incomplete.');
  }

  return data;
}
