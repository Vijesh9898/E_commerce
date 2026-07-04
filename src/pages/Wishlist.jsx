import React from "react";
import { Link } from "react-router-dom";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { FiHeart, FiShoppingCart, FiTrash2, FiArrowLeft } from "react-icons/fi";
import "./Wishlist.css";

export default function Wishlist() {
  const { wishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const toast = useToast();

  const handleAddToCart = (product) => {
    addToCart(product, 1);
    toast.success(`${product.name} added to cart!`);
  };

  const handleRemove = (product) => {
    toggleWishlist(product);
    toast.info(`${product.name} removed from wishlist.`);
  };

  if (wishlist.length === 0) {
    return (
      <div className="wishlist-empty-container container animate-fade-in">
        <div className="wishlist-empty-box glass-panel">
          <FiHeart size={52} className="empty-heart-icon" />
          <h2>Your Wishlist is Empty</h2>
          <p>Save products you love by clicking the heart icon on any product card.</p>
          <Link to="/" className="btn btn-primary">
            <FiArrowLeft size={16} /> Browse Catalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="wishlist-container container animate-fade-in">
      <div className="wishlist-header">
        <h1>My Wishlist</h1>
        <span className="wishlist-count">{wishlist.length} saved item{wishlist.length !== 1 ? "s" : ""}</span>
      </div>

      <div className="wishlist-grid">
        {wishlist.map((product) => (
          <div key={product.id} className="wishlist-card glass-panel">
            <Link to={`/product/${product.id}`} className="wishlist-img-link">
              <img src={product.imageUrl} alt={product.name} className="wishlist-img" />
            </Link>

            <div className="wishlist-info">
              <span className="wishlist-category">{product.category}</span>
              <Link to={`/product/${product.id}`} className="wishlist-name">
                {product.name}
              </Link>
              <span className="wishlist-price">₹{product.price.toFixed(2)}</span>

              <div className="wishlist-actions">
                <button
                  className="btn btn-primary wishlist-cart-btn"
                  onClick={() => handleAddToCart(product)}
                  disabled={product.stock <= 0}
                >
                  <FiShoppingCart size={15} />
                  {product.stock <= 0 ? "Out of Stock" : "Add to Cart"}
                </button>
                <button
                  className="wishlist-remove-btn"
                  onClick={() => handleRemove(product)}
                  title="Remove from wishlist"
                >
                  <FiTrash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
