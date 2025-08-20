import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

const url = process.env.NODE_ENV === 'production' ? '/api' : '';

export async function isLoggedIn() {
  const res = await fetch(`${url}/me`, {
    credentials: "include",  // wichtig, damit Cookie mitgesendet wird
  });

  if (res.status === 403 || res.status === 401) {
    throw new Error("Unauthorized");
  }
  if (!res.ok) {
    throw new Error("Network response was not ok");
  }

  return res.json();
}

export function useRequireAuth(){
  const navigate = useNavigate();
  const { data, error, isLoading } = useQuery({
    queryKey: ["checkLogin"],
    queryFn: isLoggedIn,
    retry: false,
  });

  useEffect(() => {
    if (error) {
      navigate("/");
    }
  }, [error, navigate]);

  return { data, error, isLoading };
}

export async function login({ username, password, code }) {
  const res = await fetch(`${url}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",  // Cookies senden/empfangen
    body: JSON.stringify({ username, password, token: code }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(errorText);
  }

  return res.json(); // z.B. { message: "Login erfolgreich" }
}

export async function verify2FA({ sessionId, token }) {
  const res = await fetch(`${url}/auth/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ sessionId, token }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(errorText);
  }

  return res.json(); // { message: "2FA erfolgreich" }
}

export async function logout() {
  const res = await fetch(`${url}/auth/logout`, {
    method: "POST",
    credentials: "include"
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text);
  }

  return true;
}
