import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import { db } from "../firebase/config";
import {
  collection, addDoc, getDocs, doc, updateDoc, deleteDoc
} from "firebase/firestore";
import {
  forceReseedProducts, seedDummyOrders, seedDummyUsers, clearOrders, seedAdminUser
} from "../firebase/config";
import {
  FiAlertOctagon, FiPlus, FiShoppingBag, FiList,
  FiTrash2, FiGrid, FiPackage, FiRefreshCw, FiDatabase,
  FiEdit2, FiCheck, FiX, FiAlertTriangle, FiUsers, FiShield
} from "react-icons/fi";
import ImageUpload from "../components/ImageUpload";
import "./Admin.css";

const CATEGORIES = ["Electronics", "Apparel", "Lifestyle", "Home & Kitchen", "Sports"];

export default function Admin() {
  const { currentUser } = useAuth();

  // ── Tab control ──────────────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState("add-product");

  // ── Add Product form states ──────────────────────────────────────────────────
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Electronics");
  const [stock, setStock] = useState("");
  const [description, setDescription] = useState("");
  const [rating, setRating] = useState("5.0");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [galleryImages, setGalleryImages] = useState([]);
  const [formSuccess, setFormSuccess] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // ── Orders states ────────────────────────────────────────────────────────────
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // ── Manage Products states ───────────────────────────────────────────────────
  const [allProducts, setAllProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null); // product being edited
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  // ── Seed Panel states ────────────────────────────────────────────────────────
  const [seedingProducts, setSeedingProducts] = useState(false);
  const [seedingOrders, setSeedingOrders] = useState(false);
  const [seedingUsers, setSeedingUsers] = useState(false);
  const [seedingAdmin, setSeedingAdmin] = useState(false);
  const [seedMsg, setSeedMsg] = useState("");
  const [seedError, setSeedError] = useState("");

  // ── Data fetchers ────────────────────────────────────────────────────────────
  const fetchOrders = useCallback(async () => {
    setLoadingOrders(true);
    try {
      const querySnapshot = await getDocs(collection(db, "orders"));
      const list = querySnapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setOrders(list);
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  const fetchAllProducts = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const querySnapshot = await getDocs(collection(db, "products"));
      const list = querySnapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => a.name.localeCompare(b.name));
      setAllProducts(list);
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === "manage-orders") fetchOrders();
    if (activeTab === "manage-products") fetchAllProducts();
  }, [activeTab, fetchOrders, fetchAllProducts]);

  // ── Gallery helpers ──────────────────────────────────────────────────────────
  const addGallerySlot = () => {
    if (galleryImages.length >= 4) return;
    setGalleryImages((prev) => [...prev, { url: "" }]);
  };

  const handleGalleryImageReady = (url, index) => {
    setGalleryImages((prev) => {
      const updated = [...prev];
      updated[index] = { url };
      return updated;
    });
  };

  const removeGallerySlot = (index) => {
    setGalleryImages((prev) => prev.filter((_, i) => i !== index));
  };

  // ── Add Product ──────────────────────────────────────────────────────────────
  const handleAddProduct = async (e) => {
    e.preventDefault();
    setFormSuccess(""); setFormError("");
    if (!name || !price || !stock || !description) {
      return setFormError("Name, price, stock, and description are required.");
    }
    if (!coverImageUrl) {
      return setFormError("Please provide a cover image (upload a file or paste a URL).");
    }
    setSubmitting(true);
    try {
      const allImages = [coverImageUrl, ...galleryImages.map((g) => g.url).filter(Boolean)];
      await addDoc(collection(db, "products"), {
        name,
        price: parseFloat(price),
        category,
        imageUrl: coverImageUrl,
        images: allImages,
        stock: parseInt(stock),
        description,
        rating: parseFloat(rating) || 5.0,
        createdAt: new Date()
      });
      setFormSuccess("✓ Product successfully added to the catalog!");
      setName(""); setPrice(""); setStock(""); setDescription(""); setRating("5.0");
      setCoverImageUrl(""); setGalleryImages([]);
    } catch (error) {
      console.error("Error adding product:", error);
      setFormError("Failed to add product. Please check your Firebase permissions.");
    } finally {
      setSubmitting(false);
    }
  };

  // ── Edit Product ─────────────────────────────────────────────────────────────
  const startEditing = (product) => {
    setEditingProduct({ ...product, _originalId: product.id });
  };

  const cancelEditing = () => setEditingProduct(null);

  const saveEdit = async () => {
    if (!editingProduct) return;
    try {
      const { id, _originalId, ...data } = editingProduct;
      await updateDoc(doc(db, "products", _originalId), {
        name: data.name,
        price: parseFloat(data.price),
        category: data.category,
        stock: parseInt(data.stock),
        description: data.description,
        rating: parseFloat(data.rating) || 5.0,
      });
      setAllProducts((prev) =>
        prev.map((p) => (p.id === _originalId ? { ...p, ...data } : p))
      );
      setEditingProduct(null);
    } catch (error) {
      console.error("Error saving edit:", error);
      alert("Failed to save changes.");
    }
  };

  // ── Delete Product ───────────────────────────────────────────────────────────
  const confirmDelete = (id) => setDeleteConfirmId(id);
  const cancelDelete = () => setDeleteConfirmId(null);

  const handleDeleteProduct = async (id) => {
    try {
      await deleteDoc(doc(db, "products", id));
      setAllProducts((prev) => prev.filter((p) => p.id !== id));
      setDeleteConfirmId(null);
    } catch (error) {
      console.error("Error deleting product:", error);
      alert("Failed to delete product.");
    }
  };

  // ── Order Status Update ──────────────────────────────────────────────────────
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await updateDoc(doc(db, "orders", orderId), { status: newStatus });
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
    } catch (error) {
      console.error("Failed to update status:", error);
    }
  };

  // ── Database Setup Actions ──────────────────────────────────────────────────
  const handleReseedProducts = async () => {
    setSeedingProducts(true); setSeedMsg(""); setSeedError("");
    const result = await forceReseedProducts();
    setSeedingProducts(false);
    if (result.success) {
      setSeedMsg(`✓ ${result.count} products re-initialized successfully!`);
      if (activeTab === "manage-products") fetchAllProducts();
    } else {
      setSeedError(`Failed: ${result.error}`);
    }
  };

  const handleSeedOrders = async () => {
    setSeedingOrders(true); setSeedMsg(""); setSeedError("");
    const clearResult = await clearOrders();
    const result = await seedDummyOrders();
    setSeedingOrders(false);
    if (result.success) {
      setSeedMsg(`✓ ${result.count || 0} demo orders populated (${clearResult.deleted || 0} old orders cleared)!`);
      if (activeTab === "manage-orders") fetchOrders();
    } else {
      setSeedError(`Failed: ${result.error}`);
    }
  };

  const handleSeedUsers = async () => {
    setSeedingUsers(true); setSeedMsg(""); setSeedError("");
    const result = await seedDummyUsers();
    setSeedingUsers(false);
    if (result.success) {
      setSeedMsg(`✓ ${result.added} demo users added to Firestore!`);
    } else {
      setSeedError(`Failed: ${result.error}`);
    }
  };

  const handleSeedAdmin = async () => {
    setSeedingAdmin(true); setSeedMsg(""); setSeedError("");
    const result = await seedAdminUser();
    setSeedingAdmin(false);
    if (result.success) {
      setSeedMsg(`✓ Admin account ready! Login: vijesh@gmail.com / Password: 123456`);
    } else {
      setSeedError(`Failed: ${result.error}`);
    }
  };

  // ── Access Guard ─────────────────────────────────────────────────────────────
  if (!currentUser || currentUser.role !== "admin") {
    return (
      <div className="admin-unauthorized container">
        <div className="unauthorized-card glass-panel animate-fade-in">
          <FiAlertOctagon size={64} className="unauthorized-icon" />
          <h1>Access Denied</h1>
          <p>You do not have administrative privileges to access this area.</p>
          <a href="/" className="btn btn-primary">Return to Storefront</a>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page-container container animate-fade-in">
      <div className="admin-header-area">
        <h1>Control Panel</h1>
        <p>Manage products, catalogs, and customer order fulfillment.</p>
      </div>

      {/* ── Tabs ── */}
      <div className="admin-tabs">
        <button
          onClick={() => setActiveTab("add-product")}
          className={`admin-tab-btn ${activeTab === "add-product" ? "active" : ""}`}
        >
          <FiPlus size={16} /><span>Add Product</span>
        </button>
        <button
          onClick={() => setActiveTab("manage-products")}
          className={`admin-tab-btn ${activeTab === "manage-products" ? "active" : ""}`}
        >
          <FiPackage size={16} /><span>Manage Products</span>
        </button>
        <button
          onClick={() => setActiveTab("manage-orders")}
          className={`admin-tab-btn ${activeTab === "manage-orders" ? "active" : ""}`}
        >
          <FiList size={16} /><span>Orders ({orders.length})</span>
        </button>
        <button
          onClick={() => { setActiveTab("seed-data"); setSeedMsg(""); setSeedError(""); }}
          className={`admin-tab-btn seed-tab ${activeTab === "seed-data" ? "active" : ""}`}
        >
          <FiDatabase size={16} /><span>Initialize Database</span>
        </button>
      </div>

      {/* ─────────────────────────────────────────────────────────────────────── */}
      {/* ADD PRODUCT TAB */}
      {/* ─────────────────────────────────────────────────────────────────────── */}
      {activeTab === "add-product" && (
        <div className="admin-product-form-box glass-panel animate-fade-in">
          <h2>Add New Product to Catalog</h2>

          {formSuccess && <div className="admin-alert success">{formSuccess}</div>}
          {formError && <div className="admin-alert error">{formError}</div>}

          <form onSubmit={handleAddProduct} className="admin-product-form">
            <div className="form-section-label">Basic Information</div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Product Title *</label>
                <input type="text" placeholder="e.g. AeroSound Headphones"
                  value={name} onChange={(e) => setName(e.target.value)}
                  required className="form-input" />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="form-input">
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Price ($ USD) *</label>
                <input type="number" step="0.01" min="0.01" placeholder="299.99"
                  value={price} onChange={(e) => setPrice(e.target.value)}
                  required className="form-input" />
              </div>
              <div className="form-group">
                <label className="form-label">Stock Quantity *</label>
                <input type="number" min="1" placeholder="15"
                  value={stock} onChange={(e) => setStock(e.target.value)}
                  required className="form-input" />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Rating (1–5)</label>
              <input type="number" step="0.1" min="1" max="5" placeholder="5.0"
                value={rating} onChange={(e) => setRating(e.target.value)}
                className="form-input" />
            </div>

            <div className="form-group">
              <label className="form-label">Description / Specifications *</label>
              <textarea rows="4" placeholder="Provide technical specifications and descriptions..."
                value={description} onChange={(e) => setDescription(e.target.value)}
                required className="form-input text-area" />
            </div>

            {/* Cover Image */}
            <div className="form-section-label">
              <span>Cover Image</span>
              <span className="required-badge">required</span>
            </div>
            <ImageUpload
              label="Cover / Main Product Image"
              storageFolder="products"
              onImageReady={(url) => setCoverImageUrl(url)}
            />

            {/* Gallery Images */}
            <div className="form-section-label gallery-section-label">
              <span>Gallery Images</span>
              <span className="optional-badge">optional · up to 4</span>
              {galleryImages.length < 4 && (
                <button type="button" onClick={addGallerySlot} className="add-gallery-btn">
                  <FiGrid size={14} /> Add Image Slot
                </button>
              )}
            </div>

            {galleryImages.length === 0 && (
              <p className="gallery-empty-hint">
                No gallery images added. Click "Add Image Slot" above to showcase multiple views.
              </p>
            )}

            {galleryImages.map((_, idx) => (
              <div key={idx} className="gallery-slot">
                <div className="gallery-slot-header">
                  <span className="gallery-slot-title">Gallery Image {idx + 1}</span>
                  <button type="button" onClick={() => removeGallerySlot(idx)} className="remove-gallery-btn">
                    <FiTrash2 size={14} /> Remove
                  </button>
                </div>
                <ImageUpload
                  label={`Gallery Image ${idx + 1}`}
                  storageFolder="products/gallery"
                  onImageReady={(url) => handleGalleryImageReady(url, idx)}
                />
              </div>
            ))}

            <button type="submit" disabled={submitting} className="btn btn-primary submit-product-btn">
              {submitting ? "Saving to Firestore..." : <><FiPlus /> Add Product to Catalog</>}
            </button>
          </form>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────────────── */}
      {/* MANAGE PRODUCTS TAB */}
      {/* ─────────────────────────────────────────────────────────────────────── */}
      {activeTab === "manage-products" && (
        <div className="admin-manage-products-box glass-panel animate-fade-in">
          <div className="manage-products-header">
            <h2>All Products ({allProducts.length})</h2>
            <button className="btn btn-secondary refresh-btn" onClick={fetchAllProducts} disabled={loadingProducts}>
              <FiRefreshCw size={14} className={loadingProducts ? "spin-icon" : ""} /> Refresh
            </button>
          </div>

          {loadingProducts ? (
            <div className="admin-orders-loading">
              <div className="admin-spinner" />
              <p>Loading products from Firestore...</p>
            </div>
          ) : allProducts.length === 0 ? (
            <div className="admin-orders-empty">
              <FiPackage size={48} className="empty-orders-icon" />
              <h3>No Products Found</h3>
              <p>Use the "Add Product" tab or "Seed Database" to populate the catalog.</p>
            </div>
          ) : (
            <div className="products-manage-list">
              {allProducts.map((product) => (
                <div key={product.id} className="product-manage-row glass-panel">
                  {/* Delete confirm overlay */}
                  {deleteConfirmId === product.id && (
                    <div className="delete-confirm-overlay">
                      <FiAlertTriangle size={20} className="delete-warn-icon" />
                      <span>Delete <strong>{product.name}</strong>? This cannot be undone.</span>
                      <div className="delete-confirm-actions">
                        <button className="btn btn-danger" onClick={() => handleDeleteProduct(product.id)}>
                          <FiTrash2 size={14} /> Delete
                        </button>
                        <button className="btn btn-secondary" onClick={cancelDelete}>
                          <FiX size={14} /> Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  <img src={product.imageUrl} alt={product.name} className="product-manage-img" />

                  <div className="product-manage-info">
                    {editingProduct?._originalId === product.id ? (
                      /* ── Inline Edit Form ── */
                      <div className="product-inline-edit">
                        <div className="edit-grid">
                          <div className="form-group">
                            <label className="form-label">Name</label>
                            <input type="text" className="form-input"
                              value={editingProduct.name}
                              onChange={(e) => setEditingProduct((p) => ({ ...p, name: e.target.value }))} />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Category</label>
                            <select className="form-input" value={editingProduct.category}
                              onChange={(e) => setEditingProduct((p) => ({ ...p, category: e.target.value }))}>
                              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                            </select>
                          </div>
                          <div className="form-group">
                            <label className="form-label">Price ($)</label>
                            <input type="number" step="0.01" className="form-input"
                              value={editingProduct.price}
                              onChange={(e) => setEditingProduct((p) => ({ ...p, price: e.target.value }))} />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Stock</label>
                            <input type="number" className="form-input"
                              value={editingProduct.stock}
                              onChange={(e) => setEditingProduct((p) => ({ ...p, stock: e.target.value }))} />
                          </div>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Description</label>
                          <textarea rows="2" className="form-input text-area"
                            value={editingProduct.description}
                            onChange={(e) => setEditingProduct((p) => ({ ...p, description: e.target.value }))} />
                        </div>
                        <div className="edit-actions">
                          <button className="btn btn-primary" onClick={saveEdit}>
                            <FiCheck size={14} /> Save Changes
                          </button>
                          <button className="btn btn-secondary" onClick={cancelEditing}>
                            <FiX size={14} /> Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      /* ── Read Mode ── */
                      <>
                        <div className="product-manage-meta">
                          <span className="product-manage-name">{product.name}</span>
                          <span className="product-manage-cat">{product.category}</span>
                        </div>
                        <div className="product-manage-stats">
                          <span className="stat-chip price">₹{parseFloat(product.price).toFixed(2)}</span>
                          <span className={`stat-chip stock ${product.stock <= 0 ? "out" : product.stock <= 5 ? "low" : "ok"}`}>
                            {product.stock <= 0 ? "Out of Stock" : `Stock: ${product.stock}`}
                          </span>
                          <span className="stat-chip rating">★ {product.rating}</span>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Action Buttons (only show when not editing this row) */}
                  {editingProduct?._originalId !== product.id && (
                    <div className="product-manage-actions">
                      <button className="icon-action-btn edit" onClick={() => startEditing(product)} title="Edit product">
                        <FiEdit2 size={16} />
                      </button>
                      <button className="icon-action-btn delete" onClick={() => confirmDelete(product.id)} title="Delete product">
                        <FiTrash2 size={16} />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────────────── */}
      {/* MANAGE ORDERS TAB */}
      {/* ─────────────────────────────────────────────────────────────────────── */}
      {activeTab === "manage-orders" && (
        <div className="admin-orders-list-box glass-panel animate-fade-in">
          <h2>Customer Orders Dashboard</h2>

          {loadingOrders ? (
            <div className="admin-orders-loading">
              <div className="admin-spinner" />
              <p>Loading orders from Firestore...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="admin-orders-empty">
              <FiShoppingBag size={48} className="empty-orders-icon" />
              <h3>No Orders Placed Yet</h3>
              <p>Customer checkouts will appear here. You can also populate demo orders from the "Initialize Database" tab.</p>
            </div>
          ) : (
            <div className="admin-orders-table-wrapper">
              <table className="admin-orders-table">
                <thead>
                  <tr>
                    <th>Ref Code</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Update Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td className="order-ref-td">{order.id.slice(0, 10)}…</td>
                      <td>
                        <div>{order.userName}</div>
                        <div className="order-email-small">{order.userEmail}</div>
                      </td>
                      <td>
                        <div className="order-thumbs">
                          {order.items.slice(0, 3).map((item, i) => (
                            <img key={i} src={item.imageUrl} alt={item.name} className="order-thumb" title={`${item.name} ×${item.quantity}`} />
                          ))}
                          {order.items.length > 3 && (
                            <span className="more-items">+{order.items.length - 3}</span>
                          )}
                        </div>
                      </td>
                      <td className="order-total-td">₹{order.totalAmount?.toFixed(2)}</td>
                      <td>
                        <span className={`status-badge-inline ${order.status}`}>{order.status}</span>
                      </td>
                      <td>
                        <select
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          className="admin-status-dropdown"
                        >
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="completed">Completed</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────────────── */}
      {/* SEED DATABASE TAB */}
      {/* ─────────────────────────────────────────────────────────────────────── */}
      {activeTab === "seed-data" && (
        <div className="admin-seed-box glass-panel animate-fade-in">
          <h2>Initialize Database</h2>
          <p className="seed-intro">
            Quickly populate Firestore with demo data. Useful for development and testing.
          </p>

          {seedMsg && <div className="admin-alert success">{seedMsg}</div>}
          {seedError && <div className="admin-alert error">{seedError}</div>}

          <div className="seed-cards-grid">
            {/* Products Seed */}
            <div className="seed-card glass-panel">
              <div className="seed-card-icon-wrap products-icon">
                <FiPackage size={28} />
              </div>
              <h3>Products Catalog</h3>
              <p>Force-replaces all products with 15 curated items across 5 categories: Electronics, Apparel, Lifestyle, Home & Kitchen, and Sports.</p>
              <div className="seed-card-meta">
                <span>15 products</span>
                <span>5 categories</span>
              </div>
              <button
                className="btn btn-primary seed-action-btn"
                onClick={handleReseedProducts}
                disabled={seedingProducts}
              >
                {seedingProducts
                  ? <><FiRefreshCw size={14} className="spin-icon" /> Re-initializing…</>
                  : <><FiRefreshCw size={14} /> Re-initialize Products</>}
              </button>
            </div>

            {/* Orders Seed */}
            <div className="seed-card glass-panel">
              <div className="seed-card-icon-wrap orders-icon">
                <FiShoppingBag size={28} />
              </div>
              <h3>Demo Orders</h3>
              <p>Clears existing orders and populates 6 realistic orders from 3 demo customers with various statuses (processing, shipped, completed).</p>
              <div className="seed-card-meta">
                <span>6 orders</span>
                <span>3 customers</span>
              </div>
              <button
                className="btn btn-primary seed-action-btn"
                onClick={handleSeedOrders}
                disabled={seedingOrders}
              >
                {seedingOrders
                  ? <><FiRefreshCw size={14} className="spin-icon" /> Populating…</>
                  : <><FiShoppingBag size={14} /> Populate Orders</>}
              </button>
            </div>

            {/* Admin Account Seed */}
            <div className="seed-card glass-panel">
              <div className="seed-card-icon-wrap admin-icon">
                <FiShield size={28} />
              </div>
              <h3>Admin Account</h3>
              <p>Creates the admin Firebase Auth account for vijesh@gmail.com. Use these credentials to log in and access the Control Panel.</p>
              <div className="seed-card-meta credentials-meta">
                <span>📧 vijesh@gmail.com</span>
                <span>🔑 123456</span>
              </div>
              <button
                className="btn btn-primary seed-action-btn"
                onClick={handleSeedAdmin}
                disabled={seedingAdmin}
              >
                {seedingAdmin
                  ? <><FiRefreshCw size={14} className="spin-icon" /> Creating…</>
                  : <><FiShield size={14} /> Setup Admin Account</>}
              </button>
            </div>

            {/* Users Seed */}
            <div className="seed-card glass-panel">
              <div className="seed-card-icon-wrap users-icon">
                <FiUsers size={28} />
              </div>
              <h3>Demo Users</h3>
              <p>Adds 4 demo user documents to Firestore: 1 admin user and 3 customer accounts (skips any that already exist).</p>
              <div className="seed-card-meta">
                <span>1 admin</span>
                <span>3 customers</span>
              </div>
              <button
                className="btn btn-primary seed-action-btn"
                onClick={handleSeedUsers}
                disabled={seedingUsers}
              >
                {seedingUsers
                  ? <><FiRefreshCw size={14} className="spin-icon" /> Adding…</>
                  : <><FiUsers size={14} /> Add Demo Users</>}
              </button>
            </div>
          </div>

          <div className="seed-warning glass-panel">
            <FiAlertTriangle size={16} className="seed-warn-icon" />
            <p>
              <strong>Re-initializing products</strong> will delete all current products and replace them.
              Populating orders will clear existing orders. These actions cannot be undone.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
