import React from "react";
import "./LoadingSplash.css";

export default function LoadingSplash() {
  return (
    <div className="splash-container">
      <div className="splash-content">
        <div className="splash-logo-wrap">
          <span className="splash-logo-symbol">▲</span>
          {/* Animated concentric rings */}
          <div className="splash-ring r1"></div>
          <div className="splash-ring r2"></div>
        </div>
        <h1 className="splash-brand">NEBULA<span className="brand-accent">STORE</span></h1>
        <p className="splash-tagline">Premium Lifestyle & Tech Store</p>
        <div className="splash-bar">
          <div className="splash-bar-progress"></div>
        </div>
      </div>
    </div>
  );
}
