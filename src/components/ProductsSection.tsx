'use client';

import React from 'react';
import { Product, getWhatsAppOrderUrl } from '@/lib/store';

interface ProductsSectionProps {
  products: Product[];
  activeFilter: string;
  onFilterChange: (filter: string) => void;
  onOpenProductModal: (productCode: string) => void;
}

export const ProductsSection: React.FC<ProductsSectionProps> = ({
  products,
  activeFilter,
  onFilterChange,
  onOpenProductModal,
}) => {
  // Deduplicate products by ID or productCode
  const uniqueProductsMap = new Map<string, Product>();
  products.forEach(p => {
    const key = p.id || p.productCode;
    if (key) {
      uniqueProductsMap.set(key, p);
    }
  });
  const uniqueProducts = Array.from(uniqueProductsMap.values());

  let filtered = uniqueProducts;
  if (activeFilter === 'featured') {
    filtered = uniqueProducts.filter(p => p.featured || p.bestSeller || p.newArrival);
  } else if (activeFilter === 'graph') {
    filtered = uniqueProducts.filter(p => {
      const cat = (p.category || '').toLowerCase();
      return cat.includes('graph') || cat.includes('led');
    });
  } else if (activeFilter === 'geometry') {
    filtered = uniqueProducts.filter(p => {
      const cat = (p.category || '').toLowerCase();
      return cat.includes('geometry') || cat.includes('math') || cat.includes('board') || cat.includes('educational');
    });
  } else if (activeFilter !== 'all') {
    filtered = uniqueProducts.filter(p => (p.category || '').toLowerCase() === activeFilter.toLowerCase());
  }

  return (
    <section className="section products-section" id="products">
      <div className="container">
        <div className="catalog-header-wrapper reveal-on-scroll">
          <div>
            <span className="section-badge">
              <i className="fa-solid fa-boxes-stacked"></i> Main Product Showcase
            </span>
            <h2 className="section-title">Educational Teaching Aids & Equipment Catalog</h2>
            <p className="section-desc">Physical tools engineered to build deep intuitive understanding in Maths & Physics.</p>
          </div>
          <div className="catalog-filters" id="catalogFilters">
            <button
              className={`filter-btn ${activeFilter === 'all' ? 'active' : ''}`}
              onClick={() => onFilterChange('all')}
            >
              All Teaching Aids ({uniqueProducts.length})
            </button>
            <button
              className={`filter-btn ${activeFilter === 'featured' ? 'active' : ''}`}
              onClick={() => onFilterChange('featured')}
            >
              Featured Aids
            </button>
            <button
              className={`filter-btn ${activeFilter === 'graph' ? 'active' : ''}`}
              onClick={() => onFilterChange('graph')}
            >
              Graph & LED Boards
            </button>
            <button
              className={`filter-btn ${activeFilter === 'geometry' ? 'active' : ''}`}
              onClick={() => onFilterChange('geometry')}
            >
              Wooden Geometry
            </button>
          </div>
        </div>

        {/* Fixed-Height Vertical Scroll Container for Product Showcase */}
        <div className="products-vertical-scroll-container">
          <div className="products-grid vertical-grid" id="productsGrid">
            {filtered.map(product => {
              let badgeHTML = null;
              if (product.featured && product.bestSeller) {
                badgeHTML = (
                  <div className="product-badge badge-featured">
                    <i className="fa-solid fa-star"></i> Featured & Best Seller
                  </div>
                );
              } else if (product.featured) {
                badgeHTML = (
                  <div className="product-badge badge-featured">
                    <i className="fa-solid fa-award"></i> Featured
                  </div>
                );
              } else if (product.newArrival) {
                badgeHTML = (
                  <div className="product-badge badge-new">
                    <i className="fa-solid fa-sparkles"></i> New Arrival
                  </div>
                );
              }

              const waLink = getWhatsAppOrderUrl(product.productCode, products);

              return (
                <article key={product.id || product.productCode} className="product-card">
                  {badgeHTML}
                  <div className="product-img-box">
                    <img src={product.image} alt={product.name} className="product-img" />
                  </div>
                  <div className="product-card-body">
                    <div className="product-category-tag">{product.category}</div>
                    <h3 className="product-name">{product.name}</h3>

                    <div className="product-meta-row">
                      <span className="price-tag-big">{product.priceFormatted}</span>
                      <span className="stock-tag-sm">{product.stockStatus}</span>
                    </div>

                    <div className="product-card-actions">
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => onOpenProductModal(product.productCode)}
                      >
                        <i className="fa-solid fa-circle-info"></i> More Details
                      </button>
                      <a href={waLink} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-sm">
                        <i className="fa-brands fa-whatsapp"></i> WhatsApp
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: '16px' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            <i className="fa-solid fa-arrow-down-up-across-line" style={{ marginRight: '6px', color: 'var(--brand-gold)' }}></i>
            Scroll top-to-bottom inside the product box to explore all teaching aids.
          </span>
        </div>
      </div>
    </section>
  );
};
