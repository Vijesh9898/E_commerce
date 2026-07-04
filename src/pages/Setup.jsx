import React, { useState } from "react";
import { Link } from "react-router-dom";
import { seedAdminUser } from "../firebase/config";
import { FiShield, FiCheck, FiAlertCircle, FiLogIn, FiRefreshCw } from "react-icons/fi";
import "./Setup.css";

export default function Setup() {
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [message, setMessage] = useState("");

  const handleSetup = async () => {
    setStatus("loading");
    setMessage("");
    const result = await seedAdminUser();
    if (result.success) {
      setStatus("success");
      setMessage(result.message || "Admin account created successfully!");
    } else {
      setStatus("error");
      setMessage(result.error || "Failed to create admin account.");
    }
  };

  return (
    <div className="setup-page-container">
      <div className="setup-card glass-panel animate-fade-in">
        {/* Icon */}
        <div className="setup-icon-wrap">
          <FiShield size={40} />
        </div>

        <h1>Admin Setup</h1>
        <p className="setup-desc">
          Click the button below to create the admin account for this store.
          This only needs to be done once.
        </p>

        {/* Credentials box */}
        <div className="setup-creds-box">
          <div className="cred-row">
            <span className="cred-label">📧 Email</span>
            <code className="cred-value">vijesh@gmail.com</code>
          </div>
          <div className="cred-row">
            <span className="cred-label">🔑 Password</span>
            <code className="cred-value">123456</code>
          </div>
          <p className="cred-note">
            ⚠️ Firebase requires a minimum 6-character password. Use <strong>123456</strong> to sign in.
          </p>
        </div>

        {/* Status messages */}
        {status === "success" && (
          <div className="setup-alert success">
            <FiCheck size={18} />
            <div>
              <strong>Account Ready!</strong>
              <p>{message}</p>
            </div>
          </div>
        )}
        {status === "error" && (
          <div className="setup-alert error">
            <FiAlertCircle size={18} />
            <div>
              <strong>Error</strong>
              <p>{message}</p>
            </div>
          </div>
        )}

        {/* Action buttons */}
        <div className="setup-actions">
          {status !== "success" && (
            <button
              className="btn btn-primary setup-btn"
              onClick={handleSetup}
              disabled={status === "loading"}
            >
              {status === "loading"
                ? <><FiRefreshCw size={16} className="spin-anim" /> Creating Admin…</>
                : <><FiShield size={16} /> Create Admin Account</>}
            </button>
          )}
          <Link to="/login" className="btn btn-secondary setup-btn">
            <FiLogIn size={16} />
            {status === "success" ? "Go to Login →" : "Already have account? Sign In"}
          </Link>
        </div>
      </div>
    </div>
  );
}
