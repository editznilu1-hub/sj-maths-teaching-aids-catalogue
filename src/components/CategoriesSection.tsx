'use client';

import React from 'react';

interface CategoriesSectionProps {
  onSelectCategory: (category: 'graph' | 'geometry') => void;
}

export const CategoriesSection: React.FC<CategoriesSectionProps> = ({ onSelectCategory }) => {
  const handleCategoryClick = (cat: 'graph' | 'geometry') => {
    onSelectCategory(cat);
    const elem = document.getElementById('products');
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="section categories-section" id="categories">
      <div className="container">
        <div className="section-header center">
          <span className="section-badge">
            <i className="fa-solid fa-layer-group"></i> Teaching Aid Categories
          </span>
          <h2 className="section-title">Explore Learning Models by Subject</h2>
          <p className="section-desc">Browse our specialized collections engineered for secondary and high school mathematics curricula.</p>
        </div>

        <div className="inst-cards-grid">
          <div
            className="inst-feature-card"
            onClick={() => handleCategoryClick('graph')}
            style={{ cursor: 'pointer' }}
          >
            <div className="inst-icon">
              <i className="fa-solid fa-chart-line"></i>
            </div>
            <h3>Graph Display Boards</h3>
            <p>
              LED illuminated Cartesian coordinate display boards for linear equations, quadratic parabolas, and gradient analysis. <strong>Price: LKR 5,000</strong>
            </p>
          </div>

          <div
            className="inst-feature-card"
            onClick={() => handleCategoryClick('geometry')}
            style={{ cursor: 'pointer' }}
          >
            <div className="inst-icon blue">
              <i className="fa-solid fa-shapes"></i>
            </div>
            <h3>Educational Geometry Boards</h3>
            <p>
              Solid wooden teaching kits featuring regular hexagons, bilateral symmetric shapes, quadrilaterals, and transversal angle sectors. <strong>Price: LKR 1,600</strong>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
