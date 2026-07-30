'use client';

import React, { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

interface NavbarProps {
  isAdminLoggedIn: boolean;
  onOpenAdminPortal: () => void;
  onAdminLogout: () => void;
}

interface NavItem {
  id: string;
  label: string;
  hash: string;
  route: string;
  icon: string;
  isPrimaryDesktop: boolean;
}

const NAV_ITEMS: NavItem[] = [
  // Primary Desktop Items (Always visible on desktop)
  { id: 'home', label: 'Home', hash: 'home', route: '/', icon: 'fa-solid fa-house', isPrimaryDesktop: true },
  { id: 'products', label: 'Products', hash: 'products', route: '/products', icon: 'fa-solid fa-store', isPrimaryDesktop: true },
  { id: 'announcements', label: 'Announcements', hash: 'announcements', route: '/announcements', icon: 'fa-solid fa-bullhorn', isPrimaryDesktop: true },
  { id: 'events', label: 'Events', hash: 'tuition', route: '/events', icon: 'fa-solid fa-graduation-cap', isPrimaryDesktop: true },

  // Items grouped under "More" Dropdown on Desktop
  { id: 'categories', label: 'Categories', hash: 'categories', route: '/', icon: 'fa-solid fa-layer-group', isPrimaryDesktop: false },
  { id: 'simulators', label: 'Interactive Demos', hash: 'simulators', route: '/', icon: 'fa-solid fa-laptop-code', isPrimaryDesktop: false },
  { id: 'about', label: 'About', hash: 'about', route: '/', icon: 'fa-solid fa-circle-info', isPrimaryDesktop: false },
  { id: 'contact', label: 'Contact', hash: 'contact', route: '/', icon: 'fa-solid fa-envelope', isPrimaryDesktop: false },
];

export const Navbar: React.FC<NavbarProps> = ({
  isAdminLoggedIn,
  onOpenAdminPortal,
  onAdminLogout,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMoreDropdownOpen, setIsMoreDropdownOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('home');

  const headerRef = useRef<HTMLElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((prev) => !prev);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  // Section scroll detection when on Home page
  useEffect(() => {
    if (pathname !== '/') return;

    const sections = NAV_ITEMS.map((item) => item.hash);
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 140;
      for (let i = sections.length - 1; i >= 0; i--) {
        const sectionId = sections[i];
        const el = document.getElementById(sectionId);
        if (el) {
          const top = el.offsetTop;
          if (scrollPosition >= top) {
            setActiveSection(sectionId);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [pathname]);

  // Close menus on click outside
  useEffect(() => {
    const handleClickOutside = (event: Event) => {
      const target = event.target as Node;
      if (headerRef.current && !headerRef.current.contains(target)) {
        setIsMobileMenuOpen(false);
      }
      if (dropdownRef.current && !dropdownRef.current.contains(target)) {
        setIsMoreDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  // Lock body scroll when mobile menu is open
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

  // Close menus on ESC key or window resize
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMobileMenuOpen(false);
        setIsMoreDropdownOpen(false);
      }
    };
    const handleResize = () => {
      if (window.innerWidth > 992) {
        setIsMobileMenuOpen(false);
      } else {
        setIsMoreDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const isItemActive = (item: NavItem) => {
    if (pathname === '/products' && item.id === 'products') return true;
    if (pathname === '/announcements' && item.id === 'announcements') return true;
    if (pathname === '/events' && item.id === 'events') return true;
    if (pathname === '/') {
      return activeSection === item.hash;
    }
    return false;
  };

  const isAnyDropdownItemActive = () => {
    return NAV_ITEMS.filter((item) => !item.isPrimaryDesktop).some((item) => isItemActive(item));
  };

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, item: NavItem) => {
    closeMobileMenu();
    setIsMoreDropdownOpen(false);
    if (pathname === '/') {
      const targetEl = document.getElementById(item.hash);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: 'smooth' });
        setActiveSection(item.hash);
        window.history.pushState(null, '', `#${item.hash}`);
      }
    }
  };

  const primaryDesktopItems = NAV_ITEMS.filter((item) => item.isPrimaryDesktop);
  const dropdownDesktopItems = NAV_ITEMS.filter((item) => !item.isPrimaryDesktop);

  return (
    <header className="navbar-header" id="mainHeader" ref={headerRef}>
      <div className="container nav-container">
        {/* Brand Logo & Title */}
        <a
          href="/#home"
          className="brand-logo-link"
          id="brandLogoLink"
          onClick={(e) => {
            closeMobileMenu();
            setIsMoreDropdownOpen(false);
            if (pathname === '/') {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
              setActiveSection('home');
            }
          }}
        >
          <img
            src="/images/Logo.png"
            alt="SJ Science & Maths Institution Logo"
            className="brand-logo-img"
            id="navLogo"
            style={{ height: '42px', width: 'auto', maxHeight: '42px', objectFit: 'contain' }}
          />
          <div className="brand-text">
            <span className="brand-title-top">SJ SCIENCE & MATHS INSTITUTION</span>
            <span className="brand-title-sub">TUITION & TEACHING AIDS STORE</span>
          </div>
        </a>

        {/* Navigation Menu (Desktop Top Bar & Mobile Drawer) */}
        <nav className={`nav-menu ${isMobileMenuOpen ? 'active' : ''}`} id="navMenu">
          <div className="mobile-menu-header">
            <div className="mobile-menu-title-box">
              <i className="fa-solid fa-compass brand-gold-icon"></i>
              <span>Navigation Menu</span>
            </div>
            <button
              className="mobile-menu-close-btn"
              onClick={closeMobileMenu}
              aria-label="Close navigation menu"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>

          {/* Desktop Layout: Primary Links + "More" Dropdown */}
          <div className="nav-links-wrapper desktop-nav-layout">
            {/* 1. Primary Desktop Items */}
            {primaryDesktopItems.map((item) => {
              const active = isItemActive(item);
              const hrefTarget = pathname === '/'
                ? `#${item.hash}`
                : (item.route !== '/' ? item.route : `/#${item.hash}`);

              return (
                <a
                  key={item.id}
                  href={hrefTarget}
                  className={`nav-link ${active ? 'active' : ''}`}
                  onClick={(e) => handleNavClick(e, item)}
                >
                  <i className={`${item.icon} nav-link-icon`} aria-hidden="true"></i>
                  <span>{item.label}</span>
                </a>
              );
            })}

            {/* 2. "More" Dropdown Menu on Desktop */}
            <div
              className="nav-dropdown-container"
              ref={dropdownRef}
              onMouseEnter={() => setIsMoreDropdownOpen(true)}
              onMouseLeave={() => setIsMoreDropdownOpen(false)}
            >
              <button
                className={`nav-link nav-dropdown-btn ${isAnyDropdownItemActive() ? 'active' : ''}`}
                onClick={() => setIsMoreDropdownOpen((prev) => !prev)}
                aria-expanded={isMoreDropdownOpen}
                aria-haspopup="true"
              >
                <i className="fa-solid fa-[#F59E0B] fa-sliders nav-link-icon" aria-hidden="true"></i>
                <span>More</span>
                <i
                  className={`fa-solid fa-chevron-down dropdown-chevron ${isMoreDropdownOpen ? 'open' : ''}`}
                  aria-hidden="true"
                ></i>
              </button>

              <div className={`nav-dropdown-menu ${isMoreDropdownOpen ? 'open' : ''}`}>
                {dropdownDesktopItems.map((item) => {
                  const active = isItemActive(item);
                  const hrefTarget = pathname === '/'
                    ? `#${item.hash}`
                    : (item.route !== '/' ? item.route : `/#${item.hash}`);

                  return (
                    <a
                      key={item.id}
                      href={hrefTarget}
                      className={`dropdown-item ${active ? 'active' : ''}`}
                      onClick={(e) => handleNavClick(e, item)}
                    >
                      <i className={`${item.icon} dropdown-item-icon`} aria-hidden="true"></i>
                      <span>{item.label}</span>
                      {active && <span className="active-dot-indicator" aria-hidden="true"></span>}
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Mobile Layout: Full Vertical Links List */}
          <div className="nav-links-wrapper mobile-nav-layout">
            {NAV_ITEMS.map((item) => {
              const active = isItemActive(item);
              const hrefTarget = pathname === '/'
                ? `#${item.hash}`
                : (item.route !== '/' ? item.route : `/#${item.hash}`);

              return (
                <a
                  key={item.id}
                  href={hrefTarget}
                  className={`nav-link ${active ? 'active' : ''}`}
                  onClick={(e) => handleNavClick(e, item)}
                >
                  <i className={`${item.icon} nav-link-icon`} aria-hidden="true"></i>
                  <span className="nav-link-text">{item.label}</span>
                  {active && <span className="active-indicator-dot" aria-hidden="true"></span>}
                </a>
              );
            })}
          </div>

          {/* Mobile Admin Action Section inside Drawer */}
          <div className="mobile-nav-actions">
            {isAdminLoggedIn ? (
              <>
                <button
                  className="btn btn-primary btn-sm full-width"
                  onClick={() => { onOpenAdminPortal(); closeMobileMenu(); }}
                >
                  <i className="fa-solid fa-sliders"></i> Admin Dashboard
                </button>
                <button
                  className="btn btn-outline btn-sm full-width"
                  onClick={() => { onAdminLogout(); closeMobileMenu(); }}
                  style={{ color: 'var(--brand-rose)', borderColor: 'rgba(244,63,94,0.4)', marginTop: '8px' }}
                >
                  <i className="fa-solid fa-right-from-bracket"></i> Admin Logout
                </button>
              </>
            ) : (
              <button
                className="btn btn-primary btn-sm full-width"
                onClick={() => { onOpenAdminPortal(); closeMobileMenu(); }}
              >
                <i className="fa-solid fa-user-shield"></i> Admin Portal Login
              </button>
            )}
          </div>
        </nav>

        {/* Desktop Navbar Right Actions */}
        <div className="nav-actions" id="navActionsContainer">
          {isAdminLoggedIn ? (
            <>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => { onOpenAdminPortal(); closeMobileMenu(); }}
              >
                <i className="fa-solid fa-sliders"></i> Admin Dashboard
              </button>
              <button
                className="btn btn-outline btn-sm"
                onClick={() => { onAdminLogout(); closeMobileMenu(); }}
                title="Logout Admin Session"
                style={{ color: 'var(--brand-rose)', borderColor: 'rgba(244,63,94,0.4)', padding: '6px 10px' }}
              >
                <i className="fa-solid fa-right-from-bracket"></i> Logout
              </button>
            </>
          ) : (
            <button
              className="btn btn-primary btn-sm"
              onClick={() => { onOpenAdminPortal(); closeMobileMenu(); }}
            >
              <i className="fa-solid fa-user-shield"></i> Admin Login
            </button>
          )}
        </div>

        {/* Mobile Hamburger Toggle Button */}
        <button
          className={`mobile-toggle-btn ${isMobileMenuOpen ? 'active' : ''}`}
          id="mobileToggleBtn"
          onClick={toggleMobileMenu}
          aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isMobileMenuOpen}
        >
          <i className={`fa-solid ${isMobileMenuOpen ? 'fa-xmark' : 'fa-bars'}`} id="hamburgerIcon"></i>
        </button>
      </div>

      {/* Mobile Navigation Backdrop Overlay */}
      <div
        className={`mobile-nav-overlay ${isMobileMenuOpen ? 'active' : ''}`}
        onClick={closeMobileMenu}
        aria-hidden="true"
      />
    </header>
  );
};
