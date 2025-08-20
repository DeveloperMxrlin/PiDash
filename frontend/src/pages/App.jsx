import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { isLoggedIn } from "../api/auth";
import Login from "../components/login/Login";
import "./App.css";

function App() {
  const { isLoading, data, error } = useQuery({
    queryKey: ["checkLogin"],
    queryFn: isLoggedIn,     
    retry: false,
  });

  useEffect(() => {
    if (data) {
      window.location.href = "/home";
    }
  }, [data, error]);

  if (isLoading) return "Loading...";

  return (
    <div className="app">
      <div className="app-wrapper">
        <h1>PiDash</h1>
        <h2>Dashboard for Raspberry PI & Network Attached Storage</h2>
        <Login />
      </div>
    </div>
  );
}

export default App;
