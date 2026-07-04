import React, { useState, useRef } from "react";
import { storage } from "../firebase/config";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { FiUploadCloud, FiLink, FiX, FiImage, FiCheck } from "react-icons/fi";
import "./ImageUpload.css";

/**
 * ImageUpload - Supports two modes:
 *   1. File Upload  – drag-and-drop or click-to-browse, uploads to Firebase Storage
 *   2. URL Input    – paste any image URL directly
 *
 * Props:
 *   onImageReady(url)  – called with the final image URL after upload or URL entry
 *   label              – field label text (default "Product Image")
 *   storageFolder      – Firebase Storage sub-folder (default "products")
 */
export default function ImageUpload({
  onImageReady,
  label = "Product Image",
  storageFolder = "products",
  currentImageUrl = ""
}) {
  const [mode, setMode] = useState("upload"); // "upload" | "url"
  const [dragging, setDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState(currentImageUrl || "");
  const [urlInput, setUrlInput] = useState(currentImageUrl || "");
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(currentImageUrl || "");
  const fileInputRef = useRef(null);

  const handleFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (JPG, PNG, WebP, GIF).");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("File size must be under 10MB.");
      return;
    }
    setError("");

    // Local preview
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(file);

    // Upload to Firebase Storage
    const fileName = `${storageFolder}/${Date.now()}_${file.name.replace(/\s+/g, "_")}`;
    const storageRef = ref(storage, fileName);
    const uploadTask = uploadBytesResumable(storageRef, file);

    setUploading(true);
    setUploadProgress(0);

    uploadTask.on(
      "state_changed",
      (snapshot) => {
        const progress = Math.round(
          (snapshot.bytesTransferred / snapshot.totalBytes) * 100
        );
        setUploadProgress(progress);
      },
      (err) => {
        console.error("Upload error:", err);
        setError("Upload failed. Please check your Firebase Storage rules or try again.");
        setUploading(false);
      },
      async () => {
        const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
        setUploadedUrl(downloadUrl);
        onImageReady(downloadUrl);
        setUploading(false);
        setUploadProgress(100);
      }
    );
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = () => setDragging(false);

  const handleBrowse = (e) => {
    handleFile(e.target.files[0]);
  };

  const handleUrlConfirm = () => {
    if (!urlInput.trim()) {
      setError("Please enter a valid image URL.");
      return;
    }
    setError("");
    setPreview(urlInput.trim());
    setUploadedUrl(urlInput.trim());
    onImageReady(urlInput.trim());
  };

  const handleClear = () => {
    setPreview("");
    setUploadedUrl("");
    setUrlInput("");
    setUploadProgress(0);
    onImageReady("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="image-upload-wrapper">
      <label className="form-label">{label}</label>

      {/* Mode Toggle */}
      <div className="upload-mode-toggle">
        <button
          type="button"
          onClick={() => { setMode("upload"); setError(""); }}
          className={`mode-btn ${mode === "upload" ? "active" : ""}`}
        >
          <FiUploadCloud size={15} />
          Upload File
        </button>
        <button
          type="button"
          onClick={() => { setMode("url"); setError(""); }}
          className={`mode-btn ${mode === "url" ? "active" : ""}`}
        >
          <FiLink size={15} />
          Paste URL
        </button>
      </div>

      {/* File Upload Mode */}
      {mode === "upload" && (
        <div
          className={`drop-zone ${dragging ? "dragging" : ""} ${uploading ? "uploading" : ""}`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => !uploading && fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleBrowse}
            style={{ display: "none" }}
          />
          {uploading ? (
            <div className="upload-progress-area">
              <div className="progress-ring">
                <span className="progress-number">{uploadProgress}%</span>
              </div>
              <p>Uploading to Firebase Storage...</p>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${uploadProgress}%` }} />
              </div>
            </div>
          ) : (
            <>
              <FiUploadCloud size={36} className="drop-icon" />
              <p className="drop-text">Drag & drop image here</p>
              <span className="drop-subtext">or click to browse · JPG, PNG, WebP up to 10MB</span>
            </>
          )}
        </div>
      )}

      {/* URL Input Mode */}
      {mode === "url" && (
        <div className="url-input-row">
          <input
            type="url"
            placeholder="https://example.com/image.jpg"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            className="form-input url-field"
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleUrlConfirm())}
          />
          <button
            type="button"
            onClick={handleUrlConfirm}
            className="btn btn-primary url-confirm-btn"
          >
            <FiCheck size={16} />
            Apply
          </button>
        </div>
      )}

      {/* Error Message */}
      {error && <p className="upload-error">{error}</p>}

      {/* Image Preview */}
      {preview && (
        <div className="image-preview-card">
          <img src={preview} alt="Preview" className="preview-img" onError={() => setError("Could not load image from URL. Check if it's publicly accessible.")} />
          <div className="preview-overlay">
            <button type="button" onClick={handleClear} className="clear-preview-btn" title="Remove image">
              <FiX size={16} />
            </button>
            {uploadedUrl && (
              <span className="upload-success-badge">
                <FiCheck size={12} /> Ready
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
