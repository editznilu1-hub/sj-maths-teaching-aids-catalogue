'use client';

import React, { useState, useEffect } from 'react';
import '@/app/globals.css';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { subscribeAuthState, logoutAdminUser } from '@/lib/store';
import { useRouter } from 'next/navigation';

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const unsub = subscribeAuthState((user) => {
      setIsAdminLoggedIn(!!user);
    });
    return () => unsub();
  }, []);

  // Smooth lightweight scroll-reveal observer
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Respect user reduced-motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      document.querySelectorAll('.reveal-on-scroll').forEach((el) => {
        el.classList.add('is-visible');
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    const observeElements = () => {
      const elements = document.querySelectorAll('.reveal-on-scroll');
      elements.forEach((el) => observer.observe(el));
    };

    observeElements();

    // Re-check after mount in case dynamic cards load
    const timer = setTimeout(observeElements, 400);

    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  const handleOpenAdminPortal = () => {
    if (isAdminLoggedIn) {
      router.push('/admin/dashboard');
    } else {
      router.push('/admin/login');
    }
  };

  const handleAdminLogout = async () => {
    try {
      await logoutAdminUser();
    } catch (e) {}
    setIsAdminLoggedIn(false);
    alert('Admin logged out successfully.');
  };

  return (
    <>
      {/* Public Navbar & Mobile Navigation Menu */}
      <Navbar
        isAdminLoggedIn={isAdminLoggedIn}
        onOpenAdminPortal={handleOpenAdminPortal}
        onAdminLogout={handleAdminLogout}
      />

      {children}

      {/* Public Footer */}
      <Footer />
    </>
  );
}
