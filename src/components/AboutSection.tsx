'use client';

import React from 'react';

export const AboutSection: React.FC = () => {
  return (
    <section className="section about-section" id="about">
      <div className="container grid-2-col">
        <div className="about-image-column reveal-on-scroll">
          <div
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: '20px',
              padding: '40px',
              textAlign: 'center',
            }}
          >
            <img
              src="/images/Logo.png"
              alt="SJ Institution Logo"
              style={{ maxWidth: '260px', margin: '0 auto' }}
            />
          </div>
        </div>
        <div className="about-text-column reveal-on-scroll">
          <span className="section-badge">
            <i className="fa-solid fa-building-columns"></i> Institution Profile
          </span>
          <h2 className="section-title">About SJ Science & Maths Institution</h2>
          <p>
            Founded as a center of mathematical and scientific excellence, <strong>SJ Science & Maths Institution</strong> delivers expert tuition while designing hands-on educational teaching aids that bring formulas into the real world.
          </p>
          <p style={{ marginTop: '12px' }}>
            Our teaching aids are used across school classrooms and private study setups, empowering students to visualize geometry, set theory, and coordinate graphs effortlessly.
          </p>
        </div>
      </div>
    </section>
  );
};
