import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { data, useNavigate } from "react-router-dom";
import { getUsers, createUser, deleteUser, changePassword, generateSecret } from "../../api/admin";
import { useRequireAuth } from "../../api/auth";

import PopUp from "../../components/popup/PopUp";
import LoadingOverlay from "../../components/loading/LoadingOverlay";
import TokenCountdown from "../../components/TokenCountdown";
import Logout from "../../components/logout/LogoutButton";

import "./Admin.css";

export default function Admin() {
  const [showCreatePopup, setShowCreatePopup] = useState(false);
  const [showDeletePopup, setShowDeletePopup] = useState(false);
  const [showChangePasswordPopup, setShowChangePasswordPopup] = useState(false);
  const [showSecretPopup, setShowSecretPopup] = useState(false);

  const [selectedUser, setSelectedUser] = useState(null);

  // Für Create User
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [secret, setSecret] = useState(null);
  const [popUpMessage, setPopUpMessage] = useState("");

  // Für Change Password
  const [newPassword, setNewPassword] = useState("");
  const [changePasswordMessage, setChangePasswordMessage] = useState("");

  // Für Delete User
  const [deleteMessage, setDeleteMessage] = useState("");

  // Für Secret Popup
  const [secretData, setSecretData] = useState(null);
  const [secretMessage, setSecretMessage] = useState("");

  const navigate = useNavigate();
  const auth = useRequireAuth();

  const users = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => getUsers(),
    retry: false,
    onError: () => {
      navigate("/home");
    },
  });

  const createMutation = useMutation({
    mutationFn: createUser,
    onSuccess: (data) => {
      setPopUpMessage("Successfully created user!");
      setSecret(data);
      users.refetch();
      setUsername("");
      setPassword("");
    },
    onError: (error) => {
      setPopUpMessage(`Error: ${error.message}`);
      setSecret(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      setDeleteMessage("User deleted.");
      users.refetch();
    },
    onError: (error) => {
      setDeleteMessage(`Error: ${error.message}`);
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: changePassword,
    onSuccess: () => {
      setChangePasswordMessage("Successfully changed password.");
    },
    onError: (error) => {
      setChangePasswordMessage(`Error: ${error.message}`);
    },
  });

  const generateSecretMutation = useMutation({
    mutationFn: generateSecret,
    onSuccess: (data) => {
      setSecretData(data);
      setSecretMessage("New secret generated.");
      users.refetch();
    },
    onError: (error) => {
      setSecretMessage(`Error: ${error.message}`);
    },
  });

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate({ username, password });
  };

  const closeCreatePopup = () => {
    setShowCreatePopup(false);
    setPopUpMessage("");
    setSecret(null);
  };

  // Handler Delete
  const openDeletePopup = (user) => {
    setSelectedUser(user);
    setDeleteMessage("");
    setShowDeletePopup(true);
  };
  const handleDeleteConfirm = () => {
    if (!selectedUser) return;
    deleteMutation.mutate({ username: selectedUser.username });
  };
  const closeDeletePopup = () => {
    setShowDeletePopup(false);
    setDeleteMessage("");
    setSelectedUser(null);
  };

  // Handler Change Password
  const openChangePasswordPopup = (user) => {
    setSelectedUser(user);
    setNewPassword("");
    setChangePasswordMessage("");
    setShowChangePasswordPopup(true);
  };
  const handleChangePasswordSubmit = (e) => {
    e.preventDefault();
    if (!selectedUser) return;
    changePasswordMutation.mutate({ username: selectedUser.username, password: newPassword });
  };
  const closeChangePasswordPopup = () => {
    setShowChangePasswordPopup(false);
    setChangePasswordMessage("");
    setSelectedUser(null);
  };

  // Handler Generate Secret
  const openSecretPopup = (user) => {
    setSelectedUser(user);
    setSecretData(null);
    setSecretMessage("");
    generateSecretMutation.mutate({ username: user.username });
    setShowSecretPopup(true);
  };
  const closeSecretPopup = () => {
    setShowSecretPopup(false);
    setSecretMessage("");
    setSecretData(null);
    setSelectedUser(null);
  };

  const loading =
    auth.isLoading ||
    users.isLoading ||
    createMutation.isLoading ||
    deleteMutation.isLoading ||
    changePasswordMutation.isLoading ||
    generateSecretMutation.isLoading;

  return (
    <>
      <LoadingOverlay isLoading={loading} />
      <div className="admin-page">
        <header className="admin-header">
          <h1>Admin-Bereich</h1>
          <div className="controls">
            <button className="create-button" onClick={() => setShowCreatePopup(true)}>
              +
            </button>
            <div className="logout-wrapper">
              <TokenCountdown expiration={auth.data?.exp} />
              <Logout />
            </div>
          </div>
        </header>

        {users.data && (
          <table className="user-table">
            <thead>
              <tr>
                <th>Username</th>
                <th>Logins</th>
                <th>Rolle</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.data?.map((user) => (
                <tr key={user.username}>
                  <td>{user.username}</td>
                  <td>{user.logins}</td>
                  <td>{user.role}</td>
                  <td className="icon-buttons">
                    <span title="Delete user" onClick={() => openDeletePopup(user)} style={{ cursor: "pointer" }}>
                      🗑️
                    </span>
                    <span
                      title="Change password"
                      onClick={() => openChangePasswordPopup(user)}
                      style={{ cursor: "pointer" }}
                    >
                      🔒
                    </span>
                    <span title="Generate new secret" onClick={() => openSecretPopup(user)} style={{ cursor: "pointer" }}>
                      🔑
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <PopUp isVisible={showCreatePopup}>
          <div className="create-wrapper">
            <button
              type="button"
              className="createuser-close-button"
              onClick={closeCreatePopup}
              aria-label="Close menu"
            >
              &times;
            </button>
            <h1>Create user</h1>
            {!secret ? (
              <form onSubmit={handleCreateSubmit} className="create-form">
                <input
                  type="text"
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <div className="modal-actions">
                  <button type="submit" disabled={createMutation.isLoading}>
                    {createMutation.isLoading ? "Creating..." : "Create"}
                  </button>
                </div>
                <p className="message">{popUpMessage}</p>
              </form>
            ) : (
              <div className="qr-container">
                <p>{popUpMessage}</p>
                <p>Scan the QR-Code with your Authenticator:</p>
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(
                    secret.otpauth_url
                  )}&size=200x200`}
                  alt="QR Code"
                />
                <p>
                  Secret: <code>{secret.secret}</code>
                </p>
              </div>
            )}
          </div>
        </PopUp>

        {/* Delete User Popup */}
        <PopUp isVisible={showDeletePopup}>
          <div className="create-wrapper">
            <button
              type="button"
              className="createuser-close-button"
              onClick={closeDeletePopup}
              aria-label="Close menu"
            >
              &times;
            </button>
            <h2>Delete user</h2>
            <p>
              Are you sure you want to delete the user <b>{selectedUser?.username}</b>?
            </p>
            <div className="modal-actions">
              <button onClick={handleDeleteConfirm} disabled={deleteMutation.isLoading}>
                {deleteMutation.isLoading ? "Deleting..." : "Delete"}
              </button>
            </div>
            <p className="message">{deleteMessage}</p>
          </div>
        </PopUp>

        {/* Change Password Popup */}
        <PopUp isVisible={showChangePasswordPopup}>
          <div className="create-wrapper">
            <button
              type="button"
              className="createuser-close-button"
              onClick={closeChangePasswordPopup}
              aria-label="Close menu"
            >
              &times;
            </button>
            <h2>Changing password for {selectedUser?.username}</h2>
            <form onSubmit={handleChangePasswordSubmit} className="create-form">
              <input
                type="password"
                placeholder="New Password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <div className="modal-actions">
                <button type="submit" disabled={changePasswordMutation.isLoading}>
                  {changePasswordMutation.isLoading ? "Changing..." : "Change"}
                </button>
              </div>
            </form>
            <p className="message">{changePasswordMessage}</p>
          </div>
        </PopUp>

        {/* Secret Popup */}
        <PopUp isVisible={showSecretPopup}>
          <div className="create-wrapper">
            <button
              type="button"
              className="createuser-close-button"
              onClick={closeSecretPopup}
              aria-label="Close menu"
            >
              &times;
            </button>
            <h2>Secret for {selectedUser?.username}</h2>
            {generateSecretMutation.isLoading && <p>Loading Secret...</p>}
            {secretMessage && <p>{secretMessage}</p>}
            {secretData && (
              <>
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(
                    secretData.otpauth_url
                  )}&size=200x200`}
                  alt="QR Code"
                />
                <p>
                  Secret: <code>{secretData.secret}</code>
                </p>
              </>
            )}
          </div>
        </PopUp>
      </div>
    </>
  );
}
