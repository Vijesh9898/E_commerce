import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { doc, getDoc, collection, getDocs, limit, query, where } from "firebase/firestore";
import { db } from "../firebase/config";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useToast } from "../context/ToastContext";
import ProductCard from "../components/ProductCard";
import { FiArrowLeft, FiShoppingBag, FiStar, FiInfo, FiLayers, FiChevronLeft, FiChevronRight, FiHeart } from "react-icons/fi";
import "./ProductDetail.css";

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const toast = useToast();

  useEffect(() => {
    async function fetchProductAndRelated() {
      setLoading(true);
      try {
        // Fetch current product
        const docRef = doc(db, "products", id);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const currentProd = { id: docSnap.id, ...docSnap.data() };
          setProduct(currentProd);
          setActiveImg(0);
          setQty(1);

          // Fetch related products in the same category
          const productsRef = collection(db, "products");
          const q = query(
            productsRef,
            where("category", "==", currentProd.category),
            limit(5)
          );
          const snap = await getDocs(q);
          const related = snap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .filter((p) => p.id !== currentProd.id)
            .slice(0, 4);
          setRelatedProducts(related);
        } else {
          setProduct(null);
        }
      } catch (error) {
        console.error("Error fetching product:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchProductAndRelated();
  }, [id]);

  if (loading) {
    return (
      <div className="product-detail-loading container">
        <div className="spinner"></div>
        <p>Retrieving product specifications from Firestore...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="product-detail-error container glass-panel">
        <FiInfo size={40} className="error-icon" />
        <h2>Product Not Found</h2>
        <p>The product you are looking for may have been removed.</p>
        <Link to="/" className="btn btn-primary"><FiArrowLeft /> Back to Catalog</Link>
      </div>
    );
  }

  const images = product.images?.length ? product.images : [product.imageUrl];
  const isOutOfStock = product.stock <= 0;
  const maxQty = product.stock || 10;
  const wish = isWishlisted(product.id);

  const prevImg = () => setActiveImg((i) => (i === 0 ? images.length - 1 : i - 1));
  const nextImg = () => setActiveImg((i) => (i === images.length - 1 ? 0 : i + 1));

  const handleAddToCart = () => {
    if (!isOutOfStock) {
      addToCart(product, qty);
      toast.success(`${qty} × ${product.name} added to cart!`);
    }
  };

  const handleWishlistToggle = () => {
    toggleWishlist(product);
    if (wish) {
      toast.info(`Removed ${product.name} from wishlist.`);
    } else {
      toast.success(`Saved ${product.name} to wishlist!`);
    }
  };

  return (
    <div className="product-detail-container container animate-fade-in">
      <Link to="/" className="back-link">
        <FiArrowLeft size={16} /><span>Back to Catalog</span>
      </Link>

      <div className="product-detail-layout glass-panel">
        {/* ── Left: Image Gallery ── */}
        <div className="product-detail-image-sec">
          {/* Main Image */}
          <div className="main-image-wrapper">
            <img src={images[activeImg]} alt={product.name} className="detail-image" key={activeImg} />
            {images.length > 1 && (
              <>
                <button className="img-nav-btn prev" onClick={prevImg}><FiChevronLeft size={20} /></button>
                <button className="img-nav-btn next" onClick={nextImg}><FiChevronRight size={20} /></button>
                <div className="img-dots">
                  {images.map((_, i) => (
                    <button key={i} onClick={() => setActiveImg(i)}
                      className={`img-dot ${i === activeImg ? "active" : ""}`} />
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Thumbnail Strip */}
          {images.length > 1 && (
            <div className="thumbnail-strip">
              {images.map((img, i) => (
                <button key={i} onClick={() => setActiveImg(i)}
                  className={`thumb-btn ${i === activeImg ? "active" : ""}`}>
                  <img src={img} alt={`View ${i + 1}`} className="thumb-img" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── Right: Product Info ── */}
        <div className="product-detail-info-sec">
          <div className="detail-category-row">
            <span className="detail-category">{product.category}</span>
            <button
              onClick={handleWishlistToggle}
              className={`detail-wishlist-btn ${wish ? "active" : ""}`}
              title={wish ? "Remove from Wishlist" : "Save to Wishlist"}
            >
              <FiHeart size={18} />
              <span>{wish ? "Saved to Wishlist" : "Save to Wishlist"}</span>
            </button>
          </div>

          <h1 className="detail-title">{product.name}</h1>

          <div className="detail-rating">
            <div className="stars">
              {[...Array(5)].map((_, i) => (
                <FiStar key={i} size={16}
                  className={i < Math.floor(product.rating || 5) ? "star-filled" : "star-empty"} />
              ))}
            </div>
            <span className="rating-text">({product.rating || "5.0"} rating)</span>
          </div>

          <div className="detail-price">₹{product.price.toFixed(2)}</div>
          <p className="detail-desc">{product.description}</p>

          <div className="detail-meta">
            <div className="meta-item">
              <FiLayers size={16} />
              <span>Availability: </span>
              {isOutOfStock ? (
                <span className="stock-status out">Sold Out</span>
              ) : product.stock <= 5 ? (
                <span className="stock-status low">Low Stock ({product.stock} left)</span>
              ) : (
                <span className="stock-status in">In Stock ({product.stock} available)</span>
              )}
            </div>
          </div>

          {!isOutOfStock && (
            <div className="quantity-selection-row">
              <span className="qty-label">Quantity:</span>
              <div className="quantity-controls">
                <button onClick={() => setQty(q => Math.max(1, q - 1))} disabled={qty <= 1} className="qty-btn">-</button>
                <span className="qty-number">{qty}</span>
                <button onClick={() => setQty(q => Math.min(maxQty, q + 1))} disabled={qty >= maxQty} className="qty-btn">+</button>
              </div>
            </div>
          )}

          <button onClick={handleAddToCart} disabled={isOutOfStock}
            className={`btn btn-primary buy-btn ${isOutOfStock ? "disabled" : ""}`}>
            <FiShoppingBag size={18} />
            <span>{isOutOfStock ? "Temporarily Unavailable" : "Add to Shopping Cart"}</span>
          </button>
        </div>
      </div>

      {/* ── Related Products Section ── */}
      {relatedProducts.length > 0 && (
        <div className="related-products-section">
          <h2 className="related-title">You May Also Like</h2>
          <div className="related-grid">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
