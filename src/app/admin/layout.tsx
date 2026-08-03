'use client';

import React, { useState, useEffect } from 'react';
import '@/app/globals.css';
import { subscribeAuthState, logoutAdminUser, isAdminEmail } from '@/lib/store';
import { useRouter, usePathname } from 'next/navigation';
import { User } from 'firebase/auth';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const unsub = subscribeAuthState((user) => {
      if (user && isAdminEmail(user.email)) {
        setCurrentUser(user);
      } else {
        setCurrentUser(null);
        if (pathname !== '/admin/login') {
          router.push('/admin/login');
        }
      }
    });
    return () => unsub();
  }, [pathname, router]);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMobileMenuOpen(false);
      }
    };
    const handleResize = () => {
      if (window.innerWidth > 768) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await logoutAdminUser();
    } catch (e) {}
    setIsMobileMenuOpen(false);
    router.push('/admin/login');
  };

  return (
    <div className="admin-layout-root" style={{ minHeight: '100vh', background: '#0B0F19', color: 'var(--text-main)', padding: '16px', position: 'relative' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 20px', background: 'rgba(19, 27, 46, 0.95)', border: '1px solid var(--border-color)', borderRadius: '14px', marginBottom: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.5)', position: 'relative', zIndex: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <a href="/admin/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
            <img src="/images/Logo.png" alt="SJ Logo" style={{ height: '36px', width: 'auto' }} />
            <div>
              <h2 style={{ fontSize: '1rem', color: 'var(--brand-gold)', margin: 0, fontWeight: 800 }}>
                SJ SCIENCE & MATHS
              </h2>
              <span style={{ fontSize: '0.7rem', color: 'var(--brand-sky)', letterSpacing: '0.5px', fontWeight: 700, textTransform: 'uppercase' }}>
                Protected Admin Portal
              </span>
            </div>
          </a>
        </div>

        <div className="admin-desktop-actions" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {currentUser && (
            <span style={{ fontSize: '0.8rem', color: 'var(--brand-emerald)', background: 'rgba(16, 185, 129, 0.1)', padding: '5px 12px', borderRadius: '20px', border: '1px solid rgba(16, 185, 129, 0.3)', fontWeight: 600 }}>
              <i className="fa-solid fa-user-shield" style={{ marginRight: '6px' }}></i>
              Admin Authenticated
            </span>
          )}
          <a href="/" className="btn btn-outline btn-sm" style={{ color: 'var(--brand-sky)', borderColor: 'rgba(56,189,248,0.4)', fontSize: '0.8rem' }}>
            <i className="fa-solid fa-house"></i> Public Website
          </a>
          {currentUser && (
            <button className="btn btn-outline btn-sm" onClick={handleLogout} style={{ color: 'var(--brand-rose)', borderColor: 'rgba(244,63,94,0.4)', fontSize: '0.8rem' }}>
              <i className="fa-solid fa-right-from-bracket"></i> Logout
            </button>
          )}
        </div>

        <button className="admin-mobile-toggle-btn" onClick={() => setIsMobileMenuOpen((prev) => !prev)} aria-label={isMobileMenuOpen ? 'Close Admin Menu' : 'Open Admin Menu'} style={{ display: 'none', background: 'rgba(255, 255, 255, 0.08)', border: '1px solid var(--border-color)', color: 'var(--brand-gold)', fontSize: '1.2rem', padding: '8px 12px', borderRadius: '8px', cursor: 'pointer', zIndex: 50 }}>
          <i className={`fa-solid ${isMobileMenuOpen ? 'fa-xmark' : 'fa-bars'}`}></i>
        </button>
      </header>

      {currentUser && (
        <nav className="admin-desktop-nav" style={{ display: 'flex', gap: '8px', marginBottom: '20px', background: 'rgba(19, 27, 46, 0.6)', padding: '10px 14px', borderRadius: '12px', border: '1px solid var(--border-color)', flexWrap: 'wrap' }}>
          <a href="/admin/dashboard" className={`btn btn-sm ${pathname === '/admin/dashboard' || pathname === '/admin' ? 'btn-primary' : 'btn-outline'}`}>
            <i className="fa-solid fa-gauge"></i> Admin Dashboard
          </a>
          <a href="/admin/products" className={`btn btn-sm ${pathname === '/admin/products' ? 'btn-primary' : 'btn-outline'}`}>
            <i className="fa-solid fa-boxes-stacked"></i> Product Management
          </a>
          <a href="/admin/announcements" className={`btn btn-sm ${pathname === '/admin/announcements' ? 'btn-primary' : 'btn-outline'}`}>
            <i className="fa-solid fa-bullhorn"></i> Announcement Management
          </a>
        </nav>
      )}

      {isMobileMenuOpen && (
        <div className="admin-mobile-backdrop" onClick={() => setIsMobileMenuOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0, 0, 0, 0.75)', backdropFilter: 'blur(4px)', zIndex: 998, display: 'flex', justifyContent: 'flex-end' }}>
          <div className="admin-mobile-drawer" onClick={(e) => e.stopPropagation()} style={{ width: '280px', height: '100%', background: 'var(--bg-card)', borderLeft: '1px solid var(--border-color)', padding: '24px 20px', display: 'flex', flexDirection: 'column', boxShadow: '-10px 0 30px rgba(0, 0, 0, 0.8)', position: 'relative', zIndex: 999 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <img src="/images/Logo.png" alt="SJ Logo" style={{ height: '32px' }} />
                <span style={{ color: 'var(--brand-gold)', fontWeight: 800, fontSize: '0.95rem' }}>Admin Menu</span>
              </div>
              <button onClick={() => setIsMobileMenuOpen(false)} aria-label="Close Admin Menu" style={{ background: 'rgba(244, 63, 94, 0.15)', border: '1px solid rgba(244, 63, 94, 0.4)', color: 'var(--brand-rose)', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', cursor: 'pointer', transition: 'all 0.2s ease' }}>
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
              <a href="/admin/dashboard" onClick={() => setIsMobileMenuOpen(false)} className={`btn ${pathname === '/admin/dashboard' || pathname === '/admin' ? 'btn-primary' : 'btn-outline'}`} style={{ justifyContent: 'flex-start', padding: '12px 16px' }}>
                <i className="fa-solid fa-gauge" style={{ width: '20px' }}></i> Admin Dashboard
              </a>
              <a href="/admin/products" onClick={() => setIsMobileMenuOpen(false)} className={`btn ${pathname === '/admin/products' ? 'btn-primary' : 'btn-outline'}`} style={{ justifyContent: 'flex-start', padding: '12px 16px' }}>
                <i className="fa-solid fa-boxes-stacked" style={{ width: '20px' }}></i> Product Management
              </a>
              <a href="/admin/announcements" onClick={() => setIsMobileMenuOpen(false)} className={`btn ${pathname === '/admin/announcements' ? 'btn-primary' : 'btn-outline'}`} style={{ justifyContent: 'flex-start', padding: '12px 16px' }}>
                <i className="fa-solid fa-bullhorn" style={{ width: '20px' }}></i> Announcement Management
              </a>
              <a href="/" onClick={() => setIsMobileMenuOpen(false)} className="btn btn-outline" style={{ justifyContent: 'flex-start', padding: '12px 16px', color: 'var(--brand-sky)', borderColor: 'rgba(56,189,248,0.4)', marginTop: 'auto' }}>
                <i className="fa-solid fa-house" style={{ width: '20px' }}></i> Public Website
              </a>
              {currentUser && (
                <button onClick={handleLogout} className="btn btn-outline" style={{ justifyContent: 'flex-start', padding: '12px 16px', color: 'var(--brand-rose)', borderColor: 'rgba(244,63,94,0.4)' }}>
                  <i className="fa-solid fa-right-from-bracket" style={{ width: '20px' }}></i> Logout Admin
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <main>{children}</main>
    </div>
  );
}
