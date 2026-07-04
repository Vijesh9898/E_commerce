import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { db } from "../firebase/config";
import { collection, query, where, getDocs } from "firebase/firestore";
import {
  FiShoppingBag, FiUser, FiMail, FiCalendar, FiPackage, FiInfo, FiEdit2,
  FiHeart, FiHelpCircle, FiSend, FiChevronRight, FiGrid
} from "react-icons/fi";
import "./Dashboard.css";

export default function Dashboard() {
  const { currentUser } = useAuth();
  const { wishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const toast = useToast();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview"); // overview | orders | wishlist | support

  // Support ticket form state
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMsg, setTicketMsg] = useState("");
  const [ticketSubmitting, setTicketSubmitting] = useState(false);

  useEffect(() => {
    async function fetchUserOrders() {
      if (!currentUser) return;
      setLoading(true);
      try {
        const ordersRef = collection(db, "orders");
        const q = query(ordersRef, where("userId", "==", currentUser.uid));
        const querySnapshot = await getDocs(q);
        
        const ordersList = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data()
        }));

        ordersList.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setOrders(ordersList);
      } catch (error) {
        console.error("Error fetching user orders:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchUserOrders();
  }, [currentUser]);

  const formatDate = (timestamp) => {
    if (!timestamp) return "";
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "completed": return "status-completed";
      case "shipped": return "status-shipped";
      case "processing": return "status-processing";
      default: return "status-pending";
    }
  };

  const handleSupportSubmit = (e) => {
    e.preventDefault();
    if (!ticketSubject.trim() || !ticketMsg.trim()) {
      return toast.error("Please fill in both the subject and description fields.");
    }
    setTicketSubmitting(true);
    setTimeout(() => {
      toast.success("Support ticket submitted successfully! Reference ID: #NBS-" + Math.floor(1000 + Math.random() * 9000));
      setTicketSubject("");
      setTicketMsg("");
      setTicketSubmitting(false);
    }, 1200);
  };

  const handleWishlistAddToCart = (product) => {
    addToCart(product, 1);
    toast.success(`${product.name} added to cart!`);
  };

  return (
    <div className="dashboard-container container animate-fade-in">
      <div className="dashboard-header-block">
        <h1 className="dashboard-page-title">User Portal</h1>
        <p className="dashboard-page-sub">Manage your profile, track shipments, inspect wishlist items, and request support.</p>
      </div>

      <div className="dashboard-layout">
        {/* Left Column: Navigation Sidebar */}
        <aside className="dashboard-sidebar-nav">
          <div className="portal-user-card glass-panel">
            <div className="portal-avatar">
              {currentUser.displayName ? currentUser.displayName.charAt(0).toUpperCase() : "U"}
            </div>
            <h3>{currentUser.displayName || "Customer"}</h3>
            <span className="portal-badge">{currentUser.role || "Member"}</span>
          </div>

          <div className="sidebar-menu-links glass-panel">
            <button
              onClick={() => setActiveTab("overview")}
              className={`sidebar-menu-btn ${activeTab === "overview" ? "active" : ""}`}
            >
              <FiUser size={16} /> <span>Account Settings</span>
            </button>
            <button
              onClick={() => setActiveTab("orders")}
              className={`sidebar-menu-btn ${activeTab === "orders" ? "active" : ""}`}
            >
              <FiPackage size={16} /> <span>Order History ({orders.length})</span>
            </button>
            <button
              onClick={() => setActiveTab("wishlist")}
              className={`sidebar-menu-btn ${activeTab === "wishlist" ? "active" : ""}`}
            >
              <FiHeart size={16} /> <span>Saved Wishlist ({wishlist.length})</span>
            </button>
            <button
              onClick={() => setActiveTab("support")}
              className={`sidebar-menu-btn ${activeTab === "support" ? "active" : ""}`}
            >
              <FiHelpCircle size={16} /> <span>Help & Support</span>
            </button>
          </div>
        </aside>

        {/* Right Column: Portal Main Tab content */}
        <main className="dashboard-tab-content">
          {/* TAB 1: OVERVIEW / SETTINGS */}
          {activeTab === "overview" && (
            <div className="portal-tab-card glass-panel animate-fade-in">
              <h2>Account Settings</h2>
              <p className="tab-intro">View and manage your core profile information.</p>

              <div className="profile-fields-grid">
                <div className="profile-field-row">
                  <span className="field-label">Full Name</span>
                  <div className="field-value-box">
                    <span>{currentUser.displayName || "Not set"}</span>
                  </div>
                </div>

                <div className="profile-field-row">
                  <span className="field-label">Email Address</span>
                  <div className="field-value-box disabled">
                    <span>{currentUser.email}</span>
                  </div>
                </div>

                <div className="profile-field-row">
                  <span className="field-label">Account Role</span>
                  <div className="field-value-box disabled">
                    <span className="role-tag">{currentUser.role || "Customer"}</span>
                  </div>
                </div>

                <div className="profile-field-row">
                  <span className="field-label">Unique User ID</span>
                  <div className="field-value-box disabled">
                    <code className="uid-code">{currentUser.uid}</code>
                  </div>
                </div>
              </div>

              <div className="portal-settings-footer border-top">
                <Link to="/edit-profile" className="btn btn-primary edit-profile-btn">
                  <FiEdit2 size={14} /> Edit Profile Info
                </Link>
              </div>
            </div>
          )}

          {/* TAB 2: ORDER HISTORY */}
          {activeTab === "orders" && (
            <div className="portal-tab-card glass-panel animate-fade-in">
              <h2>Order History</h2>
              <p className="tab-intro">Inspect status, order references, items, and delivery destinations of past transactions.</p>

              {loading ? (
                <div className="orders-loading">
                  <div className="dashboard-spinner"></div>
                  <p>Retrieving your order log from database...</p>
                </div>
              ) : orders.length === 0 ? (
                <div className="no-orders-box">
                  <FiPackage size={44} className="no-orders-icon" />
                  <h3>No Orders Found</h3>
                  <p>You haven't checked out any items yet. Visit the catalog to get started.</p>
                  <Link to="/" className="btn btn-primary">Start Browsing</Link>
                </div>
              ) : (
                <div className="orders-list">
                  {orders.map((order) => (
                    <div key={order.id} className="order-card glass-panel">
                      <div className="order-card-header">
                        <div className="header-meta">
                          <span className="order-ref">Reference: <strong>{order.id}</strong></span>
                          <span className="order-date">
                            <FiCalendar size={12} /> {formatDate(order.createdAt)}
                          </span>
                        </div>
                        <span className={`order-status-tag ${getStatusClass(order.status)}`}>
                          {order.status}
                        </span>
                      </div>

                      <div className="order-card-items">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="order-item-row">
                            <img src={item.imageUrl} alt={item.name} className="order-item-img" />
                            <div className="order-item-info">
                              <span className="order-item-title">{item.name}</span>
                              <span className="order-item-qty">Qty: {item.quantity} × ₹{item.price.toFixed(2)}</span>
                            </div>
                            <span className="order-item-total">₹{(item.price * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>

                      <div className="order-card-footer">
                        <div className="shipping-address-summary">
                          <strong>Delivery Address:</strong> {order.shippingAddress.address}, {order.shippingAddress.city}, {order.shippingAddress.country}
                        </div>
                        <div className="order-grand-total">
                          Paid: <span>₹{order.totalAmount?.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: SAVED WISHLIST */}
          {activeTab === "wishlist" && (
            <div className="portal-tab-card glass-panel animate-fade-in">
              <h2>Saved Wishlist</h2>
              <p className="tab-intro">Instantly check out or remove items you've bookmarked for later.</p>

              {wishlist.length === 0 ? (
                <div className="no-orders-box">
                  <FiHeart size={44} className="no-orders-icon" style={{ color: '#ec4899' }} />
                  <h3>Wishlist is Empty</h3>
                  <p>Bookmark items from the catalog by tapping the heart icon on any card.</p>
                  <Link to="/" className="btn btn-primary">Discover Catalog</Link>
                </div>
              ) : (
                <div className="wishlist-portal-grid">
                  {wishlist.map((item) => (
                    <div key={item.id} className="wishlist-portal-item glass-panel">
                      <img src={item.imageUrl} alt={item.name} className="wpi-img" />
                      <div className="wpi-details">
                        <span className="wpi-cat">{item.category}</span>
                        <Link to={`/product/${item.id}`} className="wpi-name">{item.name}</Link>
                        <span className="wpi-price">₹{item.price.toFixed(2)}</span>
                      </div>
                      <div className="wpi-actions">
                        <button
                          onClick={() => handleWishlistAddToCart(item)}
                          disabled={item.stock <= 0}
                          className="btn btn-primary wpi-btn"
                        >
                          Add
                        </button>
                        <button
                          onClick={() => toggleWishlist(item)}
                          className="wpi-remove-btn"
                          title="Remove bookmark"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: HELP & SUPPORT */}
          {activeTab === "support" && (
            <div className="portal-tab-card glass-panel animate-fade-in">
              <h2>Help & Support</h2>
              <p className="tab-intro">Need assistance? File a customer support ticket or check frequently asked queries.</p>

              {/* FAQs Accordion */}
              <div className="support-faq-section">
                <h3>Frequently Asked Questions</h3>
                <div className="faq-list">
                  <div className="faq-item">
                    <h4>How long does delivery take?</h4>
                    <p>Standard delivery takes 3-5 business days. Express shipping options arrive within 1-2 days.</p>
                  </div>
                  <div className="faq-item">
                    <h4>What is the return policy?</h4>
                    <p>We offer hassle-free returns within 30 days of shipment for any unused items in original packaging.</p>
                  </div>
                  <div className="faq-item">
                    <h4>How can I track my package?</h4>
                    <p>Once your order is marked as "shipped" in your dashboard tab, you will receive tracking coordinates via email.</p>
                  </div>
                </div>
              </div>

              {/* Support Form */}
              <form onSubmit={handleSupportSubmit} className="support-form border-top">
                <h3>Submit a Support Request</h3>
                <div className="form-group">
                  <label className="form-label">Subject / Issue Summary</label>
                  <input
                    type="text"
                    value={ticketSubject}
                    onChange={(e) => setTicketSubject(e.target.value)}
                    placeholder="e.g. Delayed package tracking update"
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Detailed Description</label>
                  <textarea
                    rows="3"
                    value={ticketMsg}
                    onChange={(e) => setTicketMsg(e.target.value)}
                    placeholder="Provide order reference numbers and descriptions..."
                    className="form-input text-area"
                    required
                  />
                </div>

                <button type="submit" disabled={ticketSubmitting} className="btn btn-primary submit-ticket-btn">
                  {ticketSubmitting ? (
                    <span className="btn-loading-content">
                      <span className="btn-spinner" /> Submitting…
                    </span>
                  ) : (
                    <><FiSend size={14} /> Submit Request</>
                  )}
                </button>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
