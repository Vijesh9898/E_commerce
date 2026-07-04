import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { db } from "../firebase/config";
import { collection, query, where, getDocs } from "firebase/firestore";
import { FiShoppingBag, FiUser, FiMail, FiCalendar, FiPackage, FiInfo } from "react-icons/fi";
import "./Dashboard.css";

export default function Dashboard() {
  const { currentUser } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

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

        // Sort by date descending in JavaScript to avoid requiring Firestore composite indexes
        ordersList.sort((a, b) => b.createdAt.seconds - a.createdAt.seconds);
        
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

  return (
    <div className="dashboard-container container animate-fade-in">
      <h1 className="dashboard-page-title">My Account</h1>

      <div className="dashboard-layout">
        {/* Left Column: Profile Card */}
        <aside className="profile-details-column">
          <div className="profile-card glass-panel">
            <div className="avatar-placeholder">
              {currentUser.displayName ? currentUser.displayName.charAt(0).toUpperCase() : "U"}
            </div>
            <h2>{currentUser.displayName}</h2>
            <span className="profile-role-badge">{currentUser.role || "Customer"}</span>
            
            <div className="profile-meta-rows">
              <div className="meta-row">
                <FiMail size={16} />
                <span>{currentUser.email}</span>
              </div>
              <div className="meta-row">
                <FiUser size={16} />
                <span>ID: {currentUser.uid.slice(0, 8)}...</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Right Column: Order History list */}
        <main className="order-history-column">
          <div className="orders-header-row">
            <FiShoppingBag size={20} />
            <h2>Order History</h2>
          </div>

          {loading ? (
            <div className="orders-loading">
              <div className="dashboard-spinner"></div>
              <p>Loading your past transactions...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="no-orders-box glass-panel">
              <FiPackage size={40} className="no-orders-icon" />
              <h3>No Orders Found</h3>
              <p>You haven't placed any orders yet. Visit the catalog to find items.</p>
              <a href="/" className="btn btn-primary">Start Browsing</a>
            </div>
          ) : (
            <div className="orders-list">
              {orders.map((order) => (
                <div key={order.id} className="order-card glass-panel">
                  <div className="order-card-header">
                    <div className="header-meta">
                      <span className="order-ref">Order Ref: <strong>{order.id}</strong></span>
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
                          <span className="order-item-qty">Qty: {item.quantity} × ${item.price.toFixed(2)}</span>
                        </div>
                        <span className="order-item-total">${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="order-card-footer">
                    <div className="shipping-address-summary">
                      <strong>Shipping Address:</strong> {order.shippingAddress.address}, {order.shippingAddress.city}, {order.shippingAddress.country}
                    </div>
                    <div className="order-grand-total">
                      Total: <span>${order.totalAmount.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
