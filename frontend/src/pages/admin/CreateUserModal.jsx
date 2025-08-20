import React, { useState } from "react";

export default function CreateUserModal({ onClose }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [secret, setSecret] = useState(null);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    try {
      const res = await fetch("http://192.168.178.43:1104/admin/create-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ username, password }),
      });

      if (res.status === 201) {
        const data = await res.json();
        setSecret(data);
      } else {
        const err = await res.json();
        setError(err.message || "Fehler bei der Erstellung");
      }
    } catch (err) {
      setError("Netzwerkfehler");
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>Benutzer erstellen</h2>
        <form onSubmit={handleSubmit} className="create-form">
          <input
            type="text"
            placeholder="Benutzername"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Passwort"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <div className="modal-actions">
            <button type="submit">Erstellen</button>
            <button type="button" onClick={onClose}>Schließen</button>
          </div>
        </form>

        {error && <p className="error">{error}</p>}

        {secret && (
          <div className="secret-container">
            <p><strong>Secret:</strong> {secret.secret}</p>
            <p><strong>QR-Code:</strong></p>
            <img src={`https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(secret.otpauth_url)}&size=200x200`} alt="QR Code" />
          </div>
        )}
      </div>
    </div>
  );
}
