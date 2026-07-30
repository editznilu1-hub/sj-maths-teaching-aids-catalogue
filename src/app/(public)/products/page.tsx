'use client';

import React, { useState, useEffect } from 'react';
import { ProductsSection } from '@/components/ProductsSection';
import { Modals } from '@/components/Modals';
import { Product, getStoredProducts, subscribeFirestoreProducts } from '@/lib/store';

export default function PublicProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [selectedProductCode, setSelectedProductCode] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    setProducts(getStoredProducts());

    const unsub = subscribeFirestoreProducts((live) => {
      setProducts(live);
      setIsLoading(false);
    });

    return () => unsub();
  }, []);

  const selectedProduct = selectedProductCode
    ? products.find((p) => p.productCode === selectedProductCode || p.id === selectedProductCode) || null
    : null;

  return (
    <main style={{ paddingTop: 'calc(var(--nav-height) + 20px)', minHeight: '80vh' }}>
      {isLoading && products.length === 0 ? (
        <div className="container" style={{ padding: '60px 0', textAlign: 'center' }}>
          <i
            className="fa-solid fa-spinner fa-spin"
            style={{ fontSize: '2.4rem', color: 'var(--brand-gold)', marginBottom: '16px' }}
          ></i>
          <h3 style={{ color: 'var(--text-main)', fontSize: '1.2rem', marginBottom: '8px' }}>
            Loading Educational Products...
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Fetching live teaching aids from SJ Institution Firestore catalog.
          </p>
        </div>
      ) : (
        <ProductsSection
          products={products}
          activeFilter={activeFilter}
          onFilterChange={(filter) => setActiveFilter(filter)}
          onOpenProductModal={(code) => setSelectedProductCode(code)}
        />
      )}

      <Modals
        selectedProduct={selectedProduct}
        onCloseProductModal={() => setSelectedProductCode(null)}
        products={products}
        selectedPoster={null}
        onClosePosterModal={() => {}}
        showAdminLogin={false}
        onCloseAdminLogin={() => {}}
        onAdminLoginSubmit={async () => false}
        onForgotPassword={async () => false}
        showAdminDashboard={false}
        onCloseAdminDashboard={() => setSelectedProductCode(null)}
        onAdminLogout={() => {}}
        adminConfig={{ username: '', email: '', password: '' }}
        onUpdateAdminPassword={async () => false}
        announcements={[]}
        banners={[]}
        onUpdateProduct={async () => false}
        onDeleteProduct={async () => false}
        onAddProduct={async () => false}
        onUpdateAnnouncement={async () => false}
        onTogglePublishAnnouncement={async () => false}
        onDeleteAnnouncement={async () => false}
        onAddAnnouncement={async () => false}
        onAddBanner={() => {}}
        onDeleteBanner={() => {}}
      />
    </main>
  );
}
