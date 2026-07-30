'use client';

import React, { useState, useEffect } from 'react';
import { AnnouncementsSection } from '@/components/AnnouncementsSection';
import { Modals } from '@/components/Modals';
import { Announcement, getStoredAnnouncements, subscribeFirestoreAnnouncements } from '@/lib/store';

export default function PublicAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [selectedPoster, setSelectedPoster] = useState<Announcement | null>(null);

  useEffect(() => {
    setAnnouncements(getStoredAnnouncements());
    const unsub = subscribeFirestoreAnnouncements((live) => setAnnouncements(live));
    return () => unsub();
  }, []);

  return (
    <main style={{ paddingTop: 'calc(var(--nav-height) + 20px)', minHeight: '80vh' }}>
      <AnnouncementsSection
        announcements={announcements}
        onOpenPosterModal={(anc) => setSelectedPoster(anc)}
      />

      <Modals
        selectedProduct={null}
        onCloseProductModal={() => {}}
        products={[]}
        selectedPoster={selectedPoster}
        onClosePosterModal={() => setSelectedPoster(null)}
        showAdminLogin={false}
        onCloseAdminLogin={() => {}}
        onAdminLoginSubmit={async () => false}
        onForgotPassword={async () => false}
        showAdminDashboard={false}
        onCloseAdminDashboard={() => {}}
        onAdminLogout={() => {}}
        adminConfig={{ username: '', email: '', password: '' }}
        onUpdateAdminPassword={async () => false}
        announcements={announcements}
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
