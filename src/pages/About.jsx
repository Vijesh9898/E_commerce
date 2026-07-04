import React from "react";
import { Link } from "react-router-dom";
import { FiCompass, FiShield, FiSend, FiShoppingBag, FiArrowLeft } from "react-icons/fi";
import "./About.css";

export default function About() {
  return (
    <div className="about-page-container container animate-fade-in">
      <Link to="/" className="back-link">
        <FiArrowLeft size={16} />
        <span>Back to Storefront</span>
      </Link>

      <div className="about-card glass-panel">
        <div className="about-hero">
          <span className="about-badge">ABOUT NEBULA STORE</span>
          <h1>Designing the Future of Retail</h1>
          <p>
            Nebula Store is a design-led storefront curated for enthusiasts of high-quality electronics, 
            premium streetwear apparel, and design-led lifestyle accessories.
          </p>
        </div>

        <div className="about-grid">
          <div className="about-info-block">
            <div className="about-icon-box cyan">
              <FiCompass size={24} />
            </div>
            <h3>Curated Quality</h3>
            <p>
              We source and produce only premium goods featuring clean aesthetics, robust build quality, 
              and state-of-the-art materials. Every piece in our store is carefully chosen.
            </p>
          </div>

          <div className="about-info-block">
            <div className="about-icon-box purple">
              <FiShield size={24} />
            </div>
            <h3>Customer First</h3>
            <p>
              With fast, secure checkouts powered by Firebase, instant support, and hassle-free 
              returns, our shopping experience is crafted to satisfy the most demanding shoppers.
            </p>
          </div>

          <div className="about-info-block">
            <div className="about-icon-box amber">
              <FiSend size={24} />
            </div>
            <h3>Global Delivery</h3>
            <p>
              We ship worldwide with tracking numbers and carbon-neutral courier partnerships. 
              Get your premium accessories delivered safely to your doorstep.
            </p>
          </div>
        </div>

        <div className="about-footer-cta border-top">
          <h2>Ready to discover premium goods?</h2>
          <Link to="/" className="btn btn-primary cta-btn">
            <FiShoppingBag size={16} />
            Start Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
