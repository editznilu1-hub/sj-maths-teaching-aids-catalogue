'use client';

import React from 'react';

export const HeroSection: React.FC = () => {
  return (
    <section className="hero-section" id="home">
      <div className="container hero-container">
        <div className="hero-text-content reveal-on-scroll">
          <div className="badge-pill">
            <i className="fa-solid fa-building-columns"></i> Premier Tuition Center & Teaching Aid Store
          </div>
          <h1 className="hero-title">
            Empowering Students with <span className="gradient-text">Maths & Science Excellence</span>
          </h1>
          <p className="hero-description">
            Welcome to <strong>SJ Science & Maths Institution</strong>. We combine expert private tuition for school students with in-house custom-built LED function graph boards and tactile wooden geometry models.
          </p>

          <div className="hero-cta-group">
            <a href="#products" className="btn btn-hero-primary" id="btnHeroExploreStore">
              <i className="fa-solid fa-store"></i> Explore Educational Store
            </a>
            <a href="#tuition" className="btn btn-hero-secondary" id="btnHeroTuitionInfo">
              <i className="fa-solid fa-chalkboard-user"></i> Tuition Classes Info
            </a>
            <a
              href="https://wa.me/94789095038?text=Hello%20SJ%20Science%20%26%20Maths%20Institution,%0A%0AI%20am%20interested%20in%20your%20tuition%20classes%20and%20teaching%20aids."
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp"
              id="btnHeroWhatsapp"
            >
              <i className="fa-brands fa-whatsapp"></i> Call / WhatsApp: 078 9095038
            </a>
          </div>
        </div>

        <div className="hero-image-frame reveal-on-scroll" id="heroImgFrame">
          <img
            src="/images/hero-bg.png"
            alt="Mathematics and Science Classroom Learning Environment"
            className="hero-main-img"
            id="heroMainImg"
          />
        </div>
      </div>
    </section>
  );
};
