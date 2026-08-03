'use client';

import React, { useState, useEffect } from 'react';
import { Modals } from '@/components/Modals';
import {
  Product,
  getStoredProducts,
  subscribeFirestoreProducts,
  saveProductToFirestore,
  deleteProductFromFirestore,
  generateProductCode,
  getNextProductOrder,
  saveProducts,
  subscribeAuthState,
  sortProducts,
  isAdminEmail,
} from '@/lib/store';
import { useRouter } from 'next/navigation';
import { User } from 'firebase/auth';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    setProducts(getStoredProducts());
    const unsubAuth = subscribeAuthState((user) => {
      setAuthLoading(false);
      if (user && isAdminEmail(user.email)) {
        setCurrentUser(user);
      } else {
        setCurrentUser(null);
        router.push('/admin/login');
      }
    });
    const unsubProducts = subscribeFirestoreProducts((live) => setProducts(live));
    return () => {
      unsubAuth();
      unsubProducts();
    };
  }, [router]);

  if (authLoading) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--brand-gold)', background: '#0B0F19' }}>
        <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: '2.5rem', marginBottom: '16px' }}></i>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Verifying Admin Authentication...</p>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--brand-rose)', background: '#0B0F19' }}>
        <i className="fa-solid fa-right-from-bracket fa-bounce" style={{ fontSize: '2.5rem', marginBottom: '16px' }}></i>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Logging out... Redirecting to Admin Login</p>
      </div>
    );
  }

  const handleUpdateProduct = async (code: string, fields: Partial<Product>): Promise<boolean> => {
    let updatedItem: Product | null = null;
    const updated = products.map((p) => {
      if (p.productCode === code || p.id === code) {
        const item = { ...p, ...fields };
        if (fields.price !== undefined) {
          item.price = Number(fields.price);
          item.priceFormatted = `LKR ${item.price.toLocaleString()}`;
        }
        updatedItem = item;
        return item;
      }
      return p;
    });
    if (updatedItem) {
      await saveProductToFirestore(updatedItem);
      const sorted = sortProducts(updated);
      setProducts(sorted);
      saveProducts(sorted);
      return true;
    }
    return false;
  };

  const handleDeleteProduct = async (code: string): Promise<boolean> => {
    await deleteProductFromFirestore(code);
    const updated = products.filter((p) => p.productCode !== code && p.id !== code);
    const sorted = sortProducts(updated);
    setProducts(sorted);
    saveProducts(sorted);
    return true;
  };

  const handleAddProduct = async (prodData: Omit<Product, 'id' | 'priceFormatted'>): Promise<boolean> => {
    const autoCode = generateProductCode(products);
    const orderNum = getNextProductOrder(products);
    const numPrice = Number(prodData.price) || 1600;
    const newProd: Product = {
      ...prodData,
      id: prodData.productCode || autoCode,
      productCode: prodData.productCode || autoCode,
      price: numPrice,
      priceFormatted: `LKR ${numPrice.toLocaleString()}`,
      order: orderNum,
      productNumber: orderNum,
    };
    await saveProductToFirestore(newProd);
    return true;
  };

  return (
    <div>
      <Modals
        selectedProduct={null}
        onCloseProductModal={() => {}}
        products={products}
        selectedPoster={null}
        onClosePosterModal={() => {}}
        showAdminLogin={false}
        onCloseAdminLogin={() => {}}
        onAdminLoginSubmit={async () => false}
        onForgotPassword={async () => false}
        showAdminDashboard={true}
        onCloseAdminDashboard={() => router.push('/')}
        onAdminLogout={() => {}}
        adminConfig={{ username: '', email: '', password: '' }}
        onUpdateAdminPassword={async () => false}
        announcements={[]}
        banners={[]}
        onUpdateProduct={handleUpdateProduct}
        onDeleteProduct={handleDeleteProduct}
        onAddProduct={handleAddProduct}
        onUpdateAnnouncement={async () => false}
        onTogglePublishAnnouncement={async () => false}
        onDeleteAnnouncement={async () => false}
        onAddAnnouncement={async () => false}
        onAddBanner={() => {}}
        onDeleteBanner={() => {}}
        embeddedAdminView={true}
      />
    </div>
  );
}
