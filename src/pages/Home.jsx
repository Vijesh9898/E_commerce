import React, { useEffect, useState } from "react";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db, seedProductsIfEmpty } from "../firebase/config";
import ProductCard from "../components/ProductCard";
import { FiSearch, FiSliders, FiRefreshCw } from "react-icons/fi";
import "./Home.css";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [priceRange, setPriceRange] = useState(1500); // Max price in ₹
  const [sortBy, setSortBy] = useState("featured");

  useEffect(() => {
    async function loadProducts() {
      setLoading(true);
      try {
        // Seed if first time
        await seedProductsIfEmpty();
        
        // Fetch products
        const productsCol = collection(db, "products");
        const querySnapshot = await getDocs(productsCol);
        const productsList = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data()
        }));
        setProducts(productsList);
      } catch (error) {
        console.error("Error loading products:", error);
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, []);

  // Filter & Sort Logic
  const filteredProducts = products
    .filter((product) => {
      const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase()) || 
                            product.description.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = category === "All" || product.category === category;
      const matchesPrice = product.price <= priceRange;
      return matchesSearch && matchesCategory && matchesPrice;
    })
    .sort((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "rating") return b.rating - a.rating;
      return 0; // Default Featured
    });

  const categories = ["All", "Electronics", "Apparel", "Lifestyle", "Home & Kitchen", "Sports"];

  return (
    <div className="home-container animate-fade-in">
      {/* Hero Banner */}
      <section className="hero-section">
        <div className="hero-content">
          <span className="hero-badge">SUMMER CATALOG 2026</span>
          <h1 className="hero-title">Elevate Your Everyday <span className="gradient-text">Experience</span></h1>
          <p className="hero-subtitle">Discover our highly curated collection of minimalist electronics, premium streetwear apparel, and design-led lifestyle essentials.</p>
          
          <div className="search-bar-container glass-panel">
            <FiSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search products, descriptions, categories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input-field"
            />
          </div>
        </div>
      </section>

      {/* Main Catalog Area */}
      <div className="catalog-layout container">
        {/* Left Column: Filters */}
        <aside className="filters-sidebar glass-panel">
          <div className="sidebar-header">
            <FiSliders size={18} />
            <h2>Filters</h2>
          </div>

          <div className="filter-group">
            <h3>Categories</h3>
            <div className="category-buttons">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`category-btn ${category === cat ? "active" : ""}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <h3>Max Price: <span className="price-val">₹{priceRange}</span></h3>
            <input
              type="range"
              min="10"
              max="1500"
              step="50"
              value={priceRange}
              onChange={(e) => setPriceRange(Number(e.target.value))}
              className="price-slider"
            />
            <div className="slider-labels">
              <span>₹10</span>
              <span>₹1500</span>
            </div>
          </div>

          <div className="filter-group">
            <h3>Sort By</h3>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="sort-select"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </aside>

        {/* Right Column: Grid */}
        <main className="products-main">
          {loading ? (
            <div className="loading-state">
              <FiRefreshCw className="loading-spinner" size={40} />
              <p>Fetching catalog from cloud database...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="empty-state glass-panel">
              <h3>No products found</h3>
              <p>Try adjustments to your search query or price limit filters.</p>
              <button
                onClick={() => {
                  setSearch("");
                  setCategory("All");
                  setPriceRange(1500);
                  setSortBy("featured");
                }}
                className="btn btn-secondary"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="products-grid">
              {filteredProducts.map((product) => (
                <div className="grid-item animate-fade-in" key={product.id}>
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
