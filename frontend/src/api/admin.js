const BASE_URL = (process.env.NODE_ENV === 'production' ? '/api' : '') + "/admin";

function handleResponse(res) {
  if (!res.ok) {
    return res.text().then(text => {
      throw new Error(text || "Unknown error");
    });
  }
  return res.json();
}

export async function getUsers() {
  const res = await fetch(`${BASE_URL}/users`, {
    method: "GET",
    credentials: "include",
  });
  return handleResponse(res);
}

export async function createUser({ username, password }) {
  const res = await fetch(`${BASE_URL}/create-user`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ username, password }),
  });
  return handleResponse(res);
}

export async function changePassword({ username, password }) {
  const res = await fetch(`${BASE_URL}/change-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ username, password }),
  });
  return handleResponse(res);
}

export async function generateSecret({ username }) {
  const res = await fetch(`${BASE_URL}/generate-secret`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ username }),
  });
  return handleResponse(res);
}

export async function deleteUser({ username }) {
  const res = await fetch(`${BASE_URL}/delete-user`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ username }),
  });
  return handleResponse(res);
}
