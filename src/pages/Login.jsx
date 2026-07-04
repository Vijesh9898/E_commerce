import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FiMail, FiLock, FiUser, FiInfo, FiArrowRight } from "react-icons/fi";
import "./Login.css";

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login, signUp } = useAuth();
  const navigate = useNavigate();

  const handleToggle = () => {
    setIsRegister((prev) => !prev);
    setError("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setDisplayName("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (isRegister) {
      if (!displayName.trim()) {
        return setError("Please provide your name.");
      }
      if (password !== confirmPassword) {
        return setError("Passwords do not match.");
      }
      if (password.length < 6) {
        return setError("Password must be at least 6 characters.");
      }
    }

    try {
      setLoading(true);
      if (isRegister) {
        await signUp(email, password, displayName);
      } else {
        await login(email, password);
      }
      navigate("/"); // Navigate to catalog
    } catch (err) {
      console.error(err);
      if (err.code === "auth/user-not-found" || err.code === "auth/wrong-password") {
        setError("Invalid email or password.");
      } else if (err.code === "auth/email-already-in-use") {
        setError("This email is already in use.");
      } else {
        setError("Authentication failed. Please check your credentials.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page-container container">
      <div className="login-box glass-panel animate-fade-in">
        <div className="login-header">
          <span className="logo-symbol">▲</span>
          <h2>{isRegister ? "Create an Account" : "Welcome Back"}</h2>
          <p>{isRegister ? "Join Nebula Store to place orders" : "Sign in to access your dashboard"}</p>
        </div>

        {error && (
          <div className="login-error-alert">
            <FiInfo size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          {isRegister && (
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div className="input-with-icon">
                <FiUser className="input-icon" />
                <input
                  type="text"
                  placeholder="John Doe"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  required
                  className="form-input"
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div className="input-with-icon">
              <FiMail className="input-icon" />
              <input
                type="email"
                placeholder="your.email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="input-with-icon">
              <FiLock className="input-icon" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="form-input"
              />
            </div>
          </div>

          {isRegister && (
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <div className="input-with-icon">
                <FiLock className="input-icon" />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="form-input"
                />
              </div>
            </div>
          )}

          <button type="submit" disabled={loading} className="btn btn-primary login-btn">
            {loading ? "Authenticating..." : isRegister ? "Sign Up" : "Sign In"}
            {!loading && <FiArrowRight size={16} />}
          </button>
        </form>

        <div className="login-footer">
          <span>{isRegister ? "Already have an account?" : "New to Nebula Store?"}</span>
          <button onClick={handleToggle} className="toggle-auth-btn">
            {isRegister ? "Sign In" : "Create Account"}
          </button>
        </div>
      </div>
    </div>
  );
}
