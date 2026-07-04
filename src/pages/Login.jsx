import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FiMail, FiLock, FiUser, FiInfo, FiArrowRight, FiCheckCircle } from "react-icons/fi";
import "./Login.css";

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);
  const [successName, setSuccessName] = useState("");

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
      if (!displayName.trim()) return setError("Please provide your name.");
      if (password !== confirmPassword) return setError("Passwords do not match.");
      if (password.length < 6) return setError("Password must be at least 6 characters.");
    }

    try {
      setLoading(true);
      if (isRegister) {
        await signUp(email, password, displayName);
        setSuccessName(displayName);
      } else {
        const cred = await login(email, password);
        setSuccessName(cred?.user?.displayName || email.split("@")[0]);
      }
      // Show success screen for 1.8s then navigate
      setLoginSuccess(true);
      setTimeout(() => navigate("/"), 1800);
    } catch (err) {
      console.error(err);
      if (err.code === "auth/user-not-found" || err.code === "auth/wrong-password" || err.code === "auth/invalid-credential") {
        setError("Invalid email or password. Please try again.");
      } else if (err.code === "auth/email-already-in-use") {
        setError("This email is already registered. Please sign in.");
      } else if (err.code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else {
        setError("Authentication failed. Please check your credentials.");
      }
    } finally {
      setLoading(false);
    }
  };

  /* ── Login Success Screen ─────────────────────────────────── */
  if (loginSuccess) {
    return (
      <div className="login-page-container container">
        <div className="login-success-screen glass-panel">
          {/* Animated checkmark */}
          <div className="success-ring-wrap">
            <svg className="success-ring-svg" viewBox="0 0 120 120">
              <circle className="ring-track" cx="60" cy="60" r="52" />
              <circle className="ring-fill"  cx="60" cy="60" r="52" />
              <polyline className="check-mark" points="36,62 52,78 84,44" />
            </svg>
            {/* Burst particles */}
            {[...Array(8)].map((_, i) => (
              <div key={i} className="burst-particle" style={{ "--i": i }} />
            ))}
          </div>

          <h2 className="success-title">
            Welcome{successName ? `, ${successName.split(" ")[0]}` : ""}!
          </h2>
          <p className="success-sub">
            {isRegister ? "Account created. Taking you to the store…" : "Signed in successfully. Taking you to the store…"}
          </p>
          <div className="success-dots">
            <span /><span /><span />
          </div>
        </div>
      </div>
    );
  }

  /* ── Login / Register Form ─────────────────────────────────── */
  return (
    <div className="login-page-container container">
      <div className="login-box glass-panel animate-fade-in">
        <div className="login-header">
          <span className="logo-symbol">▲</span>
          <h2>{isRegister ? "Create an Account" : "Welcome Back"}</h2>
          <p>{isRegister ? "Join Nebula Store to start shopping" : "Sign in to access your account"}</p>
        </div>

        {error && (
          <div className="login-error-alert shake-anim">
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
                <input type="text" placeholder="Vijesh Kumar"
                  value={displayName} onChange={(e) => setDisplayName(e.target.value)}
                  required className="form-input" />
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div className="input-with-icon">
              <FiMail className="input-icon" />
              <input type="email" placeholder="vijesh@gmail.com"
                value={email} onChange={(e) => setEmail(e.target.value)}
                required className="form-input" />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="input-with-icon">
              <FiLock className="input-icon" />
              <input type="password" placeholder="••••••••"
                value={password} onChange={(e) => setPassword(e.target.value)}
                required className="form-input" />
            </div>
          </div>

          {isRegister && (
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <div className="input-with-icon">
                <FiLock className="input-icon" />
                <input type="password" placeholder="••••••••"
                  value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                  required className="form-input" />
              </div>
            </div>
          )}

          <button type="submit" disabled={loading} className="btn btn-primary login-btn">
            {loading ? (
              <span className="btn-loading-content">
                <span className="btn-spinner" />
                {isRegister ? "Creating Account…" : "Signing In…"}
              </span>
            ) : (
              <>{isRegister ? "Create Account" : "Sign In"} <FiArrowRight size={16} /></>
            )}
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
