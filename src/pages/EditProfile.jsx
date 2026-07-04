import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { updateProfile } from "firebase/auth";
import { doc, updateDoc } from "firebase/firestore";
import { db, auth } from "../firebase/config";
import { FiUser, FiMail, FiCheck, FiArrowLeft, FiCamera, FiEdit2 } from "react-icons/fi";
import "./EditProfile.css";

export default function EditProfile() {
  const { currentUser, setCurrentUser } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [displayName, setDisplayName] = useState(currentUser?.displayName || "");
  const [email] = useState(currentUser?.email || ""); // Email is read-only for safety
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!displayName.trim()) {
      return toast.error("Display name cannot be empty.");
    }

    setLoading(true);
    try {
      // 1. Update Firebase Auth Profile
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, {
          displayName: displayName
        });
      }

      // 2. Update Firestore user document
      const userRef = doc(db, "users", currentUser.uid);
      await updateDoc(userRef, {
        displayName: displayName
      });

      // 3. Update AuthContext state
      setCurrentUser((prev) => ({
        ...prev,
        displayName: displayName
      }));

      toast.success("Profile updated successfully!");
      setTimeout(() => navigate("/dashboard"), 1200);
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="edit-profile-container container animate-fade-in">
      <Link to="/dashboard" className="back-link">
        <FiArrowLeft size={16} />
        <span>Back to Account</span>
      </Link>

      <div className="edit-profile-card glass-panel">
        <div className="edit-profile-header">
          <h2>Edit My Profile</h2>
          <p>Keep your account details up to date.</p>
        </div>

        <form onSubmit={handleSubmit} className="edit-profile-form">
          {/* Avatar Section */}
          <div className="avatar-edit-sec">
            <div className="avatar-preview">
              {displayName ? displayName.charAt(0).toUpperCase() : "U"}
            </div>
            <div className="avatar-edit-overlay" title="Premium avatar customization coming soon">
              <FiCamera size={14} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Full Name</label>
            <div className="input-with-icon">
              <FiUser className="input-icon" />
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. John Doe"
                required
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email Address (Read-Only)</label>
            <div className="input-with-icon disabled">
              <FiMail className="input-icon" />
              <input
                type="email"
                value={email}
                disabled
                className="form-input"
              />
            </div>
            <span className="input-hint">For security reasons, email modifications must go through support.</span>
          </div>

          <div className="edit-profile-actions">
            <button type="submit" disabled={loading} className="btn btn-primary save-profile-btn">
              {loading ? (
                <span className="btn-loading-content">
                  <span className="btn-spinner" /> Saving Changes…
                </span>
              ) : (
                <><FiCheck size={16} /> Save Changes</>
              )}
            </button>
            <Link to="/dashboard" className="btn btn-secondary cancel-profile-btn">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
