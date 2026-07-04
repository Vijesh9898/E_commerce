import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { db } from "../firebase/config";
import { collection, addDoc, getDocs, doc, updateDoc } from "firebase/firestore";
import {
  FiAlertOctagon, FiPlus, FiShoppingBag, FiList,
  FiTrash2, FiGrid
} from "react-icons/fi";
import ImageUpload from "../components/ImageUpload";
import "./Admin.css";

export default function Admin() {
  const { currentUser } = useAuth();

  // Tab control
  const [activeTab, setActiveTab] = useState("add-product");

  // Product form states
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Electronics");
  const [stock, setStock] = useState("");
  const [description, setDescription] = useState("");
  const [rating, setRating] = useState("5.0");

  // Image state — main cover + up to 4 extra gallery images
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [galleryImages, setGalleryImages] = useState([]); // [{url}]

  const [formSuccess, setFormSuccess] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Orders control states
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Load orders when switching to orders tab
  useEffect(() => {
    if (activeTab === "manage-orders" && currentUser?.role === "admin") {
      fetchOrders();
    }
  }, [activeTab, currentUser]);

  const fetchOrders = async () => {
    setLoadingOrders(true);
    try {
      const querySnapshot = await getDocs(collection(db, "orders"));
      const ordersList = querySnapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      ordersList.sort((a, b) => b.createdAt.seconds - a.createdAt.seconds);
      setOrders(ordersList);
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoadingOrders(false);
    }
  };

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

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setFormSuccess("");
    setFormError("");

    if (!name || !price || !stock || !description) {
      return setFormError("Name, price, stock, and description are required.");
    }
    if (!coverImageUrl) {
      return setFormError("Please provide a cover image (upload a file or paste a URL).");
    }

    setSubmitting(true);
    try {
      const allImages = [coverImageUrl, ...galleryImages.map((g) => g.url).filter(Boolean)];

      const newProduct = {
        name,
        price: parseFloat(price),
        category,
        imageUrl: coverImageUrl,   // primary image
        images: allImages,          // full gallery array
        stock: parseInt(stock),
        description,
        rating: parseFloat(rating) || 5.0,
        createdAt: new Date()
      };

      await addDoc(collection(db, "products"), newProduct);
      setFormSuccess("✓ Product successfully added to the catalog!");

      // Clear form
      setName(""); setPrice(""); setStock(""); setDescription(""); setRating("5.0");
      setCoverImageUrl(""); setGalleryImages([]);
    } catch (error) {
      console.error("Error adding product:", error);
      setFormError("Failed to add product. Please check your Firebase permissions.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await updateDoc(doc(db, "orders", orderId), { status: newStatus });
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
    } catch (error) {
      console.error("Failed to update status:", error);
      alert("Error updating status. Please try again.");
    }
  };

  // Route protection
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

      {/* Tabs */}
      <div className="admin-tabs">
        <button
          onClick={() => setActiveTab("add-product")}
          className={`admin-tab-btn ${activeTab === "add-product" ? "active" : ""}`}
        >
          <FiPlus size={16} />
          <span>Add Product</span>
        </button>
        <button
          onClick={() => setActiveTab("manage-orders")}
          className={`admin-tab-btn ${activeTab === "manage-orders" ? "active" : ""}`}
        >
          <FiList size={16} />
          <span>Manage Orders ({orders.length})</span>
        </button>
      </div>

      {/* ─── ADD PRODUCT TAB ─── */}
      {activeTab === "add-product" && (
        <div className="admin-product-form-box glass-panel animate-fade-in">
          <h2>Add New Product to Catalog</h2>

          {formSuccess && <div className="admin-alert success">{formSuccess}</div>}
          {formError && <div className="admin-alert error">{formError}</div>}

          <form onSubmit={handleAddProduct} className="admin-product-form">

            {/* Basic Info */}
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
                  <option value="Electronics">Electronics</option>
                  <option value="Apparel">Apparel</option>
                  <option value="Lifestyle">Lifestyle</option>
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

      {/* ─── MANAGE ORDERS TAB ─── */}
      {activeTab === "manage-orders" && (
        <div className="admin-orders-list-box glass-panel animate-fade-in">
          <h2>Customer Orders Dashboard</h2>

          {loadingOrders ? (
            <div className="admin-orders-loading">
              <div className="admin-spinner"></div>
              <p>Loading orders from Firestore...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="admin-orders-empty">
              <FiShoppingBag size={48} className="empty-orders-icon" />
              <h3>No Orders Placed Yet</h3>
              <p>Customer checkouts will appear here once transactions occur.</p>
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
                      <td className="order-total-td">${order.totalAmount.toFixed(2)}</td>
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
    </div>
  );
}
