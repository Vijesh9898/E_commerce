import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { db } from "../firebase/config";
import { collection, doc, writeBatch, increment } from "firebase/firestore";
import { FiCheckCircle, FiArrowLeft, FiCreditCard, FiLock, FiInfo } from "react-icons/fi";
import "./Checkout.css";

export default function Checkout() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  // Shipping Form State
  const [fullName, setFullName] = useState(currentUser?.displayName || "");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [zip, setZip] = useState("");
  const [country, setCountry] = useState("");

  // Payment Form State (Mocked)
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  // Checkout Status
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [error, setError] = useState("");

  const shippingCost = cartTotal > 150 ? 0 : 15;
  const tax = cartTotal * 0.08;
  const grandTotal = cartTotal + shippingCost + tax;

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError("");

    if (cartItems.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    setLoading(true);

    try {
      const batch = writeBatch(db);
      const ordersRef = collection(db, "orders");
      const newOrderDoc = doc(ordersRef);

      const orderData = {
        userId: currentUser.uid,
        userEmail: currentUser.email,
        userName: fullName,
        items: cartItems.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          imageUrl: item.imageUrl
        })),
        totalAmount: grandTotal,
        shippingAddress: {
          fullName,
          address,
          city,
          zip,
          country
        },
        status: "processing",
        createdAt: new Date()
      };

      // 1. Write the order
      batch.set(newOrderDoc, orderData);

      // 2. Decrement stock levels for each product bought
      cartItems.forEach((item) => {
        const productRef = doc(db, "products", item.id);
        batch.update(productRef, {
          stock: increment(-item.quantity)
        });
      });

      // Commit the batch
      await batch.commit();

      // Clear the local cart state
      clearCart();
      setOrderId(newOrderDoc.id);
    } catch (err) {
      console.error("Order processing error:", err);
      setError("An error occurred while placing the order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (orderId) {
    const CONFETTI_COLORS = ["#7c3aed","#0891b2","#059669","#d97706","#ec4899","#4f46e5","#10b981","#f59e0b"];
    return (
      <div className="checkout-success-container container">
        {/* Confetti layer */}
        <div className="confetti-layer" aria-hidden="true">
          {[...Array(28)].map((_, i) => (
            <div
              key={i}
              className="confetti-piece"
              style={{
                "--x": `${Math.random() * 100}%`,
                "--delay": `${(Math.random() * 0.8).toFixed(2)}s`,
                "--dur": `${(0.9 + Math.random() * 0.7).toFixed(2)}s`,
                "--color": CONFETTI_COLORS[i % CONFETTI_COLORS.length],
                "--rot": `${Math.floor(Math.random() * 360)}deg`,
              }}
            />
          ))}
        </div>

        <div className="booking-success-card glass-panel">
          {/* Animated checkmark ring */}
          <div className="booking-ring-wrap">
            <svg className="booking-ring-svg" viewBox="0 0 130 130">
              <circle className="b-ring-track" cx="65" cy="65" r="56" />
              <circle className="b-ring-fill"  cx="65" cy="65" r="56" />
              <polyline className="b-check" points="40,68 56,84 90,48" />
            </svg>
            {[...Array(10)].map((_, i) => (
              <div key={i} className="b-burst" style={{ "--i": i, "--c": CONFETTI_COLORS[i % CONFETTI_COLORS.length] }} />
            ))}
          </div>

          {/* Heading */}
          <div className="booking-text-block">
            <h1 className="booking-title">Booking Confirmed! 🎉</h1>
            <p className="booking-subtitle">
              Your order has been placed successfully. We'll process it right away.
            </p>
          </div>

          {/* Order details */}
          <div className="booking-details-box">
            <div className="booking-detail-row">
              <span className="bd-label">Order Reference</span>
              <code className="bd-value ref">{orderId.slice(0, 14)}…</code>
            </div>
            <div className="booking-detail-row">
              <span className="bd-label">Amount Paid</span>
              <span className="bd-value price">₹{grandTotal.toFixed(2)}</span>
            </div>
            <div className="booking-detail-row">
              <span className="bd-label">Status</span>
              <span className="bd-value status-chip">Processing</span>
            </div>
          </div>

          {/* Actions */}
          <div className="booking-actions">
            <Link to="/dashboard" className="btn btn-primary booking-btn">
              View Order History
            </Link>
            <Link to="/" className="btn btn-secondary booking-btn">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }


  return (
    <div className="checkout-page-container container animate-fade-in">
      <Link to="/cart" className="back-link">
        <FiArrowLeft size={16} />
        <span>Back to Shopping Cart</span>
      </Link>

      <h1 className="checkout-header-title">Checkout</h1>

      {error && (
        <div className="checkout-error-alert">
          <FiInfo size={16} />
          <span>{error}</span>
        </div>
      )}

      <div className="checkout-layout">
        {/* Left Column: Checkout Forms */}
        <form onSubmit={handlePlaceOrder} className="checkout-forms">
          {/* Shipping details */}
          <div className="checkout-section glass-panel">
            <h2>1. Shipping Destination</h2>
            
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                placeholder="Receiver Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Street Address</label>
              <input
                type="text"
                placeholder="123 Nebula St"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
                className="form-input"
              />
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">City</label>
                <input
                  type="text"
                  placeholder="San Francisco"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Postal / ZIP Code</label>
                <input
                  type="text"
                  placeholder="94103"
                  value={zip}
                  onChange={(e) => setZip(e.target.value)}
                  required
                  className="form-input"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Country</label>
              <input
                type="text"
                placeholder="United States"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                required
                className="form-input"
              />
            </div>
          </div>

          {/* Payment Method */}
          <div className="checkout-section glass-panel">
            <div className="section-title-row">
              <h2>2. Payment Details</h2>
              <span className="secure-badge">
                <FiLock size={12} /> Secure
              </span>
            </div>

            <div className="form-group">
              <label className="form-label">Cardholder Name</label>
              <input
                type="text"
                placeholder={fullName || "Name on Card"}
                required
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Card Number</label>
              <div className="card-input-wrapper">
                <FiCreditCard className="card-icon" />
                <input
                  type="text"
                  placeholder="4000 1234 5678 9010"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  required
                  className="form-input card-input"
                />
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Expiry Date</label>
                <input
                  type="text"
                  placeholder="MM/YY"
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(e.target.value)}
                  required
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">CVV / CVC</label>
                <input
                  type="password"
                  placeholder="•••"
                  maxLength="4"
                  value={cardCvv}
                  onChange={(e) => setCardCvv(e.target.value)}
                  required
                  className="form-input"
                />
              </div>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary place-order-btn">
            {loading ? "Processing Transaction..." : `Pay ₹${grandTotal.toFixed(2)} & Place Order`}
          </button>
        </form>

        {/* Right Column: Checkout Sidebar (Summary) */}
        <aside className="checkout-summary-sidebar">
          <div className="summary-card glass-panel">
            <h2>Review Items</h2>

            <div className="summary-items-list">
              {cartItems.map((item) => (
                <div key={item.id} className="summary-item-row">
                  <img src={item.imageUrl} alt={item.name} className="summary-item-img" />
                  <div className="summary-item-info">
                    <span className="summary-item-name">{item.name}</span>
                    <span className="summary-item-qty">Qty: {item.quantity}</span>
                  </div>
                  <span className="summary-item-price">₹{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="billing-details border-top">
              <div className="billing-row">
                <span>Subtotal</span>
                <span>₹{cartTotal.toFixed(2)}</span>
              </div>
              <div className="billing-row">
                <span>Shipping</span>
                <span>{shippingCost === 0 ? "FREE" : `₹${shippingCost.toFixed(2)}`}</span>
              </div>
              <div className="billing-row">
                <span>Estimated Tax (8%)</span>
                <span>₹{tax.toFixed(2)}</span>
              </div>
              <div className="billing-total border-top">
                <span>Grand Total</span>
                <span>₹{grandTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
