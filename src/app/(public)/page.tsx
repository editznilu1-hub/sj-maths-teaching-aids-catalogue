'use client';

import React, { useState, useEffect } from 'react';
import { HeroSection } from '@/components/HeroSection';
import { InstitutionSection } from '@/components/InstitutionSection';
import { CategoriesSection } from '@/components/CategoriesSection';
import { ProductsSection } from '@/components/ProductsSection';
import { AnnouncementsSection } from '@/components/AnnouncementsSection';
import { SimulatorsSection } from '@/components/SimulatorsSection';
import { AboutSection } from '@/components/AboutSection';
import { ContactSection } from '@/components/ContactSection';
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
} from '@/lib/store';
import { User } from 'firebase/auth';

export default function PublicHomePage() {
  const [isMounted, setIsMounted] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [adminConfig, setAdminConfig] = useState<AdminConfig>({
    username: 'admin',
    email: '',
    password: '',
  });
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Filter state
  const [activeFilter, setActiveFilter] = useState('all');

  // Lightbox Modals
  const [selectedProductCode, setSelectedProductCode] = useState<string | null>(null);
  const [selectedPoster, setSelectedPoster] = useState<Announcement | null>(null);

  useEffect(() => {
    setIsMounted(true);
    setProducts(getStoredProducts());
    setAnnouncements(getStoredAnnouncements());
    setBanners(getStoredBanners());
    setAdminConfig(getAdminConfig());

    const unsubAuth = subscribeAuthState((user) => {
      setCurrentUser(user);
      setIsAdminLoggedIn(!!user);
    });

    const unsubProducts = subscribeFirestoreProducts((liveProducts) => {
      const map = new Map<string, Product>();
      liveProducts.forEach((p) => {
        const key = p.productCode || p.id;
        if (key) map.set(key, p);
      });
      setProducts(Array.from(map.values()));
    });

    const unsubAnnouncements = subscribeFirestoreAnnouncements((liveAnnouncements) => {
      setAnnouncements(liveAnnouncements);
    });

    const unsubBanners = subscribeFirestoreBanners((liveBanners) => {
      setBanners(liveBanners);
    });

    const unsubAdmin = subscribeFirestoreAdminConfig((liveConfig) => {
      setAdminConfig(liveConfig);
    });

    return () => {
      unsubAuth();
      unsubProducts();
      unsubAnnouncements();
      unsubBanners();
      unsubAdmin();
    };
  }, []);

  if (!isMounted) return null;

  const selectedProduct = selectedProductCode
    ? products.find((p) => p.productCode === selectedProductCode || p.id === selectedProductCode) || null
    : null;

  return (
    <main>
      <HeroSection />

      <InstitutionSection />

      <CategoriesSection onSelectCategory={(cat) => setActiveFilter(cat)} />

      <ProductsSection
        products={products}
        activeFilter={activeFilter}
        onFilterChange={(filter) => setActiveFilter(filter)}
        onOpenProductModal={(code) => setSelectedProductCode(code)}
      />

      <AnnouncementsSection
        announcements={announcements}
        onOpenPosterModal={(anc) => setSelectedPoster(anc)}
      />

      <SimulatorsSection />

      <AboutSection />

      <ContactSection products={products} />

      {/* Public Lightbox Modals */}
      <Modals
        selectedProduct={selectedProduct}
        onCloseProductModal={() => setSelectedProductCode(null)}
        products={products}
        selectedPoster={selectedPoster}
        onClosePosterModal={() => setSelectedPoster(null)}
        showAdminLogin={false}
        onCloseAdminLogin={() => {}}
        onAdminLoginSubmit={async () => false}
        onForgotPassword={async () => false}
        showAdminDashboard={false}
        onCloseAdminDashboard={() => {}}
        onAdminLogout={() => {}}
        adminConfig={adminConfig}
        onUpdateAdminPassword={async () => false}
        currentUserEmail={currentUser?.email}
        announcements={announcements}
        banners={banners}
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
