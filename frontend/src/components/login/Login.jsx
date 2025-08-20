import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { login, verify2FA } from "../../api/auth";
import { useNavigate } from "react-router-dom";
import PopUp from "../popup/PopUp";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [show2FA, setShow2FA] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [code, setCode] = useState("");
  const inputsRef = useRef([]);

  const loginMutation = useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      if (data.requires2FA) {
        setSessionId(data.sessionId);
        setShow2FA(true);
        sessionStorage.setItem("2fa_required", "true");
        sessionStorage.setItem("sessionid", data.sessionId);
        setMessage("Bitte gib deinen 2FA-Code ein.");
      } else {
        setMessage(data.message || "Erfolgreich eingeloggt!");
        navigate("/home");
      }
    },
    onError: (error) => {
      setMessage("Fehler beim Login: " + error.message);
    },
  });

  useEffect(() => {
    const shouldShow2FA = sessionStorage.getItem("2fa_required");
    if (shouldShow2FA === "true") {
      setShow2FA(true);
    }
    const sessionId = sessionStorage.getItem("sessionid");
    setSessionId(sessionId);
  }, []);

  const verify2FAMutation = useMutation({
    mutationFn: verify2FA,
    onSuccess: (data) => {
      setMessage(data.message || "2FA erfolgreich!");
      setShow2FA(false);
      sessionStorage.removeItem("2fa_required");
      sessionStorage.removeItem("sessionid");
      navigate("/home");
    },
    onError: (error) => {
      setMessage("2FA-Fehler: " + error.message);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setMessage("");
    loginMutation.mutate({ username, password });
  };

  const handle2FASubmit = (e) => {
    e.preventDefault();
    const token = code;
    verify2FAMutation.mutate({ sessionId, token });
  };

  return (
    <div className="login">
      <form className="login-form" onSubmit={handleSubmit}>
        <h2>Login</h2>

        <label>Benutzername</label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          autoComplete="username"
        />

        <label>Passwort</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
        />

        <button type="submit" disabled={loginMutation.isPending}>
          {loginMutation.isPending ? "Lade..." : "Login"}
        </button>

        {message && <p className="login-message">{message}</p>}
      </form>

      <PopUp isVisible={show2FA}>
        <div className="twofa-popup-wrapper">
          <button
            type="button"
            className="twofa-close-button"
            onClick={() => {
              setShow2FA(false);
              sessionStorage.removeItem("2fa_required");
            }}
            aria-label="2FA schließen"
          >
            &times;
          </button>
          <p>{sessionId}</p>

          <form onSubmit={handle2FASubmit} className="twofa-content">
            <h3>2FA Code eingeben</h3>
            <div className="twofa-single-container">
              <input
                type="text"
                inputMode="numeric"
                pattern="\d{6}"
                maxLength={6}
                autoFocus
                className="twofa-single-input"
                value={code}
                onChange={(e) => {
                  const val = e.target.value;
                  if (/^\d{0,6}$/.test(val)) {
                    setCode(val);
                  }
                }}
                required
              />
            </div>

            <button
              type="submit"
              className="twofa-submit-button"
              disabled={verify2FAMutation.isLoading}
            >
              {verify2FAMutation.isLoading ? "Überprüfe..." : "Bestätigen"}
            </button>
          </form>
        </div>
      </PopUp>

    </div>
  );
}
