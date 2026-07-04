import React from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useToast } from "../context/ToastContext";
import { FiShoppingCart, FiStar, FiHeart } from "react-icons/fi";
import "./ProductCard.css";

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const toast = useToast();

  const isOutOfStock = product.stock <= 0;
  const wish = isWishlisted(product.id);

  const handleAddToCart = (e) => {
    e.preventDefault(); // Prevent navigating to detail page when clicking button
    if (!isOutOfStock) {
      addToCart(product, 1);
      toast.success(`${product.name} added to cart!`);
    }
  };

  const handleWishlistToggle = (e) => {
    e.preventDefault(); // Prevent navigating to detail page
    toggleWishlist(product);
    if (wish) {
      toast.info(`Removed ${product.name} from wishlist.`);
    } else {
      toast.success(`Saved ${product.name} to wishlist!`);
    }
  };

  return (
    <Link to={`/product/${product.id}`} className="product-card glass-panel">
      <div className="product-image-container">
        <img src={product.imageUrl} alt={product.name} className="product-image" loading="lazy" />
        <span className="product-category-badge">{product.category}</span>

        {isOutOfStock ? (
          <span className="stock-badge out-of-stock">Sold Out</span>
        ) : product.stock <= 5 ? (
          <span className="stock-badge low-stock">Only {product.stock} left</span>
        ) : null}

        {/* Floating Wishlist Heart Button */}
        <button
          onClick={handleWishlistToggle}
          className={`floating-wishlist-btn ${wish ? "active" : ""}`}
          title={wish ? "Remove from Wishlist" : "Add to Wishlist"}
          aria-label="Toggle Wishlist"
        >
          <FiHeart className="heart-icon" />
        </button>
      </div>

      <div className="product-info">
        <h3 className="product-title">{product.name}</h3>

        <div className="product-rating-row">
          <div className="stars">
            {[...Array(5)].map((_, i) => (
              <FiStar
                key={i}
                size={14}
                className={i < Math.floor(product.rating || 5) ? "star-filled" : "star-empty"}
              />
            ))}
          </div>
          <span className="rating-value">{product.rating || "5.0"}</span>
        </div>

        <div className="product-footer">
          <span className="product-price">₹{product.price.toFixed(2)}</span>
          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className={`btn add-to-cart-btn ${isOutOfStock ? "disabled" : "btn-primary"}`}
            title="Add to Cart"
          >
            <FiShoppingCart size={16} />
            <span>{isOutOfStock ? "Sold Out" : "Add"}</span>
          </button>
        </div>
      </div>
    </Link>
  );
}
