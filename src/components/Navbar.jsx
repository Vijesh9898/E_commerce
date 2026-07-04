import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { FiShoppingBag, FiUser, FiLogOut, FiSettings, FiGrid, FiHeart } from "react-icons/fi";
import "./Navbar.css";

export default function Navbar() {
  const { currentUser, logout } = useAuth();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Failed to log out:", error);
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar-container">
      <div className="container navbar-inner">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">▲</span>
          <span className="logo-text">NEBULA<span className="accent">STORE</span></span>
        </Link>

        {/* Nav links */}
        <div className="navbar-links">
          <Link to="/" className={`nav-link ${isActive("/") ? "active" : ""}`}>
            <FiGrid size={18} />
            <span>Catalog</span>
          </Link>

          {currentUser && currentUser.role === "admin" && (
            <Link to="/admin" className={`nav-link admin-link ${isActive("/admin") ? "active" : ""}`}>
              <FiSettings size={18} />
              <span>Admin Panel</span>
            </Link>
          )}
        </div>

        {/* Actions */}
        <div className="navbar-actions">
          {/* Wishlist button */}
          <Link to="/wishlist" className={`nav-cart-btn wishlist-nav-btn ${isActive("/wishlist") ? "active" : ""}`} title="Wishlist">
            <FiHeart size={20} />
            {wishlistCount > 0 && <span className="cart-badge wishlist-badge">{wishlistCount}</span>}
          </Link>

          {/* Cart button */}
          <Link to="/cart" className={`nav-cart-btn ${isActive("/cart") ? "active" : ""}`} title="Cart">
            <FiShoppingBag size={20} />
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </Link>

          {/* User section */}
          {currentUser ? (
            <div className="user-profile-menu">
              <Link to="/dashboard" className="user-info">
                <FiUser size={18} />
                <span className="username">{currentUser.displayName || "My Profile"}</span>
              </Link>
              <button onClick={handleLogout} className="logout-btn" title="Sign Out">
                <FiLogOut size={18} />
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary login-nav-btn">
              <FiUser size={16} />
              <span>Sign In</span>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
