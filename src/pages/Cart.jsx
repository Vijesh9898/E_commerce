import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { FiTrash2, FiShoppingBag, FiArrowRight, FiArrowLeft, FiLock } from "react-icons/fi";
import "./Cart.css";

export default function Cart() {
  const { cartItems, updateQuantity, removeFromCart, cartTotal } = useCart();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const shippingCost = cartTotal > 150 ? 0 : cartItems.length > 0 ? 15 : 0;
  const tax = cartTotal * 0.08;
  const grandTotal = cartTotal + shippingCost + tax;

  const handleCheckoutRedirect = () => {
    if (!currentUser) {
      navigate("/login?redirect=checkout");
    } else {
      navigate("/checkout");
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="cart-empty-container container">
        <div className="empty-box glass-panel animate-fade-in">
          <FiShoppingBag size={48} className="empty-icon" />
          <h2>Your Cart is Empty</h2>
          <p>Explore our premium collections and add some items to your bag.</p>
          <Link to="/" className="btn btn-primary">
            <FiArrowLeft /> Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page-container container animate-fade-in">
      <h1 className="cart-header-title">Shopping Cart</h1>

      <div className="cart-layout">
        {/* Left Column: Cart Items list */}
        <div className="cart-items-section">
          {cartItems.map((item) => (
            <div key={item.id} className="cart-item glass-panel">
              <img src={item.imageUrl} alt={item.name} className="cart-item-image" />
              
              <div className="cart-item-details">
                <Link to={`/product/${item.id}`} className="cart-item-name">{item.name}</Link>
                <span className="cart-item-category">{item.category}</span>
                <span className="cart-item-price-unit">₹{item.price.toFixed(2)} each</span>
              </div>

              <div className="cart-item-qty-control">
                <button
                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  className="qty-adjust-btn"
                >
                  -
                </button>
                <span className="qty-val">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  className="qty-adjust-btn"
                  disabled={item.quantity >= (item.stock || 99)}
                >
                  +
                </button>
              </div>

              <div className="cart-item-price-subtotal">
                ₹{(item.price * item.quantity).toFixed(2)}
              </div>

              <button
                onClick={() => removeFromCart(item.id)}
                className="cart-item-remove-btn"
                title="Remove item"
              >
                <FiTrash2 size={16} />
              </button>
            </div>
          ))}

          <Link to="/" className="continue-shopping-link">
            <FiArrowLeft size={16} />
            <span>Continue Shopping</span>
          </Link>
        </div>

        {/* Right Column: Order Summary Card */}
        <aside className="cart-summary-section">
          <div className="summary-card glass-panel">
            <h2>Order Summary</h2>
            
            <div className="summary-row">
              <span>Subtotal</span>
              <span>₹{cartTotal.toFixed(2)}</span>
            </div>

            <div className="summary-row">
              <span>Shipping</span>
              <span>{shippingCost === 0 ? "FREE" : `₹${shippingCost.toFixed(2)}`}</span>
            </div>

            <div className="summary-row">
              <span>Estimated Tax (8%)</span>
              <span>₹{tax.toFixed(2)}</span>
            </div>

            {shippingCost > 0 && (
              <div className="shipping-notice">
                Add <strong>₹{(150 - cartTotal).toFixed(2)}</strong> more for free shipping!
              </div>
            )}

            <div className="summary-total">
              <span>Total</span>
              <span>₹{grandTotal.toFixed(2)}</span>
            </div>

            <button onClick={handleCheckoutRedirect} className="btn btn-primary checkout-btn">
              {currentUser ? (
                <>
                  <span>Proceed to Checkout</span>
                  <FiArrowRight size={16} />
                </>
              ) : (
                <>
                  <FiLock size={16} />
                  <span>Sign In to Checkout</span>
                </>
              )}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
