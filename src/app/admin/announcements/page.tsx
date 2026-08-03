'use client';

import React, { useState, useEffect } from 'react';
import { Modals } from '@/components/Modals';
import {
  Announcement,
  getStoredAnnouncements,
  subscribeFirestoreAnnouncements,
  saveAnnouncementToFirestore,
  deleteAnnouncementFromFirestore,
  saveAnnouncements,
  subscribeAuthState,
  isAdminEmail,
} from '@/lib/store';
import { useRouter } from 'next/navigation';
import { User } from 'firebase/auth';

export default function AdminAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    setAnnouncements(getStoredAnnouncements());
    const unsubAuth = subscribeAuthState((user) => {
      setAuthLoading(false);
      if (user && isAdminEmail(user.email)) {
        setCurrentUser(user);
      } else {
        setCurrentUser(null);
        router.push('/admin/login');
      }
    });
    const unsubAnnouncements = subscribeFirestoreAnnouncements((live) => setAnnouncements(live));
    return () => {
      unsubAuth();
      unsubAnnouncements();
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

  return (
    <div>
      <Modals
        selectedProduct={null}
        onCloseProductModal={() => {}}
        products={[]}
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
        announcements={announcements}
        banners={[]}
        onUpdateProduct={async () => false}
        onDeleteProduct={async () => false}
        onAddProduct={async () => false}
        onUpdateAnnouncement={handleUpdateAnnouncement}
        onTogglePublishAnnouncement={handleTogglePublishAnnouncement}
        onDeleteAnnouncement={handleDeleteAnnouncement}
        onAddAnnouncement={handleAddAnnouncement}
        onAddBanner={() => {}}
        onDeleteBanner={() => {}}
        embeddedAdminView={true}
      />
    </div>
  );
}
