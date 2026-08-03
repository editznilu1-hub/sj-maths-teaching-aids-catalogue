'use client';

import React, { useState, useEffect } from 'react';
import { Modals } from '@/components/Modals';
import {
  Product,
  Announcement,
  Banner,
  AdminConfig,
  getStoredProducts,
  getStoredAnnouncements,
  getStoredBanners,
  getAdminConfig,
  subscribeFirestoreProducts,
  subscribeFirestoreAnnouncements,
  subscribeFirestoreBanners,
  subscribeFirestoreAdminConfig,
  subscribeAuthState,
  loginAdminUser,
  logoutAdminUser,
  sendAdminPasswordResetEmail,
  changeAdminPassword,
  saveProductToFirestore,
  deleteProductFromFirestore,
  generateProductCode,
  saveProducts,
  saveAnnouncementToFirestore,
  deleteAnnouncementFromFirestore,
  saveAnnouncements,
  saveBanners,
  isAdminEmail,
} from '@/lib/store';
import { User } from 'firebase/auth';
import { useRouter } from 'next/navigation';

export default function AdminDashboardPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [adminConfig, setAdminConfig] = useState<AdminConfig>({ username: 'admin', email: '', password: '' });
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    setProducts(getStoredProducts());
    setAnnouncements(getStoredAnnouncements());
    setBanners(getStoredBanners());
    setAdminConfig(getAdminConfig());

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
    const unsubAnnouncements = subscribeFirestoreAnnouncements((live) => setAnnouncements(live));
    const unsubBanners = subscribeFirestoreBanners((live) => setBanners(live));
    const unsubAdmin = subscribeFirestoreAdminConfig((live) => setAdminConfig(live));

    return () => {
      unsubAuth();
      unsubProducts();
      unsubAnnouncements();
      unsubBanners();
      unsubAdmin();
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

  const handleAdminLogout = async () => {
    await logoutAdminUser();
    router.push('/admin/login');
  };

  const handleForgotPassword = async (email: string): Promise<boolean> => {
    await sendAdminPasswordResetEmail(email);
    return true;
  };

  const handleUpdateAdminPassword = async (currentPass: string, newPass: string): Promise<boolean> => {
    await changeAdminPassword(currentPass, newPass);
    return true;
  };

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
      setProducts(updated);
      saveProducts(updated);
      return true;
    }
    return false;
  };

  const handleDeleteProduct = async (code: string): Promise<boolean> => {
    await deleteProductFromFirestore(code);
    const updated = products.filter((p) => p.productCode !== code && p.id !== code);
    setProducts(updated);
    saveProducts(updated);
    return true;
  };

  const handleAddProduct = async (prodData: Omit<Product, 'id' | 'priceFormatted'>): Promise<boolean> => {
    const autoCode = generateProductCode(products);
    const numPrice = Number(prodData.price) || 1600;
    const newProd: Product = {
      ...prodData,
      id: prodData.productCode || autoCode,
      productCode: prodData.productCode || autoCode,
      price: numPrice,
      priceFormatted: `LKR ${numPrice.toLocaleString()}`,
    };
    await saveProductToFirestore(newProd);
    return true;
  };

  const handleUpdateAnnouncement = async (id: string, fields: Partial<Announcement>): Promise<boolean> => {
    let updatedItem: Announcement | null = null;
    const updated = announcements.map((a) => {
      if (a.id === id) {
        const item = { ...a, ...fields };
        updatedItem = item;
        return item;
      }
      return a;
    });
    if (updatedItem) {
      await saveAnnouncementToFirestore(updatedItem);
      setAnnouncements(updated);
      saveAnnouncements(updated);
      return true;
    }
    return false;
  };

  const handleTogglePublishAnnouncement = async (id: string): Promise<boolean> => {
    let updatedItem: Announcement | null = null;
    const updated = announcements.map((a) => {
      if (a.id === id) {
        const item = { ...a, published: !a.published };
        updatedItem = item;
        return item;
      }
      return a;
    });
    if (updatedItem) {
      await saveAnnouncementToFirestore(updatedItem);
      setAnnouncements(updated);
      saveAnnouncements(updated);
      return true;
    }
    return false;
  };

  const handleDeleteAnnouncement = async (id: string): Promise<boolean> => {
    await deleteAnnouncementFromFirestore(id);
    const updated = announcements.filter((a) => a.id !== id);
    setAnnouncements(updated);
    saveAnnouncements(updated);
    return true;
  };

  const handleAddAnnouncement = async (ancData: Omit<Announcement, 'id' | 'published' | 'order'>): Promise<boolean> => {
    const newAnc: Announcement = {
      ...ancData,
      id: `anc-${Date.now()}`,
      published: true,
      order: announcements.length + 1,
    };
    await saveAnnouncementToFirestore(newAnc);
    return true;
  };

  const handleAddBanner = (bannerData: Omit<Banner, 'id' | 'contactNumber'>) => {
    const newBanner: Banner = {
      ...bannerData,
      id: `banner-${Date.now()}`,
      contactNumber: '078 9095038',
    };
    const updated = [...banners, newBanner];
    setBanners(updated);
    saveBanners(updated);
  };

  const handleDeleteBanner = (id: string) => {
    const updated = banners.filter((b) => b.id !== id);
    setBanners(updated);
    saveBanners(updated);
  };

  return (
    <div style={{ width: '100%' }}>
      <Modals
        selectedProduct={null}
        onCloseProductModal={() => {}}
        products={products}
        selectedPoster={null}
        onClosePosterModal={() => {}}
        showAdminLogin={false}
        onCloseAdminLogin={() => {}}
        onAdminLoginSubmit={async () => false}
        onForgotPassword={handleForgotPassword}
        showAdminDashboard={true}
        onCloseAdminDashboard={() => router.push('/')}
        onAdminLogout={handleAdminLogout}
        adminConfig={adminConfig}
        onUpdateAdminPassword={handleUpdateAdminPassword}
        currentUserEmail={currentUser?.email}
        announcements={announcements}
        banners={banners}
        onUpdateProduct={handleUpdateProduct}
        onDeleteProduct={handleDeleteProduct}
        onAddProduct={handleAddProduct}
        onUpdateAnnouncement={handleUpdateAnnouncement}
        onTogglePublishAnnouncement={handleTogglePublishAnnouncement}
        onDeleteAnnouncement={handleDeleteAnnouncement}
        onAddAnnouncement={handleAddAnnouncement}
        onAddBanner={handleAddBanner}
        onDeleteBanner={handleDeleteBanner}
        embeddedAdminView={true}
      />
    </div>
  );
}
